export type DropStatus = 'available' | 'limited' | 'sold_out' | 'coming_soon';
export type DropPattern = 'dunes' | 'snowflakes' | 'leaves' | 'waves' | 'peaks' | 'none';
export type SizeCode = 'S' | 'M' | 'L' | 'XL';
export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface StoryChapterData {
  id: string;
  slug: string;
  orderIndex: number;
  chapterNum: string;
  title: string;
  subtitle: string;
  body: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  posterUrl?: string;
  location?: string;
}

export interface DropData {
  id: string;
  slug: string;
  name: string;
  fullTitle: string;
  tagline: string;
  story: string;
  coverUrl: string;
  coverType: 'image' | 'video';
  posterUrl?: string;
  status: DropStatus;
  launchDate: string | null;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
  textColor: string;
  svgPattern: DropPattern;
  location: string;
  sortOrder: number;
  lookbook: string[];
}

export interface ProductData {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  fabricDetails: string;
  fitNote: string;
  priceDzd: number;
  dropId: string;
  imageUrl: string;
  hoverImageUrl: string;
  isLimited: boolean;
  sortOrder: number;
  stock: Record<SizeCode, number>;
}

export interface OrderData {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  wilayaCode: number;
  wilayaName: string;
  address: string;
  productId: string;
  productName: string;
  dropName: string;
  size: SizeCode;
  quantity: 1;
  unitPriceDzd: number;
  shippingFeeDzd: number;
  totalDzd: number;
  paymentMethod: 'COD';
  status: OrderStatus;
  ipHash?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogData {
  id: string;
  actorName: string;
  action: string;
  entity: string;
  entityId?: string;
  summary: string;
  createdAt: string;
}

export interface AdminAccountData {
  id: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'ADMIN';
  passwordHash: string;
  totpEnabled: boolean;
  totpSecret: string | null;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  lastLoginAt: string | null;
}

export interface StoreSchema {
  admin: AdminAccountData | null;
  storyChapters: StoryChapterData[];
  drops: DropData[];
  products: ProductData[];
  orders: OrderData[];
  auditLogs: AuditLogData[];
  orderSeq: number;
}

// Generated high-fidelity editorial campaign assets
const IMG_STORY_HERO = '/src/assets/images/story_hero_algeria_1797706435469.jpg';
const IMG_DESERT = '/src/assets/images/drop_desert_1797706436516.jpg';
const IMG_SNOW = '/src/assets/images/drop_snow_1797706435945.jpg';
const IMG_FOREST = '/src/assets/images/drop_forest_1797706436963.jpg';
const IMG_SEA = '/src/assets/images/drop_sea_1797706436554.jpg';
const IMG_MOUNTAIN = '/src/assets/images/drop_mountain_1797706437645.jpg';

export function createSeedData(): StoreSchema {
  const futureLaunch = new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString();

  return {
    admin: null,
    storyChapters: [
      {
        id: 'ch-origin',
        slug: 'origin',
        orderIndex: 1,
        chapterNum: 'الفصل الأول',
        title: 'من هنا… بدأ المسار',
        subtitle: 'كل طريق طويل يبدأ بخطوة واحدة في أرض تعرفنا ونعرفها.',
        body: 'لم تولد مسار داخل غرفة اجتماعات أو من رغبة في تقليد الشوارع البعيدة. بدأت من طرقات الجزائر الممتدة — من صمت تاغيت قبل الغروب، إلى برد الشريعة، إلى أمواج تيبازة حين يعانق الملح الحجر. اسمنا هو وعدنا: كل إنسان يمشي درباً ليجد نفسه، ونحن نصنع ما يرافقه في تلك الرحلة.',
        mediaUrl: IMG_STORY_HERO,
        mediaType: 'image',
        location: 'الطريق الوطني · الجزائر',
      },
      {
        id: 'ch-idea',
        slug: 'idea',
        orderIndex: 2,
        chapterNum: 'الفصل الثاني',
        title: 'كل دروب… رحلة إلى مكان',
        subtitle: 'لا نطلق مجموعات موسمية عابرة. كل إصدار هو جغرافيا كاملة.',
        body: 'حين نطلق إصدار الصحراء، يتحول الموقع واللون والملمس إلى رمل وذهب وظلال طويلة. وحين نصعد إلى الجبل، يصير القماش أثقل والخطوط أحدّ. كل قطعة مرقّمة ومصممة لترافقك سنوات، لا أسبوعاً واحداً في خزانتك.',
        mediaUrl: IMG_DESERT,
        mediaType: 'image',
        location: 'تاغيت · بشار',
      },
      {
        id: 'ch-craft',
        slug: 'craft',
        orderIndex: 3,
        chapterNum: 'الفصل الثالث',
        title: 'الحرفة والوزن الحقيقي',
        subtitle: 'قطن ثقيل، قصّات مدروسة، وتفاصيل لا تُرى إلا عن قرب.',
        body: 'نختار أقمشة ثقيلة تتحمل الرياح والطريق وتحتفظ بشكلها غسلة بعد غسلة. الخياطة المزدوجة، الياقة المتماسكة، والخط العربي المرسوم بعناية — كلها قرارات رفضنا التنازل عنها، لأن الهوية لا تُطبع بحبر خفيف.',
        mediaUrl: IMG_FOREST,
        mediaType: 'image',
        location: 'غابات الأرز · القبائل',
      },
      {
        id: 'ch-values',
        slug: 'values',
        orderIndex: 4,
        chapterNum: 'الفصل الرابع',
        title: 'الحرية والانتماء للأرض',
        subtitle: 'بين أصالة المكان وجرأة الشباب اليوم.',
        body: 'مسار هي صوت جيل جزائري يعتز بجذوره دون أن يتوقف عن الحلم بما وراء الأفق. نؤمن بالكميات المحدودة، وبالقطعة الواحدة لكل طلب لتصل بأعلى جودة وأقل تكلفة شحن إلى كل ولاية من الولايات الـ58.',
        mediaUrl: IMG_MOUNTAIN,
        mediaType: 'image',
        location: 'قمم جرجرة · تيزي وزو',
      },
    ],
    drops: [
      {
        id: 'drop-desert',
        slug: 'desert',
        name: 'الصحراء',
        fullTitle: 'مسار الصحراء',
        tagline: 'ذهب الرمل، صمت الأفق، وظلال المساء الطويلة.',
        story: 'إصدار وُلد من حرارة الظهيرة وبرودة الليل في كثبان تاغيت والطاسيلي. درجات الذهبي الرملي والأسود الفحمي، في قصّات واسعة تمنحك حرية الحركة وثقل القماش الفاخر.',
        coverUrl: IMG_DESERT,
        coverType: 'image',
        status: 'available',
        launchDate: null,
        primaryColor: '#D4A843',
        secondaryColor: '#9A6F1E',
        bgColor: '#0E0B07',
        textColor: '#F5EFE4',
        svgPattern: 'dunes',
        location: 'تاغيت · الصحراء الجزائرية',
        sortOrder: 1,
        lookbook: [IMG_DESERT, IMG_STORY_HERO],
      },
      {
        id: 'drop-snow',
        slug: 'snow',
        name: 'الثلج',
        fullTitle: 'مسار الثلج',
        tagline: 'صفاء الجليد وهواء القمم حين يهدأ كل شيء.',
        story: 'مستوحى من ضباب الشريعة وبياض الأطلس الشتوي. أزرق جليدي حاد وأبيض عظمي فوق قاعدة ليلية باردة، مع جاكيتات وهوديات مصممة للدفء والوقار.',
        coverUrl: IMG_SNOW,
        coverType: 'image',
        status: 'limited',
        launchDate: null,
        primaryColor: '#9AD4F5',
        secondaryColor: '#5B9BC2',
        bgColor: '#090E14',
        textColor: '#EEF5FA',
        svgPattern: 'snowflakes',
        location: 'الشريعة · الأطلس البليدي',
        sortOrder: 2,
        lookbook: [IMG_SNOW, IMG_MOUNTAIN],
      },
      {
        id: 'drop-forest',
        slug: 'forest',
        name: 'الغابة',
        fullTitle: 'مسار الغابة',
        tagline: 'أخضر الأرز القديم وهمس الضباب بين الأشجار.',
        story: 'من قلب غابات القبائل وتازة، يأتي إصدار الغابة بلون الزمرد العميق والطحلب الداكن. قطع ثقيلة الملمس تعيدك إلى هدوء الطبيعة وسط صخب المدينة.',
        coverUrl: IMG_FOREST,
        coverType: 'image',
        status: 'available',
        launchDate: null,
        primaryColor: '#54A874',
        secondaryColor: '#2E6E47',
        bgColor: '#070E0A',
        textColor: '#ECF4EE',
        svgPattern: 'leaves',
        location: 'تيزي وزو · غابات الأرز',
        sortOrder: 3,
        lookbook: [IMG_FOREST, IMG_STORY_HERO],
      },
      {
        id: 'drop-sea',
        slug: 'sea',
        name: 'البحر',
        fullTitle: 'مسار البحر',
        tagline: 'ملح الساحل، صخور تيبازة، وزُرقة الساعة الأخيرة.',
        story: 'إصدار ساحلي ينسج حواراً بين زرقة المتوسط الداكنة ورذاذ الموج على الصخور. سترات مقاومة للرياح وتيشرتات فضفاضة ترافقك من الفجر حتى المساء.',
        coverUrl: IMG_SEA,
        coverType: 'image',
        status: 'coming_soon',
        launchDate: futureLaunch,
        primaryColor: '#4A96E8',
        secondaryColor: '#215B9E',
        bgColor: '#060A12',
        textColor: '#EBF2FB',
        svgPattern: 'waves',
        location: 'تيبازة · الساحل الجزائري',
        sortOrder: 4,
        lookbook: [IMG_SEA, IMG_SNOW],
      },
      {
        id: 'drop-mountain',
        slug: 'mountain',
        name: 'الجبل',
        fullTitle: 'مسار الجبل',
        tagline: 'صلابة الحجر، علوّ القمم، وثبات الخطوة.',
        story: 'مستلهم من جروف جرجرة والأوراس الرمادية. فولاذ مطفأ وفحم داكن وخطوط هندسية صارمة تعكس الصمود والأناقة الصامتة.',
        coverUrl: IMG_MOUNTAIN,
        coverType: 'image',
        status: 'sold_out',
        launchDate: null,
        primaryColor: '#9AA3AD',
        secondaryColor: '#5E6873',
        bgColor: '#0B0C0E',
        textColor: '#F0F1F3',
        svgPattern: 'peaks',
        location: 'جرجرة · الأوراس',
        sortOrder: 5,
        lookbook: [IMG_MOUNTAIN, IMG_DESERT],
      },
    ],
    products: [
      {
        id: 'prod-desert-hoodie',
        slug: 'desert-dune-hoodie',
        name: 'هودي كثبان تاغيت الثقيل',
        category: 'هوديات',
        description: 'هودي بقصة أوفرسايز مريحة، قطن فرنسي تيري ثقيل 500gsm، تطريز مسار بالخط العربي على الصدر بظلال ذهبية مطفأة.',
        fabricDetails: 'قطن مصري/تركي ممشط 100% — وزن 500 غرام/م² — غسيل إنزيمي ناعم',
        fitNote: 'قصة فضفاضة Boxy Fit — خذ مقاسك المعتاد للمظهر الواسع.',
        priceDzd: 6800,
        dropId: 'drop-desert',
        imageUrl: IMG_DESERT,
        hoverImageUrl: IMG_STORY_HERO,
        isLimited: true,
        sortOrder: 1,
        stock: { S: 4, M: 2, L: 7, XL: 3 },
      },
      {
        id: 'prod-desert-jacket',
        slug: 'sahara-field-jacket',
        name: 'جاكيت الميدان الصحراوي',
        category: 'سترات',
        description: 'سترة عملية بجيوب أمامية عميقة وخامة كانفاس مقاومة للغبار والرياح الخفيفة، بلون الرمل الداكن والأسود الفحمي.',
        fabricDetails: 'كانفاس قطني معالج 360 غرام/م² — أزرار معدنية مطفأة',
        fitNote: 'قصة منظمة مريحة للطبقات الشتوية والخريفية.',
        priceDzd: 10900,
        dropId: 'drop-desert',
        imageUrl: IMG_STORY_HERO,
        hoverImageUrl: IMG_DESERT,
        isLimited: true,
        sortOrder: 2,
        stock: { S: 2, M: 5, L: 1, XL: 0 },
      },
      {
        id: 'prod-desert-tee',
        slug: 'desert-horizon-tee',
        name: 'تيشرت خط الأفق الواسع',
        category: 'تيشرتات',
        description: 'تيشرت ثقيل الوزن بياقة عريضة متماسكة لا تترهل، مع خط رقيق يرمز لرحلة الدرب عبر الصحراء.',
        fabricDetails: 'قطن جيرسي ثقيل 290 غرام/م² — طباعة مطفية عالية الثبات',
        fitNote: 'قصة Dropped Shoulder فضفاضة.',
        priceDzd: 3600,
        dropId: 'drop-desert',
        imageUrl: IMG_DESERT,
        hoverImageUrl: IMG_MOUNTAIN,
        isLimited: false,
        sortOrder: 3,
        stock: { S: 10, M: 14, L: 9, XL: 6 },
      },
      {
        id: 'prod-snow-parka',
        slug: 'chrea-frost-parka',
        name: 'باركا صقيع الشريعة',
        category: 'سترات',
        description: 'سترة شتوية مبطنة بتقنية عزل حراري خفيفة، قشرة خارجية طاردة للرطوبة باللون العظمي والفحمي.',
        fabricDetails: 'نايلون Ripstop مقاوم للماء + بطانة حرارية ناعمة',
        fitNote: 'قصة شتوية واسعة تسمح بارتداء هودي تحتها.',
        priceDzd: 12400,
        dropId: 'drop-snow',
        imageUrl: IMG_SNOW,
        hoverImageUrl: IMG_MOUNTAIN,
        isLimited: true,
        sortOrder: 1,
        stock: { S: 2, M: 3, L: 2, XL: 1 },
      },
      {
        id: 'prod-snow-hoodie',
        slug: 'atlas-ice-hoodie',
        name: 'هودي جليد الأطلس',
        category: 'هوديات',
        description: 'هودي شتوي دافئ مبطن بالفليس الداخلي باللون الفحمي الثلجي وتفاصيل زرقاء جليدية دقيقة.',
        fabricDetails: 'قطن ثقيل مبطن 520 غرام/م² — قبعة مزدوجة الطبقات',
        fitNote: 'مقاس واسع قياسي.',
        priceDzd: 7200,
        dropId: 'drop-snow',
        imageUrl: IMG_SNOW,
        hoverImageUrl: IMG_SEA,
        isLimited: true,
        sortOrder: 2,
        stock: { S: 3, M: 1, L: 4, XL: 2 },
      },
      {
        id: 'prod-forest-hoodie',
        slug: 'kabylie-cedar-hoodie',
        name: 'هودي أرز القبائل',
        category: 'هوديات',
        description: 'درجة الزمرد العميق المصبوغ بالصباغة الغامرة لثبات طويل وملمس ترابي فاخر يزداد جمالاً مع الزمن.',
        fabricDetails: 'قطن ممشط 490 غرام/م² — صباغة Garment Dye',
        fitNote: 'قصة أوفرسايز مريحة.',
        priceDzd: 6700,
        dropId: 'drop-forest',
        imageUrl: IMG_FOREST,
        hoverImageUrl: IMG_STORY_HERO,
        isLimited: false,
        sortOrder: 1,
        stock: { S: 6, M: 8, L: 5, XL: 4 },
      },
      {
        id: 'prod-forest-cargo',
        slug: 'moss-trail-cargo',
        name: 'بنطال كارغو مسار الغابة',
        category: 'بناطيل',
        description: 'بنطال كارغو واسع بجيوب جانبية نظيفة غير منتفخة، خصر قابل للتعديل، وقماش متين للتحرك اليومي.',
        fabricDetails: 'تويل قطني ثقيل 340 غرام/م² — خياطة ثلاثية عند المفاصل',
        fitNote: 'قصة Straight Wide Leg مع رباط سفلي.',
        priceDzd: 5900,
        dropId: 'drop-forest',
        imageUrl: IMG_FOREST,
        hoverImageUrl: IMG_DESERT,
        isLimited: false,
        sortOrder: 2,
        stock: { S: 5, M: 7, L: 6, XL: 3 },
      },
      {
        id: 'prod-sea-windbreaker',
        slug: 'tipaza-blue-windbreaker',
        name: 'سترة رياح تيبازة',
        category: 'سترات',
        description: 'سترة خفيفة مقاومة لرياح الساحل ورذاذ البحر، لون أزرق ليلي مطفأ وسحابات مخفية أنيقة.',
        fabricDetails: 'نسيج تقني طارد للرياح والماء — بطانة شبكية مسامية',
        fitNote: 'قصة Relaxed Fit مثالية للفصول الانتقالية.',
        priceDzd: 8400,
        dropId: 'drop-sea',
        imageUrl: IMG_SEA,
        hoverImageUrl: IMG_SNOW,
        isLimited: true,
        sortOrder: 1,
        stock: { S: 5, M: 5, L: 5, XL: 5 },
      },
      {
        id: 'prod-mountain-bomber',
        slug: 'djurdjura-ridge-bomber',
        name: 'بومبر قمم جرجرة',
        category: 'سترات',
        description: 'جاكيت بومبر معماري بلون الرمادي الفولاذي المطفي وأكمام منظمة، مستوحى من صخور جرجرة الشاهقة.',
        fabricDetails: 'نسيج ساتان مطفأ مقوى — سحاب معدني ثقيل',
        fitNote: 'طول قصير نسبياً مع حجم واسع عند الأكتاف.',
        priceDzd: 11200,
        dropId: 'drop-mountain',
        imageUrl: IMG_MOUNTAIN,
        hoverImageUrl: IMG_STORY_HERO,
        isLimited: true,
        sortOrder: 1,
        stock: { S: 0, M: 0, L: 0, XL: 0 },
      },
      {
        id: 'prod-mountain-trouser',
        slug: 'aures-pleat-trouser',
        name: 'بنطال الأوراس المنسدل',
        category: 'بناطيل',
        description: 'بنطال واسع بكسرات أمامية دقيقة توازن بين أناقة الخياطة وروح الشارع الجزائرية.',
        fabricDetails: 'مزيج صوف/قطن مطفي ثقيل — ثنيات ثابتة',
        fitNote: 'قصة واسعة مريحة على الحذاء الرياضي أو البوت.',
        priceDzd: 6400,
        dropId: 'drop-mountain',
        imageUrl: IMG_MOUNTAIN,
        hoverImageUrl: IMG_DESERT,
        isLimited: true,
        sortOrder: 2,
        stock: { S: 0, M: 0, L: 0, XL: 0 },
      },
    ],
    orders: [
      {
        id: 'ord-seed-1',
        orderNumber: 'MSR-1001',
        customerName: 'أمين بن عيسى',
        phone: '0554128934',
        wilayaCode: 16,
        wilayaName: 'الجزائر',
        address: 'باب الزوار، حي الصومام عمارة 12',
        productId: 'prod-desert-hoodie',
        productName: 'هودي كثبان تاغيت الثقيل',
        dropName: 'مسار الصحراء',
        size: 'L',
        quantity: 1,
        unitPriceDzd: 6800,
        shippingFeeDzd: 400,
        totalDzd: 7200,
        paymentMethod: 'COD',
        status: 'confirmed',
        createdAt: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'ord-seed-2',
        orderNumber: 'MSR-1002',
        customerName: 'مريم قدور',
        phone: '0662904411',
        wilayaCode: 31,
        wilayaName: 'وهران',
        address: 'حي العقيد لطفي، شارع فلسطين',
        productId: 'prod-snow-parka',
        productName: 'باركا صقيع الشريعة',
        dropName: 'مسار الثلج',
        size: 'M',
        quantity: 1,
        unitPriceDzd: 12400,
        shippingFeeDzd: 600,
        totalDzd: 13000,
        paymentMethod: 'COD',
        status: 'new',
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'ord-seed-3',
        orderNumber: 'MSR-1003',
        customerName: 'يوسف بوزيد',
        phone: '0771345890',
        wilayaCode: 25,
        wilayaName: 'قسنطينة',
        address: 'المدينة الجديدة علي منجلي، الوحدة الجوارية 8',
        productId: 'prod-forest-hoodie',
        productName: 'هودي أرز القبائل',
        dropName: 'مسار الغابة',
        size: 'XL',
        quantity: 1,
        unitPriceDzd: 6700,
        shippingFeeDzd: 650,
        totalDzd: 7350,
        paymentMethod: 'COD',
        status: 'shipped',
        createdAt: new Date(Date.now() - 52 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
      },
    ],
    auditLogs: [
      {
        id: 'log-seed-1',
        actorName: 'النظام',
        action: 'SEED_INIT',
        entity: 'STORE',
        summary: 'تم تجهيز قصة العلامة والإصدارات الخمسة والمنتجات النموذجية والولايات الـ58.',
        createdAt: new Date().toISOString(),
      },
    ],
    orderSeq: 1003,
  };
}
