/*
 * İlk kurulum içeriği. data/ klasörü boşsa bir kez yazılır; sonrasında tüm
 * metinler panelden yönetilir. Metinler geçicidir: nihai metinler hazırlanınca
 * panelden (veya içe aktarma ile) güncellenecektir.
 *
 * Not: Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme Faaliyetleri Hakkında
 * Yönetmelik gereği fiyat, kampanya, hasta/veli yorumu, "en iyi" gibi üstünlük
 * ifadeleri ve sonuç garantisi kullanılmamıştır.
 */
import type { BlockBase, Page, Post, Settings } from './types';

let n = 0;
const b = (type: string, data: Record<string, unknown>): BlockBase => ({ _id: `b${++n}`, type, ...data });
/** Gerçek tarih: içerik ilk kurulumda oluşturulduğu an (uydurma tarih kullanılmaz). */
let T0 = new Date().toISOString();

export function seedSettings(): Settings {
  return {
    site: {
      name: 'Ergoterapist Şeyma Gürses',
      shortName: 'Şeyma Gürses',
      tagline: 'Esenyurt’ta çocuk ergoterapisi',
      description:
        "Ergoterapist Şeyma Gürses, Esenyurt'taki Özel Sağlık Meslek Hizmet Biriminde çocuk ergoterapisi, duyu bütünleme ve günlük yaşam becerileri alanlarında çalışır.",
      defaultOgImage: null,
      logo: null,
      announcement: '',
    },
    person: {
      name: 'Şeyma Gürses',
      jobTitle: 'Ergoterapist',
      shortBio: "2022 yılında Üsküdar Üniversitesi Ergoterapi Bölümünden mezun oldu. Esenyurt'taki Özel Sağlık Meslek Hizmet Biriminde çocukların günlük yaşam becerileriyle ilişkili ergoterapi alanlarında çalışır.",
      photo: null,
      alumniOf: ['Üsküdar Üniversitesi'],
      credentials: [],
      memberOf: [],
      knowsAbout: ['Ergoterapi', 'Duyu bütünleme', 'İnce motor beceriler', 'Okula hazırlık', 'Öz bakım becerileri', 'Pediatrik ergoterapi'],
    },
    business: {
      // Ruhsattaki unvanla harfi harfine aynı olmalı (yayın öncesi kontrol edilecek)
      legalName: 'Ergoterapist Şeyma Gürses Özel Sağlık Meslek Hizmet Birimi',
      schemaType: 'MedicalBusiness',
      phone: '',
      whatsapp: '',
      whatsappMessage: 'Merhaba, ergoterapi hakkında bilgi almak ve randevu oluşturmak istiyorum.',
      email: '',
      street: 'Mehmet Akif Ersoy Mahallesi, Bağdat Caddesi No: 22',
      district: 'Esenyurt',
      city: 'İstanbul',
      postalCode: '34515',
      country: 'TR',
      lat: '',
      lng: '',
      mapsUrl: '',
      areaServed: ['Esenyurt', 'Beylikdüzü'],
      hours: [{ days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '18:00' }],
      hoursNote: 'Pazartesi kapalı',
      priceRange: '',
      foundingDate: '',
    },
    editorial: { name: '', role: 'Site editörü', email: '' },
    social: { instagram: 'https://www.instagram.com/erg.seymayilmaz/', facebook: '', youtube: '', linkedin: '', tiktok: '', googleBusiness: '' },
    tracking: { ga4: '', clarity: '', googleVerification: '', bingVerification: '', yandexVerification: '' },
    ai: { allowTrainingBots: false },
  };
}

