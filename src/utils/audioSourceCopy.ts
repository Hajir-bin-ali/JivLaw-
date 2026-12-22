import type { AppLanguage } from '../i18n';
import type { AudioOwnerSummary, SoundTrack, VideoPost } from '../types/jivlaw';

export interface AudioSourceUiCopy {
  modalTitle: string;
  officialAccountBadge: string;
  officialSourceBadge: string;
  externalSourceBadge: string;
  noProfileBadge: string;
  noProfileNotice: string;
  externalSourceNotice: string;
  openSourceLinkBtn: string;
  backToVideoBtn: string;
  ownedSoundsTab: string;
  emptyOwnedSounds: string;
}

const DEFAULT_EN: AudioSourceUiCopy = {
  modalTitle: 'Audio Source Information',
  officialAccountBadge: 'Official Account',
  officialSourceBadge: 'Official Audio Source',
  externalSourceBadge: 'External Audio Source',
  noProfileBadge: 'No Creator Profile',
  noProfileNotice:
    'This audio comes from a source without a JivLaw user profile. Source metadata is displayed directly without creating a fake profile.',
  externalSourceNotice:
    'This audio originates from an official or external source outside regular JivLaw creator profiles.',
  openSourceLinkBtn: 'Open Official Source Page',
  backToVideoBtn: 'Back',
  ownedSoundsTab: 'Audio',
  emptyOwnedSounds: 'No published audio tracks yet.',
};

