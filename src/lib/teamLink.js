// WhatsApp link to the team with everything the client entered, so nothing is
// lost even when the server is not involved (preview, or as a backup). The
// client still has to press Send inside WhatsApp.
import { strings } from './i18n';
import { getNiche } from '../../shared/niches.js';

export const TEAM_WHATSAPP = (import.meta.env.VITE_TEAM_WHATSAPP || '96566305551').replace(/\D/g, '');

const cut = (s, n) => {
    const t = String(s || '').trim().replace(/\s+/g, ' ');
    return t.length > n ? `${t.slice(0, n)}…` : t;
};

export const teamWhatsappLink = (state, ref = '') => {
    const A = strings('ar');
    const c = state.contact || {};
    const niche = state.niche === 'other' ? state.nicheOther : getNiche(state.niche)?.name?.ar;
    const stages = state.journey?.stages || [];
    const lines = [
        'طلب اعتماد تصميم مساعد ذكي',
        ref && `رقم المرجع: ${ref}`,
        ' ',
        `الشركة: ${state.company || '-'}`,
        niche && `النشاط: ${niche}`,
        `المنصة: ${A.platforms[state.platform] || state.platform || '-'}`,
        ' ',
        `الاسم: ${c.name || '-'}`,
        `الجوال: ${c.phone || '-'}`,
        c.email && `البريد: ${c.email}`,
        (state.goals || []).length > 0 && `الأهداف: ${state.goals.map(g => A.goals[g] || g).join('، ')}`,
        state.notes && `وصف المشروع: ${cut(state.notes, 500)}`,
        state.journey?.summary && `الملخص: ${cut(state.journey.summary, 300)}`,
        stages.length > 0 && ' ',
        stages.length > 0 && `مراحل الرحلة (${stages.length}):`,
        ...stages.slice(0, 20).map((s, i) => `${i + 1}. ${cut(s.title, 40)}`),
    ].filter(Boolean).map(l => l.trim());
    return `https://wa.me/${TEAM_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
};
