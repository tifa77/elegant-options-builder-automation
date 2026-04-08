export const templates = [
    {
        id: 'restaurant',
        name: { ar: 'مطعم', en: 'Restaurant' },
        stages: [
            {
                id: 's1', title: 'ترحيب', type: 'ترحيب', message: 'مرحباً بك في {ProjectName}! 🍔 كيف يمكننا خدمتك اليوم؟', buttons: [
                    { id: 'b1', label: 'المنيو والطلب', target: 's2' },
                    { id: 'b2', label: 'حجز طاولة', target: 's3' },
                    { id: 'b3', label: 'تحدث مع موظف', target: 's4' }
                ]
            },
            {
                id: 's2', title: 'المنيو', type: 'عرض', message: 'بإمكانك تصفح المنيو وطلب وجبتك المفضلة من الرابط التالي:', buttons: [
                    { id: 'b4', label: 'تصفح المنيو', target: 'link', url: 'https://example.com/menu' },
                    { id: 'b5', label: 'العودة', target: 's1' }
                ]
            },
            {
                id: 's3', title: 'حجز', type: 'حجز', message: 'لحجز طاولة، يرجى تزويدنا بعدد الأشخاص والوقت المناسب.', buttons: [
                    { id: 'b6', label: 'تأكيد الحجز', target: 's5' },
                    { id: 'b7', label: 'العودة', target: 's1' }
                ]
            },
            { id: 's4', title: 'موظف', type: 'تحويل لموظف', message: 'سيتم تحويلك الآن لموظف خدمة العملاء. يرجى الانتظار قليلاً.', buttons: [] },
            { id: 's5', title: 'إنهاء', type: 'إنهاء', message: 'شكراً لك! تم استلام طلبك.', buttons: [] }
        ]
    },
    {
        id: 'clinic',
        name: { ar: 'عيادة', en: 'Clinic' },
        stages: [
            {
                id: 's1', title: 'ترحيب', type: 'ترحيب', message: 'أهلاً بك في عيادات {ProjectName}. نتمنى لك دوام الصحة والعافية. كيف يمكننا مساعدتك؟', buttons: [
                    { id: 'b1', label: 'حجز موعد', target: 's2' },
                    { id: 'b2', label: 'الاستعلام عن النتائج', target: 's3' },
                ]
            },
            {
                id: 's2', title: 'حجز', type: 'حجز', message: 'يرجى اختيار العيادة التي ترغب بالحجز بها:', buttons: [
                    { id: 'b3', label: 'عيادة الأسنان', target: 's4' },
                    { id: 'b4', label: 'عيادة الجلدية', target: 's4' },
                    { id: 'b5', label: 'العودة', target: 's1' }
                ]
            },
            { id: 's3', title: 'نتائج', type: 'تحويل لموظف', message: 'سيقوم موظف الاستقبال بتزويدك بالنتائج حالاً.', buttons: [] },
            { id: 's4', title: 'إنهاء', type: 'إنهاء', message: 'شكراً لتواصلك معنا. سنتواصل معك لتأكيد الموعد.', buttons: [] },
        ]
    },
    {
        id: 'ecommerce',
        name: { ar: 'متجر إلكتروني', en: 'E-commerce' },
        stages: [
            {
                id: 's1', title: 'ترحيب', type: 'ترحيب', message: 'أهلاً بك في متجر {ProjectName}! 🛍️ تسوق أحدث المنتجات الآن.', buttons: [
                    { id: 'b1', label: 'تتبع الطلب', target: 's2' },
                    { id: 'b2', label: 'تصفح المتجر', target: 'link', url: 'https://example.com/shop' },
                ]
            },
            {
                id: 's2', title: 'تتبع', type: 'تأهيل', message: 'يرجى تزويدنا برقم الطلب لتتبع شحنتك.', buttons: [
                    { id: 'b3', label: 'تحدث مع موظف', target: 's3' }
                ]
            },
            { id: 's3', title: 'تحويل', type: 'تحويل لموظف', message: 'نحن هنا لمساعدتك. سيتم الرد عليك في أقرب وقت.', buttons: [] },
        ]
    },
    // Placeholders for remaining to meet the 8 requested templates:
    { id: 'beauty', name: { ar: 'صالون / تجميل', en: 'Beauty Salon' }, stages: [{ id: 's1', title: 'ترحيب', type: 'ترحيب', message: 'أهلاً بك في صالون {ProjectName}.', buttons: [{ id: 'b1', label: 'حجز', target: 's2' }] }, { id: 's2', title: 'إنهاء', type: 'إنهاء', message: 'شكرا', buttons: [] }] },
    { id: 'realestate', name: { ar: 'عقارات', en: 'Real Estate' }, stages: [{ id: 's1', title: 'ترحيب', type: 'ترحيب', message: 'عقارات {ProjectName} ترحب بك.', buttons: [{ id: 'b1', label: 'استفسار', target: 's2' }] }, { id: 's2', title: 'إنهاء', type: 'إنهاء', message: 'شكرا', buttons: [] }] },
    { id: 'gym', name: { ar: 'نادي صحي', en: 'Gym/Fitness' }, stages: [{ id: 's1', title: 'ترحيب', type: 'ترحيب', message: 'نادي {ProjectName} يرحب بك.', buttons: [{ id: 'b1', label: 'اشتراك', target: 's2' }] }, { id: 's2', title: 'إنهاء', type: 'إنهاء', message: 'شكرا', buttons: [] }] },
    { id: 'hotel', name: { ar: 'فندق', en: 'Hotel' }, stages: [{ id: 's1', title: 'ترحيب', type: 'ترحيب', message: 'فندق {ProjectName} يتمنى لك إقامة ممتعة.', buttons: [{ id: 'b1', label: 'حجز', target: 's2' }] }, { id: 's2', title: 'إنهاء', type: 'إنهاء', message: 'شكرا', buttons: [] }] },
    { id: 'generic', name: { ar: 'عام', en: 'Generic' }, stages: [{ id: 's1', title: 'ترحيب', type: 'ترحيب', message: 'مرحباً، {ProjectName} في خدمتك.', buttons: [{ id: 'b1', label: 'تحدث معنا', target: 's2' }] }, { id: 's2', title: 'تحويل', type: 'تحويل لموظف', message: 'لحظات ونكون معك.', buttons: [] }] },
];

export const generateId = () => Math.random().toString(36).substr(2, 9);