const COPY_BY_LANG: Partial<Record<AppLanguage, AudioSourceUiCopy>> = {
  id: {
    modalTitle: 'Informasi Sumber Audio',
    officialAccountBadge: 'Akun Resmi',
    officialSourceBadge: 'Sumber Resmi',
    externalSourceBadge: 'Sumber Eksternal',
    noProfileBadge: 'Tanpa Profil Pengguna',
    noProfileNotice:
      'Audio ini berasal dari sumber yang belum memiliki profil pengguna JivLaw. Informasi sumber ditampilkan langsung tanpa membuat profil palsu.',
    externalSourceNotice:
      'Audio ini berasal dari akun resmi atau sumber eksternal di luar profil kreator reguler JivLaw.',
    openSourceLinkBtn: 'Buka Halaman Sumber Resmi',
    backToVideoBtn: 'Kembali',
    ownedSoundsTab: 'Audio',
    emptyOwnedSounds: 'Belum ada audio yang dimiliki.',
  },
  ms: {
    modalTitle: 'Maklumat Sumber Audio',
    officialAccountBadge: 'Akaun Rasmi',
    officialSourceBadge: 'Sumber Rasmi',
    externalSourceBadge: 'Sumber Luaran',
    noProfileBadge: 'Tiada Profil Pengguna',
    noProfileNotice:
      'Audio ini berasal daripada sumber yang tidak mempunyai profil pengguna JivLaw. Maklumat sumber dipaparkan terus tanpa mencipta profil palsu.',
    externalSourceNotice:
      'Audio ini berasal daripada akaun rasmi atau sumber luaran di luar profil pencipta JivLaw.',
    openSourceLinkBtn: 'Buka Halaman Sumber Rasmi',
    backToVideoBtn: 'Kembali',
    ownedSoundsTab: 'Audio',
    emptyOwnedSounds: 'Belum ada audio yang dimiliki.',
  },
  ar: {
    modalTitle: 'معلومات مصدر الصوت',
    officialAccountBadge: 'حساب رسمي',
    officialSourceBadge: 'مصدر رسمي',
    externalSourceBadge: 'مصدر خارجي',
    noProfileBadge: 'بدون ملف تعريف',
    noProfileNotice:
      'يأتي هذا الصوت من مصدر لا يملك ملف مستخدم في JivLaw. يتم عرض معلومات المصدر مباشرة دون إنشاء ملف تعريف مزيف.',
    externalSourceNotice:
      'يأتي هذا الصوت من حساب رسمي أو مصدر خارجي.',
    openSourceLinkBtn: 'فتح صفحة المصدر الرسمي',
    backToVideoBtn: 'رجوع',
    ownedSoundsTab: 'الصوتيات',
    emptyOwnedSounds: 'لا توجد صوتيات منشورة بعد.',
  },
  es: {
    modalTitle: 'Información de la fuente de audio',
    officialAccountBadge: 'Cuenta oficial',
    officialSourceBadge: 'Fuente oficial',
    externalSourceBadge: 'Fuente externa',
    noProfileBadge: 'Sin perfil de usuario',
    noProfileNotice:
      'Este audio proviene de una fuente sin perfil de usuario en JivLaw. Se muestra la información de la fuente sin crear un perfil falso.',
    externalSourceNotice:
      'Este audio proviene de una cuenta oficial o fuente externa.',
    openSourceLinkBtn: 'Abrir página de fuente oficial',
    backToVideoBtn: 'Volver',
    ownedSoundsTab: 'Audio',
    emptyOwnedSounds: 'Aún no hay pistas de audio.',
  },
  fr: {
    modalTitle: 'Informations sur la source audio',
    officialAccountBadge: 'Compte officiel',
    officialSourceBadge: 'Source officielle',
    externalSourceBadge: 'Source externe',
    noProfileBadge: 'Sans profil utilisateur',
    noProfileNotice:
      'Cet audio provient d’une source sans profil utilisateur JivLaw. Les informations sont affichées directement sans créer de faux profil.',
    externalSourceNotice:
      'Cet audio provient d’un compte officiel ou d’une source externe.',
    openSourceLinkBtn: 'Ouvrir la page source officielle',
    backToVideoBtn: 'Retour',
    ownedSoundsTab: 'Audio',
    emptyOwnedSounds: 'Aucune piste audio pour le moment.',
  },
  it: {
    modalTitle: 'Informazioni sulla fonte audio',
    officialAccountBadge: 'Account ufficiale',
    officialSourceBadge: 'Fonte ufficiale',
    externalSourceBadge: 'Fonte esterna',
    noProfileBadge: 'Senza profilo utente',
    noProfileNotice:
      'Questo audio proviene da una fonte senza profilo utente JivLaw. I dettagli della fonte vengono mostrati direttamente senza creare un profilo fittizio.',
    externalSourceNotice:
      'Questo audio proviene da un account ufficiale o da una fonte esterna ai normali profili creator di JivLaw.',
    openSourceLinkBtn: 'Apri pagina della fonte ufficiale',
    backToVideoBtn: 'Indietro',
    ownedSoundsTab: 'Audio',
    emptyOwnedSounds: 'Nessuna traccia audio pubblicata per ora.',
  },
  de: {
    modalTitle: 'Informationen zur Audioquelle',
    officialAccountBadge: 'Offizielles Konto',
    officialSourceBadge: 'Offizielle Quelle',
    externalSourceBadge: 'Externe Quelle',
    noProfileBadge: 'Kein Benutzerprofil',
    noProfileNotice:
      'Dieses Audio stammt aus einer Quelle ohne JivLaw-Benutzerprofil. Die Quelleninformationen werden direkt angezeigt, ohne ein Fake-Profil anzulegen.',
    externalSourceNotice:
      'Dieses Audio stammt von einem offiziellen Konto oder einer externen Quelle außerhalb regulärer JivLaw-Creator-Profile.',
    openSourceLinkBtn: 'Offizielle Quellseite öffnen',
    backToVideoBtn: 'Zurück',
    ownedSoundsTab: 'Audio',
    emptyOwnedSounds: 'Noch keine veröffentlichten Audiotracks.',
  },
  nl: {
    modalTitle: 'Informatie over audiobron',
    officialAccountBadge: 'Officieel account',
    officialSourceBadge: 'Officiële bron',
    externalSourceBadge: 'Externe bron',
    noProfileBadge: 'Geen gebruikersprofiel',
    noProfileNotice:
      'Deze audio komt van een bron zonder JivLaw-gebruikersprofiel. Brongegevens worden rechtstreeks getoond zonder een nepprofiel aan te maken.',
    externalSourceNotice:
      'Deze audio is afkomstig van een officieel account of een externe bron buiten reguliere JivLaw-makersprofielen.',
    openSourceLinkBtn: 'Officiële bronpagina openen',
    backToVideoBtn: 'Terug',
    ownedSoundsTab: 'Audio',
    emptyOwnedSounds: 'Nog geen gepubliceerde audiotracks.',
  },
  pl: {
    modalTitle: 'Informacje o źródle dźwięku',
    officialAccountBadge: 'Oficjalne konto',
    officialSourceBadge: 'Oficjalne źródło',
    externalSourceBadge: 'Zewnętrzne źródło',
    noProfileBadge: 'Brak profilu użytkownika',
    noProfileNotice:
      'Ten dźwięk pochodzi ze źródła bez profilu użytkownika JivLaw. Informacje o źródle są wyświetlane bezpośrednio bez tworzenia fałszywego profilu.',
    externalSourceNotice:
      'Ten dźwięk pochodzi z oficjalnego konta lub zewnętrznego źródła poza zwykłymi profilami twórców JivLaw.',
    openSourceLinkBtn: 'Otwórz oficjalną stronę źródła',
    backToVideoBtn: 'Wstecz',
    ownedSoundsTab: 'Dźwięki',
    emptyOwnedSounds: 'Brak opublikowanych ścieżek dźwiękowych.',
  },
  pt: {
    modalTitle: 'Informações da fonte de áudio',
    officialAccountBadge: 'Conta oficial',
    officialSourceBadge: 'Fonte oficial',
    externalSourceBadge: 'Fonte externa',
    noProfileBadge: 'Sem perfil de utilizador',
    noProfileNotice:
      'Este áudio provém de uma fonte sem perfil de utilizador JivLaw. Os dados da fonte são exibidos diretamente sem criar perfil falso.',
    externalSourceNotice:
      'Este áudio provém de uma conta oficial ou fonte externa.',
    openSourceLinkBtn: 'Abrir página da fonte oficial',
    backToVideoBtn: 'Voltar',
    ownedSoundsTab: 'Áudio',
    emptyOwnedSounds: 'Ainda sem áudios publicados.',
  },
  'pt-BR': {
    modalTitle: 'Informações da fonte de áudio',
    officialAccountBadge: 'Conta oficial',
    officialSourceBadge: 'Fonte oficial',
    externalSourceBadge: 'Fonte externa',
    noProfileBadge: 'Sem perfil de usuário',
    noProfileNotice:
      'Este áudio vem de uma fonte sem perfil de usuário JivLaw. As informações são exibidas diretamente sem criar perfil falso.',
    externalSourceNotice:
      'Este áudio vem de uma conta oficial ou fonte externa.',
    openSourceLinkBtn: 'Abrir página da fonte oficial',
    backToVideoBtn: 'Voltar',
    ownedSoundsTab: 'Áudio',
    emptyOwnedSounds: 'Ainda não há áudios publicados.',
  },
  'pt-PT': {
    modalTitle: 'Informações da fonte de áudio',
    officialAccountBadge: 'Conta oficial',
    officialSourceBadge: 'Fonte oficial',
    externalSourceBadge: 'Fonte externa',
    noProfileBadge: 'Sem perfil de utilizador',
    noProfileNotice:
      'Este áudio provém de uma fonte sem perfil de utilizador JivLaw. Os dados são mostrados diretamente sem criar perfil falso.',
    externalSourceNotice:
      'Este áudio provém de uma conta oficial ou fonte externa.',
    openSourceLinkBtn: 'Abrir página da fonte oficial',
    backToVideoBtn: 'Voltar',
    ownedSoundsTab: 'Áudio',
    emptyOwnedSounds: 'Ainda sem áudios publicados.',
  },
  hi: {
    modalTitle: 'ऑडियो स्रोत जानकारी',
    officialAccountBadge: 'आधिकारिक खाता',
    officialSourceBadge: 'आधिकारिक स्रोत',
    externalSourceBadge: 'बाहरी स्रोत',
    noProfileBadge: 'कोई उपयोगकर्ता प्रोफ़ाइल नहीं',
    noProfileNotice:
      'यह ऑडियो ऐसे स्रोत से है जिसकी JivLaw उपयोगकर्ता प्रोफ़ाइल नहीं है। नकली प्रोफ़ाइल बनाए बिना स्रोत की जानकारी सीधे दिखाई जा रही है।',
    externalSourceNotice: 'यह ऑडियो आधिकारिक या बाहरी स्रोत से है।',
    openSourceLinkBtn: 'आधिकारिक स्रोत पृष्ठ खोलें',
    backToVideoBtn: 'वापस',
    ownedSoundsTab: 'ऑडियो',
    emptyOwnedSounds: 'अभी तक कोई ऑडियो नहीं है।',
  },
  bn: {
    modalTitle: 'অডিও উৎসের তথ্য',
    officialAccountBadge: 'অফিশিয়াল অ্যাকাউন্ট',
    officialSourceBadge: 'অফিশিয়াল উৎস',
    externalSourceBadge: 'বাহ্যিক উৎস',
    noProfileBadge: 'প্রোফাইল নেই',
    noProfileNotice:
      'এই অডিওটির কোনো JivLaw ব্যবহারকারীর প্রোফাইল নেই। ভুয়া প্রোফাইল তৈরি না করেই উৎসের তথ্য সরাসরি দেখানো হচ্ছে।',
    externalSourceNotice: 'এই অডিওটি অফিশিয়াল বা বাহ্যিক উৎস থেকে এসেছে।',
    openSourceLinkBtn: 'অফিশিয়াল উৎসের পৃষ্ঠা খুলুন',
    backToVideoBtn: 'ফিরে যান',
    ownedSoundsTab: 'অডিও',
    emptyOwnedSounds: 'এখনও কোনো অডিও নেই।',
  },
  th: {
    modalTitle: 'ข้อมูลแหล่งที่มาของเสียง',
    officialAccountBadge: 'บัญชีทางการ',
    officialSourceBadge: 'แหล่งที่มาทางการ',
    externalSourceBadge: 'แหล่งที่มาภายนอก',
    noProfileBadge: 'ไม่มีโปรไฟล์ผู้ใช้',
    noProfileNotice:
      'เสียงนี้มาจากแหล่งที่ไม่มีโปรไฟล์ผู้ใช้ JivLaw ระบบแสดงข้อมูลแหล่งที่มาโดยตรงโดยไม่สร้างโปรไฟล์ปลอม',
    externalSourceNotice: 'เสียงนี้มาจากบัญชีทางการหรือแหล่งที่มาภายนอก',
    openSourceLinkBtn: 'เปิดหน้าแหล่งที่มาทางการ',
    backToVideoBtn: 'ย้อนกลับ',
    ownedSoundsTab: 'เสียง',
    emptyOwnedSounds: 'ยังไม่มีรายการเสียง',
  },
  vi: {
    modalTitle: 'Thông tin nguồn âm thanh',
    officialAccountBadge: 'Tài khoản chính thức',
    officialSourceBadge: 'Nguồn chính thức',
    externalSourceBadge: 'Nguồn bên ngoài',
    noProfileBadge: 'Không có hồ sơ người dùng',
    noProfileNotice:
      'Âm thanh này đến từ nguồn chưa có hồ sơ người dùng JivLaw. Thông tin nguồn được hiển thị trực tiếp mà không tạo hồ sơ giả.',
    externalSourceNotice: 'Âm thanh này đến từ tài khoản chính thức hoặc nguồn bên ngoài.',
    openSourceLinkBtn: 'Mở trang nguồn chính thức',
    backToVideoBtn: 'Quay lại',
    ownedSoundsTab: 'Âm thanh',
    emptyOwnedSounds: 'Chưa có âm thanh nào.',
  },
  ja: {
    modalTitle: 'オーディオソース情報',
    officialAccountBadge: '公式アカウント',
    officialSourceBadge: '公式ソース',
    externalSourceBadge: '外部ソース',
    noProfileBadge: 'プロフィールなし',
    noProfileNotice:
      'このオーディオにはJivLawユーザープロフィールがありません。偽のプロフィールを作成せず、ソース情報を直接表示しています。',
    externalSourceNotice: 'このオーディオは公式アカウントまたは外部ソースに由来します。',
    openSourceLinkBtn: '公式ソースページを開く',
    backToVideoBtn: '戻る',
    ownedSoundsTab: 'オーディオ',
    emptyOwnedSounds: 'オーディオはまだありません。',
  },
  ko: {
    modalTitle: '오디오 출처 정보',
    officialAccountBadge: '공식 계정',
    officialSourceBadge: '공식 출처',
    externalSourceBadge: '외부 출처',
    noProfileBadge: '프로필 없음',
    noProfileNotice:
      '이 오디오에는 JivLaw 사용자 프로필이 없습니다. 가짜 프로필을 만들지 않고 출처 정보만 직접 표시합니다.',
    externalSourceNotice: '이 오디오는 공식 계정 또는 외부 출처에서 제공됩니다.',
    openSourceLinkBtn: '공식 출처 페이지 열기',
    backToVideoBtn: '뒤로',
    ownedSoundsTab: '오디오',
    emptyOwnedSounds: '등록된 오디오가 없습니다.',
  },
  'zh-CN': {
    modalTitle: '音频来源信息',
    officialAccountBadge: '官方账号',
    officialSourceBadge: '官方来源',
    externalSourceBadge: '外部来源',
    noProfileBadge: '无用户主页',
    noProfileNotice:
      '该音频来自暂无 JivLaw 用户主页的来源，系统直接展示来源信息而不会创建虚假主页。',
    externalSourceNotice: '该音频来自官方账号或外部来源。',
    openSourceLinkBtn: '打开官方来源页面',
    backToVideoBtn: '返回',
    ownedSoundsTab: '音频',
    emptyOwnedSounds: '暂无拥有的音频。',
  },
  ru: {
    modalTitle: 'Информация об источнике аудио',
    officialAccountBadge: 'Официальный аккаунт',
    officialSourceBadge: 'Официальный источник',
    externalSourceBadge: 'Внешний источник',
    noProfileBadge: 'Нет профиля',
    noProfileNotice:
      'У источника этого аудио нет профиля пользователя JivLaw. Информация об источнике показана напрямую без создания фиктивного профиля.',
    externalSourceNotice: 'Это аудио получено из официального или внешнего источника.',
    openSourceLinkBtn: 'Открыть официальную страницу',
    backToVideoBtn: 'Назад',
    ownedSoundsTab: 'Аудио',
    emptyOwnedSounds: 'Пока нет аудиозаписей.',
  },
  tr: {
    modalTitle: 'Ses Kaynağı Bilgisi',
    officialAccountBadge: 'Resmi Hesap',
    officialSourceBadge: 'Resmi Kaynak',
    externalSourceBadge: 'Harici Kaynak',
    noProfileBadge: 'Kullanıcı Profili Yok',
    noProfileNotice:
      'Bu sesin JivLaw kullanıcı profili bulunmamaktadır. Sahte profil oluşturulmadan kaynak bilgisi doğrudan gösterilir.',
    externalSourceNotice: 'Bu ses resmi bir hesaptan veya harici bir kaynaktan gelmektedir.',
    openSourceLinkBtn: 'Resmi Kaynak Sayfasını Aç',
    backToVideoBtn: 'Geri',
    ownedSoundsTab: 'Sesler',
    emptyOwnedSounds: 'Henüz ses bulunmuyor.',
  },
  fil: {
    modalTitle: 'Impormasyon ng Pinagmulan ng Audio',
    officialAccountBadge: 'Opisyal na Account',
    officialSourceBadge: 'Opisyal na Pinagmulan ng Audio',
    externalSourceBadge: 'Panlabas na Pinagmulan ng Audio',
    noProfileBadge: 'Walang Profile ng User',
    noProfileNotice:
      'Ang audio na ito ay mula sa pinagmulang walang profile ng user sa JivLaw. Direktang ipinapakita ang impormasyon nang hindi gumagawa ng pekeng profile.',
    externalSourceNotice:
      'Nagmula ang audio na ito sa opisyal na account o panlabas na pinagmulan sa labas ng regular na profile ng tagalikha sa JivLaw.',
    openSourceLinkBtn: 'Buksan ang Opisyal na Pahina ng Pinagmulan',
    backToVideoBtn: 'Bumalik',
    ownedSoundsTab: 'Audio',
    emptyOwnedSounds: 'Wala pang nailathalang audio.',
  },
  my: {
    modalTitle: 'အသံရင်းမြစ် အချက်အလက်',
    officialAccountBadge: 'တရားဝင် အကောင့်',
    officialSourceBadge: 'တရားဝင် အသံရင်းမြစ်',
    externalSourceBadge: 'ပြင်ပ အသံရင်းမြစ်',
    noProfileBadge: 'အသုံးပြုသူ ပရိုဖိုင် မရှိပါ',
    noProfileNotice:
      'ဤအသံသည် JivLaw အသုံးပြုသူ ပရိုဖိုင်မရှိသော ရင်းမြစ်မှ လာပါသည်။ အတုပရိုဖိုင် မဖန်တီးဘဲ ရင်းမြစ်အချက်အလက်ကို တိုက်ရိုက်ပြသထားပါသည်။',
    externalSourceNotice:
      'ဤအသံသည် တရားဝင်အကောင့် သို့မဟုတ် ပုံမှန် JivLaw ဖန်တီးသူပရိုဖိုင်များ ပြင်ပရှိ ရင်းမြစ်မှ လာပါသည်။',
    openSourceLinkBtn: 'တရားဝင် ရင်းမြစ်စာမျက်နှာ ဖွင့်ရန်',
    backToVideoBtn: 'နောက်သို့',
    ownedSoundsTab: 'အသံများ',
    emptyOwnedSounds: 'ထုတ်ဝေထားသော အသံဖိုင် မရှိသေးပါ။',
  },
  km: {
    modalTitle: 'ព័ត៌មានប្រភពសំឡេង',
    officialAccountBadge: 'គណនីផ្លូវការ',
    officialSourceBadge: 'ប្រភពសំឡេងផ្លូវការ',
    externalSourceBadge: 'ប្រភពសំឡេងខាងក្រៅ',
    noProfileBadge: 'គ្មានប្រវត្តិរូបអ្នកប្រើ',
    noProfileNotice:
      'សំឡេងនេះមកពីប្រភពដែលមិនមានប្រវត្តិរូបអ្នកប្រើ JivLaw។ ព័ត៌មានប្រភពត្រូវបានបង្ហាញដោយផ្ទាល់ ដោយមិនបង្កើតប្រវត្តិរូបក្លែងក្លាយឡើយ។',
    externalSourceNotice:
      'សំឡេងនេះមានប្រភពពីគណនីផ្លូវការ ឬប្រភពខាងក្រៅ ក្រៅពីប្រវត្តិរូបអ្នកបង្កើតមាតិកាធម្មតារបស់ JivLaw។',
    openSourceLinkBtn: 'បើកទំព័រប្រភពផ្លូវការ',
    backToVideoBtn: 'ត្រឡប់ក្រោយ',
    ownedSoundsTab: 'សំឡេង',
    emptyOwnedSounds: 'មិនទាន់មានសំឡេងដែលបានផ្សព្វផ្សាយនៅឡើយទេ។',
  },
  lo: {
    modalTitle: 'ຂໍ້ມູນແຫຼ່ງທີ່ມາຂອງສຽງ',
    officialAccountBadge: 'ບັນຊີທາງການ',
    officialSourceBadge: 'ແຫຼ່ງສຽງທາງການ',
    externalSourceBadge: 'ແຫຼ່ງສຽງພາຍນອກ',
    noProfileBadge: 'ບໍ່ມີໂປຣໄຟລ໌ຜູ້ໃຊ້',
    noProfileNotice:
      'ສຽງນີ້ມາຈາກແຫຼ່ງທີ່ຍັງບໍ່ມີໂປຣໄຟລ໌ຜູ້ໃຊ້ JivLaw. ລະບົບສະແດງຂໍ້ມູນແຫຼ່ງທີ່ມາໂດຍກົງ ໂດຍບໍ່ສ້າງໂປຣໄຟລ໌ປອມ.',
    externalSourceNotice:
      'ສຽງນີ້ມາຈາກບັນຊີທາງການ ຫຼື ແຫຼ່ງພາຍນອກ ນອກເໜືອຈາກໂປຣໄຟລ໌ຜູ້ສ້າງປົກກະຕິຂອງ JivLaw.',
    openSourceLinkBtn: 'ເປີດໜ້າແຫຼ່ງທີ່ມາທາງການ',
    backToVideoBtn: 'ກັບຄືນ',
    ownedSoundsTab: 'ສຽງ',
    emptyOwnedSounds: 'ຍັງບໍ່ມີລາຍການສຽງທີ່ເຜີຍແຜ່ເທື່ອ.',
  },
  ne: {
    modalTitle: 'अडियो स्रोत जानकारी',
    officialAccountBadge: 'आधिकारिक खाता',
    officialSourceBadge: 'आधिकारिक अडियो स्रोत',
    externalSourceBadge: 'बाह्य अडियो स्रोत',
    noProfileBadge: 'प्रयोगकर्ता प्रोफाइल छैन',
    noProfileNotice:
      'यो अडियो JivLaw प्रयोगकर्ता प्रोफाइल नभएको स्रोतबाट आएको हो। नक्कली प्रोफाइल नबनाई स्रोत विवरण सिधै देखाइएको छ।',
    externalSourceNotice:
      'यो अडियो नियमित JivLaw सिर्जनाकर्ता प्रोफाइलभन्दा बाहिरको आधिकारिक खाता वा बाह्य स्रोतबाट आएको हो।',
    openSourceLinkBtn: 'आधिकारिक स्रोत पृष्ठ खोल्नुहोस्',
    backToVideoBtn: 'पछाडि',
    ownedSoundsTab: 'अडियो',
    emptyOwnedSounds: 'अहिलेसम्म कुनै अडियो प्रकाशित भएको छैन।',
  },
};

