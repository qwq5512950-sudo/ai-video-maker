import type { AspectRatio, DurationSeconds, Language, PlanId, VideoStyleId } from '../types';

export interface TranslationDictionary {
  brand: string;
  nav: {
    home: string;
    create: string;
    projects: string;
    history: string;
    pricing: string;
    dashboard: string;
    login: string;
    register: string;
    logout: string;
    menu: string;
    closeMenu: string;
    switchLangLabel: string;
  };
  statuses: {
    saved: string;
    processing: string;
    completed: string;
    failed: string;
  };
  home: {
    kicker: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    heroImageAlt: string;
    heroNoticeTitle: string;
    heroNoticeDesc: string;
    specsStrip: Array<{ label: string; value: string }>;
    workflowHeading: string;
    workflowSubheading: string;
    workflowSteps: Array<{ index: string; title: string; description: string }>;
    stylesHeading: string;
    stylesSubheading: string;
    openInStudio: string;
    aspectHeading: string;
    aspectSubheading: string;
    finalCtaTitle: string;
    finalCtaDesc: string;
    finalCtaButton: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    loginButton: string;
    registerButton: string;
    demoAccessButton: string;
    demoAccessNote: string;
    noAccountText: string;
    hasAccountText: string;
    goToRegister: string;
    goToLogin: string;
    confirmationRequiredTitle: string;
    confirmationRequiredBody: string;
    errors: {
      invalidEmail: string;
      shortPassword: string;
      emptyName: string;
      invalidCredentials: string;
      emailExists: string;
      emailNotConfirmed: string;
      weakPassword: string;
      rateLimited: string;
      invalidSupabaseConfig: string;
      secretKeyNotAllowed: string;
      networkError: string;
      generic: string;
    };
  };
  dashboard: {
    heading: string;
    welcomePrefix: string;
    subtitle: string;
    creditsCardTitle: string;
    creditsAvailableLabel: string;
    creditsMonthlyLabel: string;
    planLabel: string;
    queuedRequestsLabel: string;
    upgradePlanButton: string;
    newVideoButton: string;
    integrationBannerTitle: string;
    integrationBannerDesc: string;
    supabaseStatusLabel: string;
    supabaseReadyText: string;
    supabaseConnectedText: string;
    recentHeading: string;
    viewAllHistory: string;
    emptyRecentTitle: string;
    emptyRecentDesc: string;
    createFirstButton: string;
  };
  studio: {
    heading: string;
    subtitle: string;
    authRequiredTitle: string;
    authRequiredDesc: string;
    authRequiredCta: string;
    activateDemoCta: string;
    modeLabel: string;
    demoModeTitle: string;
    demoModeDesc: string;
    edgeModeTitle: string;
    edgeModeDesc: string;
    edgeMessages: {
      demoSaved: string;
      edgeNotDeployed: string;
      providerPending: string;
    };
    promptLabel: string;
    promptPlaceholder: string;
    promptHelper: string;
    styleLabel: string;
    durationLabel: string;
    aspectRatioLabel: string;
    secondsUnit: string;
    estimatedCostLabel: string;
    creditsUnit: string;
    creditsNote: string;
    generateButton: string;
    savingButton: string;
    providerNoticeTitle: string;
    providerNoticeBody: string;
    resultBannerTitle: string;
    resultBannerBody: string;
    viewHistoryCta: string;
    previewPanelTitle: string;
    previewEmptyPrompt: string;
    previewRequirementNote: string;
    validationEmptyPrompt: string;
    validationShortPrompt: string;
    samplePromptsLabel: string;
    samplePrompts: string[];
    saveErrors: {
      authRequired: string;
      rlsDenied: string;
      schemaError: string;
      invalidConfig: string;
      secretKeyNotAllowed: string;
      networkError: string;
      generic: string;
    };
  };
  projects: {
    heading: string;
    subtitle: string;
    newProjectButton: string;
    searchPlaceholder: string;
    allStatuses: string;
    openEditButton: string;
    loadInStudioButton: string;
    deleteButton: string;
    confirmDeleteButton: string;
    editorTitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    promptLabel: string;
    promptPlaceholder: string;
    styleLabel: string;
    durationLabel: string;
    aspectRatioLabel: string;
    statusLabel: string;
    createdAtLabel: string;
    updatedAtLabel: string;
    estimatedCostLabel: string;
    saveChangesButton: string;
    savingChangesButton: string;
    cancelButton: string;
    savedSuccessToast: string;
    deletedSuccessToast: string;
    validationShortPrompt: string;
    rlsProtectionNote: string;
    providerPendingNote: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyCta: string;
    noFilterMatchTitle: string;
    noFilterMatchDesc: string;
    clearFilters: string;
    summaryTotal: string;
    checkEdgeButton: string;
    checkingEdgeButton: string;
    edgeDemoToast: string;
    edgePendingToast: string;
    edgeNotDeployedToast: string;
  };
  history: {
    heading: string;
    subtitle: string;
    searchPlaceholder: string;
    allRatios: string;
    allStatuses: string;
    reuseSettings: string;
    deleteRequest: string;
    confirmDelete: string;
    providerRequiredNote: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyCta: string;
    noFilterMatchTitle: string;
    noFilterMatchDesc: string;
    clearFilters: string;
    createdAtLabel: string;
    estimatedCostShort: string;
    refreshButton: string;
    loadingText: string;
    loadErrorTitle: string;
    loadErrorRls: string;
    loadErrorAuth: string;
    loadErrorNetwork: string;
    loadErrorConfig: string;
    loadErrorGeneric: string;
    retryButton: string;
  };
  videoOutput: {
    heading: string;
    openLink: string;
    playbackError: string;
  };
  pricing: {
    heading: string;
    subtitle: string;
    monthlyLabel: string;
    annualLabel: string;
    annualDiscountNote: string;
    perMonth: string;
    billedAnnually: string;
    creditsPerMonth: string;
    maxDurationLabel: string;
    resolutionLabel: string;
    queueLabel: string;
    selectPlanCta: string;
    currentPlanCta: string;
    loginToSelectCta: string;
    mvpBillingNoticeTitle: string;
    mvpBillingNoticeBody: string;
    planUpdatedToast: string;
    matrixHeading: string;
    matrixFeatureCol: string;
    matrixRows: Array<{ feature: string; values: Record<PlanId, string> }>;
  };
  plans: Record<
    PlanId,
    {
      name: string;
      audience: string;
      description: string;
      highlights: string[];
    }
  >;
  styles: Record<
    VideoStyleId,
    {
      name: string;
      summary: string;
    }
  >;
  aspectRatios: Record<
    AspectRatio,
    {
      label: string;
      useCase: string;
    }
  >;
  durations: Record<DurationSeconds, string>;
  footer: {
    tagline: string;
    architectureNote: string;
    copyright: string;
  };
}