type PageInput = Partial<Page> & Pick<Page, 'slug' | 'title' | 'blocks'>;
const page = (p: PageInput): Page => ({
  id: p.slug === '' ? 'home' : p.slug.replace(/\//g, '-'),
  kind: 'page',
  schemaType: 'WebPage',
  status: 'published',
  seo: {},
  nav: { show: false, order: 50 },
  createdAt: T0,
  updatedAt: T0,
  ...p,
});

const cta = (title = 'İletişim ve ulaşım bilgileri') =>
  b('cta', {
    title,
    text: 'Özel Sağlık Meslek Hizmet Biriminin adresi, çalışma günleri ve iletişim bilgileri iletişim sayfasında yer almaktadır.',
  });

/* ---------------- Hizmet sayfaları ---------------- */
type Svc = {
  slug: string;
  title: string;
  h1: string;
  icon: string;
  summary: string;
  seoTitle: string;
  seoDesc: string;
  intro: string;
  what: string;
  signs: string[];
  session: string;
  faq: [string, string][];
  order: number;
};

const SERVICES: Svc[] = [
  {
    slug: 'duyu-butunleme',
    title: 'Duyu Bütünleme',
    h1: 'Duyu Bütünleme Terapisi',
    icon: 'puzzle',
    order: 1,
    summary: 'Dokunma, hareket, ses gibi duyusal uyaranlara aşırı ya da az tepki veren çocuklar için oyun temelli destek.',
    seoTitle: 'Duyu Bütünleme Terapisi | Esenyurt & Beylikdüzü Ergoterapi',
    seoDesc: 'Duyusal hassasiyet, denge ve dikkat güçlükleri yaşayan çocuklar için oyun temelli duyu bütünleme terapisi. Esenyurt ve Beylikdüzü’nde ergoterapist desteği.',
    intro: 'Bazı çocuklar seslere, dokunmaya ya da harekete beklenenden farklı tepki verir. Duyu bütünleme yaklaşımı, çocuğun bu uyaranları daha düzenli işleyebilmesi için planlı oyun deneyimleri sunar.',
    what: 'Duyu bütünleme; beynin dokunma, hareket (vestibüler), kas-eklem (proprioseptif), görme ve işitme gibi duyulardan gelen bilgileri birlikte işleyip uygun bir yanıt oluşturmasıdır. Bu süreçte güçlük yaşayan çocuklarda günlük rutinler, oyun ve okul katılımı zorlaşabilir. Ergoterapist, gözlem ve mesleki değerlendirmeyle duyusal farklılıkların çocuğun günlük yaşamını nasıl etkilediğini ele alır; hedefler aileyle birlikte belirlenir.',
    signs: [
      'Kıyafet etiketlerinden, saç kesiminden veya diş fırçalamaktan aşırı rahatsız olma',
      'Sürekli hareket etme, zıplama, çarpma ya da tam tersi hareketten kaçınma',
      'Gürültülü ortamlarda kulaklarını kapatma, kolay huzursuzlanma',
      'Dengesizlik, sık düşme, salıncak veya kaydıraktan korkma',
      'Belirli yiyecek dokularını kabul etmeme',
      'Dikkatini sürdürmekte ve sakinleşmekte güçlük',
    ],
    session: 'Seansların içeriği değerlendirme bulgularına ve çocuğun günlük yaşam hedeflerine göre planlanır; çocuğun ilgisini merkeze alan, güvenliği gözetilen oyun temelli etkinlikler kullanılabilir. Ailelerle günlük rutinlere ilişkin gözlemler paylaşılır ve süreç düzenli aralıklarla yeniden ele alınır.',
    faq: [
      ['Duyu bütünleme terapisi kaç seans sürer?', 'Süre çocuğun ihtiyaçlarına ve hedeflerine göre değişir. İlk değerlendirmeden sonra hedefler ve izlem planı aileyle birlikte belirlenir; ilerleme düzenli aralıklarla gözden geçirilir.'],
      ['Duyu bütünleme sadece otizmi olan çocuklar için mi?', 'Hayır. Duyusal işlemleme güçlükleri tanısı olsun olmasın pek çok çocukta görülebilir. Değerlendirme, çocuğun ihtiyacını belirlemeye yardımcı olur.'],
    ],
  },
  {
    slug: 'ince-motor-ve-el-yazisi',
    title: 'İnce Motor Becerileri ve El Yazısı',
    h1: 'İnce Motor Becerileri ve El Yazısı Desteği',
    icon: 'pencil',
    order: 2,
    summary: 'Kalem tutma, makas kullanma, düğme ilikleme ve okunaklı yazı için el becerilerini güçlendiren çalışmalar.',
    seoTitle: 'İnce Motor ve El Yazısı Desteği | Ergoterapist Şeyma Gürses',
    seoDesc: 'Kalem tutma, yazı yazma, makas kullanma ve el-göz koordinasyonu güçlükleri için çocuklara yönelik ergoterapi. Esenyurt ve Beylikdüzü.',
    intro: 'Kalemi doğru tutamamak, çabuk yorulmak ya da okunaksız yazmak çoğu zaman “dikkatsizlik” sanılır. Oysa altında el kaslarının gücü, koordinasyon veya görsel-motor beceriler olabilir.',
    what: 'İnce motor beceriler; el ve parmakların küçük, kontrollü hareketlerini kapsar. Yazı yazma, makas kullanma, düğme ilikleme ve çatal-kaşık kullanımı bu becerilere dayanır. Ergoterapide önce çocuğun el gücü, kavrama şekli, el-göz koordinasyonu ve görsel algısı değerlendirilir; ardından oyun ve günlük aktivitelerle hedefe yönelik çalışılır.',
    signs: [
      'Kalemi avuç içiyle ya da çok sıkı tutma',
      'Yazarken çabuk yorulma, eli ağrıdığını söyleme',
      'Harfleri satır üzerinde tutamama, okunaksız yazı',
      'Makas, boyama ve yapıştırma etkinliklerinden kaçınma',
      'Düğme, fermuar ve ayakkabı bağcığında zorlanma',
    ],
    session: 'Hamur, mandal, boncuk, yapı oyunları ve yazı öncesi çizgi çalışmaları gibi etkinliklerle el kasları ve koordinasyon desteklenir. Gerekirse kalem tutucu, eğimli yazı yüzeyi gibi pratik uyarlamalar önerilir ve öğretmenle paylaşılabilecek öneriler hazırlanır.',
    faq: [
      ['El yazısı güçlüğü kendiliğinden geçer mi?', 'Bazı çocuklarda gelişimle düzelebilir; ancak yazı okul başarısını ve özgüveni etkiliyorsa bir ergoterapist değerlendirmesi, güçlüğün kaynağını anlamaya yardımcı olur.'],
      ['Hangi yaşta destek alınabilir?', 'Okul öncesi dönemde kalem tutma ve boyama güçlükleri fark edildiğinde değerlendirme yapılabilir. Erken dönemde başlanan çalışmalar okul sürecini kolaylaştırabilir.'],
    ],
  },
  {
    slug: 'okula-hazirlik',
    title: 'Okula Hazırlık',
    h1: 'Ergoterapi ile Okula Hazırlık',
    icon: 'school',
    order: 3,
    summary: 'Masa başı dikkat, yazı öncesi beceriler, öz bakım ve sınıf rutinlerine uyum için okul öncesi destek.',
    seoTitle: 'Okula Hazırlık Ergoterapi Programı | Esenyurt & Beylikdüzü',
    seoDesc: 'Okula başlayacak çocuklar için masa başı dikkat, yazı öncesi beceriler, öz bakım ve sınıf rutinlerine uyumu destekleyen ergoterapi.',
    intro: 'Okula başlamak; masada oturmayı, yönergeleri takip etmeyi, kalem kullanmayı ve kendi ihtiyaçlarını karşılamayı gerektirir. Ergoterapi bu becerileri oyunla adım adım destekler.',
    what: 'Okula hazırlık çalışmaları; ince ve kaba motor beceriler, görsel algı, dikkat ve duyusal düzenleme ile tuvalet, giyinme, beslenme çantasını açma gibi öz bakım becerilerini kapsar. Değerlendirme sonrası çocuğa özel hedefler belirlenir ve aileyle birlikte okul rutinine hazırlık yapılır.',
    signs: [
      'Masa başında kısa sürede sıkılma, yerinde duramama',
      'Kalem kullanımında ve boyamada zorlanma',
      'Giyinme, tuvalet gibi öz bakım becerilerinde yardıma ihtiyaç',
      'Kalabalık ve gürültülü ortamlarda huzursuzlanma',
      'Yönergeleri sırayla takip etmekte güçlük',
    ],
    session: 'Seanslarda sınıf rutinlerini andıran yapılandırılmış oyunlar, yazı öncesi çizgi çalışmaları, dikkat ve sıra alma etkinlikleri ile öz bakım pratikleri yer alır. Ailelere okul öncesi yaz dönemi için ev programı önerilir.',
    faq: [
      ['Okula hazırlık çalışmalarına ne zaman başlanmalı?', 'Okula başlamadan birkaç ay önce yapılan bir değerlendirme, desteklenmesi gereken alanları erkenden görmeyi sağlar.'],
      ['Okul öncesi eğitim almak yeterli değil mi?', 'Okul öncesi eğitim önemlidir. Ergoterapi ise motor, duyusal ve öz bakım becerilerinde bireysel güçlük yaşayan çocuklara hedefe yönelik destek sunar.'],
    ],
  },
  {
    slug: 'oz-bakim-becerileri',
    title: 'Öz Bakım ve Günlük Yaşam Becerileri',
    h1: 'Öz Bakım ve Günlük Yaşam Becerileri',
    icon: 'home',
    order: 4,
    summary: 'Giyinme, yemek yeme, tuvalet ve kişisel hijyen gibi günlük rutinlerde bağımsızlığı destekleyen çalışmalar.',
    seoTitle: 'Çocuklarda Öz Bakım Becerileri Ergoterapi | Şeyma Gürses',
    seoDesc: 'Giyinme, yemek yeme, tuvalet ve kişisel bakım becerilerinde çocuğunuzun bağımsızlığını destekleyen ergoterapi. Esenyurt ve Beylikdüzü.',
    intro: 'Ergoterapinin temel amacı, çocuğun yaşına uygun günlük aktivitelere mümkün olduğunca bağımsız katılmasıdır. Öz bakım bu aktivitelerin merkezindedir.',
    what: 'Giyinme, yemek yeme, diş fırçalama, el yıkama ve tuvalet becerileri; motor planlama, el becerisi, duyusal işlemleme ve sıralama gibi pek çok alt beceriye dayanır. Ergoterapist, güçlüğün hangi aşamada ortaya çıktığını analiz eder ve beceriyi küçük adımlara bölerek öğretir.',
    signs: [
      'Yaşıtlarına göre giyinme ve soyunmada daha fazla yardıma ihtiyaç',
      'Kaşık-çatal kullanımında zorlanma',
      'Diş fırçalama, saç tarama gibi rutinlere aşırı tepki',
      'Tuvalet eğitiminde ilerleyememe',
    ],
    session: 'Gerçek yaşam malzemeleriyle pratik yapılır, görsel rutin kartları ve adım adım öğretim kullanılır. Aileye evde uygulanabilecek kısa ve uygulanabilir öneriler verilir.',
    faq: [['Öz bakım becerileri için evde ne yapabilirim?', 'Rutini her gün aynı sırayla yapmak, görsel destek kullanmak ve çocuğun yapabildiği adımı kendisinin tamamlamasına fırsat vermek faydalı olabilir. Çocuğunuza özel öneriler değerlendirme sonrası verilir.']],
  },
  {
    slug: 'otizmde-ergoterapi',
    title: 'Otizmde Ergoterapi',
    h1: 'Otizm Spektrum Bozukluğunda Ergoterapi',
    icon: 'heart',
    order: 5,
    summary: 'Otizmli çocuklarda duyusal düzenleme, oyun becerileri ve günlük yaşama katılımı destekleyen bireysel program.',
    seoTitle: 'Otizmde Ergoterapi | Esenyurt & Beylikdüzü | Şeyma Gürses',
    seoDesc: 'Otizm spektrum bozukluğu olan çocuklarda duyusal düzenleme, oyun, öz bakım ve günlük yaşam becerilerini destekleyen bireysel ergoterapi programı.',
    intro: 'Her otizmli çocuk farklıdır. Ergoterapi, çocuğun güçlü yönlerinden yola çıkarak duyusal ihtiyaçlarını, oyun becerilerini ve günlük yaşama katılımını destekler.',
    what: 'Otizm spektrum bozukluğu tanısı hekim tarafından konur. Ergoterapist, tanı almış ya da değerlendirme sürecindeki çocuğun duyusal işlemleme, motor beceri, oyun ve öz bakım alanlarındaki ihtiyaçlarını belirler. Program; aile, öğretmen ve çocuğu izleyen diğer uzmanlarla iş birliği içinde yürütülür.',
    signs: [
      'Duyusal hassasiyetler nedeniyle günlük rutinlerde zorlanma',
      'Oyun becerilerinde ve oyunu sürdürmede güçlük',
      'Geçişlerde ve rutin değişikliklerinde huzursuzluk',
      'Öz bakım becerilerinde destek ihtiyacı',
    ],
    session: 'Seanslar çocuğun ilgi alanları üzerine kurulur. Duyusal düzenleme stratejileri, ortak dikkat ve oyun etkinlikleri, motor planlama çalışmaları ile öz bakım hedefleri birlikte ele alınır.',
    faq: [['Ergoterapi otizmi tedavi eder mi?', 'Ergoterapi otizmi ortadan kaldırmayı değil, çocuğun günlük yaşama katılımını ve bağımsızlığını desteklemeyi amaçlar. Hedefler her çocuk için bireysel olarak belirlenir.']],
  },
  {
    slug: 'dikkat-ve-duyusal-regulasyon',
    title: 'Dikkat ve Duyusal Düzenleme',
    h1: 'Dikkat ve Duyusal Düzenleme Desteği',
    icon: 'target',
    order: 6,
    summary: 'Dikkat süresi kısa, kolay sinirlenen ya da yerinde duramayan çocuklar için öz düzenleme stratejileri.',
    seoTitle: 'Dikkat Eksikliği ve Duyusal Düzenleme Ergoterapi | Esenyurt',
    seoDesc: 'Dikkat sürdürme, yerinde duramama ve duygu-davranış düzenleme güçlüklerinde çocuklara yönelik ergoterapi ve öz düzenleme stratejileri.',
    intro: 'Bir çocuğun sakin, dikkatli ve öğrenmeye hazır olabilmesi büyük ölçüde vücudunu ve duygularını düzenleyebilmesine bağlıdır.',
    what: 'Ergoterapide çocuğun uyarılmışlık düzeyini fark etmesine ve düzenlemesine yardımcı olan stratejiler öğretilir. Dikkat eksikliği ve hiperaktivite bozukluğu (DEHB) tanısı olan ya da benzer güçlükler yaşayan çocuklarda duyusal stratejiler, motor etkinlikler ve ortam düzenlemeleri birlikte kullanılır.',
    signs: [
      'Ödev ve masa başı etkinliklerde dikkatini sürdürememe',
      'Sürekli kıpırdanma, yerinde duramama',
      'Küçük değişikliklerde yoğun öfke ya da ağlama nöbetleri',
      'Uyku ve sabah rutinlerinde zorlanma',
    ],
    session: 'Hareket içeren etkinlikler, nefes ve beden farkındalığı oyunları ile çocuğa uygun “duyusal mola” stratejileri çalışılır. Ev ve okul ortamı için uygulanabilir öneriler hazırlanır.',
    faq: [['DEHB tanısı için ergoterapiste mi başvurulmalı?', 'DEHB tanısı hekim tarafından konur. Ergoterapist, günlük yaşamda dikkat ve düzenleme güçlüklerine yönelik destek sunar ve gerektiğinde ilgili uzmana yönlendirir.']],
  },
  {
    slug: 'beslenme-ve-yeme-guclukleri',
    title: 'Beslenme ve Yeme Güçlükleri',
    h1: 'Çocuklarda Beslenme ve Yeme Güçlüklerinde Ergoterapi',
    icon: 'spoon',
    order: 7,
    summary: 'Seçici yeme, belirli dokuları reddetme ve çiğneme güçlüklerinde duyusal ve motor temelli destek.',
    seoTitle: 'Seçici Yeme ve Beslenme Güçlüklerinde Ergoterapi | Esenyurt',
    seoDesc: 'Seçici yeme, yeni yiyecekleri reddetme ve çiğneme güçlükleri yaşayan çocuklar için duyusal ve motor temelli ergoterapi desteği.',
    intro: 'Yemek saatleri ailece bir mücadeleye dönüştüyse, altında duyusal hassasiyetler ya da ağız-motor güçlükler olabilir.',
    what: 'Ergoterapist, çocuğun yiyeceklerin dokusu, kokusu ve görünümüne verdiği tepkileri, oturma pozisyonunu ve ağız-motor becerilerini değerlendirir. Tıbbi nedenlerin dışlanması için çocuk doktoru ile iş birliği önemlidir.',
    signs: [
      'Çok kısıtlı sayıda yiyecek kabul etme',
      'Belirli dokularda öğürme ya da yemeği reddetme',
      'Yemek sırasında masada oturamama',
      'Yaşına göre çiğneme ve kaşık kullanımında güçlük',
    ],
    session: 'Baskı içermeyen, oyunla yiyecek keşfi; duyusal hazırlık etkinlikleri ve aşamalı tanıştırma yöntemleri kullanılır. Ailenin sofra rutinleri için öneriler verilir.',
    faq: [['Seçici yeme ne zaman bir sorun işaretidir?', 'Kabul edilen yiyecek sayısı çok azsa, büyüme etkileniyorsa ya da yemek saatleri aile için sürekli stres kaynağıysa önce çocuk doktorunuza, ardından ergoterapiste danışmanız önerilir.']],
  },
];

function servicePage(s: Svc): Page {
  return page({
    slug: `hizmetler/${s.slug}`,
    title: s.title,
    kind: 'service',
    seo: { title: s.seoTitle, description: s.seoDesc },
    nav: { show: false, order: s.order },
    showInfo: true,
    review: { reviewed: false },
    sources: [],
    card: { summary: s.summary, icon: s.icon, image: null },
    blocks: [
      b('pageHeader', { eyebrow: 'Hizmetler', title: s.h1, intro: s.intro, image: null }),
      b('text', { eyebrow: '', title: `${s.title} nedir?`, body: s.what, tone: 'default' }),
      b('features', {
        eyebrow: '',
        title: 'Hangi durumlarda destek alınabilir?',
        intro: 'Aşağıdaki durumlardan bir veya birkaçı günlük yaşamı zorlaştırıyorsa bir değerlendirme yol gösterici olabilir. Bu liste tanı amaçlı değildir.',
        items: s.signs.map((t) => ({ icon: 'check', title: t, text: '', href: '' })),
        tone: 'white',
      }),
      b('text', { eyebrow: '', title: 'Seanslarda neler yapılır?', body: s.session, tone: 'default' }),
      b('faq', { eyebrow: '', title: 'Sık sorulan sorular', items: s.faq.map(([q, a]) => ({ q, a })), tone: 'white' }),
      cta(),
    ],
  });
}

/* Markdown metinleri girintili yazabilmek için: satır başı boşlukları temizlenir. */
const md = (s: string) => s.trim().replace(/^[ \t]+/gm, '');
const SRC = {
  wfot: { title: 'About Occupational Therapy', publisher: 'World Federation of Occupational Therapists (WFOT)', url: 'https://wfot.org/about/about-Occupational-Therapy' },
  evelina: { title: 'Community occupational therapy', publisher: 'Evelina London Children’s Hospital (NHS)', url: 'https://www.evelinalondon.nhs.uk/our-services/community/community-occupational-therapy/overview.aspx' },
  cdc: { title: 'Concerned About Your Child’s Development?', publisher: 'CDC, Learn the Signs. Act Early.', url: 'https://www.cdc.gov/act-early/families/concerned.html' },
  rgTanitim: { title: 'Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme Faaliyetleri Hakkında Yönetmelik (12.11.2025)', publisher: 'T.C. Resmî Gazete', url: 'https://www.resmigazete.gov.tr/eskiler/2025/11/20251112.htm' },
  rgSerbest: { title: 'Sağlık Meslek Mensuplarının Serbest Meslek İcrası Hakkında Yönetmelik (29.03.2025)', publisher: 'T.C. Resmî Gazete', url: 'https://www.resmigazete.gov.tr/eskiler/2025/03/20250329-1.htm' },
};
const qa = (q: string, a: string) => ({ q, a: md(a) });
const item = (icon: string, title: string, text: string, href = '') => ({ icon, title, text, href });

export function seedPages(): Page[] {
  n = 0;
  T0 = new Date().toISOString();
  return [
    /* ---------------- Ana sayfa ---------------- */
    page({
      slug: '',
      title: 'Ana Sayfa',
      seo: {
        title: 'Esenyurt ve Beylikdüzü Ergoterapi | Şeyma Gürses',
        description:
          "Ergoterapist Şeyma Gürses, Esenyurt'ta çocuk ergoterapisi, duyu bütünleme ve günlük yaşam becerileri alanlarında çalışır. Hizmet ve iletişim bilgileri.",
      },
      nav: { show: true, label: 'Ana Sayfa', order: 0 },
      blocks: [
        b('hero', {
          eyebrow: 'Ergoterapist Şeyma Gürses',
          title: 'Esenyurt ve Beylikdüzü İçin Çocuk *Ergoterapisi*',
          text: 'Her çocuğun dünyayı keşfetme, öğrenme ve günlük yaşama katılma biçimi farklıdır. Ergoterapi; çocuğun oyun, öğrenme, öz bakım ve günlük yaşam becerilerini kendi ihtiyaçları doğrultusunda desteklemeyi amaçlar.',
          image: null,
          primary: { label: 'Ergoterapiyi Keşfedin', href: '/ergoterapi-nedir' },
          secondary: { label: 'İletişim ve ulaşım', href: '/iletisim' },
          highlights: ['Bireysel ihtiyaçlar', 'Günlük yaşam', 'Aile katılımı'],
        }),
        b('features', {
          eyebrow: 'Gözlemler',
          title: 'Günlük yaşamda fark edebileceğiniz işaretler',
          intro:
            'Çocuklar günlük yaşamda karşılaştıkları bazı durumlara farklı tepkiler verebilir. Bu farklılıklar tek başına bir tanı anlamına gelmez; çocuğun ihtiyaçlarını anlamak açısından değerlendirilmesi gereken gözlemler olabilir.',
          items: [
            item('puzzle', 'Duyusal farklılıklar', 'Bazı seslere, dokulara, kokulara veya hareketlere karşı yoğun tepki gösterme.', '/hizmetler/duyu-butunleme'),
            item('pencil', 'Motor beceriler', 'Kalem tutma, makas kullanma, düğme ilikleme veya küçük nesneleri kavramada zorlanma.', '/hizmetler/ince-motor-ve-el-yazisi'),
            item('target', 'Dikkat ve düzenleme', 'Günlük etkinliklere odaklanma, etkinlikler arasında geçiş yapma veya hareketlerini düzenlemede güçlük yaşama.', '/hizmetler/dikkat-ve-duyusal-regulasyon'),
            item('home', 'Günlük yaşam becerileri', 'Giyinme, yemek yeme, kişisel bakım ve yaşına uygun günlük etkinliklere katılımda zorlanma.', '/hizmetler/oz-bakim-becerileri'),
          ],
          tone: 'white',
        }),
        b('imageText', {
          eyebrow: 'Ergoterapi',
          title: 'Ergoterapi nedir?',
          body: md(`
            Ergoterapi, bireylerin günlük yaşamda ihtiyaç duydukları ve kendileri için anlamlı olan etkinliklere katılımını destekleyen bir sağlık mesleğidir. Çocukluk döneminde bu etkinlikler; oyun oynamak, öğrenmek, giyinmek, yemek yemek ve sosyal yaşama katılmak gibi alanları kapsar.

            Ergoterapi çalışmalarında çocuğun becerileri, ilgi alanları, günlük rutinleri ve çevresel koşulları birlikte değerlendirilir. Amaç, çocuğun bireysel özelliklerini gözeterek günlük yaşama katılımını ve mümkün olan bağımsızlık düzeyini desteklemektir.
          `),
          image: null,
          imageSide: 'right',
          cta: { label: 'Ergoterapi hakkında detaylı bilgi', href: '/ergoterapi-nedir' },
          tone: 'default',
        }),
        b('services', {
          eyebrow: 'Çalışma alanları',
          title: 'Ergoterapi çalışma alanları',
          intro:
            'Duyusal işlemleme, motor beceriler, dikkat, oyun, beslenme, okula hazırlık ve öz bakım gibi günlük yaşamla ilişkili farklı alanlarda ergoterapi uygulamaları bulunmaktadır.',
          exclude: '',
          tone: 'peach',
        }),
        b('steps', {
          eyebrow: 'Süreç',
          title: 'Ergoterapi süreci nasıl ilerler?',
          intro: '',
          items: [
            { title: 'İlk görüşme', text: 'Çocuğun gelişim öyküsü, günlük rutinleri ve ailenin gözlemleri ele alınır. Mevcut hekim değerlendirmeleri ve gerekli belgeler incelenir.' },
            { title: 'Ergoterapi değerlendirmesi', text: 'Çocuğun günlük etkinliklere katılımı, becerileri ve çevresel ihtiyaçları mesleki yetki kapsamında değerlendirilir.' },
            { title: 'Uygulama planı', text: 'Bireysel ihtiyaçlar ve günlük yaşama ilişkin hedefler belirlenir. Tanısı bulunan çocuklarda ilgili hekimin tedavi planı veya reçetesi esas alınır.' },
            { title: 'Sürecin izlenmesi', text: 'Çocuğun günlük yaşamdaki katılımı ve belirlenen hedeflere ilişkin gözlemler değerlendirilir. Gerektiğinde uygulama planı yeniden ele alınır.' },
          ],
          tone: 'default',
        }),
        b('profile', {
          eyebrow: 'Hakkımda',
          title: 'Merhaba, ben Ergoterapist Şeyma Gürses',
          body: "2022 yılında Üsküdar Üniversitesi Ergoterapi Bölümünden mezun oldum. Mesleki çalışmalarımı İstanbul'un Esenyurt ilçesindeki Özel Sağlık Meslek Hizmet Birimimde sürdürüyorum. Çocukların günlük yaşamıyla ilişkili duyusal, motor ve öz bakım becerileri ergoterapi çalışma alanlarım arasında yer alıyor.",
          image: null,
          showCredentials: true,
          cta: { label: 'Eğitimim ve mesleki bilgilerim', href: '/hakkimda' },
          tone: 'white',
        }),
        b('faq', {
          eyebrow: 'SSS',
          title: 'Ergoterapi hakkında merak edilenler',
          items: [
            qa('Ergoterapist ne iş yapar?', 'Ergoterapist, bireyin günlük yaşam etkinliklerine katılımını etkileyen becerileri ve çevresel koşulları değerlendirir. Çocuklarda oyun, okul etkinlikleri, giyinme, yemek yeme ve motor beceriler gibi alanlar ergoterapinin çalışma kapsamına girebilir. Ergoterapist tıbbi tanı koymaz; mesleki yetkileri ve ilgili hekim planı doğrultusunda çalışır.'),
            qa('Çocuklarda ergoterapiye kaç yaşında başlanır?', 'Ergoterapi için herkes açısından geçerli tek bir başlangıç yaşı bulunmaz. Çocuğun gelişim dönemi, günlük yaşamdaki ihtiyaçları ve tıbbi durumu değerlendirilerek uygun destek belirlenir. Çocuğun gelişimiyle ilgili endişeleriniz varsa öncelikle çocuk doktorunuzla görüşmeniz ve gerekli değerlendirmelerin yapılması önemlidir.'),
            qa('Ergoterapi kaç seans sürer?', 'Ergoterapi süresi çocuğun ihtiyaçlarına, belirlenen hedeflere ve uygulama sürecindeki gözlemlere göre değişebilir. Her çocuk için geçerli sabit bir seans sayısı bulunmaz. Hizmet birimindeki genel seans süresi 60 dakika, olağan görüşme sıklığı haftada birdir. Bireysel uygulama planı farklılık gösterebilir.'),
            qa('Ergoterapi ile fizyoterapi arasındaki fark nedir?', 'Fizyoterapi genel olarak hareket, fiziksel işlevler ve hareket kapasitesiyle ilgilenirken ergoterapi bireyin anlamlı günlük etkinliklere katılımına odaklanır. İki mesleğin çalışma alanları bazı durumlarda kesişebilir. Çocuğun ihtiyaçlarına bağlı olarak farklı sağlık mesleklerinin birbirini tamamlayan çalışmalar yürütmesi gerekebilir.'),
            qa('İlk ergoterapi görüşmesinde neler yapılır?', 'İlk görüşmede çocuğun gelişim geçmişi, günlük alışkanlıkları, ilgi alanları ve ailenin gözlemleri ele alınabilir. Çocuğun oyun, motor beceriler ve günlük yaşam etkinliklerindeki katılımı değerlendirilir. Görüşmenin içeriği çocuğun ihtiyaçlarına ve varsa ilgili hekimin değerlendirme ve tedavi planına göre farklılaşabilir.'),
            qa('Esenyurt ve Beylikdüzü çevresinde hizmet birimi nerede bulunuyor?', "Ergoterapist Şeyma Gürses'in Özel Sağlık Meslek Hizmet Birimi, Esenyurt Mehmet Akif Ersoy Mahallesi, Bağdat Caddesi No: 22 adresinde bulunmaktadır. Beylikdüzü ve Avcılar çevresinden metrobüs, otobüs ve minibüs gibi toplu taşıma seçenekleri değerlendirilebilir. Hizmet birimi salı ile cumartesi arasında, 09.00–18.00 saatleri arasında açıktır."),
          ],
          tone: 'default',
        }),
        b('cta', {
          title: 'İletişim ve ulaşım bilgileri',
          text: 'Özel Sağlık Meslek Hizmet Biriminin adresi, çalışma günleri ve iletişim bilgileri iletişim sayfasında yer almaktadır.',
        }),
      ],
    }),

    /* ---------------- Hakkımda ---------------- */
    page({
      slug: 'hakkimda',
      title: 'Hakkımda',
      schemaType: 'AboutPage',
      seo: {
        title: 'Ergoterapist Şeyma Gürses | Hakkımda ve Eğitimim',
        description:
          "Ergoterapist Şeyma Gürses'in eğitim geçmişi, Üsküdar Üniversitesi mezuniyeti ve Esenyurt'taki Özel Sağlık Meslek Hizmet Birimi hakkında bilgiler.",
      },
      nav: { show: true, order: 1 },
      blocks: [
        b('pageHeader', {
          eyebrow: 'Hakkımda',
          title: 'Ergoterapist Şeyma Gürses',
          intro: 'Eğitimim, mesleki çalışma alanlarım ve ergoterapinin çocukların günlük yaşamındaki yeri hakkında bilgiler.',
          image: null,
        }),
        b('profile', {
          eyebrow: '',
          title: 'Eğitimim ve mesleki çalışmalarım',
          body: md(`
            Ben Ergoterapist Şeyma Gürses. 2022 yılında Üsküdar Üniversitesi Ergoterapi Bölümünden mezun oldum.

            Mesleki çalışmalarımı İstanbul'un Esenyurt ilçesinde bulunan Özel Sağlık Meslek Hizmet Birimimde sürdürüyorum. Çalışma alanlarım çocukların günlük yaşam etkinlikleri, duyusal işlemleme, motor beceriler, okula hazırlık ve öz bakım becerileriyle ilişkili ergoterapi uygulamalarını kapsıyor.

            Otizm spektrumundaki çocukların günlük yaşama katılımı, dikkat ve duyusal düzenleme ile beslenme ve yemek yeme etkinlikleri de mesleki çalışma alanlarım arasında bulunuyor.
          `),
          image: null,
          showCredentials: true,
          cta: { label: 'İletişim ve ulaşım', href: '/iletisim' },
          tone: 'white',
        }),
        b('features', {
          eyebrow: 'Yaklaşım',
          title: 'Ergoterapide temel yaklaşım',
          intro: 'Ergoterapi, yalnızca belirli bir beceriyi değil, o becerinin çocuğun günlük yaşamındaki anlamını da ele alır.',
          items: [
            item('heart', 'Bireysel farklılıklar', 'Her çocuğun gelişim özellikleri, ilgileri, ihtiyaçları ve günlük yaşamdaki deneyimleri birbirinden farklıdır.'),
            item('puzzle', 'Anlamlı etkinlikler', 'Oyun, öğrenme, öz bakım ve günlük rutinler çocukluk döneminde ergoterapinin temel çalışma alanlarıdır.'),
            item('users', 'Aile ve çevre', 'Çocuğun günlük yaşamını anlamada aile gözlemleri, ev ortamı ve okul koşulları önemli bilgiler sağlar.'),
            item('leaf', 'Mesleki etik', 'Çocuğun güvenliği, mahremiyeti, bireysel özellikleri ve mesleki yetki sınırları ergoterapi uygulamalarında gözetilir.'),
          ],
          tone: 'default',
        }),
        b('cta', {
          title: 'Sağlık meslek hizmet birimi',
          text: "Ergoterapist Şeyma Gürses Özel Sağlık Meslek Hizmet Birimi, Esenyurt Mehmet Akif Ersoy Mahallesi'nde bulunmaktadır. Adres ve çalışma günlerine iletişim sayfasından ulaşılabilir.",
        }),
      ],
    }),

    /* ---------------- Ergoterapi nedir (pillar) ---------------- */
    page({
      slug: 'ergoterapi-nedir',
      title: 'Ergoterapi Nedir?',
      seo: {
        title: 'Ergoterapi Nedir? Ergoterapist Ne İş Yapar? | Esenyurt',
        description:
          'Ergoterapi nedir, hangi alanları kapsar ve çocuklarda nasıl uygulanır? Günlük yaşam, oyun, motor beceriler ve duyusal işlemleme hakkında kapsamlı rehber.',
      },
      nav: { show: true, label: 'Ergoterapi', order: 2 },
      showInfo: true,
      review: { reviewed: false },
      sources: [SRC.wfot, SRC.evelina, SRC.cdc, SRC.rgSerbest],
      blocks: [
        b('pageHeader', {
          eyebrow: 'Ergoterapi Rehberi',
          title: 'Ergoterapi nedir?',
          intro:
            'Ergoterapi, bireylerin günlük yaşamda ihtiyaç duydukları ve kendileri için anlam taşıyan etkinliklere katılımını destekleyen bir sağlık mesleğidir. Çocukluk döneminde oyun, öğrenme, öz bakım, sosyal katılım ve günlük rutinler ergoterapinin başlıca çalışma alanları arasında bulunur.',
          image: null,
        }),
        b('text', {
          eyebrow: '',
          title: 'Ergoterapi ne anlama gelir?',
          body: md(`
            Ergoterapi, İngilizcede occupational therapy olarak adlandırılan ve insanın günlük yaşamdaki işlevselliğini, katılımını ve bağımsızlığını ele alan bir sağlık disiplinidir.

            Ergoterapide kullanılan etkinlik kavramı yalnızca meslek veya çalışma hayatıyla ilişkili değildir. Bir çocuğun oyuncaklarıyla oynaması, okul çantasını hazırlaması, kaşık kullanması veya kendi kıyafetlerini giymesi de günlük yaşam etkinlikleridir.

            Bir çocuk için ayakkabılarını giymek basit bir günlük rutin gibi görünebilir. Ancak bu etkinlik; dikkat, denge, hareket planlama, el becerileri ve doğru sıralamayla hareket etme gibi birden fazla becerinin birlikte kullanılmasını gerektirebilir.

            Ergoterapi, bu becerilerin günlük yaşamla ilişkisini bütüncül biçimde ele alır. Çocuğun yalnızca neyi yapabildiği değil, etkinliği hangi koşullarda ve nasıl gerçekleştirdiği de önem taşır.
          `),
          tone: 'default',
        }),
        b('text', {
          eyebrow: '',
          title: 'Ergoterapist ne iş yapar?',
          body: md(`
            Ergoterapist, bireyin anlamlı günlük etkinliklere katılımını etkileyen kişisel becerileri, etkinliğin gerekliliklerini ve çevresel koşulları mesleki yetkileri kapsamında değerlendirir.

            Çocuklarla yapılan ergoterapi çalışmalarında aşağıdaki alanlar ele alınabilir:

            - El ve parmak hareketlerinin günlük etkinliklerde kullanılması.
            - İki elin birlikte ve koordineli biçimde kullanılması.
            - Oyun etkinliklerine katılım.
            - Hareketlerin planlanması ve uygulanması.
            - Ses, dokunma ve hareket gibi duyusal uyaranlara verilen tepkiler.
            - Giyinme, beslenme ve kişisel bakım becerileri.
            - Okul ortamındaki etkinliklere katılım.
            - Günlük rutinlerin düzenlenmesi.

            Ergoterapist, bir etkinliği zorlaştıran koşulları anlamaya çalışır. Gerektiğinde kullanılan materyaller, etkinliğin adımları veya fiziksel çevre bireyin ihtiyaçlarına göre düzenlenebilir.

            Ergoterapistler tıbbi tanı koymaz. Tanısı bulunan hastalara yönelik uygulamalar, ilgili hekimin tedavi planı veya reçetesi ve yürürlükteki mevzuat kapsamında gerçekleştirilir.
          `),
          tone: 'white',
        }),
        b('text', {
          eyebrow: '',
          title: 'Çocuk ergoterapisi hangi alanları kapsar?',
          body: md(`
            Çocuk ergoterapisi, gelişim dönemindeki bireylerin evde, okulda ve sosyal çevrelerinde gerçekleştirdikleri günlük etkinliklere odaklanır.

            ### Duyu bütünleme ve duyusal işlemleme

            Duyusal işlemleme, sinir sisteminin çevreden ve vücuttan gelen duyusal bilgileri algılaması ve düzenlemesiyle ilişkili süreçleri ifade eder. Çocukların ses, dokunma, hareket ve diğer duyusal uyaranlara verdikleri tepkiler birbirinden farklı olabilir.

            Duyusal farklılıkların günlük yaşamı nasıl etkilediği ergoterapi kapsamında değerlendirilebilir. Tek başına duyusal bir farklılık, belirli bir hastalığın veya gelişimsel durumun göstergesi değildir.

            [Duyu bütünleme hakkında bilgi](/hizmetler/duyu-butunleme)

            ### İnce motor becerileri

            İnce motor becerileri, el ve parmakların kontrollü hareketleriyle gerçekleştirilen etkinlikleri kapsar. Kalem kullanmak, küçük nesneleri tutmak, fermuar çekmek ve makas kullanmak bu etkinliklere örnektir.

            [İnce motor becerileri ve el yazısı](/hizmetler/ince-motor-ve-el-yazisi)

            ### Öz bakım ve günlük yaşam

            Öz bakım becerileri; giyinme, el yıkama, diş fırçalama, tuvalet kullanımı ve yemek yeme gibi günlük rutinlerle ilişkilidir. Bu etkinliklerde çocuğun gelişim düzeyi ve ihtiyaç duyduğu yardım birlikte değerlendirilir.

            [Öz bakım ve günlük yaşam becerileri](/hizmetler/oz-bakim-becerileri)

            ### Okula hazırlık

            Okula hazırlık yalnızca harfleri, sayıları veya akademik bilgileri öğrenmekten ibaret değildir. Sınıf materyallerini kullanabilmek, etkinliklere katılmak, kişisel eşyaları düzenlemek ve günlük okul rutinlerini takip etmek de okul yaşamının parçalarıdır.

            [Okula hazırlık becerileri](/hizmetler/okula-hazirlik)
          `),
          tone: 'default',
        }),
        b('text', {
          eyebrow: '',
          title: 'Ergoterapi kimler için değerlendirilir?',
          body: md(`
            Ergoterapi, günlük yaşam etkinliklerine katılımı çeşitli nedenlerle etkilenen bireyler için değerlendirilebilir. Çocukların ihtiyaçları gelişimsel özellikler, fiziksel koşullar, duyusal farklılıklar ve çevresel etkenlerle ilişkili olabilir.

            Çocukluk döneminde ergoterapi değerlendirmesinde ele alınabilecek bazı alanlar şunlardır:

            - Yaşına uygun günlük etkinlikleri gerçekleştirmede güçlük.
            - El becerileri ve hareket koordinasyonuyla ilgili farklılıklar.
            - Günlük rutinlerde yoğun desteğe ihtiyaç duyma.
            - Duyusal uyaranların etkinliklere katılımı etkilemesi.
            - Oyun ve okul etkinliklerinde karşılaşılan güçlükler.
            - Beslenme etkinliklerini etkileyen duyusal veya motor farklılıklar.

            Otizm spektrum bozukluğu ve dikkat eksikliği hiperaktivite bozukluğu gibi hekim tarafından tanılanan durumlarda da günlük yaşam becerileri ergoterapi açısından ele alınabilir.

            Her çocuğun aynı desteğe ihtiyaç duyması beklenmez. Değerlendirme, çocuğun gerçek yaşam koşullarına ve bireysel ihtiyaçlarına göre yapılır.
          `),
          tone: 'white',
        }),
        b('text', {
          eyebrow: '',
          title: 'Ergoterapi ile fizyoterapi arasındaki fark nedir?',
          body: md(`
            Ergoterapi ve fizyoterapi, farklı mesleki odakları olan ancak bazı alanlarda birbirini tamamlayabilen sağlık disiplinleridir.

            Fizyoterapi genel olarak fiziksel hareket, hareket kapasitesi, kas-iskelet sistemi ve fiziksel işlevler üzerinde çalışır. Ergoterapi ise bireyin günlük yaşamındaki anlamlı etkinliklere katılımını ve bu etkinlikleri gerçekleştirme biçimini ele alır.

            Örneğin hareket güçlüğü yaşayan bir çocuğun fiziksel hareket kapasitesi fizyoterapi kapsamında değerlendirilebilir. Aynı çocuğun giyinme, oyuncak kullanma ve yemek yeme gibi günlük etkinliklere katılımı ergoterapi kapsamında ele alınabilir.

            İki mesleği kesin çizgilerle birbirinden ayırmak her zaman mümkün değildir. Çocuğun gereksinimlerine bağlı olarak farklı sağlık mesleklerinin birlikte yürüttüğü çalışmalar söz konusu olabilir.
          `),
          tone: 'default',
        }),
        b('text', {
          eyebrow: '',
          title: 'Ergoterapi seansında neler yapılır?',
          body: md(`
            Ergoterapi seansının içeriği çocuğun günlük yaşam ihtiyaçlarına, değerlendirme bulgularına ve belirlenen uygulama hedeflerine göre farklılık gösterir.

            Çocuklarla gerçekleştirilen çalışmalarda oyunlar, günlük yaşam materyalleri ve gelişim düzeyine uygun etkinlikler kullanılabilir. Bir etkinliğin seçilmesinde yalnızca eğlenceli olması değil, çocuğun günlük yaşamındaki belirli bir beceriyle ilişkisi de önemlidir.

            Ergoterapi sürecinde ele alınabilecek etkinlikler arasında şunlar bulunur:

            - Nesneleri tutma, yerleştirme ve düzenleme çalışmaları.
            - Yaşa uygun el becerileri etkinlikleri.
            - Günlük yaşam görevlerinin küçük adımlara ayrılması.
            - Oyun sırasında hareket ve koordinasyon çalışmaları.
            - Günlük rutinlerin ve çevresel koşulların değerlendirilmesi.

            Çocuğun etkinliğe katılımı, tercihleri ve güvenliği gözetilir. Tanısı konulmuş hastalarda uygulamalar hekimin düzenlediği tedavi planına uygun olmalıdır.
          `),
          tone: 'white',
        }),
        b('text', {
          eyebrow: '',
          title: 'Ergoterapi sürecinde ailenin rolü',
          body: md(`
            Aile, çocuğun günlük yaşamdaki ihtiyaçlarının anlaşılmasında önemli bir bilgi kaynağıdır.

            Çocuğun evde hangi etkinlikleri tercih ettiği, hangi rutinlerde zorlandığı ve farklı ortamlara nasıl tepki verdiği değerlendirme açısından anlamlı olabilir.

            Aileler günlük yaşamda çocuklarına yaşlarına uygun sorumluluklar verebilir, etkinlikleri anlaşılır adımlara ayırabilir ve çocuklarının bağımsız denemelerine yeterli zaman tanıyabilir.

            Her çocuğa aynı ev etkinliğinin uygulanması uygun olmayabilir. Özellikle hareket, duyusal uyaranlar ve beslenmeyle ilgili uygulamaların çocuğun bireysel güvenlik ihtiyaçlarına uygun olması gerekir.
          `),
          tone: 'default',
        }),
        b('text', {
          eyebrow: '',
          title: 'Ne zaman ergoterapi değerlendirmesi düşünülür?',
          body: md(`
            Çocuğun günlük yaşam etkinliklerine katılımında süreklilik gösteren güçlükler bulunması, gelişimsel ve işlevsel değerlendirme ihtiyacını gündeme getirebilir.

            Aileler çocuğun hangi etkinliklerde zorlandığını, bu durumun ne sıklıkta yaşandığını ve günlük yaşamını nasıl etkilediğini gözlemleyebilir. Tek bir davranış üzerinden sonuç çıkarmak yerine farklı ortamlardaki genel katılımı değerlendirmek önemlidir.

            Çocuğun gelişimiyle ilgili endişeler varsa öncelikle çocuk doktoruyla görüşülmesi uygundur. Hekim, gerekli gördüğü durumlarda ilgili değerlendirmeleri ve sağlık mesleklerinin katkısını planlayabilir.

            Kazanılmış becerilerin kaybedilmesi veya ani gelişen işlevsel değişiklikler tıbbi değerlendirme gerektirir.
          `),
          tone: 'white',
        }),
        b('faq', {
          eyebrow: '',
          title: 'Ergoterapi hakkında sık sorulan sorular',
          items: [
            qa('Ergoterapi bir sağlık mesleği midir?', "Evet. Ergoterapi, Türkiye'de iş ve uğraşı terapistliği adıyla da tanımlanan bir sağlık mesleğidir. Ergoterapistler üniversitelerin ilgili lisans programlarından mezun olan sağlık meslek mensuplarıdır. Çalışma alanları, mesleki yetkileri ve serbest meslek icrasına ilişkin koşullar yürürlükteki sağlık mevzuatıyla düzenlenir."),
            qa('Ergoterapi sadece otizmli çocuklar için midir?', 'Hayır. Ergoterapi belirli bir tanıyla sınırlı değildir. Günlük yaşam etkinliklerine katılımı etkileyen fiziksel, gelişimsel, duyusal veya çevresel ihtiyaçlar ergoterapi kapsamında değerlendirilebilir. Otizm spektrumundaki çocukların yanı sıra farklı günlük yaşam ihtiyaçları bulunan bireyler için de mesleki yetki sınırlarında ergoterapi çalışmaları söz konusu olabilir.'),
            qa('Duyu bütünleme ve ergoterapi aynı şey midir?', 'Hayır. Ergoterapi geniş kapsamlı bir sağlık mesleğidir. Duyu bütünleme ise duyusal bilgilerin işlenmesi ve düzenlenmesiyle ilişkili bir kavram ve belirli ergoterapi yaklaşımlarından biridir. Ergoterapi; motor beceriler, öz bakım, oyun, okul etkinlikleri ve çevresel düzenlemeler gibi başka alanları da kapsar.'),
            qa('Ergoterapi sırasında çocuk oyun mu oynar?', 'Oyun, çocukluk döneminde anlamlı bir günlük etkinliktir ve ergoterapi çalışmalarında kullanılabilir. Oyun aracılığıyla çocuğun motor becerileri, etkinliklere katılımı ve günlük yaşamla ilişkili çeşitli ihtiyaçları ele alınabilir. Ancak ergoterapi yalnızca oyun oynamaktan ibaret değildir; değerlendirme ve belirlenen hedefler uygulamanın içeriğini şekillendirir.'),
            qa('Ergoterapinin sonucu ne zaman görülür?', 'Ergoterapi sürecindeki değişimler her birey için aynı zamanda veya aynı düzeyde gerçekleşmez. Çocuğun ihtiyaçları, sağlık durumu, çevresel koşulları ve uygulama hedefleri süreci etkileyebilir. Bu nedenle belirli bir sürede kesin sonuç öngörmek mümkün değildir. Süreç, günlük yaşamdaki işlevsel değişimler ve bireysel hedefler üzerinden değerlendirilir.'),
          ],
          tone: 'default',
        }),
        b('cta', {
          title: 'Ergoterapinin çalışma alanları',
          text: md(`
            Duyusal işlemleme, ince motor becerileri, okula hazırlık, öz bakım ve diğer ergoterapi çalışma alanlarına ilişkin açıklamalar hizmetler sayfasında bulunmaktadır.

            [Ergoterapi çalışma alanları](/hizmetler)
          `),
        }),
      ],
    }),

    /* ---------------- Hizmetler ---------------- */
    page({
      slug: 'hizmetler',
      title: 'Hizmetler',
      schemaType: 'CollectionPage',
      seo: {
        title: 'Çocuk Ergoterapisi Hizmetleri | Esenyurt Şeyma Gürses',
        description:
          "Esenyurt'ta çocuk ergoterapisi çalışma alanları: duyu bütünleme, ince motor becerileri, öz bakım, okula hazırlık, dikkat ve beslenme hakkında bilgiler.",
      },
      nav: { show: true, order: 3 },
      blocks: [
        b('pageHeader', {
          eyebrow: 'Çalışma Alanları',
          title: 'Çocuk ergoterapisi çalışma alanları',
          intro:
            'Ergoterapi, çocukların günlük yaşamındaki farklı etkinliklere katılımını ele alır. Duyusal işlemleme, motor beceriler, oyun, öğrenme, beslenme ve öz bakım gibi alanlar çocuğun bireysel ihtiyaçlarına göre değerlendirilebilir.',
          image: null,
        }),
        b('services', {
          eyebrow: '',
          title: 'Ergoterapi alanlarını keşfedin',
          intro: 'Her çalışma alanının kapsamı, günlük yaşamla ilişkisi ve değerlendirme süreci hakkında ayrıntılı bilgiler ilgili sayfalarda yer almaktadır.',
          exclude: '',
          tone: 'default',
        }),
        b('cta', {
          title: 'Ergoterapi hakkında genel bilgiler',
          text: md(`
            Ergoterapinin ne olduğu, hangi alanları kapsadığı ve çocukların günlük yaşamıyla ilişkisi hakkında hazırlanan kapsamlı rehberde mesleğe ilişkin genel bilgilere ulaşabilirsiniz.

            [Ergoterapi nedir?](/ergoterapi-nedir)
          `),
        }),
      ],
    }),
    ...SERVICES.map(servicePage),

    /* ---------------- SSS ---------------- */
    page({
      slug: 'sss',
      title: 'Sık Sorulan Sorular',
      schemaType: 'FAQPage',
      seo: {
        title: 'Çocuk Ergoterapisi Sık Sorulan Sorular | Şeyma Gürses',
        description:
          "Çocuk ergoterapisi hakkında sık sorulan sorular: ilk görüşme, seans süresi, hekim yönlendirmesi, aile katılımı ve Esenyurt'taki hizmet birimi bilgileri.",
      },
      nav: { show: true, label: 'SSS', order: 5 },
      showInfo: true,
      review: { reviewed: false },
      sources: [SRC.rgSerbest, SRC.rgTanitim],
      blocks: [
        b('pageHeader', {
          eyebrow: 'Merak Edilenler',
          title: 'Sık sorulan sorular',
          intro: 'Ergoterapi süreci, değerlendirme, seanslar ve çocukların günlük yaşam becerileri hakkında ailelerin merak edebileceği soruların yanıtları.',
          image: null,
        }),
        b('faq', {
          eyebrow: '',
          title: 'Ergoterapi süreci hakkında sorular',
          items: [
            qa('Ergoterapi nedir?', 'Ergoterapi, bireylerin kendileri için anlamlı olan günlük etkinliklere katılımını destekleyen bir sağlık mesleğidir. Çocuklarda oyun, okul etkinlikleri, öz bakım, beslenme ve motor beceriler gibi alanları kapsayabilir. Bireysel beceriler ve çevresel koşullar günlük yaşamla ilişkileri üzerinden birlikte ele alınır.'),
            qa('Çocuğumun ergoterapiye ihtiyacı olduğunu nasıl anlayabilirim?', 'Çocuğun günlük yaşamında hangi etkinliklerde zorlandığını, bu durumların sıklığını ve yaşamına etkisini gözlemlemek yararlı olabilir. Kalem kullanma, giyinme, oyun veya beslenme sırasında yaşanan güçlüklerin farklı nedenleri bulunabilir. Gelişimle ilgili endişeleriniz varsa çocuk doktorunuzla görüşerek uygun değerlendirme sürecini ele alabilirsiniz.'),
            qa('Ergoterapiye başlamak için belirli bir yaş sınırı var mı?', 'Ergoterapi mesleği farklı yaş gruplarındaki bireylerin günlük yaşam ihtiyaçlarını kapsar. Çocuklarda yapılacak değerlendirmenin içeriği yaşa, gelişim dönemine ve sağlık durumuna göre değişir. Her çocuk için geçerli tek bir başlangıç yaşı bulunmaz. Bireysel gereksinimler değerlendirme sürecinin temelini oluşturur.'),
            qa('Ergoterapi seansı ne kadar sürer?', 'Hizmet birimindeki olağan ergoterapi seans süresi 60 dakikadır. Seansın içeriği ve uygulama biçimi çocuğun bireysel ihtiyaçları, etkinliklere katılımı ve belirlenen hedeflere göre değişebilir. Tanısı bulunan çocuklarda ilgili hekimin düzenlediği tedavi planı veya reçetesi uygulama sürecinde esas alınır.'),
            qa('Haftada kaç ergoterapi seansı yapılır?', 'Hizmet birimindeki genel seans düzeni haftada bir görüşmedir. Ancak uygun görüşme sıklığı herkes için aynı olmayabilir. Çocuğun sağlık durumu, günlük yaşam ihtiyaçları, değerlendirme bulguları ve varsa hekim tarafından düzenlenen tedavi planı seans sıklığının belirlenmesinde dikkate alınır.'),
            qa('Ergoterapi süreci kaç ay devam eder?', 'Ergoterapi süreci için tüm çocuklara uygulanabilecek sabit bir ay veya seans sayısı bulunmaz. Süre; bireysel ihtiyaçlara, uygulama hedeflerine, çocuğun günlük yaşamdaki katılımına ve değerlendirme bulgularına göre değişebilir. Önceden kesin bir bitiş tarihi veya belirli bir sonuç vaat edilmesi uygun değildir.'),
            qa('İlk görüşmeye gelirken hangi belgeler hazırlanmalıdır?', 'Çocuğun varsa mevcut sağlık raporları, ilgili hekim tarafından düzenlenen reçete veya tedavi planı ve önceki değerlendirmelerine ilişkin belgeler yararlı olabilir. Ailenin çocuğun günlük yaşamıyla ilgili gözlemleri de değerlendirmeye katkı sağlar. Tanısı bulunan hastalarda ilgili hekimin tedavi planı veya reçetesi mevzuat gereğidir.'),
            qa('Ergoterapi için doktor yönlendirmesi gerekiyor mu?', 'Sağlık Meslek Hizmet Birimlerinde tanısı konulmuş hastalara yönelik sağlık hizmeti, ilgili hekimin düzenlediği reçete veya tedavi planı kapsamında sunulur. Sağlıklı bireylere yönelik mesleki çalışmalar da ergoterapistin yasal yetki sınırlarına tabidir. Tıbbi tanı gerektiren durumlarda hekim değerlendirmesi gereklidir.'),
            qa('Ergoterapist otizm veya DEHB tanısı koyabilir mi?', 'Hayır. Otizm spektrum bozukluğu ve dikkat eksikliği hiperaktivite bozukluğu gibi tıbbi tanılar yetkili hekimler tarafından konulur. Ergoterapist, çocuğun günlük yaşamındaki işlevsel ihtiyaçlarını ve etkinliklere katılımını kendi mesleki yetkileri kapsamında değerlendirir. Ergoterapi değerlendirmesi tıbbi tanı yerine geçmez.'),
            qa('Aileler ergoterapi sürecine katılabilir mi?', 'Ailenin çocuğun günlük rutinleri, alışkanlıkları ve zorlandığı etkinlikler hakkında bilgi vermesi ergoterapi değerlendirmesinde önemlidir. Aile katılımının biçimi çocuğun ihtiyaçlarına, uygulamanın içeriğine ve güvenlik koşullarına göre değişebilir. Aileye yönelik bilgilendirmeler günlük yaşamın daha iyi anlaşılmasına katkı sağlayabilir.'),
            qa('Evde ergoterapi etkinlikleri yapılabilir mi?', 'Günlük yaşamda yaşa uygun oyunlar, öz bakım etkinlikleri ve basit sorumluluklar çocuğun deneyimlerini çeşitlendirebilir. Ancak her çocuk için aynı etkinlikler uygun olmayabilir. Özellikle duyusal uyaran, hareket ve beslenme içeren özel uygulamaların bireysel ihtiyaçlar ve güvenlik koşulları doğrultusunda belirlenmesi gerekir.'),
            qa('Ergoterapi hizmetleri SGK tarafından karşılanıyor mu?', 'Sağlık hizmetlerinin Sosyal Güvenlik Kurumu tarafından karşılanma durumu; hizmetin niteliğine, sağlık kuruluşunun statüsüne, sigorta koşullarına ve yürürlükteki düzenlemelere bağlıdır. Her özel sağlık kuruluşu için aynı kapsam geçerli değildir. Güncel ve kişisel durumunuza uygun bilgi için ilgili sigorta kuruluşuna danışılması gerekir.'),
            qa('Ergoterapi seans ücretleri hakkında nasıl bilgi alınır?', 'Sağlık hizmetlerine ilişkin tanıtım ve bilgilendirme mevzuatı gereğince internet sitesinde ücret, indirim veya kampanya bilgisi yayımlanmamaktadır. Hizmet kapsamına ve idari işleyişe ilişkin güncel bilgiler, mevzuata uygun biçimde ilgili sağlık kuruluşunun iletişim kanalları üzerinden edinilebilir.'),
            qa('Online ergoterapi görüşmesi yapılabilir mi?', 'Uzaktan sağlık hizmetleri, ilgili mevzuatta belirtilen faaliyet iznine sahip sağlık kuruluşları tarafından ve uygun teknik altyapı üzerinden sunulabilir. Her ergoterapi uygulaması uzaktan gerçekleştirilmeye uygun olmayabilir. Uzaktan sağlık hizmetinin kapsamı, çocuğun bireysel ihtiyaçları ve kuruluşun yetkileri doğrultusunda değerlendirilmelidir.'),
            qa('Hizmet birimi hangi günlerde açık?', "Ergoterapist Şeyma Gürses Özel Sağlık Meslek Hizmet Birimi salı ile cumartesi arasında, 09.00–18.00 saatleri arasında hizmet vermektedir; pazartesi günleri kapalıdır. Hizmet birimi Esenyurt Mehmet Akif Ersoy Mahallesi'nde yer almaktadır."),
          ],
          tone: 'default',
        }),
        b('cta', {
          title: 'Adres ve iletişim',
          text: 'Sağlık Meslek Hizmet Biriminin açık adresi, ulaşım seçenekleri ve iletişim bilgileri ilgili sayfada yer almaktadır.',
        }),
      ],
    }),

    /* ---------------- İletişim ---------------- */
    page({
      slug: 'iletisim',
      title: 'İletişim',
      schemaType: 'ContactPage',
      seo: {
        title: 'Esenyurt Ergoterapist Şeyma Gürses | İletişim ve Adres',
        description:
          "Ergoterapist Şeyma Gürses'in Esenyurt Mehmet Akif Ersoy Mahallesi'ndeki hizmet biriminin adresi, çalışma günleri ve toplu taşıma ulaşım bilgileri.",
      },
      nav: { show: true, order: 9 },
      blocks: [
        b('pageHeader', {
          eyebrow: 'İletişim',
          title: 'İletişim ve ulaşım',
          intro: 'Ergoterapist Şeyma Gürses Özel Sağlık Meslek Hizmet Biriminin adresi, çalışma günleri ve ulaşım bilgileri.',
          image: null,
        }),
        b('contact', {
          eyebrow: '',
          title: 'Hizmet birimi',
          text: 'Sağlık Meslek Hizmet Birimi, İstanbul Esenyurt Mehmet Akif Ersoy Mahallesi, Bağdat Caddesi No: 22, 34515 adresinde bulunmaktadır. Beylikdüzü ve Avcılar çevresinden metrobüs, otobüs ve minibüs gibi toplu taşıma seçenekleriyle ulaşım sağlanabilir.',
          showForm: true,
          showMap: true,
        }),
      ],
    }),
    page({
      slug: 'kvkk',
      title: 'KVKK ve Gizlilik',
      seo: { title: 'KVKK Aydınlatma Metni ve Gizlilik Politikası', description: 'Kişisel verilerin korunması, çerezler ve gizlilik hakkında bilgilendirme.' },
      nav: { show: false, order: 99 },
      blocks: [
        b('pageHeader', { eyebrow: 'Yasal', title: 'KVKK aydınlatma metni ve gizlilik politikası', intro: '', image: null }),
        b('text', {
          eyebrow: '',
          title: '',
          body: '> Bu metin genel bir taslaktır; yayına almadan önce bir hukukçu tarafından gözden geçirilmelidir.\n\n### Veri sorumlusu\nŞeyma Gürses (Ergoterapist). İletişim bilgileri İletişim sayfasında yer almaktadır.\n\n### İşlenen veriler\nİletişim formu aracılığıyla paylaştığınız ad, telefon, e-posta ve mesaj içeriği yalnızca talebinize yanıt vermek amacıyla işlenir. Ayrıca aşağıda açıklanan onay kaydı tutulur. Formda sağlık verisi paylaşmamanızı rica ederiz.\n\n### Verilerin barındırılması ve yurt dışına aktarım\nSite ve iletişim formu aracılığıyla iletilen veriler, barındırma hizmeti sağlayıcımız Turhost’un **Avrupa’da bulunan veri merkezindeki** sunucularda saklanır. Bu nedenle formda paylaştığınız veriler, 6698 sayılı Kanun’un 9. maddesi kapsamında yurt dışına aktarılmış olur. Formu gönderirken bu aydınlatma metnini okuyup onaylamanız, verilerinizin bu bölümde açıklandığı şekilde yurt dışında saklanmasına **onay verdiğiniz** anlamına gelir. Aktarım yalnızca talebinize yanıt verilmesi amacıyla yapılır. Onay vermek istemezseniz formu kullanmadan bizimle telefonla iletişime geçebilirsiniz.\n\n### Onay kayıtları\nFormu gönderdiğinizde, onay verdiğinizi ispat edebilmek için onay tarihi, onay ifadesi, onayladığınız aydınlatma metninin o tarihteki tam hâli, adınız, telefon numaranız ve IP adresiniz kaydedilir. Bu kayıt, mesajınız silinse de yasal ispat süreleri boyunca saklanır.\n\nSiteye erişim, güvenlik ve hız amacıyla **Cloudflare** (ABD merkezli, küresel ağ) üzerinden sağlanır. Bu süreçte IP adresiniz ve teknik bağlantı bilgileriniz Cloudflare tarafından işlenebilir.\n\nSitenin verilerinin yedekleri, şifrelenmiş (AES-256) olarak GitHub (ABD merkezli) üzerinde erişime kapalı bir depoda saklanır ve en fazla 30 gün tutulur.\n\nİletişim sayfasındaki haritayı “Haritayı göster” düğmesine basarak açarsanız harita **Google** sunucularından yüklenir ve IP adresiniz Google’a iletilir. Düğmeye basmadığınız sürece Google’a herhangi bir bağlantı kurulmaz.\n\n### Çerezler\nSite, çalışması için zorunlu çerezler dışında, yalnızca onay vermeniz hâlinde ziyaret istatistikleri için analiz çerezleri (Google Analytics) kullanır; bu durumda ziyaret verileri yurt dışındaki Google sunucularında işlenir. Tercihinizi sayfanın altındaki “Çerez tercihleri” bağlantısından değiştirebilirsiniz.\n\n### Haklarınız\n6698 sayılı Kanun’un 11. maddesi kapsamındaki haklarınızı kullanmak için iletişim bilgileri üzerinden başvurabilirsiniz.',
          tone: 'white',
        }),
      ],
    }),
  ];
}

export function seedPosts(): Post[] {
  T0 = new Date().toISOString();
  const post = (p: Omit<Post, 'status' | 'createdAt' | 'updatedAt' | 'cover' | 'seo' | 'faq'> & Partial<Post>): Post => ({
    status: 'published',
    cover: null,
    seo: {},
    faq: [],
    createdAt: T0,
    updatedAt: T0,
    ...p,
  });
  return [
    post({
      id: 'duyu-butunleme-bozuklugu-belirtileri',
      slug: 'duyu-butunleme-bozuklugu-belirtileri',
      title: 'Duyu Bütünleme Güçlüğü Belirtileri: Aileler Neleri Fark Edebilir?',
      excerpt: 'Seslere aşırı tepki, sürekli hareket arayışı ya da kıyafetlerden rahatsız olma… Duyusal işlemleme güçlüklerinin günlük yaşamdaki işaretleri ve ne zaman destek alınabileceği.',
      publishedAt: T0,
      seo: { description: 'Duyu bütünleme güçlüğü belirtileri nelerdir? Çocuklarda duyusal hassasiyetin günlük yaşamdaki işaretleri ve ne zaman bir ergoterapiste başvurulabileceği.' },
      body: 'Her çocuk dünyayı duyuları aracılığıyla tanır. Bazı çocuklar ise dokunma, ses, hareket gibi duyusal bilgileri işlerken zorlanır; bu durum günlük rutinlerden oyuna kadar pek çok alanı etkileyebilir.\n\n## Duyusal işlemleme nedir?\n\nDuyusal işlemleme, beynin duyulardan gelen bilgiyi algılayıp düzenlemesi ve duruma uygun bir yanıt oluşturmasıdır. Bu süreçte güçlük yaşayan çocuklar uyaranlara beklenenden **fazla**, **az** ya da **arayış** şeklinde tepki verebilir.\n\n## Günlük yaşamda fark edilebilecek işaretler\n\n- Kıyafet etiketleri, çorap dikişleri veya saç kesimi sırasında yoğun rahatsızlık\n- Elektrikli süpürge, el kurutma makinesi gibi seslerde kulak kapatma\n- Sürekli zıplama, dönme, eşyalara çarpma\n- Salıncak, kaydırak gibi oyunlardan kaçınma ya da tam tersine hiç doymama\n- Belirli yiyecek dokularını kesinlikle reddetme\n- Kalabalık ortamlarda çabuk yorulma, ağlama ya da öfke\n\n## Ne zaman destek alınmalı?\n\nBu işaretler tek başına bir sorun olduğu anlamına gelmez. Ancak çocuğun oyununu, uykusunu, beslenmesini, okul uyumunu veya aile rutinlerini **sürekli olarak** zorlaştırıyorsa bir ergoterapist değerlendirmesi yol gösterici olabilir.\n\n## Ergoterapist nasıl yardımcı olur?\n\nErgoterapist; aile görüşmesi ve gözlemle duyusal farklılıkların çocuğun günlük yaşamını nasıl etkilediğini mesleki yetkisi kapsamında değerlendirir. Tanısı bulunan çocuklarda ilgili hekimin tedavi planı esas alınır. Ayrıntılı bilgi için [duyu bütünleme terapisi](/hizmetler/duyu-butunleme) sayfasına göz atabilirsiniz.',
      faq: [
        { q: 'Duyu bütünleme güçlüğü bir tanı mıdır?', a: 'Duyusal işlemleme güçlükleri tek başına ya da otizm, DEHB gibi durumlarla birlikte görülebilir. Tanı süreci hekim tarafından yürütülür; ergoterapist günlük yaşama etkisini değerlendirir ve destek sunar.' },
      ],
    }),
    post({
      id: 'evde-ince-motor-becerileri-etkinlikleri',
      slug: 'evde-ince-motor-becerileri-etkinlikleri',
      title: 'Evde İnce Motor Becerilerini Destekleyen 8 Basit Etkinlik',
      excerpt: 'Mandal, hamur, boncuk… Evdeki malzemelerle çocuğunuzun el kaslarını ve kalem kontrolünü destekleyebileceğiniz kolay ve eğlenceli etkinlikler.',
      publishedAt: T0,
      seo: { description: 'Evde ince motor becerilerini geliştiren etkinlikler: mandal, hamur, boncuk dizme ve daha fazlası. Ergoterapistten ailelere pratik öneriler.' },
      body: 'İnce motor beceriler, okulda kalem tutmaktan evde düğme iliklemeye kadar pek çok günlük aktivitenin temelidir. İyi haber şu: Bu becerileri desteklemek için özel malzemelere ihtiyacınız yok.\n\n## 1. Mandal oyunları\nKartona renkli mandallar takmak parmak ucu kavramasını ve el gücünü destekler.\n\n## 2. Oyun hamuru\nHamuru yuvarlamak, sıkmak, içine boncuk saklayıp bulmak el kaslarını çalıştırır.\n\n## 3. Boncuk dizme\nİpe boncuk dizmek iki elin birlikte kullanımını ve el-göz koordinasyonunu geliştirir.\n\n## 4. Makasla kesme\nÖnce düz çizgiler, sonra eğriler… Çocuk makaslarıyla kısa ve keyifli denemeler yapın.\n\n## 5. Cımbızla taşıma\nPonponları cımbız ya da maşayla bir kaptan diğerine taşımak hassas kavramayı destekler.\n\n## 6. Dikey yüzeyde çizim\nDuvara bant ile kâğıt yapıştırıp boyamak bilek pozisyonunu ve omuz stabilitesini destekler.\n\n## 7. Mutfakta yardım\nHamur yoğurmak, kurabiye kalıbı kullanmak, sebze yıkamak hem eğlenceli hem işlevseldir.\n\n## 8. Yapı oyuncakları\nKüçük blokları takıp çıkarmak parmak gücünü ve planlama becerisini geliştirir.\n\n## Ne zaman destek almalı?\nÇocuğunuz bu etkinliklerden sürekli kaçınıyor, çabuk yoruluyor ya da yaşıtlarına göre belirgin şekilde zorlanıyorsa [ince motor ve el yazısı desteği](/hizmetler/ince-motor-ve-el-yazisi) hakkında bilgi alabilirsiniz.',
    }),
    post({
      id: 'ergoterapi-ve-fizyoterapi-farki',
      slug: 'ergoterapi-ve-fizyoterapi-farki',
      title: 'Ergoterapi ile Fizyoterapi Arasındaki Fark Nedir?',
      excerpt: 'İki meslek de hareket ve bağımsızlıkla ilgilenir; peki çocuğunuz için hangisi gerekli? Ergoterapi ve fizyoterapinin odak noktalarını sade bir dille açıklıyoruz.',
      publishedAt: T0,
      seo: { description: 'Ergoterapi ve fizyoterapi farkı nedir? Hangi durumda ergoterapiste, hangi durumda fizyoterapiste başvurulur? Ailelere sade bir açıklama.' },
      body: 'Aileler en sık “Çocuğumun ergoterapiye mi, fizyoterapiye mi ihtiyacı var?” sorusunu sorar. İki disiplin de çocuğun gelişimini destekler, ancak odak noktaları farklıdır.\n\n## Fizyoterapi neye odaklanır?\nFizyoterapi; kas gücü, eklem hareketliliği, denge, yürüme ve kaba motor becerilere odaklanır.\n\n## Ergoterapi neye odaklanır?\nErgoterapi; bu becerilerin **günlük yaşamda işlevsel olarak kullanılmasına** odaklanır. Giyinme, yemek yeme, kalem kullanma, oyun kurma, okulda dikkat ve duyusal düzenleme ergoterapinin çalışma alanlarıdır.\n\n## Kısaca\n\n| | Fizyoterapi | Ergoterapi |\n|---|---|---|\n| Odak | Hareket ve fiziksel fonksiyon | Günlük yaşam aktivitelerine katılım |\n| Örnek hedef | Bağımsız yürüme | Bağımsız giyinme, okunaklı yazı |\n| Araçlar | Egzersiz, denge çalışmaları | Oyun, aktivite analizi, ortam uyarlama |\n\n## Hangisi gerekli?\nBu karar çocuğun ihtiyaçlarına göre verilir ve iki disiplin çoğu zaman birlikte çalışır. Ergoterapinin kapsamı hakkında daha fazla bilgi için [ergoterapi nedir](/ergoterapi-nedir) sayfasını okuyabilirsiniz.',
    }),
  ];
}
