// Plain-language summary of a client's request, written for our team.
// Always Arabic (the team's language), whatever language the client used,
// and never shows internal codes such as "appointments" or "goToStage".
import { getNiche } from '../data/niches';
import { DEFAULT_DETAILS, hoursText, splitList } from './flowGenerator';

const GOALS_AR = {
    appointments: 'حجز مواعيد',
    sales: 'مبيعات وطلبات',
    support: 'خدمة عملاء',
    reviews: 'رفع التقييمات',
    newLeads: 'استقبال عملاء جدد',
    abandoned: 'استرجاع الطلبات غير المكتملة',
};
const PLATFORM_AR = { whatsapp: 'واتساب', instagram: 'إنستقرام', both: 'واتساب وإنستقرام' };
const TONE_AR = { formal: 'رسمي', friendly: 'ودي', short: 'مختصر' };
const BOOKING_AR = { collect: 'البوت يسأل ويجمع البيانات', link: 'رابط حجز', staff: 'موظف يأكد' };
const FULFIL_AR = { delivery: 'توصيل فقط', pickup: 'استلام فقط', both: 'توصيل واستلام' };
const HANDOFF_AR = { always: 'أي وقت يطلب العميل', hours: 'في أوقات العمل فقط' };
const FIELDS_AR = { name: 'الاسم', phone: 'الجوال', location: 'الموقع', email: 'البريد' };
const TYPES_AR = { 'ترحيب': 'ترحيب', 'تأهيل': 'سؤال', 'جمع بيانات': 'جمع بيانات', 'عرض': 'عرض', 'حجز': 'حجز', 'متابعة': 'متابعة', 'تحويل لموظف': 'تحويل لموظف', 'إنهاء': 'نهاية' };

const routeText = (next, stages) => {
    switch (next?.kind) {
        case 'goToStage': return stages.find(s => s.id === next.stageId)?.title || 'غير محدد';
        case 'handoffHuman': return 'تحويل لموظف';
        case 'endChat': return 'إنهاء';
        case 'sendLink': return `رابط ${next.url || ''}`.trim();
        default: return 'المرحلة التالية';
    }
};

export const buildSummary = (state) => {
    const { project, contact = {}, stages = [] } = state;
    const d = { ...DEFAULT_DETAILS, ...project.details };
    const goals = project.goals || [];
    const has = (g) => goals.includes(g);
    const niche = project.niche === 'other'
        ? `أخرى: ${project.nicheOther || '-'}`
        : getNiche(project.niche).name.ar;

    const lines = [];
    lines.push('[Elegant Options | طلب أتمتة جديد]');
    lines.push('');
    lines.push('العميل:');
    lines.push(`- الاسم: ${contact.name || '-'}`);
    lines.push(`- الجوال: ${contact.phone || '-'}`);
    lines.push(`- الشركة: ${contact.company || '-'}`);
    lines.push(`- البريد: ${contact.email || '-'}`);
    if (contact.notes?.trim()) lines.push(`- ملاحظات: ${contact.notes.trim()}`);
    lines.push('');
    lines.push('النشاط:');
    lines.push(`- الاسم: ${project.projectName || '-'}`);
    lines.push(`- النوع: ${niche}`);
    lines.push(`- القناة: ${PLATFORM_AR[project.platform] || project.platform}`);
    lines.push(`- الأهداف: ${goals.map(g => GOALS_AR[g] || g).join('، ') || '-'}`);
    lines.push('');
    lines.push('التفاصيل:');
    lines.push(`- أسلوب الرد: ${TONE_AR[d.tone]}`);
    lines.push(`- أوقات العمل: ${hoursText(d, 'ar')}`);
    lines.push(`- التحويل لموظف: ${HANDOFF_AR[d.handoffWhen]}`);
    if (has('appointments')) {
        lines.push(`- طريقة الحجز: ${BOOKING_AR[d.bookingMethod]}${d.bookingMethod === 'link' ? ` (${d.bookingLink || 'بدون رابط'})` : ''}`);
    }
    if (splitList(d.services).length) lines.push(`- الخدمات: ${splitList(d.services).join('، ')}`);
    if (has('sales')) {
        lines.push(`- رابط المنيو/المتجر: ${d.storeLink || 'لم يُضف'}`);
        lines.push(`- الاستلام: ${FULFIL_AR[d.fulfilment]}`);
    }
    if (has('support')) {
        lines.push(`- الفروع: ${splitList(d.branches).join('، ') || 'لم تُضف'}`);
        lines.push(`- رابط الموقع: ${d.locationLink || 'لم يُضف'}`);
    }
    if (has('newLeads')) lines.push(`- بيانات العميل المطلوبة: ${(d.leadFields || []).map(f => FIELDS_AR[f]).join('، ')}`);
    if (has('reviews')) lines.push(`- رابط التقييم: ${d.reviewLink || 'لم يُضف'}`);
    lines.push('');
    lines.push(`المسار (${stages.length} مراحل)${state.flowEdited ? ' — عدّله العميل يدوياً' : ''}:`);
    stages.forEach((s, i) => {
        const buttons = (s.quickReplies || []).map(q => `${q.label} ← ${routeText(q.next, stages)}`);
        lines.push(`${i + 1}) ${s.title} [${TYPES_AR[s.type] || s.type}]`);
        lines.push(`   "${(s.message || '').replace(/\n/g, ' ').slice(0, 140)}${(s.message || '').length > 140 ? '…' : ''}"`);
        if (buttons.length) lines.push(`   أزرار: ${buttons.join(' | ')}`);
    });
    lines.push('');
    lines.push('أرغب بمعرفة الباقات والأسعار وتنفيذ الأتمتة بناءً على هذا الطلب.');
    return lines.join('\n');
};