export const translations: Record<Language, TranslationDictionary> = {
  ar: {
    brand: 'AI Video Maker',
    nav: {
      home: 'الرئيسية',
      create: 'إنشاء فيديو',
      projects: 'مشاريعي',
      history: 'السجل',
      pricing: 'الباقات',
      dashboard: 'لوحة التحكم',
      login: 'تسجيل الدخول',
      register: 'إنشاء حساب',
      logout: 'تسجيل الخروج',
      menu: 'القائمة',
      closeMenu: 'إغلاق القائمة',
      switchLangLabel: 'EN',
    },
    statuses: {
      saved: 'محفوظ',
      processing: 'قيد المعالجة',
      completed: 'مكتمل',
      failed: 'فشل',
    },
    home: {
      kicker: 'منصة صناعة الفيديو بالذكاء الاصطناعي · نسخة أولية جاهزة للربط',
      heroTitle: 'صمّم مشاهد الفيديو من النص بدقة إخراجية متكاملة',
      heroSubtitle:
        'اكتب وصف المشهد، وحدد الأسلوب البصري والمدة ونسبة العرض، وتابع رصيدك وسجل طلباتك في بيئة عمل عربية وإنجليزية مصممة للفرق وصنّاع المحتوى.',
      primaryCta: 'افتح استوديو الإنشاء',
      secondaryCta: 'استكشف الباقات',
      heroImageAlt: 'استوديو مونتاج وإنتاج فيديو داكن بإضاءة بنفسجية وسماوية',
      heroNoticeTitle: 'شفافية التشغيل في النسخة الأولية (MVP)',
      heroNoticeDesc:
        'تتيح المنصة إعداد الفيديوهات وحفظها ومتابعتها عبر Supabase. تم ربط مزود Magic Hour لتوليد الفيديو الحقيقي؛ مدة التوليد في حساب المزود الحالي محدودة بعشر ثوانٍ.',
      specsStrip: [
        { label: 'الأبعاد المدعومة', value: '9:16 · 16:9 · 1:1' },
        { label: 'المدد المتاحة', value: '5 – 30 ثانية' },
        { label: 'اللغات الافتراضية', value: 'العربية والإنجليزية' },
        { label: 'جاهزية البيانات', value: 'Supabase Schema + RLS' },
      ],
      workflowHeading: 'آلية العمل من الفكرة إلى قائمة الطلبات',
      workflowSubheading:
        'خطوات واضحة لتجهيز كل مشهد قبل إرساله إلى محرك التوليد عند ربط المزود.',
      workflowSteps: [
        {
          index: '01',
          title: 'صياغة وصف المشهد وتحديد الأسلوب',
          description:
            'أدخل وصفاً نصياً دقيقاً للحركة والإضاءة، واختر النمط البصري المناسب من بين ستة أنماط إخراجية.',
        },
        {
          index: '02',
          title: 'ضبط الأبعاد والمدة وحساب الرصيد التقديري',
          description:
            'اختر التنسيق العمودي أو الأفقي أو المربع مع مدة المقطع، لتظهر تكلفة الرصيد التقديرية قبل الحفظ.',
        },
        {
          index: '03',
          title: 'حفظ الطلب في السجل بانتظار مزود التوليد',
          description:
            'يتم توثيق جميع المواصفات في سجل الفيديو الخاص بك مع إمكانية إعادة الاستخدام أو التصدير عند ربط مزود AI.',
        },
      ],
      stylesHeading: 'أنماط بصرية مخصصة لكل مشروع',
      stylesSubheading:
        'اختر القالب الفني الذي يضبط اتجاه الإضاءة والعدسة وحركة الكاميرا في طلب الإنشاء.',
      openInStudio: 'تجربة في الاستوديو',
      aspectHeading: 'تنسيقات جاهزة لجميع المنصات',
      aspectSubheading:
        'بدّل بسهولة بين الأبعاد العمودية للمقاطع القصيرة والأبعاد الأفقية للشاشات العريضة.',
      finalCtaTitle: 'ابدأ بتنظيم طلبات الفيديو الخاصة بك الآن',
      finalCtaDesc:
        'سجّل حساباً مجانياً لمعاينة رصيد النقاط، وإعداد مواصفات الفيديو، واستعراض البنية الجاهزة للربط مع Supabase.',
      finalCtaButton: 'إنشاء حساب مجاني',
    },
    auth: {
      loginTitle: 'تسجيل الدخول إلى مساحة العمل',
      loginSubtitle: 'تابع إدارة رصيد النقاط ومواصفات الفيديو المحفوظة.',
      registerTitle: 'إنشاء حساب جديد',
      registerSubtitle: 'احصل على 120 نقطة تجريبية لتجربة إعداد مشاريع الفيديو.',
      fullNameLabel: 'الاسم الكامل',
      fullNamePlaceholder: 'مثال: سارة المنصور',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'name@company.com',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: '8 أحرف على الأقل',
      loginButton: 'تسجيل الدخول',
      registerButton: 'إنشاء الحساب',
      demoAccessButton: 'الدخول بحساب المعاينة التجريبي',
      demoAccessNote: 'يوفر دخولاً فورياً ببيانات محفوظة محلياً لتجربة لوحة التحكم والاستوديو.',
      noAccountText: 'ليس لديك حساب؟',
      hasAccountText: 'لديك حساب بالفعل؟',
      goToRegister: 'أنشئ حساباً جديداً',
      goToLogin: 'سجّل الدخول',
      confirmationRequiredTitle: 'تحقق من بريدك الإلكتروني لتفعيل الحساب',
      confirmationRequiredBody:
        'تم إرسال رابط التفعيل إلى بريدك الإلكتروني. بعد تأكيد البريد يمكنك تسجيل الدخول مباشرة.',
      errors: {
        invalidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
        shortPassword: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
        emptyName: 'يرجى إدخال الاسم الكامل.',
        invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
        emailExists: 'هذا البريد الإلكتروني مسجل مسبقاً.',
        emailNotConfirmed: 'لم يتم تأكيد البريد الإلكتروني بعد. يرجى فحص صندوق الوارد.',
        weakPassword: 'كلمة المرور ضعيفة جداً، يرجى اختيار كلمة مرور أقوى.',
        rateLimited: 'تم إرسال طلبات كثيرة مؤقتاً. يرجى الانتظار دقيقة ثم المحاولة مجدداً.',
        invalidSupabaseConfig:
          'إعداد رابط Supabase أو المفتاح غير صالح. استخدم Project URL و Publishable Key فقط في متغيرات البيئة.',
        secretKeyNotAllowed:
          'ممنوع استخدام Secret Key في الواجهة الأمامية. استبدله بمفتاح Publishable Key أو Anon Key فقط.',
        networkError: 'تعذر الاتصال بخدمة المصادقة. تحقق من الاتصال بالإنترنت ثم حاول مجدداً.',
        generic: 'تعذر إتمام العملية، يرجى المحاولة مرة أخرى.',
      },
    },
    dashboard: {
      heading: 'لوحة التحكم',
      welcomePrefix: 'مرحباً،',
      subtitle: 'نظرة عامة على رصيد النقاط المتاح، الباقة الحالية، وطلبات الفيديو المسجلة.',
      creditsCardTitle: 'رصيد النقاط المتاح',
      creditsAvailableLabel: 'نقطة متاحة',
      creditsMonthlyLabel: 'من أصل الحصة الشهرية',
      planLabel: 'الباقة الحالية',
      queuedRequestsLabel: 'طلبات بانتظار المزود',
      upgradePlanButton: 'مقارنة الباقات',
      newVideoButton: 'إعداد فيديو جديد',
      integrationBannerTitle: 'حالة مزود التوليد وقاعدة البيانات',
      integrationBannerDesc:
        'تعمل لوحة التحكم حالياً على طبقة MVP جاهزة للربط: الرصيد لا يُخصم فعلياً ولن يتم توليد مقاطع فيديو حقيقية حتى يتم ربط مزود AI خارجي عبر الخادم.',
      supabaseStatusLabel: 'وضع Supabase',
      supabaseReadyText: 'جاهز للربط (وضع التخزين المحلي نشط حالياً)',
      supabaseConnectedText: 'متصل بمشروع Supabase',
      recentHeading: 'أحدث طلبات الفيديو',
      viewAllHistory: 'عرض السجل الكامل',
      emptyRecentTitle: 'لا توجد طلبات فيديو مسجلة بعد',
      emptyRecentDesc: 'ابدأ من استوديو الإنشاء لحفظ أول مواصفات مشهد بالذكاء الاصطناعي.',
      createFirstButton: 'الانتقال إلى استوديو الإنشاء',
    },
    studio: {
      heading: 'استوديو إنشاء الفيديو بالذكاء الاصطناعي',
      subtitle: 'حدّد وصف المشهد والأسلوب البصري والمدة ونسبة العرض لحفظ الطلب في قائمتك.',
      authRequiredTitle: 'سجّل الدخول لحفظ الطلبات في حسابك',
      authRequiredDesc:
        'يمكنك استكشاف الخيارات أدناه، وعند الضغط على زر الإنشاء سيتم توجيهك لتسجيل الدخول أو استخدام حساب المعاينة لحفظ الطلب في سجلك.',
      authRequiredCta: 'تسجيل الدخول أو التجربة الفورية',
      activateDemoCta: 'تشغيل وضع Demo المجاني فوراً',
      modeLabel: 'وضع التنفيذ والحفظ',
      demoModeTitle: 'وضع Demo المجاني',
      demoModeDesc: 'اختبار إنشاء الطلبات وحفظها مجاناً دون توليد فيديو حقيقي أو استدعاء API مدفوع.',
      edgeModeTitle: 'بنية Edge Function للمزود',
      edgeModeDesc: 'يتصل بـ Supabase Edge Function (generate-video) مع بقاء التوليد المدفوع متوقفاً حتى إضافة المفاتيح في السيرفر.',
      edgeMessages: {
        demoSaved: 'تم الحفظ عبر وضع Demo المجاني — لم يتم استدعاء أي API مدفوع أو توليد ملف فيديو حقيقي.',
        edgeNotDeployed: 'تم حفظ الطلب في قاعدة البيانات؛ دالة generate-video جاهزة للنشر عبر Supabase CLI.',
        providerPending: 'تم التحقق عبر Edge Function الآمنة؛ يلزم إضافة مفاتيح مزود الفيديو في Supabase Secrets للتوليد الفعلي.',
      },
      promptLabel: 'وصف المشهد (Prompt)',
      promptPlaceholder:
        'صف المشهد بالتفصيل: الموضوع الرئيسي، حركة الكاميرا، الإضاءة، الأجواء العامة، والتفاصيل البصرية...',
      promptHelper: 'كلما كان الوصف محدداً في الإضاءة والحركة، كانت مواصفات التوليد أدق.',
      styleLabel: 'أسلوب الفيديو',
      durationLabel: 'مدة الفيديو',
      aspectRatioLabel: 'نسبة العرض إلى الارتفاع',
      secondsUnit: 'ثوانٍ',
      estimatedCostLabel: 'التكلفة التقديرية عند التفعيل',
      creditsUnit: 'نقطة',
      creditsNote: 'تُخصم تكلفة التوليد من حساب Magic Hour عند قبول الطلب، ولا تخصم المنصة رصيد المستخدم التجريبي حالياً.',
      generateButton: 'إنشاء الفيديو',
      savingButton: 'جارٍ حفظ المواصفات...',
      providerNoticeTitle: 'التوليد الحقيقي عبر Magic Hour',
      providerNoticeBody:
        'يتم إرسال طلبك إلى Magic Hour عبر الخادم باستخدام مفتاح API سري. قد تُخصم أرصدة من حساب Magic Hour، ثم يمكنك متابعة المعالجة وفتح الفيديو من صفحة «مشاريعي».',
      resultBannerTitle: 'تم حفظ طلب الفيديو في قائمة الانتظار بنجاح',
      resultBannerBody:
        'تم تسجيل جميع إعدادات المشهد في السجل. لتشغيل التوليد الفعلي وإنتاج ملف MP4، يلزم ربط مزود توليد فيديو بالذكاء الاصطناعي (مثل Runway أو Luma أو Veo) في الخادم مستقبلاً.',
      viewHistoryCta: 'عرض الطلب في السجل',
      previewPanelTitle: 'معاينة إطار المواصفات',
      previewEmptyPrompt: 'سيظهر ملخص الوصف النصي والمواصفات المختارة هنا أثناء الكتابة.',
      previewRequirementNote: 'توليد الفيديو الفعلي متوقف مؤقتاً لحين ربط مزود AI خارجي.',
      validationEmptyPrompt: 'يرجى كتابة وصف نصي للمشهد قبل إرسال الطلب.',
      validationShortPrompt: 'يرجى كتابة وصف أكثر تفصيلاً (12 حرفاً على الأقل).',
      samplePromptsLabel: 'أمثلة سريعة للوصف',
      samplePrompts: [
        'لقطة جوية بطيئة لمدينة صحراوية حديثة عند الغسق مع أضواء معمارية سماوية دافئة.',
        'منتج عطر زجاجي داكن على سطح رخامي مع قطرات ماء وإضاءة استوديو بنفسجية هادئة.',
        'حركة كاميرا انسيابية داخل معرض فني رقمي مظلم تضيئه شاشات تجريدية.',
      ],
      saveErrors: {
        authRequired: 'انتهت جلسة تسجيل الدخول أو لم يتم تسجيل الدخول. يرجى تسجيل الدخول أولاً.',
        rlsDenied: 'تم رفض الحفظ بواسطة سياسات الأمان (RLS). تأكد من مطابقة الحساب وصلاحيات INSERT.',
        schemaError: 'بنية جدول video_requests في Supabase غير محدثة. شغّل ملف schema.sql أولاً.',
        invalidConfig: 'إعداد اتصال Supabase غير صالح. تحقق من Project URL و Publishable Key في متغيرات البيئة.',
        secretKeyNotAllowed: 'ممنوع استخدام Secret Key في الواجهة الأمامية. استخدم Publishable Key فقط.',
        networkError: 'تعذر الاتصال بقاعدة البيانات لحفظ الطلب. تحقق من الاتصال ثم حاول مجدداً.',
        generic: 'تعذر حفظ طلب الفيديو في قاعدة البيانات. لم يتم تأكيد الحفظ.',
      },
    },
    projects: {
      heading: 'مشاريعي',
      subtitle: 'افتح أي طلب فيديو لتعديل وصف المشهد أو مواصفاته، وتابع حالة التنفيذ في حسابك.',
      newProjectButton: 'مشروع جديد',
      searchPlaceholder: 'ابحث في عنوان المشروع أو وصف الفيديو...',
      allStatuses: 'كل الحالات',
      openEditButton: 'فتح وتعديل',
      loadInStudioButton: 'فتح في الاستوديو',
      deleteButton: 'حذف المشروع',
      confirmDeleteButton: 'تأكيد الحذف',
      editorTitle: 'تفاصيل المشروع وتعديل الوصف',
      titleLabel: 'عنوان المشروع',
      titlePlaceholder: 'أدخل عنواناً واضحاً للمشروع',
      promptLabel: 'وصف الفيديو (Prompt)',
      promptPlaceholder: 'اكتب أو عدّل وصف المشهد بالتفصيل...',
      styleLabel: 'الأسلوب البصري',
      durationLabel: 'المدة',
      aspectRatioLabel: 'نسبة العرض',
      statusLabel: 'الحالة الحالية',
      createdAtLabel: 'تاريخ الإنشاء',
      updatedAtLabel: 'آخر تعديل',
      estimatedCostLabel: 'التكلفة التقديرية',
      saveChangesButton: 'حفظ التعديلات',
      savingChangesButton: 'جارٍ الحفظ...',
      cancelButton: 'إغلاق',
      savedSuccessToast: 'تم تحديث وصف المشروع ومواصفاته بنجاح.',
      deletedSuccessToast: 'تم حذف المشروع من حسابك.',
      validationShortPrompt: 'يجب أن يحتوي وصف الفيديو على 12 حرفاً على الأقل.',
      rlsProtectionNote: 'جميع المشاريع مرتبطة بحسابك الشخصي ومحمية بسياسات أمان الصفوف (Supabase RLS).',
      providerPendingNote: 'هذا المشروع محفوظ في قاعدة البيانات وجاهز للمعالجة عند ربط مزود الذكاء الاصطناعي.',
      emptyTitle: 'لا توجد مشاريع فيديو بعد',
      emptyDesc: 'أنشئ أول طلب فيديو من الاستوديو ليتم حفظه في قائمة مشاريعك.',
      emptyCta: 'إنشاء مشروع جديد',
      noFilterMatchTitle: 'لا توجد مشاريع مطابقة للتصفية',
      noFilterMatchDesc: 'جرّب تعديل نص البحث أو اختيار حالة أخرى.',
      clearFilters: 'عرض جميع المشاريع',
      summaryTotal: 'إجمالي المشاريع',
      checkEdgeButton: 'فحص Edge / Demo',
      checkingEdgeButton: 'جارٍ الفحص...',
      edgeDemoToast: 'الطلب محفوظ في وضع Demo المجاني — لا يتم استدعاء أي واجهة مدفوعة.',
      edgePendingToast: 'تم التواصل مع Edge Function بنجاح؛ بانتظار ربط مفتاح مزود الفيديو في أسرار Supabase.',
      edgeNotDeployedToast: 'الطلب محفوظ بأمان؛ لن تكتمل معالجة المزود حتى نشر دالة generate-video وإضافة أسرار المزود.',
    },
    history: {
      heading: 'سجل طلبات الفيديو',
      subtitle: 'تصفح المواصفات المحفوظة، أعد تحميل إعداداتها في الاستوديو، أو احذفها.',
      searchPlaceholder: 'ابحث في الوصف أو العنوان...',
      allRatios: 'كل الأبعاد',
      allStatuses: 'كل الحالات',
      reuseSettings: 'إعادة الاستخدام في الاستوديو',
      deleteRequest: 'حذف',
      confirmDelete: 'تأكيد الحذف',
      providerRequiredNote: 'التوليد الفعلي غير مفعّل — يتطلب ربط مزود AI مستقبلي.',
      emptyTitle: 'سجل الفيديو فارغ حالياً',
      emptyDesc: 'أنشئ أول طلب مواصفات فيديو من الاستوديو ليظهر هنا بكل تفاصيله.',
      emptyCta: 'إنشاء طلب جديد',
      noFilterMatchTitle: 'لا توجد نتائج مطابقة للبحث',
      noFilterMatchDesc: 'جرّب تغيير كلمات البحث أو إعادة ضبط فلاتر الأبعاد والحالة.',
      clearFilters: 'إعادة ضبط الفلاتر',
      createdAtLabel: 'تاريخ الإنشاء',
      estimatedCostShort: 'التكلفة التقديرية',
      refreshButton: 'تحديث',
      loadingText: 'جارٍ جلب طلبات الفيديو من قاعدة البيانات...',
      loadErrorTitle: 'تعذر جلب سجل طلبات الفيديو',
      loadErrorRls: 'تم رفض القراءة بواسطة سياسات الأمان (RLS). تأكد من سياسة SELECT للمستخدم الحالي.',
      loadErrorAuth: 'يجب تسجيل الدخول لعرض طلبات الفيديو الخاصة بحسابك.',
      loadErrorNetwork: 'تعذر الاتصال بخادم Supabase لجلب الطلبات. تحقق من الاتصال ثم أعد المحاولة.',
      loadErrorConfig: 'إعداد اتصال Supabase غير مكتمل أو غير آمن. تحقق من متغيرات البيئة.',
      loadErrorGeneric: 'حدث خطأ أثناء الاتصال بقاعدة البيانات لجلب الطلبات.',
      retryButton: 'إعادة المحاولة',
    },
    videoOutput: {
      heading: 'الفيديو المُنشأ',
      openLink: 'فتح الرابط',
      playbackError: 'تعذر تشغيل ملف الفيديو من هذا الرابط.',
    },
    pricing: {
      heading: 'الباقات والاشتراكات',
      subtitle: 'خطط شفافة لإدارة حصص النقاط وتنظيم إنتاج الفيديو للفرق والأفراد.',
      monthlyLabel: 'شهري',
      annualLabel: 'سنوي',
      annualDiscountNote: 'وفر 20% سنوياً',
      perMonth: 'دولار / شهرياً',
      billedAnnually: 'تُدفع سنوياً',
      creditsPerMonth: 'نقطة شهرياً',
      maxDurationLabel: 'أقصى مدة للمقطع',
      resolutionLabel: 'دقة التصدير المستهدفة',
      queueLabel: 'طلبات متزامنة',
      selectPlanCta: 'معاينة اختيار الباقة',
      currentPlanCta: 'الباقة النشطة حالياً',
      loginToSelectCta: 'سجّل الدخول لاختيار الباقة',
      mvpBillingNoticeTitle: 'نظام الدفع غير مفعّل في النسخة الأولية',
      mvpBillingNoticeBody:
        'لا توجد بوابة دفع مدفوعة مفعّلة حالياً. يمكنك تبديل الباقة كمعاينة داخل مساحة العمل لتجربة حدود الرصيد، ومع ربط Stripe وSupabase سيتم تفعيل الفوترة الفعلية.',
      planUpdatedToast: 'تم تحديث باقة المعاينة الخاصة بحسابك.',
      matrixHeading: 'مقارنة حدود الباقات',
      matrixFeatureCol: 'الميزة',
      matrixRows: [
        {
          feature: 'رصيد النقاط الشهري',
          values: { starter: '120 نقطة', creator: '600 نقطة', studio: '2,400 نقطة' },
        },
        {
          feature: 'أقصى مدة للمشهد',
          values: { starter: '10 ثوانٍ', creator: '15 ثانية', studio: '30 ثانية' },
        },
        {
          feature: 'نسب العرض المدعومة',
          values: { starter: '9:16 · 16:9 · 1:1', creator: '9:16 · 16:9 · 1:1', studio: '9:16 · 16:9 · 1:1' },
        },
        {
          feature: 'دقة التصدير المستهدفة',
          values: { starter: '720p HD', creator: '1080p Full HD', studio: '4K Master' },
        },
        {
          feature: 'تخزين السجل والمواصفات',
          values: { starter: '30 يوماً', creator: 'غير محدود', studio: 'غير محدود + تصدير JSON' },
        },
      ],
    },
    plans: {
      starter: {
        name: 'البداية المجانية',
        audience: 'للتجربة والاستكشاف الأولي',
        description: 'مناسبة لتجربة كتابة الأوصاف وضبط تنسيقات الفيديو الأساسية.',
        highlights: ['120 نقطة شهرية تجريبية', 'حفظ الطلبات في السجل', 'دعم جميع نسب العرض'],
      },
      creator: {
        name: 'صانع المحتوى',
        audience: 'لصنّاع المحتوى والمسوّقين',
        description: 'رصيد موسّع لإنتاج مقاطع الريلز والإعلانات القصيرة باستمرار.',
        highlights: ['600 نقطة شهرية', 'مدة حتى 15 ثانية لكل مشهد', 'أولوية في قائمة المعالجة عند الربط'],
      },
      studio: {
        name: 'الاستوديو والفرق',
        audience: 'للوكالات وفرق الإنتاج',
        description: 'أعلى حصة نقاط مع مواصفات 4K المستهدفة وإدارة مشاريع متعددة.',
        highlights: ['2,400 نقطة شهرية', 'مدة حتى 30 ثانية لكل مشهد', 'دعم 4K وتصدير مواصفات الإنتاج'],
      },
    },
    styles: {
      cinematic: {
        name: 'سينمائي',
        summary: 'عدسات عريضة وإضاءة درامية بألوان متوازنة وعمق مجال واضح.',
      },
      motion3d: {
        name: 'ثلاثي الأبعاد',
        summary: 'أسطح زجاجية ومعدنية دقيقة وحركة هندسية سلسة للهوية البصرية.',
      },
      scifi: {
        name: 'خيال علمي',
        summary: 'بيئات معمارية مستقبلية وإضاءة باردة بانعكاسات عالية التباين.',
      },
      commercial: {
        name: 'إعلان تجاري',
        summary: 'إضاءة استوديو احترافية تبرز تفاصيل المنتجات والخامات بدقة.',
      },
      documentary: {
        name: 'وثائقي واقعي',
        summary: 'حركة كاميرا طبيعية وإضاءة محيطة تحاكي التصوير الميداني.',
      },
      minimal: {
        name: 'تبسيطي هادئ',
        summary: 'تكوين بصري نظيف ومساحات فارغة متزنة لخلفيات النصوص والعروض.',
      },
    },
    aspectRatios: {
      '9:16': { label: 'عمودي (9:16)', useCase: 'تيك توك · ريلز · شورتس' },
      '16:9': { label: 'أفقي عريض (16:9)', useCase: 'يوتيوب · مواقع · شاشات العرض' },
      '1:1': { label: 'مربع (1:1)', useCase: 'إنستغرام · إعلانات الشبكات' },
    },
    durations: {
      3: '3 ثوانٍ',
      5: '5 ثوانٍ',
      10: '10 ثوانٍ',
      15: '15 ثانية',
      30: '30 ثانية',
    },
    footer: {
      tagline: 'منصة إعداد وإدارة مشاريع الفيديو بالذكاء الاصطناعي.',
      architectureNote: 'نموذج MVP جاهز للربط مع Supabase — يتطلب مزود ذكاء اصطناعي خارجي لتوليد الفيديو.',
      copyright: '© 2026 AI Video Maker. جميع الحقوق محفوظة.',
    },
  },
  en: {
    brand: 'AI Video Maker',
    nav: {
      home: 'Home',
      create: 'Create Video',
      projects: 'My Projects',
      history: 'History',
      pricing: 'Pricing',
      dashboard: 'Dashboard',
      login: 'Sign In',
      register: 'Create Account',
      logout: 'Sign Out',
      menu: 'Menu',
      closeMenu: 'Close Menu',
      switchLangLabel: 'عربي',
    },
    statuses: {
      saved: 'Saved',
      processing: 'Processing',
      completed: 'Completed',
      failed: 'Failed',
    },
    home: {
      kicker: 'AI Video Production Workspace · Supabase-Ready MVP',
      heroTitle: 'Direct video scenes from text with production-grade precision',
      heroSubtitle:
        'Write scene prompts, select visual styles, set duration and aspect ratio, and manage your credit allowance and request queue in a bilingual Arabic & English workspace.',
      primaryCta: 'Open Video Studio',
      secondaryCta: 'View Pricing',
      heroImageAlt: 'Dark video grading and AI production studio with violet and cyan rim lighting',
      heroNoticeTitle: 'Transparent MVP Behavior',
      heroNoticeDesc:
        'The platform supports video prompts, project history, and Supabase storage. Magic Hour is integrated for real video generation; the currently connected provider account supports clips up to 10 seconds.',
      specsStrip: [
        { label: 'Aspect Ratios', value: '9:16 · 16:9 · 1:1' },
        { label: 'Clip Durations', value: '5 – 30 Seconds' },
        { label: 'Bilingual UI', value: 'Arabic Default + EN' },
        { label: 'Database Layer', value: 'Supabase Schema + RLS' },
      ],
      workflowHeading: 'From prompt specification to production queue',
      workflowSubheading:
        'A structured three-step workflow to prepare every scene before dispatching to an external rendering engine.',
      workflowSteps: [
        {
          index: '01',
          title: 'Write the scene brief and pick a style',
          description:
            'Describe the subject, camera motion, and lighting, then choose from six curated visual direction presets.',
        },
        {
          index: '02',
          title: 'Set aspect ratio, duration, and credit estimate',
          description:
            'Switch between vertical, widescreen, or square framing and review estimated credit cost before saving.',
        },
        {
          index: '03',
          title: 'Queue specifications for provider integration',
          description:
            'Each request is saved to your video history with its exact parameters so you can reuse or dispatch once an AI provider is linked.',
        },
      ],
      stylesHeading: 'Curated visual direction presets',
      stylesSubheading:
        'Each style guides camera framing, lighting contrast, and material finish inside your scene specification.',
      openInStudio: 'Load in Studio',
      aspectHeading: 'Framing built for every distribution channel',
      aspectSubheading:
        'Configure vertical social reels, widescreen films, or square product loops without rewriting your brief.',
      finalCtaTitle: 'Start organizing your AI video pipeline today',
      finalCtaDesc:
        'Create a free account to inspect your credit balance, draft scene specifications, and explore the Supabase-ready architecture.',
      finalCtaButton: 'Create Free Account',
    },
    auth: {
      loginTitle: 'Sign in to your workspace',
      loginSubtitle: 'Access your credit balance and saved video request specifications.',
      registerTitle: 'Create your account',
      registerSubtitle: 'Start with 120 trial credits to configure and organize video requests.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g. Sara Al-Mansour',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@company.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      loginButton: 'Sign In',
      registerButton: 'Create Account',
      demoAccessButton: 'Continue with Demo Workspace',
      demoAccessNote: 'Instant access using local MVP storage to test the dashboard and studio.',
      noAccountText: 'New to AI Video Maker?',
      hasAccountText: 'Already have an account?',
      goToRegister: 'Create an account',
      goToLogin: 'Sign in',
      confirmationRequiredTitle: 'Verify your email to activate your account',
      confirmationRequiredBody:
        'We sent a verification link to your email address. Once confirmed, you can sign in here.',
      errors: {
        invalidEmail: 'Please enter a valid email address.',
        shortPassword: 'Password must be at least 6 characters.',
        emptyName: 'Please enter your full name.',
        invalidCredentials: 'Incorrect email or password.',
        emailExists: 'An account with this email already exists.',
        emailNotConfirmed: 'Your email address is not confirmed yet. Please check your inbox.',
        weakPassword: 'Password is too weak. Please choose a stronger password.',
        rateLimited: 'Too many attempts. Please wait a moment and try again.',
        invalidSupabaseConfig:
          'Supabase URL or key configuration is invalid. Use your Project URL and Publishable Key in environment variables.',
        secretKeyNotAllowed:
          'Secret keys are forbidden in the frontend. Replace it with your Publishable or Anon key only.',
        networkError: 'Unable to reach the authentication service. Check your connection and try again.',
        generic: 'Unable to complete request. Please try again.',
      },
    },
    dashboard: {
      heading: 'Workspace Dashboard',
      welcomePrefix: 'Welcome,',
      subtitle: 'Monitor your available credits, active subscription tier, and saved video specifications.',
      creditsCardTitle: 'Available Credits',
      creditsAvailableLabel: 'credits available',
      creditsMonthlyLabel: 'of monthly allowance',
      planLabel: 'Active Plan',
      queuedRequestsLabel: 'Queued Requests',
      upgradePlanButton: 'Compare Plans',
      newVideoButton: 'New Video Request',
      integrationBannerTitle: 'AI Provider & Database Integration Status',
      integrationBannerDesc:
        'Running in transparent MVP mode: credits are not deducted and no synthetic video file is generated until a real external AI video provider is connected on the server.',
      supabaseStatusLabel: 'Supabase Layer',
      supabaseReadyText: 'Prepared & Ready (Local MVP Storage Active)',
      supabaseConnectedText: 'Connected to Supabase',
      recentHeading: 'Recent Video Requests',
      viewAllHistory: 'View Full History',
      emptyRecentTitle: 'No video requests saved yet',
      emptyRecentDesc: 'Open the AI Video Studio to configure and save your first scene specification.',
      createFirstButton: 'Open Video Studio',
    },
    studio: {
      heading: 'AI Video Creation Studio',
      subtitle: 'Configure your text prompt, visual style, clip duration, and aspect ratio.',
      authRequiredTitle: 'Sign in to save requests to your history',
      authRequiredDesc:
        'You can explore all studio controls below. Submitting a request will prompt you to sign in or enter the demo workspace.',
      authRequiredCta: 'Sign In or Use Demo Access',
      activateDemoCta: 'Start Free Demo Mode',
      modeLabel: 'Execution & Queue Mode',
      demoModeTitle: 'Free Demo Mode',
      demoModeDesc: 'Test creating and saving requests for free with no paid API calls or real video output.',
      edgeModeTitle: 'Edge Function Queue',
      edgeModeDesc: 'Invokes Supabase Edge Function (generate-video) securely without calling paid APIs yet.',
      edgeMessages: {
        demoSaved: 'Saved in Free Demo Mode — no paid API was called and no real video file was generated.',
        edgeNotDeployed: 'Request saved to database; deploy the generate-video Edge Function via Supabase CLI to test server dispatch.',
        providerPending: 'Verified by secure Edge Function; external provider API secrets must be configured on Supabase to render video.',
      },
      promptLabel: 'Scene Description (Prompt)',
      promptPlaceholder:
        'Describe the scene in detail: primary subject, camera movement, lighting mood, environment, and motion pacing...',
      promptHelper: 'Specific camera motion and lighting cues yield cleaner production briefs.',
      styleLabel: 'Video Style',
      durationLabel: 'Video Duration',
      aspectRatioLabel: 'Aspect Ratio',
      secondsUnit: 'seconds',
      estimatedCostLabel: 'Estimated Cost Upon Activation',
      creditsUnit: 'credits',
      creditsNote: 'Magic Hour charges its own account when it accepts a real generation request; platform demo credits are not currently billed.',
      generateButton: 'Generate Video',
      savingButton: 'Saving Request...',
      providerNoticeTitle: 'Real video generation with Magic Hour',
      providerNoticeBody:
        'Your prompt is sent securely to Magic Hour through the server using a private API key. Magic Hour credits may be charged; track rendering and open the finished video from My Projects.',
      resultBannerTitle: 'Video specification saved to your queue',
      resultBannerBody:
        'Your prompt, style, duration, and aspect ratio have been stored. Live video synthesis will activate once an external AI video provider (such as Runway, Luma, Kling, or Veo) is integrated.',
      viewHistoryCta: 'Inspect in Video History',
      previewPanelTitle: 'Specification Frame Preview',
      previewEmptyPrompt: 'Your prompt brief and selected output framing will appear here as you type.',
      previewRequirementNote: 'The generated video preview appears here after Magic Hour finishes rendering.',
      validationEmptyPrompt: 'Please enter a text description before submitting.',
      validationShortPrompt: 'Please provide at least 12 characters describing the scene.',
      samplePromptsLabel: 'Quick Prompt Starters',
      samplePrompts: [
        'Slow aerial dolly over a modern desert skyline at twilight with warm cyan architectural lights.',
        'Matte glass perfume bottle on dark travertine stone with studio violet and cyan rim lighting.',
        'Smooth tracking camera through a dark digital art gallery illuminated by minimal geometric displays.',
      ],
      saveErrors: {
        authRequired: 'Your session is missing or expired. Please sign in first.',
        rlsDenied: 'Save blocked by Row Level Security (RLS). Verify INSERT permissions for the active user.',
        schemaError: 'The video_requests table schema in Supabase needs updating. Run schema.sql first.',
        invalidConfig: 'Supabase connection settings are invalid. Verify Project URL and Publishable Key.',
        secretKeyNotAllowed: 'Secret keys are forbidden in the frontend. Use your Publishable Key only.',
        networkError: 'Unable to reach the database to save your request. Check your connection and retry.',
        generic: 'Failed to save video request. Persistence could not be verified.',
      },
    },
    projects: {
      heading: 'My Projects',
      subtitle: 'Open any video request to edit its prompt or parameters, and track its status.',
      newProjectButton: 'New Project',
      searchPlaceholder: 'Search project title or video prompt...',
      allStatuses: 'All Statuses',
      openEditButton: 'Open & Edit',
      loadInStudioButton: 'Open in Studio',
      deleteButton: 'Delete Project',
      confirmDeleteButton: 'Confirm Delete',
      editorTitle: 'Project Details & Prompt Editor',
      titleLabel: 'Project Title',
      titlePlaceholder: 'Enter a concise project title',
      promptLabel: 'Video Description (Prompt)',
      promptPlaceholder: 'Write or refine the scene description in detail...',
      styleLabel: 'Visual Style',
      durationLabel: 'Duration',
      aspectRatioLabel: 'Aspect Ratio',
      statusLabel: 'Current Status',
      createdAtLabel: 'Created',
      updatedAtLabel: 'Last Updated',
      estimatedCostLabel: 'Estimated Cost',
      saveChangesButton: 'Save Changes',
      savingChangesButton: 'Saving...',
      cancelButton: 'Close',
      savedSuccessToast: 'Project prompt and settings updated.',
      deletedSuccessToast: 'Project deleted from your workspace.',
      validationShortPrompt: 'Video description must be at least 12 characters.',
      rlsProtectionNote: 'All projects are scoped to your user account and protected by Supabase Row Level Security (RLS).',
      providerPendingNote: 'Saved in your project list and ready once an external AI video provider is connected.',
      emptyTitle: 'No video projects yet',
      emptyDesc: 'Create your first video request in the studio to save it under your projects.',
      emptyCta: 'Create New Project',
      noFilterMatchTitle: 'No projects match your filter',
      noFilterMatchDesc: 'Try adjusting your search query or switching status tabs.',
      clearFilters: 'Show All Projects',
      summaryTotal: 'Total Projects',
      checkEdgeButton: 'Check Edge / Demo',
      checkingEdgeButton: 'Checking...',
      edgeDemoToast: 'Request is in Free Demo Mode — no paid external API was called.',
      edgePendingToast: 'Edge Function verified; waiting for external AI provider secrets in Supabase Edge.',
      edgeNotDeployedToast: 'Project saved safely; deploy generate-video Edge Function in Supabase to run server-side checks.',
    },
    history: {
      heading: 'Video Request History',
      subtitle: 'Review saved video specifications, reload parameters into the studio, or remove drafts.',
      searchPlaceholder: 'Search prompts or titles...',
      allRatios: 'All Ratios',
      allStatuses: 'All Statuses',
      reuseSettings: 'Reuse in Studio',
      deleteRequest: 'Delete',
      confirmDelete: 'Confirm Delete',
      providerRequiredNote: 'Rendering not active — requires future AI video provider integration.',
      emptyTitle: 'Your video history is empty',
      emptyDesc: 'Create your first video specification in the studio to track it here.',
      emptyCta: 'Create Video Request',
      noFilterMatchTitle: 'No matching video requests',
      noFilterMatchDesc: 'Try adjusting your search query or clearing the aspect ratio filter.',
      clearFilters: 'Clear Filters',
      createdAtLabel: 'Created',
      estimatedCostShort: 'Estimated Cost',
      refreshButton: 'Refresh',
      loadingText: 'Loading your video requests from database...',
      loadErrorTitle: 'Unable to load video requests',
      loadErrorRls: 'Read blocked by Row Level Security (RLS). Verify SELECT policy for auth.uid() = user_id.',
      loadErrorAuth: 'Please sign in to view video requests for your account.',
      loadErrorNetwork: 'Unable to reach Supabase to load your requests. Check your connection and retry.',
      loadErrorConfig: 'Supabase environment configuration is invalid or unsafe. Check your variables.',
      loadErrorGeneric: 'A database or network error occurred while loading your requests.',
      retryButton: 'Retry',
    },
    videoOutput: {
      heading: 'Generated Video',
      openLink: 'Open Video URL',
      playbackError: 'Unable to play video from the provided output URL.',
    },
    pricing: {
      heading: 'Pricing & Subscriptions',
      subtitle: 'Transparent monthly credit allowances structured for solo creators and production teams.',
      monthlyLabel: 'Monthly',
      annualLabel: 'Annual',
      annualDiscountNote: 'Save 20% annually',
      perMonth: 'USD / mo',
      billedAnnually: 'Billed annually',
      creditsPerMonth: 'credits / month',
      maxDurationLabel: 'Max clip duration',
      resolutionLabel: 'Target resolution',
      queueLabel: 'Concurrent queue',
      selectPlanCta: 'Preview Plan Tier',
      currentPlanCta: 'Current Active Tier',
      loginToSelectCta: 'Sign In to Select Plan',
      mvpBillingNoticeTitle: 'Live billing is disabled in MVP mode',
      mvpBillingNoticeBody:
        'No paid payment gateway is active. Selecting a plan updates your workspace tier preview so you can test credit allowances before connecting Stripe and Supabase.',
      planUpdatedToast: 'Workspace preview tier updated.',
      matrixHeading: 'Plan Limits Comparison',
      matrixFeatureCol: 'Capability',
      matrixRows: [
        {
          feature: 'Monthly Credit Allowance',
          values: { starter: '120 credits', creator: '600 credits', studio: '2,400 credits' },
        },
        {
          feature: 'Maximum Clip Duration',
          values: { starter: '10 seconds', creator: '15 seconds', studio: '30 seconds' },
        },
        {
          feature: 'Supported Aspect Ratios',
          values: { starter: '9:16 · 16:9 · 1:1', creator: '9:16 · 16:9 · 1:1', studio: '9:16 · 16:9 · 1:1' },
        },
        {
          feature: 'Target Output Resolution',
          values: { starter: '720p HD', creator: '1080p Full HD', studio: '4K Master' },
        },
        {
          feature: 'Prompt & History Retention',
          values: { starter: '30 days', creator: 'Unlimited', studio: 'Unlimited + JSON' },
        },
      ],
    },
    plans: {
      starter: {
        name: 'Starter',
        audience: 'For testing & exploration',
        description: 'Ideal for testing scene prompts and organizing initial video specifications.',
        highlights: ['120 trial credits / month', 'Full video request history', 'All 3 aspect ratios'],
      },
      creator: {
        name: 'Creator Pro',
        audience: 'For creators & marketers',
        description: 'Expanded credit allowance for consistent vertical reels and product teasers.',
        highlights: ['600 credits / month', 'Up to 15s clip specs', 'Priority queue once linked'],
      },
      studio: {
        name: 'Studio Team',
        audience: 'For agencies & production teams',
        description: 'High-volume monthly credits with 4K master targets and multi-project workflows.',
        highlights: ['2,400 credits / month', 'Up to 30s clip specs', '4K target + spec export'],
      },
    },
    styles: {
      cinematic: {
        name: 'Cinematic Film',
        summary: 'Anamorphic framing, natural atmospheric depth, and balanced film contrast.',
      },
      motion3d: {
        name: '3D Motion Design',
        summary: 'Sculpted obsidian glass, geometric curves, and crisp studio rim reflections.',
      },
      scifi: {
        name: 'Architectural Sci-Fi',
        summary: 'Futuristic concrete structures with cool cyan and violet night reflections.',
      },
      commercial: {
        name: 'Commercial Product',
        summary: 'Controlled studio key lighting highlighting hardware materials and texture.',
      },
      documentary: {
        name: 'Documentary Realism',
        summary: 'Grounded handheld motion and natural ambient light for authentic storytelling.',
      },
      minimal: {
        name: 'Minimalist Studio',
        summary: 'Clean negative space and calm motion designed for title backdrops.',
      },
    },
    aspectRatios: {
      '9:16': { label: 'Vertical (9:16)', useCase: 'TikTok · Reels · Shorts' },
      '16:9': { label: 'Widescreen (16:9)', useCase: 'YouTube · Web · Monitors' },
      '1:1': { label: 'Square (1:1)', useCase: 'Instagram · Social Feeds' },
    },
    durations: {
      3: '3s',
      5: '5s',
      10: '10s',
      15: '15s',
      30: '30s',
    },
    footer: {
      tagline: 'Bilingual AI video specification and credit management workspace.',
      architectureNote: 'Supabase and Magic Hour are configured for real video generation.',
      copyright: '© 2026 AI Video Maker. All rights reserved.',
    },
  },
};
