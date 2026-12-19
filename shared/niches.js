// Business types the client picks from on the "Your business" screen.
// `goals` are pre-selected on the next screen; `words` tune the generated
// bot messages so a restaurant says "order" and a clinic says "appointment".
// Every visible string has Arabic and English.

export const NICHES = [
    {
        id: 'restaurant',
        icon: 'UtensilsCrossed',
        name: { ar: 'مطعم', en: 'Restaurant' },
        goals: ['sales', 'support', 'reviews'],
        words: {
            offer: { ar: 'المنيو والطلب', en: 'Menu & order' },
            offerMsg: { ar: 'تصفّح المنيو واطلب من الرابط:', en: 'Browse the menu and order here:' },
            booking: { ar: 'حجز طاولة', en: 'Book a table' },
            service: { ar: 'عدد الأشخاص', en: 'Party size' },
        },
    },
    {
        id: 'cafe',
        icon: 'Coffee',
        name: { ar: 'كافيه', en: 'Café' },
        goals: ['sales', 'reviews'],
        words: {
            offer: { ar: 'المنيو والطلب', en: 'Menu & order' },
            offerMsg: { ar: 'تصفّح المنيو واطلب من الرابط:', en: 'Browse the menu and order here:' },
            booking: { ar: 'حجز طاولة', en: 'Book a table' },
            service: { ar: 'عدد الأشخاص', en: 'Party size' },
        },
    },
    {
        id: 'clinic',
        icon: 'Stethoscope',
        name: { ar: 'عيادة', en: 'Clinic' },
        goals: ['appointments', 'support'],
        words: {
            offer: { ar: 'خدماتنا', en: 'Our services' },
            offerMsg: { ar: 'تعرّف على خدماتنا من الرابط:', en: 'See our services here:' },
            booking: { ar: 'حجز موعد', en: 'Book appointment' },
            service: { ar: 'العيادة', en: 'Department' },
        },
    },
    {
        id: 'salon',
        icon: 'Scissors',
        name: { ar: 'صالون وتجميل', en: 'Salon & beauty' },
        goals: ['appointments', 'reviews'],
        words: {
            offer: { ar: 'الخدمات والأسعار', en: 'Services & prices' },
            offerMsg: { ar: 'الخدمات والأسعار من الرابط:', en: 'Services and prices here:' },
            booking: { ar: 'حجز موعد', en: 'Book appointment' },
            service: { ar: 'الخدمة', en: 'Service' },
        },
    },
    {
        id: 'store',
        icon: 'ShoppingBag',
        name: { ar: 'متجر إلكتروني', en: 'Online store' },
        goals: ['sales', 'support', 'abandoned'],
        words: {
            offer: { ar: 'تسوّق الآن', en: 'Shop now' },
            offerMsg: { ar: 'تسوّق أحدث المنتجات من الرابط:', en: 'Shop the latest products here:' },
            booking: { ar: 'حجز طلب', en: 'Reserve order' },
            service: { ar: 'المنتج', en: 'Product' },
        },
    },
    {
        id: 'realestate',
        icon: 'Building2',
        name: { ar: 'عقارات', en: 'Real estate' },
        goals: ['newLeads', 'appointments'],
        words: {
            offer: { ar: 'العقارات المتاحة', en: 'Listings' },
            offerMsg: { ar: 'شوف العقارات المتاحة من الرابط:', en: 'See available listings here:' },
            booking: { ar: 'حجز معاينة', en: 'Book a viewing' },
            service: { ar: 'نوع العقار', en: 'Property type' },
        },
    },
    {
        id: 'gym',
        icon: 'Dumbbell',
        name: { ar: 'نادي رياضي', en: 'Gym & fitness' },
        goals: ['newLeads', 'appointments'],
        words: {
            offer: { ar: 'الاشتراكات', en: 'Memberships' },
            offerMsg: { ar: 'تفاصيل الاشتراكات من الرابط:', en: 'Membership details here:' },
            booking: { ar: 'حجز حصة', en: 'Book a session' },
            service: { ar: 'نوع الحصة', en: 'Session type' },
        },
    },
    {
        id: 'hotel',
        icon: 'BedDouble',
        name: { ar: 'فندق', en: 'Hotel' },
        goals: ['appointments', 'support', 'reviews'],
        words: {
            offer: { ar: 'الغرف والأسعار', en: 'Rooms & rates' },
            offerMsg: { ar: 'الغرف والأسعار من الرابط:', en: 'Rooms and rates here:' },
            booking: { ar: 'حجز غرفة', en: 'Book a room' },
            service: { ar: 'نوع الغرفة', en: 'Room type' },
        },
    },
    {
        id: 'education',
        icon: 'GraduationCap',
        name: { ar: 'تعليم وتدريب', en: 'Education & training' },
        goals: ['newLeads', 'support'],
        words: {
            offer: { ar: 'الدورات', en: 'Courses' },
            offerMsg: { ar: 'الدورات المتاحة من الرابط:', en: 'Available courses here:' },
            booking: { ar: 'التسجيل', en: 'Register' },
            service: { ar: 'الدورة', en: 'Course' },
        },
    },
    {
        id: 'other',
        icon: 'Sparkles',
        name: { ar: 'أخرى', en: 'Other' },
        goals: ['support', 'newLeads'],
        words: {
            offer: { ar: 'خدماتنا', en: 'Our services' },
            offerMsg: { ar: 'تعرّف على خدماتنا من الرابط:', en: 'See our services here:' },
            booking: { ar: 'حجز موعد', en: 'Book appointment' },
            service: { ar: 'الخدمة', en: 'Service' },
        },
    },
];

export const getNiche = (id) => NICHES.find(n => n.id === id) || NICHES.find(n => n.id === 'other');

export const GOAL_IDS = ['appointments', 'sales', 'support', 'reviews', 'newLeads', 'abandoned'];