export function getAudioSourceUiCopy(language: AppLanguage): AudioSourceUiCopy {
  return COPY_BY_LANG[language] || DEFAULT_EN;
}

export function getSafeExternalUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function resolveAudioOwnerFromPost(post: VideoPost): AudioOwnerSummary {
  const isOriginal =
    !post.soundId && (!post.soundOwnerId || post.soundOwnerId === post.authorId);

  if (post.soundOwner) {
    const fallbackOriginalAvatar =
      isOriginal && post.author?.avatarUrl ? post.author.avatarUrl : '';
    const rawAvatar = (post.soundOwner.avatarUrl || '').trim();
    const resolvedAvatar =
      rawAvatar && (rawAvatar !== '/icon.svg' || !fallbackOriginalAvatar)
        ? rawAvatar
        : fallbackOriginalAvatar || (post.soundOwner.hasProfile !== false ? '/icon.svg' : '');
    return {
      ...post.soundOwner,
      avatarUrl: resolvedAvatar,
    };
  }

  if (isOriginal && post.author?.id && post.author.username && post.author.username !== 'creator') {
    return {
      id: post.author.id,
      ownerId: post.author.id,
      userId: post.author.id,
      username: post.author.username,
      displayName: post.author.displayName,
      avatarUrl: post.author.avatarUrl || '/icon.svg',
      isFollowing: post.author.isFollowing,
      hasProfile: true,
      sourceType: post.author.username === 'jivlaw.atelier' ? 'official' : 'user',
    };
  }
  return {
    id: post.soundOwnerId || post.soundId || post.id,
    ownerId: post.soundOwnerId,
    username: undefined,
    displayName: post.soundTitle || 'Sumber Audio',
    avatarUrl: '/icon.svg',
    hasProfile: false,
    sourceType: 'external',
  };
}

