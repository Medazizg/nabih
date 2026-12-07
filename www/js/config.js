/* ============================================================
   نبيه — إعدادات المشروع. بدّل هذا الملف برك، ما تلمسش بقية الكود.
   Nabih — project configuration. Edit THIS file only.
   ============================================================ */
var CONFIG={

  /* ---------- AdMob ----------
     حالياً معرّفات الاختبار الرسمية متاع Google (تخدم بلا حساب).
     بدّلهم بمعرّفاتك من https://apps.admob.com وحطّ testMode:false قبل النشر.
     ولا تنسى تبدّل APPLICATION_ID في android/app/src/main/AndroidManifest.xml */
  ads:{
    /* testMode:true = إعلانات تجريبية (آمنة وقت التطوير).
       حطّو false كان بعد ما التطبيق يتنشر في Play ويتوافق عليه حساب AdMob. */
    testMode:   true,
    appId:      'ca-app-pub-6764407260805084~1094558306',   /* نبيه — AdMob App ID */
    rewardedId: 'ca-app-pub-6764407260805084/5495616556',   /* nabih-rewarded */
    interId:    'ca-app-pub-6764407260805084/9375859654',   /* nabih-interstitial */
    /* قواعد باش اللاعب ما يملّش */
    firstAdAfterLevel: 8,
    levelsBetweenAds:  5,
    minSecondsBetweenAds: 150
  },

  /* ---------- Supabase ----------
     عمّر الاثنين هاذم من: Supabase Dashboard → Project Settings → API
     خليهم فارغين = اللعبة تخدم محلّي برك (بلا نت، بلا حساب). */
  supabase:{
    url:    'https://ockpofpwlcpqnuuikfnd.supabase.co',
    anonKey:'sb_publishable_bvp1_n6ZjYLn8bnD88Y90A_hGl7bN7J',
    /* otp:false = الحسابات محلّية برك (اللعبة تخدم عادي).
       حطّو true بعد ما تركّب SMTP في Supabase، وقتها الدخول بالكود يخدم. */
    otp:    true,
    /* دخول بحسابات خارجية. زيد 'google' و/ولا 'facebook' كان بعد ما تفعّلهم
       في Supabase → Authentication → Sign In / Providers، وتزيد روابط العودة
       في URL Configuration. مثال: providers:['google'] */
    providers: ['google']
  },

  /* ---------- دخول خاصّ لماما ----------
     بدّل الاسم وكلمة السرّ كيف ما تحبّ. إذا حبّيت تطفّيه: enabled:false */
  mom:{
    enabled:  true,
    name:     'آمال',
    /* دخول سرّي: في خانة الإيمايل اكتب Amel وفي خانة الاسم اكتب Amel */
    user:     'amel',
    aliases:  ['amel','amal','آمال','امال','أمال','أمل','امل'],
    password: 'amel',
    title:    'مرحبا ماما آمال ❤️',
    message:  'هذي اللعبة ولدك عملهالك بيديه — 1000 لغز باش يحرّكو عقلك شويّة كل نهار.',
    coins:    300,      /* تبدا بعملات برشة باش ما تعلقش */
    freePlay: true      /* كل المستويات محلولة من البداية */
  },

  /* ---------- اللعبة ---------- */
  game:{
    name:'نبيه',
    nameLatin:'Nabih',
    tagline:'1000 مستوى يحرّك العقل',
    totalLevels:1000,
    coinsStart:60,
    priceHint:12,
    priceSolve:45,
    adReward:30
  }
};
