// Calls to the app's own server (/api). The Claude key never reaches the
// browser: the server talks to Claude.

const post = async (path, body, headers = {}) => {
    const r = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data.error || `HTTP ${r.status}`), { status: r.status, code: data.error });
    return data;
};

// Preview builds (VITE_PREVIEW=1) have no server: they design from the fixed
// templates in the browser and do not save anywhere.
const PREVIEW = import.meta.env.VITE_PREVIEW === '1';

const previewJourney = async (brief) => {
    const { generateFlow } = await import('../../shared/flowGenerator.js');
    const { sanitizeStages } = await import('../../shared/journey.js');
    const ar = brief.language !== 'en';
    return {
        stages: sanitizeStages(generateFlow({ project: { ...brief, projectName: brief.company }, language: brief.language }), brief.platform, brief.language),
        summary: ar
            ? `مساعد ذكي لـ${brief.company} يرحّب بعملائك ويوجّههم حسب احتياجهم على مدار الساعة.`
            : `A smart assistant for ${brief.company} that welcomes and guides your customers around the clock.`,
        highlights: ar ? ['رد فوري 24 ساعة', 'قائمة ترحيب ذكية', 'تحويل سلس لموظف'] : ['Instant replies, 24 hours a day', 'Smart welcome menu', 'Smooth hand-off'],
        source: 'template',
    };
};

export const generateJourney = (brief) => (PREVIEW ? previewJourney(brief) : post('/api/generate', { brief }));
export const refineJourney = (brief, current, request) => (PREVIEW
    ? Promise.reject(Object.assign(new Error('preview'), { status: 503 }))
    : post('/api/generate', { brief, current, request }));
export const saveJourney = (record, saved) => (PREVIEW
    ? Promise.resolve({ slug: `preview-${Math.random().toString(36).slice(2, 6)}`, editKey: '', whatsapp: { client: 'preview' } })
    : post('/api/journeys', { record, slug: saved?.slug, editKey: saved?.editKey }));

// One approved journey for the shared result page. The preview build has no
// server, so it shows the design kept in this browser.
export const fetchJourney = async (slug) => {
    if (PREVIEW) {
        const st = JSON.parse(localStorage.getItem('eo_studio_v1') || 'null');
        if (!st?.journey) throw new Error('not_found');
        return { slug, company: st.company, platform: st.platform, language: st.language, journey: st.journey };
    }
    const r = await fetch(`/api/journeys?slug=${encodeURIComponent(slug)}`);
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
    return r.json();
};

export const adminList = async (password) => {
    const r = await fetch('/api/journeys', { headers: { 'x-admin-key': password } });
    if (r.status === 401) throw Object.assign(new Error('unauthorized'), { status: 401 });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
};

export const downloadFile = (name, content, mime) => {
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};
