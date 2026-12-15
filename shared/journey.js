// The journey format shared by the AI, the offline generator, the phone
// preview and every export:
//
//   stage = { id, title, type, message, display, quickReplies[], defaultNext, trigger? }
//   quickReply = { id, label, next }
//   next = { kind: nextAuto | goToStage | handoffHuman | sendLink | endChat, stageId?, url? }
//
// `type` keeps the Arabic names the first version of the app used, so older
// saved journeys still play.

import { LIMITS } from './platformLimits.js';

export const STAGE_TYPES = ['ترحيب', 'تأهيل', 'جمع بيانات', 'عرض', 'حجز', 'متابعة', 'تحويل لموظف', 'إنهاء'];
export const ROUTE_KINDS = ['nextAuto', 'goToStage', 'handoffHuman', 'sendLink', 'endChat'];

// Stage types where the bot waits for the customer to type an answer.
export const WAITS_FOR_TEXT = ['جمع بيانات', 'تأهيل', 'حجز'];
export const ENDS_CHAT = ['إنهاء', 'تحويل لموظف'];

// JSON schema for Claude's structured output. Every field is required and
// unused route fields are empty strings: structured outputs need closed
// objects.
const routeSchema = {
    type: 'object',
    additionalProperties: false,
    required: ['kind', 'stageId', 'url'],
    properties: {
        kind: { type: 'string', enum: ROUTE_KINDS },
        stageId: { type: 'string', description: 'Target stage id for goToStage, otherwise ""' },
        url: { type: 'string', description: 'Link for sendLink, otherwise ""' },
    },
};

export const JOURNEY_SCHEMA = {
    type: 'object',
    additionalProperties: false,
    required: ['summary', 'highlights', 'stages'],
    properties: {
        summary: { type: 'string', description: 'Two sentences for the business owner describing what this assistant does.' },
        highlights: { type: 'array', items: { type: 'string' }, description: '3 to 5 short feature phrases.' },
        stages: {
            type: 'array',
            items: {
                type: 'object',
                additionalProperties: false,
                required: ['id', 'section', 'title', 'type', 'message', 'display', 'quickReplies', 'defaultNext', 'trigger'],
                properties: {
                    id: { type: 'string', description: 'snake_case ASCII id, unique' },
                    section: { type: 'string', description: 'Short name of the part of the journey this stage belongs to, in the journey language' },
                    title: { type: 'string', description: 'Short stage name in the journey language' },
                    type: { type: 'string', enum: STAGE_TYPES },
                    message: { type: 'string' },
                    display: { type: 'string', enum: ['buttons', 'list'] },
                    trigger: { type: 'string', enum: ['', 'followup'] },
                    quickReplies: {
                        type: 'array',
                        items: {
                            type: 'object',
                            additionalProperties: false,
                            required: ['id', 'label', 'next'],
                            properties: {
                                id: { type: 'string' },
                                label: { type: 'string' },
                                next: routeSchema,
                            },
                        },
                    },
                    defaultNext: routeSchema,
                },
            },
        },
    },
};

const platformsOf = (platform) => (platform === 'both' ? ['whatsapp', 'instagram'] : [platform === 'instagram' ? 'instagram' : 'whatsapp']);

const clip = (s, max) => {
    const str = String(s ?? '').trim();
    return str.length > max ? `${str.slice(0, max - 1)}…` : str;
};

const asciiId = (s, fallback) => {
    const id = String(s || '').toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
    return id || fallback;
};

// Make any journey (from the AI, an old save, or hand edits) safe to play and
// export: unique ids, routes that point at real stages, button counts and
// label lengths within the platform limits.
export const sanitizeStages = (rawStages, platform = 'whatsapp', lang = 'ar') => {
    const list = Array.isArray(rawStages) ? rawStages.slice(0, 40) : [];
    const platforms = platformsOf(platform);
    const usesWhatsApp = platforms.includes('whatsapp');
    const messageMax = Math.min(...platforms.map(p => LIMITS[p].messageChars));
    const maxButtons = usesWhatsApp ? LIMITS.whatsapp.maxListRows : LIMITS.instagram.maxButtons;

    const seen = new Set();
    const stages = list.map((s, i) => {
        let id = asciiId(s?.id, `stage_${i + 1}`);
        while (seen.has(id)) id = `${id}_${i}`;
        seen.add(id);
        return { ...s, id };
    });
    // Map original ids to cleaned ids so routes keep working.
    const idMap = new Map(list.map((s, i) => [String(s?.id ?? ''), stages[i].id]));
    const fixRoute = (next) => {
        const kind = ROUTE_KINDS.includes(next?.kind) ? next.kind : 'nextAuto';
        if (kind === 'goToStage') {
            const target = idMap.get(String(next.stageId ?? '')) || (seen.has(next.stageId) ? next.stageId : null);
            return target ? { kind, stageId: target } : { kind: 'nextAuto' };
        }
        if (kind === 'sendLink') return { kind, url: String(next.url || '').trim() };
        return { kind };
    };

    return stages.map((s) => {
        const replies = (Array.isArray(s.quickReplies) ? s.quickReplies : []).slice(0, maxButtons);
        const display = usesWhatsApp && replies.length > LIMITS.whatsapp.maxButtons ? 'list' : (s.display === 'list' ? 'list' : 'buttons');
        const labelMax = Math.min(...platforms.map(p => (p === 'whatsapp' && display === 'list' ? LIMITS.whatsapp.listRowChars : LIMITS[p].buttonChars)));
        const qrSeen = new Set();
        const quickReplies = replies
            .filter(q => String(q?.label || '').trim())
            .map((q, j) => {
                let qid = asciiId(q.id, `${s.id}_b${j + 1}`);
                while (qrSeen.has(qid)) qid = `${qid}_${j}`;
                qrSeen.add(qid);
                return { id: qid, label: clip(q.label, labelMax), next: fixRoute(q.next) };
            });
        const stage = {
            id: s.id,
            section: clip(s.section || sectionFor(s.id, lang), 40),
            title: clip(s.title || s.id, 60),
            type: STAGE_TYPES.includes(s.type) ? s.type : 'عرض',
            message: clip(s.message, messageMax),
            display,
            quickReplies,
            defaultNext: fixRoute(s.defaultNext),
        };
        if (s.trigger === 'followup') stage.trigger = 'followup';
        return stage;
    });
};

// Section names for journeys that came without them (templates, older
// saves), from the stage id prefix.
const SECTIONS = [
    [/^welcome/, { ar: 'الترحيب', en: 'Welcome' }],
    [/^appt/, { ar: 'الحجوزات', en: 'Bookings' }],
    [/^sales/, { ar: 'الطلبات', en: 'Orders' }],
    [/^(support|sup_)/, { ar: 'خدمة العملاء', en: 'Customer care' }],
    [/^lead/, { ar: 'عملاء جدد', en: 'New customers' }],
    [/^rev/, { ar: 'التقييمات', en: 'Reviews' }],
    [/^follow/, { ar: 'المتابعة', en: 'Follow-up' }],
    [/^agent/, { ar: 'فريق العمل', en: 'Your team' }],
];
export const sectionFor = (id, lang = 'ar') => {
    const hit = SECTIONS.find(([re]) => re.test(id));
    return hit ? hit[1][lang === 'en' ? 'en' : 'ar'] : '';
};

// URL-safe-ish key for a company: keeps Arabic letters, adds a short random
// suffix so two clients with the same name never overwrite each other.
export const slugify = (name) => {
    const base = String(name || 'client')
        .trim()
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || 'client';
    const suffix = Math.random().toString(36).slice(2, 6);
    return `${base}-${suffix}`;
};
