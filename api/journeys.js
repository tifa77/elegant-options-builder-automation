// /api/journeys
//   POST            save an approved journey  { record, slug?, editKey? } -> { slug, editKey, whatsapp }
//                   A new journey is also sent over WhatsApp to the client and the team.
//   GET ?slug=x     one journey (contact details only for the admin)
//   GET             all journeys, newest first (admin only: header x-admin-key)

import { randomBytes } from 'node:crypto';
import { send, readBody, isAdmin, cleanText, sameSecret, clientIp } from './_lib/http.js';
import { saveJourney, getJourney, listJourneys, persistent, hit } from './_lib/store.js';
import { sanitizeStages, slugify } from '../shared/journey.js';
import { sendResult } from './_lib/whatsapp.js';

const publicView = (r) => {
    const { editKey: _k, contact: _c, ...rest } = r;
    return rest;
};

// Public address of the site, for the link in the WhatsApp message.
const siteUrl = (req) => {
    const fixed = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
    if (fixed) return fixed;
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
    const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
    return `${proto}://${host}`;
};

export default async function handler(req, res) {
    const url = new URL(req.url, 'http://local');
    const slug = url.searchParams.get('slug');

    if (req.method === 'GET') {
        if (slug) {
            const record = await getJourney(slug);
            if (!record) return send(res, 404, { error: 'not_found' });
            const { editKey: _k, ...withContact } = record;
            return send(res, 200, isAdmin(req) ? withContact : publicView(record));
        }
        if (!isAdmin(req)) return send(res, 401, { error: 'unauthorized' });
        const all = await listJourneys();
        return send(res, 200, { persistent, journeys: all.map(({ editKey: _k, ...r }) => r) });
    }

    if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });

    try {
        const n = await hit(`save:${clientIp(req)}:${new Date().toISOString().slice(0, 13)}`, 3600);
        if (n > 30) return send(res, 429, { error: 'rate_limited' });
    } catch (e) { console.error('rate limit check failed', e); }

    let body;
    try { body = await readBody(req); } catch (e) { return send(res, e.status || 400, { error: 'Invalid body' }); }
    const r = body.record || {};
    const company = cleanText(r.company, 80);
    if (!company) return send(res, 400, { error: 'company is required' });
    const contact = {
        name: cleanText(r.contact?.name, 80),
        phone: cleanText(r.contact?.phone, 30),
        email: cleanText(r.contact?.email, 120),
    };
    if (!contact.name || !contact.phone) return send(res, 400, { error: 'contact is required' });

    // Updating an existing journey needs the key returned when it was created.
    let existing = null;
    if (body.slug) {
        existing = await getJourney(String(body.slug));
        if (existing && !sameSecret(body.editKey, existing.editKey)) return send(res, 403, { error: 'forbidden' });
    }
    const platform = ['whatsapp', 'instagram', 'both'].includes(r.platform) ? r.platform : 'whatsapp';
    const now = new Date().toISOString();
    const record = {
        slug: existing?.slug || slugify(company),
        editKey: existing?.editKey || randomBytes(16).toString('hex'),
        company,
        niche: cleanText(r.niche, 30),
        nicheOther: cleanText(r.nicheOther, 80),
        platform,
        language: r.language === 'en' ? 'en' : 'ar',
        goals: (Array.isArray(r.goals) ? r.goals : []).map(g => cleanText(g, 30)).slice(0, 10),
        details: Object.fromEntries(Object.entries(r.details || {}).filter(([, v]) => typeof v === 'string').map(([k, v]) => [cleanText(k, 30), cleanText(v, 300)])),
        notes: cleanText(r.notes, 2000),
        contact,
        journey: {
            stages: sanitizeStages(r.journey?.stages, platform, r.language === 'en' ? 'en' : 'ar'),
            summary: cleanText(r.journey?.summary, 400),
            highlights: (r.journey?.highlights || []).slice(0, 5).map(h => cleanText(h, 60)),
            source: r.journey?.source === 'ai' ? 'ai' : 'template',
        },
        status: 'approved',
        createdAt: existing?.createdAt || now,
        updatedAt: now,
    };
    if (record.journey.stages.length < 1) return send(res, 400, { error: 'journey is empty' });

    await saveJourney(record);

    // Only the first approval messages the client; later edits stay quiet.
    let whatsapp = { client: 'off', team: 'off' };
    if (!existing) {
        try { whatsapp = await sendResult(record, `${siteUrl(req)}/j/${record.slug}`); } catch (e) { console.error('WhatsApp send failed', e); }
    }
    return send(res, 200, { slug: record.slug, editKey: record.editKey, persistent, whatsapp });
}
