export const dictionary = {
    ar: {
        // General
        next: 'التالي',
        back: 'السابق',
        save: 'حفظ المسار',
        saveAs: 'حفظ باسم...',
        savedJourneys: 'المسارات المحفوظة',
        export: 'تصدير',
        undo: 'استرجاع',
        redo: 'إعادة',
        startOver: 'ابدأ من جديد',
        confirmStartOver: 'متأكد تبي تبدأ من جديد؟ بينمسح كل اللي اخترته.',
        deleteStage: 'حذف المرحلة',
        deleteButton: 'حذف الزر',
        confirmDeleteStage: 'حذف المرحلة «{name}»؟ الأزرار اللي توديها بتحتاج وجهة جديدة.',
        confirmReplaceTemplate: 'القالب بيستبدل المراحل الحالية. تكمل؟',
        linkUrl: 'الرابط',
        linkUrlInvalid: 'اكتب رابط كامل يبدأ بـ https://',
        poweredBy: 'مدعوم من Elegant Options',

        // Step 0
        selectLanguage: 'اختر لغة الواجهة',
        arabic: 'العربية',
        english: 'English',

        // Step 1
        projectSetupTitle: 'إعداد المشروع',
        projectNameLabel: 'اسم المشروع',
        projectNamePlaceholder: 'مثال: مطعم الأناقة',
        nicheLabel: 'نوع النشاط',
        nichePlaceholder: 'مثال: مطعم، عيادة، متجر...',
        platformLabel: 'القناة',
        whatsapp: 'WhatsApp',
        instagram: 'Instagram',
        both: 'الاثنين (WhatsApp & Instagram)',
        startBuilder: 'ابدأ بناء المسار',

        // Step 2
        goalsTitle: 'ما هي أهدافك من الأتمتة؟',
        goalAppointments: 'حجز مواعيد',
        goalSales: 'مبيعات / طلبات',
        goalSupport: 'خدمة عملاء',
        goalReviews: 'رفع التقييمات',
        goalNewLeads: 'استقبال عملاء جدد',
        goalAbandoned: 'استرجاع العملاء غير المكتملين',

        // Step 3
        smartQTitle: 'معلومات تساعدنا نبني الأتمتة بدقة',
        behaviorTitle: 'سلوك العملاء',
        qWorkingHours: 'هل لديك أوقات عمل محددة؟',
        qHandoff: 'هل تريد تحويل المحادثة لموظف في حالات معينة؟',
        qLinks: 'هل لديك روابط مهمة تريد إرسالها تلقائياً؟',
        qCollectPhone: 'هل تريد جمع رقم العميل؟',
        qCollectLocation: 'هل تريد جمع الموقع؟',
        qAutoConfirm: 'هل تريد تأكيد الطلب تلقائياً؟',
        qMultipleBranches: 'هل لديك أكثر من فرع؟',

        toneTitle: 'أسلوب الرد',
        tFormal: 'الرد رسمي',
        tFriendly: 'الرد ودي',
        tShort: 'الرد سريع مختصر',
        tDetailed: 'الرد تفصيلي',

        priorityTitle: 'الأولويات',
        pSales: 'التركيز على المبيعات',
        pBooking: 'التركيز على الحجز',
        pSupport: 'التركيز على خدمة العملاء',
        pAutomation: 'تقليل تدخل الموظفين',

        // Step 4
        builderTitle: 'بناء المسار',
        templates: 'قوالب جاهزة',
        simpleMode: 'الوضع المبسط',
        addStage: '+ إضافة مرحلة',
        stageName: 'اسم المرحلة',
        stageType: 'نوع المرحلة',
        stageMessage: 'رسالة البوت',
        addButton: '+ إضافة زر',
        buttonName: 'اسم الزر',
        routeTo: 'مسار الزر:',
        routeNext: 'الانتقال إلى المرحلة التالية تلقائياً',
        routeSpecific: 'الانتقال إلى مرحلة محددة',
        routeHandoff: 'تحويل لموظف',
        routeEnd: 'إنهاء',
        routeLink: 'إرسال رابط',

        // Types
        typeWelcome: 'ترحيب',
        typeQualify: 'تأهيل',
        typeCollect: 'جمع بيانات',
        typeOffer: 'عرض',
        typeBook: 'حجز',
        typeFollowUp: 'متابعة',
        typeHandoff: 'تحويل لموظف',
        typeEnd: 'إنهاء',

        advOptions: 'خيارات متقدمة',
        stagesCount: 'عدد المراحل:',
        buttonsCount: 'عدد الأزرار:',
        handoffStatus: 'تحويل لموظف:',
        yes: 'نعم',
        no: 'لا',

        // Step 5
        simulatorTitle: 'تجربة المسار',
        simPlatformToggle: 'تبديل المنصة',
        typing: 'يكتب الآن...',
        demoEnded: 'انتهى المسار التجريبي.',
        simHandoffMsg: 'سيتم تحويلك الآن لموظف. يرجى الانتظار.',
        simNoLink: 'لا يوجد رابط',
        simLoopStopped: 'توقفت التجربة: المسار يرجع لنفس المراحل بدون نهاية. راجع توجيه الأزرار والمراحل.',
        simNoStages: 'لا يوجد مراحل في المسار. يرجى إضافة مراحل للبدء.',

        // Step 6
        approvalTitle: 'الموافقة والإرسال',
        copySummary: 'نسخ الملخص',
        downloadJSON: 'تحميل JSON',
        sendWhatsApp: 'إرسال عبر واتساب',

        // Toasts/Validation
        reqField: 'هذا الحقل مطلوب',
        toastTemplate: 'اختر قالب لتسريع البناء',
        toastButtons: 'أضف أزرار لتوجيه العميل',
        toastRoute: 'حدد مسار كل زر لتحكم كامل'
    },
    en: {
        // General
        next: 'Next',
        back: 'Back',
        save: 'Save Journey',
        saveAs: 'Save As...',
        savedJourneys: 'Saved Journeys',
        export: 'Export',
        undo: 'Undo',
        redo: 'Redo',
        startOver: 'Start over',
        confirmStartOver: 'Start over? Everything you picked will be cleared.',
        deleteStage: 'Delete stage',
        deleteButton: 'Delete button',
        confirmDeleteStage: 'Delete the stage "{name}"? Buttons that lead to it will need a new destination.',
        confirmReplaceTemplate: 'This template will replace your current stages. Continue?',
        linkUrl: 'Link',
        linkUrlInvalid: 'Enter a full link starting with https://',
        poweredBy: 'Powered by Elegant Options',

        // Step 0
        selectLanguage: 'Choose Interface Language',
        arabic: 'العربية',
        english: 'English',

        // Step 1
        projectSetupTitle: 'Project Setup',
        projectNameLabel: 'Project Name',
        projectNamePlaceholder: 'e.g. Elegant Options',
        nicheLabel: 'Niche / Activity',
        nichePlaceholder: 'e.g. Restaurant, Clinic, Store...',
        platformLabel: 'Platform',
        whatsapp: 'WhatsApp',
        instagram: 'Instagram',
        both: 'Both (WhatsApp & Instagram)',
        startBuilder: 'Start Building',

        // Step 2
        goalsTitle: 'What are your automation goals?',
        goalAppointments: 'Book Appointments',
        goalSales: 'Sales / Orders',
        goalSupport: 'Customer Support',
        goalReviews: 'Increase Reviews',
        goalNewLeads: 'Acquire New Leads',
        goalAbandoned: 'Recover Abandoned Carts',

        // Step 3
        smartQTitle: 'Info to build your automation accurately',
        behaviorTitle: 'Customer Behavior',
        qWorkingHours: 'Do you have specific working hours?',
        qHandoff: 'Do you want to handoff to a human in specific cases?',
        qLinks: 'Do you have important links to send automatically?',
        qCollectPhone: 'Do you want to collect customer phone numbers?',
        qCollectLocation: 'Do you want to collect location?',
        qAutoConfirm: 'Do you want to confirm orders automatically?',
        qMultipleBranches: 'Do you have multiple branches?',

        toneTitle: 'Reply Tone',
        tFormal: 'Formal',
        tFriendly: 'Friendly',
        tShort: 'Brief and Fast',
        tDetailed: 'Detailed',

        priorityTitle: 'Priorities',
        pSales: 'Focus on Sales',
        pBooking: 'Focus on Booking',
        pSupport: 'Focus on Support',
        pAutomation: 'Minimize Human Intervention',

        // Step 4
        builderTitle: 'Journey Builder',
        templates: 'Templates Gallery',
        simpleMode: 'Simplified Mode',
        addStage: '+ Add Stage',
        stageName: 'Stage Name',
        stageType: 'Stage Type',
        stageMessage: 'Bot Message',
        addButton: '+ Add Button',
        buttonName: 'Button Name',
        routeTo: 'Button Path:',
        routeNext: 'Go to next stage automatically',
        routeSpecific: 'Go to specific stage',
        routeHandoff: 'Handoff to human',
        routeEnd: 'End',
        routeLink: 'Send Link',

        // Types
        typeWelcome: 'Welcome',
        typeQualify: 'Qualify',
        typeCollect: 'Collect Data',
        typeOffer: 'Offer',
        typeBook: 'Book',
        typeFollowUp: 'Follow Up',
        typeHandoff: 'Handoff to Human',
        typeEnd: 'End',

        advOptions: 'Advanced Options',
        stagesCount: 'Stages Count:',
        buttonsCount: 'Buttons Count:',
        handoffStatus: 'Human Handoff:',
        yes: 'Yes',
        no: 'No',

        // Step 5
        simulatorTitle: 'Simulator',
        simPlatformToggle: 'Switch Platform',
        typing: 'typing...',
        demoEnded: 'Demo journey ended.',
        simHandoffMsg: 'You will be transferred to an agent. Please wait.',
        simNoLink: 'No link set',
        simLoopStopped: 'Demo stopped: the journey keeps looping through the same stages. Check where your buttons and stages lead.',
        simNoStages: 'There are no stages in this journey yet. Add stages to start.',

        // Step 6
        approvalTitle: 'Approval & Send',
        copySummary: 'Copy Summary',
        downloadJSON: 'Download JSON',
        sendWhatsApp: 'Send via WhatsApp',

        // Toasts
        reqField: 'This field is required',
        toastTemplate: 'Choose a template to build faster',
        toastButtons: 'Add buttons to guide the customer',
        toastRoute: 'Set the path for each button for full control'
    }
};

export const t = (lang, key) => {
    return dictionary[lang]?.[key] || key;
};
