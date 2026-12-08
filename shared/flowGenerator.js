// Builds a ready-to-try bot journey (the same `stages` shape the simulator
// and the advanced editor use) from the client's answers: business type,
// goals, details and reply tone. Every message exists in Arabic and English;
// the bot speaks the interface language that was active when it was built.

import { getNiche } from './niches.js';
import { LIMITS } from './platformLimits.js';

export const DEFAULT_DETAILS = {
    tone: 'friendly',            // formal | friendly | short
    hoursDays: 'satThu',         // daily | sunThu | satThu
    hoursFrom: '09:00',
    hoursTo: '22:00',
    branches: '',                // comma separated branch names
    locationLink: '',
    bookingMethod: 'collect',    // collect | link | staff
    bookingLink: '',
    services: '',                // comma separated
    storeLink: '',
    fulfilment: 'both',          // delivery | pickup | both
    handoffWhen: 'always',       // always | hours
    reviewLink: '',
    leadFields: ['name', 'phone'],
};

// Goals that appear as options in the welcome menu, in this order.
// "abandoned" is a follow-up message the business sends, not a menu option.
const MENU_ORDER = ['appointments', 'sales', 'support', 'newLeads', 'reviews'];

export const splitList = (text) => (text || '')
    .split(/[,،\n]/)
    .map(s => s.trim())
    .filter(Boolean);

const DAYS = {
    daily: { ar: 'يومياً', en: 'Every day' },
    sunThu: { ar: 'الأحد إلى الخميس', en: 'Sunday to Thursday' },
    satThu: { ar: 'السبت إلى الخميس', en: 'Saturday to Thursday' },
};

export const hoursText = (d, lang) =>
    `${(DAYS[d.hoursDays] || DAYS.daily)[lang]}${lang === 'ar' ? '، ' : ', '}${d.hoursFrom} - ${d.hoursTo}`;

const LEAD_FIELDS = {
    name: { ar: 'الاسم', en: 'your name' },
    phone: { ar: 'رقم الجوال', en: 'phone number' },
    location: { ar: 'الموقع', en: 'location' },
    email: { ar: 'البريد الإلكتروني', en: 'email' },
};

// Shorten a button label to the platform limit instead of producing a
// journey that cannot be built.
const fit = (label, max) => (label.length > max ? `${label.slice(0, max - 1)}…` : label);

