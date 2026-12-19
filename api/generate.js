// POST /api/generate
// Body: { brief, current?, request? }
//   brief   { company, niche, nicheOther, platform, goals[], details{}, notes, language }
//   current the journey stages to revise (with `request`, the change wanted)
// Returns { stages, summary, highlights, source: 'ai' | 'template' }

import { send, readBody, clientIp, cleanText } from './_lib/http.js';
import { aiEnabled, writeJourney } from './_lib/claude.js';
import { hit } from './_lib/store.js';
import { sanitizeStages } from '../shared/journey.js';
import { generateFlow } from '../shared/flowGenerator.js';
import { NICHES, GOAL_IDS, getNiche } from '../shared/niches.js';
import { DEFAULT_DETAILS } from '../shared/flowGenerator.js';

const LIMIT = Number(process.env.GENERATION_LIMIT_PER_HOUR || 15);

const cleanBrief = (b = {}) => {
    const details = { ...DEFAULT_DETAILS };
    for (const key of Object.keys(DEFAULT_DETAILS)) {
        if (typeof DEFAULT_DETAILS[key] === 'string' && b.details?.[key] != null) details[key] = cleanText(b.details[key], 300);
    }
    return {
        company: cleanText(b.company, 80),
        niche: NICHES.some(n => n.id === b.niche) ? b.niche : 'other',
        nicheOther: cleanText(b.nicheOther, 80),
        platform: ['whatsapp', 'instagram', 'both'].includes(b.platform) ? b.platform : 'whatsapp',
        goals: (Array.isArray(b.goals) ? b.goals : []).filter(g => GOAL_IDS.includes(g)),
        details,
        notes: cleanText(b.notes, 2000),
        language: b.language === 'en' ? 'en' : 'ar',
    };
};

const templateJourney = (brief) => {
    const ar = brief.language === 'ar';
    const stages = sanitizeStages(generateFlow({
        project: { projectName: brief.company, niche: brief.niche, platform: brief.platform, goals: brief.goals, details: brief.details },
        language: brief.language,
    }), brief.platform, brief.language);
    const niche = getNiche(brief.niche).name[brief.language];
    return {
        stages,
        summary: ar
            ? `مساعد ذكي لـ${brief.company} يرحّب بعملائك ويوجّههم حسب احتياجهم على مدار الساعة. مبني على قالب ${niche} المعتمد لدينا.`
            : `A smart assistant for ${brief.company} that welcomes your customers and guides them around the clock. Built on our ${niche} template.`,
        highlights: ar
            ? ['رد فوري 24 ساعة', 'قائمة ترحيب ذكية', 'تحويل سلس لموظف']
            : ['Instant replies, 24 hours a day', 'Smart welcome menu', 'Smooth hand-off to staff'],
    };
};

export default async function handler(req, res) {
    if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
    let body;
    try { body = await readBody(req); } catch (e) { return send(res, e.status || 400, { error: 'Invalid body' }); }

    const brief = cleanBrief(body.brief);
    if (!brief.company) return send(res, 400, { error: 'company is required' });
    if (!brief.goals.length) brief.goals = getNiche(brief.niche).goals;
    const request = cleanText(body.request, 600);
    const current = request && Array.isArray(body.current) ? sanitizeStages(body.current, brief.platform, brief.language) : null;

    if (!aiEnabled()) {
        if (current) return send(res, 503, { error: 'ai_unavailable' });
        return send(res, 200, { ...templateJourney(brief), source: 'template' });
    }

    try {
        const count = await hit(`gen:${clientIp(req)}:${new Date().toISOString().slice(0, 13)}`, 3600);
        if (count > LIMIT) return send(res, 429, { error: 'rate_limited' });
    } catch (e) {
        console.error('rate limit check failed', e);
    }

    try {
        const out = await writeJourney({ brief, current, request });
        const stages = sanitizeStages(out.stages, brief.platform, brief.language);
        if (stages.length < 2) throw new Error('Journey too short');
        return send(res, 200, {
            stages,
            summary: cleanText(out.summary, 400),
            highlights: (out.highlights || []).slice(0, 5).map(h => cleanText(h, 60)),
            source: 'ai',
        });
    } catch (err) {
        console.error('generate failed', err?.status, err?.message);
        if (current) return send(res, 502, { error: 'ai_failed' });
        // The client still gets a polished journey from the fixed template.
        return send(res, 200, { ...templateJourney(brief), source: 'template' });
    }
}
