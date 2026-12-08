// Fixed per-business-type templates ("blueprints").
//
// The client answers a few short questions; the answers fill the same
// `details` object the offline generator (flowGenerator.js) understands, and
// the blueprint tells Claude which stages every journey of this type must
// contain. That keeps the AI output consistent from one client to the next:
// Claude writes the words and the branching, the blueprint fixes the skeleton.
//
// Shared by the browser (questions) and the server (AI instructions).

// ---- Question bank ---------------------------------------------------------
// `detail` is the key the answer is stored under in `details`.
export const QUESTIONS = {
    fulfilment: {
        detail: 'fulfilment',
        type: 'choice',
        label: { ar: 'كيف يستلم عميلك طلبه؟', en: 'How do customers get their order?' },
        options: [
            { value: 'delivery', ar: 'توصيل', en: 'Delivery' },
            { value: 'pickup', ar: 'استلام من الفرع', en: 'Pickup' },
            { value: 'both', ar: 'الاثنين', en: 'Both' },
        ],
    },
    bookingMethod: {
        detail: 'bookingMethod',
        type: 'choice',
        label: { ar: 'كيف تفضّل استقبال الحجوزات؟', en: 'How should bookings work?' },
        options: [
            { value: 'collect', ar: 'البوت يجمع التفاصيل', en: 'Bot collects details' },
            { value: 'link', ar: 'رابط حجز جاهز', en: 'Booking link' },
            { value: 'staff', ar: 'موظف يتواصل', en: 'Staff calls back' },
        ],
    },
    services: {
        detail: 'services',
        type: 'text',
        optional: true,
        label: { ar: 'أهم خدماتك أو منتجاتك', en: 'Your main services or products' },
        placeholder: { ar: 'مثال: قص، صبغة، عناية بالبشرة', en: 'e.g. haircut, colour, skincare' },
    },
    storeLink: {
        detail: 'storeLink',
        type: 'text',
        optional: true,
        inputMode: 'url',
        label: { ar: 'رابط المنيو أو المتجر', en: 'Menu or store link' },
        placeholder: { ar: 'https://', en: 'https://' },
    },
    hours: {
        detail: 'hoursDays',
        type: 'choice',
        label: { ar: 'أيام العمل', en: 'Working days' },
        options: [
            { value: 'daily', ar: 'يومياً', en: 'Every day' },
            { value: 'sunThu', ar: 'الأحد – الخميس', en: 'Sun – Thu' },
            { value: 'satThu', ar: 'السبت – الخميس', en: 'Sat – Thu' },
        ],
    },
    tone: {
        detail: 'tone',
        type: 'choice',
        label: { ar: 'بأي نبرة يتكلم البوت؟', en: 'How should the bot sound?' },
        options: [
            { value: 'friendly', ar: 'ودّية بلهجتنا', en: 'Warm & friendly' },
            { value: 'formal', ar: 'رسمية راقية', en: 'Formal & refined' },
            { value: 'short', ar: 'مختصرة ومباشرة', en: 'Short & direct' },
        ],
    },
};

// ---- Blueprints ------------------------------------------------------------
// `questions`: asked in this order (tone is always last).
// `mustHave`: stages Claude must include (English, for the model).
// `guidance`: extra direction for the model.
const B = (questions, mustHave, guidance) => ({ questions: [...questions, 'tone'], mustHave, guidance });

export const BLUEPRINTS = {
    restaurant: B(['fulfilment', 'storeLink', 'hours'], [
        'welcome menu',
        'menu / order (send the menu link)',
        'delivery or pickup choice when both are offered',
        'delivery address collection when delivery is offered',
        'order confirmation',
        'opening hours and location',
        'human agent hand-off',
    ], 'Food business: appetising, quick. Table booking only if the goals include appointments.'),
    cafe: B(['fulfilment', 'storeLink', 'hours'], [
        'welcome menu',
        'menu / order',
        'pickup or delivery',
        'order confirmation',
        'hours and location',
        'human agent hand-off',
    ], 'Specialty cafe: warm, stylish, short messages.'),
    clinic: B(['bookingMethod', 'services', 'hours'], [
        'welcome menu',
        'choose department / service',
        'appointment request (day and time, patient name)',
        'appointment confirmation',
        'hours and location',
        'emergency note: in an emergency call the emergency number, the bot does not give medical advice',
        'human agent hand-off',
    ], 'Healthcare: reassuring and precise. Never give medical advice or diagnoses.'),
    salon: B(['bookingMethod', 'services', 'hours'], [
        'welcome menu',
        'services and prices (link or list)',
        'choose service',
        'appointment request (day and time)',
        'booking confirmation',
        'human agent hand-off',
    ], 'Beauty: elegant, warm, pampering.'),
    store: B(['fulfilment', 'storeLink', 'services'], [
        'welcome menu',
        'shop now (store link)',
        'order tracking request (collect order number)',
        'returns and exchange question',
        'human agent hand-off',
    ], 'E-commerce: help people buy, track and return. If the goals include abandoned, add a follow-up stage with trigger "followup".'),
    realestate: B(['bookingMethod', 'services'], [
        'welcome menu',
        'buy / rent / invest choice',
        'property type and preferred area',
        'budget range',
        'contact details collection',
        'viewing appointment request',
        'human agent hand-off',
    ], 'Real estate: qualify the lead (intent, area, budget) before handing to an agent.'),
    gym: B(['bookingMethod', 'services', 'hours'], [
        'welcome menu',
        'memberships and prices',
        'free trial / session booking',
        'class schedule question',
        'contact details collection',
        'human agent hand-off',
    ], 'Fitness: energetic and motivating.'),
    hotel: B(['bookingMethod', 'services'], [
        'welcome menu',
        'rooms and rates',
        'booking request (dates, guests)',
        'facilities and services',
        'location and directions',
        'human agent hand-off',
    ], 'Hospitality: five-star, gracious and refined.'),
    education: B(['bookingMethod', 'services'], [
        'welcome menu',
        'courses list',
        'course details and schedule',
        'registration (name, phone, course)',
        'registration confirmation',
        'human agent hand-off',
    ], 'Education: clear and encouraging.'),
    other: B(['services', 'bookingMethod'], [
        'welcome menu',
        'services overview',
        'enquiry or request collection',
        'contact details collection',
        'human agent hand-off',
    ], 'General business: infer the right journey from the description and services.'),
};

export const getBlueprint = (niche) => BLUEPRINTS[niche] || BLUEPRINTS.other;

// Questions for a business type, resolved to their definitions.
export const questionsFor = (niche) => getBlueprint(niche).questions.map(id => ({ id, ...QUESTIONS[id] }));