export function resolveAudioOwnerFromSound(sound: SoundTrack): AudioOwnerSummary {
  if (sound.owner) {
    return {
      ...sound.owner,
      avatarUrl:
        (sound.owner.avatarUrl || '').trim() ||
        (sound.owner.hasProfile !== false ? '/icon.svg' : sound.coverUrl || '/icon.svg'),
    };
  }
  return {
    id: sound.ownerId || sound.userId || sound.id,
    ownerId: sound.ownerId,
    userId: sound.userId,
    username: undefined,
    displayName: sound.artist || sound.sourceLabel || sound.title,
    avatarUrl: sound.coverUrl || '/icon.svg',
    hasProfile: false,
    sourceType: sound.sourceType || (sound.sourceUrl ? 'external' : 'external'),
    sourceLabel: sound.sourceLabel,
    sourceUrl: sound.sourceUrl,
  };
}

export function audioOwnerHasRealProfile(owner?: AudioOwnerSummary | null): boolean {
  if (!owner) return false;
  if (owner.hasProfile === false) return false;
  if (owner.username === 'creator') return false;
  return Boolean(owner.ownerId || owner.userId || owner.username || owner.id);
}

export function getAudioOwnerProfileTarget(owner?: AudioOwnerSummary | null): string | null {
  if (!audioOwnerHasRealProfile(owner) || !owner) return null;
  const target = (owner.ownerId || owner.userId || owner.username || owner.id || '').trim();
  return target || null;
}