export const generateFlow = ({ project, language }) => {
    const lang = language === 'en' ? 'en' : 'ar';
    const tx = (pair) => pair[lang];
    const L = (ar, en) => (lang === 'ar' ? ar : en);
    const d = { ...DEFAULT_DETAILS, ...(project.details || {}) };
    const niche = getNiche(project.niche);
    const w = niche.words;
    const name = project.projectName?.trim() || L('مشروعنا', 'our business');
    const friendly = d.tone === 'friendly';
    const short = d.tone === 'short';
    const emo = (s) => (friendly ? s : '');
    // Arabic register: the friendly tone speaks Gulf dialect, formal and
    // short use Modern Standard Arabic.
    const A = (msa, gulf) => (friendly ? gulf : msa);
    const more = (s) => (short ? '' : s);
    const platform = project.platform || 'whatsapp';
    const usesWhatsApp = platform === 'whatsapp' || platform === 'both';
    const maxLabel = Math.min(LIMITS.whatsapp.buttonChars, LIMITS.instagram.buttonChars);
    const hours = hoursText(d, lang);
    const branches = splitList(d.branches);
    const services = splitList(d.services);
    const goals = project.goals || [];

    const stages = [];
    const btn = (id, label, next) => ({ id, label: fit(label, maxLabel), next });
    const go = (stageId) => ({ kind: 'goToStage', stageId });
    const add = (stage) => {
        stages.push({ quickReplies: [], defaultNext: { kind: 'nextAuto' }, ...stage });
        return stage.id;
    };
    const menuBtn = (id) => btn(id, L('القائمة الرئيسية', 'Main menu'), go('welcome'));
    const agentBtn = (id) => btn(id, L('تحدث مع موظف', 'Talk to an agent'), go('agent'));

    // ---- Welcome -------------------------------------------------------
    const greeting = {
        formal: L(`أهلاً وسهلاً بكم في ${name}.`, `Welcome to ${name}.`),
        friendly: L(`هلا والله 👋 حياك في ${name}!`, `Hey there 👋 welcome to ${name}!`),
        short: L(`أهلاً بك في ${name}.`, `Hi, this is ${name}.`),
    }[d.tone] || '';
    const menuLabels = {
        appointments: tx(w.booking),
        sales: tx(w.offer),
        support: L('خدمة العملاء', 'Customer support'),
        newLeads: L(A('أرغب بمعرفة المزيد', 'أبي أعرف أكثر'), 'Tell me more'),
        reviews: L('قيّم تجربتك', 'Rate your visit'),
    };
    const firstStageOf = {
        appointments: 'appt_start',
        sales: 'sales_offer',
        support: 'support_menu',
        newLeads: 'leads_q',
        reviews: 'reviews_ask',
    };
    const menuGoals = MENU_ORDER.filter(g => goals.includes(g));
    const welcomeButtons = menuGoals.map(g => btn(`w_${g}`, menuLabels[g], go(firstStageOf[g])));
    if (!goals.includes('support') && d.handoffWhen) {
        welcomeButtons.push(agentBtn('w_agent'));
    }
    add({
        id: 'welcome',
        title: L('الترحيب', 'Welcome'),
        type: 'ترحيب',
        message: `${greeting} ${L(A('كيف يمكننا خدمتك اليوم؟', 'كيف نقدر نخدمك اليوم؟'), 'How can we help you today?')}`,
        quickReplies: welcomeButtons,
        // WhatsApp allows 3 reply buttons; more options become a list.
        display: usesWhatsApp && welcomeButtons.length > LIMITS.whatsapp.maxButtons ? 'list' : 'buttons',
    });

    // ---- Appointments --------------------------------------------------
    if (goals.includes('appointments')) {
        if (d.bookingMethod === 'link') {
            add({
                id: 'appt_start',
                title: tx(w.booking),
                type: 'حجز',
                message: `${L('احجز بسهولة من الرابط', 'Book easily using the link')} ${emo('📅')}`.trim(),
                quickReplies: [
                    btn('appt_link', tx(w.booking), { kind: 'sendLink', url: d.bookingLink || 'https://' }),
                    agentBtn('appt_agent'),
                ],
            });
        } else if (d.bookingMethod === 'staff') {
            add({
                id: 'appt_start',
                title: tx(w.booking),
                type: 'تحويل لموظف',
                message: L(
                    `${A('سيتواصل معك أحد موظفينا لتأكيد الموعد.', 'بيتواصل معك موظف الحين لتأكيد الموعد.')} ${more(`أوقات عملنا: ${hours}.`)}`,
                    `An agent will contact you now to confirm your booking. ${more(`Our hours: ${hours}.`)}`
                ).trim(),
            });
        } else {
            const serviceButtons = services.map((s, i) => btn(`appt_s${i}`, s, go('appt_time')));
            add({
                id: 'appt_start',
                title: L('اختيار الخدمة', 'Choose service'),
                type: 'تأهيل',
                message: services.length
                    ? L(`اختر ${tx(w.service)}:`, `Choose the ${tx(w.service).toLowerCase()}:`)
                    : L(A(`يرجى كتابة ${tx(w.service)} المطلوب.`, `اكتب ${tx(w.service)} اللي تبيه.`), `Type the ${tx(w.service).toLowerCase()} you need.`),
                quickReplies: serviceButtons,
                display: usesWhatsApp && serviceButtons.length > LIMITS.whatsapp.maxButtons ? 'list' : 'buttons',
                defaultNext: go('appt_time'),
            });
            add({
                id: 'appt_time',
                title: L('اليوم والوقت', 'Day and time'),
                type: 'جمع بيانات',
                message: L(
                    `${A('يرجى كتابة اليوم والوقت المناسبين لك', 'اكتب اليوم والوقت المناسب لك')} ${emo('🕒')} ${more(`(أوقات عملنا: ${hours})`)}`,
                    `Type the day and time that suit you ${emo('🕒')} ${more(`(our hours: ${hours})`)}`
                ).replace(/\s+/g, ' ').trim(),
                defaultNext: go('appt_done'),
            });
            add({
                id: 'appt_done',
                title: L('تأكيد الحجز', 'Booking received'),
                type: 'إنهاء',
                message: L(
                    `تم استلام طلب الحجز.${emo(' ✅')} ${A('سنؤكد معك الموعد قريباً.', 'بنأكد معك الموعد قريباً.')}`,
                    `Booking request received.${emo(' ✅')} We will confirm your time shortly.`
                ).replace(/\s+/g, ' ').trim(),
            });
        }
    }

    // ---- Sales / orders ------------------------------------------------
    if (goals.includes('sales')) {
        const afterOrder = d.fulfilment === 'both' ? 'sales_fulfil' : d.fulfilment === 'delivery' ? 'sales_address' : 'sales_done';
        add({
            id: 'sales_offer',
            title: tx(w.offer),
            type: 'عرض',
            message: `${tx(w.offerMsg)}\n${d.storeLink || L('(رابط المتجر أو المنيو)', '(store or menu link)')}`,
            quickReplies: [
                btn('sales_order', L('اطلب الآن', 'Order now'), go(afterOrder)),
                agentBtn('sales_agent'),
            ],
        });
        if (d.fulfilment === 'both') {
            add({
                id: 'sales_fulfil',
                title: L('توصيل أو استلام', 'Delivery or pickup'),
                type: 'تأهيل',
                message: L(A('هل تفضّل التوصيل أم الاستلام من الفرع؟', 'تبي توصيل ولا استلام من الفرع؟'), 'Delivery, or pick up from the store?'),
                quickReplies: [
                    btn('sales_delivery', L('توصيل', 'Delivery'), go('sales_address')),
                    btn('sales_pickup', L('استلام', 'Pickup'), go('sales_done')),
                ],
            });
        }
        if (d.fulfilment !== 'pickup') {
            add({
                id: 'sales_address',
                title: L('عنوان التوصيل', 'Delivery address'),
                type: 'جمع بيانات',
                message: L(`أرسل موقعك أو عنوانك للتوصيل ${emo('📍')}`, `Send your location or address for delivery ${emo('📍')}`).trim(),
                defaultNext: go('sales_done'),
            });
        }
        add({
            id: 'sales_done',
            title: L('تأكيد الطلب', 'Order received'),
            type: 'إنهاء',
            message: L(
                `تم استلام طلبك.${emo(' ✅')} ${more(A('سنرسل لك التأكيد قريباً.', 'بنرسل لك التأكيد قريباً.'))}`,
                `Order received.${emo(' ✅')} ${more('We will send your confirmation shortly.')}`
            ).replace(/\s+/g, ' ').trim(),
        });
    }

    // ---- Customer support ----------------------------------------------
    if (goals.includes('support')) {
        add({
            id: 'support_menu',
            title: L('خدمة العملاء', 'Customer support'),
            type: 'تأهيل',
            message: L(A('كيف يمكننا مساعدتك؟', 'وش تحتاج؟'), 'What do you need?'),
            quickReplies: [
                btn('sup_hours', L('أوقات العمل', 'Opening hours'), go('support_hours')),
                btn('sup_location', L('الموقع والفروع', 'Location & branches'), go('support_location')),
                agentBtn('sup_agent'),
            ],
        });
        add({
            id: 'support_hours',
            title: L('أوقات العمل', 'Opening hours'),
            type: 'عرض',
            message: L(`أوقات عملنا: ${hours}`, `Our hours: ${hours}`),
            quickReplies: [menuBtn('sh_menu'), agentBtn('sh_agent')],
        });
        const where = branches.length > 1
            ? L(`فروعنا: ${branches.join('، ')}`, `Our branches: ${branches.join(', ')}`)
            : branches.length === 1
                ? L(`موقعنا: ${branches[0]}`, `Our location: ${branches[0]}`)
                : L('موقعنا على الخريطة:', 'Find us on the map:');
        add({
            id: 'support_location',
            title: L('الموقع والفروع', 'Location & branches'),
            type: 'عرض',
            message: d.locationLink
                ? `${where}\n${d.locationLink}`
                : branches.length ? where : `${where}\n${L('(رابط الموقع)', '(map link)')}`,
            quickReplies: [menuBtn('sl_menu'), agentBtn('sl_agent')],
        });
    }

    // ---- New leads -----------------------------------------------------
    if (goals.includes('newLeads')) {
        const options = services.length
            ? services
            : [tx(w.offer), L('استفسار عام', 'General question')];
        const leadButtons = options.map((s, i) => btn(`lead_o${i}`, s, go('leads_collect')));
        add({
            id: 'leads_q',
            title: L('اهتمام العميل', 'Interest'),
            type: 'تأهيل',
            message: L(A('ما الذي يهمك؟', 'وش اللي يهمك؟'), 'What are you interested in?'),
            quickReplies: leadButtons,
            display: usesWhatsApp && leadButtons.length > LIMITS.whatsapp.maxButtons ? 'list' : 'buttons',
        });
        const fields = (d.leadFields?.length ? d.leadFields : ['name', 'phone'])
            .map(f => LEAD_FIELDS[f]?.[lang])
            .filter(Boolean)
            .join(lang === 'ar' ? '، ' : ', ');
        add({
            id: 'leads_collect',
            title: L('بيانات التواصل', 'Contact details'),
            type: 'جمع بيانات',
            message: L(`${A('لخدمتك بشكل أسرع، يرجى إرسال:', 'عشان نخدمك أسرع، أرسل لنا:')} ${fields}`, `So we can help you faster, send us: ${fields}`),
            defaultNext: go('leads_done'),
        });
        add({
            id: 'leads_done',
            title: L('شكراً', 'Thank you'),
            type: 'إنهاء',
            message: L(`شكراً لك.${emo(' 🙏')} ${A('سيتواصل معك فريقنا قريباً.', 'بيتواصل معك فريقنا قريباً.')}`, `Thank you.${emo(' 🙏')} Our team will contact you soon.`),
        });
    }

    // ---- Reviews -------------------------------------------------------
    if (goals.includes('reviews')) {
        add({
            id: 'reviews_ask',
            title: L('طلب تقييم', 'Review request'),
            type: 'متابعة',
            message: L(`رأيك يهمنا.${emo(' ⭐')} ${A('نرجو تقييم تجربتك معنا.', 'قيّم تجربتك معنا.')}`, `Your opinion matters.${emo(' ⭐')} Rate your experience with us.`),
            quickReplies: [
                btn('rev_link', L('قيّمنا الآن', 'Rate us now'), { kind: 'sendLink', url: d.reviewLink || 'https://' }),
                btn('rev_note', L(A('لدي ملاحظة', 'عندي ملاحظة'), 'I have a comment'), go('reviews_note')),
            ],
        });
        add({
            id: 'reviews_note',
            title: L('ملاحظة العميل', 'Customer comment'),
            type: 'جمع بيانات',
            message: L(A('يرجى كتابة ملاحظتك وستصل إلى الفريق مباشرة.', 'اكتب ملاحظتك وبتوصل للفريق مباشرة.'), 'Type your comment and it goes straight to the team.'),
            defaultNext: go('reviews_done'),
        });
        add({
            id: 'reviews_done',
            title: L('شكراً', 'Thank you'),
            type: 'إنهاء',
            message: L(`شكراً لك ${emo('🙏')}`, `Thank you ${emo('🙏')}`).trim(),
        });
    }

    // ---- Abandoned follow-up (sent by the business, not a menu option) --
    if (goals.includes('abandoned')) {
        add({
            id: 'followup',
            title: L('رسالة متابعة تلقائية', 'Automatic follow-up'),
            type: 'متابعة',
            message: L(
                `${emo('👋 ')}${A('لاحظنا أنك لم تكمل طلبك. هل يمكننا مساعدتك؟', 'لاحظنا إنك ما كملت طلبك. نقدر نساعدك؟')}`,
                `${emo('👋 ')}We noticed you didn't finish your order. Can we help?`
            ),
            quickReplies: [
                btn('fu_continue', L('أكمل الطلب', 'Continue my order'), go(goals.includes('sales') ? 'sales_offer' : 'welcome')),
                btn('fu_no', L('لا، شكراً', 'No, thanks'), { kind: 'endChat' }),
            ],
            trigger: 'followup',
        });
    }

    // ---- Human agent (shared by every "talk to an agent" button) --------
    add({
        id: 'agent',
        title: L('تحويل لموظف', 'Human agent'),
        type: 'تحويل لموظف',
        message: d.handoffWhen === 'hours'
            ? L(
                A(`سيتم تحويلك إلى موظف خلال أوقات العمل (${hours}). خارج أوقات العمل سنرد عليك فور بدء الدوام.`,
                    `بنحوّلك لموظف خلال أوقات العمل (${hours}). لو كنت خارج الدوام بنرد عليك أول ما نفتح.`),
                `We will connect you to an agent during our hours (${hours}). Outside them, we reply as soon as we open.`
            )
            : L(A('سيتم تحويلك إلى أحد موظفينا الآن، لحظات من فضلك.', 'بنحوّلك لموظف الحين، لحظات.'), 'Connecting you to an agent now, one moment.'),
    });

    // Drop the shared agent stage if nothing leads to it.
    const usesAgent = stages.some(s => (s.quickReplies || []).some(q => q.next?.kind === 'goToStage' && q.next.stageId === 'agent'));
    return usesAgent ? stages : stages.filter(s => s.id !== 'agent');
};

// Everything the generated flow depends on. When this changes, the preview
// regenerates the flow (or asks first, if the client edited it by hand).
export const flowSourceKey = (project, language) => JSON.stringify({
    language,
    name: project.projectName,
    niche: project.niche,
    platform: project.platform,
    goals: [...(project.goals || [])].sort(),
    details: project.details,
});
