import {
  isExtraLanguage,
  translateExtraCategory,
  translateExtraError,
  translateExtraFilterLabel,
  translateExtraGiftBracket,
  translateExtraGiftCategory,
  translateExtraGiftName,
  translateExtraNotification,
  translateExtraShopCategory,
  translateExtraShopProduct,
  translateExtraTransactionDescription,
} from './translatorsExtra';
import type { AppLanguage } from './types';

const VIDEO_CATEGORY_EN: Record<string, string> = {
  Semua: 'All',
  Hiburan: 'Entertainment',
  Musik: 'Music',
  'Tari & Visual': 'Dance & Visuals',
  'Arsitektur & Travel': 'Architecture & Travel',
  Edukasi: 'Education',
  'LIVE Populer': 'Popular LIVE',
  'Aurora Talk': 'Aurora Talk',
  Gaming: 'Gaming',
  Kreatif: 'Creative',
};

const VIDEO_CATEGORY_AR: Record<string, string> = {
  Semua: 'الكل',
  Untukmu: 'لك',
  Hiburan: 'ترفيه',
  Musik: 'موسيقى',
  Tari: 'رقص',
  'Tari & Visual': 'رقص وفنون بصرية',
  Kota: 'مدن',
  Kuliner: 'مأكولات',
  Teknologi: 'تقنية',
  Komedi: 'كوميديا',
  'Arsitektur & Travel': 'عمارة وسفر',
  Edukasi: 'تعليم',
  'LIVE Populer': 'بث مباشر رائج',
  'Aurora Talk': 'حوارات الشفق',
  Gaming: 'ألعاب',
  Kreatif: 'إبداع',
};

const VIDEO_CATEGORY_ZH: Record<string, string> = {
  Semua: '全部',
  Untukmu: '为你推荐',
  Hiburan: '娱乐',
  Musik: '音乐',
  Tari: '舞蹈',
  'Tari & Visual': '舞蹈与视觉',
  Kota: '城市',
  Kuliner: '美食',
  Teknologi: '科技',
  Komedi: '搞笑',
  'Arsitektur & Travel': '建筑与旅行',
  Edukasi: '知识科普',
  'LIVE Populer': '热门直播',
  'Aurora Talk': '极光访谈',
  Gaming: '游戏',
  Kreatif: '创意',
};

const VIDEO_CATEGORY_HI: Record<string, string> = {
  Semua: 'सभी',
  Untukmu: 'आपके लिए',
  Hiburan: 'मनोरंजन',
  Musik: 'संगीत',
  Tari: 'नृत्य',
  'Tari & Visual': 'नृत्य और दृश्य कला',
  Kota: 'शहर',
  Kuliner: 'खान-पान',
  Teknologi: 'तकनीक',
  Komedi: 'कॉमेडी',
  'Arsitektur & Travel': 'वास्तुकला और यात्रा',
  Edukasi: 'शिक्षा',
  'LIVE Populer': 'लोकप्रिय LIVE',
  'Aurora Talk': 'Aurora संवाद',
  Gaming: 'गेमिंग',
  Kreatif: 'रचनात्मक',
};

const VIDEO_CATEGORY_ES: Record<string, string> = {
  Semua: 'Todo',
  Untukmu: 'Para ti',
  Hiburan: 'Entretenimiento',
  Musik: 'Música',
  Tari: 'Baile',
  'Tari & Visual': 'Baile y visuales',
  Kota: 'Ciudad',
  Kuliner: 'Gastronomía',
  Teknologi: 'Tecnología',
  Komedi: 'Comedia',
  'Arsitektur & Travel': 'Arquitectura y viajes',
  Edukasi: 'Educación',
  'LIVE Populer': 'LIVE popular',
  'Aurora Talk': 'Charlas Aurora',
  Gaming: 'Videojuegos',
  Kreatif: 'Creativo',
};

const VIDEO_CATEGORY_FR: Record<string, string> = {
  Semua: 'Tout',
  Untukmu: 'Pour vous',
  Hiburan: 'Divertissement',
  Musik: 'Musique',
  Tari: 'Danse',
  'Tari & Visual': 'Danse et visuels',
  Kota: 'Ville',
  Kuliner: 'Gastronomie',
  Teknologi: 'Technologie',
  Komedi: 'Comédie',
  'Arsitektur & Travel': 'Architecture et voyages',
  Edukasi: 'Éducation',
  'LIVE Populer': 'LIVE populaire',
  'Aurora Talk': 'Débats Aurora',
  Gaming: 'Jeux vidéo',
  Kreatif: 'Créatif',
};

const VIDEO_CATEGORY_IT: Record<string, string> = {
  Semua: 'Tutti',
  Untukmu: 'Per te',
  Hiburan: 'Intrattenimento',
  Musik: 'Musica',
  Tari: 'Danza',
  'Tari & Visual': 'Danza e Visual',
  Kota: 'Città',
  Kuliner: 'Cucina',
  Teknologi: 'Tecnologia',
  Komedi: 'Commedia',
  'Arsitektur & Travel': 'Architettura e Viaggi',
  Edukasi: 'Formazione',
  'LIVE Populer': 'LIVE Popolari',
  'Aurora Talk': 'Aurora Talk',
  Gaming: 'Gaming',
  Kreatif: 'Creativo',
};

const VIDEO_CATEGORY_DE: Record<string, string> = {
  Semua: 'Alle',
  Untukmu: 'Für dich',
  Hiburan: 'Unterhaltung',
  Musik: 'Musik',
  Tari: 'Tanz',
  'Tari & Visual': 'Tanz & Visuals',
  Kota: 'Stadt',
  Kuliner: 'Essen',
  Teknologi: 'Technik',
  Komedi: 'Komödie',
  'Arsitektur & Travel': 'Architektur & Reisen',
  Edukasi: 'Bildung',
  'LIVE Populer': 'Beliebte LIVEs',
  'Aurora Talk': 'Aurora Talk',
  Gaming: 'Gaming',
  Kreatif: 'Kreativ',
};

const VIDEO_CATEGORY_NL: Record<string, string> = {
  Semua: 'Alles',
  Untukmu: 'Voor jou',
  Hiburan: 'Amusement',
  Musik: 'Muziek',
  Tari: 'Dans',
  'Tari & Visual': 'Dans & Visuals',
  Kota: 'Stad',
  Kuliner: 'Eten',
  Teknologi: 'Technologie',
  Komedi: 'Komedie',
  'Arsitektur & Travel': 'Architectuur & Reizen',
  Edukasi: 'Educatie',
  'LIVE Populer': 'Populaire LIVEs',
  'Aurora Talk': 'Aurora Talk',
  Gaming: 'Gaming',
  Kreatif: 'Creatief',
};

const VIDEO_CATEGORY_PL: Record<string, string> = {
  Semua: 'Wszystkie',
  Untukmu: 'Dla Ciebie',
  Hiburan: 'Rozrywka',
  Musik: 'Muzyka',
  Tari: 'Taniec',
  'Tari & Visual': 'Taniec i wizualizacje',
  Kota: 'Miasto',
  Kuliner: 'Jedzenie',
  Teknologi: 'Technologia',
  Komedi: 'Komedia',
  'Arsitektur & Travel': 'Architektura i podróże',
  Edukasi: 'Edukacja',
  'LIVE Populer': 'Popularne LIVE',
  'Aurora Talk': 'Aurora Talk',
  Gaming: 'Gaming',
  Kreatif: 'Kreatywne',
};

const VIDEO_CATEGORY_FIL: Record<string, string> = {
  Semua: 'Lahat',
  Untukmu: 'Para sa Iyo',
  Hiburan: 'Libangan',
  Musik: 'Musika',
  Tari: 'Sayaw',
  'Tari & Visual': 'Sayaw at Biswal',
  Kota: 'Lungsod',
  Kuliner: 'Pagkain',
  Teknologi: 'Teknolohiya',
  Komedi: 'Komedya',
  'Arsitektur & Travel': 'Arkitektura at Paglalakbay',
  Edukasi: 'Edukasyon',
  'LIVE Populer': 'Sikat na LIVE',
  'Aurora Talk': 'Aurora Talk',
  Gaming: 'Paglalaro',
  Kreatif: 'Malikhain',
};

const VIDEO_CATEGORY_MY: Record<string, string> = {
  Semua: 'အားလုံး',
  Untukmu: 'သင့်အတွက်',
  Hiburan: 'ဖျော်ဖြေရေး',
  Musik: 'ဂီတ',
  Tari: 'အက',
  'Tari & Visual': 'အကနှင့် ရုပ်ထွက်',
  Kota: 'မြို့',
  Kuliner: 'အစားအသောက်',
  Teknologi: 'နည်းပညာ',
  Komedi: 'ဟာသ',
  'Arsitektur & Travel': 'ဗိသုကာနှင့် ခရီးသွား',
  Edukasi: 'ပညာရေး',
  'LIVE Populer': 'လူကြိုက်များ LIVE',
  'Aurora Talk': 'Aurora စကားဝိုင်း',
  Gaming: 'ဂိမ်း',
  Kreatif: 'ဖန်တီးမှု',
};

const VIDEO_CATEGORY_KM: Record<string, string> = {
  Semua: 'ទាំងអស់',
  Untukmu: 'សម្រាប់អ្នក',
  Hiburan: 'ការកម្សាន្ត',
  Musik: 'តន្ត្រី',
  Tari: 'រាំ',
  'Tari & Visual': 'រាំ និងរូបភាព',
  Kota: 'ទីក្រុង',
  Kuliner: 'ម្ហូបអាហារ',
  Teknologi: 'បច្ចេកវិទ្យា',
  Komedi: 'កំប្លែង',
  'Arsitektur & Travel': 'ស្ថាបត្យកម្ម និងទេសចរណ៍',
  Edukasi: 'ការអប់រំ',
  'LIVE Populer': 'LIVE ពេញនិយម',
  'Aurora Talk': 'កិច្ចសន្ទនា Aurora',
  Gaming: 'ហ្គេម',
  Kreatif: 'ភាពច្នៃប្រឌិត',
};

const VIDEO_CATEGORY_LO: Record<string, string> = {
  Semua: 'ທັງໝົດ',
  Untukmu: 'ສຳລັບທ່ານ',
  Hiburan: 'ບັນເທີງ',
  Musik: 'ດົນຕີ',
  Tari: 'ເຕັ້ນ',
  'Tari & Visual': 'ເຕັ້ນ ແລະ ພາບ',
  Kota: 'ເມືອງ',
  Kuliner: 'ອາຫານ',
  Teknologi: 'ເຕັກໂນໂລຊີ',
  Komedi: 'ຕະຫຼົກ',
  'Arsitektur & Travel': 'ສະຖາປັດຕະຍະກຳ ແລະ ທ່ອງທ່ຽວ',
  Edukasi: 'ການສຶກສາ',
  'LIVE Populer': 'LIVE ຍອດນິຍົມ',
  'Aurora Talk': 'ສົນທະນາ Aurora',
  Gaming: 'ເກມ',
  Kreatif: 'ສ້າງສັນ',
};

const VIDEO_CATEGORY_NE: Record<string, string> = {
  Semua: 'सबै',
  Untukmu: 'तपाईंको लागि',
  Hiburan: 'मनोरञ्जन',
  Musik: 'संगीत',
  Tari: 'नृत्य',
  'Tari & Visual': 'नृत्य र दृश्य',
  Kota: 'सहर',
  Kuliner: 'खानपान',
  Teknologi: 'प्रविधि',
  Komedi: 'हास्य',
  'Arsitektur & Travel': 'वास्तुकला र यात्रा',
  Edukasi: 'शिक्षा',
  'LIVE Populer': 'लोकप्रिय LIVE',
  'Aurora Talk': 'Aurora संवाद',
  Gaming: 'गेमिङ',
  Kreatif: 'सिर्जनात्मक',
};

const VIDEO_CATEGORY_SW: Record<string, string> = {
  Semua: 'Zote',
  Untukmu: 'Kwa Ajili Yako',
  Hiburan: 'Burudani',
  Musik: 'Muziki',
  Tari: 'Densi',
  'Tari & Visual': 'Densi na Picha',
  Kota: 'Mji',
  Kuliner: 'Mapishi',
  Teknologi: 'Teknolojia',
  Komedi: 'Vichekesho',
  'Arsitektur & Travel': 'Usanifu na Safari',
  Edukasi: 'Elimu',
  'LIVE Populer': 'LIVE Maarufu',
  'Aurora Talk': 'Mazungumzo ya Aurora',
  Gaming: 'Michezo',
  Kreatif: 'Ubunifu',
};

const VIDEO_CATEGORY_PT: Record<string, string> = {
  Semua: 'Tudo',
  Untukmu: 'Para si',
  Hiburan: 'Entretenimento',
  Musik: 'Música',
  Tari: 'Dança',
  'Tari & Visual': 'Dança e visuais',
  Kota: 'Cidade',
  Kuliner: 'Gastronomia',
  Teknologi: 'Tecnologia',
  Komedi: 'Comédia',
  'Arsitektur & Travel': 'Arquitetura e viagens',
  Edukasi: 'Educação',
  'LIVE Populer': 'LIVE popular',
  'Aurora Talk': 'Conversas Aurora',
  Gaming: 'Jogos',
  Kreatif: 'Criativo',
};

const VIDEO_CATEGORY_TH: Record<string, string> = {
  Semua: 'ทั้งหมด',
  Untukmu: 'สำหรับคุณ',
  Hiburan: 'บันเทิง',
  Musik: 'ดนตรี',
  Tari: 'เต้น',
  'Tari & Visual': 'เต้นและวิชวล',
  Kota: 'เมือง',
  Kuliner: 'อาหาร',
  Teknologi: 'เทคโนโลยี',
  Komedi: 'ตลก',
  'Arsitektur & Travel': 'สถาปัตยกรรมและการท่องเที่ยว',
  Edukasi: 'การศึกษา',
  'LIVE Populer': 'LIVE ยอดนิยม',
  'Aurora Talk': 'Aurora พูดคุย',
  Gaming: 'เกม',
  Kreatif: 'สร้างสรรค์',
};

const VIDEO_CATEGORY_RU: Record<string, string> = {
  Semua: 'Все',
  Untukmu: 'Для вас',
  Hiburan: 'Развлечения',
  Musik: 'Музыка',
  Tari: 'Танцы',
  'Tari & Visual': 'Танцы и визуал',
  Kota: 'Города',
  Kuliner: 'Еда и кулинария',
  Teknologi: 'Технологии',
  Komedi: 'Юмор',
  'Arsitektur & Travel': 'Архитектура и путешествия',
  Edukasi: 'Образование',
  'LIVE Populer': 'Популярные LIVE',
  'Aurora Talk': 'Aurora Подкасты',
  Gaming: 'Игры',
  Kreatif: 'Творчество',
};

const VIDEO_CATEGORY_KO: Record<string, string> = {
  Semua: '전체',
  Untukmu: '추천',
  Hiburan: '엔터테인먼트',
  Musik: '음악',
  Tari: '댄스',
  'Tari & Visual': '댄스 및 비주얼',
  Kota: '도시',
  Kuliner: '푸드 및 요리',
  Teknologi: '테크',
  Komedi: '코미디',
  'Arsitektur & Travel': '건축 및 여행',
  Edukasi: '교육',
  'LIVE Populer': '인기 LIVE',
  'Aurora Talk': 'Aurora 토크',
  Gaming: '게임',
  Kreatif: '크리에이티브',
};

const VIDEO_CATEGORY_TR: Record<string, string> = {
  Semua: 'Tümü',
  Untukmu: 'Sana Özel',
  Hiburan: 'Eğlence',
  Musik: 'Müzik',
  Tari: 'Dans',
  'Tari & Visual': 'Dans ve Görsel',
  Kota: 'Şehir',
  Kuliner: 'Mutfak ve Yemek',
  Teknologi: 'Teknoloji',
  Komedi: 'Komedi',
  'Arsitektur & Travel': 'Mimari ve Seyahat',
  Edukasi: 'Eğitim',
  'LIVE Populer': 'Popüler LIVE',
  'Aurora Talk': 'Aurora Sohbet',
  Gaming: 'Oyun',
  Kreatif: 'Yaratıcı',
};

const VIDEO_CATEGORY_JA: Record<string, string> = {
  Semua: 'すべて',
  Untukmu: 'おすすめ',
  Hiburan: 'エンタメ',
  Musik: '音楽',
  Tari: 'ダンス',
  'Tari & Visual': 'ダンス＆ビジュアル',
  Kota: '街並み',
  Kuliner: 'グルメ＆料理',
  Teknologi: 'テクノロジー',
  Komedi: 'お笑い',
  'Arsitektur & Travel': '建築＆旅行',
  Edukasi: '学び・教育',
  'LIVE Populer': '人気の LIVE',
  'Aurora Talk': 'Aurora トーク',
  Gaming: 'ゲーム',
  Kreatif: 'クリエイティブ',
};

const VIDEO_CATEGORY_VI: Record<string, string> = {
  Semua: 'Tất cả',
  Untukmu: 'Dành cho bạn',
  Hiburan: 'Giải trí',
  Musik: 'Âm nhạc',
  Tari: 'Vũ đạo',
  'Tari & Visual': 'Vũ đạo & Thị giác',
  Kota: 'Thành phố',
  Kuliner: 'Ẩm thực',
  Teknologi: 'Công nghệ',
  Komedi: 'Hài hước',
  'Arsitektur & Travel': 'Kiến trúc & Du lịch',
  Edukasi: 'Giáo dục',
  'LIVE Populer': 'LIVE Phổ biến',
  'Aurora Talk': 'Trò chuyện Aurora',
  Gaming: 'Trò chơi',
  Kreatif: 'Sáng tạo',
};

const VIDEO_CATEGORY_BN: Record<string, string> = {
  Semua: 'সব',
  Untukmu: 'আপনার জন্য',
  Hiburan: 'বিনোদন',
  Musik: 'সঙ্গীত',
  Tari: 'নাচ',
  'Tari & Visual': 'নাচ ও ভিজ্যুয়াল',
  Kota: 'শহর',
  Kuliner: 'খাবার ও রান্না',
  Teknologi: 'প্রযুক্তি',
  Komedi: 'কমেডি',
  'Arsitektur & Travel': 'স্থাপত্য ও ভ্রমণ',
  Edukasi: 'শিক্ষা',
  'LIVE Populer': 'জনপ্রিয় LIVE',
  'Aurora Talk': 'Aurora টক',
  Gaming: 'গেমিং',
  Kreatif: 'সৃজনশীল',
};

const VIDEO_CATEGORY_MS: Record<string, string> = {
  Semua: 'Semua',
  Untukmu: 'Untuk Anda',
  Hiburan: 'Hiburan',
  Musik: 'Muzik',
  Tari: 'Tarian',
  'Tari & Visual': 'Tarian & Visual',
  Kota: 'Bandar',
  Kuliner: 'Kulinari',
  Teknologi: 'Teknologi',
  Komedi: 'Komedi',
  'Arsitektur & Travel': 'Seni Bina & Pelancongan',
  Edukasi: 'Pendidikan',
  'LIVE Populer': 'LIVE Popular',
  'Aurora Talk': 'Aurora Talk',
  Gaming: 'Permainan',
  Kreatif: 'Kreatif',
};

const SHOP_CATEGORY_EN: Record<string, string> = {
  Semua: 'All',
  Audio: 'Audio',
  Pencahayaan: 'Lighting',
  Aksesoris: 'Accessories',
  Merchandise: 'Merchandise',
};

const SHOP_CATEGORY_AR: Record<string, string> = {
  Semua: 'الكل',
  Audio: 'صوتيات',
  Pencahayaan: 'إضاءة',
  Aksesoris: 'إكسسوارات',
  Merchandise: 'منتجات مميزة',
  Kamera: 'كاميرات',
};

const SHOP_CATEGORY_ZH: Record<string, string> = {
  Semua: '全部',
  Audio: '音频设备',
  Pencahayaan: '灯光照明',
  Aksesoris: '创意配件',
  Merchandise: '精选周边',
  Kamera: '摄影器材',
};

const SHOP_CATEGORY_HI: Record<string, string> = {
  Semua: 'सभी',
  Audio: 'ऑडियो',
  Pencahayaan: 'लाइटिंग',
  Aksesoris: 'एक्सेसरीज़',
  Merchandise: 'मर्चेंडाइज़',
  Kamera: 'कैमरा',
};

const SHOP_CATEGORY_ES: Record<string, string> = {
  Semua: 'Todo',
  Audio: 'Audio',
  Pencahayaan: 'Iluminación',
  Aksesoris: 'Accesorios',
  Merchandise: 'Mercancía',
  Kamera: 'Cámaras',
};

const SHOP_CATEGORY_FR: Record<string, string> = {
  Semua: 'Tout',
  Audio: 'Audio',
  Pencahayaan: 'Éclairage',
  Aksesoris: 'Accessoires',
  Merchandise: 'Produits dérivés',
  Kamera: 'Caméras',
};

const SHOP_CATEGORY_IT: Record<string, string> = {
  Semua: 'Tutti',
  Audio: 'Audio',
  Pencahayaan: 'Illuminazione',
  Aksesoris: 'Accessori',
  Merchandise: 'Merchandise',
  Kamera: 'Fotocamere',
};

const SHOP_CATEGORY_DE: Record<string, string> = {
  Semua: 'Alle',
  Audio: 'Audio',
  Pencahayaan: 'Beleuchtung',
  Aksesoris: 'Zubehör',
  Merchandise: 'Merchandise',
  Kamera: 'Kameras',
};

const SHOP_CATEGORY_NL: Record<string, string> = {
  Semua: 'Alles',
  Audio: 'Audio',
  Pencahayaan: 'Verlichting',
  Aksesoris: 'Accessoires',
  Merchandise: 'Merchandise',
  Kamera: 'Camera’s',
};

const SHOP_CATEGORY_PL: Record<string, string> = {
  Semua: 'Wszystkie',
  Audio: 'Audio',
  Pencahayaan: 'Oświetlenie',
  Aksesoris: 'Akcesoria',
  Merchandise: 'Merch',
  Kamera: 'Kamery',
};

const SHOP_CATEGORY_FIL: Record<string, string> = {
  Semua: 'Lahat',
  Audio: 'Audio',
  Pencahayaan: 'Ilaw',
  Aksesoris: 'Mga Aksesorya',
  Merchandise: 'Merchandise',
  Kamera: 'Kamera',
};

const SHOP_CATEGORY_MY: Record<string, string> = {
  Semua: 'အားလုံး',
  Audio: 'အသံပစ္စည်း',
  Pencahayaan: 'မီးအလင်း',
  Aksesoris: 'ဆက်စပ်ပစ္စည်း',
  Merchandise: 'တရားဝင်ပစ္စည်း',
  Kamera: 'ကင်မရာ',
};

const SHOP_CATEGORY_KM: Record<string, string> = {
  Semua: 'ទាំងអស់',
  Audio: 'សំឡេង',
  Pencahayaan: 'ភ្លើងបំភ្លឺ',
  Aksesoris: 'គ្រឿងបន្ថែម',
  Merchandise: 'ផលិតផលផ្លូវការ',
  Kamera: 'កាមេរ៉ា',
};

const SHOP_CATEGORY_LO: Record<string, string> = {
  Semua: 'ທັງໝົດ',
  Audio: 'ເຄື່ອງສຽງ',
  Pencahayaan: 'ໄຟສ່ອງສະຫວ່າງ',
  Aksesoris: 'ອຸປະກອນເສີມ',
  Merchandise: 'ສິນຄ້າທີ່ລະນຶກ',
  Kamera: 'ກ້ອງຖ່າຍຮູບ',
};

const SHOP_CATEGORY_NE: Record<string, string> = {
  Semua: 'सबै',
  Audio: 'अडियो',
  Pencahayaan: 'प्रकाश',
  Aksesoris: 'सामग्री',
  Merchandise: 'मर्चेन्डाइज',
  Kamera: 'क्यामेरा',
};

const SHOP_CATEGORY_SW: Record<string, string> = {
  Semua: 'Zote',
  Audio: 'Sauti',
  Pencahayaan: 'Mwangaza',
  Aksesoris: 'Vifaa vya Ziada',
  Merchandise: 'Bidhaa Rasmi',
  Kamera: 'Kamera',
};

const SHOP_CATEGORY_PT: Record<string, string> = {
  Semua: 'Tudo',
  Audio: 'Áudio',
  Pencahayaan: 'Iluminação',
  Aksesoris: 'Acessórios',
  Merchandise: 'Produtos oficiais',
  Kamera: 'Câmaras',
};

const SHOP_CATEGORY_TH: Record<string, string> = {
  Semua: 'ทั้งหมด',
  Audio: 'เครื่องเสียง',
  Pencahayaan: 'ไฟสตูดิโอ',
  Aksesoris: 'อุปกรณ์เสริม',
  Merchandise: 'สินค้าพรีเมียม',
  Kamera: 'กล้อง',
};

const SHOP_CATEGORY_RU: Record<string, string> = {
  Semua: 'Все',
  Audio: 'Аудио',
  Pencahayaan: 'Освещение',
  Aksesoris: 'Аксессуары',
  Merchandise: 'Мерч и атрибутика',
  Kamera: 'Камеры',
};

const SHOP_CATEGORY_KO: Record<string, string> = {
  Semua: '전체',
  Audio: '오디오',
  Pencahayaan: '조명',
  Aksesoris: '액세서리',
  Merchandise: '굿즈',
  Kamera: '카메라',
};

const SHOP_CATEGORY_TR: Record<string, string> = {
  Semua: 'Tümü',
  Audio: 'Ses',
  Pencahayaan: 'Aydınlatma',
  Aksesoris: 'Aksesuarlar',
  Merchandise: 'Ürünler',
  Kamera: 'Kamera',
};

const SHOP_CATEGORY_JA: Record<string, string> = {
  Semua: 'すべて',
  Audio: 'オーディオ',
  Pencahayaan: '照明ライト',
  Aksesoris: 'アクセサリー',
  Merchandise: 'グッズ',
  Kamera: 'カメラ',
};

const SHOP_CATEGORY_VI: Record<string, string> = {
  Semua: 'Tất cả',
  Audio: 'Âm thanh',
  Pencahayaan: 'Ánh sáng',
  Aksesoris: 'Phụ kiện',
  Merchandise: 'Quà lưu niệm',
  Kamera: 'Máy ảnh',
};

const SHOP_CATEGORY_BN: Record<string, string> = {
  Semua: 'সব',
  Audio: 'অডিও',
  Pencahayaan: 'লাইটিং',
  Aksesoris: 'এক্সেসরিজ',
  Merchandise: 'মার্চেন্ডাইজ',
  Kamera: 'ক্যামেরা',
};

const SHOP_CATEGORY_MS: Record<string, string> = {
  Semua: 'Semua',
  Audio: 'Audio',
  Pencahayaan: 'Pencahayaan',
  Aksesoris: 'Aksesori',
  Merchandise: 'Barangan Rasmi',
  Kamera: 'Kamera',
};

const GIFT_CATEGORY_EN: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Flowers & Love',
  'Hewan lucu': 'Cute Animals',
  'Makanan dan minuman': 'Food & Drinks',
  Kendaraan: 'Vehicles',
  'Fashion dan perhiasan': 'Fashion & Jewelry',
  'Musik dan hiburan': 'Music & Entertainment',
  'Fantasi dan sihir': 'Fantasy & Magic',
  'Hadiah premium': 'Premium Gifts',
  'Hadiah eksklusif Legendary': 'Exclusive Legendary',
  'Magic Lex': 'Magic Lex',
  Semua: 'All',
};

const GIFT_CATEGORY_AR: Record<string, string> = {
  'Aurora 3D': 'شفق ثلاثي الأبعاد',
  'Bunga dan cinta': 'زهور وحب',
  'Hewan lucu': 'حيوانات لطيفة',
  'Makanan dan minuman': 'أطعمة ومشروبات',
  Kendaraan: 'مركبات',
  'Fashion dan perhiasan': 'أزياء ومجوهرات',
  'Musik dan hiburan': 'موسيقى وترفيه',
  'Fantasi dan sihir': 'خيال وسحر',
  'Hadiah premium': 'هدايا فاخرة',
  'Hadiah eksklusif Legendary': 'هدايا أسطورية حصرية',
  'Magic Lex': 'Magic Lex',
  Semua: 'الكل',
};

const GIFT_CATEGORY_ZH: Record<string, string> = {
  'Aurora 3D': '极光 3D',
  'Bunga dan cinta': '鲜花与爱意',
  'Hewan lucu': '可爱萌宠',
  'Makanan dan minuman': '美食与饮品',
  Kendaraan: '炫酷座驾',
  'Fashion dan perhiasan': '时尚与珠宝',
  'Musik dan hiburan': '音乐与娱乐',
  'Fantasi dan sihir': '奇幻与魔法',
  'Hadiah premium': '尊享礼物',
  'Hadiah eksklusif Legendary': '传奇专属臻礼',
  'Magic Lex': 'Magic Lex',
  Semua: '全部',
};

const GIFT_CATEGORY_HI: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'फूल और प्रेम',
  'Hewan lucu': 'प्यारे जानवर',
  'Makanan dan minuman': 'भोजन और पेय',
  Kendaraan: 'वाहन',
  'Fashion dan perhiasan': 'फ़ैशन और आभूषण',
  'Musik dan hiburan': 'संगीत और मनोरंजन',
  'Fantasi dan sihir': 'कल्पना और जादू',
  'Hadiah premium': 'प्रीमियम उपहार',
  'Hadiah eksklusif Legendary': 'विशेष लेजेंडरी उपहार',
  'Magic Lex': 'Magic Lex',
  Semua: 'सभी',
};

const GIFT_CATEGORY_ES: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Flores y amor',
  'Hewan lucu': 'Mascotas tiernas',
  'Makanan dan minuman': 'Comida y bebidas',
  Kendaraan: 'Vehículos',
  'Fashion dan perhiasan': 'Moda y joyería',
  'Musik dan hiburan': 'Música y entretenimiento',
  'Fantasi dan sihir': 'Fantasía y magia',
  'Hadiah premium': 'Regalos premium',
  'Hadiah eksklusif Legendary': 'Exclusivos Legendarios',
  'Magic Lex': 'Magic Lex',
  Semua: 'Todo',
};

const GIFT_CATEGORY_FR: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Fleurs et amour',
  'Hewan lucu': 'Animaux mignons',
  'Makanan dan minuman': 'Nourriture et boissons',
  Kendaraan: 'Véhicules',
  'Fashion dan perhiasan': 'Mode et bijoux',
  'Musik dan hiburan': 'Musique et divertissement',
  'Fantasi dan sihir': 'Fantaisie et magie',
  'Hadiah premium': 'Cadeaux premium',
  'Hadiah eksklusif Legendary': 'Exclusifs Légendaires',
  'Magic Lex': 'Magic Lex',
  Semua: 'Tout',
};

const GIFT_CATEGORY_IT: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Fiori e amore',
  'Hewan lucu': 'Animali teneri',
  'Makanan dan minuman': 'Cibo e bevande',
  Kendaraan: 'Veicoli',
  'Fashion dan perhiasan': 'Moda e gioielli',
  'Musik dan hiburan': 'Musica e intrattenimento',
  'Fantasi dan sihir': 'Fantasia e magia',
  'Hadiah premium': 'Regali premium',
  'Hadiah eksklusif Legendary': 'Esclusivi Leggendari',
  'Magic Lex': 'Magic Lex',
  Semua: 'Tutti',
};

const GIFT_CATEGORY_DE: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Blumen & Liebe',
  'Hewan lucu': 'Süße Tiere',
  'Makanan dan minuman': 'Essen & Trinken',
  Kendaraan: 'Fahrzeuge',
  'Fashion dan perhiasan': 'Mode & Schmuck',
  'Musik dan hiburan': 'Musik & Unterhaltung',
  'Fantasi dan sihir': 'Fantasie & Magie',
  'Hadiah premium': 'Premium-Geschenke',
  'Hadiah eksklusif Legendary': 'Legendäre Exklusiv-Geschenke',
  'Magic Lex': 'Magic Lex',
  Semua: 'Alle',
};

const GIFT_CATEGORY_NL: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Bloemen & Liefde',
  'Hewan lucu': 'Schattige dieren',
  'Makanan dan minuman': 'Eten & Drinken',
  Kendaraan: 'Voertuigen',
  'Fashion dan perhiasan': 'Mode & Sieraden',
  'Musik dan hiburan': 'Muziek & Entertainment',
  'Fantasi dan sihir': 'Fantasie & Magie',
  'Hadiah premium': 'Premium cadeaus',
  'Hadiah eksklusif Legendary': 'Legendarische exclusieve cadeaus',
  'Magic Lex': 'Magic Lex',
  Semua: 'Alles',
};

const GIFT_CATEGORY_PL: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Kwiaty i miłość',
  'Hewan lucu': 'Słodkie zwierzaki',
  'Makanan dan minuman': 'Jedzenie i napoje',
  Kendaraan: 'Pojazdy',
  'Fashion dan perhiasan': 'Moda i biżuteria',
  'Musik dan hiburan': 'Muzyka i rozrywka',
  'Fantasi dan sihir': 'Fantazja i magia',
  'Hadiah premium': 'Prezenty premium',
  'Hadiah eksklusif Legendary': 'Legendarne prezenty ekskluzywne',
  'Magic Lex': 'Magic Lex',
  Semua: 'Wszystkie',
};

const GIFT_CATEGORY_FIL: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Mga Bulaklak at Pag-ibig',
  'Hewan lucu': 'Mga Cute na Hayop',
  'Makanan dan minuman': 'Pagkain at Inumin',
  Kendaraan: 'Mga Sasakyan',
  'Fashion dan perhiasan': 'Uso at Alahas',
  'Musik dan hiburan': 'Musika at Libangan',
  'Fantasi dan sihir': 'Pantasya at Mahika',
  'Hadiah premium': 'Mga Premium na Regalo',
  'Hadiah eksklusif Legendary': 'Mga Eksklusibong Maalamat',
  'Magic Lex': 'Magic Lex',
  Semua: 'Lahat',
};

const GIFT_CATEGORY_MY: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'ပန်းနှင့် အချစ်',
  'Hewan lucu': 'ချစ်စရာ တိရစ္ဆာန်',
  'Makanan dan minuman': 'အစားအသောက်',
  Kendaraan: 'ယာဉ်များ',
  'Fashion dan perhiasan': 'ဖက်ရှင်နှင့် လက်ဝတ်ရတနာ',
  'Musik dan hiburan': 'ဂီတနှင့် ဖျော်ဖြေရေး',
  'Fantasi dan sihir': 'စိတ်ကူးယဉ်နှင့် မှော်',
  'Hadiah premium': 'ပရီမီယံ လက်ဆောင်',
  'Hadiah eksklusif Legendary': 'ဒဏ္ဍာရီ အထူးလက်ဆောင်',
  'Magic Lex': 'Magic Lex',
  Semua: 'အားလုံး',
};

const GIFT_CATEGORY_KM: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'ផ្កា និងក្តីស្រឡាញ់',
  'Hewan lucu': 'សត្វគួរឱ្យស្រឡាញ់',
  'Makanan dan minuman': 'អាហារ និងភេសជ្ជៈ',
  Kendaraan: 'យានយន្ត',
  'Fashion dan perhiasan': 'ម៉ូដ និងគ្រឿងអលង្ការ',
  'Musik dan hiburan': 'តន្ត្រី និងការកម្សាន្ត',
  'Fantasi dan sihir': 'ស្រមើស្រមៃ និងវេទមន្ត',
  'Hadiah premium': 'អំណោយពិសេស',
  'Hadiah eksklusif Legendary': 'អំណោយរឿងព្រេងផ្តាច់មុខ',
  'Magic Lex': 'Magic Lex',
  Semua: 'ទាំងអស់',
};

const GIFT_CATEGORY_LO: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'ດອກໄມ້ ແລະ ຄວາມຮັກ',
  'Hewan lucu': 'ສັດໜ້າຮັກ',
  'Makanan dan minuman': 'ອາຫານ ແລະ ເຄື່ອງດື່ມ',
  Kendaraan: 'ຍານພາຫະນະ',
  'Fashion dan perhiasan': 'ແຟຊັ່ນ ແລະ ເຄື່ອງປະດັບ',
  'Musik dan hiburan': 'ດົນຕີ ແລະ ບັນເທີງ',
  'Fantasi dan sihir': 'ແຟນຕາຊີ ແລະ ເວດມົນ',
  'Hadiah premium': 'ຂອງຂວັນພຣີມຽມ',
  'Hadiah eksklusif Legendary': 'ຂອງຂວັນພິເສດລະດັບຕຳນານ',
  'Magic Lex': 'Magic Lex',
  Semua: 'ທັງໝົດ',
};

const GIFT_CATEGORY_NE: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'फूल र प्रेम',
  'Hewan lucu': 'प्यारा जनावरहरू',
  'Makanan dan minuman': 'खाना र पेय',
  Kendaraan: 'सवारी साधन',
  'Fashion dan perhiasan': 'फेसन र गहना',
  'Musik dan hiburan': 'संगीत र मनोरञ्जन',
  'Fantasi dan sihir': 'कल्पना र जादु',
  'Hadiah premium': 'प्रिमियम उपहार',
  'Hadiah eksklusif Legendary': 'विशेष लेजेन्डरी उपहार',
  'Magic Lex': 'Magic Lex',
  Semua: 'सबै',
};

const GIFT_CATEGORY_SW: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Maua na Upendo',
  'Hewan lucu': 'Wanyama Wazuri',
  'Makanan dan minuman': 'Vyakula na Vinywaji',
  Kendaraan: 'Vyombo vya Usafiri',
  'Fashion dan perhiasan': 'Mitindo na Vito',
  'Musik dan hiburan': 'Muziki na Burudani',
  'Fantasi dan sihir': 'Ndoto na Uchawi',
  'Hadiah premium': 'Zawadi za Kifahari',
  'Hadiah eksklusif Legendary': 'Zawadi Maalum za Hadithi',
  'Magic Lex': 'Magic Lex',
  Semua: 'Zote',
};

const GIFT_CATEGORY_PT: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Flores e amor',
  'Hewan lucu': 'Animais fofos',
  'Makanan dan minuman': 'Comida e bebidas',
  Kendaraan: 'Veículos',
  'Fashion dan perhiasan': 'Moda e joias',
  'Musik dan hiburan': 'Música e entretenimento',
  'Fantasi dan sihir': 'Fantasia e magia',
  'Hadiah premium': 'Presentes premium',
  'Hadiah eksklusif Legendary': 'Exclusivos Lendários',
  'Magic Lex': 'Magic Lex',
  Semua: 'Tudo',
};

const GIFT_CATEGORY_TH: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'ดอกไม้และความรัก',
  'Hewan lucu': 'สัตว์น่ารัก',
  'Makanan dan minuman': 'อาหารและเครื่องดื่ม',
  Kendaraan: 'ยานพาหนะ',
  'Fashion dan perhiasan': 'แฟชั่นและเครื่องประดับ',
  'Musik dan hiburan': 'ดนตรีและความบันเทิง',
  'Fantasi dan sihir': 'แฟนตาซีและเวทมนตร์',
  'Hadiah premium': 'ของขวัญพรีเมียม',
  'Hadiah eksklusif Legendary': 'ของขวัญสุดพิเศษระดับตำนาน',
  'Magic Lex': 'Magic Lex',
  Semua: 'ทั้งหมด',
};

const GIFT_CATEGORY_RU: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Цветы и любовь',
  'Hewan lucu': 'Милые животные',
  'Makanan dan minuman': 'Еда и напитки',
  Kendaraan: 'Транспорт',
  'Fashion dan perhiasan': 'Мода и украшения',
  'Musik dan hiburan': 'Музыка и шоу',
  'Fantasi dan sihir': 'Фэнтези и магия',
  'Hadiah premium': 'Премиум-подарки',
  'Hadiah eksklusif Legendary': 'Легендарный эксклюзив',
  'Magic Lex': 'Magic Lex',
  Semua: 'Все',
};

const GIFT_CATEGORY_KO: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': '꽃과 사랑',
  'Hewan lucu': '귀여운 동물',
  'Makanan dan minuman': '음식과 음료',
  Kendaraan: '탈것',
  'Fashion dan perhiasan': '패션 및 보석',
  'Musik dan hiburan': '음악 및 엔터테인먼트',
  'Fantasi dan sihir': '판타지 및 마법',
  'Hadiah premium': '프리미엄 선물',
  'Hadiah eksklusif Legendary': '전설 한정 선물',
  'Magic Lex': 'Magic Lex',
  Semua: '전체',
};

const GIFT_CATEGORY_TR: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Çiçekler ve Aşk',
  'Hewan lucu': 'Sevimli Hayvanlar',
  'Makanan dan minuman': 'Yiyecek ve İçecekler',
  Kendaraan: 'Araçlar',
  'Fashion dan perhiasan': 'Moda ve Mücevher',
  'Musik dan hiburan': 'Müzik ve Eğlence',
  'Fantasi dan sihir': 'Fantezi ve Sihir',
  'Hadiah premium': 'Premium Hediyeler',
  'Hadiah eksklusif Legendary': 'Efsanevi Özel Hediyeler',
  'Magic Lex': 'Magic Lex',
  Semua: 'Tümü',
};

const GIFT_CATEGORY_JA: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': '花と愛',
  'Hewan lucu': 'かわいい動物',
  'Makanan dan minuman': 'フード＆ドリンク',
  Kendaraan: '乗り物',
  'Fashion dan perhiasan': 'ファッション＆ジュエリー',
  'Musik dan hiburan': '音楽＆エンタメ',
  'Fantasi dan sihir': 'ファンタジー＆魔法',
  'Hadiah premium': 'プレミアムギフト',
  'Hadiah eksklusif Legendary': 'レジェンド限定ギフト',
  'Magic Lex': 'Magic Lex',
  Semua: 'すべて',
};

const GIFT_CATEGORY_VI: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Hoa & Tình yêu',
  'Hewan lucu': 'Thú cưng dễ thương',
  'Makanan dan minuman': 'Đồ ăn & Thức uống',
  Kendaraan: 'Phương tiện',
  'Fashion dan perhiasan': 'Thời trang & Trang sức',
  'Musik dan hiburan': 'Âm nhạc & Giải trí',
  'Fantasi dan sihir': 'Kỳ ảo & Phép thuật',
  'Hadiah premium': 'Quà tặng cao cấp',
  'Hadiah eksklusif Legendary': 'Huyền thoại độc quyền',
  'Magic Lex': 'Magic Lex',
  Semua: 'Tất cả',
};

const GIFT_CATEGORY_BN: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'ফুল ও ভালোবাসা',
  'Hewan lucu': 'মিষ্টি প্রাণী',
  'Makanan dan minuman': 'খাবার ও পানীয়',
  Kendaraan: 'যানবাহন',
  'Fashion dan perhiasan': 'ফ্যাশন ও গয়না',
  'Musik dan hiburan': 'সঙ্গীত ও বিনোদন',
  'Fantasi dan sihir': 'কল্পনা ও জাদু',
  'Hadiah premium': 'প্রিমিয়াম উপহার',
  'Hadiah eksklusif Legendary': 'এক্সক্লুসিভ লেজেন্ডারি',
  'Magic Lex': 'Magic Lex',
  Semua: 'সব',
};

const GIFT_CATEGORY_MS: Record<string, string> = {
  'Aurora 3D': 'Aurora 3D',
  'Bunga dan cinta': 'Bunga dan cinta',
  'Hewan lucu': 'Haiwan comel',
  'Makanan dan minuman': 'Makanan dan minuman',
  Kendaraan: 'Kenderaan',
  'Fashion dan perhiasan': 'Fesyen dan barang kemas',
  'Musik dan hiburan': 'Muzik dan hiburan',
  'Fantasi dan sihir': 'Fantasi dan sihir',
  'Hadiah premium': 'Hadiah premium',
  'Hadiah eksklusif Legendary': 'Hadiah eksklusif Legenda',
  'Magic Lex': 'Magic Lex',
  Semua: 'Semua',
};

const GIFT_NAME_EN_BY_CODE: Record<string, string> = {
  love_petal: 'Love Petal',
  rose: 'Crystal Rose',
  bouquet: 'Aurora Bouquet',
  eternal_rose: 'Eternal Rose 3D',
  kitty_paw: 'Kitty Paw',
  bunny_hop: 'Snow Bunny',
  white_pegasus: 'Cloud Pegasus',
  boba_tea: 'Crystal Boba',
  donut_glow: 'Rainbow Donut',
  ice_cream: 'Aurora Ice Cream',
  royal_cake: 'Royal Cake',
  hover_board: 'Neon Hoverboard',
  aurora_vespa: 'Light Scooter',
  cyber_sportscar: 'Cyber Sportscar',
  aurora_yacht: 'Crystal Yacht',
  aurora_ring: 'Star Ring',
  prism_glasses: 'Prism Glasses',
  diamond_tiara: 'Diamond Tiara',
  emerald_necklace: 'Gem Necklace',
  mic_neon: 'Studio Microphone',
  dj_turntable: 'Aurora DJ Console',
  concert_stage: 'Concert Stage',
  magic_wand: 'Fairy Wand',
  aurora_throne: 'Aurora Throne',
  celestial_wings: 'Golden Galaxy Wings',
  supernova_crown: 'Supernova Crown',
};

const GIFT_NAME_EN_BY_ID_NAME: Record<string, string> = {
  'Kelopak Cinta': 'Love Petal',
  'Mawar Kristal': 'Crystal Rose',
  'Buket Aurora': 'Aurora Bouquet',
  'Mawar Abadi 3D': 'Eternal Rose 3D',
  'Tapak Kucing': 'Kitty Paw',
  'Kelinci Salju': 'Snow Bunny',
  'Pegasus Awan': 'Cloud Pegasus',
  'Boba Kristal': 'Crystal Boba',
  'Donat Pelangi': 'Rainbow Donut',
  'Es Krim Aurora': 'Aurora Ice Cream',
  'Kue Istana': 'Royal Cake',
  'Hoverboard Neon': 'Neon Hoverboard',
  'Skuter Cahaya': 'Light Scooter',
  'Sportscar Cyber': 'Cyber Sportscar',
  'Yacht Kristal': 'Crystal Yacht',
  'Cincin Bintang': 'Star Ring',
  'Kacamata Prism': 'Prism Glasses',
  'Tiara Berlian': 'Diamond Tiara',
  'Kalung Permata': 'Gem Necklace',
  'Mikrofon Studio': 'Studio Microphone',
  'Konsol DJ Aurora': 'Aurora DJ Console',
  'Panggung Konser': 'Concert Stage',
  'Tongkat Peri': 'Fairy Wand',
  'Singgasana Aurora': 'Aurora Throne',
  'Sayap Galaksi Emas': 'Golden Galaxy Wings',
  'Mahkota Supernova': 'Supernova Crown',
};

const GIFT_NAME_AR_BY_CODE: Record<string, string> = {
  rose_aurora: 'وردة الشفق',
  love_aurora: 'قلب الشفق',
  butterfly_aurora: 'فراشة الشفق',
  shooting_star: 'شهاب متلألئ',
  diamond_aurora: 'ألماسة الشفق',
  golden_crown: 'التاج الذهبي',
  magic_unicorn: 'أحادي القرن السحري',
  dragon_aurora: 'تنين الشفق',
  space_rocket: 'صاروخ الفضاء',
  galaxy_universe: 'كون المجرة',
  legendary_cosmic: 'الكون الأسطوري',
  love_petal: 'بتلة الحب',
  rose: 'الوردة البلورية',
  bouquet: 'باقة الشفق',
  crystal_heart: 'القلب البلوري',
  eternal_rose: 'الوردة الخالدة',
  kitty_paw: 'كف القطة',
  bunny_hop: 'أرنب الثلج',
  shiba_smile: 'شيبا الشفق',
  white_pegasus: 'بيغاسوس السحاب',
  boba_tea: 'بوبا بلورية',
  donut_glow: 'دونات قوس قزح',
  ice_cream: 'آيس كريم الشفق',
  royal_cake: 'كعكة القصر الملكي',
  hover_board: 'لوح طائر متوهج',
  aurora_vespa: 'سكوتر الضوء',
  cyber_sportscar: 'سيارة رياضية مستقبلية',
  aurora_yacht: 'اليخت البلوري',
  aurora_ring: 'خاتم النجوم',
  prism_glasses: 'نظارات المنشور',
  diamond_tiara: 'تاج الألماس',
  emerald_necklace: 'قلادة الجواهر',
  lightstick: 'عصا الضوء المضيئة',
  mic_neon: 'ميكروفون الاستوديو',
  dj_turntable: 'منصة منسق الأغاني',
  concert_stage: 'مسرح الحفلات',
  magic_wand: 'عصا الجنيات السحرية',
  magic_star: 'النجمة السحرية',
  rainbow_butterfly: 'فراشة قوس قزح',
  phoenix: 'طائر العنقاء',
  dragon: 'التنين',
  royal_castle: 'القلعة الملكية',
  galaxy_ship: 'سفينة المجرة',
  aurora_throne: 'عرش الشفق',
  celestial_wings: 'أجنحة المجرة الذهبية',
  cosmic_universe: 'الفضاء الكوني',
  supernova_crown: 'تاج المستعر الأعظم',
  infinite_galaxy: 'المجرة اللانهائية',
  magic_lex_eternity: 'خلود Magic Lex',
};

const GIFT_NAME_AR_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'وردة الشفق',
  'Love Aurora': 'قلب الشفق',
  'Butterfly Aurora': 'فراشة الشفق',
  'Shooting Star': 'شهاب متلألئ',
  'Diamond Aurora': 'ألماسة الشفق',
  'Golden Crown': 'التاج الذهبي',
  'Magic Unicorn': 'أحادي القرن السحري',
  'Dragon Aurora': 'تنين الشفق',
  'Space Rocket': 'صاروخ الفضاء',
  'Galaxy Universe': 'كون المجرة',
  'Legendary Cosmic': 'الكون الأسطوري',
  'Kelopak Cinta': 'بتلة الحب',
  'Mawar Kristal': 'الوردة البلورية',
  'Buket Aurora': 'باقة الشفق',
  'Crystal Heart': 'القلب البلوري',
  'Mawar Abadi 3D': 'الوردة الخالدة',
  'Tapak Kucing': 'كف القطة',
  'Kelinci Salju': 'أرنب الثلج',
  'Shiba Aurora': 'شيبا الشفق',
  'Pegasus Awan': 'بيغاسوس السحاب',
  'Boba Kristal': 'بوبا بلورية',
  'Donat Pelangi': 'دونات قوس قزح',
  'Es Krim Aurora': 'آيس كريم الشفق',
  'Kue Istana': 'كعكة القصر الملكي',
  'Hoverboard Neon': 'لوح طائر متوهج',
  'Skuter Cahaya': 'سكوتر الضوء',
  'Sportscar Cyber': 'سيارة رياضية مستقبلية',
  'Yacht Kristal': 'اليخت البلوري',
  'Cincin Bintang': 'خاتم النجوم',
  'Kacamata Prism': 'نظارات المنشور',
  'Tiara Berlian': 'تاج الألماس',
  'Kalung Permata': 'قلادة الجواهر',
  'Lightstick Aurora': 'عصا الضوء المضيئة',
  'Mikrofon Studio': 'ميكروفون الاستوديو',
  'Konsol DJ Aurora': 'منصة منسق الأغاني',
  'Panggung Konser': 'مسرح الحفلات',
  'Tongkat Peri': 'عصا الجنيات السحرية',
  'Magic Star': 'النجمة السحرية',
  'Rainbow Butterfly': 'فراشة قوس قزح',
  Phoenix: 'طائر العنقاء',
  Dragon: 'التنين',
  'Royal Castle': 'القلعة الملكية',
  'Galaxy Ship': 'سفينة المجرة',
  'Singgasana Aurora': 'عرش الشفق',
  'Sayap Galaksi Emas': 'أجنحة المجرة الذهبية',
  'Cosmic Universe': 'الفضاء الكوني',
  'Mahkota Supernova': 'تاج المستعر الأعظم',
  'Infinite Galaxy': 'المجرة اللانهائية',
  'Magic Lex Eternity': 'خلود Magic Lex',
};

const GIFT_NAME_ZH_BY_CODE: Record<string, string> = {
  rose_aurora: '极光玫瑰',
  love_aurora: '极光之心',
  butterfly_aurora: '极光幻蝶',
  shooting_star: '流星许愿',
  diamond_aurora: '极光钻石',
  golden_crown: '璀璨金冠',
  magic_unicorn: '魔法独角兽',
  dragon_aurora: '极光神龙',
  space_rocket: '太空火箭',
  galaxy_universe: '银河星宇',
  legendary_cosmic: '传奇宇宙',
  love_petal: '挚爱花瓣',
  rose: '水晶玫瑰',
  bouquet: '极光花束',
  crystal_heart: '水晶之心',
  eternal_rose: '永恒玫瑰 3D',
  kitty_paw: '萌猫肉垫',
  bunny_hop: '雪域萌兔',
  shiba_smile: '极光柴犬',
  white_pegasus: '云端天马',
  boba_tea: '水晶波霸奶茶',
  donut_glow: '彩虹甜甜圈',
  ice_cream: '极光冰淇淋',
  royal_cake: '皇家礼赞蛋糕',
  hover_board: '霓虹悬浮滑板',
  aurora_vespa: '流光踏板车',
  cyber_sportscar: '赛博超跑',
  aurora_yacht: '水晶豪华游艇',
  aurora_ring: '星辰戒指',
  prism_glasses: '棱镜墨镜',
  diamond_tiara: '钻石皇冠',
  emerald_necklace: '翡翠宝石项链',
  lightstick: '极光应援棒',
  mic_neon: '演播室麦克风',
  dj_turntable: '极光打碟台',
  concert_stage: '星耀演唱会舞台',
  magic_wand: '仙女魔法棒',
  magic_star: '魔法星辰',
  rainbow_butterfly: '彩虹蝴蝶',
  phoenix: '火凤凰',
  dragon: '幻境苍龙',
  royal_castle: '皇家梦幻城堡',
  galaxy_ship: '星河飞船',
  aurora_throne: '极光王座',
  celestial_wings: '黄金星河之翼',
  cosmic_universe: '浩瀚星宇',
  supernova_crown: '超新星皇冠',
  infinite_galaxy: '无垠银河',
  magic_lex_eternity: '永恒 Magic Lex',
};

const GIFT_NAME_ZH_BY_NAME: Record<string, string> = {
  'Rose Aurora': '极光玫瑰',
  'Love Aurora': '极光之心',
  'Butterfly Aurora': '极光幻蝶',
  'Shooting Star': '流星许愿',
  'Diamond Aurora': '极光钻石',
  'Golden Crown': '璀璨金冠',
  'Magic Unicorn': '魔法独角兽',
  'Dragon Aurora': '极光神龙',
  'Space Rocket': '太空火箭',
  'Galaxy Universe': '银河星宇',
  'Legendary Cosmic': '传奇宇宙',
  'Kelopak Cinta': '挚爱花瓣',
  'Mawar Kristal': '水晶玫瑰',
  'Buket Aurora': '极光花束',
  'Crystal Heart': '水晶之心',
  'Mawar Abadi 3D': '永恒玫瑰 3D',
  'Tapak Kucing': '萌猫肉垫',
  'Kelinci Salju': '雪域萌兔',
  'Shiba Aurora': '极光柴犬',
  'Pegasus Awan': '云端天马',
  'Boba Kristal': '水晶波霸奶茶',
  'Donat Pelangi': '彩虹甜甜圈',
  'Es Krim Aurora': '极光冰淇淋',
  'Kue Istana': '皇家礼赞蛋糕',
  'Hoverboard Neon': '霓虹悬浮滑板',
  'Skuter Cahaya': '流光踏板车',
  'Sportscar Cyber': '赛博超跑',
  'Yacht Kristal': '水晶豪华游艇',
  'Cincin Bintang': '星辰戒指',
  'Kacamata Prism': '棱镜墨镜',
  'Tiara Berlian': '钻石皇冠',
  'Kalung Permata': '翡翠宝石项链',
  'Lightstick Aurora': '极光应援棒',
  'Mikrofon Studio': '演播室麦克风',
  'Konsol DJ Aurora': '极光打碟台',
  'Panggung Konser': '星耀演唱会舞台',
  'Tongkat Peri': '仙女魔法棒',
  'Magic Star': '魔法星辰',
  'Rainbow Butterfly': '彩虹蝴蝶',
  Phoenix: '火凤凰',
  Dragon: '幻境苍龙',
  'Royal Castle': '皇家梦幻城堡',
  'Galaxy Ship': '星河飞船',
  'Singgasana Aurora': '极光王座',
  'Sayap Galaksi Emas': '黄金星河之翼',
  'Cosmic Universe': '浩瀚星宇',
  'Mahkota Supernova': '超新星皇冠',
  'Infinite Galaxy': '无垠银河',
  'Magic Lex Eternity': '永恒 Magic Lex',
};

const GIFT_NAME_HI_BY_CODE: Record<string, string> = {
  rose_aurora: 'Aurora गुलाब',
  love_aurora: 'Aurora हृदय',
  butterfly_aurora: 'Aurora तितली',
  shooting_star: 'टूटता तारा',
  diamond_aurora: 'Aurora हीरा',
  golden_crown: 'स्वर्ण मुकुट',
  magic_unicorn: 'जादुई यूनिकॉर्न',
  dragon_aurora: 'Aurora ड्रैगन',
  space_rocket: 'अंतरिक्ष रॉकेट',
  galaxy_universe: 'आकाशगंगा ब्रह्मांड',
  legendary_cosmic: 'लेजेंडरी कॉस्मिक',
  love_petal: 'प्रेम की पंखुड़ी',
  rose: 'क्रिस्टल गुलाब',
  bouquet: 'Aurora गुलदस्ता',
  crystal_heart: 'क्रिस्टल हृदय',
  eternal_rose: 'अमर गुलाब 3D',
  kitty_paw: 'नन्ही बिल्ली का पंजा',
  bunny_hop: 'बर्फीला खरगोश',
  shiba_smile: 'Aurora शीबा',
  white_pegasus: 'मेघ पेगासस',
  boba_tea: 'क्रिस्टल बोबा',
  donut_glow: 'इंद्रधनुषी डोनट',
  ice_cream: 'Aurora आइसक्रीम',
  royal_cake: 'शाही केक',
  hover_board: 'नियॉन होवरबोर्ड',
  aurora_vespa: 'प्रकाश स्कूटर',
  cyber_sportscar: 'साइबर स्पोर्ट्सकार',
  aurora_yacht: 'क्रिस्टल यॉट',
  aurora_ring: 'तारा अंगूठी',
  prism_glasses: 'प्रिज़्म चश्मा',
  diamond_tiara: 'हीरे का टियारा',
  emerald_necklace: 'रत्न हार',
  lightstick: 'Aurora लाइटस्टिक',
  mic_neon: 'स्टूडियो माइक्रोफ़ोन',
  dj_turntable: 'Aurora DJ कंसोल',
  concert_stage: 'कॉन्सर्ट मंच',
  magic_wand: 'परी की जादुई छड़ी',
  magic_star: 'जादुई सितारा',
  rainbow_butterfly: 'इंद्रधनुषी तितली',
  phoenix: 'फ़ीनिक्स पक्षी',
  dragon: 'ड्रैगन',
  royal_castle: 'शाही महल',
  galaxy_ship: 'आकाशगंगा यान',
  aurora_throne: 'Aurora सिंहासन',
  celestial_wings: 'स्वर्ण आकाशगंगा पंख',
  cosmic_universe: 'अनंत ब्रह्मांड',
  supernova_crown: 'सुपरनोवा मुकुट',
  infinite_galaxy: 'अनंत आकाशगंगा',
  magic_lex_eternity: 'अनंत Magic Lex',
};

const GIFT_NAME_HI_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Aurora गुलाब',
  'Love Aurora': 'Aurora हृदय',
  'Butterfly Aurora': 'Aurora तितली',
  'Shooting Star': 'टूटता तारा',
  'Diamond Aurora': 'Aurora हीरा',
  'Golden Crown': 'स्वर्ण मुकुट',
  'Magic Unicorn': 'जादुई यूनिकॉर्न',
  'Dragon Aurora': 'Aurora ड्रैगन',
  'Space Rocket': 'अंतरिक्ष रॉकेट',
  'Galaxy Universe': 'आकाशगंगा ब्रह्मांड',
  'Legendary Cosmic': 'लेजेंडरी कॉस्मिक',
  'Kelopak Cinta': 'प्रेम की पंखुड़ी',
  'Mawar Kristal': 'क्रिस्टल गुलाब',
  'Buket Aurora': 'Aurora गुलदस्ता',
  'Crystal Heart': 'क्रिस्टल हृदय',
  'Mawar Abadi 3D': 'अमर गुलाब 3D',
  'Tapak Kucing': 'नन्ही बिल्ली का पंजा',
  'Kelinci Salju': 'बर्फीला खरगोश',
  'Shiba Aurora': 'Aurora शीबा',
  'Pegasus Awan': 'मेघ पेगासस',
  'Boba Kristal': 'क्रिस्टल बोबा',
  'Donat Pelangi': 'इंद्रधनुषी डोनट',
  'Es Krim Aurora': 'Aurora आइसक्रीम',
  'Kue Istana': 'शाही केक',
  'Hoverboard Neon': 'नियॉन होवरबोर्ड',
  'Skuter Cahaya': 'प्रकाश स्कूटर',
  'Sportscar Cyber': 'साइबर स्पोर्ट्सकार',
  'Yacht Kristal': 'क्रिस्टल यॉट',
  'Cincin Bintang': 'तारा अंगूठी',
  'Kacamata Prism': 'प्रिज़्म चश्मा',
  'Tiara Berlian': 'हीरे का टियारा',
  'Kalung Permata': 'रत्न हार',
  'Lightstick Aurora': 'Aurora लाइटस्टिक',
  'Mikrofon Studio': 'स्टूडियो माइक्रोफ़ोन',
  'Konsol DJ Aurora': 'Aurora DJ कंसोल',
  'Panggung Konser': 'कॉन्सर्ट मंच',
  'Tongkat Peri': 'परी की जादुई छड़ी',
  'Magic Star': 'जादुई सितारा',
  'Rainbow Butterfly': 'इंद्रधनुषी तितली',
  Phoenix: 'फ़ीनिक्स पक्षी',
  Dragon: 'ड्रैगन',
  'Royal Castle': 'शाही महल',
  'Galaxy Ship': 'आकाशगंगा यान',
  'Singgasana Aurora': 'Aurora सिंहासन',
  'Sayap Galaksi Emas': 'स्वर्ण आकाशगंगा पंख',
  'Cosmic Universe': 'अनंत ब्रह्मांड',
  'Mahkota Supernova': 'सुपरनोवा मुकुट',
  'Infinite Galaxy': 'अनंत आकाशगंगा',
  'Magic Lex Eternity': 'अनंत Magic Lex',
};

const GIFT_NAME_ES_BY_CODE: Record<string, string> = {
  rose_aurora: 'Rosa Aurora',
  love_aurora: 'Corazón Aurora',
  butterfly_aurora: 'Mariposa Aurora',
  shooting_star: 'Estrella Fugaz',
  diamond_aurora: 'Diamante Aurora',
  golden_crown: 'Corona Dorada',
  magic_unicorn: 'Unicornio Mágico',
  dragon_aurora: 'Dragón Aurora',
  space_rocket: 'Cohete Espacial',
  galaxy_universe: 'Universo Galáctico',
  legendary_cosmic: 'Cósmico Legendario',
  love_petal: 'Pétalo de Amor',
  rose: 'Rosa de Cristal',
  bouquet: 'Ramo Aurora',
  crystal_heart: 'Corazón de Cristal',
  eternal_rose: 'Rosa Eterna 3D',
  kitty_paw: 'Huellita de Gato',
  bunny_hop: 'Conejito de Nieve',
  shiba_smile: 'Shiba Aurora',
  white_pegasus: 'Pegaso de las Nubes',
  boba_tea: 'Boba de Cristal',
  donut_glow: 'Dona Arcoíris',
  ice_cream: 'Helado Aurora',
  royal_cake: 'Pastel Real',
  hover_board: 'Hoverboard Neón',
  aurora_vespa: 'Scooter de Luz',
  cyber_sportscar: 'Deportivo Cyber',
  aurora_yacht: 'Yate de Cristal',
  aurora_ring: 'Anillo Estelar',
  prism_glasses: 'Gafas Prisma',
  diamond_tiara: 'Tiara de Diamantes',
  emerald_necklace: 'Collar de Gemas',
  lightstick: 'Lightstick Aurora',
  mic_neon: 'Micrófono de Estudio',
  dj_turntable: 'Consola DJ Aurora',
  concert_stage: 'Escenario de Concierto',
  magic_wand: 'Varita de Hada',
  magic_star: 'Estrella Mágica',
  rainbow_butterfly: 'Mariposa Arcoíris',
  phoenix: 'Fénix Dorado',
  dragon: 'Dragón',
  royal_castle: 'Castillo Real',
  galaxy_ship: 'Nave Galáctica',
  aurora_throne: 'Trono Aurora',
  celestial_wings: 'Alas Doradas Galácticas',
  cosmic_universe: 'Universo Cósmico',
  supernova_crown: 'Corona Supernova',
  infinite_galaxy: 'Galaxia Infinita',
  magic_lex_eternity: 'Magic Lex Eternidad',
};

const GIFT_NAME_ES_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Rosa Aurora',
  'Love Aurora': 'Corazón Aurora',
  'Butterfly Aurora': 'Mariposa Aurora',
  'Shooting Star': 'Estrella Fugaz',
  'Diamond Aurora': 'Diamante Aurora',
  'Golden Crown': 'Corona Dorada',
  'Magic Unicorn': 'Unicornio Mágico',
  'Dragon Aurora': 'Dragón Aurora',
  'Space Rocket': 'Cohete Espacial',
  'Galaxy Universe': 'Universo Galáctico',
  'Legendary Cosmic': 'Cósmico Legendario',
  'Kelopak Cinta': 'Pétalo de Amor',
  'Mawar Kristal': 'Rosa de Cristal',
  'Buket Aurora': 'Ramo Aurora',
  'Crystal Heart': 'Corazón de Cristal',
  'Mawar Abadi 3D': 'Rosa Eterna 3D',
  'Tapak Kucing': 'Huellita de Gato',
  'Kelinci Salju': 'Conejito de Nieve',
  'Shiba Aurora': 'Shiba Aurora',
  'Pegasus Awan': 'Pegaso de las Nubes',
  'Boba Kristal': 'Boba de Cristal',
  'Donat Pelangi': 'Dona Arcoíris',
  'Es Krim Aurora': 'Helado Aurora',
  'Kue Istana': 'Pastel Real',
  'Hoverboard Neon': 'Hoverboard Neón',
  'Skuter Cahaya': 'Scooter de Luz',
  'Sportscar Cyber': 'Deportivo Cyber',
  'Yacht Kristal': 'Yate de Cristal',
  'Cincin Bintang': 'Anillo Estelar',
  'Kacamata Prism': 'Gafas Prisma',
  'Tiara Berlian': 'Tiara de Diamantes',
  'Kalung Permata': 'Collar de Gemas',
  'Lightstick Aurora': 'Lightstick Aurora',
  'Mikrofon Studio': 'Micrófono de Estudio',
  'Konsol DJ Aurora': 'Consola DJ Aurora',
  'Panggung Konser': 'Escenario de Concierto',
  'Tongkat Peri': 'Varita de Hada',
  'Magic Star': 'Estrella Mágica',
  'Rainbow Butterfly': 'Mariposa Arcoíris',
  Phoenix: 'Fénix Dorado',
  Dragon: 'Dragón',
  'Royal Castle': 'Castillo Real',
  'Galaxy Ship': 'Nave Galáctica',
  'Singgasana Aurora': 'Trono Aurora',
  'Sayap Galaksi Emas': 'Alas Doradas Galácticas',
  'Cosmic Universe': 'Universo Cósmico',
  'Mahkota Supernova': 'Corona Supernova',
  'Infinite Galaxy': 'Galaxia Infinita',
  'Magic Lex Eternity': 'Magic Lex Eternidad',
};

const GIFT_NAME_FR_BY_CODE: Record<string, string> = {
  rose_aurora: 'Rose Aurora',
  love_aurora: 'Cœur Aurora',
  butterfly_aurora: 'Papillon Aurora',
  shooting_star: 'Étoile Filante',
  diamond_aurora: 'Diamant Aurora',
  golden_crown: 'Couronne Dorée',
  magic_unicorn: 'Licorne Magique',
  dragon_aurora: 'Dragon Aurora',
  space_rocket: 'Fusée Spatiale',
  galaxy_universe: 'Univers Galactique',
  legendary_cosmic: 'Cosmique Légendaire',
  love_petal: 'Pétale d’Amour',
  rose: 'Rose de Cristal',
  bouquet: 'Bouquet Aurora',
  crystal_heart: 'Cœur de Cristal',
  eternal_rose: 'Rose Éternelle 3D',
  kitty_paw: 'Patte de Chaton',
  bunny_hop: 'Lapin des Neiges',
  shiba_smile: 'Shiba Aurora',
  white_pegasus: 'Pégase des Nuages',
  boba_tea: 'Boba de Cristal',
  donut_glow: 'Beignet Arc-en-ciel',
  ice_cream: 'Glace Aurora',
  royal_cake: 'Gâteau Royal',
  hover_board: 'Hoverboard Néon',
  aurora_vespa: 'Scooter Lumineux',
  cyber_sportscar: 'Voiture de Sport Cyber',
  aurora_yacht: 'Yacht de Cristal',
  aurora_ring: 'Bague Étoile',
  prism_glasses: 'Lunettes Prisme',
  diamond_tiara: 'Diadème en Diamants',
  emerald_necklace: 'Collier de Gemmes',
  lightstick: 'Bâton Lumineux Aurora',
  mic_neon: 'Microphone de Studio',
  dj_turntable: 'Console DJ Aurora',
  concert_stage: 'Scène de Concert',
  magic_wand: 'Baguette de Fée',
  magic_star: 'Étoile Magique',
  rainbow_butterfly: 'Papillon Arc-en-ciel',
  phoenix: 'Phénix Doré',
  dragon: 'Dragon',
  royal_castle: 'Château Royal',
  galaxy_ship: 'Vaisseau Galactique',
  aurora_throne: 'Trône Aurora',
  celestial_wings: 'Ailes Dorées Galactiques',
  cosmic_universe: 'Univers Cosmique',
  supernova_crown: 'Couronne Supernova',
  infinite_galaxy: 'Galaxie Infinie',
  magic_lex_eternity: 'Magic Lex Éternité',
};

const GIFT_NAME_FR_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Rose Aurora',
  'Love Aurora': 'Cœur Aurora',
  'Butterfly Aurora': 'Papillon Aurora',
  'Shooting Star': 'Étoile Filante',
  'Diamond Aurora': 'Diamant Aurora',
  'Golden Crown': 'Couronne Dorée',
  'Magic Unicorn': 'Licorne Magique',
  'Dragon Aurora': 'Dragon Aurora',
  'Space Rocket': 'Fusée Spatiale',
  'Galaxy Universe': 'Univers Galactique',
  'Legendary Cosmic': 'Cosmique Légendaire',
  'Kelopak Cinta': 'Pétale d’Amour',
  'Mawar Kristal': 'Rose de Cristal',
  'Buket Aurora': 'Bouquet Aurora',
  'Crystal Heart': 'Cœur de Cristal',
  'Mawar Abadi 3D': 'Rose Éternelle 3D',
  'Tapak Kucing': 'Patte de Chaton',
  'Kelinci Salju': 'Lapin des Neiges',
  'Shiba Aurora': 'Shiba Aurora',
  'Pegasus Awan': 'Pégase des Nuages',
  'Boba Kristal': 'Boba de Cristal',
  'Donat Pelangi': 'Beignet Arc-en-ciel',
  'Es Krim Aurora': 'Glace Aurora',
  'Kue Istana': 'Gâteau Royal',
  'Hoverboard Neon': 'Hoverboard Néon',
  'Skuter Cahaya': 'Scooter Lumineux',
  'Sportscar Cyber': 'Voiture de Sport Cyber',
  'Yacht Kristal': 'Yacht de Cristal',
  'Cincin Bintang': 'Bague Étoile',
  'Kacamata Prism': 'Lunettes Prisme',
  'Tiara Berlian': 'Diadème en Diamants',
  'Kalung Permata': 'Collier de Gemmes',
  'Lightstick Aurora': 'Bâton Lumineux Aurora',
  'Mikrofon Studio': 'Microphone de Studio',
  'Konsol DJ Aurora': 'Console DJ Aurora',
  'Panggung Konser': 'Scène de Concert',
  'Tongkat Peri': 'Baguette de Fée',
  'Magic Star': 'Étoile Magique',
  'Rainbow Butterfly': 'Papillon Arc-en-ciel',
  Phoenix: 'Phénix Doré',
  Dragon: 'Dragon',
  'Royal Castle': 'Château Royal',
  'Galaxy Ship': 'Vaisseau Galactique',
  'Singgasana Aurora': 'Trône Aurora',
  'Sayap Galaksi Emas': 'Ailes Dorées Galactiques',
  'Cosmic Universe': 'Univers Cosmique',
  'Mahkota Supernova': 'Couronne Supernova',
  'Infinite Galaxy': 'Galaxie Infinie',
  'Magic Lex Eternity': 'Magic Lex Éternité',
};

const GIFT_NAME_IT_BY_CODE: Record<string, string> = {
  rose_aurora: 'Rosa Aurora',
  love_aurora: 'Cuore Aurora',
  butterfly_aurora: 'Farfalla Aurora',
  shooting_star: 'Stella Cadente',
  diamond_aurora: 'Diamante Aurora',
  golden_crown: 'Corona d’Oro',
  magic_unicorn: 'Unicorno Magico',
  dragon_aurora: 'Drago Aurora',
  space_rocket: 'Razzo Spaziale',
  galaxy_universe: 'Universo Galattico',
  legendary_cosmic: 'Cosmo Leggendario',
  love_petal: 'Petalo d’Amore',
  rose: 'Rosa di Cristallo',
  bouquet: 'Bouquet Aurora',
  crystal_heart: 'Cuore di Cristallo',
  eternal_rose: 'Rosa Eterna 3D',
  kitty_paw: 'Zampetta di Micino',
  bunny_hop: 'Coniglietto delle Nevi',
  shiba_smile: 'Shiba Aurora',
  white_pegasus: 'Pegaso delle Nuvole',
  boba_tea: 'Boba di Cristallo',
  donut_glow: 'Ciambella Arcobaleno',
  ice_cream: 'Gelato Aurora',
  royal_cake: 'Torta Reale',
  hover_board: 'Hoverboard Neon',
  aurora_vespa: 'Scooter Luminoso',
  cyber_sportscar: 'Auto Sportiva Cyber',
  aurora_yacht: 'Yacht di Cristallo',
  aurora_ring: 'Anello Stellare',
  prism_glasses: 'Occhiali Prisma',
  diamond_tiara: 'Tiara di Diamanti',
  emerald_necklace: 'Collana di Gemme',
  lightstick: 'Lightstick Aurora',
  mic_neon: 'Microfono da Studio',
  dj_turntable: 'Console DJ Aurora',
  concert_stage: 'Palco da Concerto',
  magic_wand: 'Bacchetta delle Fate',
  magic_star: 'Stella Magica',
  rainbow_butterfly: 'Farfalla Arcobaleno',
  phoenix: 'Fenice d’Oro',
  dragon: 'Drago',
  royal_castle: 'Castello Reale',
  galaxy_ship: 'Astronave Galattica',
  aurora_throne: 'Trono Aurora',
  celestial_wings: 'Ali Galattiche d’Oro',
  cosmic_universe: 'Universo Cosmico',
  supernova_crown: 'Corona Supernova',
  infinite_galaxy: 'Galassia Infinita',
  magic_lex_eternity: 'Magic Lex Eternità',
};

const GIFT_NAME_IT_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Rosa Aurora',
  'Love Aurora': 'Cuore Aurora',
  'Butterfly Aurora': 'Farfalla Aurora',
  'Shooting Star': 'Stella Cadente',
  'Diamond Aurora': 'Diamante Aurora',
  'Golden Crown': 'Corona d’Oro',
  'Magic Unicorn': 'Unicorno Magico',
  'Dragon Aurora': 'Drago Aurora',
  'Space Rocket': 'Razzo Spaziale',
  'Galaxy Universe': 'Universo Galattico',
  'Legendary Cosmic': 'Cosmo Leggendario',
  'Kelopak Cinta': 'Petalo d’Amore',
  'Mawar Kristal': 'Rosa di Cristallo',
  'Buket Aurora': 'Bouquet Aurora',
  'Crystal Heart': 'Cuore di Cristallo',
  'Mawar Abadi 3D': 'Rosa Eterna 3D',
  'Tapak Kucing': 'Zampetta di Micino',
  'Kelinci Salju': 'Coniglietto delle Nevi',
  'Shiba Aurora': 'Shiba Aurora',
  'Pegasus Awan': 'Pegaso delle Nuvole',
  'Boba Kristal': 'Boba di Cristallo',
  'Donat Pelangi': 'Ciambella Arcobaleno',
  'Es Krim Aurora': 'Gelato Aurora',
  'Kue Istana': 'Torta Reale',
  'Hoverboard Neon': 'Hoverboard Neon',
  'Skuter Cahaya': 'Scooter Luminoso',
  'Sportscar Cyber': 'Auto Sportiva Cyber',
  'Yacht Kristal': 'Yacht di Cristallo',
  'Cincin Bintang': 'Anello Stellare',
  'Kacamata Prism': 'Occhiali Prisma',
  'Tiara Berlian': 'Tiara di Diamanti',
  'Kalung Permata': 'Collana di Gemme',
  'Lightstick Aurora': 'Lightstick Aurora',
  'Mikrofon Studio': 'Microfono da Studio',
  'Konsol DJ Aurora': 'Console DJ Aurora',
  'Panggung Konser': 'Palco da Concerto',
  'Tongkat Peri': 'Bacchetta delle Fate',
  'Magic Star': 'Stella Magica',
  'Rainbow Butterfly': 'Farfalla Arcobaleno',
  Phoenix: 'Fenice d’Oro',
  Dragon: 'Drago',
  'Royal Castle': 'Castello Reale',
  'Galaxy Ship': 'Astronave Galattica',
  'Singgasana Aurora': 'Trono Aurora',
  'Sayap Galaksi Emas': 'Ali Galattiche d’Oro',
  'Cosmic Universe': 'Universo Cosmico',
  'Mahkota Supernova': 'Corona Supernova',
  'Infinite Galaxy': 'Galassia Infinita',
  'Magic Lex Eternity': 'Magic Lex Eternità',
};

const GIFT_NAME_DE_BY_CODE: Record<string, string> = {
  rose_aurora: 'Aurora-Rose',
  love_aurora: 'Aurora-Herz',
  butterfly_aurora: 'Aurora-Schmetterling',
  shooting_star: 'Sternschnuppe',
  diamond_aurora: 'Aurora-Diamant',
  golden_crown: 'Goldene Krone',
  magic_unicorn: 'Magisches Einhorn',
  dragon_aurora: 'Aurora-Drache',
  space_rocket: 'Weltraumrakete',
  galaxy_universe: 'Galaxien-Universum',
  legendary_cosmic: 'Legendärer Kosmos',
  love_petal: 'Blütenblatt der Liebe',
  rose: 'Kristallrose',
  bouquet: 'Aurora-Blumenstrauß',
  crystal_heart: 'Kristallherz',
  eternal_rose: 'Ewige 3D-Rose',
  kitty_paw: 'Kätzchenpfote',
  bunny_hop: 'Schneehäschen',
  shiba_smile: 'Aurora-Shiba',
  white_pegasus: 'Wolken-Pegasus',
  boba_tea: 'Kristall-Boba',
  donut_glow: 'Regenbogen-Donut',
  ice_cream: 'Aurora-Eiscreme',
  royal_cake: 'Königlicher Kuchen',
  hover_board: 'Neon-Hoverboard',
  aurora_vespa: 'Leucht-Roller',
  cyber_sportscar: 'Cyber-Sportwagen',
  aurora_yacht: 'Kristall-Yacht',
  aurora_ring: 'Sternenring',
  prism_glasses: 'Prisma-Brille',
  diamond_tiara: 'Diamant-Tiara',
  emerald_necklace: 'Edelsteinkette',
  lightstick: 'Aurora-Leuchtstab',
  mic_neon: 'Studiomikrofon',
  dj_turntable: 'Aurora-DJ-Pult',
  concert_stage: 'Konzertbühne',
  magic_wand: 'Feenzauberstab',
  magic_star: 'Magischer Stern',
  rainbow_butterfly: 'Regenbogenschmetterling',
  phoenix: 'Goldener Phönix',
  dragon: 'Drache',
  royal_castle: 'Königsschloss',
  galaxy_ship: 'Galaktisches Raumschiff',
  aurora_throne: 'Aurora-Thron',
  celestial_wings: 'Goldene Galaxie-Flügel',
  cosmic_universe: 'Kosmisches Universum',
  supernova_crown: 'Supernova-Krone',
  infinite_galaxy: 'Unendliche Galaxie',
  magic_lex_eternity: 'Magic Lex Ewigkeit',
};

const GIFT_NAME_DE_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Aurora-Rose',
  'Love Aurora': 'Aurora-Herz',
  'Butterfly Aurora': 'Aurora-Schmetterling',
  'Shooting Star': 'Sternschnuppe',
  'Diamond Aurora': 'Aurora-Diamant',
  'Golden Crown': 'Goldene Krone',
  'Magic Unicorn': 'Magisches Einhorn',
  'Dragon Aurora': 'Aurora-Drache',
  'Space Rocket': 'Weltraumrakete',
  'Galaxy Universe': 'Galaxien-Universum',
  'Legendary Cosmic': 'Legendärer Kosmos',
  'Kelopak Cinta': 'Blütenblatt der Liebe',
  'Mawar Kristal': 'Kristallrose',
  'Buket Aurora': 'Aurora-Blumenstrauß',
  'Crystal Heart': 'Kristallherz',
  'Mawar Abadi 3D': 'Ewige 3D-Rose',
  'Tapak Kucing': 'Kätzchenpfote',
  'Kelinci Salju': 'Schneehäschen',
  'Shiba Aurora': 'Aurora-Shiba',
  'Pegasus Awan': 'Wolken-Pegasus',
  'Boba Kristal': 'Kristall-Boba',
  'Donat Pelangi': 'Regenbogen-Donut',
  'Es Krim Aurora': 'Aurora-Eiscreme',
  'Kue Istana': 'Königlicher Kuchen',
  'Hoverboard Neon': 'Neon-Hoverboard',
  'Skuter Cahaya': 'Leucht-Roller',
  'Sportscar Cyber': 'Cyber-Sportwagen',
  'Yacht Kristal': 'Kristall-Yacht',
  'Cincin Bintang': 'Sternenring',
  'Kacamata Prism': 'Prisma-Brille',
  'Tiara Berlian': 'Diamant-Tiara',
  'Kalung Permata': 'Edelsteinkette',
  'Lightstick Aurora': 'Aurora-Leuchtstab',
  'Mikrofon Studio': 'Studiomikrofon',
  'Konsol DJ Aurora': 'Aurora-DJ-Pult',
  'Panggung Konser': 'Konzertbühne',
  'Tongkat Peri': 'Feenzauberstab',
  'Magic Star': 'Magischer Stern',
  'Rainbow Butterfly': 'Regenbogenschmetterling',
  Phoenix: 'Goldener Phönix',
  Dragon: 'Drache',
  'Royal Castle': 'Königsschloss',
  'Galaxy Ship': 'Galaktisches Raumschiff',
  'Singgasana Aurora': 'Aurora-Thron',
  'Sayap Galaksi Emas': 'Goldene Galaxie-Flügel',
  'Cosmic Universe': 'Kosmisches Universum',
  'Mahkota Supernova': 'Supernova-Krone',
  'Infinite Galaxy': 'Unendliche Galaxie',
  'Magic Lex Eternity': 'Magic Lex Ewigkeit',
};

const GIFT_NAME_NL_BY_CODE: Record<string, string> = {
  rose_aurora: 'Aurora-roos',
  love_aurora: 'Aurora-hart',
  butterfly_aurora: 'Aurora-vlinder',
  shooting_star: 'Vallende ster',
  diamond_aurora: 'Aurora-diamant',
  golden_crown: 'Gouden kroon',
  magic_unicorn: 'Magische eenhoorn',
  dragon_aurora: 'Aurora-draak',
  space_rocket: 'Ruimteraket',
  galaxy_universe: 'Melkweg-universum',
  legendary_cosmic: 'Legendarische kosmos',
  love_petal: 'Liefdesblaadje',
  rose: 'Kristallen roos',
  bouquet: 'Aurora-boeket',
  crystal_heart: 'Kristallen hart',
  eternal_rose: 'Eeuwige 3D-roos',
  kitty_paw: 'Kittenpootje',
  bunny_hop: 'Sneeuwkonijntje',
  shiba_smile: 'Aurora-shiba',
  white_pegasus: 'Wolkenpegasus',
  boba_tea: 'Kristal-boba',
  donut_glow: 'Regenboogdonut',
  ice_cream: 'Aurora-ijsje',
  royal_cake: 'Koninklijke taart',
  hover_board: 'Neon-hoverboard',
  aurora_vespa: 'Lichtscooter',
  cyber_sportscar: 'Cyber-sportwagen',
  aurora_yacht: 'Kristaljacht',
  aurora_ring: 'Sterrenring',
  prism_glasses: 'Prismabril',
  diamond_tiara: 'Diamanten tiara',
  emerald_necklace: 'Edelsteenketting',
  lightstick: 'Aurora-lightstick',
  mic_neon: 'Studiomicrofoon',
  dj_turntable: 'Aurora-dj-set',
  concert_stage: 'Concertpodium',
  magic_wand: 'Feeënstafje',
  magic_star: 'Magische ster',
  rainbow_butterfly: 'Regenboogvlinder',
  phoenix: 'Gouden feniks',
  dragon: 'Draak',
  royal_castle: 'Koninklijk kasteel',
  galaxy_ship: 'Galactisch ruimteschip',
  aurora_throne: 'Aurora-troon',
  celestial_wings: 'Gouden Melkweg-vleugels',
  cosmic_universe: 'Kosmisch universum',
  supernova_crown: 'Supernova-kroon',
  infinite_galaxy: 'Oneindige Melkweg',
  magic_lex_eternity: 'Magic Lex Eeuwigheid',
};

const GIFT_NAME_NL_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Aurora-roos',
  'Love Aurora': 'Aurora-hart',
  'Butterfly Aurora': 'Aurora-vlinder',
  'Shooting Star': 'Vallende ster',
  'Diamond Aurora': 'Aurora-diamant',
  'Golden Crown': 'Gouden kroon',
  'Magic Unicorn': 'Magische eenhoorn',
  'Dragon Aurora': 'Aurora-draak',
  'Space Rocket': 'Ruimteraket',
  'Galaxy Universe': 'Melkweg-universum',
  'Legendary Cosmic': 'Legendarische kosmos',
  'Kelopak Cinta': 'Liefdesblaadje',
  'Mawar Kristal': 'Kristallen roos',
  'Buket Aurora': 'Aurora-boeket',
  'Crystal Heart': 'Kristallen hart',
  'Mawar Abadi 3D': 'Eeuwige 3D-roos',
  'Tapak Kucing': 'Kittenpootje',
  'Kelinci Salju': 'Sneeuwkonijntje',
  'Shiba Aurora': 'Aurora-shiba',
  'Pegasus Awan': 'Wolkenpegasus',
  'Boba Kristal': 'Kristal-boba',
  'Donat Pelangi': 'Regenboogdonut',
  'Es Krim Aurora': 'Aurora-ijsje',
  'Kue Istana': 'Koninklijke taart',
  'Hoverboard Neon': 'Neon-hoverboard',
  'Skuter Cahaya': 'Lichtscooter',
  'Sportscar Cyber': 'Cyber-sportwagen',
  'Yacht Kristal': 'Kristaljacht',
  'Cincin Bintang': 'Sterrenring',
  'Kacamata Prism': 'Prismabril',
  'Tiara Berlian': 'Diamanten tiara',
  'Kalung Permata': 'Edelsteenketting',
  'Lightstick Aurora': 'Aurora-lightstick',
  'Mikrofon Studio': 'Studiomicrofoon',
  'Konsol DJ Aurora': 'Aurora-dj-set',
  'Panggung Konser': 'Concertpodium',
  'Tongkat Peri': 'Feeënstafje',
  'Magic Star': 'Magische ster',
  'Rainbow Butterfly': 'Regenboogvlinder',
  Phoenix: 'Gouden feniks',
  Dragon: 'Draak',
  'Royal Castle': 'Koninklijk kasteel',
  'Galaxy Ship': 'Galactisch ruimteschip',
  'Singgasana Aurora': 'Aurora-troon',
  'Sayap Galaksi Emas': 'Gouden Melkweg-vleugels',
  'Cosmic Universe': 'Kosmisch universum',
  'Mahkota Supernova': 'Supernova-kroon',
  'Infinite Galaxy': 'Oneindige Melkweg',
  'Magic Lex Eternity': 'Magic Lex Eeuwigheid',
};

const GIFT_NAME_PL_BY_CODE: Record<string, string> = {
  rose_aurora: 'Róża Aurora',
  love_aurora: 'Serce Aurora',
  butterfly_aurora: 'Motyl Aurora',
  shooting_star: 'Spadająca gwiazda',
  diamond_aurora: 'Diament Aurora',
  golden_crown: 'Złota korona',
  magic_unicorn: 'Magiczny jednorożec',
  dragon_aurora: 'Smok Aurora',
  space_rocket: 'Rakieta kosmiczna',
  galaxy_universe: 'Galaktyczny wszechświat',
  legendary_cosmic: 'Legendarny kosmos',
  love_petal: 'Płatek miłości',
  rose: 'Kryształowa róża',
  bouquet: 'Bukiet Aurora',
  crystal_heart: 'Kryształowe serce',
  eternal_rose: 'Wieczna róża 3D',
  kitty_paw: 'Kocia łapka',
  bunny_hop: 'Śnieżny króliczek',
  shiba_smile: 'Aurora Shiba',
  white_pegasus: 'Pegaz z chmur',
  boba_tea: 'Kryształowa boba',
  donut_glow: 'Tęczowy pączek',
  ice_cream: 'Lody Aurora',
  royal_cake: 'Królewski tort',
  hover_board: 'Neonowy hoverboard',
  aurora_vespa: 'Świecąca hulajnoga',
  cyber_sportscar: 'Cyber auto sportowe',
  aurora_yacht: 'Kryształowy jacht',
  aurora_ring: 'Gwiezdny pierścionek',
  prism_glasses: 'Okulary pryzmatyczne',
  diamond_tiara: 'Diamentowa tiara',
  emerald_necklace: 'Naszyjnik z klejnotami',
  lightstick: 'Świecący pałeczka Aurora',
  mic_neon: 'Mikrofon studyjny',
  dj_turntable: 'Konsola DJ Aurora',
  concert_stage: 'Scena koncertowa',
  magic_wand: 'Różdżka wróżki',
  magic_star: 'Magiczna gwiazda',
  rainbow_butterfly: 'Tęczowy motyl',
  phoenix: 'Złoty feniks',
  dragon: 'Smok',
  royal_castle: 'Królewski zamek',
  galaxy_ship: 'Galaktyczny statek kosmiczny',
  aurora_throne: 'Tron Aurora',
  celestial_wings: 'Złote skrzydła galaktyki',
  cosmic_universe: 'Kosmiczny wszechświat',
  supernova_crown: 'Korona Supernova',
  infinite_galaxy: 'Nieskończona galaktyka',
  magic_lex_eternity: 'Magic Lex Wieczność',
};

const GIFT_NAME_PL_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Róża Aurora',
  'Love Aurora': 'Serce Aurora',
  'Butterfly Aurora': 'Motyl Aurora',
  'Shooting Star': 'Spadająca gwiazda',
  'Diamond Aurora': 'Diament Aurora',
  'Golden Crown': 'Złota korona',
  'Magic Unicorn': 'Magiczny jednorożec',
  'Dragon Aurora': 'Smok Aurora',
  'Space Rocket': 'Rakieta kosmiczna',
  'Galaxy Universe': 'Galaktyczny wszechświat',
  'Legendary Cosmic': 'Legendarny kosmos',
  'Kelopak Cinta': 'Płatek miłości',
  'Mawar Kristal': 'Kryształowa róża',
  'Buket Aurora': 'Bukiet Aurora',
  'Crystal Heart': 'Kryształowe serce',
  'Mawar Abadi 3D': 'Wieczna róża 3D',
  'Tapak Kucing': 'Kocia łapka',
  'Kelinci Salju': 'Śnieżny króliczek',
  'Shiba Aurora': 'Aurora Shiba',
  'Pegasus Awan': 'Pegaz z chmur',
  'Boba Kristal': 'Kryształowa boba',
  'Donat Pelangi': 'Tęczowy pączek',
  'Es Krim Aurora': 'Lody Aurora',
  'Kue Istana': 'Królewski tort',
  'Hoverboard Neon': 'Neonowy hoverboard',
  'Skuter Cahaya': 'Świecąca hulajnoga',
  'Sportscar Cyber': 'Cyber auto sportowe',
  'Yacht Kristal': 'Kryształowy jacht',
  'Cincin Bintang': 'Gwiezdny pierścionek',
  'Kacamata Prism': 'Okulary pryzmatyczne',
  'Tiara Berlian': 'Diamentowa tiara',
  'Kalung Permata': 'Naszyjnik z klejnotami',
  'Lightstick Aurora': 'Świecąca pałeczka Aurora',
  'Mikrofon Studio': 'Mikrofon studyjny',
  'Konsol DJ Aurora': 'Konsola DJ Aurora',
  'Panggung Konser': 'Scena koncertowa',
  'Tongkat Peri': 'Różdżka wróżki',
  'Magic Star': 'Magiczna gwiazda',
  'Rainbow Butterfly': 'Tęczowy motyl',
  Phoenix: 'Złoty feniks',
  Dragon: 'Smok',
  'Royal Castle': 'Królewski zamek',
  'Galaxy Ship': 'Galaktyczny statek kosmiczny',
  'Singgasana Aurora': 'Tron Aurora',
  'Sayap Galaksi Emas': 'Złote skrzydła galaktyki',
  'Cosmic Universe': 'Kosmiczny wszechświat',
  'Mahkota Supernova': 'Korona Supernova',
  'Infinite Galaxy': 'Nieskończona galaktyka',
  'Magic Lex Eternity': 'Magic Lex Wieczność',
};

const GIFT_NAME_FIL_BY_CODE: Record<string, string> = {
  rose_aurora: 'Rosas ng Aurora',
  love_aurora: 'Puso ng Aurora',
  butterfly_aurora: 'Paruparo ng Aurora',
  shooting_star: 'Bulalakaw',
  diamond_aurora: 'Diyamante ng Aurora',
  golden_crown: 'Gintong Korona',
  magic_unicorn: 'Mahikang Unicorn',
  dragon_aurora: 'Dragon ng Aurora',
  space_rocket: 'Raket sa Kalawakan',
  galaxy_universe: 'Sansinukob ng Galaksya',
  legendary_cosmic: 'Maalamat na Kosmiko',
  love_petal: 'Talulot ng Pag-ibig',
  rose: 'Kristal na Rosas',
  bouquet: 'Pumpong ng Aurora',
  crystal_heart: 'Kristal na Puso',
  eternal_rose: 'Walang-Hanggang Rosas 3D',
  kitty_paw: 'Paa ng Kuting',
  bunny_hop: 'Koneho sa Niyebe',
  shiba_smile: 'Aurora Shiba',
  white_pegasus: 'Pegasus sa Ulap',
  boba_tea: 'Kristal na Boba',
  donut_glow: 'Bahaghari Donut',
  ice_cream: 'Sorbetes ng Aurora',
  royal_cake: 'Kagandahang Keyk ng Palasyo',
  hover_board: 'Neon Hoverboard',
  aurora_vespa: 'Maliwanag na Iskuter',
  cyber_sportscar: 'Cyber Sportscar',
  aurora_yacht: 'Kristal na Yate',
  aurora_ring: 'Singsing ng Bituin',
  prism_glasses: 'Salamin na Prisma',
  diamond_tiara: 'Tiyarang Diyamante',
  emerald_necklace: 'Kuwintas ng Hiyas',
  lightstick: 'Aurora Lightstick',
  mic_neon: 'Mikropono sa Studio',
  dj_turntable: 'Aurora DJ Console',
  concert_stage: 'Entablado ng Konsyerto',
  magic_wand: 'Mahikang Baston ng Diwata',
  magic_star: 'Mahikang Bituin',
  rainbow_butterfly: 'Paruparong Bahaghari',
  phoenix: 'Gintong Phoenix',
  dragon: 'Dragon',
  royal_castle: 'Kastilyo ng Hari',
  galaxy_ship: 'Sasakyang Pangkalawakan ng Galaksya',
  aurora_throne: 'Trono ng Aurora',
  celestial_wings: 'Gintong Pakpak ng Galaksya',
  cosmic_universe: 'Kosmikong Sansinukob',
  supernova_crown: 'Korona ng Supernova',
  infinite_galaxy: 'Walang-Hanggang Galaksya',
  magic_lex_eternity: 'Magic Lex Walang Hanggan',
};

const GIFT_NAME_FIL_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Rosas ng Aurora',
  'Love Aurora': 'Puso ng Aurora',
  'Butterfly Aurora': 'Paruparo ng Aurora',
  'Shooting Star': 'Bulalakaw',
  'Diamond Aurora': 'Diyamante ng Aurora',
  'Golden Crown': 'Gintong Korona',
  'Magic Unicorn': 'Mahikang Unicorn',
  'Dragon Aurora': 'Dragon ng Aurora',
  'Space Rocket': 'Raket sa Kalawakan',
  'Galaxy Universe': 'Sansinukob ng Galaksya',
  'Legendary Cosmic': 'Maalamat na Kosmiko',
  'Kelopak Cinta': 'Talulot ng Pag-ibig',
  'Mawar Kristal': 'Kristal na Rosas',
  'Buket Aurora': 'Pumpong ng Aurora',
  'Crystal Heart': 'Kristal na Puso',
  'Mawar Abadi 3D': 'Walang-Hanggang Rosas 3D',
  'Tapak Kucing': 'Paa ng Kuting',
  'Kelinci Salju': 'Koneho sa Niyebe',
  'Shiba Aurora': 'Aurora Shiba',
  'Pegasus Awan': 'Pegasus sa Ulap',
  'Boba Kristal': 'Kristal na Boba',
  'Donat Pelangi': 'Bahaghari Donut',
  'Es Krim Aurora': 'Sorbetes ng Aurora',
  'Kue Istana': 'Keyk ng Palasyo',
  'Hoverboard Neon': 'Neon Hoverboard',
  'Skuter Cahaya': 'Maliwanag na Iskuter',
  'Sportscar Cyber': 'Cyber Sportscar',
  'Yacht Kristal': 'Kristal na Yate',
  'Cincin Bintang': 'Singsing ng Bituin',
  'Kacamata Prism': 'Salamin na Prisma',
  'Tiara Berlian': 'Tiyarang Diyamante',
  'Kalung Permata': 'Kuwintas ng Hiyas',
  'Lightstick Aurora': 'Aurora Lightstick',
  'Mikrofon Studio': 'Mikropono sa Studio',
  'Konsol DJ Aurora': 'Aurora DJ Console',
  'Panggung Konser': 'Entablado ng Konsyerto',
  'Tongkat Peri': 'Mahikang Baston ng Diwata',
  'Magic Star': 'Mahikang Bituin',
  'Rainbow Butterfly': 'Paruparong Bahaghari',
  Phoenix: 'Gintong Phoenix',
  Dragon: 'Dragon',
  'Royal Castle': 'Kastilyo ng Hari',
  'Galaxy Ship': 'Sasakyang Pangkalawakan ng Galaksya',
  'Singgasana Aurora': 'Trono ng Aurora',
  'Sayap Galaksi Emas': 'Gintong Pakpak ng Galaksya',
  'Cosmic Universe': 'Kosmikong Sansinukob',
  'Mahkota Supernova': 'Korona ng Supernova',
  'Infinite Galaxy': 'Walang-Hanggang Galaksya',
  'Magic Lex Eternity': 'Magic Lex Walang Hanggan',
};

const GIFT_NAME_MY_BY_CODE: Record<string, string> = {
  rose_aurora: 'Aurora နှင်းဆီ',
  love_aurora: 'Aurora အသည်းနှလုံး',
  butterfly_aurora: 'Aurora လိပ်ပြာ',
  shooting_star: 'ကြယ်ကြွေ',
  diamond_aurora: 'Aurora စိန်',
  golden_crown: 'ရွှေသရဖူ',
  magic_unicorn: 'မှော်ယူနီကွန်း',
  dragon_aurora: 'Aurora နဂါး',
  space_rocket: 'အာကာသ ဒုံးပျံ',
  galaxy_universe: 'ဂလက်ဆီ စကြဝဠာ',
  legendary_cosmic: 'ဒဏ္ဍာရီ စကြဝဠာ',
  love_petal: 'အချစ် ပန်းပွင့်ဖတ်',
  rose: 'ခရစ္စတယ် နှင်းဆီ',
  bouquet: 'Aurora ပန်းစည်း',
  crystal_heart: 'ခရစ္စတယ် နှလုံးသား',
  eternal_rose: 'ထာဝရ 3D နှင်းဆီ',
  kitty_paw: 'ကြောင်ခြေဖဝါး',
  bunny_hop: 'နှင်းယုန်',
  shiba_smile: 'Aurora ရှီဘာ',
  white_pegasus: 'တိမ်တိုက် ပီဂါဆပ်',
  boba_tea: 'ခရစ္စတယ် ဘိုဘာ',
  donut_glow: 'သက်တန့် ဒိုးနတ်',
  ice_cream: 'Aurora ရေခဲမုန့်',
  royal_cake: 'နန်းတော် ကိတ်မုန့်',
  hover_board: 'နီယွန် ဟိုဗာဘုတ်',
  aurora_vespa: 'အလင်း စကူတာ',
  cyber_sportscar: 'ဆိုက်ဘာ ပြိုင်ကား',
  aurora_yacht: 'ခရစ္စတယ် ရွက်လှေ',
  aurora_ring: 'ကြယ်လက်စွပ်',
  prism_glasses: 'ပရစ်ဇမ် မျက်မှန်',
  diamond_tiara: 'စိန်သရဖူ',
  emerald_necklace: 'ကျောက်မျက် လည်ဆွဲ',
  lightstick: 'Aurora မီးချောင်း',
  mic_neon: 'စတူဒီယို မိုက်ခရိုဖုန်း',
  dj_turntable: 'Aurora DJ စက်',
  concert_stage: 'ဖျော်ဖြေရေး စင်မြင့်',
  magic_wand: 'နတ်သမီး မှော်တုတ်ချောင်း',
  magic_star: 'မှော်ကြယ်',
  rainbow_butterfly: 'သက်တန့် လိပ်ပြာ',
  phoenix: 'ရွှေဖီးနစ်ငှက်',
  dragon: 'နဂါး',
  royal_castle: 'တော်ဝင် ရဲတိုက်',
  galaxy_ship: 'ဂလက်ဆီ အာကာသယာဉ်',
  aurora_throne: 'Aurora ပလ္လင်',
  celestial_wings: 'ရွှေဂလက်ဆီ အတောင်ပံ',
  cosmic_universe: 'စကြဝဠာ ကမ္ဘာ',
  supernova_crown: 'စူပါနိုဗာ သရဖူ',
  infinite_galaxy: 'အဆုံးမဲ့ ဂလက်ဆီ',
  magic_lex_eternity: 'Magic Lex ထာဝရ',
};

const GIFT_NAME_MY_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Aurora နှင်းဆီ',
  'Love Aurora': 'Aurora အသည်းနှလုံး',
  'Butterfly Aurora': 'Aurora လိပ်ပြာ',
  'Shooting Star': 'ကြယ်ကြွေ',
  'Diamond Aurora': 'Aurora စိန်',
  'Golden Crown': 'ရွှေသရဖူ',
  'Magic Unicorn': 'မှော်ယူနီကွန်း',
  'Dragon Aurora': 'Aurora နဂါး',
  'Space Rocket': 'အာကာသ ဒုံးပျံ',
  'Galaxy Universe': 'ဂလက်ဆီ စကြဝဠာ',
  'Legendary Cosmic': 'ဒဏ္ဍာရီ စကြဝဠာ',
  'Kelopak Cinta': 'အချစ် ပန်းပွင့်ဖတ်',
  'Mawar Kristal': 'ခရစ္စတယ် နှင်းဆီ',
  'Buket Aurora': 'Aurora ပန်းစည်း',
  'Crystal Heart': 'ခရစ္စတယ် နှလုံးသား',
  'Mawar Abadi 3D': 'ထာဝရ 3D နှင်းဆီ',
  'Tapak Kucing': 'ကြောင်ခြေဖဝါး',
  'Kelinci Salju': 'နှင်းယုန်',
  'Shiba Aurora': 'Aurora ရှီဘာ',
  'Pegasus Awan': 'တိမ်တိုက် ပီဂါဆပ်',
  'Boba Kristal': 'ခရစ္စတယ် ဘိုဘာ',
  'Donat Pelangi': 'သက်တန့် ဒိုးနတ်',
  'Es Krim Aurora': 'Aurora ရေခဲမုန့်',
  'Kue Istana': 'နန်းတော် ကိတ်မုန့်',
  'Hoverboard Neon': 'နီယွန် ဟိုဗာဘုတ်',
  'Skuter Cahaya': 'အလင်း စကူတာ',
  'Sportscar Cyber': 'ဆိုက်ဘာ ပြိုင်ကား',
  'Yacht Kristal': 'ခရစ္စတယ် ရွက်လှေ',
  'Cincin Bintang': 'ကြယ်လက်စွပ်',
  'Kacamata Prism': 'ပရစ်ဇမ် မျက်မှန်',
  'Tiara Berlian': 'စိန်သရဖူ',
  'Kalung Permata': 'ကျောက်မျက် လည်ဆွဲ',
  'Lightstick Aurora': 'Aurora မီးချောင်း',
  'Mikrofon Studio': 'စတူဒီယို မိုက်ခရိုဖုန်း',
  'Konsol DJ Aurora': 'Aurora DJ စက်',
  'Panggung Konser': 'ဖျော်ဖြေရေး စင်မြင့်',
  'Tongkat Peri': 'နတ်သမီး မှော်တုတ်ချောင်း',
  'Magic Star': 'မှော်ကြယ်',
  'Rainbow Butterfly': 'သက်တန့် လိပ်ပြာ',
  Phoenix: 'ရွှေဖီးနစ်ငှက်',
  Dragon: 'နဂါး',
  'Royal Castle': 'တော်ဝင် ရဲတိုက်',
  'Galaxy Ship': 'ဂလက်ဆီ အာကာသယာဉ်',
  'Singgasana Aurora': 'Aurora ပလ္လင်',
  'Sayap Galaksi Emas': 'ရွှေဂလက်ဆီ အတောင်ပံ',
  'Cosmic Universe': 'စကြဝဠာ ကမ္ဘာ',
  'Mahkota Supernova': 'စူပါနိုဗာ သရဖူ',
  'Infinite Galaxy': 'အဆုံးမဲ့ ဂလက်ဆီ',
  'Magic Lex Eternity': 'Magic Lex ထာဝရ',
};

const GIFT_NAME_KM_BY_CODE: Record<string, string> = {
  rose_aurora: 'ផ្កាកុលាប Aurora',
  love_aurora: 'បេះដូង Aurora',
  butterfly_aurora: 'មេអំបៅ Aurora',
  shooting_star: 'ផ្កាយដុះកន្ទុយ',
  diamond_aurora: 'ពេជ្រ Aurora',
  golden_crown: 'មកុដមាស',
  magic_unicorn: 'សេះស្នែងទិព្វ',
  dragon_aurora: 'នាគ Aurora',
  space_rocket: 'រ៉ុក្កែតអវកាស',
  galaxy_universe: 'ចក្រវាឡកាឡាក់ស៊ី',
  legendary_cosmic: 'ចក្រវាឡរឿងព្រេង',
  love_petal: 'ត្របកផ្កាស្នេហ៍',
  rose: 'ផ្កាកុលាបគ្រីស្តាល់',
  bouquet: 'បាច់ផ្កា Aurora',
  crystal_heart: 'បេះដូងគ្រីស្តាល់',
  eternal_rose: 'ផ្កាកុលាបអមតៈ 3D',
  kitty_paw: 'ជើងកូនឆ្មា',
  bunny_hop: 'ទន្សាយព្រិល',
  shiba_smile: 'Aurora ស៊ីបា',
  white_pegasus: 'សេះស្លាបពពក',
  boba_tea: 'បូបាគ្រីស្តាល់',
  donut_glow: 'ដូណាត់ឥន្ទធនូ',
  ice_cream: 'ការ៉េម Aurora',
  royal_cake: 'នំរាជវាំង',
  hover_board: 'Hoverboard នីអុង',
  aurora_vespa: 'ស្កូតឺពន្លឺ',
  cyber_sportscar: 'រថយន្តស្ព័រ Cyber',
  aurora_yacht: 'ទូកកប៉ាល់គ្រីស្តាល់',
  aurora_ring: 'ចិញ្ចៀនផ្កាយ',
  prism_glasses: 'វ៉ែនតាព្រីស',
  diamond_tiara: 'មកុដពេជ្រ',
  emerald_necklace: 'ខ្សែកត្បូង',
  lightstick: 'ដំបងភ្លើង Aurora',
  mic_neon: 'មីក្រូហ្វូនស្ទូឌីយោ',
  dj_turntable: 'ឧបករណ៍ DJ Aurora',
  concert_stage: 'ឆាកប្រគំតន្ត្រី',
  magic_wand: 'ដំបងវេទមន្តទេពអប្សរ',
  magic_star: 'ផ្កាយវេទមន្ត',
  rainbow_butterfly: 'មេអំបៅឥន្ទធនូ',
  phoenix: 'បក្សីភ្លើងមាស',
  dragon: 'នាគរាជ',
  royal_castle: 'ប្រាសាទរាជវាំង',
  galaxy_ship: 'យានអវកាសកាឡាក់ស៊ី',
  aurora_throne: 'រាជបល្ល័ង្ក Aurora',
  celestial_wings: 'ស្លាបកាឡាក់ស៊ីមាស',
  cosmic_universe: 'ចក្រវាឡមហិមា',
  supernova_crown: 'មកុដ Supernova',
  infinite_galaxy: 'កាឡាក់ស៊ីគ្មានទីបញ្ចប់',
  magic_lex_eternity: 'Magic Lex អមតៈ',
};

const GIFT_NAME_KM_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'ផ្កាកុលាប Aurora',
  'Love Aurora': 'បេះដូង Aurora',
  'Butterfly Aurora': 'មេអំបៅ Aurora',
  'Shooting Star': 'ផ្កាយដុះកន្ទុយ',
  'Diamond Aurora': 'ពេជ្រ Aurora',
  'Golden Crown': 'មកុដមាស',
  'Magic Unicorn': 'សេះស្នែងទិព្វ',
  'Dragon Aurora': 'នាគ Aurora',
  'Space Rocket': 'រ៉ុក្កែតអវកាស',
  'Galaxy Universe': 'ចក្រវាឡកាឡាក់ស៊ី',
  'Legendary Cosmic': 'ចក្រវាឡរឿងព្រេង',
  'Kelopak Cinta': 'ត្របកផ្កាស្នេហ៍',
  'Mawar Kristal': 'ផ្កាកុលាបគ្រីស្តាល់',
  'Buket Aurora': 'បាច់ផ្កា Aurora',
  'Crystal Heart': 'បេះដូងគ្រីស្តាល់',
  'Mawar Abadi 3D': 'ផ្កាកុលាបអមតៈ 3D',
  'Tapak Kucing': 'ជើងកូនឆ្មា',
  'Kelinci Salju': 'ទន្សាយព្រិល',
  'Shiba Aurora': 'Aurora ស៊ីបា',
  'Pegasus Awan': 'សេះស្លាបពពក',
  'Boba Kristal': 'បូបាគ្រីស្តាល់',
  'Donat Pelangi': 'ដូណាត់ឥន្ទធនូ',
  'Es Krim Aurora': 'ការ៉េម Aurora',
  'Kue Istana': 'នំរាជវាំង',
  'Hoverboard Neon': 'Hoverboard នីអុង',
  'Skuter Cahaya': 'ស្កូតឺពន្លឺ',
  'Sportscar Cyber': 'រថយន្តស្ព័រ Cyber',
  'Yacht Kristal': 'ទូកកប៉ាល់គ្រីស្តាល់',
  'Cincin Bintang': 'ចិញ្ចៀនផ្កាយ',
  'Kacamata Prism': 'វ៉ែនតាព្រីស',
  'Tiara Berlian': 'មកុដពេជ្រ',
  'Kalung Permata': 'ខ្សែកត្បូង',
  'Lightstick Aurora': 'ដំបងភ្លើង Aurora',
  'Mikrofon Studio': 'មីក្រូហ្វូនស្ទូឌីយោ',
  'Konsol DJ Aurora': 'ឧបករណ៍ DJ Aurora',
  'Panggung Konser': 'ឆាកប្រគំតន្ត្រី',
  'Tongkat Peri': 'ដំបងវេទមន្តទេពអប្សរ',
  'Magic Star': 'ផ្កាយវេទមន្ត',
  'Rainbow Butterfly': 'មេអំបៅឥន្ទធនូ',
  Phoenix: 'បក្សីភ្លើងមាស',
  Dragon: 'នាគរាជ',
  'Royal Castle': 'ប្រាសាទរាជវាំង',
  'Galaxy Ship': 'យានអវកាសកាឡាក់ស៊ី',
  'Singgasana Aurora': 'រាជបល្ល័ង្ក Aurora',
  'Sayap Galaksi Emas': 'ស្លាបកាឡាក់ស៊ីមាស',
  'Cosmic Universe': 'ចក្រវាឡមហិមា',
  'Mahkota Supernova': 'មកុដ Supernova',
  'Infinite Galaxy': 'កាឡាក់ស៊ីគ្មានទីបញ្ចប់',
  'Magic Lex Eternity': 'Magic Lex អមតៈ',
};

const GIFT_NAME_LO_BY_CODE: Record<string, string> = {
  rose_aurora: 'ດອກກຸຫຼາບ Aurora',
  love_aurora: 'ຫົວໃຈ Aurora',
  butterfly_aurora: 'ແມງກະເບື້ອ Aurora',
  shooting_star: 'ດາວຕົກ',
  diamond_aurora: 'ເພັດ Aurora',
  golden_crown: 'ມົງກຸດຄຳ',
  magic_unicorn: 'ຢູນິຄອນວິເສດ',
  dragon_aurora: 'ມັງກອນ Aurora',
  space_rocket: 'ຈະຫຼວດອະວະກາດ',
  galaxy_universe: 'ຈັກກະວານກາແລັກຊີ',
  legendary_cosmic: 'ຈັກກະວານລະດັບຕຳນານ',
  love_petal: 'ກີບດອກຮັກ',
  rose: 'ກຸຫຼາບຄຣິສຕັລ',
  bouquet: 'ຊໍ່ດອກໄມ້ Aurora',
  crystal_heart: 'ຫົວໃຈຄຣິສຕັລ',
  eternal_rose: 'ກຸຫຼາບອະມະຕະ 3D',
  kitty_paw: 'ຕີນແມວນ້ອຍ',
  bunny_hop: 'ກະຕ່າຍຫິມະ',
  shiba_smile: 'Aurora ຊິບະ',
  white_pegasus: 'ມ້າປີກເມກ',
  boba_tea: 'ໂບບາຄຣິສຕັລ',
  donut_glow: 'ໂດນັດສີຮຸ້ງ',
  ice_cream: 'ກະແລັມ Aurora',
  royal_cake: 'ເຄັກພະລາຊະວັງ',
  hover_board: 'ໂຮເວີບອດນີອອນ',
  aurora_vespa: 'ສະກູດເຕີແສງ',
  cyber_sportscar: 'ລົດສະປອດໄຊເບີ',
  aurora_yacht: 'ເຮືອຢອດຄຣິສຕັລ',
  aurora_ring: 'ແຫວນດວງດາວ',
  prism_glasses: 'ແວ່ນຕາປຣິຊຶມ',
  diamond_tiara: 'ມົງກຸດເພັດ',
  emerald_necklace: 'ສາຍຄໍອັນຍະມະນີ',
  lightstick: 'ແທ່ງໄຟ Aurora',
  mic_neon: 'ໄມໂຄຣໂຟນສະຕູດິໂອ',
  dj_turntable: 'ແທ່ນ DJ Aurora',
  concert_stage: 'ເວທີຄອນເສີດ',
  magic_wand: 'ໄມ້ກາຍະສິດນາງຟ້າ',
  magic_star: 'ດາວວິເສດ',
  rainbow_butterfly: 'ແມງກະເບື້ອສີຮຸ້ງ',
  phoenix: 'ນົກຟີນິກຄຳ',
  dragon: 'ມັງກອນ',
  royal_castle: 'ປາສາດພະລາຊະວັງ',
  galaxy_ship: 'ຍານອະວະກາດກາແລັກຊີ',
  aurora_throne: 'ບັນລັງ Aurora',
  celestial_wings: 'ປີກກາແລັກຊີຄຳ',
  cosmic_universe: 'ຈັກກະວານອັນຍິ່ງໃຫຍ່',
  supernova_crown: 'ມົງກຸດ Supernova',
  infinite_galaxy: 'ກາແລັກຊີບໍ່ມີທີ່ສິ້ນສຸດ',
  magic_lex_eternity: 'Magic Lex ນິລັນດອນ',
};

const GIFT_NAME_LO_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'ດອກກຸຫຼາບ Aurora',
  'Love Aurora': 'ຫົວໃຈ Aurora',
  'Butterfly Aurora': 'ແມງກະເບື້ອ Aurora',
  'Shooting Star': 'ດາວຕົກ',
  'Diamond Aurora': 'ເພັດ Aurora',
  'Golden Crown': 'ມົງກຸດຄຳ',
  'Magic Unicorn': 'ຢູນິຄອນວິເສດ',
  'Dragon Aurora': 'ມັງກອນ Aurora',
  'Space Rocket': 'ຈະຫຼວດອະວະກາດ',
  'Galaxy Universe': 'ຈັກກະວານກາແລັກຊີ',
  'Legendary Cosmic': 'ຈັກກະວານລະດັບຕຳນານ',
  'Kelopak Cinta': 'ກີບດອກຮັກ',
  'Mawar Kristal': 'ກຸຫຼາບຄຣິສຕັລ',
  'Buket Aurora': 'ຊໍ່ດອກໄມ້ Aurora',
  'Crystal Heart': 'ຫົວໃຈຄຣິສຕັລ',
  'Mawar Abadi 3D': 'ກຸຫຼາບອະມະຕະ 3D',
  'Tapak Kucing': 'ຕີນແມວນ້ອຍ',
  'Kelinci Salju': 'ກະຕ່າຍຫິມະ',
  'Shiba Aurora': 'Aurora ຊິບະ',
  'Pegasus Awan': 'ມ້າປີກເມກ',
  'Boba Kristal': 'ໂບບາຄຣິສຕັລ',
  'Donat Pelangi': 'ໂດນັດສີຮຸ້ງ',
  'Es Krim Aurora': 'ກະແລັມ Aurora',
  'Kue Istana': 'ເຄັກພະລາຊະວັງ',
  'Hoverboard Neon': 'ໂຮເວີບອດນີອອນ',
  'Skuter Cahaya': 'ສະກູດເຕີແສງ',
  'Sportscar Cyber': 'ລົດສະປອດໄຊເບີ',
  'Yacht Kristal': 'ເຮືອຢອດຄຣິສຕັລ',
  'Cincin Bintang': 'ແຫວນດວງດາວ',
  'Kacamata Prism': 'ແວ່ນຕາປຣິຊຶມ',
  'Tiara Berlian': 'ມົງກຸດເພັດ',
  'Kalung Permata': 'ສາຍຄໍອັນຍະມະນີ',
  'Lightstick Aurora': 'ແທ່ງໄຟ Aurora',
  'Mikrofon Studio': 'ໄມໂຄຣໂຟນສະຕູດິໂອ',
  'Konsol DJ Aurora': 'ແທ່ນ DJ Aurora',
  'Panggung Konser': 'ເວທີຄອນເສີດ',
  'Tongkat Peri': 'ໄມ້ກາຍະສິດນາງຟ້າ',
  'Magic Star': 'ດາວວິເສດ',
  'Rainbow Butterfly': 'ແມງກະເບື້ອສີຮຸ້ງ',
  Phoenix: 'ນົກຟີນິກຄຳ',
  Dragon: 'ມັງກອນ',
  'Royal Castle': 'ປາສາດພະລາຊະວັງ',
  'Galaxy Ship': 'ຍານອະວະກາດກາແລັກຊີ',
  'Singgasana Aurora': 'ບັນລັງ Aurora',
  'Sayap Galaksi Emas': 'ປີກກາແລັກຊີຄຳ',
  'Cosmic Universe': 'ຈັກກະວານອັນຍິ່ງໃຫຍ່',
  'Mahkota Supernova': 'ມົງກຸດ Supernova',
  'Infinite Galaxy': 'ກາແລັກຊີບໍ່ມີທີ່ສິ້ນສຸດ',
  'Magic Lex Eternity': 'Magic Lex ນິລັນດອນ',
};

const GIFT_NAME_NE_BY_CODE: Record<string, string> = {
  rose_aurora: 'Aurora गुलाफ',
  love_aurora: 'Aurora मुटु',
  butterfly_aurora: 'Aurora पुतली',
  shooting_star: 'खसेको तारा',
  diamond_aurora: 'Aurora हीरा',
  golden_crown: 'सुनौलो मुकुट',
  magic_unicorn: 'जादुई युनिकर्न',
  dragon_aurora: 'Aurora ड्रागन',
  space_rocket: 'अन्तरिक्ष रकेट',
  galaxy_universe: 'ग्यालेक्सी ब्रह्माण्ड',
  legendary_cosmic: 'लेजेन्डरी ब्रह्माण्ड',
  love_petal: 'प्रेमको पत्रदल',
  rose: 'क्रिस्टल गुलाफ',
  bouquet: 'Aurora गुच्छा',
  crystal_heart: 'क्रिस्टल मुटु',
  eternal_rose: 'अमर ३डी गुलाफ',
  kitty_paw: 'बिरालोको पञ्जा',
  bunny_hop: 'हिउँ खरायो',
  shiba_smile: 'Aurora शिबा',
  white_pegasus: 'बादल पेगासस',
  boba_tea: 'क्रिस्टल बोबा',
  donut_glow: 'इन्द्रेणी डोनट',
  ice_cream: 'Aurora आइसक्रिम',
  royal_cake: 'शाही केक',
  hover_board: 'नियोन होभरबोर्ड',
  aurora_vespa: 'उज्यालो स्कुटर',
  cyber_sportscar: 'साइबर स्पोर्ट्सकार',
  aurora_yacht: 'क्रिस्टल याट',
  aurora_ring: 'तारा औंठी',
  prism_glasses: 'प्रिज्म चस्मा',
  diamond_tiara: 'हीराको टियारा',
  emerald_necklace: 'रत्न हार',
  lightstick: 'Aurora लाइटस्टिक',
  mic_neon: 'स्टुडियो माइक्रोफोन',
  dj_turntable: 'Aurora DJ कन्सोल',
  concert_stage: 'कन्सर्ट मञ्च',
  magic_wand: 'परीको जादुई छडी',
  magic_star: 'जादुई तारा',
  rainbow_butterfly: 'इन्द्रेणी पुतली',
  phoenix: 'सुनौलो फिनिक्स',
  dragon: 'ड्रागन',
  royal_castle: 'शाही दरबार',
  galaxy_ship: 'ग्यालेक्सी अन्तरिक्ष यान',
  aurora_throne: 'Aurora सिंहासन',
  celestial_wings: 'सुनौलो ग्यालेक्सी पखेटा',
  cosmic_universe: 'विशाल ब्रह्माण्ड',
  supernova_crown: 'सुपरनोभा मुकुट',
  infinite_galaxy: 'अनन्त ग्यालेक्सी',
  magic_lex_eternity: 'Magic Lex अनन्त',
};

const GIFT_NAME_NE_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Aurora गुलाफ',
  'Love Aurora': 'Aurora मुटु',
  'Butterfly Aurora': 'Aurora पुतली',
  'Shooting Star': 'खसेको तारा',
  'Diamond Aurora': 'Aurora हीरा',
  'Golden Crown': 'सुनौलो मुकुट',
  'Magic Unicorn': 'जादुई युनिकर्न',
  'Dragon Aurora': 'Aurora ड्रागन',
  'Space Rocket': 'अन्तरिक्ष रकेट',
  'Galaxy Universe': 'ग्यालेक्सी ब्रह्माण्ड',
  'Legendary Cosmic': 'लेजेन्डरी ब्रह्माण्ड',
  'Kelopak Cinta': 'प्रेमको पत्रदल',
  'Mawar Kristal': 'क्रिस्टल गुलाफ',
  'Buket Aurora': 'Aurora गुच्छा',
  'Crystal Heart': 'क्रिस्टल मुटु',
  'Mawar Abadi 3D': 'अमर ३डी गुलाफ',
  'Tapak Kucing': 'बिरालोको पञ्जा',
  'Kelinci Salju': 'हिउँ खरायो',
  'Shiba Aurora': 'Aurora शिबा',
  'Pegasus Awan': 'बादल पेगासस',
  'Boba Kristal': 'क्रिस्टल बोबा',
  'Donat Pelangi': 'इन्द्रेणी डोनट',
  'Es Krim Aurora': 'Aurora आइसक्रिम',
  'Kue Istana': 'शाही केक',
  'Hoverboard Neon': 'नियोन होभरबोर्ड',
  'Skuter Cahaya': 'उज्यालो स्कुटर',
  'Sportscar Cyber': 'साइबर स्पोर्ट्सकार',
  'Yacht Kristal': 'क्रिस्टल याट',
  'Cincin Bintang': 'तारा औंठी',
  'Kacamata Prism': 'प्रिज्म चस्मा',
  'Tiara Berlian': 'हीराको टियारा',
  'Kalung Permata': 'रत्न हार',
  'Lightstick Aurora': 'Aurora लाइटस्टिक',
  'Mikrofon Studio': 'स्टुडियो माइक्रोफोन',
  'Konsol DJ Aurora': 'Aurora DJ कन्सोल',
  'Panggung Konser': 'कन्सर्ट मञ्च',
  'Tongkat Peri': 'परीको जादुई छडी',
  'Magic Star': 'जादुई तारा',
  'Rainbow Butterfly': 'इन्द्रेणी पुतली',
  Phoenix: 'सुनौलो फिनिक्स',
  Dragon: 'ड्रागन',
  'Royal Castle': 'शाही दरबार',
  'Galaxy Ship': 'ग्यालेक्सी अन्तरिक्ष यान',
  'Singgasana Aurora': 'Aurora सिंहासन',
  'Sayap Galaksi Emas': 'सुनौलो ग्यालेक्सी पखेटा',
  'Cosmic Universe': 'विशाल ब्रह्माण्ड',
  'Mahkota Supernova': 'सुपरनोभा मुकुट',
  'Infinite Galaxy': 'अनन्त ग्यालेक्सी',
  'Magic Lex Eternity': 'Magic Lex अनन्त',
};

const GIFT_NAME_SW_BY_CODE: Record<string, string> = {
  rose_aurora: 'Waridi la Aurora',
  love_aurora: 'Moyo wa Aurora',
  butterfly_aurora: 'Kipepeo wa Aurora',
  shooting_star: 'Nyota Inayoruka',
  diamond_aurora: 'Almasi ya Aurora',
  golden_crown: 'Taji la Dhahabu',
  magic_unicorn: 'Nyati wa Ajabu',
  dragon_aurora: 'Joka la Aurora',
  space_rocket: 'Roketi ya Angani',
  galaxy_universe: 'Ulimwengu wa Galaksi',
  legendary_cosmic: 'Nyota ya Hadithi',
  love_petal: 'Petali ya Upendo',
  rose: 'Waridi la Kioo',
  bouquet: 'Shada la Aurora',
  crystal_heart: 'Moyo wa Kioo',
  eternal_rose: 'Waridi la Milele 3D',
  kitty_paw: 'Kucha la Paka Mrembo',
  bunny_hop: 'Sungura wa Theluji',
  shiba_smile: 'Shiba wa Aurora',
  white_pegasus: 'Farasi wa Mawingu',
  boba_tea: 'Chai ya Kioo',
  donut_glow: 'Donati ya Upinde',
  ice_cream: 'Aiskrimu ya Aurora',
  royal_cake: 'Keki ya Kifalme',
  hover_board: 'Bodi ya Mwanga',
  aurora_vespa: 'Skuta ya Mwanga',
  cyber_sportscar: 'Gari la Michezo la Kifasihi',
  aurora_yacht: 'Mashua ya Kioo',
  aurora_ring: 'Pete ya Nyota',
  prism_glasses: 'Miwani ya Prism',
  diamond_tiara: 'Taji la Almasi',
  emerald_necklace: 'Mkufu wa Vito',
  lightstick: 'Fimbo ya Mwanga ya Aurora',
  mic_neon: 'Maikrofoni ya Studio',
  dj_turntable: 'Meza ya DJ ya Aurora',
  concert_stage: 'Jukwaa la Tamasha',
  magic_wand: 'Fimbo ya Uchawi',
  magic_star: 'Nyota ya Uchawi',
  rainbow_butterfly: 'Kipepeo wa Upinde',
  phoenix: 'Fenixi wa Dhahabu',
  dragon: 'Joka',
  royal_castle: 'Kasri la Kifalme',
  galaxy_ship: 'Meli ya Angani',
  aurora_throne: 'Kiti cha Enzi cha Aurora',
  celestial_wings: 'Mbawa za Dhahabu za Galaksi',
  cosmic_universe: 'Ulimwengu Mkuu',
  supernova_crown: 'Taji la Supernova',
  infinite_galaxy: 'Galaksi Isiyo na Mwisho',
  magic_lex_eternity: 'Magic Lex Milele',
};

const GIFT_NAME_SW_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Waridi la Aurora',
  'Love Aurora': 'Moyo wa Aurora',
  'Butterfly Aurora': 'Kipepeo wa Aurora',
  'Shooting Star': 'Nyota Inayoruka',
  'Diamond Aurora': 'Almasi ya Aurora',
  'Golden Crown': 'Taji la Dhahabu',
  'Magic Unicorn': 'Nyati wa Ajabu',
  'Dragon Aurora': 'Joka la Aurora',
  'Space Rocket': 'Roketi ya Angani',
  'Galaxy Universe': 'Ulimwengu wa Galaksi',
  'Legendary Cosmic': 'Nyota ya Hadithi',
  'Kelopak Cinta': 'Petali ya Upendo',
  'Mawar Kristal': 'Waridi la Kioo',
  'Buket Aurora': 'Shada la Aurora',
  'Crystal Heart': 'Moyo wa Kioo',
  'Mawar Abadi 3D': 'Waridi la Milele 3D',
  'Tapak Kucing': 'Kucha la Paka Mrembo',
  'Kelinci Salju': 'Sungura wa Theluji',
  'Shiba Aurora': 'Shiba wa Aurora',
  'Pegasus Awan': 'Farasi wa Mawingu',
  'Boba Kristal': 'Chai ya Kioo',
  'Donat Pelangi': 'Donati ya Upinde',
  'Es Krim Aurora': 'Aiskrimu ya Aurora',
  'Kue Istana': 'Keki ya Kifalme',
  'Hoverboard Neon': 'Bodi ya Mwanga',
  'Skuter Cahaya': 'Skuta ya Mwanga',
  'Sportscar Cyber': 'Gari la Michezo la Kifasihi',
  'Yacht Kristal': 'Mashua ya Kioo',
  'Cincin Bintang': 'Pete ya Nyota',
  'Kacamata Prism': 'Miwani ya Prism',
  'Tiara Berlian': 'Taji la Almasi',
  'Kalung Permata': 'Mkufu wa Vito',
  'Lightstick Aurora': 'Fimbo ya Mwanga ya Aurora',
  'Mikrofon Studio': 'Maikrofoni ya Studio',
  'Konsol DJ Aurora': 'Meza ya DJ ya Aurora',
  'Panggung Konser': 'Jukwaa la Tamasha',
  'Tongkat Peri': 'Fimbo ya Uchawi',
  'Magic Star': 'Nyota ya Uchawi',
  'Rainbow Butterfly': 'Kipepeo wa Upinde',
  Phoenix: 'Fenixi wa Dhahabu',
  Dragon: 'Joka',
  'Royal Castle': 'Kasri la Kifalme',
  'Galaxy Ship': 'Meli ya Angani',
  'Singgasana Aurora': 'Kiti cha Enzi cha Aurora',
  'Sayap Galaksi Emas': 'Mbawa za Dhahabu za Galaksi',
  'Cosmic Universe': 'Ulimwengu Mkuu',
  'Mahkota Supernova': 'Taji la Supernova',
  'Infinite Galaxy': 'Galaksi Isiyo na Mwisho',
  'Magic Lex Eternity': 'Magic Lex Milele',
};

const GIFT_NAME_PT_BY_CODE: Record<string, string> = {
  rose_aurora: 'Rosa Aurora',
  love_aurora: 'Coração Aurora',
  butterfly_aurora: 'Borboleta Aurora',
  shooting_star: 'Estrela Cadente',
  diamond_aurora: 'Diamante Aurora',
  golden_crown: 'Coroa Dourada',
  magic_unicorn: 'Unicórnio Mágico',
  dragon_aurora: 'Dragão Aurora',
  space_rocket: 'Foguetão Espacial',
  galaxy_universe: 'Universo Galáctico',
  legendary_cosmic: 'Cósmico Lendário',
  love_petal: 'Pétala de Amor',
  rose: 'Rosa de Cristal',
  bouquet: 'Ramo Aurora',
  crystal_heart: 'Coração de Cristal',
  eternal_rose: 'Rosa Eterna 3D',
  kitty_paw: 'Patinha de Gato',
  bunny_hop: 'Coelhinho da Neve',
  shiba_smile: 'Shiba Aurora',
  white_pegasus: 'Pégaso das Nuvens',
  boba_tea: 'Boba de Cristal',
  donut_glow: 'Donut Arco-Íris',
  ice_cream: 'Gelado Aurora',
  royal_cake: 'Bolo Real',
  hover_board: 'Hoverboard Néon',
  aurora_vespa: 'Trotinete de Luz',
  cyber_sportscar: 'Desportivo Cyber',
  aurora_yacht: 'Iate de Cristal',
  aurora_ring: 'Anel Estelar',
  prism_glasses: 'Óculos Prisma',
  diamond_tiara: 'Tiara de Diamantes',
  emerald_necklace: 'Colar de Gemas',
  lightstick: 'Bastão Luminoso Aurora',
  mic_neon: 'Microfone de Estúdio',
  dj_turntable: 'Mesa de DJ Aurora',
  concert_stage: 'Palco de Concerto',
  magic_wand: 'Varinha de Fada',
  magic_star: 'Estrela Mágica',
  rainbow_butterfly: 'Borboleta Arco-Íris',
  phoenix: 'Fénix Dourada',
  dragon: 'Dragão',
  royal_castle: 'Castelo Real',
  galaxy_ship: 'Nave Galáctica',
  aurora_throne: 'Trono Aurora',
  celestial_wings: 'Asas Douradas Galácticas',
  cosmic_universe: 'Universo Cósmico',
  supernova_crown: 'Coroa Supernova',
  infinite_galaxy: 'Galáxia Infinita',
  magic_lex_eternity: 'Magic Lex Eternidade',
};

const GIFT_NAME_PT_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Rosa Aurora',
  'Love Aurora': 'Coração Aurora',
  'Butterfly Aurora': 'Borboleta Aurora',
  'Shooting Star': 'Estrela Cadente',
  'Diamond Aurora': 'Diamante Aurora',
  'Golden Crown': 'Coroa Dourada',
  'Magic Unicorn': 'Unicórnio Mágico',
  'Dragon Aurora': 'Dragão Aurora',
  'Space Rocket': 'Foguetão Espacial',
  'Galaxy Universe': 'Universo Galáctico',
  'Legendary Cosmic': 'Cósmico Lendário',
  'Kelopak Cinta': 'Pétala de Amor',
  'Mawar Kristal': 'Rosa de Cristal',
  'Buket Aurora': 'Ramo Aurora',
  'Crystal Heart': 'Coração de Cristal',
  'Mawar Abadi 3D': 'Rosa Eterna 3D',
  'Tapak Kucing': 'Patinha de Gato',
  'Kelinci Salju': 'Coelhinho da Neve',
  'Shiba Aurora': 'Shiba Aurora',
  'Pegasus Awan': 'Pégaso das Nuvens',
  'Boba Kristal': 'Boba de Cristal',
  'Donat Pelangi': 'Donut Arco-Íris',
  'Es Krim Aurora': 'Gelado Aurora',
  'Kue Istana': 'Bolo Real',
  'Hoverboard Neon': 'Hoverboard Néon',
  'Skuter Cahaya': 'Trotinete de Luz',
  'Sportscar Cyber': 'Desportivo Cyber',
  'Yacht Kristal': 'Iate de Cristal',
  'Cincin Bintang': 'Anel Estelar',
  'Kacamata Prism': 'Óculos Prisma',
  'Tiara Berlian': 'Tiara de Diamantes',
  'Kalung Permata': 'Colar de Gemas',
  'Lightstick Aurora': 'Bastão Luminoso Aurora',
  'Mikrofon Studio': 'Microfone de Estúdio',
  'Konsol DJ Aurora': 'Mesa de DJ Aurora',
  'Panggung Konser': 'Palco de Concerto',
  'Tongkat Peri': 'Varinha de Fada',
  'Magic Star': 'Estrela Mágica',
  'Rainbow Butterfly': 'Borboleta Arco-Íris',
  Phoenix: 'Fénix Dourada',
  Dragon: 'Dragão',
  'Royal Castle': 'Castelo Real',
  'Galaxy Ship': 'Nave Galáctica',
  'Singgasana Aurora': 'Trono Aurora',
  'Sayap Galaksi Emas': 'Asas Douradas Galácticas',
  'Cosmic Universe': 'Universo Cósmico',
  'Mahkota Supernova': 'Coroa Supernova',
  'Infinite Galaxy': 'Galáxia Infinita',
  'Magic Lex Eternity': 'Magic Lex Eternidade',
};

const GIFT_NAME_TH_BY_CODE: Record<string, string> = {
  rose_aurora: 'กุหลาบ Aurora',
  love_aurora: 'หัวใจ Aurora',
  butterfly_aurora: 'ผีเสื้อ Aurora',
  shooting_star: 'ดาวตกประกายแสง',
  diamond_aurora: 'เพชร Aurora',
  golden_crown: 'มงกุฎทองคำ',
  magic_unicorn: 'ยูนิคอร์นเวทมนตร์',
  dragon_aurora: 'มังกร Aurora',
  space_rocket: 'จรวดอวกาศ',
  galaxy_universe: 'จักรวาลกาแล็กซี',
  legendary_cosmic: 'คอสมิกระดับตำนาน',
  love_petal: 'กลีบดอกไม้แห่งรัก',
  rose: 'กุหลาบคริสตัล',
  bouquet: 'ช่อดอกไม้ Aurora',
  crystal_heart: 'หัวใจคริสตัล',
  eternal_rose: 'กุหลาบนิรันดร์ 3D',
  kitty_paw: 'อุ้งเท้าน้องแมว',
  bunny_hop: 'กระต่ายหิมะ',
  shiba_smile: 'ชิบะ Aurora',
  white_pegasus: 'เพกาซัสแห่งเมฆา',
  boba_tea: 'ชานมไข่มุกคริสตัล',
  donut_glow: 'โดนัทสายรุ้ง',
  ice_cream: 'ไอศกรีม Aurora',
  royal_cake: 'เค้กพระราชวัง',
  hover_board: 'โฮเวอร์บอร์ดนีออน',
  aurora_vespa: 'สกู๊ตเตอร์แห่งแสง',
  cyber_sportscar: 'รถสปอร์ตไซเบอร์',
  aurora_yacht: 'เรือยอชต์คริสตัล',
  aurora_ring: 'แหวนดวงดาว',
  prism_glasses: 'แว่นตาปริซึม',
  diamond_tiara: 'รัดเกล้าเพชร',
  emerald_necklace: 'สร้อยคออัญมณี',
  lightstick: 'แท่งไฟ Aurora',
  mic_neon: 'ไมโครโฟนสตูดิโอ',
  dj_turntable: 'คอนโซลดีเจ Aurora',
  concert_stage: 'เวทีคอนเสิร์ต',
  magic_wand: 'คทานางฟ้า',
  magic_star: 'ดวงดาวเวทมนตร์',
  rainbow_butterfly: 'ผีเสื้อสายรุ้ง',
  phoenix: 'นกฟีนิกซ์ทองคำ',
  dragon: 'มังกร',
  royal_castle: 'ปราสาทราชวงศ์',
  galaxy_ship: 'ยานอวกาศกาแล็กซี',
  aurora_throne: 'บัลลังก์ Aurora',
  celestial_wings: 'ปีกกาแล็กซีทองคำ',
  cosmic_universe: 'จักรวาลคอสมิก',
  supernova_crown: 'มงกุฎซูเปอร์โนวา',
  infinite_galaxy: 'กาแล็กซีไร้ขีดจำกัด',
  magic_lex_eternity: 'Magic Lex นิรันดร์',
};

const GIFT_NAME_TH_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'กุหลาบ Aurora',
  'Love Aurora': 'หัวใจ Aurora',
  'Butterfly Aurora': 'ผีเสื้อ Aurora',
  'Shooting Star': 'ดาวตกประกายแสง',
  'Diamond Aurora': 'เพชร Aurora',
  'Golden Crown': 'มงกุฎทองคำ',
  'Magic Unicorn': 'ยูนิคอร์นเวทมนตร์',
  'Dragon Aurora': 'มังกร Aurora',
  'Space Rocket': 'จรวดอวกาศ',
  'Galaxy Universe': 'จักรวาลกาแล็กซี',
  'Legendary Cosmic': 'คอสมิกระดับตำนาน',
  'Kelopak Cinta': 'กลีบดอกไม้แห่งรัก',
  'Mawar Kristal': 'กุหลาบคริสตัล',
  'Buket Aurora': 'ช่อดอกไม้ Aurora',
  'Crystal Heart': 'หัวใจคริสตัล',
  'Mawar Abadi 3D': 'กุหลาบนิรันดร์ 3D',
  'Tapak Kucing': 'อุ้งเท้าน้องแมว',
  'Kelinci Salju': 'กระต่ายหิมะ',
  'Shiba Aurora': 'ชิบะ Aurora',
  'Pegasus Awan': 'เพกาซัสแห่งเมฆา',
  'Boba Kristal': 'ชานมไข่มุกคริสตัล',
  'Donat Pelangi': 'โดนัทสายรุ้ง',
  'Es Krim Aurora': 'ไอศกรีม Aurora',
  'Kue Istana': 'เค้กพระราชวัง',
  'Hoverboard Neon': 'โฮเวอร์บอร์ดนีออน',
  'Skuter Cahaya': 'สกู๊ตเตอร์แห่งแสง',
  'Sportscar Cyber': 'รถสปอร์ตไซเบอร์',
  'Yacht Kristal': 'เรือยอชต์คริสตัล',
  'Cincin Bintang': 'แหวนดวงดาว',
  'Kacamata Prism': 'แว่นตาปริซึม',
  'Tiara Berlian': 'รัดเกล้าเพชร',
  'Kalung Permata': 'สร้อยคออัญมณี',
  'Lightstick Aurora': 'แท่งไฟ Aurora',
  'Mikrofon Studio': 'ไมโครโฟนสตูดิโอ',
  'Konsol DJ Aurora': 'คอนโซลดีเจ Aurora',
  'Panggung Konser': 'เวทีคอนเสิร์ต',
  'Tongkat Peri': 'คทานางฟ้า',
  'Magic Star': 'ดวงดาวเวทมนตร์',
  'Rainbow Butterfly': 'ผีเสื้อสายรุ้ง',
  Phoenix: 'นกฟีนิกซ์ทองคำ',
  Dragon: 'มังกร',
  'Royal Castle': 'ปราสาทราชวงศ์',
  'Galaxy Ship': 'ยานอวกาศกาแล็กซี',
  'Singgasana Aurora': 'บัลลังก์ Aurora',
  'Sayap Galaksi Emas': 'ปีกกาแล็กซีทองคำ',
  'Cosmic Universe': 'จักรวาลคอสมิก',
  'Mahkota Supernova': 'มงกุฎซูเปอร์โนวา',
  'Infinite Galaxy': 'กาแล็กซีไร้ขีดจำกัด',
  'Magic Lex Eternity': 'Magic Lex นิรันดร์',
};

const GIFT_NAME_RU_BY_CODE: Record<string, string> = {
  rose_aurora: 'Роза Aurora',
  love_aurora: 'Сердце Aurora',
  butterfly_aurora: 'Бабочка Aurora',
  shooting_star: 'Падающая звезда',
  diamond_aurora: 'Бриллиант Aurora',
  golden_crown: 'Золотая корона',
  magic_unicorn: 'Волшебный единорог',
  dragon_aurora: 'Дракон Aurora',
  space_rocket: 'Космическая ракета',
  galaxy_universe: 'Галактическая вселенная',
  legendary_cosmic: 'Легендарный космос',
  love_petal: 'Лепесток любви',
  rose: 'Хрустальная роза',
  bouquet: 'Букет Aurora',
  crystal_heart: 'Хрустальное сердце',
  eternal_rose: 'Вечная роза 3D',
  kitty_paw: 'Кошачья лапка',
  bunny_hop: 'Снежный кролик',
  shiba_smile: 'Сиба Aurora',
  white_pegasus: 'Облачный пегас',
  boba_tea: 'Хрустальный бабл-ти',
  donut_glow: 'Радужный пончик',
  ice_cream: 'Мороженое Aurora',
  royal_cake: 'Королевский торт',
  hover_board: 'Неоновый ховерборд',
  aurora_vespa: 'Световой скутер',
  cyber_sportscar: 'Кибер-спорткар',
  aurora_yacht: 'Хрустальная яхта',
  aurora_ring: 'Звёздное кольцо',
  prism_glasses: 'Очки «Призма»',
  diamond_tiara: 'Бриллиантовая тиара',
  emerald_necklace: 'Ожерелье с самоцветами',
  lightstick: 'Световой жезл Aurora',
  mic_neon: 'Студийный микрофон',
  dj_turntable: 'DJ-пульт Aurora',
  concert_stage: 'Концертная сцена',
  magic_wand: 'Волшебная палочка феи',
  magic_star: 'Магическая звезда',
  rainbow_butterfly: 'Радужная бабочка',
  phoenix: 'Золотой феникс',
  dragon: 'Дракон',
  royal_castle: 'Королевский замок',
  galaxy_ship: 'Галактический корабль',
  aurora_throne: 'Трон Aurora',
  celestial_wings: 'Крылья золотой галактики',
  cosmic_universe: 'Космическая вселенная',
  supernova_crown: 'Корона Сверхновой',
  infinite_galaxy: 'Бесконечная галактика',
  magic_lex_eternity: 'Вечность Magic Lex',
};

const GIFT_NAME_RU_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Роза Aurora',
  'Love Aurora': 'Сердце Aurora',
  'Butterfly Aurora': 'Бабочка Aurora',
  'Shooting Star': 'Падающая звезда',
  'Diamond Aurora': 'Бриллиант Aurora',
  'Golden Crown': 'Золотая корона',
  'Magic Unicorn': 'Волшебный единорог',
  'Dragon Aurora': 'Дракон Aurora',
  'Space Rocket': 'Космическая ракета',
  'Galaxy Universe': 'Галактическая вселенная',
  'Legendary Cosmic': 'Легендарный космос',
  'Kelopak Cinta': 'Лепесток любви',
  'Mawar Kristal': 'Хрустальная роза',
  'Buket Aurora': 'Букет Aurora',
  'Crystal Heart': 'Хрустальное сердце',
  'Mawar Abadi 3D': 'Вечная роза 3D',
  'Tapak Kucing': 'Кошачья лапка',
  'Kelinci Salju': 'Снежный кролик',
  'Shiba Aurora': 'Сиба Aurora',
  'Pegasus Awan': 'Облачный пегас',
  'Boba Kristal': 'Хрустальный бабл-ти',
  'Donat Pelangi': 'Радужный пончик',
  'Es Krim Aurora': 'Мороженое Aurora',
  'Kue Istana': 'Королевский торт',
  'Hoverboard Neon': 'Неоновый ховерборд',
  'Skuter Cahaya': 'Световой скутер',
  'Sportscar Cyber': 'Кибер-спорткар',
  'Yacht Kristal': 'Хрустальная яхта',
  'Cincin Bintang': 'Звёздное кольцо',
  'Kacamata Prism': 'Очки «Призма»',
  'Tiara Berlian': 'Бриллиантовая тиара',
  'Kalung Permata': 'Ожерелье с самоцветами',
  'Lightstick Aurora': 'Световой жезл Aurora',
  'Mikrofon Studio': 'Студийный микрофон',
  'Konsol DJ Aurora': 'DJ-пульт Aurora',
  'Panggung Konser': 'Концертная сцена',
  'Tongkat Peri': 'Волшебная палочка феи',
  'Magic Star': 'Магическая звезда',
  'Rainbow Butterfly': 'Радужная бабочка',
  Phoenix: 'Золотой феникс',
  Dragon: 'Дракон',
  'Royal Castle': 'Королевский замок',
  'Galaxy Ship': 'Галактический корабль',
  'Singgasana Aurora': 'Трон Aurora',
  'Sayap Galaksi Emas': 'Крылья золотой галактики',
  'Cosmic Universe': 'Космическая вселенная',
  'Mahkota Supernova': 'Корона Сверхновой',
  'Infinite Galaxy': 'Бесконечная галактика',
  'Magic Lex Eternity': 'Вечность Magic Lex',
};

const GIFT_NAME_KO_BY_CODE: Record<string, string> = {
  rose_aurora: 'Aurora 장미',
  love_aurora: 'Aurora 하트',
  butterfly_aurora: 'Aurora 나비',
  shooting_star: '별똥별',
  diamond_aurora: 'Aurora 다이아몬드',
  golden_crown: '황금 왕관',
  magic_unicorn: '마법 유니콘',
  dragon_aurora: 'Aurora 드래곤',
  space_rocket: '우주 로켓',
  galaxy_universe: '은하계 우주',
  legendary_cosmic: '전설의 우주',
  love_petal: '사랑의 꽃잎',
  rose: '크리스탈 장미',
  bouquet: 'Aurora 꽃다발',
  crystal_heart: '크리스탈 하트',
  eternal_rose: '영원한 장미 3D',
  kitty_paw: '고양이 발바닥',
  bunny_hop: '눈토끼',
  shiba_smile: 'Aurora 시바견',
  white_pegasus: '구름 페가수스',
  boba_tea: '크리스탈 버블티',
  donut_glow: '무지개 도넛',
  ice_cream: 'Aurora 아이스크림',
  royal_cake: '로열 케이크',
  hover_board: '네온 호버보드',
  aurora_vespa: '라이트 스쿠터',
  cyber_sportscar: '사이버 스포츠카',
  aurora_yacht: '크리스탈 요트',
  aurora_ring: '별 반지',
  prism_glasses: '프리즘 선글라스',
  diamond_tiara: '다이아몬드 티아라',
  emerald_necklace: '보석 목걸이',
  lightstick: 'Aurora 응원봉',
  mic_neon: '스튜디오 마이크',
  dj_turntable: 'Aurora DJ 콘솔',
  concert_stage: '콘서트 무대',
  magic_wand: '요정의 마법봉',
  magic_star: '마법의 별',
  rainbow_butterfly: '무지개 나비',
  phoenix: '황금 불사조',
  dragon: '드래곤',
  royal_castle: '왕실의 성',
  galaxy_ship: '은하 우주선',
  aurora_throne: 'Aurora 왕좌',
  celestial_wings: '황금 은하 날개',
  cosmic_universe: '광활한 우주',
  supernova_crown: '초신성 왕관',
  infinite_galaxy: '무한 은하',
  magic_lex_eternity: '영원한 Magic Lex',
};

const GIFT_NAME_KO_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Aurora 장미',
  'Love Aurora': 'Aurora 하트',
  'Butterfly Aurora': 'Aurora 나비',
  'Shooting Star': '별똥별',
  'Diamond Aurora': 'Aurora 다이아몬드',
  'Golden Crown': '황금 왕관',
  'Magic Unicorn': '마법 유니콘',
  'Dragon Aurora': 'Aurora 드래곤',
  'Space Rocket': '우주 로켓',
  'Galaxy Universe': '은하계 우주',
  'Legendary Cosmic': '전설의 우주',
  'Kelopak Cinta': '사랑의 꽃잎',
  'Mawar Kristal': '크리스탈 장미',
  'Buket Aurora': 'Aurora 꽃다발',
  'Crystal Heart': '크리스탈 하트',
  'Mawar Abadi 3D': '영원한 장미 3D',
  'Tapak Kucing': '고양이 발바닥',
  'Kelinci Salju': '눈토끼',
  'Shiba Aurora': 'Aurora 시바견',
  'Pegasus Awan': '구름 페가수스',
  'Boba Kristal': '크리스탈 버블티',
  'Donat Pelangi': '무지개 도넛',
  'Es Krim Aurora': 'Aurora 아이스크림',
  'Kue Istana': '로열 케이크',
  'Hoverboard Neon': '네온 호버보드',
  'Skuter Cahaya': '라이트 스쿠터',
  'Sportscar Cyber': '사이버 스포츠카',
  'Yacht Kristal': '크리스탈 요트',
  'Cincin Bintang': '별 반지',
  'Kacamata Prism': '프리즘 선글라스',
  'Tiara Berlian': '다이아몬드 티아라',
  'Kalung Permata': '보석 목걸이',
  'Lightstick Aurora': 'Aurora 응원봉',
  'Mikrofon Studio': '스튜디오 마이크',
  'Konsol DJ Aurora': 'Aurora DJ 콘솔',
  'Panggung Konser': '콘서트 무대',
  'Tongkat Peri': '요정의 마법봉',
  'Magic Star': '마법의 별',
  'Rainbow Butterfly': '무지개 나비',
  Phoenix: '황금 불사조',
  Dragon: '드래곤',
  'Royal Castle': '왕실의 성',
  'Galaxy Ship': '은하 우주선',
  'Singgasana Aurora': 'Aurora 왕좌',
  'Sayap Galaksi Emas': '황금 은하 날개',
  'Cosmic Universe': '광활한 우주',
  'Mahkota Supernova': '초신성 왕관',
  'Infinite Galaxy': '무한 은하',
  'Magic Lex Eternity': '영원한 Magic Lex',
};

const GIFT_NAME_TR_BY_CODE: Record<string, string> = {
  rose_aurora: 'Aurora Gülü',
  love_aurora: 'Aurora Kalbi',
  butterfly_aurora: 'Aurora Kelebeği',
  shooting_star: 'Kayan Yıldız',
  diamond_aurora: 'Aurora Elması',
  golden_crown: 'Altın Taç',
  magic_unicorn: 'Sihirli Tekboynuz',
  dragon_aurora: 'Aurora Ejderhası',
  space_rocket: 'Uzay Roketi',
  galaxy_universe: 'Galaksi Evreni',
  legendary_cosmic: 'Efsanevi Kozmos',
  love_petal: 'Aşk Yaprağı',
  rose: 'Kristal Gül',
  bouquet: 'Aurora Buketi',
  crystal_heart: 'Kristal Kalp',
  eternal_rose: 'Sonsuz Gül 3D',
  kitty_paw: 'Kedi Patisi',
  bunny_hop: 'Kar Tavşanı',
  shiba_smile: 'Aurora Shiba',
  white_pegasus: 'Bulut Pegasus',
  boba_tea: 'Kristal Boba Çayı',
  donut_glow: 'Gökkuşağı Donut',
  ice_cream: 'Aurora Dondurma',
  royal_cake: 'Kraliyet Pastası',
  hover_board: 'Neon Uçan Kaykay',
  aurora_vespa: 'Işıklı Skuter',
  cyber_sportscar: 'Siber Spor Araba',
  aurora_yacht: 'Kristal Yat',
  aurora_ring: 'Yıldız Yüzük',
  prism_glasses: 'Prizma Güneş Gözlüğü',
  diamond_tiara: 'Elmas Taç',
  emerald_necklace: 'Mücevher Kolye',
  lightstick: 'Aurora Işık Çubuğu',
  mic_neon: 'Stüdyo Mikrofonu',
  dj_turntable: 'Aurora DJ Konsolu',
  concert_stage: 'Konser Sahnesi',
  magic_wand: 'Peri Asası',
  magic_star: 'Sihirli Yıldız',
  rainbow_butterfly: 'Gökkuşağı Kelebeği',
  phoenix: 'Altın Anka Kuşu',
  dragon: 'Ejderha',
  royal_castle: 'Kraliyet Şatosu',
  galaxy_ship: 'Galaksi Gemisi',
  aurora_throne: 'Aurora Tahtı',
  celestial_wings: 'Altın Galaksi Kanatları',
  cosmic_universe: 'Kozmik Evren',
  supernova_crown: 'Süpernova Tacı',
  infinite_galaxy: 'Sonsuz Galaksi',
  magic_lex_eternity: 'Sonsuz Magic Lex',
};

const GIFT_NAME_TR_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Aurora Gülü',
  'Love Aurora': 'Aurora Kalbi',
  'Butterfly Aurora': 'Aurora Kelebeği',
  'Shooting Star': 'Kayan Yıldız',
  'Diamond Aurora': 'Aurora Elması',
  'Golden Crown': 'Altın Taç',
  'Magic Unicorn': 'Sihirli Tekboynuz',
  'Dragon Aurora': 'Aurora Ejderhası',
  'Space Rocket': 'Uzay Roketi',
  'Galaxy Universe': 'Galaksi Evreni',
  'Legendary Cosmic': 'Efsanevi Kozmos',
  'Kelopak Cinta': 'Aşk Yaprağı',
  'Mawar Kristal': 'Kristal Gül',
  'Buket Aurora': 'Aurora Buketi',
  'Crystal Heart': 'Kristal Kalp',
  'Mawar Abadi 3D': 'Sonsuz Gül 3D',
  'Tapak Kucing': 'Kedi Patisi',
  'Kelinci Salju': 'Kar Tavşanı',
  'Shiba Aurora': 'Aurora Shiba',
  'Pegasus Awan': 'Bulut Pegasus',
  'Boba Kristal': 'Kristal Boba Çayı',
  'Donat Pelangi': 'Gökkuşağı Donut',
  'Es Krim Aurora': 'Aurora Dondurma',
  'Kue Istana': 'Kraliyet Pastası',
  'Hoverboard Neon': 'Neon Uçan Kaykay',
  'Skuter Cahaya': 'Işıklı Skuter',
  'Sportscar Cyber': 'Siber Spor Araba',
  'Yacht Kristal': 'Kristal Yat',
  'Cincin Bintang': 'Yıldız Yüzük',
  'Kacamata Prism': 'Prizma Güneş Gözlüğü',
  'Tiara Berlian': 'Elmas Taç',
  'Kalung Permata': 'Mücevher Kolye',
  'Lightstick Aurora': 'Aurora Işık Çubuğu',
  'Mikrofon Studio': 'Stüdyo Mikrofonu',
  'Konsol DJ Aurora': 'Aurora DJ Konsolu',
  'Panggung Konser': 'Konser Sahnesi',
  'Tongkat Peri': 'Peri Asası',
  'Magic Star': 'Sihirli Yıldız',
  'Rainbow Butterfly': 'Gökkuşağı Kelebeği',
  Phoenix: 'Altın Anka Kuşu',
  Dragon: 'Ejderha',
  'Royal Castle': 'Kraliyet Şatosu',
  'Galaxy Ship': 'Galaksi Gemisi',
  'Singgasana Aurora': 'Aurora Tahtı',
  'Sayap Galaksi Emas': 'Altın Galaksi Kanatları',
  'Cosmic Universe': 'Kozmik Evren',
  'Mahkota Supernova': 'Süpernova Tacı',
  'Infinite Galaxy': 'Sonsuz Galaksi',
  'Magic Lex Eternity': 'Sonsuz Magic Lex',
};

const GIFT_NAME_JA_BY_CODE: Record<string, string> = {
  rose_aurora: 'Aurora ローズ',
  love_aurora: 'Aurora ハート',
  butterfly_aurora: 'Aurora バタフライ',
  shooting_star: '流れ星',
  diamond_aurora: 'Aurora ダイヤモンド',
  golden_crown: '黄金の王冠',
  magic_unicorn: 'マジックユニコーン',
  dragon_aurora: 'Aurora ドラゴン',
  space_rocket: '宇宙ロケット',
  galaxy_universe: '銀河ユニバース',
  legendary_cosmic: 'レジェンドコズミック',
  love_petal: '愛の花びら',
  rose: 'クリスタルローズ',
  bouquet: 'Aurora ブーケ',
  crystal_heart: 'クリスタルハート',
  eternal_rose: '永遠のバラ 3D',
  kitty_paw: 'ねこ肉球',
  bunny_hop: '雪うさぎ',
  shiba_smile: 'Aurora 柴犬',
  white_pegasus: '雲のペガサス',
  boba_tea: 'クリスタルタピオカ',
  donut_glow: 'レインボードーナツ',
  ice_cream: 'Aurora アイスクリーム',
  royal_cake: 'ロイヤルケーキ',
  hover_board: 'ネオンホバーボード',
  aurora_vespa: 'ライトスクーター',
  cyber_sportscar: 'サイバースポーツカー',
  aurora_yacht: 'クリスタルヨット',
  aurora_ring: '星の指輪',
  prism_glasses: 'プリズムサングラス',
  diamond_tiara: 'ダイヤのティアラ',
  emerald_necklace: '宝石のネックレス',
  lightstick: 'Aurora ペンライト',
  mic_neon: 'スタジオマイク',
  dj_turntable: 'Aurora DJ コンソール',
  concert_stage: 'コンサートステージ',
  magic_wand: '妖精の杖',
  magic_star: '魔法の星',
  rainbow_butterfly: '虹の蝶',
  phoenix: '黄金の不死鳥',
  dragon: 'ドラゴン',
  royal_castle: '王国の城',
  galaxy_ship: '銀河宇宙船',
  aurora_throne: 'Aurora の玉座',
  celestial_wings: '黄金銀河の翼',
  cosmic_universe: 'コズミックユニバース',
  supernova_crown: '超新星の王冠',
  infinite_galaxy: '無限の銀河',
  magic_lex_eternity: '永遠の Magic Lex',
};

const GIFT_NAME_JA_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Aurora ローズ',
  'Love Aurora': 'Aurora ハート',
  'Butterfly Aurora': 'Aurora バタフライ',
  'Shooting Star': '流れ星',
  'Diamond Aurora': 'Aurora ダイヤモンド',
  'Golden Crown': '黄金の王冠',
  'Magic Unicorn': 'マジックユニコーン',
  'Dragon Aurora': 'Aurora ドラゴン',
  'Space Rocket': '宇宙ロケット',
  'Galaxy Universe': '銀河ユニバース',
  'Legendary Cosmic': 'レジェンドコズミック',
  'Kelopak Cinta': '愛の花びら',
  'Mawar Kristal': 'クリスタルローズ',
  'Buket Aurora': 'Aurora ブーケ',
  'Crystal Heart': 'クリスタルハート',
  'Mawar Abadi 3D': '永遠のバラ 3D',
  'Tapak Kucing': 'ねこ肉球',
  'Kelinci Salju': '雪うさぎ',
  'Shiba Aurora': 'Aurora 柴犬',
  'Pegasus Awan': '雲のペガサス',
  'Boba Kristal': 'クリスタルタピオカ',
  'Donat Pelangi': 'レインボードーナツ',
  'Es Krim Aurora': 'Aurora アイスクリーム',
  'Kue Istana': 'ロイヤルケーキ',
  'Hoverboard Neon': 'ネオンホバーボード',
  'Skuter Cahaya': 'ライトスクーター',
  'Sportscar Cyber': 'サイバースポーツカー',
  'Yacht Kristal': 'クリスタルヨット',
  'Cincin Bintang': '星の指輪',
  'Kacamata Prism': 'プリズムサングラス',
  'Tiara Berlian': 'ダイヤのティアラ',
  'Kalung Permata': '宝石のネックレス',
  'Lightstick Aurora': 'Aurora ペンライト',
  'Mikrofon Studio': 'スタジオマイク',
  'Konsol DJ Aurora': 'Aurora DJ コンソール',
  'Panggung Konser': 'コンサートステージ',
  'Tongkat Peri': '妖精の杖',
  'Magic Star': '魔法の星',
  'Rainbow Butterfly': '虹の蝶',
  Phoenix: '黄金の不死鳥',
  Dragon: 'ドラゴン',
  'Royal Castle': '王国の城',
  'Galaxy Ship': '銀河宇宙船',
  'Singgasana Aurora': 'Aurora の玉座',
  'Sayap Galaksi Emas': '黄金銀河の翼',
  'Cosmic Universe': 'コズミックユニバース',
  'Mahkota Supernova': '超新星の王冠',
  'Infinite Galaxy': '無限の銀河',
  'Magic Lex Eternity': '永遠の Magic Lex',
};

const GIFT_NAME_VI_BY_CODE: Record<string, string> = {
  rose_aurora: 'Hoa hồng Aurora',
  love_aurora: 'Trái tim Aurora',
  butterfly_aurora: 'Bướm Aurora',
  shooting_star: 'Sao băng',
  diamond_aurora: 'Kim cương Aurora',
  golden_crown: 'Vương miện vàng',
  magic_unicorn: 'Kỳ lân phép thuật',
  dragon_aurora: 'Rồng Aurora',
  space_rocket: 'Tên lửa vũ trụ',
  galaxy_universe: 'Vũ trụ thiên hà',
  legendary_cosmic: 'Vũ trụ huyền thoại',
  love_petal: 'Cánh hoa tình yêu',
  rose: 'Hoa hồng pha lê',
  bouquet: 'Bó hoa Aurora',
  crystal_heart: 'Trái tim pha lê',
  eternal_rose: 'Hoa hồng vĩnh cửu 3D',
  kitty_paw: 'Bàn chân mèo',
  bunny_hop: 'Thỏ tuyết',
  shiba_smile: 'Chó Shiba Aurora',
  white_pegasus: 'Thiên mã mây trắng',
  boba_tea: 'Trà sữa trân châu pha lê',
  donut_glow: 'Bánh Donut cầu vồng',
  ice_cream: 'Kem Aurora',
  royal_cake: 'Bánh kem hoàng gia',
  hover_board: 'Ván trượt bay Neon',
  aurora_vespa: 'Xe tay ga ánh sáng',
  cyber_sportscar: 'Siêu xe thể thao Cyber',
  aurora_yacht: 'Du thuyền pha lê',
  aurora_ring: 'Nhẫn ngôi sao',
  prism_glasses: 'Kính râm lăng kính',
  diamond_tiara: 'Vương miện kim cương',
  emerald_necklace: 'Vòng cổ đá quý',
  lightstick: 'Gậy cổ vũ Aurora',
  mic_neon: 'Micro phòng thu',
  dj_turntable: 'Bàn DJ Aurora',
  concert_stage: 'Sân khấu hòa nhạc',
  magic_wand: 'Đũa phép tiên nữ',
  magic_star: 'Ngôi sao phép thuật',
  rainbow_butterfly: 'Bướm cầu vồng',
  phoenix: 'Phượng hoàng vàng',
  dragon: 'Rồng thiêng',
  royal_castle: 'Lâu đài hoàng gia',
  galaxy_ship: 'Phi thuyền thiên hà',
  aurora_throne: 'Ngai vàng Aurora',
  celestial_wings: 'Đôi cánh thiên hà vàng',
  cosmic_universe: 'Vũ trụ bao la',
  supernova_crown: 'Vương miện siêu tân tinh',
  infinite_galaxy: 'Thiên hà vô tận',
  magic_lex_eternity: 'Magic Lex vĩnh cửu',
};

const GIFT_NAME_VI_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Hoa hồng Aurora',
  'Love Aurora': 'Trái tim Aurora',
  'Butterfly Aurora': 'Bướm Aurora',
  'Shooting Star': 'Sao băng',
  'Diamond Aurora': 'Kim cương Aurora',
  'Golden Crown': 'Vương miện vàng',
  'Magic Unicorn': 'Kỳ lân phép thuật',
  'Dragon Aurora': 'Rồng Aurora',
  'Space Rocket': 'Tên lửa vũ trụ',
  'Galaxy Universe': 'Vũ trụ thiên hà',
  'Legendary Cosmic': 'Vũ trụ huyền thoại',
  'Kelopak Cinta': 'Cánh hoa tình yêu',
  'Mawar Kristal': 'Hoa hồng pha lê',
  'Buket Aurora': 'Bó hoa Aurora',
  'Crystal Heart': 'Trái tim pha lê',
  'Mawar Abadi 3D': 'Hoa hồng vĩnh cửu 3D',
  'Tapak Kucing': 'Bàn chân mèo',
  'Kelinci Salju': 'Thỏ tuyết',
  'Shiba Aurora': 'Chó Shiba Aurora',
  'Pegasus Awan': 'Thiên mã mây trắng',
  'Boba Kristal': 'Trà sữa trân châu pha lê',
  'Donat Pelangi': 'Bánh Donut cầu vồng',
  'Es Krim Aurora': 'Kem Aurora',
  'Kue Istana': 'Bánh kem hoàng gia',
  'Hoverboard Neon': 'Ván trượt bay Neon',
  'Skuter Cahaya': 'Xe tay ga ánh sáng',
  'Sportscar Cyber': 'Siêu xe thể thao Cyber',
  'Yacht Kristal': 'Du thuyền pha lê',
  'Cincin Bintang': 'Nhẫn ngôi sao',
  'Kacamata Prism': 'Kính râm lăng kính',
  'Tiara Berlian': 'Vương miện kim cương',
  'Kalung Permata': 'Vòng cổ đá quý',
  'Lightstick Aurora': 'Gậy cổ vũ Aurora',
  'Mikrofon Studio': 'Micro phòng thu',
  'Konsol DJ Aurora': 'Bàn DJ Aurora',
  'Panggung Konser': 'Sân khấu hòa nhạc',
  'Tongkat Peri': 'Đũa phép tiên nữ',
  'Magic Star': 'Ngôi sao phép thuật',
  'Rainbow Butterfly': 'Bướm cầu vồng',
  Phoenix: 'Phượng hoàng vàng',
  Dragon: 'Rồng thiêng',
  'Royal Castle': 'Lâu đài hoàng gia',
  'Galaxy Ship': 'Phi thuyền thiên hà',
  'Singgasana Aurora': 'Ngai vàng Aurora',
  'Sayap Galaksi Emas': 'Đôi cánh thiên hà vàng',
  'Cosmic Universe': 'Vũ trụ bao la',
  'Mahkota Supernova': 'Vương miện siêu tân tinh',
  'Infinite Galaxy': 'Thiên hà vô tận',
  'Magic Lex Eternity': 'Magic Lex vĩnh cửu',
};

const GIFT_NAME_BN_BY_CODE: Record<string, string> = {
  rose_aurora: 'Aurora গোলাপ',
  love_aurora: 'Aurora ভালোবাসা',
  butterfly_aurora: 'Aurora প্রজাপতি',
  shooting_star: 'উল্কাপিণ্ড',
  diamond_aurora: 'Aurora হীরা',
  golden_crown: 'সোনালী মুকুট',
  magic_unicorn: 'জাদুকরী ইউনিকর্ন',
  dragon_aurora: 'Aurora ড্রাগন',
  space_rocket: 'মহাকাশ রকেট',
  galaxy_universe: 'গ্যালাক্সি মহাবিশ্ব',
  legendary_cosmic: 'কিংবদন্তি মহাজাগতিক',
  love_petal: 'ভালোবাসার পাপড়ি',
  rose: 'ক্রিস্টাল গোলাপ',
  bouquet: 'Aurora ফুলের তোড়া',
  crystal_heart: 'ক্রিস্টাল হৃদয়',
  eternal_rose: 'অমর গোলাপ 3D',
  kitty_paw: 'বিড়ালের থাবা',
  bunny_hop: 'তুষার খরগোশ',
  shiba_smile: 'Aurora শিবা',
  white_pegasus: 'মেঘের পেগাসাস',
  boba_tea: 'ক্রিস্টাল বোবা চা',
  donut_glow: 'রংধনু ডোনাট',
  ice_cream: 'Aurora আইসক্রিম',
  royal_cake: 'রাজকীয় কেক',
  hover_board: 'নিয়ন হোভারবোর্ড',
  aurora_vespa: 'আলোর স্কুটার',
  cyber_sportscar: 'সাইবার স্পোর্টস কার',
  aurora_yacht: 'ক্রিস্টাল ইয়ট',
  aurora_ring: 'তারার আংটি',
  prism_glasses: 'প্রিজম রোদচশমা',
  diamond_tiara: 'হীরার টিয়ারা',
  emerald_necklace: 'রত্নের হার',
  lightstick: 'Aurora লাইটস্টিক',
  mic_neon: 'স্টুডিও মাইক্রোফোন',
  dj_turntable: 'Aurora ডিজে কনসোল',
  concert_stage: 'কনসার্ট মঞ্চ',
  magic_wand: 'পরীর জাদুদণ্ড',
  magic_star: 'জাদুকরী তারা',
  rainbow_butterfly: 'রংধনু প্রজাপতি',
  phoenix: 'সোনালী ফিনিক্স',
  dragon: 'পবিত্র ড্রাগন',
  royal_castle: 'রাজকীয় দুর্গ',
  galaxy_ship: 'গ্যালাক্সি মহাকাশযান',
  aurora_throne: 'Aurora সিংহাসন',
  celestial_wings: 'সোনালী গ্যালাক্সি ডানা',
  cosmic_universe: 'মহাজাগতিক বিশ্ব',
  supernova_crown: 'সুপারনোভা মুকুট',
  infinite_galaxy: 'অসীম গ্যালাক্সি',
  magic_lex_eternity: 'অনন্ত Magic Lex',
};

const GIFT_NAME_BN_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Aurora গোলাপ',
  'Love Aurora': 'Aurora ভালোবাসা',
  'Butterfly Aurora': 'Aurora প্রজাপতি',
  'Shooting Star': 'উল্কাপিণ্ড',
  'Diamond Aurora': 'Aurora হীরা',
  'Golden Crown': 'সোনালী মুকুট',
  'Magic Unicorn': 'জাদুকরী ইউনিকর্ন',
  'Dragon Aurora': 'Aurora ড্রাগন',
  'Space Rocket': 'মহাকাশ রকেট',
  'Galaxy Universe': 'গ্যালাক্সি মহাবিশ্ব',
  'Legendary Cosmic': 'কিংবদন্তি মহাজাগতিক',
  'Kelopak Cinta': 'ভালোবাসার পাপড়ি',
  'Mawar Kristal': 'ক্রিস্টাল গোলাপ',
  'Buket Aurora': 'Aurora ফুলের তোড়া',
  'Crystal Heart': 'ক্রিস্টাল হৃদয়',
  'Mawar Abadi 3D': 'অমর গোলাপ 3D',
  'Tapak Kucing': 'বিড়ালের থাবা',
  'Kelinci Salju': 'তুষার খরগোশ',
  'Shiba Aurora': 'Aurora শিবা',
  'Pegasus Awan': 'মেঘের পেগাসাস',
  'Boba Kristal': 'ক্রিস্টাল বোবা চা',
  'Donat Pelangi': 'রংধনু ডোনাট',
  'Es Krim Aurora': 'Aurora আইসক্রিম',
  'Kue Istana': 'রাজকীয় কেক',
  'Hoverboard Neon': 'নিয়ন হোভারবোর্ড',
  'Skuter Cahaya': 'আলোর স্কুটার',
  'Sportscar Cyber': 'সাইবার স্পোর্টস কার',
  'Yacht Kristal': 'ক্রিস্টাল ইয়ট',
  'Cincin Bintang': 'তারার আংটি',
  'Kacamata Prism': 'প্রিজম রোদচশমা',
  'Tiara Berlian': 'হীরার টিয়ারা',
  'Kalung Permata': 'রত্নের হার',
  'Lightstick Aurora': 'Aurora লাইটস্টিক',
  'Mikrofon Studio': 'স্টুডিও মাইক্রোফোন',
  'Konsol DJ Aurora': 'Aurora ডিজে কনসোল',
  'Panggung Konser': 'কনসার্ট মঞ্চ',
  'Tongkat Peri': 'পরীর জাদুদণ্ড',
  'Magic Star': 'জাদুকরী তারা',
  'Rainbow Butterfly': 'রংধনু প্রজাপতি',
  Phoenix: 'সোনালী ফিনিক্স',
  Dragon: 'পবিত্র ড্রাগন',
  'Royal Castle': 'রাজকীয় দুর্গ',
  'Galaxy Ship': 'গ্যালাক্সি মহাকাশযান',
  'Singgasana Aurora': 'Aurora সিংহাসন',
  'Sayap Galaksi Emas': 'সোনালী গ্যালাক্সি ডানা',
  'Cosmic Universe': 'মহাজাগতিক বিশ্ব',
  'Mahkota Supernova': 'সুপারনোভা মুকুট',
  'Infinite Galaxy': 'অসীম গ্যালাক্সি',
  'Magic Lex Eternity': 'অনন্ত Magic Lex',
};

const GIFT_NAME_MS_BY_CODE: Record<string, string> = {
  rose_aurora: 'Mawar Aurora',
  love_aurora: 'Cinta Aurora',
  butterfly_aurora: 'Rama-rama Aurora',
  shooting_star: 'Bintang Jatuh',
  diamond_aurora: 'Berlian Aurora',
  golden_crown: 'Mahkota Emas',
  magic_unicorn: 'Unikorn Ajaib',
  dragon_aurora: 'Naga Aurora',
  space_rocket: 'Roket Angkasa',
  galaxy_universe: 'Semesta Galaksi',
  legendary_cosmic: 'Kosmik Legenda',
  love_petal: 'Kelopak Cinta',
  rose: 'Mawar Kristal',
  bouquet: 'Jambangan Aurora',
  crystal_heart: 'Hati Kristal',
  eternal_rose: 'Mawar Abadi 3D',
  kitty_paw: 'Tapak Kucing',
  bunny_hop: 'Arnab Salji',
  shiba_smile: 'Shiba Aurora',
  white_pegasus: 'Pegasus Awan',
  boba_tea: 'Boba Kristal',
  donut_glow: 'Donat Pelangi',
  ice_cream: 'Aiskrim Aurora',
  royal_cake: 'Kek Diraja',
  hover_board: 'Hoverboard Neon',
  aurora_vespa: 'Skuter Cahaya',
  cyber_sportscar: 'Kereta Sukan Siber',
  aurora_yacht: 'Kapal Layar Kristal',
  aurora_ring: 'Cincin Bintang',
  prism_glasses: 'Cermin Mata Prisma',
  diamond_tiara: 'Tiara Berlian',
  emerald_necklace: 'Rantai Permata',
  lightstick: 'Lightstick Aurora',
  mic_neon: 'Mikrofon Studio',
  dj_turntable: 'Konsol DJ Aurora',
  concert_stage: 'Pentas Konsert',
  magic_wand: 'Tongkat Pari-pari',
  magic_star: 'Bintang Ajaib',
  rainbow_butterfly: 'Rama-rama Pelangi',
  phoenix: 'Burung Phoenix Emas',
  dragon: 'Naga Suci',
  royal_castle: 'Istana Diraja',
  galaxy_ship: 'Kapal Angkasa Galaksi',
  aurora_throne: 'Takhta Aurora',
  celestial_wings: 'Sayap Galaksi Emas',
  cosmic_universe: 'Alam Semesta Kosmik',
  supernova_crown: 'Mahkota Supernova',
  infinite_galaxy: 'Galaksi Tanpa Batas',
  magic_lex_eternity: 'Magic Lex Abadi',
};

const GIFT_NAME_MS_BY_NAME: Record<string, string> = {
  'Rose Aurora': 'Mawar Aurora',
  'Love Aurora': 'Cinta Aurora',
  'Butterfly Aurora': 'Rama-rama Aurora',
  'Shooting Star': 'Bintang Jatuh',
  'Diamond Aurora': 'Berlian Aurora',
  'Golden Crown': 'Mahkota Emas',
  'Magic Unicorn': 'Unikorn Ajaib',
  'Dragon Aurora': 'Naga Aurora',
  'Space Rocket': 'Roket Angkasa',
  'Galaxy Universe': 'Semesta Galaksi',
  'Legendary Cosmic': 'Kosmik Legenda',
  'Kelopak Cinta': 'Kelopak Cinta',
  'Mawar Kristal': 'Mawar Kristal',
  'Buket Aurora': 'Jambangan Aurora',
  'Crystal Heart': 'Hati Kristal',
  'Mawar Abadi 3D': 'Mawar Abadi 3D',
  'Tapak Kucing': 'Tapak Kucing',
  'Kelinci Salju': 'Arnab Salji',
  'Shiba Aurora': 'Shiba Aurora',
  'Pegasus Awan': 'Pegasus Awan',
  'Boba Kristal': 'Boba Kristal',
  'Donat Pelangi': 'Donat Pelangi',
  'Es Krim Aurora': 'Aiskrim Aurora',
  'Kue Istana': 'Kek Diraja',
  'Hoverboard Neon': 'Hoverboard Neon',
  'Skuter Cahaya': 'Skuter Cahaya',
  'Sportscar Cyber': 'Kereta Sukan Siber',
  'Yacht Kristal': 'Kapal Layar Kristal',
  'Cincin Bintang': 'Cincin Bintang',
  'Kacamata Prism': 'Cermin Mata Prisma',
  'Tiara Berlian': 'Tiara Berlian',
  'Kalung Permata': 'Rantai Permata',
  'Lightstick Aurora': 'Lightstick Aurora',
  'Mikrofon Studio': 'Mikrofon Studio',
  'Konsol DJ Aurora': 'Konsol DJ Aurora',
  'Panggung Konser': 'Pentas Konsert',
  'Tongkat Peri': 'Tongkat Pari-pari',
  'Magic Star': 'Bintang Ajaib',
  'Rainbow Butterfly': 'Rama-rama Pelangi',
  Phoenix: 'Burung Phoenix Emas',
  Dragon: 'Naga Suci',
  'Royal Castle': 'Istana Diraja',
  'Galaxy Ship': 'Kapal Angkasa Galaksi',
  'Singgasana Aurora': 'Takhta Aurora',
  'Sayap Galaksi Emas': 'Sayap Galaksi Emas',
  'Cosmic Universe': 'Alam Semesta Kosmik',
  'Mahkota Supernova': 'Mahkota Supernova',
  'Infinite Galaxy': 'Galaksi Tanpa Batas',
  'Magic Lex Eternity': 'Magic Lex Abadi',
};

const GIFT_BRACKET_EN: Record<string, string> = {
  'Cosmic Ultimate': 'Cosmic Ultimate',
  'Galaxy Ultimate': 'Galaxy Ultimate',
  'Sinematik Ultimate': 'Cinematic Ultimate',
  'Legendary Spektakuler': 'Legendary Spectacular',
  'Eksklusif Spektakuler': 'Exclusive Spectacular',
  'Aurora 3D Spesial': 'Aurora 3D Special',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Medium',
  Reguler: 'Regular',
  Kecil: 'Mini',
};

const GIFT_BRACKET_AR: Record<string, string> = {
  'Cosmic Ultimate': 'القمة الكونية',
  'Galaxy Ultimate': 'قمة المجرة',
  'Sinematik Ultimate': 'سينمائي فائق',
  'Legendary Spektakuler': 'أسطوري مذهل',
  'Eksklusif Spektakuler': 'حصري مذهل',
  'Aurora 3D Spesial': 'شفق خاص ثلاثي الأبعاد',
  'Aurora 3D': 'شفق ثلاثي الأبعاد',
  Menengah: 'متوسط',
  Reguler: 'عادي',
  Kecil: 'بسيط',
};

const GIFT_BRACKET_ZH: Record<string, string> = {
  'Cosmic Ultimate': '至尊宇宙级',
  'Galaxy Ultimate': '至尊银河级',
  'Sinematik Ultimate': '影院震撼级',
  'Legendary Spektakuler': '传奇绚丽级',
  'Eksklusif Spektakuler': '尊享炫彩级',
  'Aurora 3D Spesial': '极光 3D 特别版',
  'Aurora 3D': '极光 3D',
  Menengah: '中级礼',
  Reguler: '常规礼',
  Kecil: '入门礼',
};

const GIFT_BRACKET_HI: Record<string, string> = {
  'Cosmic Ultimate': 'कॉस्मिक अल्टीमेट',
  'Galaxy Ultimate': 'गैलेक्सी अल्टीमेट',
  'Sinematik Ultimate': 'सिनेमैटिक अल्टीमेट',
  'Legendary Spektakuler': 'लेजेंडरी भव्य',
  'Eksklusif Spektakuler': 'विशेष भव्य',
  'Aurora 3D Spesial': 'Aurora 3D विशेष',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'मध्यम',
  Reguler: 'नियमित',
  Kecil: 'लघु',
};

const GIFT_BRACKET_ES: Record<string, string> = {
  'Cosmic Ultimate': 'Cósmico Supremo',
  'Galaxy Ultimate': 'Galaxia Suprema',
  'Sinematik Ultimate': 'Cinematográfico Supremo',
  'Legendary Spektakuler': 'Legendario Espectacular',
  'Eksklusif Spektakuler': 'Exclusivo Espectacular',
  'Aurora 3D Spesial': 'Aurora 3D Especial',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Medio',
  Reguler: 'Regular',
  Kecil: 'Pequeño',
};

const GIFT_BRACKET_FR: Record<string, string> = {
  'Cosmic Ultimate': 'Cosmique Suprême',
  'Galaxy Ultimate': 'Galaxie Suprême',
  'Sinematik Ultimate': 'Cinématique Suprême',
  'Legendary Spektakuler': 'Légendaire Spectaculaire',
  'Eksklusif Spektakuler': 'Exclusif Spectaculaire',
  'Aurora 3D Spesial': 'Aurora 3D Spécial',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Intermédiaire',
  Reguler: 'Classique',
  Kecil: 'Petit',
};

const GIFT_BRACKET_IT: Record<string, string> = {
  'Cosmic Ultimate': 'Cosmico Supremo',
  'Galaxy Ultimate': 'Galassia Suprema',
  'Sinematik Ultimate': 'Cinematografico Supremo',
  'Legendary Spektakuler': 'Leggendario Spettacolare',
  'Eksklusif Spektakuler': 'Esclusivo Spettacolare',
  'Aurora 3D Spesial': 'Aurora 3D Speciale',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Intermedio',
  Reguler: 'Classico',
  Kecil: 'Piccolo',
};

const GIFT_BRACKET_DE: Record<string, string> = {
  'Cosmic Ultimate': 'Kosmisch Ultimativ',
  'Galaxy Ultimate': 'Galaxie Ultimativ',
  'Sinematik Ultimate': 'Kinoreif Ultimativ',
  'Legendary Spektakuler': 'Legendär Spektakulär',
  'Eksklusif Spektakuler': 'Exklusiv Spektakulär',
  'Aurora 3D Spesial': 'Aurora 3D Spezial',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Mittel',
  Reguler: 'Klassisch',
  Kecil: 'Klein',
};

const GIFT_BRACKET_NL: Record<string, string> = {
  'Cosmic Ultimate': 'Kosmisch Ultiem',
  'Galaxy Ultimate': 'Melkweg Ultiem',
  'Sinematik Ultimate': 'Filmisch Ultiem',
  'Legendary Spektakuler': 'Legendarisch Spectaculair',
  'Eksklusif Spektakuler': 'Exclusief Spectaculair',
  'Aurora 3D Spesial': 'Aurora 3D Speciaal',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Middel',
  Reguler: 'Klassiek',
  Kecil: 'Klein',
};

const GIFT_BRACKET_PL: Record<string, string> = {
  'Cosmic Ultimate': 'Kosmiczny Ultimate',
  'Galaxy Ultimate': 'Galaktyczny Ultimate',
  'Sinematik Ultimate': 'Kinowy Ultimate',
  'Legendary Spektakuler': 'Legendarny Spektakularny',
  'Eksklusif Spektakuler': 'Ekskluzywny Spektakularny',
  'Aurora 3D Spesial': 'Aurora 3D Specjalny',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Średni',
  Reguler: 'Klasyczny',
  Kecil: 'Mały',
};

const GIFT_BRACKET_FIL: Record<string, string> = {
  'Cosmic Ultimate': 'Kosmiko Ultimate',
  'Galaxy Ultimate': 'Galaksya Ultimate',
  'Sinematik Ultimate': 'Sinematiko Ultimate',
  'Legendary Spektakuler': 'Maalamat na Kahanga-hanga',
  'Eksklusif Spektakuler': 'Eksklusibong Kahanga-hanga',
  'Aurora 3D Spesial': 'Espesyal na Aurora 3D',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Katamtaman',
  Reguler: 'Regular',
  Kecil: 'Maliit',
};

const GIFT_BRACKET_MY: Record<string, string> = {
  'Cosmic Ultimate': 'စကြဝဠာ အမြင့်ဆုံး',
  'Galaxy Ultimate': 'ဂလက်ဆီ အမြင့်ဆုံး',
  'Sinematik Ultimate': 'ရုပ်ရှင်ဆန် အမြင့်ဆုံး',
  'Legendary Spektakuler': 'ဒဏ္ဍာရီ အံ့ဖွယ်',
  'Eksklusif Spektakuler': 'အထူး အံ့ဖွယ်',
  'Aurora 3D Spesial': 'အထူး Aurora 3D',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'အလယ်အလတ်',
  Reguler: 'ပုံမှန်',
  Kecil: 'အသေး',
};

const GIFT_BRACKET_KM: Record<string, string> = {
  'Cosmic Ultimate': 'ចក្រវាឡកំពូល',
  'Galaxy Ultimate': 'កាឡាក់ស៊ីកំពូល',
  'Sinematik Ultimate': 'ភាពយន្តកំពូល',
  'Legendary Spektakuler': 'រឿងព្រេងអស្ចារ្យ',
  'Eksklusif Spektakuler': 'ផ្តាច់មុខអស្ចារ្យ',
  'Aurora 3D Spesial': 'Aurora 3D ពិសេស',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'មធ្យម',
  Reguler: 'ធម្មតា',
  Kecil: 'តូច',
};

const GIFT_BRACKET_LO: Record<string, string> = {
  'Cosmic Ultimate': 'ຈັກກະວານຂັ້ນສູງສຸດ',
  'Galaxy Ultimate': 'ກາແລັກຊີຂັ້ນສູງສຸດ',
  'Sinematik Ultimate': 'ຮູບເງົາຂັ້ນສູງສຸດ',
  'Legendary Spektakuler': 'ລະດັບຕຳນານສຸດອະລັງການ',
  'Eksklusif Spektakuler': 'ພິເສດສຸດອະລັງການ',
  'Aurora 3D Spesial': 'Aurora 3D ພິເສດ',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'ກາງ',
  Reguler: 'ທົ່ວໄປ',
  Kecil: 'ນ້ອຍ',
};

const GIFT_BRACKET_NE: Record<string, string> = {
  'Cosmic Ultimate': 'ब्रह्माण्डीय सर्वोच्च',
  'Galaxy Ultimate': 'ग्यालेक्सी सर्वोच्च',
  'Sinematik Ultimate': 'सिनेमाटिक सर्वोच्च',
  'Legendary Spektakuler': 'अद्भुत लेजेन्डरी',
  'Eksklusif Spektakuler': 'विशेष अद्भुत',
  'Aurora 3D Spesial': 'विशेष Aurora 3D',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'मध्यम',
  Reguler: 'नियमित',
  Kecil: 'सानो',
};

const GIFT_BRACKET_SW: Record<string, string> = {
  'Cosmic Ultimate': 'Ulimwengu Mkuu Zaidi',
  'Galaxy Ultimate': 'Galaksi Kuu Zaidi',
  'Sinematik Ultimate': 'Sinema ya Juu Zaidi',
  'Legendary Spektakuler': 'Ya Hadithi na Kustaajabisha',
  'Eksklusif Spektakuler': 'Maalum na Kustaajabisha',
  'Aurora 3D Spesial': 'Aurora 3D Maalum',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Wastani',
  Reguler: 'Kawaida',
  Kecil: 'Ndogo',
};

const GIFT_BRACKET_PT: Record<string, string> = {
  'Cosmic Ultimate': 'Cósmico Supremo',
  'Galaxy Ultimate': 'Galáxia Suprema',
  'Sinematik Ultimate': 'Cinematográfico Supremo',
  'Legendary Spektakuler': 'Lendário Espetacular',
  'Eksklusif Spektakuler': 'Exclusivo Espetacular',
  'Aurora 3D Spesial': 'Aurora 3D Especial',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Intermédio',
  Reguler: 'Regular',
  Kecil: 'Pequeno',
};

const GIFT_BRACKET_TH: Record<string, string> = {
  'Cosmic Ultimate': 'คอสมิกขั้นสูงสุด',
  'Galaxy Ultimate': 'กาแล็กซีขั้นสูงสุด',
  'Sinematik Ultimate': 'ภาพยนตร์ขั้นสูงสุด',
  'Legendary Spektakuler': 'อลังการระดับตำนาน',
  'Eksklusif Spektakuler': 'อลังการสุดพิเศษ',
  'Aurora 3D Spesial': 'Aurora 3D พิเศษ',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'ระดับกลาง',
  Reguler: 'ทั่วไป',
  Kecil: 'ขนาดเล็ก',
};

const GIFT_BRACKET_RU: Record<string, string> = {
  'Cosmic Ultimate': 'Космический высший',
  'Galaxy Ultimate': 'Галактический высший',
  'Sinematik Ultimate': 'Кинематографический',
  'Legendary Spektakuler': 'Легендарный эффект',
  'Eksklusif Spektakuler': 'Эксклюзивный эффект',
  'Aurora 3D Spesial': 'Aurora 3D Особый',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Средний',
  Reguler: 'Обычный',
  Kecil: 'Малый',
};

const GIFT_BRACKET_KO: Record<string, string> = {
  'Cosmic Ultimate': '코스믹 얼티밋',
  'Galaxy Ultimate': '갤럭시 얼티밋',
  'Sinematik Ultimate': '시네마틱 얼티밋',
  'Legendary Spektakuler': '레전더리 스펙타큘러',
  'Eksklusif Spektakuler': '익스클루시브 스펙타큘러',
  'Aurora 3D Spesial': 'Aurora 3D 스페셜',
  'Aurora 3D': 'Aurora 3D',
  Menengah: '중형',
  Reguler: '일반',
  Kecil: '소형',
};

const GIFT_BRACKET_TR: Record<string, string> = {
  'Cosmic Ultimate': 'Kozmik Üst Düzey',
  'Galaxy Ultimate': 'Galaksi Üst Düzey',
  'Sinematik Ultimate': 'Sinematik Üst Düzey',
  'Legendary Spektakuler': 'Efsanevi Görkemli',
  'Eksklusif Spektakuler': 'Özel Görkemli',
  'Aurora 3D Spesial': 'Aurora 3D Özel',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Orta',
  Reguler: 'Standart',
  Kecil: 'Küçük',
};

const GIFT_BRACKET_JA: Record<string, string> = {
  'Cosmic Ultimate': 'コズミック・アルティメット',
  'Galaxy Ultimate': 'ギャラクシー・アルティメット',
  'Sinematik Ultimate': 'シネマティック・アルティメット',
  'Legendary Spektakuler': 'レジェンド・スペクタキュラー',
  'Eksklusif Spektakuler': '限定スペクタキュラー',
  'Aurora 3D Spesial': 'Aurora 3D スペシャル',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'ミディアム',
  Reguler: 'レギュラー',
  Kecil: 'プチ',
};

const GIFT_BRACKET_VI: Record<string, string> = {
  'Cosmic Ultimate': 'Vũ trụ tối thượng',
  'Galaxy Ultimate': 'Thiên hà tối thượng',
  'Sinematik Ultimate': 'Điện ảnh đỉnh cao',
  'Legendary Spektakuler': 'Huyền thoại ngoạn mục',
  'Eksklusif Spektakuler': 'Độc quyền lộng lẫy',
  'Aurora 3D Spesial': 'Aurora 3D Đặc biệt',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Trung cấp',
  Reguler: 'Phổ thông',
  Kecil: 'Nhỏ',
};

const GIFT_BRACKET_BN: Record<string, string> = {
  'Cosmic Ultimate': 'মহাজাগতিক আল্টিমেট',
  'Galaxy Ultimate': 'গ্যালাক্সি আল্টিমেট',
  'Sinematik Ultimate': 'সিনেমাটিক আল্টিমেট',
  'Legendary Spektakuler': 'কিংবদন্তি চমৎকার',
  'Eksklusif Spektakuler': 'এক্সক্লুসিভ চমৎকার',
  'Aurora 3D Spesial': 'Aurora 3D বিশেষ',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'মাঝারি',
  Reguler: 'সাধারণ',
  Kecil: 'ছোট',
};

const GIFT_BRACKET_MS: Record<string, string> = {
  'Cosmic Ultimate': 'Kosmik Ultimate',
  'Galaxy Ultimate': 'Galaksi Ultimate',
  'Sinematik Ultimate': 'Sinematik Ultimate',
  'Legendary Spektakuler': 'Legenda Spektakular',
  'Eksklusif Spektakuler': 'Eksklusif Spektakular',
  'Aurora 3D Spesial': 'Aurora 3D Istimewa',
  'Aurora 3D': 'Aurora 3D',
  Menengah: 'Pertengahan',
  Reguler: 'Biasa',
  Kecil: 'Kecil',
};

const FILTER_EFFECT_LABEL_EN: Record<string, string> = {
  Asli: 'Original',
  Normal: 'Normal',
  Aurora: 'Aurora',
  Crystal: 'Crystal',
  Prism: 'Prism',
  Warm: 'Warm',
  Pearl: 'Pearl',
  aurora: 'Aurora',
  crystal: 'Crystal',
  prism: 'Prism',
  warm: 'Warm',
  pearl: 'Pearl',
  sunset: 'Sunset',
  'Tanpa Filter': 'No Filter',
  'Tanpa Efek': 'No Effect',
  Segar: 'Fresh',
  Malam: 'Night',
  Emas: 'Golden',
  Vintage: 'Vintage',
  'Neon Bening': 'Crisp Neon',
  'Bintang Jatuh': 'Shooting Stars',
  'Neon Pulse': 'Neon Pulse',
  'Aurora Halo': 'Aurora Halo',
  'Prism 3D': 'Prism 3D',
  Starlight: 'Starlight',
  'Holo Frame': 'Holo Frame',
  'Nebula Aurora': 'Nebula Aurora',
  'Crystal Rim': 'Crystal Rim',
  'Rainbow Prism': 'Rainbow Prism',
  'Prism Edge': 'Prism Edge',
};

const FILTER_EFFECT_LABEL_AR: Record<string, string> = {
  Asli: 'الأصلي',
  Normal: 'عادي',
  Aurora: 'الشفق',
  Crystal: 'بلوري',
  Prism: 'منشور ضوئي',
  Warm: 'دافئ',
  Pearl: 'لؤلؤي',
  aurora: 'الشفق',
  crystal: 'بلوري',
  prism: 'منشور ضوئي',
  warm: 'دافئ',
  pearl: 'لؤلؤي',
  sunset: 'غروب',
  'Tanpa Filter': 'بدون فلتر',
  'Tanpa Efek': 'بدون مؤثرات',
  Segar: 'منعش',
  Malam: 'ليلي',
  Emas: 'ذهبي',
  Vintage: 'كلاسيكي',
  'Neon Bening': 'نيون صافي',
  'Bintang Jatuh': 'شهب متساقطة',
  'Neon Pulse': 'نبض النيون',
  'Aurora Halo': 'هالة الشفق',
  'Prism 3D': 'منشور ثلاثي الأبعاد',
  Starlight: 'ضوء النجوم',
  'Holo Frame': 'إطار هولوغرامي',
  'Nebula Aurora': 'سديم الشفق',
  'Crystal Rim': 'حافة بلورية',
  'Rainbow Prism': 'طيف قوس قزح',
  'Prism Edge': 'حافة المنشور',
};

const FILTER_EFFECT_LABEL_ZH: Record<string, string> = {
  Asli: '原画',
  Normal: '标准',
  Aurora: '极光',
  Crystal: '晶莹水晶',
  Prism: '幻彩棱镜',
  Warm: '暖阳',
  Pearl: '珍珠柔白',
  aurora: '极光',
  crystal: '晶莹水晶',
  prism: '幻彩棱镜',
  warm: '暖阳',
  pearl: '珍珠柔白',
  sunset: '日落晚霞',
  'Tanpa Filter': '无滤镜',
  'Tanpa Efek': '无特效',
  Segar: '清新自然',
  Malam: '星夜',
  Emas: '鎏金',
  Vintage: '复古胶片',
  'Neon Bening': '澄澈霓虹',
  'Bintang Jatuh': '流星雨',
  'Neon Pulse': '霓虹脉冲',
  'Aurora Halo': '极光光环',
  'Prism 3D': '3D 棱镜',
  Starlight: '星辰闪烁',
  'Holo Frame': '全息边框',
  'Nebula Aurora': '极光星云',
  'Crystal Rim': '水晶光边',
  'Rainbow Prism': '彩虹光谱',
  'Prism Edge': '棱镜流边',
};

const FILTER_EFFECT_LABEL_HI: Record<string, string> = {
  Asli: 'मूल',
  Normal: 'सामान्य',
  Aurora: 'Aurora',
  Crystal: 'क्रिस्टल',
  Prism: 'प्रिज़्म',
  Warm: 'गुनगुना',
  Pearl: 'मोती',
  aurora: 'Aurora',
  crystal: 'क्रिस्टल',
  prism: 'प्रिज़्म',
  warm: 'गुनगुना',
  pearl: 'मोती',
  sunset: 'सूर्यास्त',
  'Tanpa Filter': 'बिना फ़िल्टर',
  'Tanpa Efek': 'बिना इफ़ेक्ट',
  Segar: 'ताज़ा',
  Malam: 'रात्रि',
  Emas: 'स्वर्णिम',
  Vintage: 'विंटेज',
  'Neon Bening': 'क्रिस्टल नियॉन',
  'Bintang Jatuh': 'टूटते तारे',
  'Neon Pulse': 'नियॉन पल्स',
  'Aurora Halo': 'Aurora प्रभामंडल',
  'Prism 3D': 'प्रिज़्म 3D',
  Starlight: 'तारों की रोशनी',
  'Holo Frame': 'होलो फ़्रेम',
  'Nebula Aurora': 'नेबुला Aurora',
  'Crystal Rim': 'क्रिस्टल किनारा',
  'Rainbow Prism': 'इंद्रधनुषी प्रिज़्म',
  'Prism Edge': 'प्रिज़्म किनारा',
};

const FILTER_EFFECT_LABEL_ES: Record<string, string> = {
  Asli: 'Original',
  Normal: 'Normal',
  Aurora: 'Aurora',
  Crystal: 'Cristal',
  Prism: 'Prisma',
  Warm: 'Cálido',
  Pearl: 'Perla',
  aurora: 'Aurora',
  crystal: 'Cristal',
  prism: 'Prisma',
  warm: 'Cálido',
  pearl: 'Perla',
  sunset: 'Atardecer',
  'Tanpa Filter': 'Sin filtro',
  'Tanpa Efek': 'Sin efecto',
  Segar: 'Fresco',
  Malam: 'Noche',
  Emas: 'Dorado',
  Vintage: 'Vintage',
  'Neon Bening': 'Neón nítido',
  'Bintang Jatuh': 'Estrellas fugaces',
  'Neon Pulse': 'Pulso Neón',
  'Aurora Halo': 'Halo Aurora',
  'Prism 3D': 'Prisma 3D',
  Starlight: 'Luz estelar',
  'Holo Frame': 'Marco Holo',
  'Nebula Aurora': 'Nebulosa Aurora',
  'Crystal Rim': 'Borde Cristal',
  'Rainbow Prism': 'Prisma Arcoíris',
  'Prism Edge': 'Borde Prisma',
};

const FILTER_EFFECT_LABEL_FR: Record<string, string> = {
  Asli: 'Original',
  Normal: 'Normal',
  Aurora: 'Aurora',
  Crystal: 'Cristal',
  Prism: 'Prisme',
  Warm: 'Chaleureux',
  Pearl: 'Perle',
  aurora: 'Aurora',
  crystal: 'Cristal',
  prism: 'Prisme',
  warm: 'Chaleureux',
  pearl: 'Perle',
  sunset: 'Coucher de soleil',
  'Tanpa Filter': 'Sans filtre',
  'Tanpa Efek': 'Sans effet',
  Segar: 'Frais',
  Malam: 'Nuit',
  Emas: 'Doré',
  Vintage: 'Rétro',
  'Neon Bening': 'Néon net',
  'Bintang Jatuh': 'Étoiles filantes',
  'Neon Pulse': 'Impulsion Néon',
  'Aurora Halo': 'Halo Aurora',
  'Prism 3D': 'Prisme 3D',
  Starlight: 'Lumière d’étoiles',
  'Holo Frame': 'Cadre Holo',
  'Nebula Aurora': 'Nébuleuse Aurora',
  'Crystal Rim': 'Contour Cristal',
  'Rainbow Prism': 'Prisme Arc-en-ciel',
  'Prism Edge': 'Bord Prisme',
};

const FILTER_EFFECT_LABEL_IT: Record<string, string> = {
  Asli: 'Originale',
  Normal: 'Normale',
  Natural: 'Naturale',
  Aurora: 'Aurora',
  Crystal: 'Cristallo',
  Prism: 'Prisma',
  Warm: 'Caldo',
  Pearl: 'Perla',
  aurora: 'Aurora',
  crystal: 'Cristallo',
  prism: 'Prisma',
  warm: 'Caldo',
  pearl: 'Perla',
  sunset: 'Tramonto',
  'Tanpa Filter': 'Senza filtro',
  'Tanpa Efek': 'Senza effetto',
  Segar: 'Fresco',
  Malam: 'Notte',
  Emas: 'Oro',
  Vintage: 'Vintage',
  'Neon Bening': 'Neon nitido',
  'Bintang Jatuh': 'Stelle cadenti',
  'Neon Pulse': 'Impulso Neon',
  'Aurora Halo': 'Alone Aurora',
  'Prism 3D': 'Prisma 3D',
  Starlight: 'Luce stellare',
  'Holo Frame': 'Cornice Holo',
  'Nebula Aurora': 'Nebulosa Aurora',
  'Crystal Rim': 'Bordo Cristallo',
  'Rainbow Prism': 'Prisma Arcobaleno',
  'Prism Edge': 'Contorno Prisma',
  'Soft Glow': 'Bagliore morbido',
  'Smooth Skin': 'Pelle levigata',
  'Bright Face': 'Viso luminoso',
  'Pink Blush': 'Blush rosato',
  'Rose Lips': 'Labbra rosa',
  'Korean Style': 'Stile coreano',
  Glamour: 'Glamour',
  'Doll Face': 'Viso di porcellana',
  Freckles: 'Lentiggini',
  'Sparkle Eyes': 'Occhi brillanti',
  'Sun Kissed': 'Baciata dal sole',
  Fantasy: 'Fantasia',
  Artistic: 'Artistico',
  'Soft Lighting': 'Luce morbida',
  'Face Glow': 'Luce sul viso',
  'Skin Smoothing': 'Pelle uniforme',
  'Skin Smooth': 'Pelle levigata',
  'Natural Makeup': 'Trucco naturale',
  Makeup: 'Trucco',
  Nonaktif: 'Disattivo',
  'Mahkota Aurora': 'Corona Aurora',
  'Kacamata Aurora': 'Occhiali Aurora',
  'Telinga Kucing': 'Orecchie da gatto',
  'Starlight Eyes': 'Occhi stellati',
  'Prism Halo': 'Alone Prisma',
};

const FILTER_EFFECT_LABEL_DE: Record<string, string> = {
  Asli: 'Original',
  Normal: 'Normal',
  Natural: 'Natürlich',
  Aurora: 'Aurora',
  Crystal: 'Kristall',
  Prism: 'Prisma',
  Warm: 'Warm',
  Pearl: 'Perle',
  aurora: 'Aurora',
  crystal: 'Kristall',
  prism: 'Prisma',
  warm: 'Warm',
  pearl: 'Perle',
  sunset: 'Sonnenuntergang',
  'Tanpa Filter': 'Kein Filter',
  'Tanpa Efek': 'Kein Effekt',
  Segar: 'Frisch',
  Malam: 'Nacht',
  Emas: 'Gold',
  Vintage: 'Vintage',
  'Neon Bening': 'Klares Neon',
  'Bintang Jatuh': 'Sternschnuppen',
  'Neon Pulse': 'Neon-Puls',
  'Aurora Halo': 'Aurora-Heiligenschein',
  'Prism 3D': 'Prisma 3D',
  Starlight: 'Sternenlicht',
  'Holo Frame': 'Holo-Rahmen',
  'Nebula Aurora': 'Aurora-Nebel',
  'Crystal Rim': 'Kristallrand',
  'Rainbow Prism': 'Regenbogen-Prisma',
  'Prism Edge': 'Prismakante',
  'Soft Glow': 'Sanfter Glanz',
  'Smooth Skin': 'Glatte Haut',
  'Bright Face': 'Strahlendes Gesicht',
  'Pink Blush': 'Rosa Rouge',
  'Rose Lips': 'Rosenlippen',
  'Korean Style': 'Koreanischer Stil',
  Glamour: 'Glamour',
  'Doll Face': 'Porzellangesicht',
  Freckles: 'Sommersprossen',
  'Sparkle Eyes': 'Funkelnde Augen',
  'Sun Kissed': 'Sonnengeküsst',
  Fantasy: 'Fantasie',
  Artistic: 'Künstlerisch',
  'Soft Lighting': 'Weiches Licht',
  'Face Glow': 'Gesichtsglanz',
  'Skin Smoothing': 'Hautglättung',
  'Skin Smooth': 'Glatte Haut',
  'Natural Makeup': 'Natürliches Make-up',
  Makeup: 'Make-up',
  Nonaktif: 'Aus',
  'Mahkota Aurora': 'Aurora-Krone',
  'Kacamata Aurora': 'Aurora-Brille',
  'Telinga Kucing': 'Katzenohren',
  'Starlight Eyes': 'Sternenlicht-Augen',
  'Prism Halo': 'Prisma-Aura',
};

const FILTER_EFFECT_LABEL_NL: Record<string, string> = {
  Asli: 'Origineel',
  Normal: 'Normaal',
  Natural: 'Natuurlijk',
  Aurora: 'Aurora',
  Crystal: 'Kristal',
  Prism: 'Prisma',
  Warm: 'Warm',
  Pearl: 'Parel',
  aurora: 'Aurora',
  crystal: 'Kristal',
  prism: 'Prisma',
  warm: 'Warm',
  pearl: 'Parel',
  sunset: 'Zonsondergang',
  'Tanpa Filter': 'Geen filter',
  'Tanpa Efek': 'Geen effect',
  Segar: 'Fris',
  Malam: 'Nacht',
  Emas: 'Goud',
  Vintage: 'Vintage',
  'Neon Bening': 'Helder neon',
  'Bintang Jatuh': 'Vallende sterren',
  'Neon Pulse': 'Neon-puls',
  'Aurora Halo': 'Aurora-halo',
  'Prism 3D': 'Prisma 3D',
  Starlight: 'Sterrenlicht',
  'Holo Frame': 'Holo-kader',
  'Nebula Aurora': 'Aurora-nevel',
  'Crystal Rim': 'Kristalrand',
  'Rainbow Prism': 'Regenboogprisma',
  'Prism Edge': 'Prismarand',
  'Soft Glow': 'Zachte gloed',
  'Smooth Skin': 'Gladde huid',
  'Bright Face': 'Stralend gezicht',
  'Pink Blush': 'Roze blush',
  'Rose Lips': 'Rozenlippen',
  'Korean Style': 'Koreaanse stijl',
  Glamour: 'Glamour',
  'Doll Face': 'Porseleinen gezicht',
  Freckles: 'Sproetjes',
  'Sparkle Eyes': 'Sprankelende ogen',
  'Sun Kissed': 'Zonovergoten',
  Fantasy: 'Fantasie',
  Artistic: 'Artistiek',
  'Soft Lighting': 'Zacht licht',
  'Face Glow': 'Gezichtsgloed',
  'Skin Smoothing': 'Huidverzachting',
  'Skin Smooth': 'Gladde huid',
  'Natural Makeup': 'Natuurlijke make-up',
  Makeup: 'Make-up',
  Nonaktif: 'Uit',
  'Mahkota Aurora': 'Aurora-kroon',
  'Kacamata Aurora': 'Aurora-bril',
  'Telinga Kucing': 'Kattenoren',
  'Starlight Eyes': 'Sterrenlicht-ogen',
  'Prism Halo': 'Prisma-halo',
};

const FILTER_EFFECT_LABEL_PL: Record<string, string> = {
  Asli: 'Oryginał',
  Normal: 'Normalny',
  Natural: 'Naturalny',
  Aurora: 'Aurora',
  Crystal: 'Kryształ',
  Prism: 'Pryzmat',
  Warm: 'Ciepły',
  Pearl: 'Perła',
  aurora: 'Aurora',
  crystal: 'Kryształ',
  prism: 'Pryzmat',
  warm: 'Ciepły',
  pearl: 'Perła',
  sunset: 'Zachód słońca',
  'Tanpa Filter': 'Bez filtra',
  'Tanpa Efek': 'Bez efektu',
  Segar: 'Świeży',
  Malam: 'Noc',
  Emas: 'Złoto',
  Vintage: 'Vintage',
  'Neon Bening': 'Wyraźny neon',
  'Bintang Jatuh': 'Spadające gwiazdy',
  'Neon Pulse': 'Neonowy puls',
  'Aurora Halo': 'Aureola Aurora',
  'Prism 3D': 'Pryzmat 3D',
  Starlight: 'Blask gwiazd',
  'Holo Frame': 'Ramka Holo',
  'Nebula Aurora': 'Mgławica Aurora',
  'Crystal Rim': 'Kryształowa krawędź',
  'Rainbow Prism': 'Tęczowy pryzmat',
  'Prism Edge': 'Krawędź pryzmatu',
  'Soft Glow': 'Miękki blask',
  'Smooth Skin': 'Gładka skóra',
  'Bright Face': 'Rozświetlona twarz',
  'Pink Blush': 'Różowy rumieniec',
  'Rose Lips': 'Różane usta',
  'Korean Style': 'Styl koreański',
  Glamour: 'Glamour',
  'Doll Face': 'Porcelanowa twarz',
  Freckles: 'Piegi',
  'Sparkle Eyes': 'Błyszczące oczy',
  'Sun Kissed': 'Muśnięta słońcem',
  Fantasy: 'Fantazja',
  Artistic: 'Artystyczny',
  'Soft Lighting': 'Miękkie światło',
  'Face Glow': 'Blask twarzy',
  'Skin Smoothing': 'Wygładzanie skóry',
  'Skin Smooth': 'Gładka skóra',
  'Natural Makeup': 'Naturalny makijaż',
  Makeup: 'Makijaż',
  Nonaktif: 'Wyłączony',
  'Mahkota Aurora': 'Korona Aurora',
  'Kacamata Aurora': 'Okulary Aurora',
  'Telinga Kucing': 'Kocie uszy',
  'Starlight Eyes': 'Gwiezdne oczy',
  'Prism Halo': 'Aureola pryzmatu',
};

const FILTER_EFFECT_LABEL_FIL: Record<string, string> = {
  Asli: 'Orihinal',
  Normal: 'Normal',
  Natural: 'Natural',
  Aurora: 'Aurora',
  Crystal: 'Kristal',
  Prism: 'Prisma',
  Warm: 'Mainit',
  Pearl: 'Perlas',
  aurora: 'Aurora',
  crystal: 'Kristal',
  prism: 'Prisma',
  warm: 'Mainit',
  pearl: 'Perlas',
  sunset: 'Paglubog ng Araw',
  'Tanpa Filter': 'Walang Filter',
  'Tanpa Efek': 'Walang Epekto',
  Segar: 'Sariwa',
  Malam: 'Gabi',
  Emas: 'Ginto',
  Vintage: 'Vintage',
  'Neon Bening': 'Malinaw na Neon',
  'Bintang Jatuh': 'Bulalakaw',
  'Neon Pulse': 'Neon Pulse',
  'Aurora Halo': 'Aurora Halo',
  'Prism 3D': 'Prisma 3D',
  Starlight: 'Liwanag ng Bituin',
  'Holo Frame': 'Holo Frame',
  'Nebula Aurora': 'Nebula Aurora',
  'Crystal Rim': 'Kristal na Gilid',
  'Rainbow Prism': 'Bahaghari Prisma',
  'Prism Edge': 'Gilid ng Prisma',
  'Soft Glow': 'Banayad na Kislap',
  'Smooth Skin': 'Makinis na Balat',
  'Bright Face': 'Maaliwalas na Mukha',
  'Pink Blush': 'Rosas na Pisngi',
  'Rose Lips': 'Rosas na Labi',
  'Korean Style': 'Istilong Koreano',
  Glamour: 'Glamour',
  'Doll Face': 'Mukhang Manika',
  Freckles: 'Pekas',
  'Sparkle Eyes': 'Kumikislap na Mata',
  'Sun Kissed': 'Hinalikan ng Araw',
  Fantasy: 'Pantasya',
  Artistic: 'Masining',
  'Soft Lighting': 'Banayad na Ilaw',
  'Face Glow': 'Kislap ng Mukha',
  'Skin Smoothing': 'Pagpapakinis ng Balat',
  'Skin Smooth': 'Makinis na Balat',
  'Natural Makeup': 'Natural na Makeup',
  Makeup: 'Makeup',
  Nonaktif: 'Naka-off',
  'Mahkota Aurora': 'Korona ng Aurora',
  'Kacamata Aurora': 'Salamin ng Aurora',
  'Telinga Kucing': 'Tenga ng Pusa',
  'Starlight Eyes': 'Matang Bituin',
  'Prism Halo': 'Prisma Halo',
};

const FILTER_EFFECT_LABEL_MY: Record<string, string> = {
  Asli: 'မူရင်း',
  Normal: 'ပုံမှန်',
  Natural: 'သဘာဝ',
  Aurora: 'Aurora',
  Crystal: 'ခရစ္စတယ်',
  Prism: 'ပရစ်ဇမ်',
  Warm: 'နွေးထွေး',
  Pearl: 'ပုလဲ',
  aurora: 'Aurora',
  crystal: 'ခရစ္စတယ်',
  prism: 'ပရစ်ဇမ်',
  warm: 'နွေးထွေး',
  pearl: 'ပုလဲ',
  sunset: 'နေဝင်ချိန်',
  'Tanpa Filter': 'စစ်ထုတ်မှုမရှိ',
  'Tanpa Efek': 'အထူးပြုချက်မရှိ',
  Segar: 'လန်းဆန်း',
  Malam: 'ည',
  Emas: 'ရွှေရောင်',
  Vintage: 'ရှေးဟောင်းစတိုင်',
  'Neon Bening': 'ကြည်လင် နီယွန်',
  'Bintang Jatuh': 'ကြယ်ကြွေ',
  'Neon Pulse': 'နီယွန် လှိုင်း',
  'Aurora Halo': 'Aurora စက်ဝိုင်း',
  'Prism 3D': 'ပရစ်ဇမ် 3D',
  Starlight: 'ကြယ်ရောင်',
  'Holo Frame': 'ဟိုလို ဘောင်',
  'Nebula Aurora': 'Aurora နက်ဗျူလာ',
  'Crystal Rim': 'ခရစ္စတယ် အနားသတ်',
  'Rainbow Prism': 'သက်တန့် ပရစ်ဇမ်',
  'Prism Edge': 'ပရစ်ဇမ် အစွန်း',
  'Soft Glow': 'နူးညံ့ တောက်ပမှု',
  'Smooth Skin': 'ချောမွေ့ အသားအရေ',
  'Bright Face': 'တောက်ပ မျက်နှာ',
  'Pink Blush': 'ပန်းရောင် ပါးနီ',
  'Rose Lips': 'နှင်းဆီ နှုတ်ခမ်း',
  'Korean Style': 'ကိုရီးယား စတိုင်',
  Glamour: 'ဆွဲဆောင်မှု',
  'Doll Face': 'အရုပ် မျက်နှာ',
  Freckles: 'တင်းတိပ်အလှ',
  'Sparkle Eyes': 'တောက်ပ မျက်လုံး',
  'Sun Kissed': 'နေရောင်နွေး',
  Fantasy: 'စိတ်ကူးယဉ်',
  Artistic: 'အနုပညာဆန်',
  'Soft Lighting': 'နူးညံ့ အလင်း',
  'Face Glow': 'မျက်နှာ တောက်ပမှု',
  'Skin Smoothing': 'အသားအရေ ချောမွေ့',
  'Skin Smooth': 'ချောမွေ့ အသားအရေ',
  'Natural Makeup': 'သဘာဝ မိတ်ကပ်',
  Makeup: 'မိတ်ကပ်',
  Nonaktif: 'ပိတ်ထားသည်',
  'Mahkota Aurora': 'Aurora သရဖူ',
  'Kacamata Aurora': 'Aurora မျက်မှန်',
  'Telinga Kucing': 'ကြောင်နားရွက်',
  'Starlight Eyes': 'ကြယ်ရောင် မျက်လုံး',
  'Prism Halo': 'ပရစ်ဇမ် စက်ဝိုင်း',
};

const FILTER_EFFECT_LABEL_KM: Record<string, string> = {
  Asli: 'ដើម',
  Normal: 'ធម្មតា',
  Natural: 'ធម្មជាតិ',
  Aurora: 'Aurora',
  Crystal: 'គ្រីស្តាល់',
  Prism: 'ព្រីស',
  Warm: 'កក់ក្តៅ',
  Pearl: 'គុជខ្យង',
  aurora: 'Aurora',
  crystal: 'គ្រីស្តាល់',
  prism: 'ព្រីស',
  warm: 'កក់ក្តៅ',
  pearl: 'គុជខ្យង',
  sunset: 'ថ្ងៃលិច',
  'Tanpa Filter': 'គ្មានតម្រង',
  'Tanpa Efek': 'គ្មានបែបផែន',
  Segar: 'ស្រស់ស្រាយ',
  Malam: 'រាត្រី',
  Emas: 'មាស',
  Vintage: 'បុរាណ',
  'Neon Bening': 'នីអុងថ្លា',
  'Bintang Jatuh': 'ផ្កាយដុះកន្ទុយ',
  'Neon Pulse': 'រលកនីអុង',
  'Aurora Halo': 'ពន្លឺវង់ Aurora',
  'Prism 3D': 'ព្រីស 3D',
  Starlight: 'ពន្លឺផ្កាយ',
  'Holo Frame': 'ស៊ុមហូឡូ',
  'Nebula Aurora': 'ណេប៊ុយឡា Aurora',
  'Crystal Rim': 'គែមគ្រីស្តាល់',
  'Rainbow Prism': 'ព្រីសឥន្ទធនូ',
  'Prism Edge': 'គែមព្រីស',
  'Soft Glow': 'ភ្លឺថ្លាស្រទន់',
  'Smooth Skin': 'ស្បែករលោង',
  'Bright Face': 'មុខភ្លឺថ្លា',
  'Pink Blush': 'ថ្ពាល់ពណ៌ផ្កាឈូក',
  'Rose Lips': 'បបូរមាត់ផ្កាកុលាប',
  'Korean Style': 'ស្ទីលកូរ៉េ',
  Glamour: 'ទាក់ទាញ',
  'Doll Face': 'មុខតុក្កតា',
  Freckles: 'អាចម៍រុយសិល្បៈ',
  'Sparkle Eyes': 'ភ្នែកភ្លឺចិញ្ចាច',
  'Sun Kissed': 'ពន្លឺថ្ងៃកក់ក្តៅ',
  Fantasy: 'ស្រមើស្រមៃ',
  Artistic: 'សិល្បៈ',
  'Soft Lighting': 'ពន្លឺស្រទន់',
  'Face Glow': 'មុខភ្លឺរលោង',
  'Skin Smoothing': 'ធ្វើឱ្យស្បែករលោង',
  'Skin Smooth': 'ស្បែករលោង',
  'Natural Makeup': 'ផាត់មុខធម្មជាតិ',
  Makeup: 'ផាត់មុខ',
  Nonaktif: 'បិទ',
  'Mahkota Aurora': 'មកុដ Aurora',
  'Kacamata Aurora': 'វ៉ែនតា Aurora',
  'Telinga Kucing': 'ត្រចៀកឆ្មា',
  'Starlight Eyes': 'ភ្នែកពន្លឺផ្កាយ',
  'Prism Halo': 'ពន្លឺវង់ព្រីស',
};

const FILTER_EFFECT_LABEL_LO: Record<string, string> = {
  Asli: 'ຕົ້ນສະບັບ',
  Normal: 'ປົກກະຕິ',
  Natural: 'ທຳມະຊາດ',
  Aurora: 'Aurora',
  Crystal: 'ຄຣິສຕັລ',
  Prism: 'ປຣິຊຶມ',
  Warm: 'ອົບອຸ່ນ',
  Pearl: 'ໄຂ່ມຸກ',
  aurora: 'Aurora',
  crystal: 'ຄຣິສຕັລ',
  prism: 'ປຣິຊຶມ',
  warm: 'ອົບອຸ່ນ',
  pearl: 'ໄຂ່ມຸກ',
  sunset: 'ຕາເວັນຕົກດິນ',
  'Tanpa Filter': 'ບໍ່ມີຟິວເຕີ',
  'Tanpa Efek': 'ບໍ່ມີເອັບເຟັກ',
  Segar: 'ສົດໃສ',
  Malam: 'ກາງຄືນ',
  Emas: 'ສີຄຳ',
  Vintage: 'ວິນເທດ',
  'Neon Bening': 'ນີອອນໃສ',
  'Bintang Jatuh': 'ດາວຕົກ',
  'Neon Pulse': 'ຄື້ນນີອອນ',
  'Aurora Halo': 'ວົງແສງ Aurora',
  'Prism 3D': 'ປຣິຊຶມ 3D',
  Starlight: 'ແສງດາວ',
  'Holo Frame': 'ຂອບໂຮໂລ',
  'Nebula Aurora': 'ເນບິວລາ Aurora',
  'Crystal Rim': 'ຂອບຄຣິສຕັລ',
  'Rainbow Prism': 'ປຣິຊຶມຮຸ້ງ',
  'Prism Edge': 'ຂອບປຣິຊຶມ',
  'Soft Glow': 'ແສງນຸ້ມນວນ',
  'Smooth Skin': 'ຜິວນຽນ',
  'Bright Face': 'ໃບໜ້າສົດໃສ',
  'Pink Blush': 'ແກ້ມສີບົວ',
  'Rose Lips': 'ຮິມຝີປາກກຸຫຼາບ',
  'Korean Style': 'ສະໄຕລ໌ເກົາຫຼີ',
  Glamour: 'ຫຼູຫຼາ',
  'Doll Face': 'ໜ້າຕຸກກະຕາ',
  Freckles: 'ກະແຟຊັ່ນ',
  'Sparkle Eyes': 'ຕາເປັນປະກາຍ',
  'Sun Kissed': 'ແສງແດດອຸ່ນ',
  Fantasy: 'ແຟນຕາຊີ',
  Artistic: 'ສິລະປະ',
  'Soft Lighting': 'ແສງອ່ອນ',
  'Face Glow': 'ໜ້າສົດໃສ',
  'Skin Smoothing': 'ປັບຜິວນຽນ',
  'Skin Smooth': 'ຜິວນຽນ',
  'Natural Makeup': 'ແຕ່ງໜ້າທຳມະຊາດ',
  Makeup: 'ແຕ່ງໜ້າ',
  Nonaktif: 'ປິດ',
  'Mahkota Aurora': 'ມົງກຸດ Aurora',
  'Kacamata Aurora': 'ແວ່ນຕາ Aurora',
  'Telinga Kucing': 'ຫູແມວ',
  'Starlight Eyes': 'ຕາແສງດາວ',
  'Prism Halo': 'ວົງແສງປຣິຊຶມ',
};

const FILTER_EFFECT_LABEL_NE: Record<string, string> = {
  Asli: 'मौलिक',
  Normal: 'सामान्य',
  Natural: 'प्राकृतिक',
  Aurora: 'Aurora',
  Crystal: 'क्रिस्टल',
  Prism: 'प्रिज्म',
  Warm: 'न्यानो',
  Pearl: 'मोती',
  aurora: 'Aurora',
  crystal: 'क्रिस्टल',
  prism: 'प्रिज्म',
  warm: 'न्यानो',
  pearl: 'मोती',
  sunset: 'सूर्यास्त',
  'Tanpa Filter': 'फिल्टर बिना',
  'Tanpa Efek': 'प्रभाव बिना',
  Segar: 'ताजा',
  Malam: 'रात',
  Emas: 'सुनौलो',
  Vintage: 'भिन्टेज',
  'Neon Bening': 'स्पष्ट नियोन',
  'Bintang Jatuh': 'तारा खसेको',
  'Neon Pulse': 'नियोन पल्स',
  'Aurora Halo': 'Aurora प्रभामण्डल',
  'Prism 3D': 'प्रिज्म 3D',
  Starlight: 'ताराको चमक',
  'Holo Frame': 'होलो फ्रेम',
  'Nebula Aurora': 'नेबुला Aurora',
  'Crystal Rim': 'क्रिस्टल किनारा',
  'Rainbow Prism': 'इन्द्रेणी प्रिज्म',
  'Prism Edge': 'प्रिज्म किनारा',
  'Soft Glow': 'मधुरो चमक',
  'Smooth Skin': 'चिल्लो छाला',
  'Bright Face': 'उज्यालो अनुहार',
  'Pink Blush': 'गुलाबी गाला',
  'Rose Lips': 'गुलाफ ओठ',
  'Korean Style': 'कोरियन शैली',
  Glamour: 'ग्ल्यामर',
  'Doll Face': 'पुतली अनुहार',
  Freckles: 'कलात्मक थोप्ला',
  'Sparkle Eyes': 'चम्किला आँखा',
  'Sun Kissed': 'घामको न्यानोपन',
  Fantasy: 'कल्पना',
  Artistic: 'कलात्मक',
  'Soft Lighting': 'नरम प्रकाश',
  'Face Glow': 'अनुहारको चमक',
  'Skin Smoothing': 'छाला चिल्लोपन',
  'Skin Smooth': 'चिल्लो छाला',
  'Natural Makeup': 'प्राकृतिक मेकअप',
  Makeup: 'मेकअप',
  Nonaktif: 'बन्द',
  'Mahkota Aurora': 'Aurora मुकुट',
  'Kacamata Aurora': 'Aurora चस्मा',
  'Telinga Kucing': 'बिरालोको कान',
  'Starlight Eyes': 'तारे आँखा',
  'Prism Halo': 'प्रिज्म प्रभामण्डल',
};

const FILTER_EFFECT_LABEL_SW: Record<string, string> = {
  Asli: 'Asili',
  Normal: 'Kawaida',
  Natural: 'Asilia',
  Aurora: 'Aurora',
  Crystal: 'Kioo',
  Prism: 'Prism',
  Warm: 'Joto',
  Pearl: 'Lulu',
  aurora: 'Aurora',
  crystal: 'Kioo',
  prism: 'Prism',
  warm: 'Joto',
  pearl: 'Lulu',
  sunset: 'Machweo',
  'Tanpa Filter': 'Bila Kichujio',
  'Tanpa Efek': 'Bila Athari',
  Segar: 'Mpya Angavu',
  Malam: 'Usiku',
  Emas: 'Dhahabu',
  Vintage: 'Zamani',
  'Neon Bening': 'Neon Safi',
  'Bintang Jatuh': 'Nyota Zinazoanguka',
  'Neon Pulse': 'Mpigo wa Neon',
  'Aurora Halo': 'Mwanga wa Aurora',
  'Prism 3D': 'Prism 3D',
  Starlight: 'Mwanga wa Nyota',
  'Holo Frame': 'Fremu ya Holo',
  'Nebula Aurora': 'Nebula ya Aurora',
  'Crystal Rim': 'Ukingo wa Kioo',
  'Rainbow Prism': 'Prism ya Upinde',
  'Prism Edge': 'Ukingo wa Prism',
  'Soft Glow': 'Mng’ao Laini',
  'Smooth Skin': 'Ngozi Laini',
  'Bright Face': 'Uso Angavu',
  'Pink Blush': 'Mashavu ya Waridi',
  'Rose Lips': 'Midomo ya Waridi',
  'Korean Style': 'Mtindo wa Kikorea',
  Glamour: 'Mvuto',
  'Doll Face': 'Uso Mwororo',
  Freckles: 'Madoa Laini',
  'Sparkle Eyes': 'Macho Yanayong’aa',
  'Sun Kissed': 'Mwangaza wa Jua',
  Fantasy: 'Ndoto',
  Artistic: 'Kisanii',
  'Soft Lighting': 'Mwanga Laini',
  'Face Glow': 'Mng’ao wa Uso',
  'Skin Smoothing': 'Ulainishaji wa Ngozi',
  'Skin Smooth': 'Ngozi Nyororo',
  'Natural Makeup': 'Urembo wa Asili',
  Makeup: 'Urembo',
  Nonaktif: 'Imezimwa',
  'Mahkota Aurora': 'Taji la Aurora',
  'Kacamata Aurora': 'Miwani ya Aurora',
  'Telinga Kucing': 'Masikio ya Paka',
  'Starlight Eyes': 'Macho ya Nyota',
  'Prism Halo': 'Mwanga wa Prism',
};

const FILTER_EFFECT_LABEL_PT: Record<string, string> = {
  Asli: 'Original',
  Normal: 'Normal',
  Aurora: 'Aurora',
  Crystal: 'Cristal',
  Prism: 'Prisma',
  Warm: 'Quente',
  Pearl: 'Pérola',
  aurora: 'Aurora',
  crystal: 'Cristal',
  prism: 'Prisma',
  warm: 'Quente',
  pearl: 'Pérola',
  sunset: 'Pôr do sol',
  'Tanpa Filter': 'Sem filtro',
  'Tanpa Efek': 'Sem efeito',
  Segar: 'Fresco',
  Malam: 'Noite',
  Emas: 'Dourado',
  Vintage: 'Vintage',
  'Neon Bening': 'Néon nítido',
  'Bintang Jatuh': 'Estrelas cadentes',
  'Neon Pulse': 'Pulso Néon',
  'Aurora Halo': 'Halo Aurora',
  'Prism 3D': 'Prisma 3D',
  Starlight: 'Luz estelar',
  'Holo Frame': 'Moldura Holo',
  'Nebula Aurora': 'Nebulosa Aurora',
  'Crystal Rim': 'Borda Cristal',
  'Rainbow Prism': 'Prisma Arco-Íris',
  'Prism Edge': 'Borda Prisma',
};

const FILTER_EFFECT_LABEL_TH: Record<string, string> = {
  Asli: 'ต้นฉบับ',
  Normal: 'ปกติ',
  Aurora: 'Aurora',
  Crystal: 'คริสตัล',
  Prism: 'ปริซึม',
  Warm: 'โทนอุ่น',
  Pearl: 'ไข่มุก',
  aurora: 'Aurora',
  crystal: 'คริสตัล',
  prism: 'ปริซึม',
  warm: 'โทนอุ่น',
  pearl: 'ไข่มุก',
  sunset: 'พระอาทิตย์ตก',
  'Tanpa Filter': 'ไม่ใส่ฟิลเตอร์',
  'Tanpa Efek': 'ไม่มีเอฟเฟกต์',
  Segar: 'สดใส',
  Malam: 'ยามค่ำคืน',
  Emas: 'สีทอง',
  Vintage: 'วินเทจ',
  'Neon Bening': 'นีออนคมชัด',
  'Bintang Jatuh': 'ดาวตก',
  'Neon Pulse': 'นีออนพัลส์',
  'Aurora Halo': 'วงแหวน Aurora',
  'Prism 3D': 'ปริซึม 3D',
  Starlight: 'แสงดาว',
  'Holo Frame': 'กรอบโฮโลแกรม',
  'Nebula Aurora': 'เนบิวลา Aurora',
  'Crystal Rim': 'ขอบแสงคริสตัล',
  'Rainbow Prism': 'ปริซึมสายรุ้ง',
  'Prism Edge': 'ขอบปริซึม',
};

const FILTER_EFFECT_LABEL_RU: Record<string, string> = {
  Asli: 'Оригинал',
  Normal: 'Обычный',
  Aurora: 'Aurora',
  Crystal: 'Кристалл',
  Prism: 'Призма',
  Warm: 'Тёплый',
  Pearl: 'Жемчуг',
  aurora: 'Aurora',
  crystal: 'Кристалл',
  prism: 'Призма',
  warm: 'Тёплый',
  pearl: 'Жемчуг',
  sunset: 'Закат',
  'Tanpa Filter': 'Без фильтра',
  'Tanpa Efek': 'Без эффектов',
  Segar: 'Свежий',
  Malam: 'Ночь',
  Emas: 'Золотой',
  Vintage: 'Винтаж',
  'Neon Bening': 'Чёткий неон',
  'Bintang Jatuh': 'Звездопад',
  'Neon Pulse': 'Неоновый импульс',
  'Aurora Halo': 'Ореол Aurora',
  'Prism 3D': 'Призма 3D',
  Starlight: 'Звёздный свет',
  'Holo Frame': 'Голо-рамка',
  'Nebula Aurora': 'Туманность Aurora',
  'Crystal Rim': 'Кристальный контур',
  'Rainbow Prism': 'Радужная призма',
  'Prism Edge': 'Грань призмы',
};

const FILTER_EFFECT_LABEL_KO: Record<string, string> = {
  Asli: '원본',
  Normal: '일반',
  Aurora: 'Aurora',
  Crystal: '크리스탈',
  Prism: '프리즘',
  Warm: '따뜻함',
  Pearl: '진주',
  aurora: 'Aurora',
  crystal: '크리스탈',
  prism: '프리즘',
  warm: '따뜻함',
  pearl: '진주',
  sunset: '노을',
  'Tanpa Filter': '필터 없음',
  'Tanpa Efek': '효과 없음',
  Segar: '상쾌함',
  Malam: '밤',
  Emas: '황금빛',
  Vintage: '빈티지',
  'Neon Bening': '선명한 네온',
  'Bintang Jatuh': '별똥별',
  'Neon Pulse': '네온 펄스',
  'Aurora Halo': 'Aurora 후광',
  'Prism 3D': '프리즘 3D',
  Starlight: '별빛',
  'Holo Frame': '홀로 프레임',
  'Nebula Aurora': '네뷸라 Aurora',
  'Crystal Rim': '크리스탈 테두리',
  'Rainbow Prism': '무지개 프리즘',
  'Prism Edge': '프리즘 엣지',
};

const FILTER_EFFECT_LABEL_TR: Record<string, string> = {
  Asli: 'Orijinal',
  Normal: 'Normal',
  Aurora: 'Aurora',
  Crystal: 'Kristal',
  Prism: 'Prizma',
  Warm: 'Sıcak',
  Pearl: 'İnci',
  aurora: 'Aurora',
  crystal: 'Kristal',
  prism: 'Prizma',
  warm: 'Sıcak',
  pearl: 'İnci',
  sunset: 'Gün Batımı',
  'Tanpa Filter': 'Filtresiz',
  'Tanpa Efek': 'Efektsiz',
  Segar: 'Ferah',
  Malam: 'Gece',
  Emas: 'Altın',
  Vintage: 'Retro',
  'Neon Bening': 'Berrak Neon',
  'Bintang Jatuh': 'Kayan Yıldızlar',
  'Neon Pulse': 'Neon Nabız',
  'Aurora Halo': 'Aurora Halesi',
  'Prism 3D': 'Prizma 3D',
  Starlight: 'Yıldız Işığı',
  'Holo Frame': 'Holo Çerçeve',
  'Nebula Aurora': 'Aurora Bulutsusu',
  'Crystal Rim': 'Kristal Çerçeve',
  'Rainbow Prism': 'Gökkuşağı Prizması',
  'Prism Edge': 'Prizma Kenarı',
};

const FILTER_EFFECT_LABEL_JA: Record<string, string> = {
  Asli: 'オリジナル',
  Normal: '標準',
  Aurora: 'Aurora',
  Crystal: 'クリスタル',
  Prism: 'プリズム',
  Warm: 'ウォーム',
  Pearl: 'パール',
  aurora: 'Aurora',
  crystal: 'クリスタル',
  prism: 'プリズム',
  warm: 'ウォーム',
  pearl: 'パール',
  sunset: 'サンセット',
  'Tanpa Filter': 'フィルターなし',
  'Tanpa Efek': 'エフェクトなし',
  Segar: 'フレッシュ',
  Malam: 'ナイト',
  Emas: 'ゴールド',
  Vintage: 'ヴィンテージ',
  'Neon Bening': 'クリアネオン',
  'Bintang Jatuh': '流れ星',
  'Neon Pulse': 'ネオンパルス',
  'Aurora Halo': 'Aurora ヘイロー',
  'Prism 3D': 'プリズム 3D',
  Starlight: 'スターライト',
  'Holo Frame': 'ホロフレーム',
  'Nebula Aurora': 'Aurora 星雲',
  'Crystal Rim': 'クリスタルエッジ',
  'Rainbow Prism': 'レインボープリズム',
  'Prism Edge': 'プリズムエッジ',
};

const FILTER_EFFECT_LABEL_VI: Record<string, string> = {
  Asli: 'Gốc',
  Normal: 'Bình thường',
  Aurora: 'Aurora',
  Crystal: 'Pha lê',
  Prism: 'Lăng kính',
  Warm: 'Ấm áp',
  Pearl: 'Ngọc trai',
  aurora: 'Aurora',
  crystal: 'Pha lê',
  prism: 'Lăng kính',
  warm: 'Ấm áp',
  pearl: 'Ngọc trai',
  sunset: 'Hoàng hôn',
  'Tanpa Filter': 'Không bộ lọc',
  'Tanpa Efek': 'Không hiệu ứng',
  Segar: 'Tươi mát',
  Malam: 'Ban đêm',
  Emas: 'Vàng kim',
  Vintage: 'Cổ điển',
  'Neon Bening': 'Neon trong trẻo',
  'Bintang Jatuh': 'Sao băng',
  'Neon Pulse': 'Nhịp Neon',
  'Aurora Halo': 'Vầng sáng Aurora',
  'Prism 3D': 'Lăng kính 3D',
  Starlight: 'Ánh sao',
  'Holo Frame': 'Khung Holo',
  'Nebula Aurora': 'Tinh vân Aurora',
  'Crystal Rim': 'Viền pha lê',
  'Rainbow Prism': 'Lăng kính cầu vồng',
  'Prism Edge': 'Cạnh lăng kính',
};

const FILTER_EFFECT_LABEL_BN: Record<string, string> = {
  Asli: 'আসল',
  Normal: 'স্বাভাবিক',
  Aurora: 'Aurora',
  Crystal: 'ক্রিস্টাল',
  Prism: 'প্রিজম',
  Warm: 'উষ্ণ',
  Pearl: 'মুক্তা',
  aurora: 'Aurora',
  crystal: 'ক্রিস্টাল',
  prism: 'প্রিজম',
  warm: 'উষ্ণ',
  pearl: 'মুক্তা',
  sunset: 'সূর্যাস্ত',
  'Tanpa Filter': 'ফিল্টার ছাড়া',
  'Tanpa Efek': 'ইফেক্ট ছাড়া',
  Segar: 'সতেজ',
  Malam: 'রাত',
  Emas: 'সোনালী',
  Vintage: 'ভিন্টেজ',
  'Neon Bening': 'স্বচ্ছ নিয়ন',
  'Bintang Jatuh': 'উল্কাপিণ্ড',
  'Neon Pulse': 'নিয়ন পালস',
  'Aurora Halo': 'Aurora হ্যালো',
  'Prism 3D': 'প্রিজম 3D',
  Starlight: 'তারার আলো',
  'Holo Frame': 'হলো ফ্রেম',
  'Nebula Aurora': 'Aurora নীহারিকা',
  'Crystal Rim': 'ক্রিস্টাল প্রান্ত',
  'Rainbow Prism': 'রংধনু প্রিজম',
  'Prism Edge': 'প্রিজম প্রান্ত',
};

const FILTER_EFFECT_LABEL_MS: Record<string, string> = {
  Asli: 'Asal',
  Normal: 'Normal',
  Aurora: 'Aurora',
  Crystal: 'Kristal',
  Prism: 'Prisma',
  Warm: 'Hangat',
  Pearl: 'Mutiara',
  aurora: 'Aurora',
  crystal: 'Kristal',
  prism: 'Prisma',
  warm: 'Hangat',
  pearl: 'Mutiara',
  sunset: 'Senja',
  'Tanpa Filter': 'Tanpa Penapis',
  'Tanpa Efek': 'Tanpa Kesan',
  Segar: 'Segar',
  Malam: 'Malam',
  Emas: 'Emas',
  Vintage: 'Vintaj',
  'Neon Bening': 'Neon Jernih',
  'Bintang Jatuh': 'Bintang Jatuh',
  'Neon Pulse': 'Denyut Neon',
  'Aurora Halo': 'Halo Aurora',
  'Prism 3D': 'Prisma 3D',
  Starlight: 'Cahaya Bintang',
  'Holo Frame': 'Bingkai Holo',
  'Nebula Aurora': 'Nebula Aurora',
  'Crystal Rim': 'Sisi Kristal',
  'Rainbow Prism': 'Prisma Pelangi',
  'Prism Edge': 'Pinggir Prisma',
};

const EXACT_ERROR_EN: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Please sign in first to perform this action.',
  'Email, username, dan password wajib diisi.': 'Email, username, and password are required.',
  'Password minimal 6 karakter.': 'Password must be at least 6 characters.',
  'Username minimal 3 karakter huruf/angka.': 'Username must be at least 3 alphanumeric characters.',
  'Email sudah terdaftar.': 'This email is already registered.',
  'Username sudah digunakan.': 'This username is already taken.',
  'Email dan password wajib diisi.': 'Email and password are required.',
  'Email atau password tidak sesuai.': 'Incorrect email or password.',
  'Kode verifikasi tidak cocok.': 'Verification code does not match.',
  'Akun dengan email tersebut tidak ditemukan.': 'No account found with that email address.',
  'Kode reset password telah dibuat.': 'Password reset code has been generated.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'Email, reset code, and new password (min. 6 chars) are required.',
  'Kode reset tidak valid.': 'Invalid reset code.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Password updated successfully. Please sign in again.',
  'Sesi tidak aktif.': 'Session is inactive. Please sign in.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Too many uploads. Please try again shortly.',
  'Format file tidak valid.': 'Invalid file format.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'File must be a supported video or image format.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'File size exceeds the 50 MB maximum limit.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Too many clip uploads. Please wait a moment.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Too many video merge requests. Please wait a moment.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Select between 2 and 20 videos to merge.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Video merge job not found or expired.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'You do not have access to this video merge job.',
  'Video tidak ditemukan.': 'Video not found.',
  'Video ini bersifat privat.': 'This video is private.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Posting too fast. Please wait a moment.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Please select or record a video before posting.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Only the video owner can edit or change privacy for this video.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'You can only delete your own videos.',
  'Video privat tidak dapat diunduh.': 'Private videos cannot be downloaded.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'The creator disabled downloads for this video.',
  'Identitas pemilik video tidak ditemukan.': 'Video owner identity not found.',
  'Identitas pemilik video (@username) tidak valid.': 'Invalid video owner handle (@username).',
  'Video tidak dapat diunduh.': 'Video cannot be downloaded.',
  'File sumber video tidak ditemukan di server.': 'Source video file was not found on the server.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'Official JivLaw icon asset is unavailable.',
  'Nama folder koleksi wajib diisi.': 'Collection folder name is required.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'A collection folder with that name already exists.',
  'ID video wajib disertakan.': 'Video ID is required.',
  'Komentar tidak boleh kosong.': 'Comment cannot be empty.',
  'Komentar dinonaktifkan oleh kreator.': 'Comments have been disabled by the creator.',
  'Komentar tidak ditemukan.': 'Comment not found.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Only the comment author can edit it.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Only the comment author can delete it.',
  'Profil tidak ditemukan.': 'Profile not found.',
  'Username minimal 3 karakter.': 'Username must be at least 3 characters.',
  'Username sudah dipakai.': 'Username is already taken.',
  'Pengguna tidak valid.': 'Invalid user.',
  'Penerima tidak valid.': 'Invalid recipient.',
  'Percakapan tidak ditemukan.': 'Conversation not found.',
  'Pesan tidak boleh kosong.': 'Message cannot be empty.',
  'Siaran tidak ditemukan.': 'LIVE stream not found.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Only the host can change LIVE settings.',
  'Hanya host yang dapat mengakhiri siaran.': 'Only the host can end this broadcast.',
  'Siaran tidak aktif.': 'Broadcast is no longer active.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'You have been blocked from this LIVE room by the host.',
  'Host menonaktifkan komentar untuk sementara.': 'The host temporarily disabled comments.',
  'Anda diblokir dari ruang LIVE ini.': 'You are blocked from this LIVE room.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Virtual gift not found in the Magic Lex catalog.',
  'Jumlah hadiah tidak valid.': 'Invalid gift quantity.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'The host is not accepting guest requests right now.',
  'Hanya host yang dapat mengatur tamu.': 'Only the host can manage guests.',
  'Hanya host yang dapat memoderasi pengguna.': 'Only the host can moderate users.',
  'Target pengguna tidak valid.': 'Invalid target user.',
  'Hanya host yang dapat mengatur mode PK.': 'Only the host can manage PK mode.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Minimum simulation withdrawal is 100 coins and cannot exceed your balance.',
  'Keranjang belanja kosong.': 'Shopping cart is empty.',
  'Produk tidak ditemukan.': 'Product not found.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'This browser does not support MediaDevices camera access.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Camera or microphone permission denied. Please enable camera access in your browser.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Camera or microphone permission denied. Please enable permissions in your browser settings.',
  'Tidak ada perangkat kamera ditemukan.': 'No camera device found.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'Camera is currently in use by another app. Close it and try again.',
  'Gagal mengakses kamera.': 'Failed to access camera.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Camera and microphone access is restricted by Preview or browser permissions. Allow Camera & Microphone in site settings, or open the app directly in your device browser.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Microphone permission was denied. Enable both Camera and Microphone permissions in your browser settings to start LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'Camera and microphone access requires a secure HTTPS connection.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Please enable Camera and Microphone permissions before starting a LIVE broadcast.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Tap the lock / permissions icon in your browser address bar and select Allow for both Camera and Microphone.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. On Android: open Settings > Apps > Browser/JivLaw > Permissions, then enable Camera and Microphone.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. If Google AI Studio Preview iframe blocks device permissions, open the app URL directly in Chrome or your Android browser.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Close any other app currently using the camera, then tap the button below to activate.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Make sure your device has an active camera & microphone, then tap the button below to retry.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Once permissions are enabled, tap the button below to activate your live camera & microphone.',
  'Video gagal dimuat': 'Failed to load video',
  'MediaRecorder canvas tidak didukung': 'Canvas recording is not supported on this device',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'DEMO simulation recorded. Real-money transactions require official payment gateway integration.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Order saved awaiting Payment Gateway configuration (no fake payment processed).',
  'Memeriksa metadata seluruh video...': 'Checking metadata for all videos...',
  'Penggabungan gagal': 'Merge failed',
  'Gagal menggabungkan video.': 'Failed to merge videos.',
  'Salah satu file tidak memiliki stream video yang valid.':
    'One of the files does not contain a valid video stream.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'All clips must have a valid video URL before merging.',
  'Menyatukan seluruh video & audio...': 'Combining all video & audio tracks...',
  'Menerapkan transisi halus & menyatukan audio...': 'Applying smooth transitions & combining audio...',
  'Video gabungan siap diputar & diposting!': 'Merged video is ready to play & post!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.':
    'Audio format must be MP3, WAV, AAC, M4A, or OGG.',
  'Unggahan audio dibatalkan.': 'Audio upload was cancelled.',
  'Gagal membaca file audio pribadi.': 'Failed to read personal audio file.',
  'Gagal menyimpan audio pribadi sementara.': 'Failed to save temporary personal audio.',
  'File audio kosong.': 'Audio file is empty.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.':
    'Too many audio mix requests. Please wait a moment.',
  'URL video wajib disertakan.': 'Video URL is required.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'Personal audio file access is invalid or has expired.',
  'Token atau API Key wajib diisi.': 'Token or API Key is required.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Please enter your Fonnte Token first.',
  'Masukkan API Key Translator terlebih dahulu.': 'Please enter your Translator API Key first.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Unable to reach Fonnte API server. Please check your internet connection.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Unable to reach Translation API service. Please check your internet connection.',
};

const EXACT_ERROR_AR: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'يرجى تسجيل الدخول أولًا لتنفيذ هذا الإجراء.',
  'Email, username, dan password wajib diisi.': 'البريد الإلكتروني واسم المستخدم وكلمة المرور حقول مطلوبة.',
  'Password minimal 6 karakter.': 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
  'Username minimal 3 karakter huruf/angka.': 'يجب أن يتكون اسم المستخدم من 3 أحرف أو أرقام على الأقل.',
  'Email sudah terdaftar.': 'هذا البريد الإلكتروني مسجّل بالفعل.',
  'Username sudah digunakan.': 'اسم المستخدم مستخدم بالفعل.',
  'Email dan password wajib diisi.': 'البريد الإلكتروني وكلمة المرور مطلوبان.',
  'Email atau password tidak sesuai.': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  'Kode verifikasi tidak cocok.': 'رمز التحقق غير متطابق.',
  'Akun dengan email tersebut tidak ditemukan.': 'لم يتم العثور على حساب بهذا البريد الإلكتروني.',
  'Kode reset password telah dibuat.': 'تم إنشاء رمز استعادة كلمة المرور.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'البريد الإلكتروني ورمز الاستعادة وكلمة المرور الجديدة (6 أحرف على الأقل) حقول مطلوبة.',
  'Kode reset tidak valid.': 'رمز الاستعادة غير صالح.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'تم تحديث كلمة المرور بنجاح. يرجى تسجيل الدخول مجددًا.',
  'Sesi tidak aktif.': 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'عمليات الرفع كثيرة جدًا. يرجى المحاولة بعد قليل.',
  'Format file tidak valid.': 'صيغة الملف غير صالحة.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'يجب أن يكون الملف بصيغة فيديو أو صورة مدعومة.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'حجم الملف يتجاوز الحد الأقصى المسموح به وهو 50 ميغابايت.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'عمليات رفع المقاطع كثيرة جدًا. يرجى الانتظار قليلًا.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'طلبات دمج الفيديو كثيرة جدًا. يرجى الانتظار قليلًا.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'اختر ما بين 2 إلى 20 فيديو للدمج.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'مهمة دمج الفيديو غير موجودة أو انتهت صلاحيتها.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'ليست لديك صلاحية الوصول إلى مهمة الدمج هذه.',
  'Video tidak ditemukan.': 'لم يتم العثور على الفيديو.',
  'Video ini bersifat privat.': 'هذا الفيديو خاص.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'النشر سريع جدًا. يرجى الانتظار قليلًا.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'يجب اختيار فيديو أو تسجيله قبل النشر.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'يحق لمالك الفيديو فقط تعديله أو ضبط خصوصيته.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'يمكنك حذف مقاطع الفيديو الخاصة بك فقط.',
  'Video privat tidak dapat diunduh.': 'لا يمكن تنزيل مقاطع الفيديو الخاصة.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'قام منشئ المحتوى بتعطيل تنزيل هذا الفيديو.',
  'Identitas pemilik video tidak ditemukan.': 'لم يتم العثور على هوية مالك الفيديو.',
  'Identitas pemilik video (@username) tidak valid.': 'معرّف مالك الفيديو غير صالح.',
  'Video tidak dapat diunduh.': 'تعذر تنزيل الفيديو.',
  'File sumber video tidak ditemukan di server.': 'لم يتم العثور على ملف الفيديو الأصلي على الخادم.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'أيقونة JivLaw الرسمية غير متاحة حاليًا.',
  'Nama folder koleksi wajib diisi.': 'اسم مجلد المجموعة مطلوب.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'يوجد مجلد مجموعة بهذا الاسم بالفعل.',
  'ID video wajib disertakan.': 'معرّف الفيديو مطلوب.',
  'Komentar tidak boleh kosong.': 'لا يمكن إرسال تعليق فارغ.',
  'Komentar dinonaktifkan oleh kreator.': 'التعليقات معطّلة من قِبل صانع المحتوى.',
  'Komentar tidak ditemukan.': 'لم يتم العثور على التعليق.',
  'Hanya pemilik komentar yang dapat mengedit.': 'يحق لصاحب التعليق فقط تعديله.',
  'Hanya pemilik komentar yang dapat menghapus.': 'يحق لصاحب التعليق فقط حذفه.',
  'Profil tidak ditemukan.': 'لم يتم العثور على الملف الشخصي.',
  'Username minimal 3 karakter.': 'يجب أن يتكون اسم المستخدم من 3 أحرف على الأقل.',
  'Username sudah dipakai.': 'اسم المستخدم مستخدم بالفعل.',
  'Pengguna tidak valid.': 'المستخدم غير صالح.',
  'Penerima tidak valid.': 'المستلم غير صالح.',
  'Percakapan tidak ditemukan.': 'لم يتم العثور على المحادثة.',
  'Pesan tidak boleh kosong.': 'لا يمكن إرسال رسالة فارغة.',
  'Siaran tidak ditemukan.': 'لم يتم العثور على البث المباشر.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'يحق للمضيف فقط تغيير إعدادات البث المباشر.',
  'Hanya host yang dapat mengakhiri siaran.': 'يحق للمضيف فقط إنهاء البث.',
  'Siaran tidak aktif.': 'البث المباشر لم يعد نشطًا.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'تم حظرك من غرفة البث هذه بواسطة المضيف.',
  'Host menonaktifkan komentar untuk sementara.': 'عطّل المضيف التعليقات مؤقتًا.',
  'Anda diblokir dari ruang LIVE ini.': 'أنت محظور من غرفة البث هذه.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'لم يتم العثور على الهدية الافتراضية في كتالوج Magic Lex.',
  'Jumlah hadiah tidak valid.': 'عدد الهدايا غير صالح.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'المضيف لا يستقبل طلبات الضيوف حاليًا.',
  'Hanya host yang dapat mengatur tamu.': 'يحق للمضيف فقط إدارة الضيوف.',
  'Hanya host yang dapat memoderasi pengguna.': 'يحق للمضيف فقط إشراف المستخدمين.',
  'Target pengguna tidak valid.': 'المستخدم المستهدف غير صالح.',
  'Hanya host yang dapat mengatur mode PK.': 'يحق للمضيف فقط إدارة وضع التحدي.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'الحد الأدنى لطلب السحب التجريبي هو 100 عملة ولا يتجاوز رصيدك.',
  'Keranjang belanja kosong.': 'سلة التسوق فارغة.',
  'Produk tidak ditemukan.': 'لم يتم العثور على المنتج.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'هذا المتصفح لا يدعم الوصول إلى الكاميرا.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'تم رفض إذن الكاميرا أو الميكروفون. يرجى تفعيل الإذن في إعدادات المتصفح.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'تم رفض إذن الكاميرا أو الميكروفون. يرجى تفعيل الأذونات في إعدادات المتصفح.',
  'Tidak ada perangkat kamera ditemukan.': 'لم يتم العثور على كاميرا متصلة.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'الكاميرا قيد الاستخدام من قِبل تطبيق آخر. أغلقه ثم حاول مجددًا.',
  'Gagal mengakses kamera.': 'تعذر الوصول إلى الكاميرا.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'تم تقييد الوصول إلى الكاميرا والميكروفون بسبب أذونات المعاينة أو المتصفح. اسمح بالكاميرا والميكروفون في إعدادات الموقع أو افتح التطبيق مباشرة في متصفح جهازك.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'تم رفض إذن الميكروفون. فعّل أذونات الكاميرا والميكروفون في إعدادات المتصفح لبدء البث المباشر.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'يتطلب الوصول إلى الكاميرا والميكروفون اتصال HTTPS آمنًا.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'يرجى تفعيل أذونات الكاميرا والميكروفون قبل بدء البث المباشر.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. اضغط على أيقونة القفل أو الأذونات في شريط عنوان المتصفح واختر السماح للكاميرا والميكروفون.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. على Android: افتح الإعدادات > التطبيقات > المتصفح/JivLaw > الأذونات، ثم فعّل الكاميرا والميكروفون.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. إذا قيّد إطار معاينة Google AI Studio الأذونات، افتح رابط التطبيق مباشرة في Chrome أو متصفح Android.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. أغلق أي تطبيق آخر يستخدم الكاميرا حاليًا، ثم اضغط على الزر أدناه للتفعيل.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. تأكد من وجود كاميرا وميكروفون نشطين على جهازك، ثم اضغط على الزر أدناه لإعادة المحاولة.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. بعد تفعيل الأذونات، اضغط على الزر أدناه لتشغيل الكاميرا والميكروفون مباشرة.',
  'Video gagal dimuat': 'تعذر تحميل الفيديو',
  'MediaRecorder canvas tidak didukung': 'تسجيل اللوحة غير مدعوم على هذا الجهاز',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'تم تسجيل المحاكاة التجريبية. تتطلب المعاملات المالية الحقيقية ربط بوابة دفع رسمية.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'تم حفظ الطلب بحالة بانتظار إعداد بوابة الدفع (لا توجد مدفوعات وهمية).',
  'Memeriksa metadata seluruh video...': 'جارٍ التحقق من بيانات جميع مقاطع الفيديو...',
  'Penggabungan gagal': 'تعذر الدمج',
  'Gagal menggabungkan video.': 'تعذر دمج مقاطع الفيديو.',
  'Salah satu file tidak memiliki stream video yang valid.':
    'أحد الملفات المختارة لا يحتوي على مسار فيديو صالح.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'يجب أن تمتلك جميع المقاطع روابط فيديو صالحة قبل الدمج.',
  'Menyatukan seluruh video & audio...': 'جارٍ دمج جميع مسارات الفيديو والصوت...',
  'Menerapkan transisi halus & menyatukan audio...': 'جارٍ تطبيق الانتقالات الناعمة ودمج الصوت...',
  'Video gabungan siap diputar & diposting!': 'الفيديو المدمج جاهز للتشغيل والنشر!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.':
    'يجب أن تكون صيغة الصوت MP3 أو WAV أو AAC أو M4A أو OGG.',
  'Unggahan audio dibatalkan.': 'تم إلغاء رفع الملف الصوتي.',
  'Gagal membaca file audio pribadi.': 'تعذرت قراءة الملف الصوتي الشخصي.',
  'Gagal menyimpan audio pribadi sementara.': 'تعذر حفظ الملف الصوتي مؤقتًا.',
  'File audio kosong.': 'الملف الصوتي فارغ.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.':
    'طلبات دمج الصوت كثيرة جدًا. يرجى الانتظار قليلًا.',
  'URL video wajib disertakan.': 'رابط الفيديو مطلوب.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'صلاحية الوصول إلى الملف الصوتي الشخصي غير صالحة أو منتهية.',
  'Token atau API Key wajib diisi.': 'الرمز أو مفتاح الواجهة البرمجية مطلوب.',
  'Masukkan Token Fonnte terlebih dahulu.': 'يرجى إدخال رمز Fonnte أولًا.',
  'Masukkan API Key Translator terlebih dahulu.': 'يرجى إدخال مفتاح المترجم أولًا.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'تعذر الاتصال بخادم Fonnte API. يرجى التحقق من اتصال الإنترنت.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'تعذر الاتصال بخدمة Translation API. يرجى التحقق من اتصال الإنترنت.',
};

const EXACT_ERROR_ZH: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': '请先登录后再执行此操作。',
  'Email, username, dan password wajib diisi.': '邮箱、用户名和密码均为必填项。',
  'Password minimal 6 karakter.': '密码长度至少需要 6 位字符。',
  'Username minimal 3 karakter huruf/angka.': '用户名至少需要 3 位字母或数字。',
  'Email sudah terdaftar.': '该邮箱已被注册。',
  'Username sudah digunakan.': '该用户名已被占用。',
  'Email dan password wajib diisi.': '请输入邮箱和密码。',
  'Email atau password tidak sesuai.': '邮箱或密码不正确。',
  'Kode verifikasi tidak cocok.': '验证码不匹配。',
  'Akun dengan email tersebut tidak ditemukan.': '未找到使用该邮箱的账号。',
  'Kode reset password telah dibuat.': '密码重置验证码已生成。',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    '请输入邮箱、重置验证码和新密码（至少 6 位字符）。',
  'Kode reset tidak valid.': '重置验证码无效。',
  'Password berhasil diperbarui. Silakan masuk kembali.': '密码更新成功，请重新登录。',
  'Sesi tidak aktif.': '登录状态已失效，请重新登录。',
  'Terlalu banyak unggahan. Coba lagi sebentar.': '上传过于频繁，请稍后再试。',
  'Format file tidak valid.': '文件格式无效。',
  'Tipe file harus berupa video atau gambar yang didukung.': '文件必须为受支持的视频或图片格式。',
  'Ukuran file melebihi batas maksimum 50 MB.': '文件大小超过了 50 MB 的最大限制。',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': '片段上传过于频繁，请稍候。',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': '视频合成请求过于频繁，请稍候。',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': '请选择至少 2 个、最多 20 个视频进行合并。',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': '未找到视频合并任务或任务已过期。',
  'Tidak memiliki akses ke tugas penggabungan video ini.': '您无权访问此视频合并任务。',
  'Video tidak ditemukan.': '未找到该视频。',
  'Video ini bersifat privat.': '该视频为私密视频。',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': '发布过于频繁，请稍候再试。',
  'Video wajib dipilih atau direkam sebelum memposting.': '发布前请先选择或录制视频。',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    '只有视频作者才能编辑此视频或修改其隐私设置。',
  'Kamu hanya dapat menghapus video milikmu sendiri.': '您只能删除自己发布的视频。',
  'Video privat tidak dapat diunduh.': '私密视频不可下载。',
  'Kreator menonaktifkan unduhan untuk video ini.': '创作者已关闭该视频的下载权限。',
  'Identitas pemilik video tidak ditemukan.': '未找到视频作者信息。',
  'Identitas pemilik video (@username) tidak valid.': '视频作者账号标识无效。',
  'Video tidak dapat diunduh.': '无法下载该视频。',
  'File sumber video tidak ditemukan di server.': '服务器上未找到该视频源文件。',
  'Aset ikon resmi JivLaw tidak tersedia.': 'JivLaw 官方图标资源暂不可用。',
  'Nama folder koleksi wajib diisi.': '请填写收藏夹名称。',
  'Folder koleksi dengan nama tersebut sudah ada.': '已存在同名收藏夹。',
  'ID video wajib disertakan.': '缺少视频标识。',
  'Komentar tidak boleh kosong.': '评论内容不能为空。',
  'Komentar dinonaktifkan oleh kreator.': '创作者已关闭评论功能。',
  'Komentar tidak ditemukan.': '未找到该评论。',
  'Hanya pemilik komentar yang dapat mengedit.': '只有评论作者才能编辑。',
  'Hanya pemilik komentar yang dapat menghapus.': '只有评论作者才能删除。',
  'Profil tidak ditemukan.': '未找到用户主页。',
  'Username minimal 3 karakter.': '用户名至少需要 3 位字符。',
  'Username sudah dipakai.': '该用户名已被使用。',
  'Pengguna tidak valid.': '无效用户。',
  'Penerima tidak valid.': '接收方无效。',
  'Percakapan tidak ditemukan.': '未找到对话记录。',
  'Pesan tidak boleh kosong.': '消息内容不能为空。',
  'Siaran tidak ditemukan.': '未找到该直播间。',
  'Hanya host yang dapat mengubah pengaturan LIVE.': '只有主播可以更改直播设置。',
  'Hanya host yang dapat mengakhiri siaran.': '只有主播可以结束本场直播。',
  'Siaran tidak aktif.': '直播已结束。',
  'Anda diblokir dari ruang LIVE ini oleh host.': '您已被主播拉黑出当前直播间。',
  'Host menonaktifkan komentar untuk sementara.': '主播暂时关闭了评论功能。',
  'Anda diblokir dari ruang LIVE ini.': '您已被该直播间屏蔽。',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Magic Lex 礼物列表中未找到该虚拟礼物。',
  'Jumlah hadiah tidak valid.': '礼物数量无效。',
  'Host tidak mengizinkan permintaan tamu saat ini.': '主播当前未开放连麦申请。',
  'Hanya host yang dapat mengatur tamu.': '只有主播可以管理连麦嘉宾。',
  'Hanya host yang dapat memoderasi pengguna.': '只有主播可以进行用户管理。',
  'Target pengguna tidak valid.': '目标用户无效。',
  'Hanya host yang dapat mengatur mode PK.': '只有主播可以控制 PK 对战模式。',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    '单次模拟提现最低为 100 金币，且不能超出当前余额。',
  'Keranjang belanja kosong.': '购物车为空。',
  'Produk tidak ditemukan.': '未找到该商品。',
  'Browser ini tidak mendukung akses kamera MediaDevices.': '当前浏览器不支持摄像头媒体调用功能。',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    '摄像头或麦克风权限被拒绝，请在浏览器设置中启用访问权限。',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    '摄像头或麦克风权限被拒绝，请在浏览器设置中允许访问。',
  'Tidak ada perangkat kamera ditemukan.': '未检测到摄像头设备。',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    '摄像头正被其他应用占用，请关闭后重试。',
  'Gagal mengakses kamera.': '访问摄像头失败。',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    '摄像头和麦克风访问受到预览或浏览器权限限制。请在网站设置中允许摄像头和麦克风，或直接在设备浏览器中打开。',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    '麦克风权限被拒绝。请在浏览器设置中同时开启摄像头和麦克风权限后再开始直播。',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    '访问摄像头和麦克风需要安全的 HTTPS 连接。',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    '请在开始直播前开启摄像头和麦克风权限。',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. 点击浏览器地址栏中的锁形/权限图标，将摄像头和麦克风设为“允许”。',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. 在 Android 上：打开 设置 > 应用 > 浏览器/JivLaw > 权限，开启相机和麦克风。',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. 如果 Google AI Studio Preview 框架限制了设备权限，请直接在 Chrome 或 Android 浏览器中打开应用链接。',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. 请关闭正在使用摄像头的其他应用，然后点击下方按钮启用。',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. 请确保设备拥有可用的摄像头和麦克风，然后点击下方按钮重试。',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. 开启权限后，点击下方按钮即可实时启动摄像头和麦克风。',
  'Video gagal dimuat': '视频加载失败',
  'MediaRecorder canvas tidak didukung': '当前设备不支持画布录像合成',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    '演示模拟记录已保存。真实货币交易需要接入官方支付网关。',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    '订单已保存为等待支付网关配置状态（不处理虚假支付）。',
  'Memeriksa metadata seluruh video...': '正在校验全部视频信息...',
  'Penggabungan gagal': '合并失败',
  'Gagal menggabungkan video.': '视频合并失败。',
  'Salah satu file tidak memiliki stream video yang valid.': '其中某个文件不包含有效的视频画面轨道。',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.': '合并前所有片段必须具有有效的视频地址。',
  'Menyatukan seluruh video & audio...': '正在合并所有视频画面与音频轨道...',
  'Menerapkan transisi halus & menyatukan audio...': '正在应用平滑转场与音频融合...',
  'Video gabungan siap diputar & diposting!': '合并视频已就绪，可预览与发布！',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.':
    '音频格式必须为 MP3、WAV、AAC、M4A 或 OGG。',
  'Unggahan audio dibatalkan.': '已取消上传音频。',
  'Gagal membaca file audio pribadi.': '读取本地音频文件失败。',
  'Gagal menyimpan audio pribadi sementara.': '临时保存本地音频失败。',
  'File audio kosong.': '音频文件为空。',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': '音频合成请求过于频繁，请稍候。',
  'URL video wajib disertakan.': '必须提供视频地址。',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.': '本地音频文件访问权限无效或已过期。',
  'Token atau API Key wajib diisi.': '必须填写令牌或 API 密钥。',
  'Masukkan Token Fonnte terlebih dahulu.': '请先输入 Fonnte 令牌。',
  'Masukkan API Key Translator terlebih dahulu.': '请先输入翻译 API 密钥。',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    '无法连接 Fonnte API 服务器，请检查网络连接。',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    '无法连接 Translation API 服务，请检查网络连接。',
};

const EXACT_ERROR_HI: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'यह कार्य करने के लिए कृपया पहले लॉग इन करें।',
  'Akses ditolak: panel ini khusus Admin.': 'पहुँच अस्वीकृत: यह पैनल केवल एडमिन के लिए है।',
  'Email, username, dan password wajib diisi.': 'ईमेल, यूज़रनेम और पासवर्ड भरना अनिवार्य है।',
  'Password minimal 6 karakter.': 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
  'Username minimal 3 karakter huruf/angka.': 'यूज़रनेम कम से कम 3 अक्षरों/अंकों का होना चाहिए।',
  'Email sudah terdaftar.': 'यह ईमेल पहले से पंजीकृत है।',
  'Username sudah digunakan.': 'यह यूज़रनेम पहले से उपयोग में है।',
  'Email dan password wajib diisi.': 'ईमेल और पासवर्ड भरना अनिवार्य है।',
  'Email atau password tidak sesuai.': 'ईमेल या पासवर्ड गलत है।',
  'Kode verifikasi tidak cocok.': 'सत्यापन कोड मेल नहीं खाता।',
  'Akun dengan email tersebut tidak ditemukan.': 'इस ईमेल से जुड़ा कोई खाता नहीं मिला।',
  'Kode reset password telah dibuat.': 'पासवर्ड रीसेट कोड बना दिया गया है।',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'ईमेल, रीसेट कोड और नया पासवर्ड (कम से कम 6 अक्षर) भरना अनिवार्य है।',
  'Kode reset tidak valid.': 'रीसेट कोड अमान्य है।',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'पासवर्ड सफलतापूर्वक अपडेट हो गया। कृपया पुनः लॉग इन करें।',
  'Sesi tidak aktif.': 'सत्र निष्क्रिय है। कृपया पुनः लॉग इन करें।',
  'Nomor WhatsApp tidak valid.': 'अमान्य WhatsApp नंबर।',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'बहुत अधिक OTP अनुरोध। कृपया थोड़ी देर प्रतीक्षा करें।',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'यह WhatsApp नंबर पहले से पंजीकृत है। कृपया WhatsApp से लॉग इन का उपयोग करें।',
  'Masukkan 6 digit kode OTP.': 'कृपया 6 अंकों का OTP कोड दर्ज करें।',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'OTP कोड नहीं मिला या समाप्त हो गया है। कृपया OTP पुनः भेजें।',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'OTP कोड समाप्त हो गया है (5 मिनट के लिए मान्य)। कृपया OTP पुनः भेजें।',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'OTP प्रयास की सीमा पूरी हो गई (अधिकतम 5 बार)। कृपया नया OTP कोड माँगें।',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'बहुत अधिक गलत OTP प्रयास (अधिकतम 5 बार)। कृपया नया OTP कोड पुनः भेजें।',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'WhatsApp OTP सत्यापन समाप्त हो गया है। कृपया पुनः प्रयास करें।',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'बहुत अधिक अपलोड। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
  'Format file tidak valid.': 'अमान्य फ़ाइल फ़ॉर्मेट।',
  'Tipe file harus berupa video atau gambar yang didukung.': 'फ़ाइल समर्थित वीडियो या चित्र फ़ॉर्मेट में होनी चाहिए।',
  'Ukuran file melebihi batas maksimum 50 MB.': 'फ़ाइल का आकार 50 MB की अधिकतम सीमा से अधिक है।',
  'Ukuran file video tidak valid atau kosong.': 'वीडियो फ़ाइल का आकार अमान्य या खाली है।',
  'Ukuran satu klip video maksimal 250 MB.': 'एक वीडियो क्लिप का अधिकतम आकार 250 MB है।',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'वीडियो अपलोड सत्र नहीं मिला या समाप्त हो गया है।',
  'Tidak memiliki akses ke sesi unggahan ini.': 'आपको इस अपलोड सत्र तक पहुँच नहीं है।',
  'Offset potongan file tidak valid.': 'अमान्य फ़ाइल खंड स्थिति।',
  'File unggahan sementara tidak ditemukan.': 'अस्थायी अपलोड फ़ाइल नहीं मिली।',
  'File video kosong atau tidak terbaca.': 'वीडियो फ़ाइल खाली है या पढ़ी नहीं जा सकी।',
  'File tidak valid atau gagal diproses.': 'फ़ाइल अमान्य है या प्रोसेस नहीं हो सकी।',
  'File video tidak valid atau gagal diproses.': 'वीडियो फ़ाइल अमान्य है या प्रोसेस नहीं हो सकी।',
  'File tidak mengandung stream video yang valid.': 'फ़ाइल में कोई मान्य वीडियो स्ट्रीम नहीं है।',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'बहुत अधिक क्लिप अपलोड। कृपया थोड़ी प्रतीक्षा करें।',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'बहुत अधिक वीडियो जोड़ने के अनुरोध। कृपया थोड़ी प्रतीक्षा करें।',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'जोड़ने के लिए कम से कम 2 और अधिकतम 20 वीडियो चुनें।',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'वीडियो जोड़ने का कार्य नहीं मिला या समाप्त हो गया है।',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'आपको इस वीडियो जोड़ने के कार्य तक पहुँच नहीं है।',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'असमर्थित ऑडियो फ़ॉर्मेट। कृपया MP3, WAV, AAC, M4A, OGG, OPUS, FLAC या AMR का उपयोग करें।',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'बहुत अधिक वीडियो निर्यात अनुरोध। कृपया थोड़ी प्रतीक्षा करें।',
  'Video tidak ditemukan.': 'वीडियो नहीं मिला।',
  'Video ini bersifat privat.': 'यह वीडियो निजी है।',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'बहुत तेज़ी से पोस्ट किया जा रहा है। कृपया थोड़ी प्रतीक्षा करें।',
  'Video wajib dipilih atau direkam sebelum memposting.': 'पोस्ट करने से पहले वीडियो चुनना या रिकॉर्ड करना आवश्यक है।',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'केवल वीडियो मालिक ही इस वीडियो को संपादित या इसकी गोपनीयता बदल सकता है।',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'आप केवल अपने स्वयं के वीडियो ही हटा सकते हैं।',
  'Video privat tidak dapat diunduh.': 'निजी वीडियो डाउनलोड नहीं किए जा सकते।',
  'Kreator menonaktifkan unduhan untuk video ini.': 'क्रिएटर ने इस वीडियो के लिए डाउनलोड बंद कर दिया है।',
  'Identitas pemilik video tidak ditemukan.': 'वीडियो मालिक की पहचान नहीं मिली।',
  'Identitas pemilik video (@username) tidak valid.': 'वीडियो मालिक का हैंडल (@username) अमान्य है।',
  'Video tidak dapat diunduh.': 'वीडियो डाउनलोड नहीं किया जा सकता।',
  'File sumber video tidak ditemukan di server.': 'सर्वर पर मूल वीडियो फ़ाइल नहीं मिली।',
  'Aset ikon resmi JivLaw tidak tersedia.': 'आधिकारिक JivLaw आइकन उपलब्ध नहीं है।',
  'Nama folder koleksi wajib diisi.': 'संग्रह फ़ोल्डर का नाम आवश्यक है।',
  'Folder koleksi dengan nama tersebut sudah ada.': 'इस नाम का संग्रह फ़ोल्डर पहले से मौजूद है।',
  'ID video wajib disertakan.': 'वीडियो पहचान आवश्यक है।',
  'Komentar tidak boleh kosong.': 'टिप्पणी खाली नहीं हो सकती।',
  'Komentar dinonaktifkan oleh kreator.': 'क्रिएटर द्वारा टिप्पणियाँ बंद की गई हैं।',
  'Komentar tidak ditemukan.': 'टिप्पणी नहीं मिली।',
  'Hanya pemilik komentar yang dapat mengedit.': 'केवल टिप्पणी के लेखक ही इसे संपादित कर सकते हैं।',
  'Hanya pemilik komentar yang dapat menghapus.': 'केवल टिप्पणी के लेखक ही इसे हटा सकते हैं।',
  'Profil tidak ditemukan.': 'प्रोफ़ाइल नहीं मिली।',
  'Username minimal 3 karakter.': 'यूज़रनेम कम से कम 3 अक्षरों का होना चाहिए।',
  'Username sudah dipakai.': 'यह यूज़रनेम पहले से उपयोग में है।',
  'Pengguna tidak valid.': 'अमान्य उपयोगकर्ता।',
  'Penerima tidak valid.': 'अमान्य प्राप्तकर्ता।',
  'Percakapan tidak ditemukan.': 'बातचीत नहीं मिली।',
  'Pesan tidak boleh kosong.': 'संदेश खाली नहीं हो सकता।',
  'Siaran tidak ditemukan.': 'LIVE प्रसारण नहीं मिला।',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'केवल होस्ट ही LIVE सेटिंग्स बदल सकता है।',
  'Hanya host yang dapat mengakhiri siaran.': 'केवल होस्ट ही प्रसारण समाप्त कर सकता है।',
  'Siaran tidak aktif.': 'प्रसारण अब सक्रिय नहीं है।',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'होस्ट ने आपको इस LIVE रूम से ब्लॉक कर दिया है।',
  'Host menonaktifkan komentar untuk sementara.': 'होस्ट ने अस्थायी रूप से टिप्पणियाँ बंद कर दी हैं।',
  'Anda diblokir dari ruang LIVE ini.': 'आप इस LIVE रूम से ब्लॉक हैं।',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Magic Lex सूची में यह वर्चुअल उपहार नहीं मिला।',
  'Jumlah hadiah tidak valid.': 'उपहार की संख्या अमान्य है।',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'होस्ट इस समय अतिथि अनुरोध स्वीकार नहीं कर रहा है।',
  'Hanya host yang dapat mengatur tamu.': 'केवल होस्ट ही अतिथियों को प्रबंधित कर सकता है।',
  'Hanya host yang dapat memoderasi pengguna.': 'केवल होस्ट ही उपयोगकर्ताओं को नियंत्रित कर सकता है।',
  'Target pengguna tidak valid.': 'लक्ष्य उपयोगकर्ता अमान्य है।',
  'Hanya host yang dapat mengatur mode PK.': 'केवल होस्ट ही PK मोड नियंत्रित कर सकता है।',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'न्यूनतम सिमुलेशन निकासी 100 सिक्के है और शेष राशि से अधिक नहीं हो सकती।',
  'Keranjang belanja kosong.': 'शॉपिंग कार्ट खाली है।',
  'Produk tidak ditemukan.': 'उत्पाद नहीं मिला।',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'यह ब्राउज़र MediaDevices कैमरा एक्सेस का समर्थन नहीं करता।',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'कैमरा या माइक्रोफ़ोन की अनुमति अस्वीकार की गई। कृपया अपने ब्राउज़र में कैमरा अनुमति चालू करें।',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'कैमरा या माइक्रोफ़ोन की अनुमति अस्वीकार की गई। कृपया अपनी ब्राउज़र सेटिंग्स में अनुमति चालू करें।',
  'Tidak ada perangkat kamera ditemukan.': 'कोई कैमरा डिवाइस नहीं मिला।',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'कैमरा किसी अन्य ऐप द्वारा उपयोग किया जा रहा है। उसे बंद करें और पुनः प्रयास करें।',
  'Gagal mengakses kamera.': 'कैमरा एक्सेस करने में विफल।',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'प्रीव्यू या ब्राउज़र अनुमतियों के कारण कैमरा और माइक्रोफ़ोन एक्सेस सीमित है। साइट सेटिंग्स में कैमरा और माइक्रोफ़ोन की अनुमति दें, या ऐप को सीधे डिवाइस ब्राउज़र में खोलें।',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'माइक्रोफ़ोन की अनुमति अस्वीकार की गई। LIVE शुरू करने के लिए ब्राउज़र सेटिंग्स में कैमरा और माइक्रोफ़ोन दोनों अनुमतियाँ चालू करें।',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'कैमरा और माइक्रोफ़ोन एक्सेस के लिए सुरक्षित HTTPS कनेक्शन आवश्यक है।',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'LIVE प्रसारण शुरू करने से पहले कृपया कैमरा और माइक्रोफ़ोन की अनुमति दें।',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. ब्राउज़र के एड्रेस बार में लॉक/अनुमति आइकन पर टैप करें और कैमरा व माइक्रोफ़ोन को अनुमति दें चुनें।',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Android पर: Settings > Apps > Browser/JivLaw > Permissions खोलें और Camera तथा Microphone चालू करें।',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. यदि Google AI Studio Preview फ़्रेम अनुमति रोक रहा है, तो ऐप का URL सीधे Chrome या Android ब्राउज़र में खोलें।',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. कैमरे का उपयोग कर रहे अन्य ऐप्स बंद करें, फिर सक्रिय करने के लिए नीचे दिए बटन पर टैप करें।',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. सुनिश्चित करें कि आपके डिवाइस में सक्रिय कैमरा और माइक्रोफ़ोन है, फिर पुनः प्रयास करने के लिए नीचे टैप करें।',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. अनुमति चालू होने के बाद, लाइव कैमरा और माइक्रोफ़ोन शुरू करने के लिए नीचे दिए बटन पर टैप करें।',
  'Video gagal dimuat': 'वीडियो लोड करने में विफल',
  'MediaRecorder canvas tidak didukung': 'इस डिवाइस पर कैनवास रिकॉर्डिंग समर्थित नहीं है',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'DEMO सिमुलेशन दर्ज किया गया। वास्तविक धन लेन-देन के लिए आधिकारिक पेमेंट गेटवे एकीकरण आवश्यक है।',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'पेमेंट गेटवे कॉन्फ़िगरेशन की प्रतीक्षा स्थिति में ऑर्डर सहेजा गया (कोई नकली भुगतान नहीं)।',
  'Memeriksa metadata seluruh video...': 'सभी वीडियो का मेटाडेटा जाँचा जा रहा है...',
  'Penggabungan gagal': 'जोड़ना विफल रहा',
  'Gagal menggabungkan video.': 'वीडियो जोड़ने में विफल।',
  'Salah satu file tidak memiliki stream video yang valid.': 'चुनी गई फ़ाइलों में से किसी एक में मान्य वीडियो स्ट्रीम नहीं है।',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'जोड़ने से पहले सभी क्लिप्स के पास मान्य वीडियो URL होना आवश्यक है।',
  'Menyatukan seluruh video & audio...': 'सभी वीडियो और ऑडियो ट्रैक जोड़े जा रहे हैं...',
  'Menerapkan transisi halus & menyatukan audio...': 'मुलायम ट्रांज़िशन लागू किए जा रहे हैं और ऑडियो जोड़ा जा रहा है...',
  'Video gabungan siap diputar & diposting!': 'संयुक्त वीडियो चलाने और पोस्ट करने के लिए तैयार है!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.':
    'ऑडियो फ़ॉर्मेट MP3, WAV, AAC, M4A या OGG होना चाहिए।',
  'Unggahan audio dibatalkan.': 'ऑडियो अपलोड रद्द कर दिया गया।',
  'Gagal membaca file audio pribadi.': 'निजी ऑडियो फ़ाइल पढ़ने में विफल।',
  'Gagal menyimpan audio pribadi sementara.': 'अस्थायी निजी ऑडियो सहेजने में विफल।',
  'File audio kosong.': 'ऑडियो फ़ाइल खाली है।',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.':
    'बहुत अधिक ऑडियो मिश्रण अनुरोध। कृपया थोड़ी प्रतीक्षा करें।',
  'URL video wajib disertakan.': 'वीडियो URL देना आवश्यक है।',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'निजी ऑडियो फ़ाइल की पहुँच अमान्य या समाप्त हो गई है।',
  'Token atau API Key wajib diisi.': 'टोकन या API कुंजी भरना अनिवार्य है।',
  'Masukkan Token Fonnte terlebih dahulu.': 'कृपया पहले Fonnte टोकन दर्ज करें।',
  'Masukkan API Key Translator terlebih dahulu.': 'कृपया पहले अनुवाद API कुंजी दर्ज करें।',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Fonnte API सर्वर से संपर्क करने में विफल। कृपया इंटरनेट कनेक्शन जाँचें।',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Translation API सेवा से संपर्क करने में विफल। कृपया इंटरनेट कनेक्शन जाँचें।',
  'API Key Translator belum dikonfigurasi.': 'अनुवाद API कुंजी अभी कॉन्फ़िगर नहीं की गई है।',
  'API Key Translator belum terhubung.': 'अनुवाद API कुंजी अभी जुड़ी नहीं है।',
  'API Key Translator belum disimpan di Pengaturan API.': 'API सेटिंग्स में अनुवाद API कुंजी अभी सहेजी नहीं गई है।',
  'Teks caption tidak boleh kosong.': 'कैप्शन टेक्स्ट खाली नहीं हो सकता।',
  'Teks yang akan diterjemahkan wajib diisi.': 'अनुवाद करने के लिए पाठ भरना अनिवार्य है।',
  'Gagal menerjemahkan.': 'अनुवाद करने में विफल।',
  'Terjemahan gagal melalui DeepL API.': 'DeepL API के माध्यम से अनुवाद विफल रहा।',
  'Terjemahan gagal melalui Translation API.': 'Translation API के माध्यम से अनुवाद विफल रहा।',
  'Gagal menghubungi layanan Translation API.': 'Translation API सेवा से संपर्क करने में विफल।',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'प्रशासक द्वारा API सेटिंग्स में Fonnte टोकन अभी कॉन्फ़िगर नहीं किया गया है।',
  'Token Fonnte tidak boleh kosong.': 'Fonnte टोकन खाली नहीं हो सकता।',
  'Berhasil disimpan dan terverifikasi.': 'सफलतापूर्वक सहेजा और सत्यापित किया गया।',
  'Token berhasil dihapus.': 'टोकन सफलतापूर्वक हटाया गया।',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Fonnte के माध्यम से WhatsApp संदेश सफलतापूर्वक भेजा गया।',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'आपके WhatsApp पर OTP कोड सफलतापूर्वक भेजा गया।',
  'Gagal memproses login WhatsApp.': 'WhatsApp लॉग इन प्रोसेस करने में विफल।',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'चीन WhatsApp नंबर (+86) +86 के बाद 1 से शुरू होना चाहिए (उदाहरण: +86 13800138000)।',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'डोमिनिकन गणराज्य WhatsApp नंबर (+1) क्षेत्र कोड 809, 829 या 849 से शुरू होना चाहिए।',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'कृपया आधिकारिक WhatsApp OTP सत्यापन का उपयोग करें।',
  'Permintaan tidak valid.': 'अमान्य अनुरोध।',
  'Sesi kedaluwarsa.': 'सत्र समाप्त हो गया है। कृपया पुनः लॉग इन करें।',
  'Refresh token wajib disertakan.': 'रिफ़्रेश टोकन आवश्यक है।',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'रिफ़्रेश सत्र अमान्य है या समाप्त हो गया है। कृपया पुनः लॉग इन करें।',
  'Token sesi Supabase wajib disertakan.': 'Supabase सत्र टोकन आवश्यक है।',
  'Konfigurasi Supabase belum aktif di server.': 'सर्वर पर Supabase कॉन्फ़िगरेशन सक्रिय नहीं है।',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Supabase सत्र अमान्य या समाप्त हो गया है।',
  'Identitas pengguna Supabase tidak ditemukan.': 'Supabase उपयोगकर्ता पहचान नहीं मिली।',
  'Koneksi ke server Supabase gagal sementara.': 'Supabase सर्वर से कनेक्शन अस्थायी रूप से विफल रहा।',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'साझा की गई वीडियो फ़ाइल नहीं मिली या समाप्त हो गई है।',
  'File bagikan tidak ditemukan.': 'साझा की गई फ़ाइल नहीं मिली।',
  'File bagikan sudah dihapus.': 'साझा की गई फ़ाइल हटा दी गई है।',
  'Folder koleksi tidak ditemukan.': 'संग्रह फ़ोल्डर नहीं मिला।',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'इस वीडियो की अपलोड प्रक्रिया जारी है। कृपया पूर्ण होने तक प्रतीक्षा करें।',
  'File video yang diunggah kosong atau rusak.': 'अपलोड की गई वीडियो फ़ाइल खाली या क्षतिग्रस्त है।',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'क्लाउड संग्रहण में वीडियो URL सत्यापित करने में विफल।',
  'Format alamat video tidak didukung.': 'वीडियो पता फ़ॉर्मेट समर्थित नहीं है।',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Supabase Storage पर अपलोड करने के लिए स्थानीय वीडियो फ़ाइल नहीं मिली।',
  'File video kosong dan tidak dapat diunggah.': 'वीडियो फ़ाइल खाली है और अपलोड नहीं की जा सकती।',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'पोस्ट सहेजने के लिए Supabase में उपयोगकर्ता प्रोफ़ाइल अभी जुड़ी नहीं है।',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'सर्वर पर Supabase सेवा कुंजी कॉन्फ़िगर नहीं की गई है।',
};

const EXACT_ERROR_ES: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Inicia sesión primero para realizar esta acción.',
  'Akses ditolak: panel ini khusus Admin.': 'Acceso denegado: este panel es exclusivo para administradores.',
  'Email, username, dan password wajib diisi.': 'El correo, nombre de usuario y contraseña son obligatorios.',
  'Password minimal 6 karakter.': 'La contraseña debe tener al menos 6 caracteres.',
  'Username minimal 3 karakter huruf/angka.': 'El nombre de usuario debe tener al menos 3 caracteres alfanuméricos.',
  'Email sudah terdaftar.': 'Este correo electrónico ya está registrado.',
  'Username sudah digunakan.': 'Este nombre de usuario ya está en uso.',
  'Email dan password wajib diisi.': 'El correo electrónico y la contraseña son obligatorios.',
  'Email atau password tidak sesuai.': 'El correo electrónico o la contraseña no coinciden.',
  'Kode verifikasi tidak cocok.': 'El código de verificación no coincide.',
  'Akun dengan email tersebut tidak ditemukan.': 'No se encontró ninguna cuenta con ese correo electrónico.',
  'Kode reset password telah dibuat.': 'Se generó el código de restablecimiento de contraseña.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'Ingresa tu correo, el código de restablecimiento y una nueva contraseña (mín. 6 caracteres).',
  'Kode reset tidak valid.': 'El código de restablecimiento no es válido.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Contraseña actualizada correctamente. Inicia sesión de nuevo.',
  'Sesi tidak aktif.': 'La sesión no está activa. Inicia sesión nuevamente.',
  'Sesi kedaluwarsa.': 'Tu sesión ha expirado. Inicia sesión nuevamente.',
  'Nomor WhatsApp tidak valid.': 'Número de WhatsApp no válido.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Demasiadas solicitudes de OTP. Espera un momento.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Este número de WhatsApp ya está registrado. Usa Iniciar sesión con WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Ingresa el código OTP de 6 dígitos.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'El código OTP no existe o expiró. Solicita un nuevo código.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'El código OTP expiró (válido por 5 minutos). Solicita un nuevo código.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Límite de intentos de OTP alcanzado (máx. 5 veces). Solicita un código nuevo.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Demasiados intentos incorrectos de OTP (máx. 5 veces). Solicita un código nuevo.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'La verificación de OTP de WhatsApp ha expirado. Inténtalo de nuevo.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'El código OTP se envió correctamente a tu WhatsApp.',
  'Gagal memproses login WhatsApp.': 'No se pudo procesar el inicio de sesión con WhatsApp.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Los números de WhatsApp de China (+86) deben comenzar con 1 después de +86 (ej. +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'Los números de WhatsApp de República Dominicana (+1) deben comenzar con el código de área 809, 829 u 849.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Demasiadas cargas. Intenta de nuevo en un momento.',
  'Format file tidak valid.': 'Formato de archivo no válido.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'El archivo debe ser un video o imagen en un formato compatible.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'El tamaño del archivo supera el límite máximo de 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'El archivo de video está vacío o no es válido.',
  'Ukuran satu klip video maksimal 250 MB.': 'El tamaño máximo por clip de video es de 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'La sesión de carga de video no existe o expiró.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'No tienes acceso a esta sesión de carga.',
  'Offset potongan file tidak valid.': 'Posición de fragmento de archivo no válida.',
  'File unggahan sementara tidak ditemukan.': 'No se encontró el archivo temporal cargado.',
  'File video kosong atau tidak terbaca.': 'El archivo de video está vacío o no se puede leer.',
  'File tidak valid atau gagal diproses.': 'Archivo no válido o no se pudo procesar.',
  'File video tidak valid atau gagal diproses.': 'Archivo de video no válido o no se pudo procesar.',
  'File tidak mengandung stream video yang valid.': 'El archivo no contiene una pista de video válida.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Demasiadas cargas de clips. Espera un momento.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Demasiadas solicitudes de fusión de video. Espera un momento.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Selecciona entre 2 y 20 videos para combinar.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'No se encontró la tarea de fusión o ya expiró.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'No tienes acceso a esta tarea de fusión de video.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Formato de audio no compatible. Usa MP3, WAV, AAC, M4A u OGG.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Demasiadas solicitudes de exportación. Espera un momento.',
  'Video tidak ditemukan.': 'Video no encontrado.',
  'Video ini bersifat privat.': 'Este video es privado.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Estás publicando demasiado rápido. Espera un momento.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Debes seleccionar o grabar un video antes de publicar.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Solo el propietario del video puede editarlo o cambiar su privacidad.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Solo puedes eliminar tus propios videos.',
  'Video privat tidak dapat diunduh.': 'Los videos privados no se pueden descargar.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'El creador desactivó las descargas para este video.',
  'Identitas pemilik video tidak ditemukan.': 'No se encontró la identidad del propietario del video.',
  'Identitas pemilik video (@username) tidak valid.': 'El usuario del propietario del video (@username) no es válido.',
  'Video tidak dapat diunduh.': 'No se puede descargar el video.',
  'File sumber video tidak ditemukan di server.': 'No se encontró el archivo fuente del video en el servidor.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'El ícono oficial de JivLaw no está disponible.',
  'Nama folder koleksi wajib diisi.': 'El nombre de la carpeta de colección es obligatorio.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Ya existe una carpeta de colección con ese nombre.',
  'Folder koleksi tidak ditemukan.': 'Carpeta de colección no encontrada.',
  'ID video wajib disertakan.': 'El ID del video es obligatorio.',
  'Komentar tidak boleh kosong.': 'El comentario no puede estar vacío.',
  'Komentar dinonaktifkan oleh kreator.': 'El creador desactivó los comentarios.',
  'Komentar tidak ditemukan.': 'Comentario no encontrado.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Solo el autor del comentario puede editarlo.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Solo el autor del comentario puede eliminarlo.',
  'Profil tidak ditemukan.': 'Perfil no encontrado.',
  'Username minimal 3 karakter.': 'El nombre de usuario debe tener al menos 3 caracteres.',
  'Username sudah dipakai.': 'Este nombre de usuario ya está en uso.',
  'Pengguna tidak valid.': 'Usuario no válido.',
  'Penerima tidak valid.': 'Destinatario no válido.',
  'Percakapan tidak ditemukan.': 'Conversación no encontrada.',
  'Pesan tidak boleh kosong.': 'El mensaje no puede estar vacío.',
  'Siaran tidak ditemukan.': 'Transmisión LIVE no encontrada.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Solo el anfitrión puede cambiar la configuración del LIVE.',
  'Hanya host yang dapat mengakhiri siaran.': 'Solo el anfitrión puede finalizar la transmisión.',
  'Siaran tidak aktif.': 'La transmisión ya no está activa.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'El anfitrión te bloqueó en esta sala LIVE.',
  'Host menonaktifkan komentar untuk sementara.': 'El anfitrión desactivó temporalmente los comentarios.',
  'Anda diblokir dari ruang LIVE ini.': 'Estás bloqueado en esta sala LIVE.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Regalo virtual no encontrado en el catálogo Magic Lex.',
  'Jumlah hadiah tidak valid.': 'Cantidad de regalo no válida.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'El anfitrión no acepta solicitudes de invitados en este momento.',
  'Hanya host yang dapat mengatur tamu.': 'Solo el anfitrión puede gestionar invitados.',
  'Hanya host yang dapat memoderasi pengguna.': 'Solo el anfitrión puede moderar usuarios.',
  'Target pengguna tidak valid.': 'Usuario seleccionado no válido.',
  'Hanya host yang dapat mengatur mode PK.': 'Solo el anfitrión puede controlar el modo PK.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'El retiro simulado mínimo es de 100 monedas y no puede superar tu saldo.',
  'Keranjang belanja kosong.': 'El carrito de compras está vacío.',
  'Produk tidak ditemukan.': 'Producto no encontrado.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Este navegador no admite el acceso a la cámara mediante MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Permiso de cámara o micrófono denegado. Activa el permiso en tu navegador.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Permiso de cámara o micrófono denegado. Actívalo en la configuración de tu navegador.',
  'Tidak ada perangkat kamera ditemukan.': 'No se detectó ningún dispositivo de cámara.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'Otra aplicación está usando la cámara. Ciérrala e inténtalo de nuevo.',
  'Gagal mengakses kamera.': 'No se pudo acceder a la cámara.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'El acceso a la cámara y al micrófono está restringido por los permisos de la vista previa o del navegador. Permite ambos en la configuración del sitio o abre la app directamente en el navegador de tu dispositivo.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Se denegó el permiso del micrófono. Activa la cámara y el micrófono en la configuración del navegador para iniciar LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'El acceso a la cámara y al micrófono requiere una conexión HTTPS segura.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Activa los permisos de cámara y micrófono antes de iniciar una transmisión LIVE.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Toca el icono de candado/permisos en la barra de direcciones del navegador y permite Cámara y Micrófono.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. En Android: ve a Ajustes > Aplicaciones > Navegador/JivLaw > Permisos y activa Cámara y Micrófono.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Si el marco de vista previa de Google AI Studio bloquea los permisos, abre la URL de la app directamente en Chrome o tu navegador Android.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Cierra otras apps que estén usando la cámara y toca el botón de abajo para activarla.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Asegúrate de que tu dispositivo tenga cámara y micrófono activos y vuelve a intentarlo abajo.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Tras activar los permisos, toca el botón de abajo para encender la cámara y el micrófono en vivo.',
  'Video gagal dimuat': 'No se pudo cargar el video',
  'MediaRecorder canvas tidak didukung': 'La grabación en lienzo no es compatible en este dispositivo',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'Simulación DEMO registrada. Las transacciones reales requieren una pasarela de pago oficial.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Pedido guardado en espera de configuración de pasarela de pago (sin pagos ficticios).',
  'Memeriksa metadata seluruh video...': 'Verificando metadatos de todos los videos...',
  'Penggabungan gagal': 'Error al combinar',
  'Gagal menggabungkan video.': 'No se pudieron combinar los videos.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Uno de los archivos no contiene una pista de video válida.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Todos los clips deben tener una URL de video válida antes de combinarse.',
  'Menyatukan seluruh video & audio...': 'Uniendo todas las pistas de video y audio...',
  'Menerapkan transisi halus & menyatukan audio...': 'Aplicando transiciones suaves y mezclando audio...',
  'Video gabungan siap diputar & diposting!': '¡Video combinado listo para reproducir y publicar!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'El formato de audio debe ser MP3, WAV, AAC, M4A u OGG.',
  'Unggahan audio dibatalkan.': 'Se canceló la carga de audio.',
  'Gagal membaca file audio pribadi.': 'No se pudo leer el archivo de audio personal.',
  'Gagal menyimpan audio pribadi sementara.': 'No se pudo guardar temporalmente el audio personal.',
  'File audio kosong.': 'El archivo de audio está vacío.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Demasiadas solicitudes de mezcla de audio. Espera un momento.',
  'URL video wajib disertakan.': 'La URL del video es obligatoria.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'El acceso al archivo de audio personal no es válido o expiró.',
  'Token atau API Key wajib diisi.': 'El token o la clave API son obligatorios.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Ingresa primero tu token de Fonnte.',
  'Masukkan API Key Translator terlebih dahulu.': 'Ingresa primero tu clave API del traductor.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'No se pudo contactar al servidor de Fonnte API. Verifica tu conexión a internet.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'No se pudo contactar al servicio de Translation API. Verifica tu conexión a internet.',
  'API Key Translator belum dikonfigurasi.': 'La clave API del traductor aún no está configurada.',
  'API Key Translator belum terhubung.': 'La clave API del traductor aún no está conectada.',
  'API Key Translator belum disimpan di Pengaturan API.':
    'La clave API del traductor aún no se ha guardado en Configuración API.',
  'Teks caption tidak boleh kosong.': 'El texto de la descripción no puede estar vacío.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Debes ingresar el texto que deseas traducir.',
  'Gagal menerjemahkan.': 'Error al traducir.',
  'Terjemahan gagal melalui DeepL API.': 'Error al traducir mediante la API de DeepL.',
  'Terjemahan gagal melalui Translation API.': 'Error al traducir mediante la API de traducción.',
  'Gagal menghubungi layanan Translation API.': 'No se pudo contactar con el servicio de Translation API.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'El administrador aún no ha configurado el token de Fonnte en Configuración API.',
  'Token Fonnte tidak boleh kosong.': 'El token de Fonnte no puede estar vacío.',
  'Berhasil disimpan dan terverifikasi.': 'Guardado y verificado correctamente.',
  'Token berhasil dihapus.': 'Token eliminado correctamente.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Mensaje de WhatsApp enviado correctamente vía Fonnte.',
  'Permintaan tidak valid.': 'Solicitud no válida.',
  'Koneksi ke server Supabase gagal sementara.': 'Error temporal de conexión con el servidor de Supabase.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'El archivo de video compartido no se encontró o ya expiró.',
  'File bagikan tidak ditemukan.': 'Archivo compartido no encontrado.',
  'File bagikan sudah dihapus.': 'El archivo compartido ya fue eliminado.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'La carga de este video está en curso. Espera hasta que finalice.',
};

const EXACT_ERROR_FR: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Veuillez d’abord vous connecter pour effectuer cette action.',
  'Akses ditolak: panel ini khusus Admin.': 'Accès refusé : ce panneau est réservé aux administrateurs.',
  'Email, username, dan password wajib diisi.': 'L’e-mail, le nom d’utilisateur et le mot de passe sont obligatoires.',
  'Password minimal 6 karakter.': 'Le mot de passe doit contenir au moins 6 caractères.',
  'Username minimal 3 karakter huruf/angka.': 'Le nom d’utilisateur doit contenir au moins 3 caractères alphanumériques.',
  'Email sudah terdaftar.': 'Cette adresse e-mail est déjà enregistrée.',
  'Username sudah digunakan.': 'Ce nom d’utilisateur est déjà utilisé.',
  'Email dan password wajib diisi.': 'L’e-mail et le mot de passe sont obligatoires.',
  'Email atau password tidak sesuai.': 'E-mail ou mot de passe incorrect.',
  'Kode verifikasi tidak cocok.': 'Le code de vérification ne correspond pas.',
  'Akun dengan email tersebut tidak ditemukan.': 'Aucun compte trouvé avec cette adresse e-mail.',
  'Kode reset password telah dibuat.': 'Le code de réinitialisation du mot de passe a été généré.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'L’e-mail, le code de réinitialisation et le nouveau mot de passe (min. 6 caractères) sont obligatoires.',
  'Kode reset tidak valid.': 'Code de réinitialisation non valide.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Mot de passe mis à jour avec succès. Veuillez vous reconnecter.',
  'Sesi tidak aktif.': 'La session est inactive. Veuillez vous reconnecter.',
  'Sesi kedaluwarsa.': 'Votre session a expiré. Veuillez vous reconnecter.',
  'Refresh token wajib disertakan.': 'Le jeton de rafraîchissement est requis.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'La session de rafraîchissement est invalide ou expirée. Veuillez vous reconnecter.',
  'Token sesi Supabase wajib disertakan.': 'Le jeton de session Supabase est requis.',
  'Konfigurasi Supabase belum aktif di server.': 'La configuration Supabase n’est pas active sur le serveur.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'La session Supabase est invalide ou expirée.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Identité utilisateur Supabase introuvable.',
  'Koneksi ke server Supabase gagal sementara.': 'Échec temporaire de connexion au serveur Supabase.',
  'Nomor WhatsApp tidak valid.': 'Numéro WhatsApp non valide.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Trop de demandes d’OTP. Veuillez patienter un instant.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Ce numéro WhatsApp est déjà enregistré. Utilisez Se connecter avec WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Veuillez saisir le code OTP à 6 chiffres.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'Le code OTP est introuvable ou a expiré. Veuillez renvoyer un nouveau code.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'Le code OTP a expiré (valable 5 minutes). Veuillez demander un nouveau code.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Limite de tentatives OTP atteinte (max. 5 essais). Veuillez demander un nouveau code OTP.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Trop de tentatives OTP erronées (max. 5 essais). Veuillez demander un nouveau code OTP.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'La vérification OTP WhatsApp a expiré. Veuillez recommencer.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'Le code OTP a bien été envoyé sur votre WhatsApp.',
  'Gagal memproses login WhatsApp.': 'Impossible de finaliser la connexion WhatsApp.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Les numéros WhatsApp de Chine (+86) doivent commencer par 1 après +86 (ex. +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'Les numéros WhatsApp de République dominicaine (+1) doivent commencer par l’indicatif régional 809, 829 ou 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Veuillez utiliser la vérification OTP WhatsApp officielle.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Trop d’envois récents. Réessayez dans un instant.',
  'Format file tidak valid.': 'Format de fichier non valide.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Le fichier doit être une vidéo ou une image dans un format pris en charge.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'La taille du fichier dépasse la limite maximale de 50 Mo.',
  'Ukuran file video tidak valid atau kosong.': 'Le fichier vidéo est vide ou non valide.',
  'Ukuran satu klip video maksimal 250 MB.': 'La taille maximale par séquence vidéo est de 250 Mo.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Session d’envoi vidéo introuvable ou expirée.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Vous n’avez pas accès à cette session d’envoi.',
  'Offset potongan file tidak valid.': 'Position de segment de fichier non valide.',
  'File unggahan sementara tidak ditemukan.': 'Fichier d’envoi temporaire introuvable.',
  'File video kosong atau tidak terbaca.': 'Le fichier vidéo est vide ou illisible.',
  'File tidak valid atau gagal diproses.': 'Fichier non valide ou impossible à traiter.',
  'File video tidak valid atau gagal diproses.': 'Fichier vidéo non valide ou impossible à traiter.',
  'File tidak mengandung stream video yang valid.': 'Le fichier ne contient pas de flux vidéo valide.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Trop d’envois de séquences. Veuillez patienter un instant.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Trop de demandes d’assemblage vidéo. Veuillez patienter.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Sélectionnez entre 2 et 20 vidéos à assembler.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Tâche d’assemblage vidéo introuvable ou expirée.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Vous n’avez pas accès à cette tâche d’assemblage vidéo.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Format audio non pris en charge. Utilisez MP3, WAV, AAC, M4A ou OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Format audio non pris en charge. Utilisez MP3, WAV, AAC, M4A, OGG, OPUS, FLAC ou AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Trop de demandes d’exportation vidéo. Veuillez patienter.',
  'Video tidak ditemukan.': 'Vidéo introuvable.',
  'Video ini bersifat privat.': 'Cette vidéo est privée.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Vous publiez trop rapidement. Veuillez patienter un instant.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Veuillez sélectionner ou filmer une vidéo avant de publier.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Seul le propriétaire de la vidéo peut la modifier ou en changer la confidentialité.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Vous ne pouvez supprimer que vos propres vidéos.',
  'Video privat tidak dapat diunduh.': 'Les vidéos privées ne peuvent pas être téléchargées.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'Le créateur a désactivé le téléchargement pour cette vidéo.',
  'Identitas pemilik video tidak ditemukan.': 'Identité du propriétaire de la vidéo introuvable.',
  'Identitas pemilik video (@username) tidak valid.': 'L’identifiant du propriétaire (@username) est invalide.',
  'Video tidak dapat diunduh.': 'Cette vidéo ne peut pas être téléchargée.',
  'File sumber video tidak ditemukan di server.': 'Le fichier vidéo source est introuvable sur le serveur.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'L’icône officielle JivLaw n’est pas disponible.',
  'Nama folder koleksi wajib diisi.': 'Le nom du dossier de collection est obligatoire.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Un dossier de collection portant ce nom existe déjà.',
  'Folder koleksi tidak ditemukan.': 'Dossier de collection introuvable.',
  'ID video wajib disertakan.': 'L’identifiant de la vidéo est requis.',
  'Komentar tidak boleh kosong.': 'Le commentaire ne peut pas être vide.',
  'Komentar dinonaktifkan oleh kreator.': 'Les commentaires ont été désactivés par le créateur.',
  'Komentar tidak ditemukan.': 'Commentaire introuvable.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Seul l’auteur du commentaire peut le modifier.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Seul l’auteur du commentaire peut le supprimer.',
  'Profil tidak ditemukan.': 'Profil introuvable.',
  'Username minimal 3 karakter.': 'Le nom d’utilisateur doit contenir au moins 3 caractères.',
  'Username sudah dipakai.': 'Ce nom d’utilisateur est déjà utilisé.',
  'Pengguna tidak valid.': 'Utilisateur non valide.',
  'Penerima tidak valid.': 'Destinataire non valide.',
  'Percakapan tidak ditemukan.': 'Conversation introuvable.',
  'Pesan tidak boleh kosong.': 'Le message ne peut pas être vide.',
  'Siaran tidak ditemukan.': 'Diffusion LIVE introuvable.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Seul l’hôte peut modifier les paramètres du LIVE.',
  'Hanya host yang dapat mengakhiri siaran.': 'Seul l’hôte peut mettre fin à la diffusion.',
  'Siaran tidak aktif.': 'La diffusion n’est plus active.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Vous avez été bloqué de ce salon LIVE par l’hôte.',
  'Host menonaktifkan komentar untuk sementara.': 'L’hôte a temporairement désactivé les commentaires.',
  'Anda diblokir dari ruang LIVE ini.': 'Vous êtes bloqué dans ce salon LIVE.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Cadeau virtuel introuvable dans le catalogue Magic Lex.',
  'Jumlah hadiah tidak valid.': 'Quantité de cadeaux non valide.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'L’hôte n’accepte pas les demandes d’invités pour le moment.',
  'Hanya host yang dapat mengatur tamu.': 'Seul l’hôte peut gérer les invités.',
  'Hanya host yang dapat memoderasi pengguna.': 'Seul l’hôte peut modérer les utilisateurs.',
  'Target pengguna tidak valid.': 'Utilisateur cible non valide.',
  'Hanya host yang dapat mengatur mode PK.': 'Seul l’hôte peut gérer le mode PK.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Le retrait simulé minimum est de 100 pièces et ne peut pas dépasser votre solde.',
  'Keranjang belanja kosong.': 'Le panier est vide.',
  'Produk tidak ditemukan.': 'Produit introuvable.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Ce navigateur ne prend pas en charge l’accès caméra MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Autorisation caméra ou microphone refusée. Activez l’accès dans votre navigateur.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Autorisation caméra ou microphone refusée. Activez les autorisations dans les paramètres de votre navigateur.',
  'Tidak ada perangkat kamera ditemukan.': 'Aucune caméra détectée.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'La caméra est utilisée par une autre application. Fermez-la puis réessayez.',
  'Gagal mengakses kamera.': 'Impossible d’accéder à la caméra.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'L’accès à la caméra et au microphone est restreint par les autorisations de l’aperçu ou du navigateur. Autorisez-les dans les paramètres du site ou ouvrez l’application directement dans votre navigateur.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'L’autorisation du microphone a été refusée. Activez la caméra et le microphone dans les paramètres du navigateur pour démarrer le LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'L’accès à la caméra et au microphone nécessite une connexion HTTPS sécurisée.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Veuillez activer les autorisations de caméra et de microphone avant de démarrer un LIVE.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Appuyez sur l’icône de cadenas/autorisations dans la barre d’adresse et autorisez Caméra et Microphone.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Sur Android : ouvrez Paramètres > Applications > Navigateur/JivLaw > Autorisations, puis activez Appareil photo et Micro.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Si l’iframe Google AI Studio Preview bloque l’accès, ouvrez directement l’URL de l’application dans Chrome ou le navigateur Android.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Fermez les autres applications utilisant la caméra, puis appuyez sur le bouton ci-dessous.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Vérifiez que votre appareil dispose d’une caméra et d’un micro actifs, puis réessayez ci-dessous.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Une fois les autorisations activées, appuyez ci-dessous pour démarrer la caméra et le microphone.',
  'Video gagal dimuat': 'Impossible de charger la vidéo',
  'MediaRecorder canvas tidak didukung': 'L’enregistrement sur canevas n’est pas pris en charge sur cet appareil',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'Simulation DEMO enregistrée. Les transactions réelles nécessitent une passerelle de paiement officielle.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Commande enregistrée en attente de configuration de la passerelle de paiement (aucun faux paiement traité).',
  'Memeriksa metadata seluruh video...': 'Vérification des métadonnées de toutes les vidéos...',
  'Penggabungan gagal': 'Échec de l’assemblage',
  'Gagal menggabungkan video.': 'Impossible d’assembler les vidéos.',
  'Salah satu file tidak memiliki stream video yang valid.': 'L’un des fichiers ne contient pas de flux vidéo valide.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Toutes les séquences doivent avoir une URL vidéo valide avant l’assemblage.',
  'Menyatukan seluruh video & audio...': 'Fusion de toutes les pistes vidéo et audio...',
  'Menerapkan transisi halus & menyatukan audio...': 'Application des transitions fluides et mixage audio...',
  'Video gabungan siap diputar & diposting!': 'La vidéo assemblée est prête à être lue et publiée !',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Le format audio doit être MP3, WAV, AAC, M4A ou OGG.',
  'Unggahan audio dibatalkan.': 'L’envoi audio a été annulé.',
  'Gagal membaca file audio pribadi.': 'Impossible de lire le fichier audio personnel.',
  'Gagal menyimpan audio pribadi sementara.': 'Impossible d’enregistrer temporairement l’audio personnel.',
  'File audio kosong.': 'Le fichier audio est vide.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Trop de demandes de mixage audio. Veuillez patienter.',
  'URL video wajib disertakan.': 'L’URL de la vidéo est requise.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'L’accès au fichier audio personnel n’est pas valide ou a expiré.',
  'Token atau API Key wajib diisi.': 'Le jeton ou la clé API est obligatoire.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Veuillez d’abord saisir votre jeton Fonnte.',
  'Masukkan API Key Translator terlebih dahulu.': 'Veuillez d’abord saisir votre clé API de traduction.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Impossible de contacter le serveur Fonnte API. Vérifiez votre connexion Internet.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Impossible de contacter le service Translation API. Vérifiez votre connexion Internet.',
  'API Key Translator belum dikonfigurasi.': 'La clé API de traduction n’est pas encore configurée.',
  'API Key Translator belum terhubung.': 'La clé API de traduction n’est pas encore connectée.',
  'API Key Translator belum disimpan di Pengaturan API.':
    'La clé API de traduction n’est pas encore enregistrée dans les paramètres API.',
  'Teks caption tidak boleh kosong.': 'Le texte de la légende ne peut pas être vide.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Veuillez saisir le texte à traduire.',
  'Gagal menerjemahkan.': 'Échec de la traduction.',
  'Terjemahan gagal melalui DeepL API.': 'Échec de la traduction via l’API DeepL.',
  'Terjemahan gagal melalui Translation API.': 'Échec de la traduction via l’API de traduction.',
  'Gagal menghubungi layanan Translation API.': 'Impossible de joindre le service Translation API.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Le jeton Fonnte n’a pas encore été configuré par l’administrateur dans les paramètres API.',
  'Token Fonnte tidak boleh kosong.': 'Le jeton Fonnte ne peut pas être vide.',
  'Berhasil disimpan dan terverifikasi.': 'Enregistré et vérifié avec succès.',
  'Token berhasil dihapus.': 'Jeton supprimé avec succès.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Message WhatsApp envoyé avec succès via Fonnte.',
  'Permintaan tidak valid.': 'Requête non valide.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Le fichier vidéo partagé est introuvable ou a expiré.',
  'File bagikan tidak ditemukan.': 'Fichier partagé introuvable.',
  'File bagikan sudah dihapus.': 'Le fichier partagé a déjà été supprimé.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'L’envoi de cette vidéo est en cours. Veuillez patienter jusqu’à la fin.',
  'File video yang diunggah kosong atau rusak.': 'Le fichier vidéo envoyé est vide ou corrompu.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Impossible de vérifier l’URL de la vidéo dans le stockage cloud.',
  'Format alamat video tidak didukung.': 'Format d’adresse vidéo non pris en charge.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Fichier vidéo local introuvable pour l’envoi vers Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'Le fichier vidéo est vide et ne peut pas être envoyé.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Le profil utilisateur Supabase n’est pas encore lié pour enregistrer la publication.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'La clé SUPABASE_SERVICE_ROLE_KEY n’est pas configurée sur le serveur.',
};

const EXACT_ERROR_IT: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Accedi prima per eseguire questa azione.',
  'Akses ditolak: panel ini khusus Admin.': 'Accesso negato: questo pannello è riservato agli amministratori.',
  'Email, username, dan password wajib diisi.': 'E-mail, nome utente e password sono obbligatori.',
  'Password minimal 6 karakter.': 'La password deve contenere almeno 6 caratteri.',
  'Username minimal 3 karakter huruf/angka.': 'Il nome utente deve contenere almeno 3 caratteri alfanumerici.',
  'Email sudah terdaftar.': 'Questo indirizzo e-mail è già registrato.',
  'Username sudah digunakan.': 'Questo nome utente è già in uso.',
  'Email dan password wajib diisi.': 'E-mail e password sono obbligatori.',
  'Email atau password tidak sesuai.': 'E-mail o password non corretti.',
  'Kode verifikasi tidak cocok.': 'Il codice di verifica non corrisponde.',
  'Akun dengan email tersebut tidak ditemukan.': 'Nessun account trovato con questo indirizzo e-mail.',
  'Kode reset password telah dibuat.': 'Il codice di reimpostazione della password è stato generato.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'E-mail, codice di ripristino e nuova password (min. 6 caratteri) sono obbligatori.',
  'Kode reset tidak valid.': 'Codice di ripristino non valido.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Password aggiornata con successo. Accedi di nuovo.',
  'Sesi tidak aktif.': 'La sessione non è attiva. Accedi di nuovo.',
  'Sesi kedaluwarsa.': 'La sessione è scaduta. Accedi di nuovo.',
  'Refresh token wajib disertakan.': 'Il token di aggiornamento è obbligatorio.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Sessione di aggiornamento non valida o scaduta. Accedi di nuovo.',
  'Token sesi Supabase wajib disertakan.': 'Il token di sessione Supabase è obbligatorio.',
  'Konfigurasi Supabase belum aktif di server.': 'La configurazione Supabase non è attiva sul server.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Sessione Supabase non valida o scaduta.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Identità utente Supabase non trovata.',
  'Koneksi ke server Supabase gagal sementara.': 'Connessione al server Supabase temporaneamente non riuscita.',
  'Nomor WhatsApp tidak valid.': 'Numero WhatsApp non valido.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Troppe richieste OTP. Attendi un momento.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Questo numero WhatsApp è già registrato. Usa Accedi con WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Inserisci il codice OTP a 6 cifre.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'Codice OTP non trovato o scaduto. Invia nuovamente il codice.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'Codice OTP scaduto (valido 5 minuti). Richiedi un nuovo codice.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Limite di tentativi OTP raggiunto (max 5 volte). Richiedi un nuovo codice OTP.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Troppi tentativi OTP errati (max 5 volte). Richiedi un nuovo codice OTP.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'La verifica OTP WhatsApp è scaduta. Riprova.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'Il codice OTP è stato inviato al tuo WhatsApp.',
  'Gagal memproses login WhatsApp.': 'Impossibile completare l’accesso con WhatsApp.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'I numeri WhatsApp della Cina (+86) devono iniziare con 1 dopo +86 (es. +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'I numeri WhatsApp della Repubblica Dominicana (+1) devono iniziare con il prefisso 809, 829 o 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Usa la verifica OTP WhatsApp ufficiale.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Troppi caricamenti recenti. Riprova tra poco.',
  'Format file tidak valid.': 'Formato file non valido.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Il file deve essere un video o un’immagine in un formato supportato.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'La dimensione del file supera il limite massimo di 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'Il file video non è valido o è vuoto.',
  'Ukuran satu klip video maksimal 250 MB.': 'La dimensione massima per una singola clip video è di 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Sessione di caricamento video non trovata o scaduta.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Non hai accesso a questa sessione di caricamento.',
  'Offset potongan file tidak valid.': 'Posizione del segmento di file non valida.',
  'File unggahan sementara tidak ditemukan.': 'File di caricamento temporaneo non trovato.',
  'File video kosong atau tidak terbaca.': 'Il file video è vuoto o illeggibile.',
  'File tidak valid atau gagal diproses.': 'File non valido o impossibile da elaborare.',
  'File video tidak valid atau gagal diproses.': 'File video non valido o impossibile da elaborare.',
  'File tidak mengandung stream video yang valid.': 'Il file non contiene un flusso video valido.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Troppi caricamenti di clip. Attendi un momento.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Troppe richieste di unione video. Attendi un momento.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Seleziona da un minimo di 2 a un massimo di 20 video da unire.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Attività di unione video non trovata o scaduta.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Non hai accesso a questa attività di unione video.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Formato audio non supportato. Usa MP3, WAV, AAC, M4A o OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Formato audio non supportato. Usa MP3, WAV, AAC, M4A, OGG, OPUS, FLAC o AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Troppe richieste di esportazione video. Attendi un momento.',
  'Video tidak ditemukan.': 'Video non trovato.',
  'Video ini bersifat privat.': 'Questo video è privato.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Stai pubblicando troppo velocemente. Attendi un momento.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Seleziona o registra un video prima di pubblicare.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Solo il proprietario può modificare questo video o cambiarne la privacy.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Puoi eliminare solo i tuoi video.',
  'Video privat tidak dapat diunduh.': 'I video privati non possono essere scaricati.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'Il creator ha disattivato i download per questo video.',
  'Identitas pemilik video tidak ditemukan.': 'Identità del proprietario del video non trovata.',
  'Identitas pemilik video (@username) tidak valid.': 'L’identificativo del proprietario (@username) non è valido.',
  'Video tidak dapat diunduh.': 'Questo video non può essere scaricato.',
  'File sumber video tidak ditemukan di server.': 'File video sorgente non trovato sul server.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'La risorsa icona ufficiale di JivLaw non è disponibile.',
  'Nama folder koleksi wajib diisi.': 'Il nome della cartella raccolta è obbligatorio.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Esiste già una cartella raccolta con questo nome.',
  'Folder koleksi tidak ditemukan.': 'Cartella raccolta non trovata.',
  'ID video wajib disertakan.': 'L’ID del video è obbligatorio.',
  'Komentar tidak boleh kosong.': 'Il commento non può essere vuoto.',
  'Komentar dinonaktifkan oleh kreator.': 'I commenti sono stati disattivati dal creator.',
  'Komentar tidak ditemukan.': 'Commento non trovato.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Solo l’autore del commento può modificarlo.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Solo l’autore del commento può eliminarlo.',
  'Profil tidak ditemukan.': 'Profilo non trovato.',
  'Username minimal 3 karakter.': 'Il nome utente deve contenere almeno 3 caratteri.',
  'Username sudah dipakai.': 'Questo nome utente è già in uso.',
  'Pengguna tidak valid.': 'Utente non valido.',
  'Penerima tidak valid.': 'Destinatario non valido.',
  'Percakapan tidak ditemukan.': 'Conversazione non trovata.',
  'Pesan tidak boleh kosong.': 'Il messaggio non può essere vuoto.',
  'Siaran tidak ditemukan.': 'Diretta LIVE non trovata.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Solo l’host può modificare le impostazioni della LIVE.',
  'Hanya host yang dapat mengakhiri siaran.': 'Solo l’host può terminare la diretta.',
  'Siaran tidak aktif.': 'La diretta non è più attiva.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Sei stato bloccato da questa stanza LIVE dall’host.',
  'Host menonaktifkan komentar untuk sementara.': 'L’host ha temporaneamente disattivato i commenti.',
  'Anda diblokir dari ruang LIVE ini.': 'Sei bloccato in questa stanza LIVE.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Regalo virtuale non trovato nel catalogo Magic Lex.',
  'Jumlah hadiah tidak valid.': 'Quantità di regali non valida.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'L’host non accetta richieste di ospiti al momento.',
  'Hanya host yang dapat mengatur tamu.': 'Solo l’host può gestire gli ospiti.',
  'Hanya host yang dapat memoderasi pengguna.': 'Solo l’host può moderare gli utenti.',
  'Target pengguna tidak valid.': 'Utente selezionato non valido.',
  'Hanya host yang dapat mengatur mode PK.': 'Solo l’host può gestire la modalità PK.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Il prelievo minimo simulato è di 100 monete e non può superare il saldo.',
  'Keranjang belanja kosong.': 'Il carrello è vuoto.',
  'Produk tidak ditemukan.': 'Prodotto non trovato.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Questo browser non supporta l’accesso fotocamera MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Permesso per fotocamera o microfono negato. Attiva l’accesso nel browser.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Permesso per fotocamera o microfono negato. Attiva i permessi nelle impostazioni del browser.',
  'Tidak ada perangkat kamera ditemukan.': 'Nessuna fotocamera rilevata.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'La fotocamera è in uso da un’altra app. Chiudi le altre app e riprova.',
  'Gagal mengakses kamera.': 'Impossibile accedere alla fotocamera.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'L’accesso a fotocamera e microfono è limitato dai permessi dell’anteprima o del browser. Consentili nelle impostazioni del sito o apri l’app direttamente nel browser del dispositivo.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Permesso del microfono negato. Attiva fotocamera e microfono nelle impostazioni del browser per avviare la LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'L’accesso a fotocamera e microfono richiede una connessione HTTPS sicura.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Attiva i permessi di fotocamera e microfono prima di avviare una diretta LIVE.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Tocca l’icona del lucchetto/permessi nella barra degli indirizzi e seleziona Consenti per Fotocamera e Microfono.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Su Android: apri Impostazioni > App > Browser/JivLaw > Autorizzazioni e attiva Fotocamera e Microfono.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Se il frame di anteprima di Google AI Studio limita i permessi, apri l’URL dell’app direttamente in Chrome o nel browser Android.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Chiudi le altre app che stanno usando la fotocamera e tocca il pulsante qui sotto.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Assicurati che il dispositivo abbia fotocamera e microfono attivi, poi riprova qui sotto.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Dopo aver attivato i permessi, tocca qui sotto per avviare fotocamera e microfono in tempo reale.',
  'Video gagal dimuat': 'Impossibile caricare il video',
  'MediaRecorder canvas tidak didukung': 'La registrazione su canvas non è supportata su questo dispositivo',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'Simulazione DEMO registrata. Le transazioni con denaro reale richiedono un gateway di pagamento ufficiale.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Ordine salvato in attesa di configurazione del gateway di pagamento (nessun pagamento fittizio elaborato).',
  'Memeriksa metadata seluruh video...': 'Controllo dei metadati di tutti i video...',
  'Penggabungan gagal': 'Unione non riuscita',
  'Gagal menggabungkan video.': 'Impossibile unire i video.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Uno dei file non contiene un flusso video valido.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Tutte le clip devono avere un URL video valido prima di essere unite.',
  'Menyatukan seluruh video & audio...': 'Unione di tutti i video e tracce audio...',
  'Menerapkan transisi halus & menyatukan audio...': 'Applicazione delle transizioni fluide e mixaggio audio...',
  'Video gabungan siap diputar & diposting!': 'Il video unito è pronto per essere riprodotto e pubblicato!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Il formato audio deve essere MP3, WAV, AAC, M4A o OGG.',
  'Unggahan audio dibatalkan.': 'Caricamento audio annullato.',
  'Gagal membaca file audio pribadi.': 'Impossibile leggere il file audio personale.',
  'Gagal menyimpan audio pribadi sementara.': 'Impossibile salvare temporaneamente l’audio personale.',
  'File audio kosong.': 'Il file audio è vuoto.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Troppe richieste di unione audio. Attendi un momento.',
  'URL video wajib disertakan.': 'L’URL del video è obbligatorio.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'L’accesso al file audio personale non è valido o è scaduto.',
  'Token atau API Key wajib diisi.': 'Il token o la chiave API è obbligatoria.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Inserisci prima il token Fonnte.',
  'Masukkan API Key Translator terlebih dahulu.': 'Inserisci prima la chiave API del traduttore.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Impossibile contattare il server Fonnte API. Controlla la connessione Internet.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Impossibile contattare il servizio Translation API. Controlla la connessione Internet.',
  'API Key Translator belum dikonfigurasi.': 'La chiave API del traduttore non è ancora configurata.',
  'API Key Translator belum terhubung.': 'La chiave API del traduttore non è ancora connessa.',
  'API Key Translator belum disimpan di Pengaturan API.':
    'La chiave API del traduttore non è stata ancora salvata nelle Impostazioni API.',
  'Teks caption tidak boleh kosong.': 'Il testo della didascalia non può essere vuoto.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Inserisci il testo da tradurre.',
  'Gagal menerjemahkan.': 'Traduzione non riuscita.',
  'Terjemahan gagal melalui DeepL API.': 'Traduzione non riuscita tramite DeepL API.',
  'Terjemahan gagal melalui Translation API.': 'Traduzione non riuscita tramite Translation API.',
  'Gagal menghubungi layanan Translation API.': 'Impossibile raggiungere il servizio Translation API.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Il token Fonnte non è stato ancora configurato dall’amministratore nelle Impostazioni API.',
  'Token Fonnte tidak boleh kosong.': 'Il token Fonnte non può essere vuoto.',
  'Berhasil disimpan dan terverifikasi.': 'Salvato e verificato con successo.',
  'Token berhasil dihapus.': 'Token eliminato con successo.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Messaggio WhatsApp inviato con successo tramite Fonnte.',
  'Permintaan tidak valid.': 'Richiesta non valida.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Il file video condiviso non è stato trovato o è scaduto.',
  'File bagikan tidak ditemukan.': 'File condiviso non trovato.',
  'File bagikan sudah dihapus.': 'Il file condiviso è già stato eliminato.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'Il caricamento di questo video è in corso. Attendi il completamento.',
  'File video yang diunggah kosong atau rusak.': 'Il file video caricato è vuoto o danneggiato.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Impossibile verificare l’URL del video nell’archivio cloud.',
  'Format alamat video tidak didukung.': 'Formato indirizzo video non supportato.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'File video locale non trovato per il caricamento su Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'Il file video è vuoto e non può essere caricato.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Il profilo utente Supabase non è ancora collegato per salvare il post.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'La chiave SUPABASE_SERVICE_ROLE_KEY non è configurata sul server.',
  'Gagal memuat Jivlo Market.': 'Impossibile caricare Jivlo Market.',
  'Gagal mengunggah foto barang.': 'Impossibile caricare la foto dell’articolo.',
  'Gagal mengunggah foto.': 'Impossibile caricare la foto.',
  'Gagal mengunggah video barang.': 'Impossibile caricare il video dell’articolo.',
  'Gagal mengunggah video.': 'Impossibile caricare il video.',
  'Gagal menyimpan barang.': 'Impossibile salvare l’articolo.',
  'Gagal menghapus barang.': 'Impossibile eliminare l’articolo.',
  'Gagal memuat foto': 'Impossibile caricare la foto.',
  'Canvas tidak didukung': 'Canvas non supportato su questo dispositivo.',
};

const EXACT_ERROR_DE: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Bitte melde dich zuerst an, um diese Aktion auszuführen.',
  'Akses ditolak: panel ini khusus Admin.': 'Zugriff verweigert: Dieses Panel ist nur für Administratoren.',
  'Email, username, dan password wajib diisi.': 'E-Mail, Benutzername und Passwort sind erforderlich.',
  'Password minimal 6 karakter.': 'Das Passwort muss mindestens 6 Zeichen lang sein.',
  'Username minimal 3 karakter huruf/angka.': 'Der Benutzername muss mindestens 3 alphanumerische Zeichen enthalten.',
  'Email sudah terdaftar.': 'Diese E-Mail-Adresse ist bereits registriert.',
  'Username sudah digunakan.': 'Dieser Benutzername wird bereits verwendet.',
  'Email dan password wajib diisi.': 'E-Mail und Passwort sind erforderlich.',
  'Email atau password tidak sesuai.': 'E-Mail oder Passwort ist falsch.',
  'Kode verifikasi tidak cocok.': 'Der Bestätigungscode stimmt nicht überein.',
  'Akun dengan email tersebut tidak ditemukan.': 'Kein Konto mit dieser E-Mail-Adresse gefunden.',
  'Kode reset password telah dibuat.': 'Der Code zum Zurücksetzen des Passworts wurde erstellt.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'E-Mail, Zurücksetzungscode und neues Passwort (mind. 6 Zeichen) sind erforderlich.',
  'Kode reset tidak valid.': 'Ungültiger Zurücksetzungscode.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Passwort erfolgreich aktualisiert. Bitte melde dich erneut an.',
  'Sesi tidak aktif.': 'Die Sitzung ist nicht aktiv. Bitte melde dich erneut an.',
  'Sesi kedaluwarsa.': 'Die Sitzung ist abgelaufen. Bitte melde dich erneut an.',
  'Refresh token wajib disertakan.': 'Das Aktualisierungstoken ist erforderlich.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Die Aktualisierungssitzung ist ungültig oder abgelaufen. Bitte melde dich erneut an.',
  'Token sesi Supabase wajib disertakan.': 'Das Supabase-Sitzungstoken ist erforderlich.',
  'Konfigurasi Supabase belum aktif di server.': 'Die Supabase-Konfiguration ist auf dem Server nicht aktiv.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Die Supabase-Sitzung ist ungültig oder abgelaufen.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Supabase-Benutzeridentität nicht gefunden.',
  'Koneksi ke server Supabase gagal sementara.': 'Verbindung zum Supabase-Server vorübergehend fehlgeschlagen.',
  'Nomor WhatsApp tidak valid.': 'Ungültige WhatsApp-Nummer.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Zu viele OTP-Anfragen. Bitte warte einen Moment.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Diese WhatsApp-Nummer ist bereits registriert. Bitte nutze „Mit WhatsApp anmelden“.',
  'Masukkan 6 digit kode OTP.': 'Gib den 6-stelligen OTP-Code ein.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'OTP-Code nicht gefunden oder abgelaufen. Bitte sende den Code erneut.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'OTP-Code abgelaufen (5 Minuten gültig). Bitte fordere einen neuen Code an.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Maximale OTP-Versuche erreicht (max. 5-mal). Bitte fordere einen neuen OTP-Code an.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Zu viele falsche OTP-Versuche (max. 5-mal). Bitte fordere einen neuen OTP-Code an.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'Die WhatsApp-OTP-Bestätigung ist abgelaufen. Bitte wiederholen.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'Der OTP-Code wurde an dein WhatsApp gesendet.',
  'Gagal memproses login WhatsApp.': 'WhatsApp-Anmeldung konnte nicht verarbeitet werden.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Chinesische WhatsApp-Nummern (+86) müssen nach +86 mit 1 beginnen (z. B. +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'WhatsApp-Nummern der Dominikanischen Republik (+1) müssen mit 809, 829 oder 849 beginnen.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Bitte verwende die offizielle WhatsApp-OTP-Bestätigung.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Zu viele Uploads in kurzer Zeit. Bitte versuche es gleich noch einmal.',
  'Format file tidak valid.': 'Ungültiges Dateiformat.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Die Datei muss ein unterstütztes Video- oder Bildformat sein.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'Die Dateigröße überschreitet das Limit von 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'Die Videodatei ist ungültig oder leer.',
  'Ukuran satu klip video maksimal 250 MB.': 'Die maximale Größe pro Videoclip beträgt 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Video-Upload-Sitzung nicht gefunden oder abgelaufen.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Du hast keinen Zugriff auf diese Upload-Sitzung.',
  'Offset potongan file tidak valid.': 'Ungültiger Dateisegment-Offset.',
  'File unggahan sementara tidak ditemukan.': 'Temporäre Upload-Datei nicht gefunden.',
  'File video kosong atau tidak terbaca.': 'Die Videodatei ist leer oder nicht lesbar.',
  'File tidak valid atau gagal diproses.': 'Ungültige Datei oder Verarbeitung fehlgeschlagen.',
  'File video tidak valid atau gagal diproses.': 'Ungültige Videodatei oder Verarbeitung fehlgeschlagen.',
  'File tidak mengandung stream video yang valid.': 'Die Datei enthält keinen gültigen Videostream.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Zu viele Clip-Uploads. Bitte warte einen Moment.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Zu viele Video-Zusammenführungsanfragen. Bitte warte kurz.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Wähle mindestens 2 und höchstens 20 Videos zum Zusammenführen.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Aufgabe zum Zusammenführen nicht gefunden oder abgelaufen.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Du hast keinen Zugriff auf diese Video-Zusammenführung.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Nicht unterstütztes Audioformat. Verwende MP3, WAV, AAC, M4A oder OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Nicht unterstütztes Audioformat. Verwende MP3, WAV, AAC, M4A, OGG, OPUS, FLAC oder AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Zu viele Video-Exportanfragen. Bitte warte kurz.',
  'Video tidak ditemukan.': 'Video nicht gefunden.',
  'Video ini bersifat privat.': 'Dieses Video ist privat.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Du postest zu schnell. Bitte warte einen Moment.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Bitte wähle oder nimm vor dem Posten ein Video auf.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Nur der Eigentümer kann dieses Video bearbeiten oder seine Privatsphäre ändern.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Du kannst nur deine eigenen Videos löschen.',
  'Video privat tidak dapat diunduh.': 'Private Videos können nicht heruntergeladen werden.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'Der Creator hat Downloads für dieses Video deaktiviert.',
  'Identitas pemilik video tidak ditemukan.': 'Identität des Videoeigentümers nicht gefunden.',
  'Identitas pemilik video (@username) tidak valid.': 'Die Eigentümer-ID (@username) ist ungültig.',
  'Video tidak dapat diunduh.': 'Dieses Video kann nicht heruntergeladen werden.',
  'File sumber video tidak ditemukan di server.': 'Quellvideodatei auf dem Server nicht gefunden.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'Das offizielle JivLaw-Symbol ist nicht verfügbar.',
  'Nama folder koleksi wajib diisi.': 'Der Name des Sammlungsordners ist erforderlich.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Ein Sammlungsordner mit diesem Namen existiert bereits.',
  'Folder koleksi tidak ditemukan.': 'Sammlungsordner nicht gefunden.',
  'ID video wajib disertakan.': 'Die Video-ID ist erforderlich.',
  'Komentar tidak boleh kosong.': 'Der Kommentar darf nicht leer sein.',
  'Komentar dinonaktifkan oleh kreator.': 'Kommentare wurden vom Creator deaktiviert.',
  'Komentar tidak ditemukan.': 'Kommentar nicht gefunden.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Nur der Verfasser kann diesen Kommentar bearbeiten.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Nur der Verfasser kann diesen Kommentar löschen.',
  'Profil tidak ditemukan.': 'Profil nicht gefunden.',
  'Username minimal 3 karakter.': 'Der Benutzername muss mindestens 3 Zeichen lang sein.',
  'Username sudah dipakai.': 'Dieser Benutzername wird bereits verwendet.',
  'Pengguna tidak valid.': 'Ungültiger Benutzer.',
  'Penerima tidak valid.': 'Ungültiger Empfänger.',
  'Percakapan tidak ditemukan.': 'Unterhaltung nicht gefunden.',
  'Pesan tidak boleh kosong.': 'Die Nachricht darf nicht leer sein.',
  'Siaran tidak ditemukan.': 'LIVE-Übertragung nicht gefunden.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Nur der Host kann LIVE-Einstellungen ändern.',
  'Hanya host yang dapat mengakhiri siaran.': 'Nur der Host kann den Stream beenden.',
  'Siaran tidak aktif.': 'Der Livestream ist nicht aktiv.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Du wurdest vom Host aus diesem LIVE-Raum blockiert.',
  'Host menonaktifkan komentar untuk sementara.': 'Der Host hat Kommentare vorübergehend deaktiviert.',
  'Anda diblokir dari ruang LIVE ini.': 'Du bist in diesem LIVE-Raum blockiert.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Virtuelles Geschenk nicht im Magic Lex-Katalog gefunden.',
  'Jumlah hadiah tidak valid.': 'Ungültige Geschenkmenge.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'Der Host akzeptiert derzeit keine Gastanfragen.',
  'Hanya host yang dapat mengatur tamu.': 'Nur der Host kann Gäste verwalten.',
  'Hanya host yang dapat memoderasi pengguna.': 'Nur der Host kann Benutzer moderieren.',
  'Target pengguna tidak valid.': 'Ungültiger Zielbenutzer.',
  'Hanya host yang dapat mengatur mode PK.': 'Nur der Host kann den PK-Modus steuern.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Die simulierte Mindestauszahlung beträgt 100 Münzen und darf dein Guthaben nicht überschreiten.',
  'Keranjang belanja kosong.': 'Der Warenkorb ist leer.',
  'Produk tidak ditemukan.': 'Produkt nicht gefunden.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Dieser Browser unterstützt keinen MediaDevices-Kamerazugriff.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Kamera- oder Mikrofonberechtigung verweigert. Aktiviere die Berechtigung in deinem Browser.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Kamera- oder Mikrofonberechtigung verweigert. Aktiviere die Berechtigungen in den Browsereinstellungen.',
  'Tidak ada perangkat kamera ditemukan.': 'Kein Kameragerät gefunden.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'Die Kamera wird von einer anderen App verwendet. Schließe andere Apps und versuche es erneut.',
  'Gagal mengakses kamera.': 'Zugriff auf die Kamera fehlgeschlagen.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Der Kamera- und Mikrofonzugriff ist durch Vorschau- oder Browserberechtigungen eingeschränkt. Erlaube sie in den Website-Einstellungen oder öffne die App direkt im Gerätebrowser.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Mikrofonberechtigung verweigert. Aktiviere Kamera und Mikrofon in den Browsereinstellungen, um LIVE zu starten.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'Für den Kamera- und Mikrofonzugriff ist eine sichere HTTPS-Verbindung erforderlich.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Aktiviere die Kamera- und Mikrofonberechtigungen, bevor du eine LIVE-Übertragung startest.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Tippe in der Adressleiste auf das Schloss-/Berechtigungssymbol und wähle „Zulassen“ für Kamera und Mikrofon.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Auf Android: Öffne Einstellungen > Apps > Browser/JivLaw > Berechtigungen und aktiviere Kamera und Mikrofon.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Falls Google AI Studio Preview per Iframe eingeschränkt ist, öffne die App-URL direkt in Chrome oder deinem Android-Browser.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Schließe andere aktive Kamera-Apps und tippe unten auf die Schaltfläche, um die Kamera zu aktivieren.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Stelle sicher, dass dein Gerät über eine funktionierende Kamera und ein Mikrofon verfügt, und versuche es unten erneut.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Sobald die Berechtigungen aktiv sind, tippe unten, um Kamera & Mikrofon direkt in Echtzeit zu starten.',
  'Video gagal dimuat': 'Video konnte nicht geladen werden',
  'MediaRecorder canvas tidak didukung': 'Canvas-Aufnahme wird auf diesem Gerät nicht unterstützt',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'DEMO-Simulation protokolliert. Echtgeldtransaktionen erfordern ein offizielles Zahlungs-Gateway.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Bestellung gespeichert (wartet auf Payment-Gateway-Konfiguration; keine Scheinzahlen verarbeitet).',
  'Memeriksa metadata seluruh video...': 'Metadaten aller Videos werden geprüft...',
  'Penggabungan gagal': 'Zusammenführung fehlgeschlagen',
  'Gagal menggabungkan video.': 'Videos konnten nicht zusammengeführt werden.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Eine der Dateien enthält keinen gültigen Videostream.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Alle Clips müssen vor dem Zusammenführen eine gültige Video-URL haben.',
  'Menyatukan seluruh video & audio...': 'Alle Videos und Audiospuren werden zusammengeführt...',
  'Menerapkan transisi halus & menyatukan audio...': 'Sanfte Übergänge werden angewendet und Audio gemischt...',
  'Video gabungan siap diputar & diposting!': 'Das zusammengeführte Video ist bereit zum Abspielen & Posten!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Das Audioformat muss MP3, WAV, AAC, M4A oder OGG sein.',
  'Unggahan audio dibatalkan.': 'Audio-Upload abgebrochen.',
  'Gagal membaca file audio pribadi.': 'Persönliche Audiodatei konnte nicht gelesen werden.',
  'Gagal menyimpan audio pribadi sementara.': 'Persönliches Audio konnte nicht zwischengespeichert werden.',
  'File audio kosong.': 'Die Audiodatei ist leer.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Zu viele Audio-Zusammenführungsanfragen. Bitte warte kurz.',
  'URL video wajib disertakan.': 'Die Video-URL ist erforderlich.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'Zugriff auf die persönliche Audiodatei ist ungültig oder abgelaufen.',
  'Token atau API Key wajib diisi.': 'Token oder API-Schlüssel ist erforderlich.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Bitte gib zuerst das Fonnte-Token ein.',
  'Masukkan API Key Translator terlebih dahulu.': 'Bitte gib zuerst den Übersetzer-API-Schlüssel ein.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Fonnte-API-Server nicht erreichbar. Prüfe deine Internetverbindung.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Übersetzungs-API-Dienst nicht erreichbar. Prüfe deine Internetverbindung.',
  'API Key Translator belum dikonfigurasi.': 'Der Übersetzer-API-Schlüssel ist noch nicht konfiguriert.',
  'API Key Translator belum terhubung.': 'Der Übersetzer-API-Schlüssel ist noch nicht verbunden.',
  'API Key Translator belum disimpan di Pengaturan API.':
    'Der Übersetzer-API-Schlüssel wurde noch nicht in den API-Einstellungen gespeichert.',
  'Teks caption tidak boleh kosong.': 'Der Beschreibungstext darf nicht leer sein.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Bitte gib den zu übersetzenden Text ein.',
  'Gagal menerjemahkan.': 'Übersetzung fehlgeschlagen.',
  'Terjemahan gagal melalui DeepL API.': 'Übersetzung über DeepL API fehlgeschlagen.',
  'Terjemahan gagal melalui Translation API.': 'Übersetzung über Translation API fehlgeschlagen.',
  'Gagal menghubungi layanan Translation API.': 'Übersetzungs-API-Dienst konnte nicht erreicht werden.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Das Fonnte-Token wurde vom Administrator noch nicht in den API-Einstellungen konfiguriert.',
  'Token Fonnte tidak boleh kosong.': 'Das Fonnte-Token darf nicht leer sein.',
  'Berhasil disimpan dan terverifikasi.': 'Erfolgreich gespeichert und verifiziert.',
  'Token berhasil dihapus.': 'Token erfolgreich entfernt.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'WhatsApp-Nachricht erfolgreich über Fonnte gesendet.',
  'Permintaan tidak valid.': 'Ungültige Anfrage.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Die geteilte Videodatei wurde nicht gefunden oder ist abgelaufen.',
  'File bagikan tidak ditemukan.': 'Geteilte Datei nicht gefunden.',
  'File bagikan sudah dihapus.': 'Die geteilte Datei wurde bereits gelöscht.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'Dieser Video-Upload läuft noch. Bitte warte, bis er abgeschlossen ist.',
  'File video yang diunggah kosong atau rusak.': 'Die hochgeladene Videodatei ist leer oder beschädigt.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Video-URL konnte im Cloud-Speicher nicht überprüft werden.',
  'Format alamat video tidak didukung.': 'Video-Adressformat wird nicht unterstützt.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Lokale Videodatei für den Upload in Supabase Storage nicht gefunden.',
  'File video kosong dan tidak dapat diunggah.': 'Die Videodatei ist leer und kann nicht hochgeladen werden.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Das Supabase-Benutzerprofil ist zum Speichern von Beiträgen noch nicht verknüpft.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'SUPABASE_SERVICE_ROLE_KEY ist auf dem Server nicht konfiguriert.',
  'Gagal memuat Jivlo Market.': 'Jivlo Market konnte nicht geladen werden.',
  'Gagal mengunggah foto barang.': 'Artikelfoto konnte nicht hochgeladen werden.',
  'Gagal mengunggah foto.': 'Foto konnte nicht hochgeladen werden.',
  'Gagal mengunggah video barang.': 'Artikelvideo konnte nicht hochgeladen werden.',
  'Gagal mengunggah video.': 'Video konnte nicht hochgeladen werden.',
  'Gagal menyimpan barang.': 'Artikel konnte nicht gespeichert werden.',
  'Gagal menghapus barang.': 'Artikel konnte nicht gelöscht werden.',
  'Gagal memuat foto': 'Foto konnte nicht geladen werden',
  'Canvas tidak didukung': 'Canvas wird auf diesem Gerät nicht unterstützt.',
};

const EXACT_ERROR_NL: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Log eerst in om deze actie uit te voeren.',
  'Akses ditolak: panel ini khusus Admin.': 'Toegang geweigerd: dit paneel is alleen voor beheerders.',
  'Email, username, dan password wajib diisi.': 'E-mail, gebruikersnaam en wachtwoord zijn verplicht.',
  'Password minimal 6 karakter.': 'Het wachtwoord moet minimaal 6 tekens bevatten.',
  'Username minimal 3 karakter huruf/angka.': 'De gebruikersnaam moet minimaal 3 alfanumerieke tekens bevatten.',
  'Email sudah terdaftar.': 'Dit e-mailadres is al geregistreerd.',
  'Username sudah digunakan.': 'Deze gebruikersnaam is al in gebruik.',
  'Email dan password wajib diisi.': 'E-mail en wachtwoord zijn verplicht.',
  'Email atau password tidak sesuai.': 'E-mail of wachtwoord is onjuist.',
  'Kode verifikasi tidak cocok.': 'De verificatiecode komt niet overeen.',
  'Akun dengan email tersebut tidak ditemukan.': 'Geen account gevonden met dit e-mailadres.',
  'Kode reset password telah dibuat.': 'De wachtwoord-resetcode is aangemaakt.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'E-mail, resetcode en nieuw wachtwoord (min. 6 tekens) zijn verplicht.',
  'Kode reset tidak valid.': 'Ongeldige resetcode.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Wachtwoord bijgewerkt. Log opnieuw in.',
  'Sesi tidak aktif.': 'Sessie is niet actief. Log opnieuw in.',
  'Sesi kedaluwarsa.': 'Sessie is verlopen. Log opnieuw in.',
  'Refresh token wajib disertakan.': 'Vernieuwingstoken is verplicht.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Vernieuwingssessie ongeldig of verlopen. Log opnieuw in.',
  'Token sesi Supabase wajib disertakan.': 'Supabase-sessietoken is verplicht.',
  'Konfigurasi Supabase belum aktif di server.': 'De Supabase-configuratie is niet actief op de server.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Supabase-sessie is ongeldig of verlopen.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Supabase-gebruikersidentiteit niet gevonden.',
  'Koneksi ke server Supabase gagal sementara.': 'Verbinding met de Supabase-server is tijdelijk mislukt.',
  'Nomor WhatsApp tidak valid.': 'Ongeldig WhatsApp-nummer.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Te veel OTP-aanvragen. Wacht even.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Dit WhatsApp-nummer is al geregistreerd. Gebruik Inloggen met WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Voer de 6-cijferige OTP-code in.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'OTP-code niet gevonden of verlopen. Stuur de code opnieuw.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'OTP-code verlopen (5 minuten geldig). Vraag een nieuwe code aan.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Limiet voor OTP-pogingen bereikt (max. 5 keer). Vraag een nieuwe code aan.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Te veel onjuiste OTP-pogingen (max. 5 keer). Vraag een nieuwe code aan.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'De WhatsApp OTP-verificatie is verlopen. Probeer opnieuw.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'De OTP-code is naar je WhatsApp verzonden.',
  'Gagal memproses login WhatsApp.': 'Inloggen met WhatsApp kon niet worden verwerkt.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Chinese WhatsApp-nummers (+86) moeten na +86 beginnen met 1 (bijv. +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'WhatsApp-nummers uit de Dominicaanse Republiek (+1) moeten beginnen met 809, 829 of 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Gebruik de officiële WhatsApp OTP-verificatie.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Te veel uploads in korte tijd. Probeer het zo opnieuw.',
  'Format file tidak valid.': 'Ongeldig bestandsformaat.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Het bestand moet een ondersteund video- of afbeeldingsformaat zijn.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'De bestandsgrootte overschrijdt de limiet van 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'Het videobestand is ongeldig of leeg.',
  'Ukuran satu klip video maksimal 250 MB.': 'De maximale grootte per videoclip is 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Video-uploadsessie niet gevonden of verlopen.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Je hebt geen toegang tot deze uploadsessie.',
  'Offset potongan file tidak valid.': 'Ongeldige bestandssegment-offset.',
  'File unggahan sementara tidak ditemukan.': 'Tijdelijk uploadbestand niet gevonden.',
  'File video kosong atau tidak terbaca.': 'Het videobestand is leeg of onleesbaar.',
  'File tidak valid atau gagal diproses.': 'Ongeldig bestand of verwerking mislukt.',
  'File video tidak valid atau gagal diproses.': 'Ongeldig videobestand of verwerking mislukt.',
  'File tidak mengandung stream video yang valid.': 'Het bestand bevat geen geldige videostream.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Te veel clip-uploads. Wacht even.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Te veel samenvoegaanvragen voor video. Wacht even.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Selecteer minimaal 2 en maximaal 20 video’s om samen te voegen.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Samenvoegtaak voor video niet gevonden of verlopen.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Je hebt geen toegang tot deze samenvoegtaak.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Niet-ondersteund audioformaat. Gebruik MP3, WAV, AAC, M4A of OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Niet-ondersteund audioformaat. Gebruik MP3, WAV, AAC, M4A, OGG, OPUS, FLAC of AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Te veel video-exportaanvragen. Wacht even.',
  'Video tidak ditemukan.': 'Video niet gevonden.',
  'Video ini bersifat privat.': 'Deze video is privé.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Je plaatst te snel. Wacht even.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Selecteer of neem eerst een video op voordat je plaatst.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Alleen de eigenaar kan deze video bewerken of de privacy ervan wijzigen.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Je kunt alleen je eigen video’s verwijderen.',
  'Video privat tidak dapat diunduh.': 'Privévideo’s kunnen niet worden gedownload.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'De maker heeft downloads voor deze video uitgeschakeld.',
  'Identitas pemilik video tidak ditemukan.': 'Identiteit van de video-eigenaar niet gevonden.',
  'Identitas pemilik video (@username) tidak valid.': 'De eigenaars-ID (@username) is ongeldig.',
  'Video tidak dapat diunduh.': 'Deze video kan niet worden gedownload.',
  'File sumber video tidak ditemukan di server.': 'Bronvideobestand niet gevonden op de server.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'Het officiële JivLaw-pictogram is niet beschikbaar.',
  'Nama folder koleksi wajib diisi.': 'De naam van de verzamelmap is verplicht.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Er bestaat al een verzamelmap met deze naam.',
  'Folder koleksi tidak ditemukan.': 'Verzamelmap niet gevonden.',
  'ID video wajib disertakan.': 'De video-ID is verplicht.',
  'Komentar tidak boleh kosong.': 'De reactie mag niet leeg zijn.',
  'Komentar dinonaktifkan oleh kreator.': 'Reacties zijn uitgeschakeld door de maker.',
  'Komentar tidak ditemukan.': 'Reactie niet gevonden.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Alleen de auteur kan deze reactie bewerken.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Alleen de auteur kan deze reactie verwijderen.',
  'Profil tidak ditemukan.': 'Profiel niet gevonden.',
  'Username minimal 3 karakter.': 'De gebruikersnaam moet minimaal 3 tekens bevatten.',
  'Username sudah dipakai.': 'Deze gebruikersnaam is al in gebruik.',
  'Pengguna tidak valid.': 'Ongeldige gebruiker.',
  'Penerima tidak valid.': 'Ongeldige ontvanger.',
  'Percakapan tidak ditemukan.': 'Gesprek niet gevonden.',
  'Pesan tidak boleh kosong.': 'Het bericht mag niet leeg zijn.',
  'Siaran tidak ditemukan.': 'LIVE-uitzending niet gevonden.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Alleen de host kan LIVE-instellingen wijzigen.',
  'Hanya host yang dapat mengakhiri siaran.': 'Alleen de host kan de uitzending beëindigen.',
  'Siaran tidak aktif.': 'De livestream is niet actief.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Je bent door de host geblokkeerd in deze LIVE-ruimte.',
  'Host menonaktifkan komentar untuk sementara.': 'De host heeft reacties tijdelijk uitgeschakeld.',
  'Anda diblokir dari ruang LIVE ini.': 'Je bent geblokkeerd in deze LIVE-ruimte.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Virtueel cadeau niet gevonden in de Magic Lex-catalogus.',
  'Jumlah hadiah tidak valid.': 'Ongeldig aantal cadeaus.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'De host accepteert momenteel geen gastverzoeken.',
  'Hanya host yang dapat mengatur tamu.': 'Alleen de host kan gasten beheren.',
  'Hanya host yang dapat memoderasi pengguna.': 'Alleen de host kan gebruikers modereren.',
  'Target pengguna tidak valid.': 'Ongeldige doelgebruiker.',
  'Hanya host yang dapat mengatur mode PK.': 'Alleen de host kan de PK-modus bedienen.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'De gesimuleerde minimale opname is 100 munten en mag je saldo niet overschrijden.',
  'Keranjang belanja kosong.': 'De winkelwagen is leeg.',
  'Produk tidak ditemukan.': 'Product niet gevonden.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Deze browser ondersteunt geen MediaDevices-cameratoegang.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Camera- of microfoontoestemming geweigerd. Schakel cameratoegang in via je browser.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Camera- of microfoontoestemming geweigerd. Schakel toestemmingen in via de browserinstellingen.',
  'Tidak ada perangkat kamera ditemukan.': 'Geen camera-apparaat gevonden.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'De camera wordt gebruikt door een andere app. Sluit andere apps en probeer opnieuw.',
  'Gagal mengakses kamera.': 'Toegang tot de camera mislukt.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Camera- en microfoontoegang wordt beperkt door preview- of browserrechten. Sta dit toe in de site-instellingen of open de app rechtstreeks in de browser van je apparaat.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Microfoontoestemming geweigerd. Schakel camera en microfoon in de browserinstellingen in om LIVE te starten.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'Camera- en microfoontoegang vereist een beveiligde HTTPS-verbinding.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Schakel camera- en microfoontoestemming in voordat je een LIVE-uitzending start.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Tik op het slot-/toestemmingspictogram in de adresbalk en kies Toestaan voor Camera en Microfoon.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Op Android: open Instellingen > Apps > Browser/JivLaw > Rechten en schakel Camera en Microfoon in.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Als Google AI Studio Preview wordt beperkt door een iframe, open dan de app-URL rechtstreeks in Chrome of je Android-browser.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Sluit andere actieve camera-apps en tik hieronder op de knop om de camera te activeren.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Controleer of je apparaat een werkende camera en microfoon heeft en tik hieronder om opnieuw te proberen.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Zodra de rechten actief zijn, tik je hieronder om camera en microfoon direct live te starten.',
  'Video gagal dimuat': 'Video kon niet worden geladen',
  'MediaRecorder canvas tidak didukung': 'Canvas-opname wordt niet ondersteund op dit apparaat',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'DEMO-simulatie vastgelegd. Transacties met echt geld vereisen een officiële betalingsgateway.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Bestelling opgeslagen in afwachting van betalingsgateway-configuratie (geen nepbetaling verwerkt).',
  'Memeriksa metadata seluruh video...': 'Metadata van alle video’s controleren...',
  'Penggabungan gagal': 'Samenvoegen mislukt',
  'Gagal menggabungkan video.': 'Kon video’s niet samenvoegen.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Een van de bestanden heeft geen geldige videostream.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Alle clips moeten een geldige video-URL hebben voordat ze worden samengevoegd.',
  'Menyatukan seluruh video & audio...': 'Alle video’s en audiotracks samenvoegen...',
  'Menerapkan transisi halus & menyatukan audio...': 'Vloeiende overgangen toepassen en audio mixen...',
  'Video gabungan siap diputar & diposting!': 'De samengevoegde video is klaar om af te spelen en te plaatsen!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Audioformaat moet MP3, WAV, AAC, M4A of OGG zijn.',
  'Unggahan audio dibatalkan.': 'Audio-upload geannuleerd.',
  'Gagal membaca file audio pribadi.': 'Kan persoonlijk audiobestand niet lezen.',
  'Gagal menyimpan audio pribadi sementara.': 'Kan persoonlijke audio niet tijdelijk opslaan.',
  'File audio kosong.': 'Het audiobestand is leeg.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Te veel aanvragen voor het samenvoegen van audio. Wacht even.',
  'URL video wajib disertakan.': 'De video-URL is verplicht.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'Toegang tot het persoonlijke audiobestand is ongeldig of verlopen.',
  'Token atau API Key wajib diisi.': 'Token of API-sleutel is verplicht.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Voer eerst het Fonnte-token in.',
  'Masukkan API Key Translator terlebih dahulu.': 'Voer eerst de API-sleutel van de vertaler in.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Kan geen verbinding maken met de Fonnte API-server. Controleer je internetverbinding.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Kan geen verbinding maken met de Translation API-service. Controleer je internetverbinding.',
  'API Key Translator belum dikonfigurasi.': 'De API-sleutel van de vertaler is nog niet geconfigureerd.',
  'API Key Translator belum terhubung.': 'De API-sleutel van de vertaler is nog niet verbonden.',
  'API Key Translator belum disimpan di Pengaturan API.':
    'De API-sleutel van de vertaler is nog niet opgeslagen in de API-instellingen.',
  'Teks caption tidak boleh kosong.': 'De beschrijvingstekst mag niet leeg zijn.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Voer de te vertalen tekst in.',
  'Gagal menerjemahkan.': 'Vertalen mislukt.',
  'Terjemahan gagal melalui DeepL API.': 'Vertaling via DeepL API mislukt.',
  'Terjemahan gagal melalui Translation API.': 'Vertaling via Translation API mislukt.',
  'Gagal menghubungi layanan Translation API.': 'Kan de Translation API-service niet bereiken.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Het Fonnte-token is nog niet door de beheerder geconfigureerd in de API-instellingen.',
  'Token Fonnte tidak boleh kosong.': 'Het Fonnte-token mag niet leeg zijn.',
  'Berhasil disimpan dan terverifikasi.': 'Succesvol opgeslagen en geverifieerd.',
  'Token berhasil dihapus.': 'Token succesvol verwijderd.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'WhatsApp-bericht succesvol verzonden via Fonnte.',
  'Permintaan tidak valid.': 'Ongeldig verzoek.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Het gedeelde videobestand is niet gevonden of is verlopen.',
  'File bagikan tidak ditemukan.': 'Gedeeld bestand niet gevonden.',
  'File bagikan sudah dihapus.': 'Het gedeelde bestand is al verwijderd.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'Deze video-upload is nog bezig. Wacht tot deze is voltooid.',
  'File video yang diunggah kosong atau rusak.': 'Het geüploade videobestand is leeg of beschadigd.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Kan video-URL niet verifiëren in cloudopslag.',
  'Format alamat video tidak didukung.': 'Video-adresformaat wordt niet ondersteund.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Lokaal videobestand niet gevonden voor upload naar Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'Het videobestand is leeg en kan niet worden geüpload.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Het Supabase-gebruikersprofiel is nog niet gekoppeld om berichten op te slaan.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'SUPABASE_SERVICE_ROLE_KEY is niet geconfigureerd op de server.',
  'Gagal memuat Jivlo Market.': 'Kan Jivlo Market niet laden.',
  'Gagal mengunggah foto barang.': 'Kan productfoto niet uploaden.',
  'Gagal mengunggah foto.': 'Kan foto niet uploaden.',
  'Gagal mengunggah video barang.': 'Kan productvideo niet uploaden.',
  'Gagal mengunggah video.': 'Kan video niet uploaden.',
  'Gagal menyimpan barang.': 'Kan product niet opslaan.',
  'Gagal menghapus barang.': 'Kan product niet verwijderen.',
  'Gagal memuat foto': 'Kan foto niet laden',
  'Canvas tidak didukung': 'Canvas wordt niet ondersteund op dit apparaat.',
};

const EXACT_ERROR_PL: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Zaloguj się najpierw, aby wykonać tę czynność.',
  'Akses ditolak: panel ini khusus Admin.': 'Odmowa dostępu: ten panel jest dostępny tylko dla administratorów.',
  'Email, username, dan password wajib diisi.': 'Adres e-mail, nazwa użytkownika i hasło są wymagane.',
  'Password minimal 6 karakter.': 'Hasło musi mieć co najmniej 6 znaków.',
  'Username minimal 3 karakter huruf/angka.': 'Nazwa użytkownika musi składać się z co najmniej 3 znaków alfanumerycznych.',
  'Email sudah terdaftar.': 'Ten adres e-mail jest już zarejestrowany.',
  'Username sudah digunakan.': 'Ta nazwa użytkownika jest już zajęta.',
  'Email dan password wajib diisi.': 'Adres e-mail i hasło są wymagane.',
  'Email atau password tidak sesuai.': 'Nieprawidłowy adres e-mail lub hasło.',
  'Kode verifikasi tidak cocok.': 'Kod weryfikacyjny nie zgadza się.',
  'Akun dengan email tersebut tidak ditemukan.': 'Nie znaleziono konta z tym adresem e-mail.',
  'Kode reset password telah dibuat.': 'Kod resetowania hasła został wygenerowany.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'E-mail, kod resetowania i nowe hasło (min. 6 znaków) są wymagane.',
  'Kode reset tidak valid.': 'Nieprawidłowy kod resetowania.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Hasło zostało zaktualizowane. Zaloguj się ponownie.',
  'Sesi tidak aktif.': 'Sesja nie jest aktywna. Zaloguj się ponownie.',
  'Sesi kedaluwarsa.': 'Sesja wygasła. Zaloguj się ponownie.',
  'Refresh token wajib disertakan.': 'Token odświeżania jest wymagany.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Sesja odświeżania jest nieprawidłowa lub wygasła. Zaloguj się ponownie.',
  'Token sesi Supabase wajib disertakan.': 'Token sesji Supabase jest wymagany.',
  'Konfigurasi Supabase belum aktif di server.': 'Konfiguracja Supabase nie jest aktywna na serwerze.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Sesja Supabase jest nieprawidłowa lub wygasła.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Nie znaleziono tożsamości użytkownika Supabase.',
  'Koneksi ke server Supabase gagal sementara.': 'Połączenie z serwerem Supabase chwilowo nie powiodło się.',
  'Nomor WhatsApp tidak valid.': 'Nieprawidłowy numer WhatsApp.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Zbyt wiele próśb o kod OTP. Poczekaj chwilę.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Ten numer WhatsApp jest już zarejestrowany. Użyj opcji Zaloguj się przez WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Wpisz 6-cyfrowy kod OTP.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'Kod OTP nie został znaleziony lub wygasł. Wyślij go ponownie.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'Kod OTP wygasł (ważny 5 minut). Poproś o nowy kod.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Osiągnięto limit prób OTP (maks. 5 razy). Poproś o nowy kod OTP.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Zbyt wiele nieprawidłowych prób OTP (maks. 5 razy). Poproś o nowy kod OTP.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'Weryfikacja OTP WhatsApp wygasła. Spróbuj ponownie.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'Kod OTP został wysłany na Twój WhatsApp.',
  'Gagal memproses login WhatsApp.': 'Nie udało się przetworzyć logowania przez WhatsApp.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Chińskie numery WhatsApp (+86) muszą zaczynać się od cyfry 1 po +86 (np. +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'Numery WhatsApp z Dominikany (+1) muszą zaczynać się od numeru kierunkowego 809, 829 lub 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Użyj oficjalnej weryfikacji OTP WhatsApp.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Zbyt wiele przesłanych plików w krótkim czasie. Spróbuj ponownie za chwilę.',
  'Format file tidak valid.': 'Nieprawidłowy format pliku.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Plik musi być obsługiwanym formatem wideo lub obrazu.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'Rozmiar pliku przekracza maksymalny limit 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'Plik wideo jest nieprawidłowy lub pusty.',
  'Ukuran satu klip video maksimal 250 MB.': 'Maksymalny rozmiar jednego klipu wideo to 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Sesja przesyłania wideo nie została znaleziona lub wygasła.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Nie masz dostępu do tej sesji przesyłania.',
  'Offset potongan file tidak valid.': 'Nieprawidłowe przesunięcie fragmentu pliku.',
  'File unggahan sementara tidak ditemukan.': 'Nie znaleziono tymczasowego pliku przesyłania.',
  'File video kosong atau tidak terbaca.': 'Plik wideo jest pusty lub nieczytelny.',
  'File tidak valid atau gagal diproses.': 'Nieprawidłowy plik lub błąd przetwarzania.',
  'File video tidak valid atau gagal diproses.': 'Nieprawidłowy plik wideo lub błąd przetwarzania.',
  'File tidak mengandung stream video yang valid.': 'Plik nie zawiera prawidłowego strumienia wideo.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Zbyt wiele przesłanych klipów. Poczekaj chwilę.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Zbyt wiele próśb o połączenie wideo. Poczekaj chwilę.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Wybierz co najmniej 2 i maksymalnie 20 filmów do połączenia.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Zadanie łączenia wideo nie zostało znalezione lub wygasło.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Nie masz dostępu do tego zadania łączenia wideo.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Nieobsługiwany format audio. Użyj MP3, WAV, AAC, M4A lub OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Nieobsługiwany format audio. Użyj MP3, WAV, AAC, M4A, OGG, OPUS, FLAC lub AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Zbyt wiele próśb o eksport wideo. Poczekaj chwilę.',
  'Video tidak ditemukan.': 'Nie znaleziono filmu.',
  'Video ini bersifat privat.': 'Ten film jest prywatny.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Publikujesz zbyt szybko. Poczekaj chwilę.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Wybierz lub nagraj film przed opublikowaniem.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Tylko właściciel może edytować ten film lub zmieniać jego prywatność.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Możesz usuwać tylko własne filmy.',
  'Video privat tidak dapat diunduh.': 'Prywatnych filmów nie można pobierać.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'Twórca wyłączył pobieranie tego filmu.',
  'Identitas pemilik video tidak ditemukan.': 'Nie znaleziono tożsamości właściciela filmu.',
  'Identitas pemilik video (@username) tidak valid.': 'Identyfikator właściciela (@username) jest nieprawidłowy.',
  'Video tidak dapat diunduh.': 'Tego filmu nie można pobrać.',
  'File sumber video tidak ditemukan di server.': 'Nie znaleziono pliku źródłowego wideo na serwerze.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'Oficjalna ikona JivLaw jest niedostępna.',
  'Nama folder koleksi wajib diisi.': 'Nazwa folderu kolekcji jest wymagana.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Folder kolekcji o tej nazwie już istnieje.',
  'Folder koleksi tidak ditemukan.': 'Nie znaleziono folderu kolekcji.',
  'ID video wajib disertakan.': 'Identyfikator filmu jest wymagany.',
  'Komentar tidak boleh kosong.': 'Komentarz nie może być pusty.',
  'Komentar dinonaktifkan oleh kreator.': 'Komentarze zostały wyłączone przez twórcę.',
  'Komentar tidak ditemukan.': 'Nie znaleziono komentarza.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Tylko autor komentarza może go edytować.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Tylko autor komentarza może go usunąć.',
  'Profil tidak ditemukan.': 'Nie znaleziono profilu.',
  'Username minimal 3 karakter.': 'Nazwa użytkownika musi mieć co najmniej 3 znaki.',
  'Username sudah dipakai.': 'Ta nazwa użytkownika jest już zajęta.',
  'Pengguna tidak valid.': 'Nieprawidłowy użytkownik.',
  'Penerima tidak valid.': 'Nieprawidłowy odbiorca.',
  'Percakapan tidak ditemukan.': 'Nie znaleziono rozmowy.',
  'Pesan tidak boleh kosong.': 'Wiadomość nie może być pusta.',
  'Siaran tidak ditemukan.': 'Nie znaleziono transmisji LIVE.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Tylko prowadzący może zmieniać ustawienia LIVE.',
  'Hanya host yang dapat mengakhiri siaran.': 'Tylko prowadzący może zakończyć transmisję.',
  'Siaran tidak aktif.': 'Transmisja na żywo nie jest aktywna.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Zostałeś zablokowany w tym pokoju LIVE przez prowadzącego.',
  'Host menonaktifkan komentar untuk sementara.': 'Prowadzący tymczasowo wyłączył komentarze.',
  'Anda diblokir dari ruang LIVE ini.': 'Jesteś zablokowany w tym pokoju LIVE.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Wirtualny prezent nie został znaleziony w katalogu Magic Lex.',
  'Jumlah hadiah tidak valid.': 'Nieprawidłowa liczba prezentów.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'Prowadzący obecnie nie akceptuje próśb gości.',
  'Hanya host yang dapat mengatur tamu.': 'Tylko prowadzący może zarządzać gośćmi.',
  'Hanya host yang dapat memoderasi pengguna.': 'Tylko prowadzący może moderować użytkowników.',
  'Target pengguna tidak valid.': 'Nieprawidłowy wybrany użytkownik.',
  'Hanya host yang dapat mengatur mode PK.': 'Tylko prowadzący może sterować trybem PK.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Minimalna symulowana wypłata to 100 monet i nie może przekraczać salda.',
  'Keranjang belanja kosong.': 'Koszyk jest pusty.',
  'Produk tidak ditemukan.': 'Nie znaleziono produktu.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Ta przeglądarka nie obsługuje dostępu do kamery MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Odmowa dostępu do kamery lub mikrofonu. Włącz uprawnienia w przeglądarce.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Odmowa dostępu do kamery lub mikrofonu. Włącz uprawnienia w ustawieniach przeglądarki.',
  'Tidak ada perangkat kamera ditemukan.': 'Nie znaleziono urządzenia kamery.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'Kamera jest używana przez inną aplikację. Zamknij inne aplikacje i spróbuj ponownie.',
  'Gagal mengakses kamera.': 'Nie udało się uzyskać dostępu do kamery.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Dostęp do kamery i mikrofonu jest ograniczony przez uprawnienia podglądu lub przeglądarki. Zezwól na dostęp w ustawieniach witryny lub otwórz aplikację bezpośrednio w przeglądarce urządzenia.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Odmowa dostępu do mikrofonu. Włącz kamerę i mikrofon w ustawieniach przeglądarki, aby rozpocząć LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'Dostęp do kamery i mikrofonu wymaga bezpiecznego połączenia HTTPS.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Włącz uprawnienia do kamery i mikrofonu przed rozpoczęciem transmisji LIVE.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Dotknij ikony kłódki/uprawnień na pasku adresu przeglądarki i wybierz Zezwalaj dla Kamery i Mikrofonu.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Na Androidzie: otwórz Ustawienia > Aplikacje > Przeglądarka/JivLaw > Uprawnienia i włącz Kamerę oraz Mikrofon.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Jeśli Google AI Studio Preview ma ograniczenia ramki iframe, otwórz adres URL aplikacji bezpośrednio w Chrome lub przeglądarce Androida.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Zamknij inne aktywne aplikacje aparatu i dotknij przycisku poniżej, aby włączyć kamerę.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Upewnij się, że urządzenie ma sprawną kamerę i mikrofon, a następnie spróbuj ponownie poniżej.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Po włączeniu uprawnień dotknij poniżej, aby uruchomić kamerę i mikrofon na żywo.',
  'Video gagal dimuat': 'Nie udało się załadować wideo',
  'MediaRecorder canvas tidak didukung': 'Nagrywanie canvas nie jest obsługiwane na tym urządzeniu',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'Zarejestrowano symulację DEMO. Transakcje prawdziwymi pieniędzmi wymagają oficjalnej bramki płatności.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Zamówienie zapisane w oczekiwaniu na konfigurację bramki płatności (nie przetworzono fałszywej płatności).',
  'Memeriksa metadata seluruh video...': 'Sprawdzanie metadanych wszystkich filmów...',
  'Penggabungan gagal': 'Łączenie nie powiodło się',
  'Gagal menggabungkan video.': 'Nie udało się połączyć filmów.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Jeden z plików nie ma prawidłowego strumienia wideo.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Wszystkie klipy muszą mieć prawidłowy adres URL wideo przed połączeniem.',
  'Menyatukan seluruh video & audio...': 'Łączenie wszystkich filmów i ścieżek audio...',
  'Menerapkan transisi halus & menyatukan audio...': 'Stosowanie płynnych przejść i miksowanie dźwięku...',
  'Video gabungan siap diputar & diposting!': 'Połączony film jest gotowy do odtworzenia i publikacji!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Format audio musi być MP3, WAV, AAC, M4A lub OGG.',
  'Unggahan audio dibatalkan.': 'Przesyłanie dźwięku zostało anulowane.',
  'Gagal membaca file audio pribadi.': 'Nie udało się odczytać osobistego pliku audio.',
  'Gagal menyimpan audio pribadi sementara.': 'Nie udało się tymczasowo zapisać osobistego dźwięku.',
  'File audio kosong.': 'Plik audio jest pusty.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Zbyt wiele próśb o połączenie dźwięku. Poczekaj chwilę.',
  'URL video wajib disertakan.': 'Adres URL wideo jest wymagany.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'Dostęp do osobistego pliku audio jest nieprawidłowy lub wygasł.',
  'Token atau API Key wajib diisi.': 'Token lub klucz API jest wymagany.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Najpierw wprowadź token Fonnte.',
  'Masukkan API Key Translator terlebih dahulu.': 'Najpierw wprowadź klucz API tłumacza.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Nie można połączyć się z serwerem Fonnte API. Sprawdź połączenie internetowe.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Nie można połączyć się z usługą Translation API. Sprawdź połączenie internetowe.',
  'API Key Translator belum dikonfigurasi.': 'Klucz API tłumacza nie został jeszcze skonfigurowany.',
  'API Key Translator belum terhubung.': 'Klucz API tłumacza nie jest jeszcze połączony.',
  'API Key Translator belum disimpan di Pengaturan API.':
    'Klucz API tłumacza nie został jeszcze zapisany w Ustawieniach API.',
  'Teks caption tidak boleh kosong.': 'Tekst opisu nie może być pusty.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Wprowadź tekst do przetłumaczenia.',
  'Gagal menerjemahkan.': 'Tłumaczenie nie powiodło się.',
  'Terjemahan gagal melalui DeepL API.': 'Tłumaczenie przez DeepL API nie powiodło się.',
  'Terjemahan gagal melalui Translation API.': 'Tłumaczenie przez Translation API nie powiodło się.',
  'Gagal menghubungi layanan Translation API.': 'Nie udało się połączyć z usługą Translation API.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Token Fonnte nie został jeszcze skonfigurowany przez administratora w Ustawieniach API.',
  'Token Fonnte tidak boleh kosong.': 'Token Fonnte nie może być pusty.',
  'Berhasil disimpan dan terverifikasi.': 'Pomyślnie zapisano i zweryfikowano.',
  'Token berhasil dihapus.': 'Token został usunięty.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Wiadomość WhatsApp została wysłana przez Fonnte.',
  'Permintaan tidak valid.': 'Nieprawidłowe żądanie.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Udostępniony plik wideo nie został znaleziony lub wygasł.',
  'File bagikan tidak ditemukan.': 'Nie znaleziono udostępnionego pliku.',
  'File bagikan sudah dihapus.': 'Udostępniony plik został już usunięty.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'Przesyłanie tego filmu jest w toku. Poczekaj na zakończenie.',
  'File video yang diunggah kosong atau rusak.': 'Przesłany plik wideo jest pusty lub uszkodzony.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Nie udało się zweryfikować adresu URL wideo w chmurze.',
  'Format alamat video tidak didukung.': 'Format adresu wideo nie jest obsługiwany.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Nie znaleziono lokalnego pliku wideo do przesłania do Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'Plik wideo jest pusty i nie może zostać przesłany.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Profil użytkownika Supabase nie jest jeszcze powiązany do zapisywania postów.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'Klucz SUPABASE_SERVICE_ROLE_KEY nie jest skonfigurowany na serwerze.',
  'Gagal memuat Jivlo Market.': 'Nie udało się załadować Jivlo Market.',
  'Gagal mengunggah foto barang.': 'Nie udało się przesłać zdjęcia przedmiotu.',
  'Gagal mengunggah foto.': 'Nie udało się przesłać zdjęcia.',
  'Gagal mengunggah video barang.': 'Nie udało się przesłać filmu przedmiotu.',
  'Gagal mengunggah video.': 'Nie udało się przesłać wideo.',
  'Gagal menyimpan barang.': 'Nie udało się zapisać przedmiotu.',
  'Gagal menghapus barang.': 'Nie udało się usunąć przedmiotu.',
  'Gagal memuat foto': 'Nie udało się załadować zdjęcia',
  'Canvas tidak didukung': 'Canvas nie jest obsługiwany na tym urządzeniu.',
};

const EXACT_ERROR_FIL: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Mangyaring mag-sign in muna upang magawa ang pagkilos na ito.',
  'Akses ditolak: panel ini khusus Admin.': 'Tinanggihan ang access: ang panel na ito ay para lamang sa Admin.',
  'Email, username, dan password wajib diisi.': 'Kinakailangan ang email, username, at password.',
  'Password minimal 6 karakter.': 'Ang password ay dapat may hindi bababa sa 6 na karakter.',
  'Username minimal 3 karakter huruf/angka.': 'Ang username ay dapat may hindi bababa sa 3 letra o numero.',
  'Email sudah terdaftar.': 'Nakarehistro na ang email na ito.',
  'Username sudah digunakan.': 'Ginagamit na ang username na ito.',
  'Email dan password wajib diisi.': 'Kinakailangan ang email at password.',
  'Email atau password tidak sesuai.': 'Mali ang email o password.',
  'Kode verifikasi tidak cocok.': 'Hindi tugma ang code ng pag-verify.',
  'Akun dengan email tersebut tidak ditemukan.': 'Walang nahanap na account na may ganitong email.',
  'Kode reset password telah dibuat.': 'Nagawa na ang code para i-reset ang password.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'Kinakailangan ang email, reset code, at bagong password (hindi bababa sa 6 na karakter).',
  'Kode reset tidak valid.': 'Hindi wasto ang reset code.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Matagumpay na na-update ang password. Mangyaring mag-sign in muli.',
  'Sesi tidak aktif.': 'Hindi aktibo ang session. Mangyaring mag-sign in muli.',
  'Sesi kedaluwarsa.': 'Nag-expire na ang session. Mangyaring mag-sign in muli.',
  'Refresh token wajib disertakan.': 'Kinakailangan ang refresh token.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Hindi wasto o nag-expire na ang refresh session. Mangyaring mag-sign in muli.',
  'Token sesi Supabase wajib disertakan.': 'Kinakailangan ang Supabase session token.',
  'Konfigurasi Supabase belum aktif di server.': 'Hindi aktibo ang configuration ng Supabase sa server.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Hindi wasto o nag-expire na ang session ng Supabase.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Hindi mahanap ang pagkakakilanlan ng user sa Supabase.',
  'Koneksi ke server Supabase gagal sementara.': 'Pansamantalang nabigo ang koneksyon sa server ng Supabase.',
  'Nomor WhatsApp tidak valid.': 'Hindi wasto ang numero ng WhatsApp.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Masyadong maraming kahilingan ng OTP. Mangyaring maghintay sandali.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Nakarehistro na ang numerong ito sa WhatsApp. Gamitin ang Mag-sign in gamit ang WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Ilagay ang 6-digit na OTP code.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'Hindi mahanap o nag-expire na ang OTP code. Mangyaring ipadala muli ang OTP.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'Nag-expire na ang OTP code (valid sa loob ng 5 minuto). Mangyaring humiling ng bagong code.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Naabot na ang limitasyon ng pagsubok ng OTP (max 5 beses). Mangyaring humiling ng bagong OTP.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Masyadong maraming maling pagsubok ng OTP (max 5 beses). Mangyaring humiling ng bagong OTP.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'Nag-expire na ang pag-verify ng WhatsApp OTP. Mangyaring ulitin.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'Matagumpay na naipadala ang OTP code sa iyong WhatsApp.',
  'Gagal memproses login WhatsApp.': 'Hindi maproseso ang pag-login gamit ang WhatsApp.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Ang mga numero ng WhatsApp sa China (+86) ay dapat magsimula sa 1 pagkatapos ng +86 (hal. +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'Ang mga numero ng WhatsApp sa Dominican Republic (+1) ay dapat magsimula sa area code na 809, 829, o 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Gamitin ang opisyal na pag-verify ng WhatsApp OTP.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Masyadong maraming upload. Subukan muli pagkalipas ng ilang sandali.',
  'Format file tidak valid.': 'Hindi wastong format ng file.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Ang file ay dapat na suportadong video o larawan.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'Lumampas ang laki ng file sa pinakamataas na limitasyon na 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'Hindi wasto o walang laman ang file ng video.',
  'Ukuran satu klip video maksimal 250 MB.': 'Ang pinakamataas na laki ng isang video clip ay 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Hindi mahanap o nag-expire na ang session ng pag-upload ng video.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Walang access sa session ng pag-upload na ito.',
  'Offset potongan file tidak valid.': 'Hindi wasto ang offset ng bahagi ng file.',
  'File unggahan sementara tidak ditemukan.': 'Hindi mahanap ang pansamantalang na-upload na file.',
  'File video kosong atau tidak terbaca.': 'Walang laman o hindi mabasa ang file ng video.',
  'File tidak valid atau gagal diproses.': 'Hindi wasto ang file o nabigong iproseso.',
  'File video tidak valid atau gagal diproses.': 'Hindi wasto ang video file o nabigong iproseso.',
  'File tidak mengandung stream video yang valid.': 'Walang wastong video stream ang file.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Masyadong maraming na-upload na clip. Mangyaring maghintay sandali.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Masyadong maraming kahilingan sa pagsasama ng video. Maghintay sandali.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Pumili ng hindi bababa sa 2 at hanggang 20 video upang pagsamahin.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Hindi mahanap o nag-expire na ang gawain sa pagsasama ng video.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Walang access sa gawaing ito ng pagsasama ng video.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Hindi suportadong format ng audio. Gamitin ang MP3, WAV, AAC, M4A, o OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Hindi suportadong format ng audio. Gamitin ang MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, o AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Masyadong maraming kahilingan sa pag-export ng video. Maghintay sandali.',
  'Video tidak ditemukan.': 'Hindi mahanap ang video.',
  'Video ini bersifat privat.': 'Pribado ang video na ito.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Masyadong mabilis ang pag-post. Mangyaring maghintay sandali.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Pumili o mag-record ng video bago mag-post.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Ang may-ari lamang ang makakapag-edit o makakapagbago ng pagkapribado ng video na ito.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Ang sarili mo lamang na mga video ang maaari mong tanggalin.',
  'Video privat tidak dapat diunduh.': 'Hindi maaaring i-download ang mga pribadong video.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'Hindi pinagana ng tagalikha ang pag-download para sa video na ito.',
  'Identitas pemilik video tidak ditemukan.': 'Hindi mahanap ang pagkakakilanlan ng may-ari ng video.',
  'Identitas pemilik video (@username) tidak valid.': 'Hindi wasto ang pagkakakilanlan ng may-ari (@username).',
  'Video tidak dapat diunduh.': 'Hindi ma-download ang video na ito.',
  'File sumber video tidak ditemukan di server.': 'Hindi mahanap sa server ang pinagmulang file ng video.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'Hindi available ang opisyal na icon ng JivLaw.',
  'Nama folder koleksi wajib diisi.': 'Kinakailangan ang pangalan ng folder ng koleksyon.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Mayroon nang folder ng koleksyon na may ganyang pangalan.',
  'Folder koleksi tidak ditemukan.': 'Hindi mahanap ang folder ng koleksyon.',
  'ID video wajib disertakan.': 'Kinakailangan ang ID ng video.',
  'Komentar tidak boleh kosong.': 'Hindi maaaring walang laman ang komento.',
  'Komentar dinonaktifkan oleh kreator.': 'Hindi pinagana ng tagalikha ang mga komento.',
  'Komentar tidak ditemukan.': 'Hindi mahanap ang komento.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Ang may-ari lamang ng komento ang makakapag-edit.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Ang may-ari lamang ng komento ang makakapagtanggal.',
  'Profil tidak ditemukan.': 'Hindi mahanap ang profile.',
  'Username minimal 3 karakter.': 'Ang username ay dapat may hindi bababa sa 3 karakter.',
  'Username sudah dipakai.': 'Ginagamit na ang username na ito.',
  'Pengguna tidak valid.': 'Hindi wasto ang user.',
  'Penerima tidak valid.': 'Hindi wasto ang tatanggap.',
  'Percakapan tidak ditemukan.': 'Hindi mahanap ang pag-uusap.',
  'Pesan tidak boleh kosong.': 'Hindi maaaring walang laman ang mensahe.',
  'Siaran tidak ditemukan.': 'Hindi mahanap ang LIVE broadcast.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Ang host lamang ang makakapagbago ng mga setting ng LIVE.',
  'Hanya host yang dapat mengakhiri siaran.': 'Ang host lamang ang makakapagtapos ng broadcast.',
  'Siaran tidak aktif.': 'Hindi aktibo ang livestream.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Na-block ka ng host mula sa LIVE room na ito.',
  'Host menonaktifkan komentar untuk sementara.': 'Pansamantalang hindi pinagana ng host ang mga komento.',
  'Anda diblokir dari ruang LIVE ini.': 'Naka-block ka sa LIVE room na ito.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Hindi mahanap ang virtual na regalo sa katalogo ng Magic Lex.',
  'Jumlah hadiah tidak valid.': 'Hindi wastong dami ng regalo.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'Hindi tumatanggap ang host ng mga kahilingan ng bisita sa ngayon.',
  'Hanya host yang dapat mengatur tamu.': 'Ang host lamang ang makakapamahala ng mga bisita.',
  'Hanya host yang dapat memoderasi pengguna.': 'Ang host lamang ang makakapag-moderate ng mga user.',
  'Target pengguna tidak valid.': 'Hindi wasto ang target na user.',
  'Hanya host yang dapat mengatur mode PK.': 'Ang host lamang ang makakapagkontrol ng PK mode.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Ang minimum na simulasyon ng pag-withdraw ay 100 barya at hindi dapat lumampas sa iyong balanse.',
  'Keranjang belanja kosong.': 'Walang laman ang shopping cart.',
  'Produk tidak ditemukan.': 'Hindi mahanap ang produkto.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Hindi sinusuportahan ng browser na ito ang access sa kamera ng MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Tinanggihan ang pahintulot sa kamera o mikropono. I-enable ang pahintulot sa iyong browser.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Tinanggihan ang pahintulot sa kamera o mikropono. I-enable ang mga pahintulot sa mga setting ng browser.',
  'Tidak ada perangkat kamera ditemukan.': 'Walang nahanap na device ng kamera.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'Ginagamit ng ibang app ang kamera. Isara ang ibang app at subukan muli.',
  'Gagal mengakses kamera.': 'Nabigong ma-access ang kamera.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Nililimitahan ng Preview o mga pahintulot ng browser ang access sa kamera at mikropono. Pahintulutan sa mga setting ng site o buksan nang direkta sa browser ng iyong device.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Tinanggihan ang pahintulot sa mikropono. I-enable ang kamera at mikropono sa mga setting ng browser upang makapagsimula ng LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'Nangangailangan ng ligtas na koneksyon na HTTPS ang access sa kamera at mikropono.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'I-enable ang mga pahintulot sa kamera at mikropono bago magsimula ng LIVE broadcast.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Pindutin ang icon ng kandado o pahintulot sa address bar at piliin ang Payagan para sa Kamera at Mikropono.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Sa Android: buksan ang Mga Setting > Mga App > Browser/JivLaw > Mga Pahintulot at i-enable ang Kamera at Mikropono.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Kung nalilimitahan ng iframe ang Google AI Studio Preview, buksan nang direkta ang URL ng app sa Chrome o Android browser.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Isara ang iba pang bukas na app ng kamera at pindutin ang button sa ibaba upang buksan ang kamera.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Tiyaking may gumaganang kamera at mikropono ang iyong device at pindutin sa ibaba upang subukan muli.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Kapag aktibo na ang mga pahintulot, pindutin sa ibaba upang i-on nang live ang kamera at mikropono.',
  'Video gagal dimuat': 'Nabigong i-load ang video',
  'MediaRecorder canvas tidak didukung': 'Hindi sinusuportahan ang pag-record ng canvas sa device na ito',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'Naitala ang simulasyon ng DEMO. Nangangailangan ng opisyal na payment gateway ang totoong pera.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Na-save ang order na naghihintay ng configuration ng Payment Gateway (walang pekeng bayad na pinoproseso).',
  'Memeriksa metadata seluruh video...': 'Sinusuri ang metadata ng lahat ng video...',
  'Penggabungan gagal': 'Nabigo ang pagsasama',
  'Gagal menggabungkan video.': 'Nabigong pagsamahin ang mga video.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Walang wastong video stream ang isa sa mga file.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Ang lahat ng clip ay dapat may wastong URL ng video bago pagsamahin.',
  'Menyatukan seluruh video & audio...': 'Pinagsasama ang lahat ng video at audio...',
  'Menerapkan transisi halus & menyatukan audio...': 'Inilalapat ang maayos na transition at pinagsasama ang audio...',
  'Video gabungan siap diputar & diposting!': 'Handa nang i-play at i-post ang pinagsamang video!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Ang format ng audio ay dapat MP3, WAV, AAC, M4A, o OGG.',
  'Unggahan audio dibatalkan.': 'Kinansela ang pag-upload ng audio.',
  'Gagal membaca file audio pribadi.': 'Hindi mabasa ang personal na audio file.',
  'Gagal menyimpan audio pribadi sementara.': 'Hindi pansamantalang ma-save ang personal na audio.',
  'File audio kosong.': 'Walang laman ang file ng audio.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Masyadong maraming kahilingan sa pagsasama ng audio. Maghintay sandali.',
  'URL video wajib disertakan.': 'Kinakailangan ang URL ng video.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'Hindi wasto o nag-expire na ang access sa personal na audio file.',
  'Token atau API Key wajib diisi.': 'Kinakailangan ang Token o API Key.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Ilagay muna ang Fonnte Token.',
  'Masukkan API Key Translator terlebih dahulu.': 'Ilagay muna ang Translator API Key.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Hindi makakonekta sa Fonnte API server. Suriin ang iyong koneksyon sa internet.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Hindi makakonekta sa serbisyo ng Translation API. Suriin ang iyong koneksyon sa internet.',
  'API Key Translator belum dikonfigurasi.': 'Hindi pa nako-configure ang Translator API Key.',
  'API Key Translator belum terhubung.': 'Hindi pa nakakonekta ang Translator API Key.',
  'API Key Translator belum disimpan di Pengaturan API.':
    'Hindi pa naka-save ang Translator API Key sa Mga Setting ng API.',
  'Teks caption tidak boleh kosong.': 'Hindi maaaring walang laman ang caption.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Ilagay ang tekstong isasalin.',
  'Gagal menerjemahkan.': 'Nabigo ang pagsasalin.',
  'Terjemahan gagal melalui DeepL API.': 'Nabigo ang pagsasalin gamit ang DeepL API.',
  'Terjemahan gagal melalui Translation API.': 'Nabigo ang pagsasalin gamit ang Translation API.',
  'Gagal menghubungi layanan Translation API.': 'Hindi maabot ang serbisyo ng Translation API.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Hindi pa nako-configure ng administrator ang Fonnte Token sa Mga Setting ng API.',
  'Token Fonnte tidak boleh kosong.': 'Hindi maaaring walang laman ang Fonnte Token.',
  'Berhasil disimpan dan terverifikasi.': 'Matagumpay na na-save at na-verify.',
  'Token berhasil dihapus.': 'Matagumpay na natanggal ang token.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Matagumpay na naipadala ang mensahe sa WhatsApp gamit ang Fonnte.',
  'Permintaan tidak valid.': 'Hindi wastong kahilingan.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Hindi mahanap o nag-expire na ang ibinahaging file ng video.',
  'File bagikan tidak ditemukan.': 'Hindi mahanap ang ibinahaging file.',
  'File bagikan sudah dihapus.': 'Natanggal na ang ibinahaging file.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'Kasalukuyan pang ina-upload ang video na ito. Maghintay hanggang matapos.',
  'File video yang diunggah kosong atau rusak.': 'Walang laman o sira ang na-upload na video file.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Hindi ma-verify ang URL ng video sa cloud storage.',
  'Format alamat video tidak didukung.': 'Hindi sinusuportahan ang format ng address ng video.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Hindi mahanap ang lokal na file ng video upang i-upload sa Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'Walang laman ang video file at hindi ma-upload.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Hindi pa nakakonekta ang profile ng user sa Supabase upang mai-save ang mga post.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'Hindi naka-configure ang SUPABASE_SERVICE_ROLE_KEY sa server.',
  'Gagal memuat Jivlo Market.': 'Hindi ma-load ang Jivlo Market.',
  'Gagal mengunggah foto barang.': 'Hindi ma-upload ang larawan ng item.',
  'Gagal mengunggah foto.': 'Hindi ma-upload ang larawan.',
  'Gagal mengunggah video barang.': 'Hindi ma-upload ang video ng item.',
  'Gagal mengunggah video.': 'Hindi ma-upload ang video.',
  'Gagal menyimpan barang.': 'Hindi ma-save ang item.',
  'Gagal menghapus barang.': 'Hindi matanggal ang item.',
  'Gagal memuat foto': 'Hindi ma-load ang larawan',
  'Canvas tidak didukung': 'Hindi sinusuportahan ang Canvas sa device na ito.',
};

const EXACT_ERROR_MY: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'ဤလုပ်ဆောင်ချက်ကို လုပ်ဆောင်ရန် ဦးစွာ ဝင်ရောက်ပါ။',
  'Akses ditolak: panel ini khusus Admin.': 'ဝင်ရောက်ခွင့် ငြင်းပယ်ခံရသည်: ဤအကွက်သည် စီမံခန့်ခွဲသူများအတွက်သာ ဖြစ်သည်။',
  'Email, username, dan password wajib diisi.': 'အီးမေးလ်၊ အသုံးပြုသူအမည်နှင့် စကားဝှက် လိုအပ်ပါသည်။',
  'Password minimal 6 karakter.': 'စကားဝှက်သည် အနည်းဆုံး စာလုံး ၆ လုံး ရှိရမည်။',
  'Username minimal 3 karakter huruf/angka.': 'အသုံးပြုသူအမည်တွင် အနည်းဆုံး အက္ခရာ သို့မဟုတ် ဂဏန်း ၃ လုံး ရှိရမည်။',
  'Email sudah terdaftar.': 'ဤအီးမေးလ်လိပ်စာကို မှတ်ပုံတင်ပြီး ဖြစ်သည်။',
  'Username sudah digunakan.': 'ဤအသုံးပြုသူအမည်ကို အသုံးပြုနေပြီး ဖြစ်သည်။',
  'Email dan password wajib diisi.': 'အီးမေးလ်နှင့် စကားဝှက် လိုအပ်ပါသည်။',
  'Email atau password tidak sesuai.': 'အီးမေးလ် သို့မဟုတ် စကားဝှက် မှားယွင်းနေပါသည်။',
  'Kode verifikasi tidak cocok.': 'အတည်ပြုကုဒ် မကိုက်ညီပါ။',
  'Akun dengan email tersebut tidak ditemukan.': 'ဤအီးမေးလ်နှင့် ချိတ်ဆက်ထားသော အကောင့်ကို ရှာမတွေ့ပါ။',
  'Kode reset password telah dibuat.': 'စကားဝှက်ပြန်သတ်မှတ်ရန် ကုဒ်ကို ဖန်တီးပြီးပါပြီ။',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'အီးမေးလ်၊ ပြန်သတ်မှတ်ကုဒ်နှင့် စကားဝှက်အသစ် (အနည်းဆုံး ၆ လုံး) လိုအပ်ပါသည်။',
  'Kode reset tidak valid.': 'ပြန်သတ်မှတ်ကုဒ် မမှန်ကန်ပါ။',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'စကားဝှက်ကို ပြောင်းလဲပြီးပါပြီ။ ထပ်မံဝင်ရောက်ပါ။',
  'Sesi tidak aktif.': 'လုပ်ဆောင်ချက် သက်တမ်းမရှိတော့ပါ။ ထပ်မံဝင်ရောက်ပါ။',
  'Sesi kedaluwarsa.': 'လုပ်ဆောင်ချက် သက်တမ်းကုန်သွားပါပြီ။ ထပ်မံဝင်ရောက်ပါ။',
  'Refresh token wajib disertakan.': 'Refresh token လိုအပ်ပါသည်။',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Refresh session မမှန်ကန်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။ ထပ်မံဝင်ရောက်ပါ။',
  'Token sesi Supabase wajib disertakan.': 'Supabase session token လိုအပ်ပါသည်။',
  'Konfigurasi Supabase belum aktif di server.': 'ဆာဗာတွင် Supabase စနစ် မဖွင့်ရသေးပါ။',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Supabase session မမှန်ကန်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။',
  'Identitas pengguna Supabase tidak ditemukan.': 'Supabase အသုံးပြုသူ အချက်အလက်ကို ရှာမတွေ့ပါ။',
  'Koneksi ke server Supabase gagal sementara.': 'Supabase ဆာဗာသို့ ချိတ်ဆက်မှု ယာယီမအောင်မြင်ပါ။',
  'Nomor WhatsApp tidak valid.': 'WhatsApp နံပါတ် မမှန်ကန်ပါ။',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'OTP တောင်းဆိုမှု များလွန်းနေပါသည်။ ခဏစောင့်ပါ။',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'ဤ WhatsApp နံပါတ်ကို မှတ်ပုံတင်ပြီး ဖြစ်သည်။ WhatsApp ဖြင့် ဝင်ရောက်ခြင်းကို အသုံးပြုပါ။',
  'Masukkan 6 digit kode OTP.': 'ဂဏန်း ၆ လုံးပါ OTP ကုဒ်ကို ထည့်ပါ။',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'OTP ကုဒ်ကို ရှာမတွေ့ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။ OTP အသစ်ထပ်ပို့ပါ။',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'OTP ကုဒ် သက်တမ်းကုန်သွားပါပြီ (၅ မိနစ်သာ အကျုံးဝင်သည်)။ ကုဒ်အသစ်တောင်းဆိုပါ။',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'OTP စမ်းသပ်ခွင့် ပြည့်သွားပါပြီ (အများဆုံး ၅ ကြိမ်)။ OTP ကုဒ်အသစ်တောင်းဆိုပါ။',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'OTP မှားယွင်းစမ်းသပ်မှု များလွန်းပါသည် (အများဆုံး ၅ ကြိမ်)။ OTP ကုဒ်အသစ်တောင်းဆိုပါ။',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'WhatsApp OTP အတည်ပြုမှု သက်တမ်းကုန်သွားပါပြီ။ ထပ်မံလုပ်ဆောင်ပါ။',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'OTP ကုဒ်ကို သင့် WhatsApp သို့ ပေးပို့ပြီးပါပြီ။',
  'Gagal memproses login WhatsApp.': 'WhatsApp ဖြင့် ဝင်ရောက်မှု မအောင်မြင်ပါ။',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'တရုတ် WhatsApp နံပါတ်များ (+86) သည် +86 နောက်တွင် ဂဏန်း 1 ဖြင့် စတင်ရမည် (ဥပမာ +86 13800138000)။',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'ဒိုမီနီကန်သမ္မတနိုင်ငံ WhatsApp နံပါတ်များ (+1) သည် ဧရိယာကုဒ် 809, 829 သို့မဟုတ် 849 ဖြင့် စတင်ရမည်။',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'တရားဝင် WhatsApp OTP အတည်ပြုစနစ်ကို အသုံးပြုပါ။',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'တင်ပို့မှု များလွန်းနေပါသည်။ ခဏနေမှ ထပ်စမ်းကြည့်ပါ။',
  'Format file tidak valid.': 'ဖိုင်ပုံစံ မမှန်ကန်ပါ။',
  'Tipe file harus berupa video atau gambar yang didukung.': 'ဖိုင်သည် ပံ့ပိုးထားသော ဗီဒီယို သို့မဟုတ် ဓာတ်ပုံဖြစ်ရမည်။',
  'Ukuran file melebihi batas maksimum 50 MB.': 'ဖိုင်အရွယ်အစားသည် အများဆုံး 50 MB ထက် ကျော်လွန်နေပါသည်။',
  'Ukuran file video tidak valid atau kosong.': 'ဗီဒီယိုဖိုင် မမှန်ကန်ပါ သို့မဟုတ် ဗလာဖြစ်နေပါသည်။',
  'Ukuran satu klip video maksimal 250 MB.': 'ဗီဒီယိုကလစ်တစ်ခု၏ အများဆုံးအရွယ်အစားမှာ 250 MB ဖြစ်သည်။',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'ဗီဒီယိုတင်ပို့မှု ရှာမတွေ့ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။',
  'Tidak memiliki akses ke sesi unggahan ini.': 'ဤတင်ပို့မှုအတွက် ဝင်ရောက်ခွင့် မရှိပါ။',
  'Offset potongan file tidak valid.': 'ဖိုင်အပိုင်းအစ နေရာချထားမှု မမှန်ကန်ပါ။',
  'File unggahan sementara tidak ditemukan.': 'ယာယီတင်ထားသော ဖိုင်ကို ရှာမတွေ့ပါ။',
  'File video kosong atau tidak terbaca.': 'ဗီဒီယိုဖိုင် ဗလာဖြစ်နေသည် သို့မဟုတ် ဖတ်၍မရပါ။',
  'File tidak valid atau gagal diproses.': 'ဖိုင်မမှန်ကန်ပါ သို့မဟုတ် လုပ်ဆောင်၍မရပါ။',
  'File video tidak valid atau gagal diproses.': 'ဗီဒီယိုဖိုင် မမှန်ကန်ပါ သို့မဟုတ် လုပ်ဆောင်၍မရပါ။',
  'File tidak mengandung stream video yang valid.': 'ဖိုင်တွင် မှန်ကန်သော ဗီဒီယိုစီးကြောင်း မပါဝင်ပါ။',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'ကလစ်တင်ပို့မှု များလွန်းနေပါသည်။ ခဏစောင့်ပါ။',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'ဗီဒီယိုပေါင်းစည်းမှု တောင်းဆိုချက် များလွန်းနေပါသည်။ ခဏစောင့်ပါ။',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'ပေါင်းစည်းရန် အနည်းဆုံး ၂ ခုနှင့် အများဆုံး ၂၀ ခု ရွေးချယ်ပါ။',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'ဗီဒီယိုပေါင်းစည်းမှု လုပ်ငန်းကို ရှာမတွေ့ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'ဤဗီဒီယိုပေါင်းစည်းမှု လုပ်ငန်းသို့ ဝင်ခွင့်မရှိပါ။',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'အသံဖိုင်ပုံစံ ပံ့ပိုးမထားပါ။ MP3, WAV, AAC, M4A သို့မဟုတ် OGG ကို အသုံးပြုပါ။',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'အသံဖိုင်ပုံစံ ပံ့ပိုးမထားပါ။ MP3, WAV, AAC, M4A, OGG, OPUS, FLAC သို့မဟုတ် AMR ကို အသုံးပြုပါ။',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'ဗီဒီယိုထုတ်ယူမှု တောင်းဆိုချက် များလွန်းနေပါသည်။ ခဏစောင့်ပါ။',
  'Video tidak ditemukan.': 'ဗီဒီယိုကို ရှာမတွေ့ပါ။',
  'Video ini bersifat privat.': 'ဤဗီဒီယိုသည် သီးသန့်ဖြစ်သည်။',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'တင်မှု မြန်ဆန်လွန်းနေပါသည်။ ခဏစောင့်ပါ။',
  'Video wajib dipilih atau direkam sebelum memposting.': 'မတင်မီ ဗီဒီယိုတစ်ခု ရွေးချယ်ပါ သို့မဟုတ် ရိုက်ကူးပါ။',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'ပိုင်ရှင်တစ်ဦးတည်းသာ ဤဗီဒီယိုကို ပြင်ဆင်နိုင် သို့မဟုတ် ကိုယ်ရေးလုံခြုံမှု ပြောင်းနိုင်သည်။',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'သင့်ကိုယ်ပိုင် ဗီဒီယိုများကိုသာ ဖျက်နိုင်ပါသည်။',
  'Video privat tidak dapat diunduh.': 'သီးသန့်ဗီဒီယိုများကို ဒေါင်းလုဒ်လုပ်၍မရပါ။',
  'Kreator menonaktifkan unduhan untuk video ini.': 'ဖန်တီးသူသည် ဤဗီဒီယိုအတွက် ဒေါင်းလုဒ်လုပ်ခြင်းကို ပိတ်ထားသည်။',
  'Identitas pemilik video tidak ditemukan.': 'ဗီဒီယိုပိုင်ရှင် အချက်အလက်ကို ရှာမတွေ့ပါ။',
  'Identitas pemilik video (@username) tidak valid.': 'ပိုင်ရှင် ID (@username) မမှန်ကန်ပါ။',
  'Video tidak dapat diunduh.': 'ဤဗီဒီယိုကို ဒေါင်းလုဒ်လုပ်၍မရပါ။',
  'File sumber video tidak ditemukan di server.': 'ဆာဗာပေါ်တွင် မူရင်းဗီဒီယိုဖိုင်ကို ရှာမတွေ့ပါ။',
  'Aset ikon resmi JivLaw tidak tersedia.': 'တရားဝင် JivLaw အိုင်ကွန် မရနိုင်ပါ။',
  'Nama folder koleksi wajib diisi.': 'စုစည်းမှု ဖိုလ်ဒါအမည် ထည့်သွင်းရန် လိုအပ်သည်။',
  'Folder koleksi dengan nama tersebut sudah ada.': 'ဤအမည်ဖြင့် စုစည်းမှု ဖိုလ်ဒါ ရှိပြီးသားဖြစ်သည်။',
  'Folder koleksi tidak ditemukan.': 'စုစည်းမှု ဖိုလ်ဒါကို ရှာမတွေ့ပါ။',
  'ID video wajib disertakan.': 'ဗီဒီယို ID လိုအပ်ပါသည်။',
  'Komentar tidak boleh kosong.': 'မှတ်ချက် ဗလာမဖြစ်ရပါ။',
  'Komentar dinonaktifkan oleh kreator.': 'ဖန်တီးသူက မှတ်ချက်များကို ပိတ်ထားသည်။',
  'Komentar tidak ditemukan.': 'မှတ်ချက်ကို ရှာမတွေ့ပါ။',
  'Hanya pemilik komentar yang dapat mengedit.': 'မှတ်ချက်ရေးသူသာ ပြင်ဆင်နိုင်ပါသည်။',
  'Hanya pemilik komentar yang dapat menghapus.': 'မှတ်ချက်ရေးသူသာ ဖျက်နိုင်ပါသည်။',
  'Profil tidak ditemukan.': 'ပရိုဖိုင်ကို ရှာမတွေ့ပါ။',
  'Username minimal 3 karakter.': 'အသုံးပြုသူအမည်သည် အနည်းဆုံး စာလုံး ၃ လုံး ရှိရမည်။',
  'Username sudah dipakai.': 'ဤအသုံးပြုသူအမည်ကို အသုံးပြုနေပြီး ဖြစ်သည်။',
  'Pengguna tidak valid.': 'အသုံးပြုသူ မမှန်ကန်ပါ။',
  'Penerima tidak valid.': 'လက်ခံသူ မမှန်ကန်ပါ။',
  'Percakapan tidak ditemukan.': 'စကားပြောဆိုမှုကို ရှာမတွေ့ပါ။',
  'Pesan tidak boleh kosong.': 'မက်ဆေ့ချ် ဗလာမဖြစ်ရပါ။',
  'Siaran tidak ditemukan.': 'LIVE ထုတ်လွှင့်မှုကို ရှာမတွေ့ပါ။',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'အစီအစဉ်တင်ဆက်သူသာ LIVE ဆက်တင်များကို ပြောင်းနိုင်သည်။',
  'Hanya host yang dapat mengakhiri siaran.': 'အစီအစဉ်တင်ဆက်သူသာ ထုတ်လွှင့်မှုကို ပိတ်နိုင်သည်။',
  'Siaran tidak aktif.': 'တိုက်ရိုက်ထုတ်လွှင့်မှု မဖွင့်ထားပါ။',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'ဤ LIVE အခန်းမှ အစီအစဉ်တင်ဆက်သူက သင့်အား ပိတ်ဆို့ထားသည်။',
  'Host menonaktifkan komentar untuk sementara.': 'အစီအစဉ်တင်ဆက်သူက မှတ်ချက်များကို ယာယီပိတ်ထားသည်။',
  'Anda diblokir dari ruang LIVE ini.': 'ဤ LIVE အခန်းတွင် သင့်အား ပိတ်ဆို့ထားသည်။',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Magic Lex စာရင်းတွင် ဤလက်ဆောင်ကို ရှာမတွေ့ပါ။',
  'Jumlah hadiah tidak valid.': 'လက်ဆောင်အရေအတွက် မမှန်ကန်ပါ။',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'အစီအစဉ်တင်ဆက်သူသည် ယခုအချိန်တွင် ဧည့်သည်တောင်းဆိုမှုများကို လက်မခံပါ။',
  'Hanya host yang dapat mengatur tamu.': 'အစီအစဉ်တင်ဆက်သူသာ ဧည့်သည်များကို စီမံနိုင်သည်။',
  'Hanya host yang dapat memoderasi pengguna.': 'အစီအစဉ်တင်ဆက်သူသာ အသုံးပြုသူများကို ထိန်းချုပ်နိုင်သည်။',
  'Target pengguna tidak valid.': 'ရည်ရွယ်သော အသုံးပြုသူ မမှန်ကန်ပါ။',
  'Hanya host yang dapat mengatur mode PK.': 'အစီအစဉ်တင်ဆက်သူသာ PK စနစ်ကို ထိန်းချုပ်နိုင်သည်။',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'စမ်းသပ်ထုတ်ယူမှု အနည်းဆုံးမှာ ဒင်္ဂါး ၁၀၀ ဖြစ်ပြီး လက်ကျန်ထက် မကျော်ရပါ။',
  'Keranjang belanja kosong.': 'ဈေးဝယ်ခြင်းတောင်း ဗလာဖြစ်နေသည်။',
  'Produk tidak ditemukan.': 'ကုန်ပစ္စည်းကို ရှာမတွေ့ပါ။',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'ဤဘရောက်ဇာသည် MediaDevices ကင်မရာဝင်ရောက်ခွင့်ကို မပံ့ပိုးပါ။',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'ကင်မရာ သို့မဟုတ် မိုက်ခရိုဖုန်း ခွင့်ပြုချက် ငြင်းပယ်ခံရသည်။ ဘရောက်ဇာတွင် ခွင့်ပြုချက်ဖွင့်ပါ။',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'ကင်မရာ သို့မဟုတ် မိုက်ခရိုဖုန်း ခွင့်ပြုချက် ငြင်းပယ်ခံရသည်။ ဘရောက်ဇာဆက်တင်တွင် ခွင့်ပြုချက်များ ဖွင့်ပါ။',
  'Tidak ada perangkat kamera ditemukan.': 'ကင်မရာ စက်ပစ္စည်း ရှာမတွေ့ပါ။',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'ကင်မရာကို အခြားအက်ပ်တစ်ခုက အသုံးပြုနေပါသည်။ အခြားအက်ပ်များကို ပိတ်ပြီး ထပ်စမ်းပါ။',
  'Gagal mengakses kamera.': 'ကင်မရာ ဝင်ရောက်၍မရပါ။',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Preview သို့မဟုတ် ဘရောက်ဇာ ခွင့်ပြုချက်ကြောင့် ကင်မရာနှင့် မိုက်ခရိုဖုန်း ဝင်ခွင့်ကန့်သတ်ထားပါသည်။ ဆိုက်ဆက်တင်တွင် ခွင့်ပြုပါ သို့မဟုတ် ဖုန်းဘရောက်ဇာတွင် တိုက်ရိုက်ဖွင့်ပါ။',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'မိုက်ခရိုဖုန်း ခွင့်ပြုချက် ငြင်းပယ်ခံရသည်။ LIVE စတင်ရန် ဘရောက်ဇာဆက်တင်တွင် ကင်မရာနှင့် မိုက်ခရိုဖုန်းကို ဖွင့်ပါ။',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'ကင်မရာနှင့် မိုက်ခရိုဖုန်း အသုံးပြုရန် လုံခြုံသော HTTPS ချိတ်ဆက်မှု လိုအပ်ပါသည်။',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'LIVE ထုတ်လွှင့်မှု မစတင်မီ ကင်မရာနှင့် မိုက်ခရိုဖုန်း ခွင့်ပြုချက်များကို ဖွင့်ပါ။',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '၁။ ဘရောက်ဇာလိပ်စာဘားရှိ သော့ခလောက်/ခွင့်ပြုချက် အိုင်ကွန်ကို နှိပ်ပြီး ကင်မရာနှင့် မိုက်ခရိုဖုန်းအတွက် ခွင့်ပြုရန် ရွေးပါ။',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '၂။ Android တွင် ဆက်တင် > အက်ပ်များ > Browser/JivLaw > ခွင့်ပြုချက်များ သို့သွား၍ ကင်မရာနှင့် မိုက်ခရိုဖုန်းကို ဖွင့်ပါ။',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '၃။ Google AI Studio Preview ကို iframe ဖြင့် ကန့်သတ်ထားပါက Chrome သို့မဟုတ် Android ဘရောက်ဇာတွင် အက်ပ် URL ကို တိုက်ရိုက်ဖွင့်ပါ။',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '၃။ ဖွင့်ထားသော အခြားကင်မရာအက်ပ်များကို ပိတ်ပြီး ကင်မရာဖွင့်ရန် အောက်ပါခလုတ်ကို နှိပ်ပါ။',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '၃။ သင့်စက်တွင် အလုပ်လုပ်သော ကင်မရာနှင့် မိုက်ခရိုဖုန်းရှိကြောင်း စစ်ဆေးပြီး ထပ်စမ်းရန် အောက်တွင် နှိပ်ပါ။',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '၄။ ခွင့်ပြုချက်များ ဖွင့်ပြီးပါက ကင်မရာနှင့် မိုက်ခရိုဖုန်းကို တိုက်ရိုက်ဖွင့်ရန် အောက်တွင် နှိပ်ပါ။',
  'Video gagal dimuat': 'ဗီဒီယို တင်၍မရပါ',
  'MediaRecorder canvas tidak didukung': 'ဤစက်တွင် Canvas မှတ်တမ်းတင်မှုကို မပံ့ပိုးပါ',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'DEMO စမ်းသပ်မှု မှတ်တမ်းတင်ပြီးပါပြီ။ ငွေအစစ် လွှဲပြောင်းမှုများအတွက် တရားဝင် ငွေပေးချေမှု စနစ် လိုအပ်ပါသည်။',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'မှာယူမှုကို ငွေပေးချေမှုစနစ် ချိတ်ဆက်ရန် စောင့်ဆိုင်းမှုအဖြစ် သိမ်းဆည်းထားပါသည် (အတုငွေပေးချေမှု မရှိပါ)။',
  'Memeriksa metadata seluruh video...': 'ဗီဒီယိုအားလုံး၏ မက်တာဒေတာကို စစ်ဆေးနေသည်...',
  'Penggabungan gagal': 'ပေါင်းစည်းမှု မအောင်မြင်ပါ',
  'Gagal menggabungkan video.': 'ဗီဒီယိုများကို ပေါင်းစည်း၍မရပါ။',
  'Salah satu file tidak memiliki stream video yang valid.': 'ဖိုင်တစ်ခုတွင် မှန်ကန်သော ဗီဒီယိုစီးကြောင်း မပါဝင်ပါ။',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'မပေါင်းစည်းမီ ကလစ်အားလုံးတွင် မှန်ကန်သော ဗီဒီယို URL ရှိရမည်။',
  'Menyatukan seluruh video & audio...': 'ဗီဒီယိုနှင့် အသံအားလုံးကို ပေါင်းစည်းနေသည်...',
  'Menerapkan transisi halus & menyatukan audio...': 'ချောမွေ့သော အကူးအပြောင်းနှင့် အသံများကို ပေါင်းစပ်နေသည်...',
  'Video gabungan siap diputar & diposting!': 'ပေါင်းစည်းပြီးသော ဗီဒီယိုကို ဖွင့်ကြည့်ရန်နှင့် တင်ရန် အသင့်ဖြစ်ပါပြီ!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'အသံဖိုင်ပုံစံသည် MP3, WAV, AAC, M4A သို့မဟုတ် OGG ဖြစ်ရမည်။',
  'Unggahan audio dibatalkan.': 'အသံတင်ပို့မှု ဖျက်သိမ်းလိုက်ပါပြီ။',
  'Gagal membaca file audio pribadi.': 'ကိုယ်ပိုင်အသံဖိုင်ကို ဖတ်၍မရပါ။',
  'Gagal menyimpan audio pribadi sementara.': 'ကိုယ်ပိုင်အသံကို ယာယီသိမ်းဆည်း၍မရပါ။',
  'File audio kosong.': 'အသံဖိုင် ဗလာဖြစ်နေပါသည်။',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'အသံပေါင်းစပ်မှု တောင်းဆိုချက် များလွန်းနေပါသည်။ ခဏစောင့်ပါ။',
  'URL video wajib disertakan.': 'ဗီဒီယို URL လိုအပ်ပါသည်။',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'ကိုယ်ပိုင်အသံဖိုင်သို့ ဝင်ခွင့် မမှန်ကန်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။',
  'Token atau API Key wajib diisi.': 'Token သို့မဟုတ် API Key လိုအပ်ပါသည်။',
  'Masukkan Token Fonnte terlebih dahulu.': 'Fonnte Token ကို ဦးစွာ ထည့်ပါ။',
  'Masukkan API Key Translator terlebih dahulu.': 'ဘာသာပြန် API Key ကို ဦးစွာ ထည့်ပါ။',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Fonnte API ဆာဗာသို့ ချိတ်ဆက်၍မရပါ။ အင်တာနက်ချိတ်ဆက်မှုကို စစ်ဆေးပါ။',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Translation API ဝန်ဆောင်မှုသို့ ချိတ်ဆက်၍မရပါ။ အင်တာနက်ချိတ်ဆက်မှုကို စစ်ဆေးပါ။',
  'API Key Translator belum dikonfigurasi.': 'ဘာသာပြန် API Key ကို မသတ်မှတ်ရသေးပါ။',
  'API Key Translator belum terhubung.': 'ဘာသာပြန် API Key မချိတ်ဆက်ရသေးပါ။',
  'API Key Translator belum disimpan di Pengaturan API.':
    'ဘာသာပြန် API Key ကို API ဆက်တင်တွင် မသိမ်းဆည်းရသေးပါ။',
  'Teks caption tidak boleh kosong.': 'ဖော်ပြချက်စာသား ဗလာမဖြစ်ရပါ။',
  'Teks yang akan diterjemahkan wajib diisi.': 'ဘာသာပြန်ရမည့် စာသားကို ထည့်သွင်းပါ။',
  'Gagal menerjemahkan.': 'ဘာသာပြန်ဆိုမှု မအောင်မြင်ပါ။',
  'Terjemahan gagal melalui DeepL API.': 'DeepL API မှတစ်ဆင့် ဘာသာပြန်ဆိုမှု မအောင်မြင်ပါ။',
  'Terjemahan gagal melalui Translation API.': 'Translation API မှတစ်ဆင့် ဘာသာပြန်ဆိုမှု မအောင်မြင်ပါ။',
  'Gagal menghubungi layanan Translation API.': 'Translation API ဝန်ဆောင်မှုသို့ ချိတ်ဆက်၍မရပါ။',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'စီမံခန့်ခွဲသူသည် API ဆက်တင်တွင် Fonnte Token ကို မသတ်မှတ်ရသေးပါ။',
  'Token Fonnte tidak boleh kosong.': 'Fonnte Token ဗလာမဖြစ်ရပါ။',
  'Berhasil disimpan dan terverifikasi.': 'အောင်မြင်စွာ သိမ်းဆည်းပြီး အတည်ပြုပြီးပါပြီ။',
  'Token berhasil dihapus.': 'Token ကို အောင်မြင်စွာ ဖျက်ပြီးပါပြီ။',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Fonnte မှတစ်ဆင့် WhatsApp မက်ဆေ့ချ် ပေးပို့ပြီးပါပြီ။',
  'Permintaan tidak valid.': 'တောင်းဆိုချက် မမှန်ကန်ပါ။',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'မျှဝေထားသော ဗီဒီယိုဖိုင်ကို ရှာမတွေ့ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။',
  'File bagikan tidak ditemukan.': 'မျှဝေထားသော ဖိုင်ကို ရှာမတွေ့ပါ။',
  'File bagikan sudah dihapus.': 'မျှဝေထားသော ဖိုင်ကို ဖျက်ပြီးဖြစ်သည်။',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'ဤဗီဒီယိုကို တင်နေဆဲဖြစ်သည်။ ပြီးစီးသည်အထိ စောင့်ပါ။',
  'File video yang diunggah kosong atau rusak.': 'တင်ထားသော ဗီဒီယိုဖိုင် ဗလာဖြစ်နေသည် သို့မဟုတ် ပျက်စီးနေသည်။',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Cloud သိုလှောင်မှုတွင် ဗီဒီယို URL ကို အတည်ပြု၍မရပါ။',
  'Format alamat video tidak didukung.': 'ဗီဒီယိုလိပ်စာပုံစံကို ပံ့ပိုးမထားပါ။',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Supabase Storage သို့ တင်ရန် စက်တွင်းဗီဒီယိုဖိုင်ကို ရှာမတွေ့ပါ။',
  'File video kosong dan tidak dapat diunggah.': 'ဗီဒီယိုဖိုင် ဗလာဖြစ်နေပြီး တင်၍မရပါ။',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'ပို့စ်များသိမ်းရန် Supabase အသုံးပြုသူပရိုဖိုင် မချိတ်ဆက်ရသေးပါ။',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'ဆာဗာတွင် SUPABASE_SERVICE_ROLE_KEY ကို မသတ်မှတ်ရသေးပါ။',
  'Gagal memuat Jivlo Market.': 'Jivlo Market ကို တင်၍မရပါ။',
  'Gagal mengunggah foto barang.': 'ပစ္စည်းဓာတ်ပုံ တင်၍မရပါ။',
  'Gagal mengunggah foto.': 'ဓာတ်ပုံ တင်၍မရပါ။',
  'Gagal mengunggah video barang.': 'ပစ္စည်းဗီဒီယို တင်၍မရပါ။',
  'Gagal mengunggah video.': 'ဗီဒီယို တင်၍မရပါ။',
  'Gagal menyimpan barang.': 'ပစ္စည်းကို သိမ်းဆည်း၍မရပါ။',
  'Gagal menghapus barang.': 'ပစ္စည်းကို ဖျက်၍မရပါ။',
  'Gagal memuat foto': 'ဓာတ်ပုံ တင်၍မရပါ',
  'Canvas tidak didukung': 'ဤစက်တွင် Canvas ကို ပံ့ပိုးမထားပါ။',
};

const EXACT_ERROR_KM: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'សូមចូលគណនីជាមុនសិន ដើម្បីអនុវត្តសកម្មភាពនេះ។',
  'Akses ditolak: panel ini khusus Admin.': 'ការចូលប្រើត្រូវបានបដិសេធ៖ ផ្ទាំងនេះសម្រាប់តែអ្នកគ្រប់គ្រងប៉ុណ្ណោះ។',
  'Email, username, dan password wajib diisi.': 'តម្រូវឱ្យបំពេញអ៊ីមែល ឈ្មោះអ្នកប្រើប្រាស់ និងពាក្យសម្ងាត់។',
  'Password minimal 6 karakter.': 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ។',
  'Username minimal 3 karakter huruf/angka.': 'ឈ្មោះអ្នកប្រើប្រាស់ត្រូវមានយ៉ាងតិច ៣ អក្សរ ឬលេខ។',
  'Email sudah terdaftar.': 'អ៊ីមែលនេះត្រូវបានចុះឈ្មោះរួចហើយ។',
  'Username sudah digunakan.': 'ឈ្មោះអ្នកប្រើប្រាស់នេះត្រូវបានប្រើរួចហើយ។',
  'Email dan password wajib diisi.': 'តម្រូវឱ្យបំពេញអ៊ីមែល និងពាក្យសម្ងាត់។',
  'Email atau password tidak sesuai.': 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។',
  'Kode verifikasi tidak cocok.': 'លេខកូដផ្ទៀងផ្ទាត់មិនត្រូវគ្នាទេ។',
  'Akun dengan email tersebut tidak ditemukan.': 'រកមិនឃើញគណនីដែលប្រើអ៊ីមែលនេះទេ។',
  'Kode reset password telah dibuat.': 'លេខកូដកំណត់ពាក្យសម្ងាត់ឡើងវិញត្រូវបានបង្កើតហើយ។',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'តម្រូវឱ្យបំពេញអ៊ីមែល លេខកូដកំណត់ឡើងវិញ និងពាក្យសម្ងាត់ថ្មី (យ៉ាងតិច ៦ តួអក្សរ)។',
  'Kode reset tidak valid.': 'លេខកូដកំណត់ឡើងវិញមិនត្រឹមត្រូវទេ។',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'ពាក្យសម្ងាត់ត្រូវបានផ្លាស់ប្តូរដោយជោគជ័យ។ សូមចូលម្តងទៀត។',
  'Sesi tidak aktif.': 'សម័យប្រើប្រាស់មិនសកម្មទេ។ សូមចូលម្តងទៀត។',
  'Sesi kedaluwarsa.': 'សម័យប្រើប្រាស់បានផុតកំណត់ហើយ។ សូមចូលម្តងទៀត។',
  'Refresh token wajib disertakan.': 'តម្រូវឱ្យមាន Refresh token។',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'សម័យបន្តថ្មីមិនត្រឹមត្រូវ ឬបានផុតកំណត់ហើយ។ សូមចូលម្តងទៀត។',
  'Token sesi Supabase wajib disertakan.': 'តម្រូវឱ្យមាន Supabase session token។',
  'Konfigurasi Supabase belum aktif di server.': 'ការកំណត់រចនាសម្ព័ន្ធ Supabase មិនទាន់សកម្មនៅលើម៉ាស៊ីនមេទេ។',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'សម័យ Supabase មិនត្រឹមត្រូវ ឬបានផុតកំណត់ហើយ។',
  'Identitas pengguna Supabase tidak ditemukan.': 'រកមិនឃើញអត្តសញ្ញាណអ្នកប្រើ Supabase ទេ។',
  'Koneksi ke server Supabase gagal sementara.': 'ការតភ្ជាប់ទៅម៉ាស៊ីនមេ Supabase បានបរាជ័យជាបណ្តោះអាសន្ន។',
  'Nomor WhatsApp tidak valid.': 'លេខ WhatsApp មិនត្រឹមត្រូវទេ។',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'សំណើ OTP ច្រើនពេក។ សូមរង់ចាំបន្តិច។',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'លេខ WhatsApp នេះបានចុះឈ្មោះរួចហើយ។ សូមប្រើ ចូលដោយ WhatsApp។',
  'Masukkan 6 digit kode OTP.': 'សូមបញ្ចូលលេខកូដ OTP ៦ ខ្ទង់។',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'រកមិនឃើញលេខកូដ OTP ឬបានផុតកំណត់ហើយ។ សូមផ្ញើ OTP ម្តងទៀត។',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'លេខកូដ OTP បានផុតកំណត់ហើយ (មានសុពលភាព ៥ នាទី)។ សូមស្នើលេខកូដថ្មី។',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'បានដល់កំណត់នៃការសាកល្បង OTP (អតិបរមា ៥ ដង)។ សូមស្នើលេខកូដថ្មី។',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'ការសាកល្បង OTP ខុសច្រើនពេក (អតិបរមា ៥ ដង)។ សូមស្នើលេខកូដថ្មី។',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'ការផ្ទៀងផ្ទាត់ OTP WhatsApp បានផុតកំណត់ហើយ។ សូមព្យាយាមម្តងទៀត។',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'លេខកូដ OTP ត្រូវបានផ្ញើទៅ WhatsApp របស់អ្នកដោយជោគជ័យ។',
  'Gagal memproses login WhatsApp.': 'មិនអាចដំណើរការការចូលតាម WhatsApp បានទេ។',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'លេខ WhatsApp ប្រទេសចិន (+86) ត្រូវចាប់ផ្តើមដោយលេខ 1 បន្ទាប់ពី +86 (ឧទាហរណ៍ +86 13800138000)។',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'លេខ WhatsApp សាធារណរដ្ឋដូមីនិក (+1) ត្រូវចាប់ផ្តើមដោយកូដតំបន់ 809, 829 ឬ 849។',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'សូមប្រើការផ្ទៀងផ្ទាត់ OTP WhatsApp ផ្លូវការ។',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'ការបង្ហោះច្រើនពេកក្នុងពេលតែមួយ។ សូមព្យាយាមម្តងទៀតបន្តិចទៀត។',
  'Format file tidak valid.': 'ទម្រង់ឯកសារមិនត្រឹមត្រូវទេ។',
  'Tipe file harus berupa video atau gambar yang didukung.': 'ឯកសារត្រូវតែជាវីដេអូ ឬរូបភាពដែលគាំទ្រ។',
  'Ukuran file melebihi batas maksimum 50 MB.': 'ទំហំឯកសារលើសពីដែនកំណត់អតិបរមា 50 MB។',
  'Ukuran file video tidak valid atau kosong.': 'ឯកសារវីដេអូមិនត្រឹមត្រូវ ឬទទេ។',
  'Ukuran satu klip video maksimal 250 MB.': 'ទំហំអតិបរមាសម្រាប់ឈុតវីដេអូមួយគឺ 250 MB។',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'រកមិនឃើញសម័យបង្ហោះវីដេអូ ឬបានផុតកំណត់ហើយ។',
  'Tidak memiliki akses ke sesi unggahan ini.': 'អ្នកមិនមានសិទ្ធិចូលប្រើសម័យបង្ហោះនេះទេ។',
  'Offset potongan file tidak valid.': 'ទីតាំងផ្នែកឯកសារមិនត្រឹមត្រូវទេ។',
  'File unggahan sementara tidak ditemukan.': 'រកមិនឃើញឯកសារបង្ហោះបណ្តោះអាសន្នទេ។',
  'File video kosong atau tidak terbaca.': 'ឯកសារវីដេអូទទេ ឬមិនអាចអានបានទេ។',
  'File tidak valid atau gagal diproses.': 'ឯកសារមិនត្រឹមត្រូវ ឬដំណើរការបរាជ័យ។',
  'File video tidak valid atau gagal diproses.': 'ឯកសារវីដេអូមិនត្រឹមត្រូវ ឬដំណើរការបរាជ័យ។',
  'File tidak mengandung stream video yang valid.': 'ឯកសារមិនមានស្ទ្រីមវីដេអូត្រឹមត្រូវទេ។',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'ការបង្ហោះឈុតច្រើនពេក។ សូមរង់ចាំបន្តិច។',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'សំណើបញ្ចូលវីដេអូច្រើនពេក។ សូមរង់ចាំបន្តិច។',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'ជ្រើសរើសវីដេអូយ៉ាងតិច ២ និងអតិបរមា ២០ ដើម្បីបញ្ចូលគ្នា។',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'រកមិនឃើញកិច្ចការបញ្ចូលវីដេអូ ឬបានផុតកំណត់ហើយ។',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'អ្នកមិនមានសិទ្ធិចូលប្រើកិច្ចការបញ្ចូលវីដេអូនេះទេ។',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'ទម្រង់សំឡេងមិនត្រូវបានគាំទ្រទេ។ សូមប្រើ MP3, WAV, AAC, M4A ឬ OGG។',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'ទម្រង់សំឡេងមិនត្រូវបានគាំទ្រទេ។ សូមប្រើ MP3, WAV, AAC, M4A, OGG, OPUS, FLAC ឬ AMR។',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'សំណើនាំចេញវីដេអូច្រើនពេក។ សូមរង់ចាំបន្តិច។',
  'Video tidak ditemukan.': 'រកមិនឃើញវីដេអូទេ។',
  'Video ini bersifat privat.': 'វីដេអូនេះជាឯកជន។',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'ការបង្ហោះលឿនពេក។ សូមរង់ចាំបន្តិច។',
  'Video wajib dipilih atau direkam sebelum memposting.': 'ត្រូវជ្រើសរើស ឬថតវីដេអូជាមុនសិន មុនពេលបង្ហោះ។',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'មានតែម្ចាស់វីដេអូប៉ុណ្ណោះដែលអាចកែសម្រួល ឬផ្លាស់ប្តូរឯកជនភាពវីដេអូនេះបាន។',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'អ្នកអាចលុបបានតែវីដេអូរបស់អ្នកផ្ទាល់ប៉ុណ្ណោះ។',
  'Video privat tidak dapat diunduh.': 'វីដេអូឯកជនមិនអាចទាញយកបានទេ។',
  'Kreator menonaktifkan unduhan untuk video ini.': 'អ្នកបង្កើតមាតិកាបានបិទការទាញយកសម្រាប់វីដេអូនេះ។',
  'Identitas pemilik video tidak ditemukan.': 'រកមិនឃើញអត្តសញ្ញាណម្ចាស់វីដេអូទេ។',
  'Identitas pemilik video (@username) tidak valid.': 'អត្តសញ្ញាណម្ចាស់ (@username) មិនត្រឹមត្រូវទេ។',
  'Video tidak dapat diunduh.': 'មិនអាចទាញយកវីដេអូនេះបានទេ។',
  'File sumber video tidak ditemukan di server.': 'រកមិនឃើញឯកសារដើមនៃវីដេអូនៅលើម៉ាស៊ីនមេទេ។',
  'Aset ikon resmi JivLaw tidak tersedia.': 'រូបតំណាងផ្លូវការរបស់ JivLaw មិនអាចប្រើបានទេ។',
  'Nama folder koleksi wajib diisi.': 'តម្រូវឱ្យបំពេញឈ្មោះថតបណ្តុំ។',
  'Folder koleksi dengan nama tersebut sudah ada.': 'ថតបណ្តុំដែលមានឈ្មោះនេះមានរួចហើយ។',
  'Folder koleksi tidak ditemukan.': 'រកមិនឃើញថតបណ្តុំទេ។',
  'ID video wajib disertakan.': 'តម្រូវឱ្យមានលេខសម្គាល់វីដេអូ។',
  'Komentar tidak boleh kosong.': 'មតិយោបល់មិនអាចទទេបានទេ។',
  'Komentar dinonaktifkan oleh kreator.': 'មតិយោបល់ត្រូវបានបិទដោយអ្នកបង្កើតមាតិកា។',
  'Komentar tidak ditemukan.': 'រកមិនឃើញមតិយោបល់ទេ។',
  'Hanya pemilik komentar yang dapat mengedit.': 'មានតែអ្នកសរសេរមតិប៉ុណ្ណោះដែលអាចកែសម្រួលបាន។',
  'Hanya pemilik komentar yang dapat menghapus.': 'មានតែអ្នកសរសេរមតិប៉ុណ្ណោះដែលអាចលុបបាន។',
  'Profil tidak ditemukan.': 'រកមិនឃើញប្រវត្តិរូបទេ។',
  'Username minimal 3 karakter.': 'ឈ្មោះអ្នកប្រើប្រាស់ត្រូវមានយ៉ាងតិច ៣ តួអក្សរ។',
  'Username sudah dipakai.': 'ឈ្មោះអ្នកប្រើប្រាស់នេះត្រូវបានប្រើរួចហើយ។',
  'Pengguna tidak valid.': 'អ្នកប្រើប្រាស់មិនត្រឹមត្រូវទេ។',
  'Penerima tidak valid.': 'អ្នកទទួលមិនត្រឹមត្រូវទេ។',
  'Percakapan tidak ditemukan.': 'រកមិនឃើញការសន្ទនាទេ។',
  'Pesan tidak boleh kosong.': 'សារមិនអាចទទេបានទេ។',
  'Siaran tidak ditemukan.': 'រកមិនឃើញការផ្សាយ LIVE ទេ។',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'មានតែម្ចាស់ផ្ទះប៉ុណ្ណោះដែលអាចផ្លាស់ប្តូរការកំណត់ LIVE បាន។',
  'Hanya host yang dapat mengakhiri siaran.': 'មានតែម្ចាស់ផ្ទះប៉ុណ្ណោះដែលអាចបញ្ចប់ការផ្សាយបាន។',
  'Siaran tidak aktif.': 'ការផ្សាយផ្ទាល់មិនសកម្មទេ។',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'អ្នកត្រូវបានម្ចាស់ផ្ទះរារាំងពីបន្ទប់ LIVE នេះ។',
  'Host menonaktifkan komentar untuk sementara.': 'ម្ចាស់ផ្ទះបានបិទមតិយោបល់ជាបណ្តោះអាសន្ន។',
  'Anda diblokir dari ruang LIVE ini.': 'អ្នកត្រូវបានរារាំងនៅក្នុងបន្ទប់ LIVE នេះ។',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'រកមិនឃើញអំណោយនិម្មិតនៅក្នុងបញ្ជី Magic Lex ទេ។',
  'Jumlah hadiah tidak valid.': 'ចំនួនអំណោយមិនត្រឹមត្រូវទេ។',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'ម្ចាស់ផ្ទះមិនអនុញ្ញាតឱ្យមានសំណើភ្ញៀវនៅពេលនេះទេ។',
  'Hanya host yang dapat mengatur tamu.': 'មានតែម្ចាស់ផ្ទះប៉ុណ្ណោះដែលអាចគ្រប់គ្រងភ្ញៀវបាន។',
  'Hanya host yang dapat memoderasi pengguna.': 'មានតែម្ចាស់ផ្ទះប៉ុណ្ណោះដែលអាចគ្រប់គ្រងអ្នកប្រើប្រាស់បាន។',
  'Target pengguna tidak valid.': 'អ្នកប្រើប្រាស់គោលដៅមិនត្រឹមត្រូវទេ។',
  'Hanya host yang dapat mengatur mode PK.': 'មានតែម្ចាស់ផ្ទះប៉ុណ្ណោះដែលអាចគ្រប់គ្រងរបៀប PK បាន។',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'ការដកប្រាក់សាកល្បងអប្បបរមាគឺ ១០០ កាក់ ហើយមិនត្រូវលើសពីសមតុល្យរបស់អ្នកទេ។',
  'Keranjang belanja kosong.': 'រទេះទិញទំនិញទទេ។',
  'Produk tidak ditemukan.': 'រកមិនឃើញផលិតផលទេ។',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'កម្មវិធីរុករកនេះមិនគាំទ្រការចូលប្រើកាមេរ៉ា MediaDevices ទេ។',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'ការអនុញ្ញាតកាមេរ៉ា ឬមីក្រូហ្វូនត្រូវបានបដិសេធ។ សូមបើកការអនុញ្ញាតនៅក្នុងកម្មវិធីរុករករបស់អ្នក។',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'ការអនុញ្ញាតកាមេរ៉ា ឬមីក្រូហ្វូនត្រូវបានបដិសេធ។ សូមបើកការអនុញ្ញាតនៅក្នុងការកំណត់កម្មវិធីរុករក។',
  'Tidak ada perangkat kamera ditemukan.': 'រកមិនឃើញឧបករណ៍កាមេរ៉ាទេ។',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'កាមេរ៉ាកំពុងត្រូវបានប្រើដោយកម្មវិធីផ្សេងទៀត។ សូមបិទកម្មវិធីផ្សេង ហើយព្យាយាមម្តងទៀត។',
  'Gagal mengakses kamera.': 'បរាជ័យក្នុងការចូលប្រើកាមេរ៉ា។',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'ការចូលប្រើកាមេរ៉ា និងមីក្រូហ្វូនត្រូវបានកំណត់ដោយការអនុញ្ញាត Preview ឬកម្មវិធីរុករក។ សូមអនុញ្ញាតនៅក្នុងការកំណត់គេហទំព័រ ឬបើកដោយផ្ទាល់នៅក្នុងកម្មវិធីរុករកឧបករណ៍។',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'ការអនុញ្ញាតមីក្រូហ្វូនត្រូវបានបដិសេធ។ សូមបើកកាមេរ៉ា និងមីក្រូហ្វូនក្នុងការកំណត់កម្មវិធីរុករកដើម្បីចាប់ផ្តើម LIVE។',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'ការចូលប្រើកាមេរ៉ា និងមីក្រូហ្វូនតម្រូវឱ្យមានការតភ្ជាប់ HTTPS ដែលមានសុវត្ថិភាព។',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'សូមបើកការអនុញ្ញាតកាមេរ៉ា និងមីក្រូហ្វូនមុនពេលចាប់ផ្តើមការផ្សាយ LIVE។',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '១. ចុចលើរូបសោ/ការអនុញ្ញាតក្នុងរបារអាសយដ្ឋាន ហើយជ្រើសរើស អនុញ្ញាត សម្រាប់កាមេរ៉ា និងមីក្រូហ្វូន។',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '២. នៅលើ Android៖ បើក ការកំណត់ > កម្មវិធី > Browser/JivLaw > ការអនុញ្ញាត រួចបើកកាមេរ៉ា និងមីក្រូហ្វូន។',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '៣. ប្រសិនបើ Google AI Studio Preview ត្រូវបានកំណត់ដោយ iframe សូមបើក URL កម្មវិធីដោយផ្ទាល់នៅក្នុង Chrome ឬកម្មវិធីរុករក Android។',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '៣. បិទកម្មវិធីកាមេរ៉ាផ្សេងទៀតដែលកំពុងបើក រួចចុចប៊ូតុងខាងក្រោមដើម្បីបើកកាមេរ៉ា។',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '៣. ត្រូវប្រាកដថាឧបករណ៍របស់អ្នកមានកាមេរ៉ា និងមីក្រូហ្វូនដំណើរការ រួចចុចខាងក្រោមដើម្បីព្យាយាមម្តងទៀត។',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '៤. បន្ទាប់ពីបើកការអនុញ្ញាតរួច ចុចខាងក្រោមដើម្បីបើកកាមេរ៉ា និងមីក្រូហ្វូនផ្ទាល់។',
  'Video gagal dimuat': 'មិនអាចផ្ទុកវីដេអូបានទេ',
  'MediaRecorder canvas tidak didukung': 'ការថត Canvas មិនត្រូវបានគាំទ្រនៅលើឧបករណ៍នេះទេ',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'ការសាកល្បង DEMO ត្រូវបានកត់ត្រាទុក។ ប្រតិបត្តិការប្រាក់ពិតប្រាកដតម្រូវឱ្យមានប្រព័ន្ធទូទាត់ផ្លូវការ។',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'ការបញ្ជាទិញត្រូវបានរក្សាទុកដោយរង់ចាំការកំណត់ប្រព័ន្ធទូទាត់ (មិនមានការទូទាត់ក្លែងក្លាយទេ)។',
  'Memeriksa metadata seluruh video...': 'កំពុងពិនិត្យមេតាទិន្នន័យនៃវីដេអូទាំងអស់...',
  'Penggabungan gagal': 'ការបញ្ចូលគ្នាបានបរាជ័យ',
  'Gagal menggabungkan video.': 'មិនអាចបញ្ចូលវីដេអូគ្នាបានទេ។',
  'Salah satu file tidak memiliki stream video yang valid.': 'ឯកសារមួយមិនមានស្ទ្រីមវីដេអូត្រឹមត្រូវទេ។',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'ឈុតទាំងអស់ត្រូវមាន URL វីដេអូត្រឹមត្រូវមុនពេលបញ្ចូលគ្នា។',
  'Menyatukan seluruh video & audio...': 'កំពុងបញ្ចូលវីដេអូ និងសំឡេងទាំងអស់...',
  'Menerapkan transisi halus & menyatukan audio...': 'កំពុងអនុវត្តការផ្លាស់ប្តូររលូន និងលាយសំឡេង...',
  'Video gabungan siap diputar & diposting!': 'វីដេអូដែលបានបញ្ចូលគ្នារួចរាល់សម្រាប់ចាក់ និងបង្ហោះ!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'ទម្រង់សំឡេងត្រូវតែជា MP3, WAV, AAC, M4A ឬ OGG។',
  'Unggahan audio dibatalkan.': 'ការបង្ហោះសំឡេងត្រូវបានបោះបង់។',
  'Gagal membaca file audio pribadi.': 'មិនអាចអានឯកសារសំឡេងផ្ទាល់ខ្លួនបានទេ។',
  'Gagal menyimpan audio pribadi sementara.': 'មិនអាចរក្សាទុកសំឡេងផ្ទាល់ខ្លួនជាបណ្តោះអាសន្នបានទេ។',
  'File audio kosong.': 'ឯកសារសំឡេងទទេ។',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'សំណើបញ្ចូលសំឡេងច្រើនពេក។ សូមរង់ចាំបន្តិច។',
  'URL video wajib disertakan.': 'តម្រូវឱ្យមាន URL វីដេអូ។',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'ការចូលប្រើឯកសារសំឡេងផ្ទាល់ខ្លួនមិនត្រឹមត្រូវ ឬបានផុតកំណត់ហើយ។',
  'Token atau API Key wajib diisi.': 'តម្រូវឱ្យមាន Token ឬ API Key។',
  'Masukkan Token Fonnte terlebih dahulu.': 'សូមបញ្ចូល Fonnte Token ជាមុនសិន។',
  'Masukkan API Key Translator terlebih dahulu.': 'សូមបញ្ចូល API Key អ្នកបកប្រែជាមុនសិន។',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'មិនអាចភ្ជាប់ទៅម៉ាស៊ីនមេ Fonnte API បានទេ។ សូមពិនិត្យការតភ្ជាប់អ៊ីនធឺណិតរបស់អ្នក។',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'មិនអាចភ្ជាប់ទៅសេវា Translation API បានទេ។ សូមពិនិត្យការតភ្ជាប់អ៊ីនធឺណិតរបស់អ្នក។',
  'API Key Translator belum dikonfigurasi.': 'API Key អ្នកបកប្រែមិនទាន់ត្រូវបានកំណត់រចនាសម្ព័ន្ធទេ។',
  'API Key Translator belum terhubung.': 'API Key អ្នកបកប្រែមិនទាន់បានភ្ជាប់ទេ។',
  'API Key Translator belum disimpan di Pengaturan API.':
    'API Key អ្នកបកប្រែមិនទាន់ត្រូវបានរក្សាទុកក្នុងការកំណត់ API ទេ។',
  'Teks caption tidak boleh kosong.': 'អត្ថបទពិពណ៌នាមិនអាចទទេបានទេ។',
  'Teks yang akan diterjemahkan wajib diisi.': 'សូមបញ្ចូលអត្ថបទដែលត្រូវបកប្រែ។',
  'Gagal menerjemahkan.': 'ការបកប្រែបានបរាជ័យ។',
  'Terjemahan gagal melalui DeepL API.': 'ការបកប្រែតាមរយៈ DeepL API បានបរាជ័យ។',
  'Terjemahan gagal melalui Translation API.': 'ការបកប្រែតាមរយៈ Translation API បានបរាជ័យ។',
  'Gagal menghubungi layanan Translation API.': 'មិនអាចទាក់ទងសេវា Translation API បានទេ។',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'អ្នកគ្រប់គ្រងមិនទាន់បានកំណត់ Fonnte Token ក្នុងការកំណត់ API ទេ។',
  'Token Fonnte tidak boleh kosong.': 'Fonnte Token មិនអាចទទេបានទេ។',
  'Berhasil disimpan dan terverifikasi.': 'បានរក្សាទុក និងផ្ទៀងផ្ទាត់ដោយជោគជ័យ។',
  'Token berhasil dihapus.': 'បានលុប Token ដោយជោគជ័យ។',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'សារ WhatsApp ត្រូវបានផ្ញើតាម Fonnte ដោយជោគជ័យ។',
  'Permintaan tidak valid.': 'សំណើមិនត្រឹមត្រូវទេ។',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'រកមិនឃើញឯកសារវីដេអូដែលបានចែករំលែក ឬបានផុតកំណត់ហើយ។',
  'File bagikan tidak ditemukan.': 'រកមិនឃើញឯកសារដែលបានចែករំលែកទេ។',
  'File bagikan sudah dihapus.': 'ឯកសារដែលបានចែករំលែកត្រូវបានលុបរួចហើយ។',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'ការបង្ហោះវីដេអូនេះកំពុងដំណើរការ។ សូមរង់ចាំរហូតដល់បញ្ចប់។',
  'File video yang diunggah kosong atau rusak.': 'ឯកសារវីដេអូដែលបានបង្ហោះទទេ ឬខូច។',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'មិនអាចផ្ទៀងផ្ទាត់ URL វីដេអូនៅក្នុង Cloud Storage បានទេ។',
  'Format alamat video tidak didukung.': 'ទម្រង់អាសយដ្ឋានវីដេអូមិនត្រូវបានគាំទ្រទេ។',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'រកមិនឃើញឯកសារវីដេអូក្នុងឧបករណ៍សម្រាប់បង្ហោះទៅ Supabase Storage ទេ។',
  'File video kosong dan tidak dapat diunggah.': 'ឯកសារវីដេអូទទេ ហើយមិនអាចបង្ហោះបានទេ។',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'ប្រវត្តិរូបអ្នកប្រើ Supabase មិនទាន់បានភ្ជាប់ដើម្បីរក្សាទុកការបង្ហោះទេ។',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'SUPABASE_SERVICE_ROLE_KEY មិនទាន់ត្រូវបានកំណត់នៅលើម៉ាស៊ីនមេទេ។',
  'Gagal memuat Jivlo Market.': 'មិនអាចផ្ទុក Jivlo Market បានទេ។',
  'Gagal mengunggah foto barang.': 'មិនអាចបង្ហោះរូបភាពទំនិញបានទេ។',
  'Gagal mengunggah foto.': 'មិនអាចបង្ហោះរូបភាពបានទេ។',
  'Gagal mengunggah video barang.': 'មិនអាចបង្ហោះវីដេអូទំនិញបានទេ។',
  'Gagal mengunggah video.': 'មិនអាចបង្ហោះវីដេអូបានទេ។',
  'Gagal menyimpan barang.': 'មិនអាចរក្សាទុកទំនិញបានទេ។',
  'Gagal menghapus barang.': 'មិនអាចលុបទំនិញបានទេ។',
  'Gagal memuat foto': 'មិនអាចផ្ទុករូបភាពបានទេ',
  'Canvas tidak didukung': 'Canvas មិនត្រូវបានគាំទ្រនៅលើឧបករណ៍នេះទេ។',
};

const EXACT_ERROR_LO: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'ກະລຸນາເຂົ້າສູ່ລະບົບກ່ອນເພື່ອດຳເນີນການນີ້.',
  'Akses ditolak: panel ini khusus Admin.': 'ການເຂົ້າເຖິງຖືກປະຕິເສດ: ແຜງນີ້ສະເພາະຜູ້ດູແລລະບົບເທົ່ານັ້ນ.',
  'Email, username, dan password wajib diisi.': 'ຕ້ອງປ້ອນອີເມວ, ຊື່ຜູ້ໃຊ້ ແລະ ລະຫັດຜ່ານ.',
  'Password minimal 6 karakter.': 'ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ.',
  'Username minimal 3 karakter huruf/angka.': 'ຊື່ຜູ້ໃຊ້ຕ້ອງມີຢ່າງໜ້ອຍ 3 ຕົວອັກສອນ ຫຼື ຕົວເລກ.',
  'Email sudah terdaftar.': 'ອີເມວນີ້ໄດ້ລົງທະບຽນແລ້ວ.',
  'Username sudah digunakan.': 'ຊື່ຜູ້ໃຊ້ນີ້ຖືກໃຊ້ແລ້ວ.',
  'Email dan password wajib diisi.': 'ຕ້ອງປ້ອນອີເມວ ແລະ ລະຫັດຜ່ານ.',
  'Email atau password tidak sesuai.': 'ອີເມວ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ.',
  'Kode verifikasi tidak cocok.': 'ລະຫັດຢືນຢັນບໍ່ກົງກັນ.',
  'Akun dengan email tersebut tidak ditemukan.': 'ບໍ່ພົບບັນຊີທີ່ໃຊ້ອີເມວນີ້.',
  'Kode reset password telah dibuat.': 'ສ້າງລະຫັດຕັ້ງລະຫັດຜ່ານໃໝ່ແລ້ວ.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'ຕ້ອງປ້ອນອີເມວ, ລະຫັດຣີເຊັດ ແລະ ລະຫັດຜ່ານໃໝ່ (ຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ).',
  'Kode reset tidak valid.': 'ລະຫັດຣີເຊັດບໍ່ຖືກຕ້ອງ.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'ອັບເດດລະຫັດຜ່ານສຳເລັດແລ້ວ. ກະລຸນາເຂົ້າສູ່ລະບົບອີກຄັ້ງ.',
  'Sesi tidak aktif.': 'ເຊສຊັນບໍ່ໄດ້ເປີດໃຊ້ງານ. ກະລຸນາເຂົ້າສູ່ລະບົບອີກຄັ້ງ.',
  'Sesi kedaluwarsa.': 'ເຊສຊັນໝົດອາຍຸແລ້ວ. ກະລຸນາເຂົ້າສູ່ລະບົບອີກຄັ້ງ.',
  'Refresh token wajib disertakan.': 'ຕ້ອງລະບຸ Refresh token.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'ເຊສຊັນຕໍ່ອາຍຸບໍ່ຖືກຕ້ອງ ຫຼື ໝົດອາຍຸແລ້ວ. ກະລຸນາເຂົ້າສູ່ລະບົບອີກຄັ້ງ.',
  'Token sesi Supabase wajib disertakan.': 'ຕ້ອງລະບຸ Supabase session token.',
  'Konfigurasi Supabase belum aktif di server.': 'ການຕັ້ງຄ່າ Supabase ຍັງບໍ່ເປີດໃຊ້ງານຢູ່ເຊີບເວີ.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'ເຊສຊັນ Supabase ບໍ່ຖືກຕ້ອງ ຫຼື ໝົດອາຍຸແລ້ວ.',
  'Identitas pengguna Supabase tidak ditemukan.': 'ບໍ່ພົບຂໍ້ມູນຢືນຢັນຕົວຕົນຜູ້ໃຊ້ Supabase.',
  'Koneksi ke server Supabase gagal sementara.': 'ການເຊື່ອມຕໍ່ຫາເຊີບເວີ Supabase ລົ້ມເຫຼວຊົ່ວຄາວ.',
  'Nomor WhatsApp tidak valid.': 'ເບີ WhatsApp ບໍ່ຖືກຕ້ອງ.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'ມີຄຳຂໍ OTP ຫຼາຍເກີນໄປ. ກະລຸນາລໍຖ້າຈັກໜ່ອຍ.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'ເບີ WhatsApp ນີ້ລົງທະບຽນແລ້ວ. ກະລຸນາໃຊ້ ເຂົ້າສູ່ລະບົບດ້ວຍ WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'ກະລຸນາປ້ອນລະຫັດ OTP 6 ຕົວເລກ.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'ບໍ່ພົບລະຫັດ OTP ຫຼື ໝົດອາຍຸແລ້ວ. ກະລຸນາສົ່ງ OTP ອີກຄັ້ງ.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'ລະຫັດ OTP ໝົດອາຍຸແລ້ວ (ໃຊ້ໄດ້ 5 ນາທີ). ກະລຸນາຂໍລະຫັດໃໝ່.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'ຮອດຂີດຈຳກັດການລອງ OTP ແລ້ວ (ສູງສຸດ 5 ຄັ້ງ). ກະລຸນາຂໍລະຫັດ OTP ໃໝ່.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'ປ້ອນລະຫັດ OTP ຜິດຫຼາຍເກີນໄປ (ສູງສຸດ 5 ຄັ້ງ). ກະລຸນາສົ່ງລະຫັດ OTP ໃໝ່.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'ການຢືນຢັນ OTP WhatsApp ໝົດອາຍຸແລ້ວ. ກະລຸນາລອງໃໝ່.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'ສົ່ງລະຫັດ OTP ໄປຫາ WhatsApp ຂອງທ່ານສຳເລັດແລ້ວ.',
  'Gagal memproses login WhatsApp.': 'ບໍ່ສາມາດດຳເນີນການເຂົ້າສູ່ລະບົບ WhatsApp ໄດ້.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'ເບີ WhatsApp ຈີນ (+86) ຕ້ອງເລີ່ມຕົ້ນດ້ວຍເລກ 1 ຫຼັງ +86 (ຕົວຢ່າງ: +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'ເບີ WhatsApp ສາທາລະນະລັດໂດມິນິກັນ (+1) ຕ້ອງຂຶ້ນຕົ້ນດ້ວຍລະຫັດພື້ນທີ່ 809, 829 ຫຼື 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'ກະລຸນາໃຊ້ການຢືນຢັນ OTP WhatsApp ຢ່າງເປັນທາງການ.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'ມີການອັບໂຫຼດຫຼາຍເກີນໄປໃນເວລາດຽວກັນ. ກະລຸນາລອງໃໝ່ອີກຄັ້ງ.',
  'Format file tidak valid.': 'ຮູບແບບໄຟລ໌ບໍ່ຖືກຕ້ອງ.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'ປະເພດໄຟລ໌ຕ້ອງເປັນວິດີໂອ ຫຼື ຮູບພາບທີ່ຮອງຮັບ.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'ຂະໜາດໄຟລ໌ເກີນຂີດຈຳກັດສູງສຸດ 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'ຂະໜາດໄຟລ໌ວິດີໂອບໍ່ຖືກຕ້ອງ ຫຼື ວ່າງເປົ່າ.',
  'Ukuran satu klip video maksimal 250 MB.': 'ຂະໜາດສູງສຸດຕໍ່ໜຶ່ງຄລິບວິດີໂອແມ່ນ 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'ບໍ່ພົບເຊສຊັນອັບໂຫຼດວິດີໂອ ຫຼື ໝົດອາຍຸແລ້ວ.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'ທ່ານບໍ່ມີສິດເຂົ້າເຖິງເຊສຊັນອັບໂຫຼດນີ້.',
  'Offset potongan file tidak valid.': 'ຕຳແໜ່ງຊິ້ນສ່ວນໄຟລ໌ບໍ່ຖືກຕ້ອງ.',
  'File unggahan sementara tidak ditemukan.': 'ບໍ່ພົບໄຟລ໌ອັບໂຫຼດຊົ່ວຄາວ.',
  'File video kosong atau tidak terbaca.': 'ໄຟລ໌ວິດີໂອວ່າງເປົ່າ ຫຼື ບໍ່ສາມາດອ່ານໄດ້.',
  'File tidak valid atau gagal diproses.': 'ໄຟລ໌ບໍ່ຖືກຕ້ອງ ຫຼື ປະມວນຜົນລົ້ມເຫຼວ.',
  'File video tidak valid atau gagal diproses.': 'ໄຟລ໌ວິດີໂອບໍ່ຖືກຕ້ອງ ຫຼື ປະມວນຜົນລົ້ມເຫຼວ.',
  'File tidak mengandung stream video yang valid.': 'ໄຟລ໌ບໍ່ມີສະຕຣີມວິດີໂອທີ່ຖືກຕ້ອງ.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'ມີການອັບໂຫຼດຄລິບຫຼາຍເກີນໄປ. ກະລຸນາລໍຖ້າຈັກໜ່ອຍ.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'ມີຄຳຂໍລວມວິດີໂອຫຼາຍເກີນໄປ. ກະລຸນາລໍຖ້າຈັກໜ່ອຍ.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'ເລືອກຢ່າງໜ້ອຍ 2 ແລະ ສູງສຸດ 20 ວິດີໂອເພື່ອລວມເຂົ້າກັນ.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'ບໍ່ພົບໜ້າວຽກລວມວິດີໂອ ຫຼື ໝົດອາຍຸແລ້ວ.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'ທ່ານບໍ່ມີສິດເຂົ້າເຖິງໜ້າວຽກລວມວິດີໂອນີ້.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'ຮູບແບບສຽງບໍ່ຮອງຮັບ. ກະລຸນາໃຊ້ MP3, WAV, AAC, M4A ຫຼື OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'ຮູບແບບສຽງບໍ່ຮອງຮັບ. ກະລຸນາໃຊ້ MP3, WAV, AAC, M4A, OGG, OPUS, FLAC ຫຼື AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'ມີຄຳຂໍສົ່ງອອກວິດີໂອຫຼາຍເກີນໄປ. ກະລຸນາລໍຖ້າຈັກໜ່ອຍ.',
  'Video tidak ditemukan.': 'ບໍ່ພົບວິດີໂອ.',
  'Video ini bersifat privat.': 'ວິດີໂອນີ້ເປັນສ່ວນຕົວ.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'ໂພສໄວເກີນໄປ. ກະລຸນາລໍຖ້າຈັກໜ່ອຍ.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'ຕ້ອງເລືອກ ຫຼື ບັນທຶກວິດີໂອກ່ອນໂພສ.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'ມີແຕ່ເຈົ້າຂອງວິດີໂອເທົ່ານັ້ນທີ່ສາມາດແກ້ໄຂ ຫຼື ຕັ້ງຄ່າຄວາມເປັນສ່ວນຕົວຂອງວິດີໂອນີ້ໄດ້.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'ທ່ານສາມາດລຶບໄດ້ສະເພາະວິດີໂອຂອງທ່ານເອງເທົ່ານັ້ນ.',
  'Video privat tidak dapat diunduh.': 'ບໍ່ສາມາດດາວໂຫຼດວິດີໂອສ່ວນຕົວໄດ້.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'ຜູ້ສ້າງໄດ້ປິດການດາວໂຫຼດສຳລັບວິດີໂອນີ້ແລ້ວ.',
  'Identitas pemilik video tidak ditemukan.': 'ບໍ່ພົບຂໍ້ມູນເຈົ້າຂອງວິດີໂອ.',
  'Identitas pemilik video (@username) tidak valid.': 'ຂໍ້ມູນເຈົ້າຂອງ (@username) ບໍ່ຖືກຕ້ອງ.',
  'Video tidak dapat diunduh.': 'ບໍ່ສາມາດດາວໂຫຼດວິດີໂອນີ້ໄດ້.',
  'File sumber video tidak ditemukan di server.': 'ບໍ່ພົບໄຟລ໌ຕົ້ນສະບັບວິດີໂອຢູ່ເຊີບເວີ.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'ໄອຄອນຢ່າງເປັນທາງການຂອງ JivLaw ບໍ່ພ້ອມໃຊ້ງານ.',
  'Nama folder koleksi wajib diisi.': 'ຕ້ອງປ້ອນຊື່ໂຟນເດີຄໍເລັກຊັນ.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'ມີໂຟນເດີຄໍເລັກຊັນຊື່ນີ້ຢູ່ແລ້ວ.',
  'Folder koleksi tidak ditemukan.': 'ບໍ່ພົບໂຟນເດີຄໍເລັກຊັນ.',
  'ID video wajib disertakan.': 'ຕ້ອງລະບຸ ID ວິດີໂອ.',
  'Komentar tidak boleh kosong.': 'ຄຳເຫັນບໍ່ສາມາດວ່າງເປົ່າໄດ້.',
  'Komentar dinonaktifkan oleh kreator.': 'ຜູ້ສ້າງໄດ້ປິດຄຳເຫັນແລ້ວ.',
  'Komentar tidak ditemukan.': 'ບໍ່ພົບຄຳເຫັນ.',
  'Hanya pemilik komentar yang dapat mengedit.': 'ມີແຕ່ຜູ້ຂຽນຄຳເຫັນເທົ່ານັ້ນທີ່ສາມາດແກ້ໄຂໄດ້.',
  'Hanya pemilik komentar yang dapat menghapus.': 'ມີແຕ່ຜູ້ຂຽນຄຳເຫັນເທົ່ານັ້ນທີ່ສາມາດລຶບໄດ້.',
  'Profil tidak ditemukan.': 'ບໍ່ພົບໂປຣໄຟລ໌.',
  'Username minimal 3 karakter.': 'ຊື່ຜູ້ໃຊ້ຕ້ອງມີຢ່າງໜ້ອຍ 3 ຕົວອັກສອນ.',
  'Username sudah dipakai.': 'ຊື່ຜູ້ໃຊ້ນີ້ຖືກໃຊ້ແລ້ວ.',
  'Pengguna tidak valid.': 'ຜູ້ໃຊ້ບໍ່ຖືກຕ້ອງ.',
  'Penerima tidak valid.': 'ຜູ້ຮັບບໍ່ຖືກຕ້ອງ.',
  'Percakapan tidak ditemukan.': 'ບໍ່ພົບການສົນທະນາ.',
  'Pesan tidak boleh kosong.': 'ຂໍ້ຄວາມບໍ່ສາມາດວ່າງເປົ່າໄດ້.',
  'Siaran tidak ditemukan.': 'ບໍ່ພົບການຖ່າຍທອດ LIVE.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'ມີແຕ່ເຈົ້າພາບເທົ່ານັ້ນທີ່ສາມາດປ່ຽນການຕັ້ງຄ່າ LIVE ໄດ້.',
  'Hanya host yang dapat mengakhiri siaran.': 'ມີແຕ່ເຈົ້າພາບເທົ່ານັ້ນທີ່ສາມາດສິ້ນສຸດການຖ່າຍທອດໄດ້.',
  'Siaran tidak aktif.': 'ການຖ່າຍທອດສົດບໍ່ໄດ້ເປີດຢູ່.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'ທ່ານຖືກເຈົ້າພາບບລັອກອອກຈາກຫ້ອງ LIVE ນີ້.',
  'Host menonaktifkan komentar untuk sementara.': 'ເຈົ້າພາບໄດ້ປິດຄຳເຫັນຊົ່ວຄາວ.',
  'Anda diblokir dari ruang LIVE ini.': 'ທ່ານຖືກບລັອກຢູ່ໃນຫ້ອງ LIVE ນີ້.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'ບໍ່ພົບຂອງຂວັນສະເໝືອນຈິງໃນລາຍການ Magic Lex.',
  'Jumlah hadiah tidak valid.': 'ຈຳນວນຂອງຂວັນບໍ່ຖືກຕ້ອງ.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'ເຈົ້າພາບບໍ່ອະນຸຍາດຄຳຂໍເຂົ້າຮ່ວມເປັນແຂກໃນຂະນະນີ້.',
  'Hanya host yang dapat mengatur tamu.': 'ມີແຕ່ເຈົ້າພາບເທົ່ານັ້ນທີ່ສາມາດຈັດການແຂກໄດ້.',
  'Hanya host yang dapat memoderasi pengguna.': 'ມີແຕ່ເຈົ້າພາບເທົ່ານັ້ນທີ່ສາມາດຄວບຄຸມຜູ້ໃຊ້ໄດ້.',
  'Target pengguna tidak valid.': 'ຜູ້ໃຊ້ເປົ້າໝາຍບໍ່ຖືກຕ້ອງ.',
  'Hanya host yang dapat mengatur mode PK.': 'ມີແຕ່ເຈົ້າພາບເທົ່ານັ້ນທີ່ສາມາດຕັ້ງຄ່າໂໝດ PK ໄດ້.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'ການຖອນເງິນຈຳລອງຂັ້ນຕ່ຳແມ່ນ 100 ຫຼຽນ ແລະ ຕ້ອງບໍ່ເກີນຍອດເງິນຂອງທ່ານ.',
  'Keranjang belanja kosong.': 'ກະຕ່າສິນຄ້າວ່າງເປົ່າ.',
  'Produk tidak ditemukan.': 'ບໍ່ພົບສິນຄ້າ.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'ບຣາວເຊີນີ້ບໍ່ຮອງຮັບການເຂົ້າເຖິງກ້ອງ MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'ການອະນຸຍາດກ້ອງ ຫຼື ໄມໂຄຣໂຟນຖືກປະຕິເສດ. ກະລຸນາເປີດສິດຢູ່ບຣາວເຊີຂອງທ່ານ.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'ການອະນຸຍາດກ້ອງ ຫຼື ໄມໂຄຣໂຟນຖືກປະຕິເສດ. ກະລຸນາເປີດສິດໃນການຕັ້ງຄ່າບຣາວເຊີ.',
  'Tidak ada perangkat kamera ditemukan.': 'ບໍ່ພົບອຸປະກອນກ້ອງ.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'ກ້ອງກຳລັງຖືກໃຊ້ໂດຍແອັບອື່ນ. ກະລຸນາປິດແອັບອື່ນແລ້ວລອງໃໝ່.',
  'Gagal mengakses kamera.': 'ບໍ່ສາມາດເຂົ້າເຖິງກ້ອງໄດ້.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'ການເຂົ້າເຖິງກ້ອງ ແລະ ໄມໂຄຣໂຟນຖືກຈຳກັດໂດຍສິດ Preview ຫຼື ບຣາວເຊີ. ກະລຸນາອະນຸຍາດໃນການຕັ້ງຄ່າເວັບໄຊ ຫຼື ເປີດໂດຍກົງໃນບຣາວເຊີຂອງອຸປະກອນ.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'ການອະນຸຍາດໄມໂຄຣໂຟນຖືກປະຕິເສດ. ກະລຸນາເປີດກ້ອງ ແລະ ໄມໂຄຣໂຟນໃນການຕັ້ງຄ່າບຣາວເຊີເພື່ອເລີ່ມ LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'ການເຂົ້າເຖິງກ້ອງ ແລະ ໄມໂຄຣໂຟນຕ້ອງການການເຊື່ອມຕໍ່ HTTPS ທີ່ປອດໄພ.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'ກະລຸນາເປີດສິດກ້ອງ ແລະ ໄມໂຄຣໂຟນກ່ອນເລີ່ມຖ່າຍທອດ LIVE.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. ແຕະໄອຄອນກະແຈ/ສິດໃນແຖບທີ່ຢູ່ບຣາວເຊີ ແລ້ວເລືອກ ອະນຸຍາດ ສຳລັບກ້ອງ ແລະ ໄມໂຄຣໂຟນ.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. ໃນ Android: ເປີດ ການຕັ້ງຄ່າ > ແອັບ > Browser/JivLaw > ການອະນຸຍາດ ແລ້ວເປີດກ້ອງ ແລະ ໄມໂຄຣໂຟນ.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. ຖ້າ Google AI Studio Preview ຖືກຈຳກັດໂດຍ iframe, ໃຫ້ເປີດ URL ແອັບໂດຍກົງໃນ Chrome ຫຼື ບຣາວເຊີ Android.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. ປິດແອັບກ້ອງອື່ນທີ່ກຳລັງເປີດຢູ່ ແລ້ວແຕະປຸ່ມຂ້າງລຸ່ມເພື່ອເປີດກ້ອງ.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. ໃຫ້ແນ່ໃຈວ່າອຸປະກອນຂອງທ່ານມີກ້ອງ ແລະ ໄມໂຄຣໂຟນທີ່ເຮັດວຽກ ແລ້ວແຕະຂ້າງລຸ່ມເພື່ອລອງໃໝ່.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. ຫຼັງຈາກເປີດສິດແລ້ວ, ແຕະປຸ່ມຂ້າງລຸ່ມເພື່ອເປີດກ້ອງ ແລະ ໄມໂຄຣໂຟນໂດຍກົງ.',
  'Video gagal dimuat': 'ໂຫຼດວິດີໂອບໍ່ສຳເລັດ',
  'MediaRecorder canvas tidak didukung': 'ອຸປະກອນນີ້ບໍ່ຮອງຮັບການບັນທຶກ Canvas',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'ບັນທຶກການຈຳລອງ DEMO ແລ້ວ. ທຸລະກຳເງິນຈິງຕ້ອງການລະບົບຊຳລະເງິນຢ່າງເປັນທາງການ.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'ບັນທຶກຄຳສັ່ງຊື້ແລ້ວ ລໍຖ້າການຕັ້ງຄ່າລະບົບຊຳລະເງິນ (ບໍ່ມີການຊຳລະເງິນປອມ).',
  'Memeriksa metadata seluruh video...': 'ກຳລັງກວດສອບເມຕາດາຕ້າຂອງວິດີໂອທັງໝົດ...',
  'Penggabungan gagal': 'ການລວມເຂົ້າກັນລົ້ມເຫຼວ',
  'Gagal menggabungkan video.': 'ບໍ່ສາມາດລວມວິດີໂອໄດ້.',
  'Salah satu file tidak memiliki stream video yang valid.': 'ໄຟລ໌ໜຶ່ງບໍ່ມີສະຕຣີມວິດີໂອທີ່ຖືກຕ້ອງ.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'ຄລິບທັງໝົດຕ້ອງມີ URL ວິດີໂອທີ່ຖືກຕ້ອງກ່ອນນຳມາລວມກັນ.',
  'Menyatukan seluruh video & audio...': 'ກຳລັງລວມວິດີໂອ ແລະ ສຽງທັງໝົດ...',
  'Menerapkan transisi halus & menyatukan audio...': 'ກຳລັງໃຊ້ການປ່ຽນສາກແບບລຽບນຽນ ແລະ ປະສົມສຽງ...',
  'Video gabungan siap diputar & diposting!': 'ວິດີໂອທີ່ລວມແລ້ວພ້ອມຫຼິ້ນ ແລະ ໂພສແລ້ວ!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'ຮູບແບບສຽງຕ້ອງເປັນ MP3, WAV, AAC, M4A ຫຼື OGG.',
  'Unggahan audio dibatalkan.': 'ຍົກເລີກການອັບໂຫຼດສຽງແລ້ວ.',
  'Gagal membaca file audio pribadi.': 'ບໍ່ສາມາດອ່ານໄຟລ໌ສຽງສ່ວນຕົວໄດ້.',
  'Gagal menyimpan audio pribadi sementara.': 'ບໍ່ສາມາດບັນທຶກສຽງສ່ວນຕົວຊົ່ວຄາວໄດ້.',
  'File audio kosong.': 'ໄຟລ໌ສຽງວ່າງເປົ່າ.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'ມີຄຳຂໍລວມສຽງຫຼາຍເກີນໄປ. ກະລຸນາລໍຖ້າຈັກໜ່ອຍ.',
  'URL video wajib disertakan.': 'ຕ້ອງລະບຸ URL ວິດີໂອ.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'ການເຂົ້າເຖິງໄຟລ໌ສຽງສ່ວນຕົວບໍ່ຖືກຕ້ອງ ຫຼື ໝົດອາຍຸແລ້ວ.',
  'Token atau API Key wajib diisi.': 'ຕ້ອງປ້ອນ Token ຫຼື API Key.',
  'Masukkan Token Fonnte terlebih dahulu.': 'ກະລຸນາປ້ອນ Fonnte Token ກ່ອນ.',
  'Masukkan API Key Translator terlebih dahulu.': 'ກະລຸນາປ້ອນ API Key ຜູ້ແປພາສາກ່ອນ.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'ບໍ່ສາມາດເຊື່ອມຕໍ່ຫາເຊີບເວີ Fonnte API ໄດ້. ກະລຸນາກວດສອບອິນເຕີເນັດຂອງທ່ານ.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'ບໍ່ສາມາດເຊື່ອມຕໍ່ຫາບໍລິການ Translation API ໄດ້. ກະລຸນາກວດສອບອິນເຕີເນັດ.',
  'API Key Translator belum dikonfigurasi.': 'ຍັງບໍ່ໄດ້ຕັ້ງຄ່າ API Key ຜູ້ແປພາສາ.',
  'API Key Translator belum terhubung.': 'API Key ຜູ້ແປພາສາຍັງບໍ່ໄດ້ເຊື່ອມຕໍ່.',
  'API Key Translator belum disimpan di Pengaturan API.':
    'ຍັງບໍ່ໄດ້ບັນທຶກ API Key ຜູ້ແປພາສາໃນການຕັ້ງຄ່າ API.',
  'Teks caption tidak boleh kosong.': 'ຂໍ້ຄວາມຄຳອະທິບາຍບໍ່ສາມາດວ່າງເປົ່າໄດ້.',
  'Teks yang akan diterjemahkan wajib diisi.': 'ກະລຸນາປ້ອນຂໍ້ຄວາມທີ່ຕ້ອງການແປ.',
  'Gagal menerjemahkan.': 'ການແປພາສາລົ້ມເຫຼວ.',
  'Terjemahan gagal melalui DeepL API.': 'ການແປຜ່ານ DeepL API ລົ້ມເຫຼວ.',
  'Terjemahan gagal melalui Translation API.': 'ການແປຜ່ານ Translation API ລົ້ມເຫຼວ.',
  'Gagal menghubungi layanan Translation API.': 'ບໍ່ສາມາດຕິດຕໍ່ບໍລິການ Translation API ໄດ້.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'ຜູ້ດູແລລະບົບຍັງບໍ່ໄດ້ຕັ້ງຄ່າ Fonnte Token ໃນການຕັ້ງຄ່າ API.',
  'Token Fonnte tidak boleh kosong.': 'Fonnte Token ບໍ່ສາມາດວ່າງເປົ່າໄດ້.',
  'Berhasil disimpan dan terverifikasi.': 'ບັນທຶກ ແລະ ຢືນຢັນສຳເລັດແລ້ວ.',
  'Token berhasil dihapus.': 'ລຶບ Token ສຳເລັດແລ້ວ.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'ສົ່ງຂໍ້ຄວາມ WhatsApp ຜ່ານ Fonnte ສຳເລັດແລ້ວ.',
  'Permintaan tidak valid.': 'ຄຳຂໍບໍ່ຖືກຕ້ອງ.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'ບໍ່ພົບໄຟລ໌ວິດີໂອທີ່ແຊຣ໌ ຫຼື ໝົດອາຍຸແລ້ວ.',
  'File bagikan tidak ditemukan.': 'ບໍ່ພົບໄຟລ໌ທີ່ແຊຣ໌.',
  'File bagikan sudah dihapus.': 'ໄຟລ໌ທີ່ແຊຣ໌ຖືກລຶບແລ້ວ.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'ກຳລັງອັບໂຫຼດວິດີໂອນີ້ຢູ່. ກະລຸນາລໍຖ້າຈົນກວ່າຈະສຳເລັດ.',
  'File video yang diunggah kosong atau rusak.': 'ໄຟລ໌ວິດີໂອທີ່ອັບໂຫຼດວ່າງເປົ່າ ຫຼື ເສຍຫາຍ.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'ບໍ່ສາມາດຢືນຢັນ URL ວິດີໂອໃນ Cloud Storage ໄດ້.',
  'Format alamat video tidak didukung.': 'ຮູບແບບທີ່ຢູ່ວິດີໂອບໍ່ຮອງຮັບ.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'ບໍ່ພົບໄຟລ໌ວິດີໂອໃນເຄື່ອງເພື່ອອັບໂຫຼດໄປຍັງ Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'ໄຟລ໌ວິດີໂອວ່າງເປົ່າ ແລະ ບໍ່ສາມາດອັບໂຫຼດໄດ້.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'ໂປຣໄຟລ໌ຜູ້ໃຊ້ Supabase ຍັງບໍ່ໄດ້ເຊື່ອມຕໍ່ເພື່ອບັນທຶກໂພສ.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'ຍັງບໍ່ໄດ້ຕັ້ງຄ່າ SUPABASE_SERVICE_ROLE_KEY ຢູ່ເຊີບເວີ.',
  'Gagal memuat Jivlo Market.': 'ບໍ່ສາມາດໂຫຼດ Jivlo Market ໄດ້.',
  'Gagal mengunggah foto barang.': 'ບໍ່ສາມາດອັບໂຫຼດຮູບສິນຄ້າໄດ້.',
  'Gagal mengunggah foto.': 'ບໍ່ສາມາດອັບໂຫຼດຮູບໄດ້.',
  'Gagal mengunggah video barang.': 'ບໍ່ສາມາດອັບໂຫຼດວິດີໂອສິນຄ້າໄດ້.',
  'Gagal mengunggah video.': 'ບໍ່ສາມາດອັບໂຫຼດວິດີໂອໄດ້.',
  'Gagal menyimpan barang.': 'ບໍ່ສາມາດບັນທຶກສິນຄ້າໄດ້.',
  'Gagal menghapus barang.': 'ບໍ່ສາມາດລຶບສິນຄ້າໄດ້.',
  'Gagal memuat foto': 'ບໍ່ສາມາດໂຫຼດຮູບໄດ້',
  'Canvas tidak didukung': 'ອຸປະກອນນີ້ບໍ່ຮອງຮັບ Canvas.',
};

const EXACT_ERROR_NE: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'यो कार्य गर्न कृपया पहिले साइन इन गर्नुहोस्।',
  'Akses ditolak: panel ini khusus Admin.': 'पहुँच अस्वीकृत: यो प्यानल केवल एडमिनका लागि हो।',
  'Email, username, dan password wajib diisi.': 'इमेल, प्रयोगकर्ता नाम र पासवर्ड आवश्यक छन्।',
  'Password minimal 6 karakter.': 'पासवर्ड कम्तीमा ६ वर्णको हुनुपर्छ।',
  'Username minimal 3 karakter huruf/angka.': 'प्रयोगकर्ता नाम कम्तीमा ३ अक्षर वा अङ्कको हुनुपर्छ।',
  'Email sudah terdaftar.': 'यो इमेल पहिले नै दर्ता भइसकेको छ।',
  'Username sudah digunakan.': 'यो प्रयोगकर्ता नाम पहिले नै प्रयोगमा छ।',
  'Email dan password wajib diisi.': 'इमेल र पासवर्ड आवश्यक छन्।',
  'Email atau password tidak sesuai.': 'इमेल वा पासवर्ड मिलेन।',
  'Kode verifikasi tidak cocok.': 'प्रमाणीकरण कोड मिलेन।',
  'Akun dengan email tersebut tidak ditemukan.': 'त्यो इमेल भएको खाता फेला परेन।',
  'Kode reset password telah dibuat.': 'पासवर्ड रिसेट कोड सिर्जना गरियो।',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'इमेल, रिसेट कोड र नयाँ पासवर्ड (कम्तीमा ६ वर्ण) आवश्यक छन्।',
  'Kode reset tidak valid.': 'रिसेट कोड मान्य छैन।',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'पासवर्ड सफलतापूर्वक अपडेट गरियो। कृपया फेरि साइन इन गर्नुहोस्।',
  'Sesi tidak aktif.': 'सत्र सक्रिय छैन। कृपया फेरि साइन इन गर्नुहोस्।',
  'Sesi kedaluwarsa.': 'सत्रको म्याद सकियो। कृपया फेरि साइन इन गर्नुहोस्।',
  'Refresh token wajib disertakan.': 'Refresh token आवश्यक छ।',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'रिफ्रेस सत्र अवैध छ वा म्याद सकिएको छ। कृपया फेरि साइन इन गर्नुहोस्।',
  'Token sesi Supabase wajib disertakan.': 'Supabase सत्र टोकन आवश्यक छ।',
  'Konfigurasi Supabase belum aktif di server.': 'सर्भरमा Supabase कन्फिगरेसन अझै सक्रिय छैन।',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Supabase सत्र अवैध छ वा म्याद सकिएको छ।',
  'Identitas pengguna Supabase tidak ditemukan.': 'Supabase प्रयोगकर्ताको पहिचान फेला परेन।',
  'Koneksi ke server Supabase gagal sementara.': 'Supabase सर्भरसँगको जडान अस्थायी रूपमा असफल भयो।',
  'Nomor WhatsApp tidak valid.': 'अवैध WhatsApp नम्बर।',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'धेरै OTP अनुरोधहरू। कृपया एकछिन पर्खनुहोस्।',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'यो WhatsApp नम्बर पहिले नै दर्ता छ। कृपया WhatsApp बाट साइन इन प्रयोग गर्नुहोस्।',
  'Masukkan 6 digit kode OTP.': 'कृपया ६ अङ्कको OTP कोड प्रविष्ट गर्नुहोस्।',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'OTP कोड फेला परेन वा म्याद सकियो। कृपया OTP पुन: पठाउनुहोस्।',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'OTP कोडको म्याद सकिएको छ (५ मिनेट मान्य)। कृपया नयाँ कोड अनुरोध गर्नुहोस्।',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'OTP प्रयास सीमा पुग्यो (अधिकतम ५ पटक)। कृपया नयाँ OTP कोड अनुरोध गर्नुहोस्।',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'धेरै गलत OTP प्रयासहरू (अधिकतम ५ पटक)। कृपया नयाँ OTP कोड पठाउनुहोस्।',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'WhatsApp OTP प्रमाणीकरणको म्याद सकियो। कृपया फेरि प्रयास गर्नुहोस्।',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'तपाईंको WhatsApp मा OTP कोड सफलतापूर्वक पठाइयो।',
  'Gagal memproses login WhatsApp.': 'WhatsApp लगइन प्रक्रिया गर्न असफल।',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'चीनको WhatsApp नम्बर (+86) मा +86 पछि १ बाट सुरु हुनुपर्छ (उदाहरण: +86 13800138000)।',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'डोमिनिकन गणतन्त्रको WhatsApp नम्बर (+1) क्षेत्र कोड 809, 829 वा 849 बाट सुरु हुनुपर्छ।',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'कृपया आधिकारिक WhatsApp OTP प्रमाणीकरण प्रयोग गर्नुहोस्।',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'एकैचोटि धेरै अपलोड भए। एकछिन पछि पुन: प्रयास गर्नुहोस्।',
  'Format file tidak valid.': 'फाइल ढाँचा मान्य छैन।',
  'Tipe file harus berupa video atau gambar yang didukung.': 'फाइल प्रकार समर्थित भिडियो वा छवि हुनुपर्छ।',
  'Ukuran file melebihi batas maksimum 50 MB.': 'फाइल साइज अधिकतम ५० MB सीमाभन्दा बढी छ।',
  'Ukuran file video tidak valid atau kosong.': 'भिडियो फाइल साइज मान्य छैन वा खाली छ।',
  'Ukuran satu klip video maksimal 250 MB.': 'एउटा भिडियो क्लिपको अधिकतम साइज २५० MB हो।',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'भिडियो अपलोड सत्र फेला परेन वा म्याद सकियो।',
  'Tidak memiliki akses ke sesi unggahan ini.': 'तपाईंसँग यो अपलोड सत्रमा पहुँच छैन।',
  'Offset potongan file tidak valid.': 'फाइल टुक्राको अफसेट मान्य छैन।',
  'File unggahan sementara tidak ditemukan.': 'अस्थायी अपलोड फाइल फेला परेन।',
  'File video kosong atau tidak terbaca.': 'भिडियो फाइल खाली छ वा पढ्न सकिएन।',
  'File tidak valid atau gagal diproses.': 'फाइल मान्य छैन वा प्रक्रिया गर्न असफल भयो।',
  'File video tidak valid atau gagal diproses.': 'भिडियो फाइल मान्य छैन वा प्रक्रिया गर्न असफल भयो।',
  'File tidak mengandung stream video yang valid.': 'फाइलमा मान्य भिडियो स्ट्रिम छैन।',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'धेरै क्लिप अपलोड भए। कृपया एकछिन पर्खनुहोस्।',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'धेरै भिडियो मर्ज अनुरोधहरू। एकछिन पर्खनुहोस्।',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'मर्ज गर्न कम्तीमा २ र अधिकतम २० भिडियो चयन गर्नुहोस्।',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'भिडियो मर्ज कार्य फेला परेन वा म्याद सकियो।',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'तपाईंसँग यो भिडियो मर्ज कार्यमा पहुँच छैन।',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'अडियो ढाँचा समर्थित छैन। MP3, WAV, AAC, M4A वा OGG प्रयोग गर्नुहोस्।',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'अडियो ढाँचा समर्थित छैन। MP3, WAV, AAC, M4A, OGG, OPUS, FLAC वा AMR प्रयोग गर्नुहोस्।',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'धेरै भिडियो निर्यात अनुरोधहरू। एकछिन पर्खनुहोस्।',
  'Video tidak ditemukan.': 'भिडियो फेला परेन।',
  'Video ini bersifat privat.': 'यो भिडियो निजी हो।',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'धेरै छिटो पोस्ट हुँदैछ। कृपया एकछिन पर्खनुहोस्।',
  'Video wajib dipilih atau direkam sebelum memposting.': 'पोस्ट गर्नुअघि भिडियो चयन गर्न वा रेकर्ड गर्न आवश्यक छ।',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'केवल भिडियो मालिकले मात्र यो भिडियो सम्पादन गर्न वा गोपनीयता सेट गर्न सक्छन्।',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'तपाईंले केवल आफ्ना भिडियो मात्र मेटाउन सक्नुहुन्छ।',
  'Video privat tidak dapat diunduh.': 'निजी भिडियो डाउनलोड गर्न सकिँदैन।',
  'Kreator menonaktifkan unduhan untuk video ini.': 'सिर्जनाकर्ताले यो भिडियोको डाउनलोड असक्षम गर्नुभएको छ।',
  'Identitas pemilik video tidak ditemukan.': 'भिडियो मालिकको पहिचान फेला परेन।',
  'Identitas pemilik video (@username) tidak valid.': 'मालिकको पहिचान (@username) मान्य छैन।',
  'Video tidak dapat diunduh.': 'यो भिडियो डाउनलोड गर्न सकिँदैन।',
  'File sumber video tidak ditemukan di server.': 'सर्भरमा स्रोत भिडियो फाइल फेला परेन।',
  'Aset ikon resmi JivLaw tidak tersedia.': 'आधिकारिक JivLaw आइकन उपलब्ध छैन।',
  'Nama folder koleksi wajib diisi.': 'सङ्कलन फोल्डरको नाम आवश्यक छ।',
  'Folder koleksi dengan nama tersebut sudah ada.': 'त्यो नामको सङ्कलन फोल्डर पहिले नै छ।',
  'Folder koleksi tidak ditemukan.': 'सङ्कलन फोल्डर फेला परेन।',
  'ID video wajib disertakan.': 'भिडियो ID आवश्यक छ।',
  'Komentar tidak boleh kosong.': 'टिप्पणी खाली हुन सक्दैन।',
  'Komentar dinonaktifkan oleh kreator.': 'सिर्जनाकर्ताले टिप्पणीहरू बन्द गर्नुभएको छ।',
  'Komentar tidak ditemukan.': 'टिप्पणी फेला परेन।',
  'Hanya pemilik komentar yang dapat mengedit.': 'केवल टिप्पणी लेखकले मात्र सम्पादन गर्न सक्छन्।',
  'Hanya pemilik komentar yang dapat menghapus.': 'केवल टिप्पणी लेखकले मात्र मेटाउन सक्छन्।',
  'Profil tidak ditemukan.': 'प्रोफाइल फेला परेन।',
  'Username minimal 3 karakter.': 'प्रयोगकर्ता नाम कम्तीमा ३ वर्णको हुनुपर्छ।',
  'Username sudah dipakai.': 'यो प्रयोगकर्ता नाम पहिले नै प्रयोगमा छ।',
  'Pengguna tidak valid.': 'अवैध प्रयोगकर्ता।',
  'Penerima tidak valid.': 'अवैध प्रापक।',
  'Percakapan tidak ditemukan.': 'संवाद फेला परेन।',
  'Pesan tidak boleh kosong.': 'सन्देश खाली हुन सक्दैन।',
  'Siaran tidak ditemukan.': 'LIVE प्रसारण फेला परेन।',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'केवल होस्टले मात्र LIVE सेटिङहरू परिवर्तन गर्न सक्छन्।',
  'Hanya host yang dapat mengakhiri siaran.': 'केवल होस्टले मात्र प्रसारण समाप्त गर्न सक्छन्।',
  'Siaran tidak aktif.': 'प्रत्यक्ष प्रसारण सक्रिय छैन।',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'होस्टले तपाईंलाई यो LIVE कोठाबाट ब्लक गर्नुभएको छ।',
  'Host menonaktifkan komentar untuk sementara.': 'होस्टले अस्थायी रूपमा टिप्पणीहरू बन्द गर्नुभएको छ।',
  'Anda diblokir dari ruang LIVE ini.': 'तपाईंलाई यो LIVE कोठामा ब्लक गरिएको छ।',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Magic Lex सूचीमा भर्चुअल उपहार फेला परेन।',
  'Jumlah hadiah tidak valid.': 'उपहार सङ्ख्या मान्य छैन।',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'होस्टले हाल अतिथि अनुरोधहरू अनुमति दिनुभएको छैन।',
  'Hanya host yang dapat mengatur tamu.': 'केवल होस्टले मात्र अतिथि व्यवस्थापन गर्न सक्छन्।',
  'Hanya host yang dapat memoderasi pengguna.': 'केवल होस्टले मात्र प्रयोगकर्ता नियन्त्रण गर्न सक्छन्।',
  'Target pengguna tidak valid.': 'लक्षित प्रयोगकर्ता मान्य छैन।',
  'Hanya host yang dapat mengatur mode PK.': 'केवल होस्टले मात्र PK मोड व्यवस्थापन गर्न सक्छन्।',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'न्यूनतम सिमुलेसन निकासी १०० सिक्का हो र तपाईंको मौज्दातभन्दा बढी हुनुहुँदैन।',
  'Keranjang belanja kosong.': 'किनमेल झोला खाली छ।',
  'Produk tidak ditemukan.': 'उत्पादन फेला परेन।',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'यो ब्राउजरले MediaDevices क्यामेरा पहुँच समर्थन गर्दैन।',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'क्यामेरा वा माइक्रोफोन अनुमति अस्वीकार गरियो। कृपया आफ्नो ब्राउजरमा क्यामेरा अनुमति अन गर्नुहोस्।',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'क्यामेरा वा माइक्रोफोन अनुमति अस्वीकार गरियो। कृपया ब्राउजर सेटिङमा अनुमति अन गर्नुहोस्।',
  'Tidak ada perangkat kamera ditemukan.': 'कुनै क्यामेरा यन्त्र फेला परेन।',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'क्यामेरा अर्को एपले प्रयोग गरिरहेको छ। अन्य एप बन्द गरी फेरि प्रयास गर्नुहोस्।',
  'Gagal mengakses kamera.': 'क्यामेरामा पहुँच गर्न असफल भयो।',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'क्यामेरा र माइक्रोफोन पहुँच Preview वा ब्राउजर अनुमतिद्वारा सीमित छ। साइट सेटिङमा अनुमति दिनुहोस् वा सिधै यन्त्रको ब्राउजरमा खोल्नुहोस्।',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'माइक्रोफोन अनुमति अस्वीकार गरियो। LIVE सुरु गर्न ब्राउजर सेटिङमा क्यामेरा र माइक्रोफोन अनुमति अन गर्नुहोस्।',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'क्यामेरा र माइक्रोफोन पहुँचका लागि सुरक्षित HTTPS जडान आवश्यक छ।',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'LIVE प्रसारण सुरु गर्नुअघि क्यामेरा र माइक्रोफोन अनुमति अन गर्नुहोस्।',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '१. ब्राउजर ठेगाना पट्टीमा ताल्चा/अनुमति आइकन ट्याप गरी क्यामेरा र माइक्रोफोनका लागि अनुमति दिनुहोस् छान्नुहोस्।',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '२. Android मा: सेटिङ > एप्स > Browser/JivLaw > अनुमति खोल्नुहोस् र क्यामेरा तथा माइक्रोफोन अन गर्नुहोस्।',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '३. यदि Google AI Studio Preview iframe द्वारा सीमित छ भने, Chrome वा Android ब्राउजरमा सिधै एप URL खोल्नुहोस्।',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '३. खुलिरहेका अन्य क्यामेरा एपहरू बन्द गरी क्यामेरा अन गर्न तलको बटन ट्याप गर्नुहोस्।',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '३. तपाईंको यन्त्रमा कार्यशील क्यामेरा र माइक्रोफोन छ भनी सुनिश्चित गरी पुन: प्रयास गर्न तल ट्याप गर्नुहोस्।',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '४. अनुमति सक्रिय भएपछि, क्यामेरा र माइक्रोफोन प्रत्यक्ष अन गर्न तल ट्याप गर्नुहोस्।',
  'Video gagal dimuat': 'भिडियो लोड गर्न असफल',
  'MediaRecorder canvas tidak didukung': 'यो यन्त्रमा Canvas रेकर्डिङ समर्थित छैन',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'DEMO सिमुलेसन रेकर्ड गरियो। वास्तविक रकम कारोबारका लागि आधिकारिक पेमेन्ट गेटवे एकीकरण आवश्यक पर्छ।',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'अर्डर पेमेन्ट गेटवे कन्फिगरेसन प्रतीक्षारत अवस्थामा सुरक्षित गरियो (कुनै नक्कली भुक्तानी छैन)।',
  'Memeriksa metadata seluruh video...': 'सबै भिडियोको मेटाडेटा जाँच गरिँदैछ...',
  'Penggabungan gagal': 'मर्ज असफल भयो',
  'Gagal menggabungkan video.': 'भिडियोहरू मर्ज गर्न असफल भयो।',
  'Salah satu file tidak memiliki stream video yang valid.': 'एउटा फाइलमा मान्य भिडियो स्ट्रिम छैन।',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'मर्ज गर्नुअघि सबै क्लिपहरूमा मान्य भिडियो URL हुनैपर्छ।',
  'Menyatukan seluruh video & audio...': 'सबै भिडियो र अडियो मर्ज गरिँदैछ...',
  'Menerapkan transisi halus & menyatukan audio...': 'सहज ट्रान्जिसन र अडियो मिश्रण लागू गरिँदैछ...',
  'Video gabungan siap diputar & diposting!': 'मर्ज गरिएको भिडियो प्ले र पोस्ट गर्न तयार छ!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'अडियो ढाँचा MP3, WAV, AAC, M4A वा OGG हुनुपर्छ।',
  'Unggahan audio dibatalkan.': 'अडियो अपलोड रद्द गरियो।',
  'Gagal membaca file audio pribadi.': 'निजी अडियो फाइल पढ्न असफल भयो।',
  'Gagal menyimpan audio pribadi sementara.': 'निजी अडियो अस्थायी रूपमा सुरक्षित गर्न असफल भयो।',
  'File audio kosong.': 'अडियो फाइल खाली छ।',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'धेरै अडियो मर्ज अनुरोधहरू। एकछिन पर्खनुहोस्।',
  'URL video wajib disertakan.': 'भिडियो URL आवश्यक छ।',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'निजी अडियो फाइलमा पहुँच मान्य छैन वा म्याद सकियो।',
  'Token atau API Key wajib diisi.': 'टोकन वा API कुञ्जी आवश्यक छ।',
  'Masukkan Token Fonnte terlebih dahulu.': 'कृपया पहिले Fonnte टोकन प्रविष्ट गर्नुहोस्।',
  'Masukkan API Key Translator terlebih dahulu.': 'कृपया पहिले अनुवादक API कुञ्जी प्रविष्ट गर्नुहोस्।',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Fonnte API सर्भरमा जडान गर्न असफल। कृपया आफ्नो इन्टरनेट जडान जाँच गर्नुहोस्।',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Translation API सेवामा जडान गर्न असफल। कृपया आफ्नो इन्टरनेट जाँच गर्नुहोस्।',
  'API Key Translator belum dikonfigurasi.': 'अनुवादक API कुञ्जी कन्फिगर गरिएको छैन।',
  'API Key Translator belum terhubung.': 'अनुवादक API कुञ्जी जडान गरिएको छैन।',
  'API Key Translator belum disimpan di Pengaturan API.':
    'API सेटिङमा अनुवादक API कुञ्जी सुरक्षित गरिएको छैन।',
  'Teks caption tidak boleh kosong.': 'क्याप्सन पाठ खाली हुन सक्दैन।',
  'Teks yang akan diterjemahkan wajib diisi.': 'कृपया अनुवाद गर्ने पाठ प्रविष्ट गर्नुहोस्।',
  'Gagal menerjemahkan.': 'अनुवाद असफल भयो।',
  'Terjemahan gagal melalui DeepL API.': 'DeepL API मार्फत अनुवाद असफल भयो।',
  'Terjemahan gagal melalui Translation API.': 'Translation API मार्फत अनुवाद असफल भयो।',
  'Gagal menghubungi layanan Translation API.': 'Translation API सेवामा सम्पर्क गर्न असफल।',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'प्रशासकले API सेटिङमा Fonnte टोकन कन्फिगर गर्नुभएको छैन।',
  'Token Fonnte tidak boleh kosong.': 'Fonnte टोकन खाली हुन सक्दैन।',
  'Berhasil disimpan dan terverifikasi.': 'सफलतापूर्वक सुरक्षित र प्रमाणित गरियो।',
  'Token berhasil dihapus.': 'टोकन सफलतापूर्वक मेटाइयो।',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Fonnte मार्फत WhatsApp सन्देश सफलतापूर्वक पठाइयो।',
  'Permintaan tidak valid.': 'अमान्य अनुरोध।',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'सेयर गरिएको भिडियो फाइल फेला परेन वा म्याद सकियो।',
  'File bagikan tidak ditemukan.': 'सेयर फाइल फेला परेन।',
  'File bagikan sudah dihapus.': 'सेयर फाइल पहिले नै मेटाइएको छ।',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'यो भिडियो अपलोड भइरहेको छ। कृपया पूरा नहुन्जेल पर्खनुहोस्।',
  'File video yang diunggah kosong atau rusak.': 'अपलोड गरिएको भिडियो फाइल खाली वा क्षतिग्रस्त छ।',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'क्लाउड भण्डारणमा भिडियो URL प्रमाणित गर्न असफल भयो।',
  'Format alamat video tidak didukung.': 'भिडियो ठेगाना ढाँचा समर्थित छैन।',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Supabase Storage मा अपलोड गर्न स्थानीय भिडियो फाइल फेला परेन।',
  'File video kosong dan tidak dapat diunggah.': 'भिडियो फाइल खाली छ र अपलोड गर्न सकिँदैन।',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'पोस्ट सुरक्षित गर्न Supabase प्रयोगकर्ता प्रोफाइल जडान गरिएको छैन।',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'सर्भरमा SUPABASE_SERVICE_ROLE_KEY कन्फिगर गरिएको छैन।',
  'Gagal memuat Jivlo Market.': 'Jivlo Market लोड गर्न असफल।',
  'Gagal mengunggah foto barang.': 'वस्तुको फोटो अपलोड गर्न असफल।',
  'Gagal mengunggah foto.': 'फोटो अपलोड गर्न असफल।',
  'Gagal mengunggah video barang.': 'वस्तुको भिडियो अपलोड गर्न असफल।',
  'Gagal mengunggah video.': 'भिडियो अपलोड गर्न असफल।',
  'Gagal menyimpan barang.': 'वस्तु सुरक्षित गर्न असफल।',
  'Gagal menghapus barang.': 'वस्तु मेटाउन असफल।',
  'Gagal memuat foto': 'फोटो लोड गर्न असफल',
  'Canvas tidak didukung': 'यो यन्त्रमा Canvas समर्थित छैन।',
};

const EXACT_ERROR_SW: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Tafadhali ingia kwanza ili kufanya kitendo hiki.',
  'Akses ditolak: panel ini khusus Admin.': 'Ufikiaji umekataliwa: jopo hili ni la Msimamizi pekee.',
  'Email, username, dan password wajib diisi.': 'Barua pepe, jina la mtumiaji, na nenosiri vinahitajika.',
  'Password minimal 6 karakter.': 'Nenosiri lazima liwe na angalau herufi 6.',
  'Username minimal 3 karakter huruf/angka.': 'Jina la mtumiaji lazima liwe na angalau herufi au namba 3.',
  'Email sudah terdaftar.': 'Barua pepe hii tayari imesajiliwa.',
  'Username sudah digunakan.': 'Jina hili la mtumiaji tayari linatumika.',
  'Email dan password wajib diisi.': 'Barua pepe na nenosiri vinahitajika.',
  'Email atau password tidak sesuai.': 'Barua pepe au nenosiri si sahihi.',
  'Kode verifikasi tidak cocok.': 'Msimbo wa uthibitishaji haulingani.',
  'Akun dengan email tersebut tidak ditemukan.': 'Hakuna akaunti iliyopatikana yenye barua pepe hiyo.',
  'Kode reset password telah dibuat.': 'Msimbo wa kuweka upya nenosiri umetengenezwa.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'Barua pepe, msimbo wa kuweka upya, na nenosiri jipya (angalau herufi 6) vinahitajika.',
  'Kode reset tidak valid.': 'Msimbo wa kuweka upya si sahihi.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Nenosiri limesasishwa kikamilifu. Tafadhali ingia tena.',
  'Sesi tidak aktif.': 'Kipindi hakitumiki. Tafadhali ingia tena.',
  'Sesi kedaluwarsa.': 'Kipindi chako kimeisha. Tafadhali ingia tena.',
  'Refresh token wajib disertakan.': 'Tokeni ya kusasisha inahitajika.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Kipindi cha kusasisha si sahihi au kimeisha. Tafadhali ingia tena.',
  'Token sesi Supabase wajib disertakan.': 'Tokeni ya kipindi cha Supabase inahitajika.',
  'Konfigurasi Supabase belum aktif di server.': 'Usanidi wa Supabase haujawashwa kwenye seva.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Kipindi cha Supabase si sahihi au kimeisha.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Utambulisho wa mtumiaji wa Supabase haupatikani.',
  'Koneksi ke server Supabase gagal sementara.': 'Muunganisho kwenye seva ya Supabase umeshindwa kwa muda.',
  'Nomor WhatsApp tidak valid.': 'Namba ya WhatsApp si sahihi.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Maombi mengi mno ya OTP. Tafadhali subiri kidogo.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Namba hii ya WhatsApp tayari imesajiliwa. Tafadhali tumia Ingia na WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Weka msimbo wa OTP wa tarakimu 6.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'Msimbo wa OTP haupatikani au muda wake umeisha. Tafadhali tuma tena OTP.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'Muda wa msimbo wa OTP umeisha (unatumika kwa dakika 5). Tafadhali omba msimbo mpya.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Kikomo cha majaribio ya OTP kimefikiwa (mara 5). Tafadhali omba msimbo mpya wa OTP.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Majaribio mengi yasiyo sahihi ya OTP (mara 5). Tafadhali omba msimbo mpya wa OTP.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'Uthibitishaji wa OTP ya WhatsApp umeisha muda. Tafadhali jaribu tena.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'Msimbo wa OTP umetumwa kwenye WhatsApp yako.',
  'Gagal memproses login WhatsApp.': 'Imeshindwa kuchakata kuingia kwa WhatsApp.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Namba za WhatsApp za China (+86) lazima zianze na 1 baada ya +86 (mfano: +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'Namba za WhatsApp za Jamhuri ya Dominika (+1) lazima zianze na 809, 829, au 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Tumia uthibitishaji rasmi wa OTP ya WhatsApp.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Vipakizi vingi mno. Jaribu tena baada ya muda mfupi.',
  'Format file tidak valid.': 'Muundo wa faili si sahihi.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Faili lazima liwe video au picha katika muundo unaotumika.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'Ukubwa wa faili unazidi kikomo cha juu cha MB 50.',
  'Ukuran file video tidak valid atau kosong.': 'Faili la video si sahihi au ni tupu.',
  'Ukuran satu klip video maksimal 250 MB.': 'Ukubwa wa juu kwa kipande kimoja cha video ni MB 250.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Kipindi cha kupakia video hakipatikani au kimeisha.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Huna ruhusa ya kufikia kipindi hiki cha kupakia.',
  'Offset potongan file tidak valid.': 'Nafasi ya kipande cha faili si sahihi.',
  'File unggahan sementara tidak ditemukan.': 'Faili la muda la kupakia halipatikani.',
  'File video kosong atau tidak terbaca.': 'Faili la video ni tupu au halisomeki.',
  'File tidak valid atau gagal diproses.': 'Faili si sahihi au limeshindwa kuchakatwa.',
  'File video tidak valid atau gagal diproses.': 'Faili la video si sahihi au limeshindwa kuchakatwa.',
  'File tidak mengandung stream video yang valid.': 'Faili halina mtiririko sahihi wa video.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Vipakizi vingi vya vipande. Tafadhali subiri kidogo.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Maombi mengi ya kuunganisha video. Subiri kidogo.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Chagua kati ya video 2 na 20 za kuunganisha.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Kazi ya kuunganisha video haipatikani au imeisha.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Huna ruhusa ya kufikia kazi hii ya kuunganisha video.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Muundo wa sauti hautumiki. Tumia MP3, WAV, AAC, M4A, au OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Muundo wa sauti hautumiki. Tumia MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, au AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Maombi mengi ya kuhamisha video. Subiri kidogo.',
  'Video tidak ditemukan.': 'Video haipatikani.',
  'Video ini bersifat privat.': 'Video hii ni ya faragha.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Unachapisha haraka mno. Tafadhali subiri kidogo.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Chagua au rekodi video kabla ya kuchapisha.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Mmiliki wa video pekee ndiye anayeweza kuhariri au kubadilisha faragha ya video hii.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Unaweza kufuta video zako mwenyewe pekee.',
  'Video privat tidak dapat diunduh.': 'Video za faragha haziwezi kupakuliwa.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'Mbunifu amezuia upakuaji kwa video hii.',
  'Identitas pemilik video tidak ditemukan.': 'Utambulisho wa mmiliki wa video haupatikani.',
  'Identitas pemilik video (@username) tidak valid.': 'Utambulisho wa mmiliki wa video (@username) si sahihi.',
  'Video tidak dapat diunduh.': 'Video hii haiwezi kupakuliwa.',
  'File sumber video tidak ditemukan di server.': 'Faili asili la video halipatikani kwenye seva.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'Aikoni rasmi ya JivLaw haipatikani.',
  'Nama folder koleksi wajib diisi.': 'Jina la folda ya mkusanyiko linahitajika.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Folda ya mkusanyiko yenye jina hilo tayari ipo.',
  'Folder koleksi tidak ditemukan.': 'Folda ya mkusanyiko haipatikani.',
  'ID video wajib disertakan.': 'Kitambulisho cha video kinahitajika.',
  'Komentar tidak boleh kosong.': 'Maoni hayawezi kuwa matupu.',
  'Komentar dinonaktifkan oleh kreator.': 'Maoni yamezimwa na mbunifu.',
  'Komentar tidak ditemukan.': 'Maoni hayapatikani.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Mwandishi wa maoni pekee ndiye anayeweza kuyahariri.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Mwandishi wa maoni pekee ndiye anayeweza kuyafuta.',
  'Profil tidak ditemukan.': 'Wasifu haupatikani.',
  'Username minimal 3 karakter.': 'Jina la mtumiaji lazima liwe na angalau herufi 3.',
  'Username sudah dipakai.': 'Jina hili la mtumiaji tayari linatumika.',
  'Pengguna tidak valid.': 'Mtumiaji si sahihi.',
  'Penerima tidak valid.': 'Mpokeaji si sahihi.',
  'Percakapan tidak ditemukan.': 'Mazungumzo hayapatikani.',
  'Pesan tidak boleh kosong.': 'Ujumbe hauwezi kuwa mtupu.',
  'Siaran tidak ditemukan.': 'Matangazo ya LIVE hayapatikani.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Mwenyeji pekee ndiye anayeweza kubadilisha mipangilio ya LIVE.',
  'Hanya host yang dapat mengakhiri siaran.': 'Mwenyeji pekee ndiye anayeweza kumaliza matangazo.',
  'Siaran tidak aktif.': 'Matangazo hayako hewani tena.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Umezuiwa kuingia kwenye chumba hiki cha LIVE na mwenyeji.',
  'Host menonaktifkan komentar untuk sementara.': 'Mwenyeji amezima maoni kwa muda.',
  'Anda diblokir dari ruang LIVE ini.': 'Umezuiwa kwenye chumba hiki cha LIVE.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Zawadi pepe haipatikani katika orodha ya Magic Lex.',
  'Jumlah hadiah tidak valid.': 'Idadi ya zawadi si sahihi.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'Mwenyeji hakubali maombi ya wageni kwa sasa.',
  'Hanya host yang dapat mengatur tamu.': 'Mwenyeji pekee ndiye anayeweza kusimamia wageni.',
  'Hanya host yang dapat memoderasi pengguna.': 'Mwenyeji pekee ndiye anayeweza kudhibiti watumiaji.',
  'Target pengguna tidak valid.': 'Mtumiaji aliyechaguliwa si sahihi.',
  'Hanya host yang dapat mengatur mode PK.': 'Mwenyeji pekee ndiye anayeweza kusimamia hali ya PK.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Kiwango cha chini cha kutoa kwenye majaribio ni sarafu 100 na hakiwezi kuzidi salio.',
  'Keranjang belanja kosong.': 'Kikapu cha ununuzi ni tupu.',
  'Produk tidak ditemukan.': 'Bidhaa haipatikani.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Kivinjari hiki hakitumii ufikiaji wa kamera ya MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Ruhusa ya kamera au maikrofoni imekataliwa. Washa ruhusa katika kivinjari chako.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Ruhusa ya kamera au maikrofoni imekataliwa. Washa ruhusa kwenye mipangilio ya kivinjari.',
  'Tidak ada perangkat kamera ditemukan.': 'Hakuna kamera iliyogunduliwa.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'Kamera inatumika na programu nyingine. Funga programu nyingine kisha jaribu tena.',
  'Gagal mengakses kamera.': 'Imeshindwa kufikia kamera.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Ufikiaji wa kamera na maikrofoni umezuiwa na ruhusa za Preview au kivinjari. Ruhusu Kamera na Maikrofoni katika mipangilio ya tovuti, au fungua programu moja kwa moja kwenye kivinjari cha kifaa chako.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Ruhusa ya maikrofoni imekataliwa. Washa ruhusa za kamera na maikrofoni katika mipangilio ya kivinjari ili kuanza LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'Ufikiaji wa kamera na maikrofoni unahitaji muunganisho salama wa HTTPS.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Tafadhali washa ruhusa za kamera na maikrofoni kabla ya kuanza matangazo ya LIVE.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Gusa aikoni ya kufuli au ruhusa kwenye upau wa anwani wa kivinjari kisha chagua Ruhusu kwa Kamera na Maikrofoni.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Kwenye Android: fungua Mipangilio > Programu > Kivinjari/JivLaw > Ruhusa, kisha washa Kamera na Maikrofoni.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Ikiwa fremu ya Google AI Studio Preview inazuia ruhusa, fungua kiungo cha programu moja kwa moja kwenye Chrome au kivinjari cha Android.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Funga programu nyingine zinazotumia kamera kwa sasa, kisha gusa kitufe kilicho hapa chini.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Hakikisha kifaa chako kina kamera na maikrofoni inayofanya kazi, kisha gusa hapa chini ili kujaribu tena.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Baada ya kuwasha ruhusa, gusa kitufe kilicho hapa chini ili kuwasha kamera na maikrofoni mubashara.',
  'Video gagal dimuat': 'Imeshindwa kupakia video',
  'MediaRecorder canvas tidak didukung': 'Kurekodi kwenye canvas hakutumiki kwenye kifaa hiki',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'Majaribio ya DEMO yamerekodiwa. Miamala ya pesa halisi inahitaji lango rasmi la malipo.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Agizo limehifadhiwa likisubiri usanidi wa lango la malipo (hakuna malipo bandia yaliyochakatwa).',
  'Memeriksa metadata seluruh video...': 'Inakagua taarifa za video zote...',
  'Penggabungan gagal': 'Uunganishaji umeshindikana',
  'Gagal menggabungkan video.': 'Imeshindwa kuunganisha video.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Mojawapo ya faili halina mtiririko sahihi wa video.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Vipande vyote lazima viwe na kiungo sahihi cha video kabla ya kuunganishwa.',
  'Menyatukan seluruh video & audio...': 'Inaunganisha video zote na sauti...',
  'Menerapkan transisi halus & menyatukan audio...': 'Inaweka mipito laini na kuchanganya sauti...',
  'Video gabungan siap diputar & diposting!': 'Video iliyounganishwa iko tayari kuchezwa na kuchapishwa!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Muundo wa sauti lazima uwe MP3, WAV, AAC, M4A, au OGG.',
  'Unggahan audio dibatalkan.': 'Upakiaji wa sauti umeghairiwa.',
  'Gagal membaca file audio pribadi.': 'Imeshindwa kusoma faili la sauti binafsi.',
  'Gagal menyimpan audio pribadi sementara.': 'Imeshindwa kuhifadhi kwa muda sauti binafsi.',
  'File audio kosong.': 'Faili la sauti ni tupu.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Maombi mengi ya kuunganisha sauti. Subiri kidogo.',
  'URL video wajib disertakan.': 'Kiungo cha video kinahitajika.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'Ufikiaji wa faili la sauti binafsi si sahihi au muda wake umeisha.',
  'Token atau API Key wajib diisi.': 'Tokeni au ufunguo wa API unahitajika.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Weka kwanza tokeni ya Fonnte.',
  'Masukkan API Key Translator terlebih dahulu.': 'Weka kwanza ufunguo wa API ya kitafsiri.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Imeshindwa kuwasiliana na seva ya Fonnte API. Kagua muunganisho wa intaneti.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Imeshindwa kuwasiliana na huduma ya Translation API. Kagua muunganisho wa intaneti.',
  'API Key Translator belum dikonfigurasi.': 'Ufunguo wa API ya kitafsiri bado haujasanidiwa.',
  'API Key Translator belum terhubung.': 'Ufunguo wa API ya kitafsiri bado haujaunganishwa.',
  'API Key Translator belum disimpan di Pengaturan API.':
    'Ufunguo wa API ya kitafsiri bado haujahifadhiwa kwenye Mipangilio ya API.',
  'Teks caption tidak boleh kosong.': 'Maandishi ya maelezo hayawezi kuwa matupu.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Weka maandishi ya kutafsiri.',
  'Gagal menerjemahkan.': 'Imeshindwa kutafsiri.',
  'Terjemahan gagal melalui DeepL API.': 'Tafsiri imeshindikana kupitia DeepL API.',
  'Terjemahan gagal melalui Translation API.': 'Tafsiri imeshindikana kupitia Translation API.',
  'Gagal menghubungi layanan Translation API.': 'Imeshindwa kufikia huduma ya Translation API.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Tokeni ya Fonnte bado haijasanidiwa na msimamizi katika Mipangilio ya API.',
  'Token Fonnte tidak boleh kosong.': 'Tokeni ya Fonnte haiwezi kuwa tupu.',
  'Berhasil disimpan dan terverifikasi.': 'Imehifadhiwa na kuthibitishwa kikamilifu.',
  'Token berhasil dihapus.': 'Tokeni imefutwa kikamilifu.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Ujumbe wa WhatsApp umetumwa kikamilifu kupitia Fonnte.',
  'Permintaan tidak valid.': 'Ombi si sahihi.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Faili la video lililoshirikiwa halipatikani au muda wake umeisha.',
  'File bagikan tidak ditemukan.': 'Faili lililoshirikiwa halipatikani.',
  'File bagikan sudah dihapus.': 'Faili lililoshirikiwa tayari limefutwa.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'Upakiaji wa video hii unaendelea. Tafadhali subiri ukamilike.',
  'File video yang diunggah kosong atau rusak.': 'Faili la video lililopakiwa ni tupu au limeharibika.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Imeshindwa kuthibitisha kiungo cha video kwenye hifadhi ya wingu.',
  'Format alamat video tidak didukung.': 'Muundo wa anwani ya video hautumiki.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Faili la video la kifaa halipatikani kwa kupakiwa kwenye Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'Faili la video ni tupu na haliwezi kupakiwa.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Wasifu wa mtumiaji wa Supabase bado haujaunganishwa kuhifadhi chapisho.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'Ufunguo wa SUPABASE_SERVICE_ROLE_KEY haujasanidiwa kwenye seva.',
  'Gagal memuat Jivlo Market.': 'Imeshindwa kupakia Jivlo Market.',
  'Gagal mengunggah foto barang.': 'Imeshindwa kupakia picha ya bidhaa.',
  'Gagal mengunggah foto.': 'Imeshindwa kupakia picha.',
  'Gagal mengunggah video barang.': 'Imeshindwa kupakia video ya bidhaa.',
  'Gagal mengunggah video.': 'Imeshindwa kupakia video.',
  'Gagal menyimpan barang.': 'Imeshindwa kuhifadhi bidhaa.',
  'Gagal menghapus barang.': 'Imeshindwa kufuta bidhaa.',
  'Gagal memuat foto': 'Imeshindwa kupakia picha.',
  'Canvas tidak didukung': 'Canvas haitumiki kwenye kifaa hiki.',
};

const EXACT_ERROR_PT: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Inicie sessão primeiro para realizar esta ação.',
  'Akses ditolak: panel ini khusus Admin.': 'Acesso recusado: este painel é exclusivo para administradores.',
  'Email, username, dan password wajib diisi.': 'O e-mail, o nome de utilizador e a palavra-passe são obrigatórios.',
  'Password minimal 6 karakter.': 'A palavra-passe deve ter pelo menos 6 caracteres.',
  'Username minimal 3 karakter huruf/angka.': 'O nome de utilizador deve ter pelo menos 3 caracteres alfanuméricos.',
  'Email sudah terdaftar.': 'Este e-mail já está registado.',
  'Username sudah digunakan.': 'Este nome de utilizador já está a ser utilizado.',
  'Email dan password wajib diisi.': 'O e-mail e a palavra-passe são obrigatórios.',
  'Email atau password tidak sesuai.': 'E-mail ou palavra-passe incorretos.',
  'Kode verifikasi tidak cocok.': 'O código de verificação não coincide.',
  'Akun dengan email tersebut tidak ditemukan.': 'Nenhuma conta encontrada com esse endereço de e-mail.',
  'Kode reset password telah dibuat.': 'O código de reposição da palavra-passe foi gerado.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'O e-mail, o código de reposição e a nova palavra-passe (mín. 6 caracteres) são obrigatórios.',
  'Kode reset tidak valid.': 'Código de reposição inválido.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Palavra-passe atualizada com sucesso. Volte a iniciar sessão.',
  'Sesi tidak aktif.': 'A sessão está inativa. Inicie sessão novamente.',
  'Sesi kedaluwarsa.': 'A sua sessão expirou. Inicie sessão novamente.',
  'Refresh token wajib disertakan.': 'O token de atualização é obrigatório.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'A sessão de atualização é inválida ou expirou. Inicie sessão novamente.',
  'Token sesi Supabase wajib disertakan.': 'O token de sessão Supabase é obrigatório.',
  'Konfigurasi Supabase belum aktif di server.': 'A configuração do Supabase não está ativa no servidor.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'A sessão Supabase é inválida ou expirou.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Identidade de utilizador Supabase não encontrada.',
  'Koneksi ke server Supabase gagal sementara.': 'Falha temporária de ligação ao servidor Supabase.',
  'Nomor WhatsApp tidak valid.': 'Número de WhatsApp inválido.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Demasiados pedidos de OTP. Aguarde um momento.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Este número de WhatsApp já está registado. Utilize Entrar com WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Introduza o código OTP de 6 dígitos.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'O código OTP não foi encontrado ou expirou. Reenvie um novo código.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'O código OTP expirou (válido por 5 minutos). Peça um novo código.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Limite de tentativas OTP atingido (máx. 5 vezes). Peça um novo código OTP.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Demasiadas tentativas OTP incorretas (máx. 5 vezes). Peça um novo código OTP.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'A verificação OTP do WhatsApp expirou. Repita o processo.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'O código OTP foi enviado com sucesso para o seu WhatsApp.',
  'Gagal memproses login WhatsApp.': 'Não foi possível concluir o início de sessão por WhatsApp.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Os números de WhatsApp da China (+86) devem começar pelo dígito 1 após +86 (ex.: +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'Os números de WhatsApp da República Dominicana (+1) devem começar pelo indicativo de área 809, 829 ou 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Utilize a verificação OTP oficial do WhatsApp.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Demasiados carregamentos recentes. Tente novamente em breve.',
  'Format file tidak valid.': 'Formato de ficheiro inválido.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'O ficheiro deve ser um vídeo ou imagem num formato suportado.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'O tamanho do ficheiro excede o limite máximo de 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'O ficheiro de vídeo está vazio ou é inválido.',
  'Ukuran satu klip video maksimal 250 MB.': 'O tamanho máximo por sequência de vídeo é de 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Sessão de carregamento de vídeo não encontrada ou expirada.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Não tem acesso a esta sessão de carregamento.',
  'Offset potongan file tidak valid.': 'Posição de fragmento do ficheiro inválida.',
  'File unggahan sementara tidak ditemukan.': 'Ficheiro de carregamento temporário não encontrado.',
  'File video kosong atau tidak terbaca.': 'O ficheiro de vídeo está vazio ou ilegível.',
  'File tidak valid atau gagal diproses.': 'Ficheiro inválido ou impossível de processar.',
  'File video tidak valid atau gagal diproses.': 'Ficheiro de vídeo inválido ou impossível de processar.',
  'File tidak mengandung stream video yang valid.': 'O ficheiro não contém uma faixa de vídeo válida.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Demasiados carregamentos de sequências. Aguarde um momento.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Demasiados pedidos de combinação de vídeo. Aguarde um momento.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Selecione entre 2 e 20 vídeos para combinar.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Tarefa de combinação de vídeo não encontrada ou expirada.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Não tem acesso a esta tarefa de combinação de vídeo.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Formato de áudio não suportado. Utilize MP3, WAV, AAC, M4A ou OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Formato de áudio não suportado. Utilize MP3, WAV, AAC, M4A, OGG, OPUS, FLAC ou AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Demasiados pedidos de exportação de vídeo. Aguarde um momento.',
  'Video tidak ditemukan.': 'Vídeo não encontrado.',
  'Video ini bersifat privat.': 'Este vídeo é privado.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Está a publicar depressa demais. Aguarde um momento.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Selecione ou grave um vídeo antes de publicar.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Apenas o proprietário do vídeo pode editá-lo ou alterar a privacidade.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Só pode eliminar os seus próprios vídeos.',
  'Video privat tidak dapat diunduh.': 'Vídeos privados não podem ser transferidos.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'O criador desativou as transferências para este vídeo.',
  'Identitas pemilik video tidak ditemukan.': 'Identidade do proprietário do vídeo não encontrada.',
  'Identitas pemilik video (@username) tidak valid.': 'O identificador do proprietário (@username) é inválido.',
  'Video tidak dapat diunduh.': 'Este vídeo não pode ser transferido.',
  'File sumber video tidak ditemukan di server.': 'O ficheiro de vídeo original não foi encontrado no servidor.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'O ícone oficial do JivLaw não está disponível.',
  'Nama folder koleksi wajib diisi.': 'O nome da pasta de coleção é obrigatório.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Já existe uma pasta de coleção com esse nome.',
  'Folder koleksi tidak ditemukan.': 'Pasta de coleção não encontrada.',
  'ID video wajib disertakan.': 'O identificador do vídeo é obrigatório.',
  'Komentar tidak boleh kosong.': 'O comentário não pode estar vazio.',
  'Komentar dinonaktifkan oleh kreator.': 'Os comentários foram desativados pelo criador.',
  'Komentar tidak ditemukan.': 'Comentário não encontrado.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Apenas o autor do comentário o pode editar.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Apenas o autor do comentário o pode eliminar.',
  'Profil tidak ditemukan.': 'Perfil não encontrado.',
  'Username minimal 3 karakter.': 'O nome de utilizador deve ter pelo menos 3 caracteres.',
  'Username sudah dipakai.': 'Este nome de utilizador já está a ser usado.',
  'Pengguna tidak valid.': 'Utilizador inválido.',
  'Penerima tidak valid.': 'Destinatário inválido.',
  'Percakapan tidak ditemukan.': 'Conversa não encontrada.',
  'Pesan tidak boleh kosong.': 'A mensagem não pode estar vazia.',
  'Siaran tidak ditemukan.': 'Transmissão LIVE não encontrada.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Apenas o anfitrião pode alterar as definições do LIVE.',
  'Hanya host yang dapat mengakhiri siaran.': 'Apenas o anfitrião pode terminar a transmissão.',
  'Siaran tidak aktif.': 'A transmissão já não está ativa.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Foi bloqueado desta sala LIVE pelo anfitrião.',
  'Host menonaktifkan komentar untuk sementara.': 'O anfitrião desativou temporariamente os comentários.',
  'Anda diblokir dari ruang LIVE ini.': 'Está bloqueado nesta sala LIVE.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Presente virtuais não encontrado no catálogo Magic Lex.',
  'Jumlah hadiah tidak valid.': 'Quantidade de presentes inválida.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'O anfitrião não está a aceitar pedidos de convidados neste momento.',
  'Hanya host yang dapat mengatur tamu.': 'Apenas o anfitrião pode gerir convidados.',
  'Hanya host yang dapat memoderasi pengguna.': 'Apenas o anfitrião pode moderar utilizadores.',
  'Target pengguna tidak valid.': 'Utilizador de destino inválido.',
  'Hanya host yang dapat mengatur mode PK.': 'Apenas o anfitrião pode gerir o modo PK.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'O levantamento simulado mínimo é de 100 moedas e não pode exceder o saldo.',
  'Keranjang belanja kosong.': 'O carrinho de compras está vazio.',
  'Produk tidak ditemukan.': 'Produto não encontrado.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Este navegador não suporta acesso à câmara via MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Permissão de câmara ou microfone recusada. Ative o acesso no seu navegador.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Permissão de câmara ou microfone recusada. Ative as permissões nas definições do navegador.',
  'Tidak ada perangkat kamera ditemukan.': 'Nenhuma câmara detetada.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'A câmara está a ser usada por outra aplicação. Feche-a e tente novamente.',
  'Gagal mengakses kamera.': 'Não foi possível aceder à câmara.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'O acesso à câmara e ao microfone está restringido pelas permissões da pré-visualização ou do navegador. Permita ambos nas definições do site ou abra diretamente no navegador do dispositivo.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'A permissão do microfone foi recusada. Ative as permissões de câmara e microfone nas definições do navegador para iniciar o LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'O acesso à câmara e ao microfone requer uma ligação HTTPS segura.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Ative as permissões de câmara e microfone antes de iniciar uma transmissão LIVE.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Toque no ícone de cadeado/permissões na barra de endereços e selecione Permitir para Câmara e Microfone.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. No Android: abra Definições > Aplicações > Navegador/JivLaw > Permissões e ative Câmara e Microfone.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Se o iframe do Google AI Studio Preview bloquear as permissões, abra o URL da app diretamente no Chrome ou navegador Android.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Feche outras aplicações que estejam a usar a câmara e toque no botão abaixo para ativar.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Certifique-se de que o dispositivo tem câmara e microfone ativos e tente novamente abaixo.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Depois de ativar as permissões, toque no botão abaixo para ligar a câmara e o microfone em direto.',
  'Video gagal dimuat': 'Não foi possível carregar o vídeo',
  'MediaRecorder canvas tidak didukung': 'A gravação em tela não é suportada neste dispositivo',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'Simulação DEMO registada. As transações reais requerem integração com um gateway de pagamento oficial.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Encomenda guardada a aguardar configuração do gateway de pagamento (sem pagamentos fictícios).',
  'Memeriksa metadata seluruh video...': 'A verificar metadados de todos os vídeos...',
  'Penggabungan gagal': 'Falha ao combinar',
  'Gagal menggabungkan video.': 'Não foi possível combinar os vídeos.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Um dos ficheiros não contém uma faixa de vídeo válida.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Todas as sequências devem ter um URL de vídeo válido antes da combinação.',
  'Menyatukan seluruh video & audio...': 'A unir todas as faixas de vídeo e áudio...',
  'Menerapkan transisi halus & menyatukan audio...': 'A aplicar transições suaves e a misturar áudio...',
  'Video gabungan siap diputar & diposting!': 'Vídeo combinado pronto a reproduzir e publicar!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'O formato de áudio deve ser MP3, WAV, AAC, M4A ou OGG.',
  'Unggahan audio dibatalkan.': 'O envio de áudio foi cancelado.',
  'Gagal membaca file audio pribadi.': 'Não foi possível ler o ficheiro de áudio pessoal.',
  'Gagal menyimpan audio pribadi sementara.': 'Não foi possível guardar temporariamente o áudio pessoal.',
  'File audio kosong.': 'O ficheiro de áudio está vazio.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Demasiados pedidos de mistura de áudio. Aguarde.',
  'URL video wajib disertakan.': 'O URL do vídeo é obrigatório.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'O acesso ao ficheiro de áudio pessoal é inválido ou expirou.',
  'Token atau API Key wajib diisi.': 'O token ou chave API são obrigatórios.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Introduza primeiro o seu token Fonnte.',
  'Masukkan API Key Translator terlebih dahulu.': 'Introduza primeiro a sua chave API de tradução.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Não foi possível contactar o servidor da API Fonnte. Verifique a sua ligação à Internet.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Não foi possível contactar o serviço Translation API. Verifique a sua ligação à Internet.',
  'API Key Translator belum dikonfigurasi.': 'A chave API de tradução ainda não está configurada.',
  'API Key Translator belum terhubung.': 'A chave API de tradução ainda não está ligada.',
  'API Key Translator belum disimpan di Pengaturan API.':
    'A chave API de tradução ainda não foi guardada nas Definições da API.',
  'Teks caption tidak boleh kosong.': 'O texto da legenda não pode estar vazio.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Introduza o texto que pretende traduzir.',
  'Gagal menerjemahkan.': 'Falha ao traduzir.',
  'Terjemahan gagal melalui DeepL API.': 'Falha na tradução através da API DeepL.',
  'Terjemahan gagal melalui Translation API.': 'Falha na tradução através da API de tradução.',
  'Gagal menghubungi layanan Translation API.': 'Não foi possível contactar o serviço Translation API.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'O token Fonnte ainda não foi configurado pelo administrador nas Definições da API.',
  'Token Fonnte tidak boleh kosong.': 'O token Fonnte não pode estar vazio.',
  'Berhasil disimpan dan terverifikasi.': 'Guardado e verificado com sucesso.',
  'Token berhasil dihapus.': 'Token eliminado com sucesso.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Mensagem WhatsApp enviada com sucesso via Fonnte.',
  'Permintaan tidak valid.': 'Pedido inválido.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'O ficheiro de vídeo partilhado não foi encontrado ou expirou.',
  'File bagikan tidak ditemukan.': 'Ficheiro partilhado não encontrado.',
  'File bagikan sudah dihapus.': 'O ficheiro partilhado já foi eliminado.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'O carregamento deste vídeo está em curso. Aguarde até concluir.',
  'File video yang diunggah kosong atau rusak.': 'O ficheiro de vídeo enviado está vazio ou corrompido.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Não foi possível verificar o URL do vídeo no armazenamento cloud.',
  'Format alamat video tidak didukung.': 'Formato de endereço de vídeo não suportado.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Ficheiro de vídeo local não encontrado para envio ao Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'O ficheiro de vídeo está vazio e não pode ser enviado.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'O perfil de utilizador Supabase ainda não está ligado para guardar a publicação.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'A chave SUPABASE_SERVICE_ROLE_KEY não está configurada no servidor.',
};

const EXACT_ERROR_TH: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'โปรดเข้าสู่ระบบก่อนดำเนินการนี้',
  'Akses ditolak: panel ini khusus Admin.': 'ปฏิเสธการเข้าถึง: แผงควบคุมนี้สำหรับผู้ดูแลระบบเท่านั้น',
  'Email, username, dan password wajib diisi.': 'จำเป็นต้องกรอกอีเมล ชื่อผู้ใช้ และรหัสผ่าน',
  'Password minimal 6 karakter.': 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร',
  'Username minimal 3 karakter huruf/angka.': 'ชื่อผู้ใช้ต้องมีตัวอักษรหรือตัวเลขอย่างน้อย 3 ตัว',
  'Email sudah terdaftar.': 'อีเมลนี้ถูกลงทะเบียนแล้ว',
  'Username sudah digunakan.': 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว',
  'Email dan password wajib diisi.': 'จำเป็นต้องกรอกอีเมลและรหัสผ่าน',
  'Email atau password tidak sesuai.': 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
  'Kode verifikasi tidak cocok.': 'รหัสยืนยันไม่ตรงกัน',
  'Akun dengan email tersebut tidak ditemukan.': 'ไม่พบบัญชีที่ใช้อีเมลนี้',
  'Kode reset password telah dibuat.': 'สร้างรหัสรีเซ็ตรหัสผ่านแล้ว',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'จำเป็นต้องกรอกอีเมล รหัสรีเซ็ต และรหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)',
  'Kode reset tidak valid.': 'รหัสรีเซ็ตไม่ถูกต้อง',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'อัปเดตรหัสผ่านสำเร็จแล้ว โปรดเข้าสู่ระบบอีกครั้ง',
  'Sesi tidak aktif.': 'เซสชันไม่ได้ใช้งานอยู่ โปรดเข้าสู่ระบบอีกครั้ง',
  'Sesi kedaluwarsa.': 'เซสชันหมดอายุแล้ว โปรดเข้าสู่ระบบอีกครั้ง',
  'Refresh token wajib disertakan.': 'จำเป็นต้องระบุโทเค็นรีเฟรช',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'เซสชันรีเฟรชไม่ถูกต้องหรือหมดอายุแล้ว โปรดเข้าสู่ระบบอีกครั้ง',
  'Token sesi Supabase wajib disertakan.': 'จำเป็นต้องระบุโทเค็นเซสชัน Supabase',
  'Konfigurasi Supabase belum aktif di server.': 'การตั้งค่า Supabase ยังไม่เปิดใช้งานบนเซิร์ฟเวอร์',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'เซสชัน Supabase ไม่ถูกต้องหรือหมดอายุแล้ว',
  'Identitas pengguna Supabase tidak ditemukan.': 'ไม่พบข้อมูลตัวตนผู้ใช้ Supabase',
  'Koneksi ke server Supabase gagal sementara.': 'เชื่อมต่อเซิร์ฟเวอร์ Supabase ไม่สำเร็จชั่วคราว',
  'Nomor WhatsApp tidak valid.': 'หมายเลข WhatsApp ไม่ถูกต้อง',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'ส่งคำขอ OTP บ่อยเกินไป โปรดรอสักครู่',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'หมายเลข WhatsApp นี้ลงทะเบียนไว้แล้ว โปรดใช้เมนูเข้าสู่ระบบด้วย WhatsApp',
  'Masukkan 6 digit kode OTP.': 'โปรดกรอกรหัส OTP 6 หลัก',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'ไม่พบรหัส OTP หรือรหัสหมดอายุแล้ว โปรดส่งรหัส OTP อีกครั้ง',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'รหัส OTP หมดอายุแล้ว (ใช้ได้ภายใน 5 นาที) โปรดส่งรหัส OTP อีกครั้ง',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'ลองกรอกรหัส OTP ครบขีดจำกัดแล้ว (สูงสุด 5 ครั้ง) โปรดขอรหัส OTP ใหม่',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'กรอกรหัส OTP ผิดเกินกำหนด (สูงสุด 5 ครั้ง) โปรดขอรหัส OTP ใหม่',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'การยืนยัน OTP WhatsApp หมดอายุแล้ว โปรดลองใหม่อีกครั้ง',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'ส่งรหัส OTP ไปยัง WhatsApp ของคุณเรียบร้อยแล้ว',
  'Gagal memproses login WhatsApp.': 'ไม่สามารถดำเนินการเข้าสู่ระบบด้วย WhatsApp ได้',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'หมายเลข WhatsApp ของจีน (+86) ต้องขึ้นต้นด้วยเลข 1 หลัง +86 (เช่น +86 13800138000)',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'หมายเลข WhatsApp ของสาธารณรัฐโดมินิกัน (+1) ต้องขึ้นต้นด้วยรหัสพื้นที่ 809, 829 หรือ 849',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'โปรดใช้การยืนยัน OTP WhatsApp อย่างเป็นทางการ',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'อัปโหลดบ่อยเกินไป โปรดลองอีกครั้งในอีกสักครู่',
  'Format file tidak valid.': 'รูปแบบไฟล์ไม่ถูกต้อง',
  'Tipe file harus berupa video atau gambar yang didukung.': 'ไฟล์ต้องเป็นรูปแบบวิดีโอหรือรูปภาพที่รองรับ',
  'Ukuran file melebihi batas maksimum 50 MB.': 'ขนาดไฟล์เกินขีดจำกัดสูงสุด 50 MB',
  'Ukuran file video tidak valid atau kosong.': 'ขนาดไฟล์วิดีโอไม่ถูกต้องหรือไฟล์ว่างเปล่า',
  'Ukuran satu klip video maksimal 250 MB.': 'ขนาดสูงสุดต่อคลิปวิดีโอคือ 250 MB',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'ไม่พบเซสชันอัปโหลดวิดีโอหรือหมดอายุแล้ว',
  'Tidak memiliki akses ke sesi unggahan ini.': 'คุณไม่มีสิทธิ์เข้าถึงเซสชันอัปโหลดนี้',
  'Offset potongan file tidak valid.': 'ตำแหน่งส่วนของไฟล์ไม่ถูกต้อง',
  'File unggahan sementara tidak ditemukan.': 'ไม่พบไฟล์อัปโหลดชั่วคราว',
  'File video kosong atau tidak terbaca.': 'ไฟล์วิดีโอว่างเปล่าหรือไม่สามารถอ่านได้',
  'File tidak valid atau gagal diproses.': 'ไฟล์ไม่ถูกต้องหรือประมวลผลไม่สำเร็จ',
  'File video tidak valid atau gagal diproses.': 'ไฟล์วิดีโอไม่ถูกต้องหรือประมวลผลไม่สำเร็จ',
  'File tidak mengandung stream video yang valid.': 'ไฟล์ไม่มีสตรีมวิดีโอที่ถูกต้อง',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'อัปโหลดคลิปบ่อยเกินไป โปรดรอสักครู่',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'ส่งคำขอรวมวิดีโอบ่อยเกินไป โปรดรอสักครู่',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'เลือกอย่างน้อย 2 และสูงสุด 20 วิดีโอเพื่อรวมคลิป',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'ไม่พบงานรวมวิดีโอหรืองานหมดอายุแล้ว',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'คุณไม่มีสิทธิ์เข้าถึงงานรวมวิดีโอนี้',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'รูปแบบไฟล์เสียงไม่รองรับ โปรดใช้ MP3, WAV, AAC, M4A หรือ OGG',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'รูปแบบไฟล์เสียงไม่รองรับ โปรดใช้ MP3, WAV, AAC, M4A, OGG, OPUS, FLAC หรือ AMR',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'ส่งคำขอส่งออกวิดีโอบ่อยเกินไป โปรดรอสักครู่',
  'Video tidak ditemukan.': 'ไม่พบวิดีโอ',
  'Video ini bersifat privat.': 'วิดีโอนี้เป็นแบบส่วนตัว',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'คุณโพสต์เร็วเกินไป โปรดรอสักครู่',
  'Video wajib dipilih atau direkam sebelum memposting.': 'จำเป็นต้องเลือกหรือบันทึกวิดีโอก่อนโพสต์',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'เฉพาะเจ้าของวิดีโอเท่านั้นที่สามารถแก้ไขหรือตั้งค่าความเป็นส่วนตัวของวิดีโอนี้ได้',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'คุณสามารถลบได้เฉพาะวิดีโอของคุณเองเท่านั้น',
  'Video privat tidak dapat diunduh.': 'ไม่สามารถดาวน์โหลดวิดีโอส่วนตัวได้',
  'Kreator menonaktifkan unduhan untuk video ini.': 'ครีเอเตอร์ปิดการดาวน์โหลดสำหรับวิดีโอนี้',
  'Identitas pemilik video tidak ditemukan.': 'ไม่พบข้อมูลเจ้าของวิดีโอ',
  'Identitas pemilik video (@username) tidak valid.': 'ชื่อบัญชีเจ้าของวิดีโอ (@username) ไม่ถูกต้อง',
  'Video tidak dapat diunduh.': 'ไม่สามารถดาวน์โหลดวิดีโอได้',
  'File sumber video tidak ditemukan di server.': 'ไม่พบไฟล์วิดีโอต้นฉบับบนเซิร์ฟเวอร์',
  'Aset ikon resmi JivLaw tidak tersedia.': 'ไอคอนอย่างเป็นทางการของ JivLaw ไม่พร้อมใช้งาน',
  'Nama folder koleksi wajib diisi.': 'จำเป็นต้องระบุชื่อโฟลเดอร์คอลเลกชัน',
  'Folder koleksi dengan nama tersebut sudah ada.': 'มีโฟลเดอร์คอลเลกชันชื่อนี้อยู่แล้ว',
  'Folder koleksi tidak ditemukan.': 'ไม่พบโฟลเดอร์คอลเลกชัน',
  'ID video wajib disertakan.': 'จำเป็นต้องระบุรหัสวิดีโอ',
  'Komentar tidak boleh kosong.': 'ความคิดเห็นต้องไม่ว่างเปล่า',
  'Komentar dinonaktifkan oleh kreator.': 'ครีเอเตอร์ปิดการแสดงความคิดเห็น',
  'Komentar tidak ditemukan.': 'ไม่พบความคิดเห็น',
  'Hanya pemilik komentar yang dapat mengedit.': 'เฉพาะเจ้าของความคิดเห็นเท่านั้นที่สามารถแก้ไขได้',
  'Hanya pemilik komentar yang dapat menghapus.': 'เฉพาะเจ้าของความคิดเห็นเท่านั้นที่สามารถลบได้',
  'Profil tidak ditemukan.': 'ไม่พบโปรไฟล์',
  'Username minimal 3 karakter.': 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร',
  'Username sudah dipakai.': 'ชื่อผู้ใช้นี้ถูกใช้แล้ว',
  'Pengguna tidak valid.': 'ผู้ใช้ไม่ถูกต้อง',
  'Penerima tidak valid.': 'ผู้รับไม่ถูกต้อง',
  'Percakapan tidak ditemukan.': 'ไม่พบการสนทนา',
  'Pesan tidak boleh kosong.': 'ข้อความต้องไม่ว่างเปล่า',
  'Siaran tidak ditemukan.': 'ไม่พบการถ่ายทอดสด LIVE',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'เฉพาะโฮสต์เท่านั้นที่สามารถเปลี่ยนการตั้งค่า LIVE ได้',
  'Hanya host yang dapat mengakhiri siaran.': 'เฉพาะโฮสต์เท่านั้นที่สามารถยุติการถ่ายทอดสดได้',
  'Siaran tidak aktif.': 'การถ่ายทอดสดสิ้นสุดแล้ว',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'คุณถูกโฮสต์บล็อกจากห้อง LIVE นี้',
  'Host menonaktifkan komentar untuk sementara.': 'โฮสต์ปิดการแสดงความคิดเห็นชั่วคราว',
  'Anda diblokir dari ruang LIVE ini.': 'คุณถูกบล็อกจากห้อง LIVE นี้',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'ไม่พบของขวัญเสมือนในแคตตาล็อก Magic Lex',
  'Jumlah hadiah tidak valid.': 'จำนวนของขวัญไม่ถูกต้อง',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'ขณะนี้โฮสต์ไม่เปิดรับคำขอแขกรับเชิญ',
  'Hanya host yang dapat mengatur tamu.': 'เฉพาะโฮสต์เท่านั้นที่สามารถจัดการแขกรับเชิญได้',
  'Hanya host yang dapat memoderasi pengguna.': 'เฉพาะโฮสต์เท่านั้นที่สามารถดูแลจัดการผู้ใช้ได้',
  'Target pengguna tidak valid.': 'ผู้ใช้เป้าหมายไม่ถูกต้อง',
  'Hanya host yang dapat mengatur mode PK.': 'เฉพาะโฮสต์เท่านั้นที่สามารถควบคุมโหมด PK ได้',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'ยอดถอนจำลองขั้นต่ำคือ 100 เหรียญ และต้องไม่เกินยอดคงเหลือของคุณ',
  'Keranjang belanja kosong.': 'ตะกร้าสินค้าว่างเปล่า',
  'Produk tidak ditemukan.': 'ไม่พบสินค้า',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'เบราว์เซอร์นี้ไม่รองรับการเข้าถึงกล้องผ่าน MediaDevices',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'สิทธิ์การใช้กล้องหรือไมโครโฟนถูกปฏิเสธ โปรดเปิดสิทธิ์กล้องในเบราว์เซอร์ของคุณ',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'สิทธิ์การใช้กล้องหรือไมโครโฟนถูกปฏิเสธ โปรดเปิดสิทธิ์ในการตั้งค่าเบราว์เซอร์ของคุณ',
  'Tidak ada perangkat kamera ditemukan.': 'ไม่พบอุปกรณ์กล้อง',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'กล้องกำลังถูกใช้งานโดยแอปอื่น โปรดปิดแอปอื่นแล้วลองอีกครั้ง',
  'Gagal mengakses kamera.': 'ไม่สามารถเข้าถึงกล้องได้',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'การเข้าถึงกล้องและไมโครโฟนถูกจำกัดโดยสิทธิ์ของหน้าต่างพรีวิวหรือเบราว์เซอร์ โปรดอนุญาตกล้องและไมโครโฟนในการตั้งค่าเว็บไซต์ หรือเปิดแอปโดยตรงในเบราว์เซอร์ของอุปกรณ์',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'สิทธิ์ไมโครโฟนถูกปฏิเสธ โปรดเปิดสิทธิ์ทั้งกล้องและไมโครโฟนในการตั้งค่าเบราว์เซอร์เพื่อเริ่ม LIVE',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'การเข้าถึงกล้องและไมโครโฟนต้องใช้การเชื่อมต่อ HTTPS ที่ปลอดภัย',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'โปรดเปิดสิทธิ์กล้องและไมโครโฟนก่อนเริ่มถ่ายทอดสด LIVE',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. แตะไอคอนแม่กุญแจ/สิทธิ์ในแถบที่อยู่ของเบราว์เซอร์ แล้วเลือกอนุญาตทั้งกล้องและไมโครโฟน',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. บน Android: ไปที่ การตั้งค่า > แอป > เบราว์เซอร์/JivLaw > การอนุญาต แล้วเปิดกล้องและไมโครโฟน',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. หากกรอบ Google AI Studio Preview จำกัดสิทธิ์ ให้เปิด URL ของแอปโดยตรงใน Chrome หรือเบราว์เซอร์ Android',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. ปิดแอปอื่นที่กำลังใช้งานกล้องอยู่ จากนั้นแตะปุ่มด้านล่างเพื่อเปิดใช้งาน',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. ตรวจสอบให้แน่ใจว่าอุปกรณ์มีกล้องและไมโครโฟนที่พร้อมใช้งาน แล้วแตะปุ่มด้านล่างเพื่อลองอีกครั้ง',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. เมื่อเปิดสิทธิ์แล้ว แตะปุ่มด้านล่างเพื่อเปิดกล้องและไมโครโฟนแบบเรียลไทม์',
  'Video gagal dimuat': 'โหลดวิดีโอไม่สำเร็จ',
  'MediaRecorder canvas tidak didukung': 'อุปกรณ์นี้ไม่รองรับการบันทึกผืนผ้าใบวิดีโอ',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'บันทึกการจำลอง DEMO แล้ว ธุรกรรมเงินจริงจำเป็นต้องเชื่อมต่อเกตเวย์การชำระเงินอย่างเป็นทางการ',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'บันทึกคำสั่งซื้อในสถานะรอตั้งค่าเกตเวย์การชำระเงินแล้ว (ไม่มีการชำระเงินจำลอง)',
  'Memeriksa metadata seluruh video...': 'กำลังตรวจสอบข้อมูลเมตาของวิดีโอทั้งหมด...',
  'Penggabungan gagal': 'การรวมคลิปล้มเหลว',
  'Gagal menggabungkan video.': 'รวมวิดีโอไม่สำเร็จ',
  'Salah satu file tidak memiliki stream video yang valid.': 'ไฟล์ใดไฟล์หนึ่งไม่มีสตรีมวิดีโอที่ถูกต้อง',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'ทุกคลิปต้องมีลิงก์วิดีโอที่ถูกต้องก่อนนำมารวมกัน',
  'Menyatukan seluruh video & audio...': 'กำลังรวมแทร็กวิดีโอและเสียงทั้งหมด...',
  'Menerapkan transisi halus & menyatukan audio...': 'กำลังใส่ทรานซิชันนุ่มนวลและรวมแทร็กเสียง...',
  'Video gabungan siap diputar & diposting!': 'วิดีโอที่รวมแล้วพร้อมเล่นและโพสต์แล้ว!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'รูปแบบเสียงต้องเป็น MP3, WAV, AAC, M4A หรือ OGG',
  'Unggahan audio dibatalkan.': 'ยกเลิกการอัปโหลดเสียงแล้ว',
  'Gagal membaca file audio pribadi.': 'อ่านไฟล์เสียงส่วนตัวไม่สำเร็จ',
  'Gagal menyimpan audio pribadi sementara.': 'บันทึกเสียงส่วนตัวชั่วคราวไม่สำเร็จ',
  'File audio kosong.': 'ไฟล์เสียงว่างเปล่า',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'ส่งคำขอผสมเสียงบ่อยเกินไป โปรดรอสักครู่',
  'URL video wajib disertakan.': 'จำเป็นต้องระบุลิงก์วิดีโอ',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'สิทธิ์การเข้าถึงไฟล์เสียงส่วนตัวไม่ถูกต้องหรือหมดอายุแล้ว',
  'Token atau API Key wajib diisi.': 'จำเป็นต้องกรอกโทเค็นหรือคีย์ API',
  'Masukkan Token Fonnte terlebih dahulu.': 'โปรดกรอกโทเค็น Fonnte ก่อน',
  'Masukkan API Key Translator terlebih dahulu.': 'โปรดกรอกคีย์ API ตัวแปลภาษาก่อน',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Fonnte API ได้ โปรดตรวจสอบการเชื่อมต่ออินเทอร์เน็ต',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'ไม่สามารถเชื่อมต่อบริการ Translation API ได้ โปรดตรวจสอบการเชื่อมต่ออินเทอร์เน็ต',
  'API Key Translator belum dikonfigurasi.': 'ยังไม่ได้ตั้งค่าคีย์ API ตัวแปลภาษา',
  'API Key Translator belum terhubung.': 'ยังไม่ได้เชื่อมต่อคีย์ API ตัวแปลภาษา',
  'API Key Translator belum disimpan di Pengaturan API.': 'ยังไม่ได้บันทึกคีย์ API ตัวแปลภาษาในการตั้งค่า API',
  'Teks caption tidak boleh kosong.': 'ข้อความคำบรรยายต้องไม่ว่างเปล่า',
  'Teks yang akan diterjemahkan wajib diisi.': 'จำเป็นต้องกรอกข้อความที่ต้องการแปล',
  'Gagal menerjemahkan.': 'แปลภาษาไม่สำเร็จ',
  'Terjemahan gagal melalui DeepL API.': 'แปลภาษาผ่าน DeepL API ไม่สำเร็จ',
  'Terjemahan gagal melalui Translation API.': 'แปลภาษาผ่าน Translation API ไม่สำเร็จ',
  'Gagal menghubungi layanan Translation API.': 'ไม่สามารถเชื่อมต่อบริการ Translation API ได้',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'ผู้ดูแลระบบยังไม่ได้ตั้งค่าโทเค็น Fonnte ในการตั้งค่า API',
  'Token Fonnte tidak boleh kosong.': 'โทเค็น Fonnte ต้องไม่ว่างเปล่า',
  'Berhasil disimpan dan terverifikasi.': 'บันทึกและตรวจสอบความถูกต้องเรียบร้อยแล้ว',
  'Token berhasil dihapus.': 'ลบโทเค็นเรียบร้อยแล้ว',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'ส่งข้อความ WhatsApp ผ่าน Fonnte สำเร็จแล้ว',
  'Permintaan tidak valid.': 'คำขอไม่ถูกต้อง',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'ไม่พบไฟล์วิดีโอที่แชร์หรือไฟล์หมดอายุแล้ว',
  'File bagikan tidak ditemukan.': 'ไม่พบไฟล์ที่แชร์',
  'File bagikan sudah dihapus.': 'ไฟล์ที่แชร์ถูกลบแล้ว',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'กำลังอัปโหลดวิดีโอนี้อยู่ โปรดรอจนกว่าจะเสร็จสมบูรณ์',
  'File video yang diunggah kosong atau rusak.': 'ไฟล์วิดีโอที่อัปโหลดว่างเปล่าหรือเสียหาย',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'ตรวจสอบลิงก์วิดีโอในที่เก็บข้อมูลคลาวด์ไม่สำเร็จ',
  'Format alamat video tidak didukung.': 'รูปแบบที่อยู่วิดีโอไม่รองรับ',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'ไม่พบไฟล์วิดีโอในเครื่องสำหรับอัปโหลดไปยัง Supabase Storage',
  'File video kosong dan tidak dapat diunggah.': 'ไฟล์วิดีโอว่างเปล่าและไม่สามารถอัปโหลดได้',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'โปรไฟล์ผู้ใช้บน Supabase ยังไม่ได้เชื่อมต่อเพื่อบันทึกโพสต์',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'ยังไม่ได้ตั้งค่า SUPABASE_SERVICE_ROLE_KEY บนเซิร์ฟเวอร์',
};

const EXACT_ERROR_RU: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Пожалуйста, сначала войдите, чтобы выполнить это действие.',
  'Akses ditolak: panel ini khusus Admin.': 'Доступ запрещён: эта панель предназначена только для администратора.',
  'Email, username, dan password wajib diisi.': 'Необходимо указать эл. почту, имя пользователя и пароль.',
  'Password minimal 6 karakter.': 'Пароль должен содержать не менее 6 символов.',
  'Username minimal 3 karakter huruf/angka.': 'Имя пользователя должно содержать минимум 3 буквы или цифры.',
  'Email sudah terdaftar.': 'Эта эл. почта уже зарегистрирована.',
  'Username sudah digunakan.': 'Это имя пользователя уже занято.',
  'Email dan password wajib diisi.': 'Необходимо указать эл. почту и пароль.',
  'Email atau password tidak sesuai.': 'Неверная эл. почта или пароль.',
  'Kode verifikasi tidak cocok.': 'Код подтверждения не совпадает.',
  'Akun dengan email tersebut tidak ditemukan.': 'Аккаунт с такой эл. почтой не найден.',
  'Kode reset password telah dibuat.': 'Код для сброса пароля создан.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'Необходимо указать эл. почту, код сброса и новый пароль (минимум 6 символов).',
  'Kode reset tidak valid.': 'Недействительный код сброса.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Пароль успешно обновлён. Пожалуйста, войдите снова.',
  'Sesi tidak aktif.': 'Сессия неактивна. Пожалуйста, войдите.',
  'Sesi kedaluwarsa.': 'Срок действия сессии истёк. Пожалуйста, войдите снова.',
  'Refresh token wajib disertakan.': 'Необходим токен обновления.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Сессия обновления недействительна или истекла. Пожалуйста, войдите снова.',
  'Token sesi Supabase wajib disertakan.': 'Необходим токен сессии Supabase.',
  'Konfigurasi Supabase belum aktif di server.': 'Конфигурация Supabase ещё не активирована на сервере.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Сессия Supabase недействительна или истекла.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Данные пользователя Supabase не найдены.',
  'Koneksi ke server Supabase gagal sementara.': 'Временный сбой подключения к серверу Supabase.',
  'Nomor WhatsApp tidak valid.': 'Некорректный номер WhatsApp.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Слишком много запросов OTP. Подождите немного.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Этот номер WhatsApp уже зарегистрирован. Используйте вход через WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Введите 6-значный код OTP.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'Код OTP не найден или истёк. Пожалуйста, отправьте код повторно.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'Срок действия кода OTP истёк (действует 5 минут). Отправьте новый код.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Достигнут лимит попыток OTP (макс. 5). Запросите новый код OTP.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Слишком много неверных попыток OTP (макс. 5). Запросите новый код.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'Подтверждение WhatsApp OTP истекло. Пожалуйста, повторите.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'Код OTP успешно отправлен в ваш WhatsApp.',
  'Gagal memproses login WhatsApp.': 'Не удалось выполнить вход через WhatsApp.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Номер WhatsApp для Китая (+86) должен начинаться с цифры 1 после +86 (например: +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'Номер WhatsApp Доминиканской Республики (+1) должен начинаться с кода 809, 829 или 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Используйте официальную проверку WhatsApp OTP.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Слишком много загрузок. Повторите через минуту.',
  'Format file tidak valid.': 'Недопустимый формат файла.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Файл должен быть поддерживаемого формата видео или изображения.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'Размер файла превышает максимальный предел 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'Некорректный или пустой видеофайл.',
  'Ukuran satu klip video maksimal 250 MB.': 'Максимальный размер одного видеоклипа — 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Сессия загрузки видео не найдена или истекла.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Нет доступа к этой сессии загрузки.',
  'Offset potongan file tidak valid.': 'Некорректное смещение фрагмента файла.',
  'File unggahan sementara tidak ditemukan.': 'Временный загружаемый файл не найден.',
  'File video kosong atau tidak terbaca.': 'Видеофайл пуст или не читается.',
  'File tidak valid atau gagal diproses.': 'Файл повреждён или не может быть обработан.',
  'File video tidak valid atau gagal diproses.': 'Видеофайл повреждён или не может быть обработан.',
  'File tidak mengandung stream video yang valid.': 'Файл не содержит корректного видеопотока.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Слишком много загрузок клипов. Подождите немного.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Слишком много запросов на склейку видео. Подождите.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Выберите от 2 до 20 видео для объединения.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Задача объединения видео не найдена или истекла.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Нет доступа к этой задаче объединения видео.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Формат аудио не поддерживается. Используйте MP3, WAV, AAC, M4A или OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Формат аудио не поддерживается. Используйте MP3, WAV, AAC, M4A, OGG, OPUS, FLAC или AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Слишком много запросов на экспорт видео. Подождите.',
  'Video tidak ditemukan.': 'Видео не найдено.',
  'Video ini bersifat privat.': 'Это видео приватное.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Вы публикуете слишком часто. Подождите немного.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Выберите или запишите видео перед публикацией.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Только владелец видео может редактировать его или менять настройки приватности.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Вы можете удалять только свои собственные видео.',
  'Video privat tidak dapat diunduh.': 'Приватные видео нельзя скачивать.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'Автор отключил скачивание этого видео.',
  'Identitas pemilik video tidak ditemukan.': 'Данные владельца видео не найдены.',
  'Identitas pemilik video (@username) tidak valid.': 'Некорректное имя владельца видео (@username).',
  'Video tidak dapat diunduh.': 'Не удалось скачать видео.',
  'File sumber video tidak ditemukan di server.': 'Исходный видеофайл не найден на сервере.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'Официальный значок JivLaw сейчас недоступен.',
  'Nama folder koleksi wajib diisi.': 'Необходимо указать название папки подборки.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Папка подборки с таким названием уже существует.',
  'Folder koleksi tidak ditemukan.': 'Папка подборки не найдена.',
  'ID video wajib disertakan.': 'Необходимо указать идентификатор видео.',
  'Komentar tidak boleh kosong.': 'Комментарий не может быть пустым.',
  'Komentar dinonaktifkan oleh kreator.': 'Комментарии отключены автором.',
  'Komentar tidak ditemukan.': 'Комментарий не найден.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Редактировать комментарий может только его автор.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Удалять комментарий может только его автор.',
  'Profil tidak ditemukan.': 'Профиль не найден.',
  'Username minimal 3 karakter.': 'Имя пользователя должно быть не короче 3 символов.',
  'Username sudah dipakai.': 'Это имя пользователя уже занято.',
  'Pengguna tidak valid.': 'Некорректный пользователь.',
  'Penerima tidak valid.': 'Некорректный получатель.',
  'Percakapan tidak ditemukan.': 'Диалог не найден.',
  'Pesan tidak boleh kosong.': 'Сообщение не может быть пустым.',
  'Siaran tidak ditemukan.': 'Прямой эфир LIVE не найден.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Изменять настройки LIVE может только ведущий.',
  'Hanya host yang dapat mengakhiri siaran.': 'Завершить эфир может только ведущий.',
  'Siaran tidak aktif.': 'Эфир уже завершён.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Ведущий заблокировал вас в этой комнате LIVE.',
  'Host menonaktifkan komentar untuk sementara.': 'Ведущий временно отключил комментарии.',
  'Anda diblokir dari ruang LIVE ini.': 'Вы заблокированы в этой комнате LIVE.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Виртуальный подарок не найден в каталоге Magic Lex.',
  'Jumlah hadiah tidak valid.': 'Некорректное количество подарков.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'Ведущий сейчас не принимает заявки гостей.',
  'Hanya host yang dapat mengatur tamu.': 'Управлять гостями может только ведущий.',
  'Hanya host yang dapat memoderasi pengguna.': 'Модерировать зрителей может только ведущий.',
  'Target pengguna tidak valid.': 'Некорректный целевой пользователь.',
  'Hanya host yang dapat mengatur mode PK.': 'Управлять режимом PK может только ведущий.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Минимальная сумма симуляции вывода — 100 монет, не более вашего баланса.',
  'Keranjang belanja kosong.': 'Корзина пуста.',
  'Produk tidak ditemukan.': 'Товар не найден.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Этот браузер не поддерживает доступ к камере MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Доступ к камере или микрофону запрещён. Включите разрешение камеры в браузере.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Доступ к камере или микрофону запрещён. Разрешите доступ в настройках браузера.',
  'Tidak ada perangkat kamera ditemukan.': 'Камера не обнаружена.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'Камера используется другим приложением. Закройте его и повторите попытку.',
  'Gagal mengakses kamera.': 'Не удалось получить доступ к камере.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Доступ к камере и микрофону ограничен разрешениями окна предпросмотра или браузера. Разрешите доступ в настройках сайта или откройте приложение напрямую в браузере устройства.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Доступ к микрофону запрещён. Включите разрешения для камеры и микрофона в настройках браузера, чтобы начать LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'Для доступа к камере и микрофону требуется защищённое соединение HTTPS.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Пожалуйста, включите разрешения для камеры и микрофона перед началом эфира LIVE.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Нажмите значок замка/разрешений в адресной строке браузера и разрешите доступ к камере и микрофону.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. На Android: откройте Настройки > Приложения > Браузер/JivLaw > Разрешения и включите Камеру и Микрофон.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Если фрейм Google AI Studio Preview блокирует доступ, откройте URL приложения напрямую в Chrome или браузере Android.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Закройте другие приложения, использующие камеру, и нажмите кнопку ниже.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Убедитесь, что камера и микрофон устройства исправны, и нажмите кнопку ниже для повторной попытки.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. После включения разрешений нажмите кнопку ниже, чтобы запустить камеру и микрофон.',
  'Video gagal dimuat': 'Не удалось загрузить видео',
  'MediaRecorder canvas tidak didukung': 'Запись холста не поддерживается на этом устройстве',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'Симуляция DEMO записана. Операции с реальными деньгами требуют официального платёжного шлюза.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Заказ сохранён со статусом ожидания настройки платёжного шлюза (фиктивные платежи не проводятся).',
  'Memeriksa metadata seluruh video...': 'Проверка метаданных всех видео...',
  'Penggabungan gagal': 'Ошибка объединения',
  'Gagal menggabungkan video.': 'Не удалось объединить видео.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Один из файлов не содержит корректной видеодорожки.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Все клипы должны иметь корректный адрес видео перед объединением.',
  'Menyatukan seluruh video & audio...': 'Объединение видео и аудиодорожек...',
  'Menerapkan transisi halus & menyatukan audio...': 'Применение плавных переходов и сведение звука...',
  'Video gabungan siap diputar & diposting!': 'Объединённое видео готово к просмотру и публикации!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Формат аудио должен быть MP3, WAV, AAC, M4A или OGG.',
  'Unggahan audio dibatalkan.': 'Загрузка аудио отменена.',
  'Gagal membaca file audio pribadi.': 'Не удалось прочитать личный аудиофайл.',
  'Gagal menyimpan audio pribadi sementara.': 'Не удалось временно сохранить личное аудио.',
  'File audio kosong.': 'Аудиофайл пуст.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Слишком много запросов сведения звука. Подождите.',
  'URL video wajib disertakan.': 'Необходимо указать ссылку на видео.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'Доступ к личному аудиофайлу недействителен или истёк.',
  'Token atau API Key wajib diisi.': 'Необходимо указать токен или ключ API.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Сначала введите токен Fonnte.',
  'Masukkan API Key Translator terlebih dahulu.': 'Сначала введите ключ API переводчика.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Не удалось связаться с сервером Fonnte API. Проверьте подключение к интернету.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Не удалось связаться со службой Translation API. Проверьте подключение к интернету.',
  'API Key Translator belum dikonfigurasi.': 'Ключ API переводчика ещё не настроен.',
  'API Key Translator belum terhubung.': 'Ключ API переводчика ещё не подключён.',
  'API Key Translator belum disimpan di Pengaturan API.': 'Ключ API переводчика не сохранён в настройках API.',
  'Teks caption tidak boleh kosong.': 'Текст описания не может быть пустым.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Необходимо указать текст для перевода.',
  'Gagal menerjemahkan.': 'Не удалось перевести текст.',
  'Terjemahan gagal melalui DeepL API.': 'Ошибка перевода через DeepL API.',
  'Terjemahan gagal melalui Translation API.': 'Ошибка перевода через Translation API.',
  'Gagal menghubungi layanan Translation API.': 'Не удалось связаться со службой Translation API.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Токен Fonnte ещё не настроен администратором в настройках API.',
  'Token Fonnte tidak boleh kosong.': 'Токен Fonnte не может быть пустым.',
  'Berhasil disimpan dan terverifikasi.': 'Успешно сохранено и проверено.',
  'Token berhasil dihapus.': 'Токен успешно удалён.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Сообщение WhatsApp успешно отправлено через Fonnte.',
  'Permintaan tidak valid.': 'Некорректный запрос.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Файл для отправки не найден или срок его хранения истёк.',
  'File bagikan tidak ditemukan.': 'Файл для отправки не найден.',
  'File bagikan sudah dihapus.': 'Файл для отправки уже удалён.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'Идёт загрузка этого видео. Дождитесь завершения.',
  'File video yang diunggah kosong atau rusak.': 'Загруженный видеофайл пуст или повреждён.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Не удалось проверить ссылку на видео в облачном хранилище.',
  'Format alamat video tidak didukung.': 'Формат адреса видео не поддерживается.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Локальный видеофайл не найден для загрузки в Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'Видеофайл пуст и не может быть загружен.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Профиль пользователя Supabase ещё не привязан для сохранения публикации.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'Ключ SUPABASE_SERVICE_ROLE_KEY не настроен на сервере.',
};

const EXACT_ERROR_KO: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': '이 작업을 수행하려면 먼저 로그인해 주세요.',
  'Akses ditolak: panel ini khusus Admin.': '접근 거부됨: 이 패널은 관리자 전용입니다.',
  'Email, username, dan password wajib diisi.': '이메일, 사용자 이름 및 비밀번호를 모두 입력해야 합니다.',
  'Password minimal 6 karakter.': '비밀번호는 최소 6자 이상이어야 합니다.',
  'Username minimal 3 karakter huruf/angka.': '사용자 이름은 영문 또는 숫자 3자 이상이어야 합니다.',
  'Email sudah terdaftar.': '이미 등록된 이메일입니다.',
  'Username sudah digunakan.': '이미 사용 중인 사용자 이름입니다.',
  'Email dan password wajib diisi.': '이메일과 비밀번호를 입력해 주세요.',
  'Email atau password tidak sesuai.': '이메일 또는 비밀번호가 일치하지 않습니다.',
  'Kode verifikasi tidak cocok.': '인증 코드가 일치하지 않습니다.',
  'Akun dengan email tersebut tidak ditemukan.': '해당 이메일로 등록된 계정을 찾을 수 없습니다.',
  'Kode reset password telah dibuat.': '비밀번호 재설정 코드가 생성되었습니다.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    '이메일, 재설정 코드 및 새 비밀번호(최소 6자)를 모두 입력해야 합니다.',
  'Kode reset tidak valid.': '유효하지 않은 재설정 코드입니다.',
  'Password berhasil diperbarui. Silakan masuk kembali.': '비밀번호가 성공적으로 변경되었습니다. 다시 로그인해 주세요.',
  'Sesi tidak aktif.': '세션이 비활성 상태입니다. 다시 로그인해 주세요.',
  'Sesi kedaluwarsa.': '세션이 만료되었습니다. 다시 로그인해 주세요.',
  'Refresh token wajib disertakan.': '갱신 토큰이 필요합니다.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    '갱신 세션이 유효하지 않거나 만료되었습니다. 다시 로그인해 주세요.',
  'Token sesi Supabase wajib disertakan.': 'Supabase 세션 토큰이 필요합니다.',
  'Konfigurasi Supabase belum aktif di server.': '서버에 Supabase 설정이 아직 활성화되지 않았습니다.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Supabase 세션이 유효하지 않거나 만료되었습니다.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Supabase 사용자 정보를 찾을 수 없습니다.',
  'Koneksi ke server Supabase gagal sementara.': 'Supabase 서버 연결에 일시적인 오류가 발생했습니다.',
  'Nomor WhatsApp tidak valid.': '유효하지 않은 WhatsApp 번호입니다.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'OTP 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    '이 WhatsApp 번호는 이미 등록되어 있습니다. WhatsApp으로 로그인을 이용해 주세요.',
  'Masukkan 6 digit kode OTP.': '6자리 OTP 코드를 입력해 주세요.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'OTP 코드를 찾을 수 없거나 만료되었습니다. 새 OTP를 다시 보내 주세요.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'OTP 코드가 만료되었습니다 (유효 시간 5분). 새 OTP를 다시 보내 주세요.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'OTP 시도 횟수 제한에 도달했습니다 (최대 5회). 새 OTP 코드를 요청해 주세요.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    '잘못된 OTP 입력 횟수가 너무 많습니다 (최대 5회). 새 OTP를 요청해 주세요.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'WhatsApp OTP 인증이 만료되었습니다. 다시 시도해 주세요.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'WhatsApp으로 OTP 코드가 성공적으로 전송되었습니다.',
  'Gagal memproses login WhatsApp.': 'WhatsApp 로그인을 처리하지 못했습니다.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    '중국(+86) WhatsApp 번호는 +86 뒤에 숫자 1로 시작해야 합니다 (예: +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    '도미니카 공화국(+1) WhatsApp 번호는 지역 코드 809, 829 또는 849로 시작해야 합니다.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    '공식 WhatsApp OTP 인증을 사용해 주세요.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': '업로드가 너무 많습니다. 잠시 후 다시 시도해 주세요.',
  'Format file tidak valid.': '유효하지 않은 파일 형식입니다.',
  'Tipe file harus berupa video atau gambar yang didukung.': '지원되는 동영상 또는 이미지 파일 형식이어야 합니다.',
  'Ukuran file melebihi batas maksimum 50 MB.': '파일 크기가 최대 허용 크기인 50 MB를 초과했습니다.',
  'Ukuran file video tidak valid atau kosong.': '동영상 파일 크기가 올바르지 않거나 비어 있습니다.',
  'Ukuran satu klip video maksimal 250 MB.': '동영상 클립 1개당 최대 크기는 250 MB입니다.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': '동영상 업로드 세션을 찾을 수 없거나 만료되었습니다.',
  'Tidak memiliki akses ke sesi unggahan ini.': '이 업로드 세션에 접근할 권한이 없습니다.',
  'Offset potongan file tidak valid.': '파일 조각 위치가 올바르지 않습니다.',
  'File unggahan sementara tidak ditemukan.': '임시 업로드 파일을 찾을 수 없습니다.',
  'File video kosong atau tidak terbaca.': '동영상 파일이 비어 있거나 읽을 수 없습니다.',
  'File tidak valid atau gagal diproses.': '파일이 유효하지 않거나 처리하지 못했습니다.',
  'File video tidak valid atau gagal diproses.': '동영상 파일이 유효하지 않거나 처리하지 못했습니다.',
  'File tidak mengandung stream video yang valid.': '파일에 유효한 동영상 스트림이 포함되어 있지 않습니다.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': '클립 업로드가 너무 많습니다. 잠시 기다려 주세요.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': '동영상 병합 요청이 너무 많습니다. 잠시 기다려 주세요.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': '병합할 동영상을 최소 2개에서 최대 20개까지 선택하세요.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': '동영상 병합 작업을 찾을 수 없거나 만료되었습니다.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': '이 동영상 병합 작업에 접근할 권한이 없습니다.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    '지원하지 않는 오디오 형식입니다. MP3, WAV, AAC, M4A 또는 OGG를 사용하세요.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    '지원하지 않는 오디오 형식입니다. MP3, WAV, AAC, M4A, OGG, OPUS, FLAC 또는 AMR을 사용하세요.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': '동영상 내보내기 요청이 너무 많습니다. 잠시 기다려 주세요.',
  'Video tidak ditemukan.': '동영상을 찾을 수 없습니다.',
  'Video ini bersifat privat.': '이 동영상은 비공개입니다.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': '게시 속도가 너무 빠릅니다. 잠시 후 다시 시도해 주세요.',
  'Video wajib dipilih atau direkam sebelum memposting.': '게시하기 전에 동영상을 선택하거나 녹화해야 합니다.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    '동영상 소유자만 이 동영상을 편집하거나 공개 범위를 변경할 수 있습니다.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': '본인이 올린 동영상만 삭제할 수 있습니다.',
  'Video privat tidak dapat diunduh.': '비공개 동영상은 다운로드할 수 없습니다.',
  'Kreator menonaktifkan unduhan untuk video ini.': '크리에이터가 이 동영상의 다운로드를 비활성화했습니다.',
  'Identitas pemilik video tidak ditemukan.': '동영상 소유자 정보를 찾을 수 없습니다.',
  'Identitas pemilik video (@username) tidak valid.': '동영상 소유자 아이디(@username)가 유효하지 않습니다.',
  'Video tidak dapat diunduh.': '이 동영상을 다운로드할 수 없습니다.',
  'File sumber video tidak ditemukan di server.': '서버에서 원본 동영상 파일을 찾을 수 없습니다.',
  'Aset ikon resmi JivLaw tidak tersedia.': '공식 JivLaw 아이콘 자산을 사용할 수 없습니다.',
  'Nama folder koleksi wajib diisi.': '컬렉션 폴더 이름을 입력해야 합니다.',
  'Folder koleksi dengan nama tersebut sudah ada.': '같은 이름의 컬렉션 폴더가 이미 존재합니다.',
  'Folder koleksi tidak ditemukan.': '컬렉션 폴더를 찾을 수 없습니다.',
  'ID video wajib disertakan.': '동영상 ID가 필요합니다.',
  'Komentar tidak boleh kosong.': '댓글 내용은 비워 둘 수 없습니다.',
  'Komentar dinonaktifkan oleh kreator.': '크리에이터가 댓글을 비활성화했습니다.',
  'Komentar tidak ditemukan.': '댓글을 찾을 수 없습니다.',
  'Hanya pemilik komentar yang dapat mengedit.': '작성자 본인만 댓글을 수정할 수 있습니다.',
  'Hanya pemilik komentar yang dapat menghapus.': '작성자 본인만 댓글을 삭제할 수 있습니다.',
  'Profil tidak ditemukan.': '프로필을 찾을 수 없습니다.',
  'Username minimal 3 karakter.': '사용자 이름은 최소 3자 이상이어야 합니다.',
  'Username sudah dipakai.': '이미 사용 중인 사용자 이름입니다.',
  'Pengguna tidak valid.': '유효하지 않은 사용자입니다.',
  'Penerima tidak valid.': '유효하지 않은 수신자입니다.',
  'Percakapan tidak ditemukan.': '대화를 찾을 수 없습니다.',
  'Pesan tidak boleh kosong.': '메시지는 비워 둘 수 없습니다.',
  'Siaran tidak ditemukan.': 'LIVE 방송을 찾을 수 없습니다.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': '호스트만 LIVE 설정을 변경할 수 있습니다.',
  'Hanya host yang dapat mengakhiri siaran.': '호스트만 방송을 종료할 수 있습니다.',
  'Siaran tidak aktif.': '방송이 이미 종료되었습니다.',
  'Anda diblokir dari ruang LIVE ini oleh host.': '호스트에 의해 이 LIVE 방에서 차단되었습니다.',
  'Host menonaktifkan komentar untuk sementara.': '호스트가 일시적으로 댓글을 비활성화했습니다.',
  'Anda diblokir dari ruang LIVE ini.': '이 LIVE 방에서 차단되었습니다.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Magic Lex 카탈로그에서 가상 선물을 찾을 수 없습니다.',
  'Jumlah hadiah tidak valid.': '유효하지 않은 선물 수량입니다.',
  'Host tidak mengizinkan permintaan tamu saat ini.': '현재 호스트가 게스트 요청을 받지 않습니다.',
  'Hanya host yang dapat mengatur tamu.': '호스트만 게스트를 관리할 수 있습니다.',
  'Hanya host yang dapat memoderasi pengguna.': '호스트만 사용자를 관리할 수 있습니다.',
  'Target pengguna tidak valid.': '대상 사용자가 유효하지 않습니다.',
  'Hanya host yang dapat mengatur mode PK.': '호스트만 PK 모드를 제어할 수 있습니다.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    '시뮬레이션 최소 출금 수량은 100코인이며 보유 잔액을 초과할 수 없습니다.',
  'Keranjang belanja kosong.': '장바구니가 비어 있습니다.',
  'Produk tidak ditemukan.': '상품을 찾을 수 없습니다.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': '이 브라우저는 MediaDevices 카메라 접근을 지원하지 않습니다.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    '카메라 또는 마이크 권한이 거부되었습니다. 브라우저에서 카메라 권한을 허용해 주세요.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    '카메라 또는 마이크 권한이 거부되었습니다. 브라우저 설정에서 권한을 활성화해 주세요.',
  'Tidak ada perangkat kamera ditemukan.': '카메라 기기를 찾을 수 없습니다.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    '다른 앱에서 카메라를 사용 중입니다. 해당 앱을 닫고 다시 시도해 주세요.',
  'Gagal mengakses kamera.': '카메라에 접근하지 못했습니다.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    '미리보기 또는 브라우저 권한으로 인해 카메라 및 마이크 접근이 제한되었습니다. 사이트 설정에서 권한을 허용하거나 기기 브라우저에서 직접 열어 주세요.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    '마이크 권한이 거부되었습니다. LIVE를 시작하려면 브라우저 설정에서 카메라와 마이크 권한을 모두 허용해 주세요.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    '카메라와 마이크에 접근하려면 보안 HTTPS 연결이 필요합니다.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'LIVE 방송을 시작하기 전에 카메라 및 마이크 권한을 허용해 주세요.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. 브라우저 주소창의 자물쇠/권한 아이콘을 탭하고 카메라와 마이크를 모두 허용으로 설정하세요.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Android에서는 설정 > 앱 > 브라우저/JivLaw > 권한에서 카메라와 마이크를 켜세요.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Google AI Studio Preview 프레임이 권한을 차단하는 경우 Chrome 또는 Android 브라우저에서 앱 URL을 직접 여세요.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. 카메라를 사용 중인 다른 앱을 닫은 후 아래 버튼을 눌러 활성화하세요.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. 기기에 카메라와 마이크가 정상 연결되어 있는지 확인한 후 아래 버튼을 눌러 다시 시도하세요.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. 권한을 허용한 뒤 아래 버튼을 눌러 실시간 카메라와 마이크를 켜세요.',
  'Video gagal dimuat': '동영상을 불러오지 못했습니다',
  'MediaRecorder canvas tidak didukung': '이 기기에서는 캔버스 녹화가 지원되지 않습니다',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'DEMO 시뮬레이션이 기록되었습니다. 실제 금전 거래에는 공식 결제 게이트웨이 연동이 필요합니다.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    '주문이 결제 게이트웨이 설정 대기 상태로 저장되었습니다 (가짜 결제는 처리되지 않습니다).',
  'Memeriksa metadata seluruh video...': '모든 동영상의 메타데이터를 확인하는 중...',
  'Penggabungan gagal': '병합 실패',
  'Gagal menggabungkan video.': '동영상을 병합하지 못했습니다.',
  'Salah satu file tidak memiliki stream video yang valid.': '파일 중 하나에 유효한 동영상 스트림이 없습니다.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    '병합하기 전에 모든 클립에 유효한 동영상 URL이 있어야 합니다.',
  'Menyatukan seluruh video & audio...': '모든 동영상과 오디오를 결합하는 중...',
  'Menerapkan transisi halus & menyatukan audio...': '부드러운 전환 효과를 적용하고 오디오를 믹싱하는 중...',
  'Video gabungan siap diputar & diposting!': '병합된 동영상을 재생하고 게시할 준비가 되었습니다!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': '오디오 형식은 MP3, WAV, AAC, M4A 또는 OGG여야 합니다.',
  'Unggahan audio dibatalkan.': '오디오 업로드가 취소되었습니다.',
  'Gagal membaca file audio pribadi.': '개인 오디오 파일을 읽지 못했습니다.',
  'Gagal menyimpan audio pribadi sementara.': '개인 오디오를 임시로 저장하지 못했습니다.',
  'File audio kosong.': '오디오 파일이 비어 있습니다.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': '오디오 병합 요청이 너무 많습니다. 잠시 기다려 주세요.',
  'URL video wajib disertakan.': '동영상 URL이 필요합니다.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    '개인 오디오 파일에 대한 접근 권한이 유효하지 않거나 만료되었습니다.',
  'Token atau API Key wajib diisi.': '토큰 또는 API 키를 입력해야 합니다.',
  'Masukkan Token Fonnte terlebih dahulu.': '먼저 Fonnte 토큰을 입력해 주세요.',
  'Masukkan API Key Translator terlebih dahulu.': '먼저 번역 API 키를 입력해 주세요.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Fonnte API 서버에 연결할 수 없습니다. 인터넷 연결을 확인해 주세요.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Translation API 서비스에 연결할 수 없습니다. 인터넷 연결을 확인해 주세요.',
  'API Key Translator belum dikonfigurasi.': '번역 API 키가 아직 설정되지 않았습니다.',
  'API Key Translator belum terhubung.': '번역 API 키가 아직 연결되지 않았습니다.',
  'API Key Translator belum disimpan di Pengaturan API.': '번역 API 키가 API 설정에 아직 저장되지 않았습니다.',
  'Teks caption tidak boleh kosong.': '자막 텍스트는 비워 둘 수 없습니다.',
  'Teks yang akan diterjemahkan wajib diisi.': '번역할 텍스트를 입력해야 합니다.',
  'Gagal menerjemahkan.': '번역하지 못했습니다.',
  'Terjemahan gagal melalui DeepL API.': 'DeepL API를 통한 번역에 실패했습니다.',
  'Terjemahan gagal melalui Translation API.': 'Translation API를 통한 번역에 실패했습니다.',
  'Gagal menghubungi layanan Translation API.': 'Translation API 서비스에 연결하지 못했습니다.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    '관리자가 API 설정에서 Fonnte 토큰을 아직 구성하지 않았습니다.',
  'Token Fonnte tidak boleh kosong.': 'Fonnte 토큰은 비워 둘 수 없습니다.',
  'Berhasil disimpan dan terverifikasi.': '성공적으로 저장 및 검증되었습니다.',
  'Token berhasil dihapus.': '토큰이 성공적으로 삭제되었습니다.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Fonnte를 통해 WhatsApp 메시지가 성공적으로 전송되었습니다.',
  'Permintaan tidak valid.': '유효하지 않은 요청입니다.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    '공유된 동영상 파일을 찾을 수 없거나 만료되었습니다.',
  'File bagikan tidak ditemukan.': '공유 파일을 찾을 수 없습니다.',
  'File bagikan sudah dihapus.': '공유 파일이 이미 삭제되었습니다.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    '이 동영상을 업로드하는 중입니다. 완료될 때까지 기다려 주세요.',
  'File video yang diunggah kosong atau rusak.': '업로드된 동영상 파일이 비어 있거나 손상되었습니다.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': '클라우드 저장소에서 동영상 URL을 확인하지 못했습니다.',
  'Format alamat video tidak didukung.': '지원되지 않는 동영상 주소 형식입니다.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Supabase Storage에 업로드할 로컬 동영상 파일을 찾을 수 없습니다.',
  'File video kosong dan tidak dapat diunggah.': '동영상 파일이 비어 있어 업로드할 수 없습니다.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    '게시물을 저장하기 위한 Supabase 사용자 프로필이 아직 연결되지 않았습니다.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    '서버에 SUPABASE_SERVICE_ROLE_KEY가 아직 구성되지 않았습니다.',
};

const EXACT_ERROR_TR: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Bu işlemi yapmak için lütfen önce giriş yapın.',
  'Akses ditolak: panel ini khusus Admin.': 'Erişim reddedildi: bu panel yalnızca Yönetici içindir.',
  'Email, username, dan password wajib diisi.': 'E-posta, kullanıcı adı ve şifre zorunludur.',
  'Password minimal 6 karakter.': 'Şifre en az 6 karakter olmalıdır.',
  'Username minimal 3 karakter huruf/angka.': 'Kullanıcı adı en az 3 harf veya rakamdan oluşmalıdır.',
  'Email sudah terdaftar.': 'Bu e-posta zaten kayıtlı.',
  'Username sudah digunakan.': 'Bu kullanıcı adı zaten kullanılıyor.',
  'Email dan password wajib diisi.': 'E-posta ve şifre zorunludur.',
  'Email atau password tidak sesuai.': 'E-posta veya şifre hatalı.',
  'Kode verifikasi tidak cocok.': 'Doğrulama kodu eşleşmiyor.',
  'Akun dengan email tersebut tidak ditemukan.': 'Bu e-posta adresine kayıtlı bir hesap bulunamadı.',
  'Kode reset password telah dibuat.': 'Şifre sıfırlama kodu oluşturuldu.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'E-posta, sıfırlama kodu ve yeni şifre (en az 6 karakter) zorunludur.',
  'Kode reset tidak valid.': 'Geçersiz sıfırlama kodu.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Şifre başarıyla güncellendi. Lütfen tekrar giriş yapın.',
  'Sesi tidak aktif.': 'Oturum aktif değil. Lütfen tekrar giriş yapın.',
  'Sesi kedaluwarsa.': 'Oturum süresi doldu. Lütfen tekrar giriş yapın.',
  'Refresh token wajib disertakan.': 'Yenileme belirteci gereklidir.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Yenileme oturumu geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın.',
  'Token sesi Supabase wajib disertakan.': 'Supabase oturum belirteci gereklidir.',
  'Konfigurasi Supabase belum aktif di server.': 'Sunucuda Supabase yapılandırması henüz etkin değil.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Supabase oturumu geçersiz veya süresi dolmuş.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Supabase kullanıcı kimliği bulunamadı.',
  'Koneksi ke server Supabase gagal sementara.': 'Supabase sunucusuna bağlantı geçici olarak başarısız oldu.',
  'Nomor WhatsApp tidak valid.': 'Geçersiz WhatsApp numarası.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Çok fazla OTP isteği gönderildi. Lütfen biraz bekleyin.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Bu WhatsApp numarası zaten kayıtlı. Lütfen WhatsApp ile Giriş Yap seçeneğini kullanın.',
  'Masukkan 6 digit kode OTP.': 'Lütfen 6 haneli OTP kodunu girin.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'OTP kodu bulunamadı veya süresi doldu. Lütfen yeni bir OTP gönderin.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'OTP kodunun süresi doldu (5 dakika geçerlidir). Lütfen yeni bir OTP gönderin.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'OTP deneme sınırına ulaşıldı (en fazla 5 kez). Lütfen yeni bir OTP kodu isteyin.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Çok fazla hatalı OTP denemesi (en fazla 5 kez). Lütfen yeni bir OTP isteyin.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'WhatsApp OTP doğrulamasının süresi doldu. Lütfen tekrar deneyin.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'OTP kodu WhatsApp numaranıza başarıyla gönderildi.',
  'Gagal memproses login WhatsApp.': 'WhatsApp girişi işlenemedi.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Çin (+86) WhatsApp numarası +86 kodundan sonra 1 rakamıyla başlamalıdır (örn. +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'Dominik Cumhuriyeti (+1) WhatsApp numarası 809, 829 veya 849 alan koduyla başlamalıdır.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Lütfen resmi WhatsApp OTP doğrulamasını kullanın.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Çok fazla yükleme yapıldı. Kısa süre sonra tekrar deneyin.',
  'Format file tidak valid.': 'Geçersiz dosya biçimi.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Dosya türü desteklenen bir video veya görsel olmalıdır.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'Dosya boyutu maksimum 50 MB sınırını aşıyor.',
  'Ukuran file video tidak valid atau kosong.': 'Video dosya boyutu geçersiz veya dosya boş.',
  'Ukuran satu klip video maksimal 250 MB.': 'Tek bir video klibin boyutu en fazla 250 MB olabilir.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Video yükleme oturumu bulunamadı veya süresi doldu.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Bu yükleme oturumuna erişim izniniz yok.',
  'Offset potongan file tidak valid.': 'Geçersiz dosya parçası konumu.',
  'File unggahan sementara tidak ditemukan.': 'Geçici yükleme dosyası bulunamadı.',
  'File video kosong atau tidak terbaca.': 'Video dosyası boş veya okunamıyor.',
  'File tidak valid atau gagal diproses.': 'Dosya geçersiz veya işlenemedi.',
  'File video tidak valid atau gagal diproses.': 'Video dosyası geçersiz veya işlenemedi.',
  'File tidak mengandung stream video yang valid.': 'Dosya geçerli bir video akışı içermiyor.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Çok fazla klip yüklemesi yapıldı. Lütfen biraz bekleyin.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Çok fazla video birleştirme isteği gönderildi. Lütfen biraz bekleyin.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Birleştirmek için en az 2, en fazla 20 video seçin.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Video birleştirme görevi bulunamadı veya süresi doldu.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Bu video birleştirme görevine erişim izniniz yok.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Ses biçimi desteklenmiyor. MP3, WAV, AAC, M4A veya OGG kullanın.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Ses biçimi desteklenmiyor. MP3, WAV, AAC, M4A, OGG, OPUS, FLAC veya AMR kullanın.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Çok fazla video dışa aktarma isteği gönderildi. Lütfen biraz bekleyin.',
  'Video tidak ditemukan.': 'Video bulunamadı.',
  'Video ini bersifat privat.': 'Bu video gizlidir.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Çok hızlı paylaşım yapılıyor. Lütfen biraz bekleyin.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Paylaşmadan önce bir video seçmeniz veya kaydetmeniz gerekir.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Bu videoyu yalnızca video sahibi düzenleyebilir veya gizlilik ayarlarını değiştirebilir.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Yalnızca kendi yüklediğiniz videoları silebilirsiniz.',
  'Video privat tidak dapat diunduh.': 'Gizli videolar indirilemez.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'İçerik üretici bu video için indirmeleri devre dışı bıraktı.',
  'Identitas pemilik video tidak ditemukan.': 'Video sahibinin kimlik bilgileri bulunamadı.',
  'Identitas pemilik video (@username) tidak valid.': 'Video sahibinin kullanıcı adı (@username) geçersiz.',
  'Video tidak dapat diunduh.': 'Bu video indirilemiyor.',
  'File sumber video tidak ditemukan di server.': 'Kaynak video dosyası sunucuda bulunamadı.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'Resmi JivLaw simge varlıkları kullanılamıyor.',
  'Nama folder koleksi wajib diisi.': 'Koleksiyon klasörü adı zorunludur.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Bu isimde bir koleksiyon klasörü zaten var.',
  'Folder koleksi tidak ditemukan.': 'Koleksiyon klasörü bulunamadı.',
  'ID video wajib disertakan.': 'Video kimliği gereklidir.',
  'Komentar tidak boleh kosong.': 'Yorum boş bırakılamaz.',
  'Komentar dinonaktifkan oleh kreator.': 'Yorumlar içerik üretici tarafından devre dışı bırakıldı.',
  'Komentar tidak ditemukan.': 'Yorum bulunamadı.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Yorumu yalnızca yorum sahibi düzenleyebilir.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Yorumu yalnızca yorum sahibi silebilir.',
  'Profil tidak ditemukan.': 'Profil bulunamadı.',
  'Username minimal 3 karakter.': 'Kullanıcı adı en az 3 karakter olmalıdır.',
  'Username sudah dipakai.': 'Bu kullanıcı adı zaten kullanılıyor.',
  'Pengguna tidak valid.': 'Geçersiz kullanıcı.',
  'Penerima tidak valid.': 'Geçersiz alıcı.',
  'Percakapan tidak ditemukan.': 'Sohbet bulunamadı.',
  'Pesan tidak boleh kosong.': 'Mesaj boş bırakılamaz.',
  'Siaran tidak ditemukan.': 'LIVE yayını bulunamadı.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'LIVE ayarlarını yalnızca yayıncı değiştirebilir.',
  'Hanya host yang dapat mengakhiri siaran.': 'Yayını yalnızca yayıncı sonlandırabilir.',
  'Siaran tidak aktif.': 'Yayın artık aktif değil.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Yayıncı tarafından bu LIVE odasından engellendiniz.',
  'Host menonaktifkan komentar untuk sementara.': 'Yayıncı yorumları geçici olarak devre dışı bıraktı.',
  'Anda diblokir dari ruang LIVE ini.': 'Bu LIVE odasından engellendiniz.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Sanal hediye Magic Lex kataloğunda bulunamadı.',
  'Jumlah hadiah tidak valid.': 'Geçersiz hediye miktarı.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'Yayıncı şu anda konuk isteklerine izin vermiyor.',
  'Hanya host yang dapat mengatur tamu.': 'Konukları yalnızca yayıncı yönetebilir.',
  'Hanya host yang dapat memoderasi pengguna.': 'Kullanıcıları yalnızca yayıncı yönetebilir.',
  'Target pengguna tidak valid.': 'Hedef kullanıcı geçersiz.',
  'Hanya host yang dapat mengatur mode PK.': 'PK modunu yalnızca yayıncı yönetebilir.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Minimum simülasyon çekimi 100 jetondur ve bakiyenizi aşamaz.',
  'Keranjang belanja kosong.': 'Alışveriş sepeti boş.',
  'Produk tidak ditemukan.': 'Ürün bulunamadı.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Bu tarayıcı MediaDevices kamera erişimini desteklemiyor.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Kamera veya mikrofon izni reddedildi. Tarayıcınızda kamera iznini etkinleştirin.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Kamera veya mikrofon izni reddedildi. Tarayıcı ayarlarınızda izinleri etkinleştirin.',
  'Tidak ada perangkat kamera ditemukan.': 'Kamera cihazı bulunamadı.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'Kamera başka bir uygulama tarafından kullanılıyor. Diğer uygulamayı kapatıp tekrar deneyin.',
  'Gagal mengakses kamera.': 'Kameraya erişilemedi.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Kamera ve mikrofon erişimi Önizleme veya tarayıcı izinleri tarafından kısıtlandı. Site ayarlarından izin verin veya uygulamayı doğrudan cihaz tarayıcısında açın.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Mikrofon izni reddedildi. LIVE başlatmak için tarayıcı ayarlarından hem Kamera hem Mikrofon izinlerini etkinleştirin.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'Kamera ve mikrofon erişimi için güvenli HTTPS bağlantısı gereklidir.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'LIVE yayını başlatmadan önce lütfen Kamera ve Mikrofon izinlerini etkinleştirin.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Tarayıcı adres çubuğundaki kilit/izin simgesine dokunun ve Kamera ile Mikrofon için İzin Ver seçeneğini seçin.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Android’de: Ayarlar > Uygulamalar > Tarayıcı/JivLaw > İzinler bölümünden Kamera ve Mikrofonu açın.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Google AI Studio Preview çerçevesi izinleri engelliyorsa uygulama URL’sini doğrudan Chrome veya Android tarayıcısında açın.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Kamerayı kullanan diğer uygulamaları kapatın ve etkinleştirmek için aşağıdaki düğmeye dokunun.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Cihazınızda çalışan bir kamera ve mikrofon olduğundan emin olun, ardından yeniden denemek için aşağıya dokunun.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. İzinleri açtıktan sonra canlı kamera ve mikrofonu başlatmak için aşağıdaki düğmeye dokunun.',
  'Video gagal dimuat': 'Video yüklenemedi',
  'MediaRecorder canvas tidak didukung': 'Bu cihazda tuval kaydı desteklenmiyor',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'DEMO simülasyonu kaydedildi. Gerçek para işlemleri için resmi ödeme ağ geçidi entegrasyonu gerekir.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Sipariş Ödeme Ağ Geçidi yapılandırması bekleniyor durumuyla kaydedildi (sahte ödeme işlenmez).',
  'Memeriksa metadata seluruh video...': 'Tüm videoların meta verileri kontrol ediliyor...',
  'Penggabungan gagal': 'Birleştirme başarısız oldu',
  'Gagal menggabungkan video.': 'Videolar birleştirilemedi.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Dosyalardan birinde geçerli bir video akışı yok.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Birleştirmeden önce tüm kliplerin geçerli bir video URL’sine sahip olması gerekir.',
  'Menyatukan seluruh video & audio...': 'Tüm videolar ve sesler birleştiriliyor...',
  'Menerapkan transisi halus & menyatukan audio...': 'Yumuşak geçişler uygulanıyor ve sesler birleştiriliyor...',
  'Video gabungan siap diputar & diposting!': 'Birleştirilmiş video oynatılmaya ve paylaşılmaya hazır!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Ses biçimi MP3, WAV, AAC, M4A veya OGG olmalıdır.',
  'Unggahan audio dibatalkan.': 'Ses yükleme iptal edildi.',
  'Gagal membaca file audio pribadi.': 'Kişisel ses dosyası okunamadı.',
  'Gagal menyimpan audio pribadi sementara.': 'Kişisel ses geçici olarak kaydedilemedi.',
  'File audio kosong.': 'Ses dosyası boş.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Çok fazla ses birleştirme isteği. Lütfen biraz bekleyin.',
  'URL video wajib disertakan.': 'Video URL’si gereklidir.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'Kişisel ses dosyasına erişim geçersiz veya süresi dolmuş.',
  'Token atau API Key wajib diisi.': 'Belirteç veya API Anahtarı zorunludur.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Lütfen önce bir Fonnte Belirteci girin.',
  'Masukkan API Key Translator terlebih dahulu.': 'Lütfen önce bir Çeviri API Anahtarı girin.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Fonnte API sunucusuna ulaşılamadı. İnternet bağlantınızı kontrol edin.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Çeviri API hizmetine ulaşılamadı. İnternet bağlantınızı kontrol edin.',
  'API Key Translator belum dikonfigurasi.': 'Çeviri API Anahtarı henüz yapılandırılmadı.',
  'API Key Translator belum terhubung.': 'Çeviri API Anahtarı henüz bağlanmadı.',
  'API Key Translator belum disimpan di Pengaturan API.': 'Çeviri API Anahtarı henüz API Ayarlarına kaydedilmedi.',
  'Teks caption tidak boleh kosong.': 'Açıklama metni boş bırakılamaz.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Çevrilecek metin zorunludur.',
  'Gagal menerjemahkan.': 'Çeviri başarısız oldu.',
  'Terjemahan gagal melalui DeepL API.': 'DeepL API üzerinden çeviri başarısız oldu.',
  'Terjemahan gagal melalui Translation API.': 'Çeviri API üzerinden çeviri başarısız oldu.',
  'Gagal menghubungi layanan Translation API.': 'Çeviri API hizmetine ulaşılamadı.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Fonnte belirteci yönetici tarafından API Ayarlarında henüz yapılandırılmadı.',
  'Token Fonnte tidak boleh kosong.': 'Fonnte belirteci boş bırakılamaz.',
  'Berhasil disimpan dan terverifikasi.': 'Başarıyla kaydedildi ve doğrulandı.',
  'Token berhasil dihapus.': 'Belirteç başarıyla silindi.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'WhatsApp mesajı Fonnte üzerinden başarıyla gönderildi.',
  'Permintaan tidak valid.': 'Geçersiz istek.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Paylaşılan video dosyası bulunamadı veya süresi doldu.',
  'File bagikan tidak ditemukan.': 'Paylaşılan dosya bulunamadı.',
  'File bagikan sudah dihapus.': 'Paylaşılan dosya zaten silinmiş.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'Bu video yükleniyor. Lütfen tamamlanana kadar bekleyin.',
  'File video yang diunggah kosong atau rusak.': 'Yüklenen video dosyası boş veya bozuk.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Bulut depolamadaki video URL’si doğrulanamadı.',
  'Format alamat video tidak didukung.': 'Desteklenmeyen video adresi biçimi.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Supabase Storage alanına yüklenecek yerel video dosyası bulunamadı.',
  'File video kosong dan tidak dapat diunggah.': 'Video dosyası boş olduğu için yüklenemiyor.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Gönderiyi kaydetmek için Supabase kullanıcı profili henüz bağlanmadı.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'Sunucuda SUPABASE_SERVICE_ROLE_KEY henüz yapılandırılmadı.',
};

const EXACT_ERROR_JA: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'この操作を行うには先にログインしてください。',
  'Akses ditolak: panel ini khusus Admin.': 'アクセス拒否：このパネルは管理者専用です。',
  'Email, username, dan password wajib diisi.': 'メールアドレス、ユーザー名、パスワードはすべて必須です。',
  'Password minimal 6 karakter.': 'パスワードは6文字以上で入力してください。',
  'Username minimal 3 karakter huruf/angka.': 'ユーザー名は3文字以上の英数字で入力してください。',
  'Email sudah terdaftar.': 'このメールアドレスはすでに登録されています。',
  'Username sudah digunakan.': 'このユーザー名はすでに使用されています。',
  'Email dan password wajib diisi.': 'メールアドレスとパスワードを入力してください。',
  'Email atau password tidak sesuai.': 'メールアドレスまたはパスワードが正しくありません。',
  'Kode verifikasi tidak cocok.': '認証コードが一致しません。',
  'Akun dengan email tersebut tidak ditemukan.': 'そのメールアドレスのアカウントは見つかりませんでした。',
  'Kode reset password telah dibuat.': 'パスワード再設定コードを作成しました。',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'メールアドレス、再設定コード、新しいパスワード（6文字以上）はすべて必須です。',
  'Kode reset tidak valid.': '無効な再設定コードです。',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'パスワードを更新しました。もう一度ログインしてください。',
  'Sesi tidak aktif.': 'セッションが有効ではありません。再度ログインしてください。',
  'Sesi kedaluwarsa.': 'セッションの有効期限が切れました。再度ログインしてください。',
  'Refresh token wajib disertakan.': 'リフレッシュトークンが必要です。',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'リフレッシュセッションが無効か期限切れです。もう一度ログインしてください。',
  'Token sesi Supabase wajib disertakan.': 'Supabase セッショントークンが必要です。',
  'Konfigurasi Supabase belum aktif di server.': 'サーバーで Supabase の設定がまだ有効になっていません。',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Supabase セッションが無効か期限切れです。',
  'Identitas pengguna Supabase tidak ditemukan.': 'Supabase のユーザー情報が見つかりません。',
  'Koneksi ke server Supabase gagal sementara.': 'Supabase サーバーへの接続が一時的に失敗しました。',
  'Nomor WhatsApp tidak valid.': '有効な WhatsApp 番号ではありません。',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'OTP のリクエストが多すぎます。しばらくお待ちください。',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'この WhatsApp 番号はすでに登録されています。「WhatsApp でログイン」をご利用ください。',
  'Masukkan 6 digit kode OTP.': '6桁の OTP コードを入力してください。',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'OTP コードが見つからないか有効期限切れです。新しい OTP を再送信してください。',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'OTP コードの有効期限（5分間）が切れました。新しい OTP を再送信してください。',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'OTP の試行回数上限（最大5回）に達しました。新しい OTP コードをリクエストしてください。',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    '誤った OTP の入力回数が上限（最大5回）に達しました。新しい OTP をリクエストしてください。',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'WhatsApp OTP の認証期限が切れました。最初からやり直してください。',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'WhatsApp に OTP コードを送信しました。',
  'Gagal memproses login WhatsApp.': 'WhatsApp ログインの処理に失敗しました。',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    '中国 (+86) の WhatsApp 番号は +86 の後に 1 から始まる必要があります（例: +86 13800138000）。',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'ドミニカ共和国 (+1) の WhatsApp 番号は市外局番 809、829、または 849 で始まる必要があります。',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    '公式の WhatsApp OTP 認証をご利用ください。',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'アップロード回数が多すぎます。少し時間をおいてお試しください。',
  'Format file tidak valid.': '無効なファイル形式です。',
  'Tipe file harus berupa video atau gambar yang didukung.': '対応している動画または画像ファイルを選択してください。',
  'Ukuran file melebihi batas maksimum 50 MB.': 'ファイルサイズが上限の 50 MB を超えています。',
  'Ukuran file video tidak valid atau kosong.': '動画ファイルサイズが無効か空です。',
  'Ukuran satu klip video maksimal 250 MB.': '1クリップあたりの動画サイズは最大 250 MB です。',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': '動画アップロードセッションが見つからないか期限切れです。',
  'Tidak memiliki akses ke sesi unggahan ini.': 'このアップロードセッションへのアクセス権限がありません。',
  'Offset potongan file tidak valid.': 'ファイル分割のオフセット位置が無効です。',
  'File unggahan sementara tidak ditemukan.': '一時アップロードファイルが見つかりません。',
  'File video kosong atau tidak terbaca.': '動画ファイルが空か読み込めません。',
  'File tidak valid atau gagal diproses.': 'ファイルが無効か処理に失敗しました。',
  'File video tidak valid atau gagal diproses.': '動画ファイルが無効か処理に失敗しました。',
  'File tidak mengandung stream video yang valid.': 'ファイルに有効な動画ストリームが含まれていません。',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'クリップのアップロードが多すぎます。少々お待ちください。',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': '動画結合リクエストが多すぎます。少々お待ちください。',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': '結合する動画は2本以上20本以下で選択してください。',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': '動画結合タスクが見つからないか期限切れです。',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'この動画結合タスクへのアクセス権限がありません。',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    '非対応の音声形式です。MP3, WAV, AAC, M4A, OGG をご使用ください。',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    '非対応の音声形式です。MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, AMR をご使用ください。',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': '動画書き出しリクエストが多すぎます。少々お待ちください。',
  'Video tidak ditemukan.': '動画が見つかりません。',
  'Video ini bersifat privat.': 'この動画は非公開です。',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': '投稿間隔が短すぎます。少し待ってから再度お試しください。',
  'Video wajib dipilih atau direkam sebelum memposting.': '投稿する前に動画を選択または録画してください。',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'この動画の編集や公開設定を変更できるのは投稿者本人のみです。',
  'Kamu hanya dapat menghapus video milikmu sendiri.': '削除できるのは自分の動画のみです。',
  'Video privat tidak dapat diunduh.': '非公開動画はダウンロードできません。',
  'Kreator menonaktifkan unduhan untuk video ini.': 'クリエイターがこの動画のダウンロードを無効にしています。',
  'Identitas pemilik video tidak ditemukan.': '動画所有者の情報が見つかりません。',
  'Identitas pemilik video (@username) tidak valid.': '動画所有者のユーザー名 (@username) が無効です。',
  'Video tidak dapat diunduh.': 'この動画はダウンロードできません。',
  'File sumber video tidak ditemukan di server.': '元の動画ファイルがサーバーで見つかりません。',
  'Aset ikon resmi JivLaw tidak tersedia.': '公式 JivLaw アイコン素材が利用できません。',
  'Nama folder koleksi wajib diisi.': 'コレクションフォルダ名を入力してください。',
  'Folder koleksi dengan nama tersebut sudah ada.': '同じ名前のコレクションフォルダがすでに存在します。',
  'Folder koleksi tidak ditemukan.': 'コレクションフォルダが見つかりません。',
  'ID video wajib disertakan.': '動画 ID が必要です。',
  'Komentar tidak boleh kosong.': 'コメントを入力してください。',
  'Komentar dinonaktifkan oleh kreator.': 'クリエイターによりコメントが無効になっています。',
  'Komentar tidak ditemukan.': 'コメントが見つかりません。',
  'Hanya pemilik komentar yang dapat mengedit.': '自分のコメントのみ編集できます。',
  'Hanya pemilik komentar yang dapat menghapus.': '自分のコメントのみ削除できます。',
  'Profil tidak ditemukan.': 'プロフィールが見つかりません。',
  'Username minimal 3 karakter.': 'ユーザー名は3文字以上で入力してください。',
  'Username sudah dipakai.': 'このユーザー名はすでに使われています。',
  'Pengguna tidak valid.': '無効なユーザーです。',
  'Penerima tidak valid.': '無効な宛先です。',
  'Percakapan tidak ditemukan.': '会話が見つかりません。',
  'Pesan tidak boleh kosong.': 'メッセージを入力してください。',
  'Siaran tidak ditemukan.': 'LIVE 配信が見つかりません。',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'LIVE 設定を変更できるのはホストのみです。',
  'Hanya host yang dapat mengakhiri siaran.': '配信を終了できるのはホストのみです。',
  'Siaran tidak aktif.': 'この配信はすでに終了しています。',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'ホストによりこの LIVE ルームからブロックされています。',
  'Host menonaktifkan komentar untuk sementara.': 'ホストが一時的にコメントを無効にしています。',
  'Anda diblokir dari ruang LIVE ini.': 'この LIVE ルームからブロックされています。',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Magic Lex カタログに該当のバーチャルギフトが見つかりません。',
  'Jumlah hadiah tidak valid.': 'ギフト数量が無効です。',
  'Host tidak mengizinkan permintaan tamu saat ini.': '現在ホストはゲスト参加リクエストを受け付けていません。',
  'Hanya host yang dapat mengatur tamu.': 'ゲストを管理できるのはホストのみです。',
  'Hanya host yang dapat memoderasi pengguna.': 'ユーザーを管理できるのはホストのみです。',
  'Target pengguna tidak valid.': '対象ユーザーが無効です。',
  'Hanya host yang dapat mengatur mode PK.': 'PK モードを操作できるのはホストのみです。',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'シミュレーション出金は最低 100 コイン以上で、残高以内に限られます。',
  'Keranjang belanja kosong.': 'ショッピングカートは空です。',
  'Produk tidak ditemukan.': '商品が見つかりません。',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'このブラウザは MediaDevices カメラアクセスに対応していません。',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'カメラまたはマイクの許可が拒否されました。ブラウザでカメラ権限を有効にしてください。',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'カメラまたはマイクの許可が拒否されました。ブラウザ設定で権限を有効にしてください。',
  'Tidak ada perangkat kamera ditemukan.': 'カメラデバイスが見つかりません。',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'カメラが別のアプリで使用中です。他のアプリを閉じてから再試行してください。',
  'Gagal mengakses kamera.': 'カメラへのアクセスに失敗しました。',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'プレビュー環境またはブラウザの権限により、カメラとマイクへのアクセスが制限されています。サイト設定で許可するか、端末のブラウザで直接開いてください。',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'マイクの権限が拒否されました。LIVEを開始するには、ブラウザ設定でカメラとマイクの両方を許可してください。',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'カメラとマイクへのアクセスには安全な HTTPS 接続が必要です。',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'LIVE配信を開始する前に、カメラとマイクの権限を有効にしてください。',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. ブラウザのアドレスバーにある鍵/権限アイコンをタップし、カメラとマイクを「許可」に設定してください。',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Androidの場合：設定 > アプリ > ブラウザ/JivLaw > 権限 からカメラとマイクを有効にしてください。',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Google AI Studio Preview のフレームで制限される場合は、Chrome または Android ブラウザでアプリURLを直接開いてください。',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. カメラを使用中の他のアプリを閉じてから、下のボタンをタップしてください。',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. 端末に有効なカメラとマイクがあることを確認し、下のボタンをタップして再試行してください。',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. 権限を許可したら、下のボタンをタップしてカメラとマイクをライブ起動してください。',
  'Video gagal dimuat': '動画の読み込みに失敗しました',
  'MediaRecorder canvas tidak didukung': 'この端末ではキャンバス録画がサポートされていません',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'DEMO シミュレーションを記録しました。実際の金銭取引には公式決済ゲートウェイの連携が必要です。',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    '注文は「決済ゲートウェイ設定待ち」として保存されました（架空決済は処理されません）。',
  'Memeriksa metadata seluruh video...': 'すべての動画のメタデータを確認中...',
  'Penggabungan gagal': '結合に失敗しました',
  'Gagal menggabungkan video.': '動画を結合できませんでした。',
  'Salah satu file tidak memiliki stream video yang valid.': 'いずれかのファイルに有効な動画ストリームが含まれていません。',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    '結合する前に、すべてのクリップが有効な動画 URL を持っている必要があります。',
  'Menyatukan seluruh video & audio...': 'すべての動画と音声を統合中...',
  'Menerapkan transisi halus & menyatukan audio...': 'スムーズな切り替え効果と音声ミックスを適用中...',
  'Video gabungan siap diputar & diposting!': '結合動画の再生と投稿の準備が整いました！',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': '音声形式は MP3, WAV, AAC, M4A, OGG のいずれかにしてください。',
  'Unggahan audio dibatalkan.': '音声のアップロードをキャンセルしました。',
  'Gagal membaca file audio pribadi.': '個人オーディオファイルを読み込めませんでした。',
  'Gagal menyimpan audio pribadi sementara.': '個人オーディオを一時保存できませんでした。',
  'File audio kosong.': '音声ファイルが空です。',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': '音声統合リクエストが多すぎます。少々お待ちください。',
  'URL video wajib disertakan.': '動画 URL が必要です。',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    '個人オーディオファイルへのアクセスが無効か期限切れです。',
  'Token atau API Key wajib diisi.': 'トークンまたは API キーを入力してください。',
  'Masukkan Token Fonnte terlebih dahulu.': '先に Fonnte トークンを入力してください。',
  'Masukkan API Key Translator terlebih dahulu.': '先に翻訳 API キーを入力してください。',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Fonnte API サーバーに接続できません。インターネット接続を確認してください。',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    '翻訳 API サービスに接続できません。インターネット接続を確認してください。',
  'API Key Translator belum dikonfigurasi.': '翻訳 API キーがまだ設定されていません。',
  'API Key Translator belum terhubung.': '翻訳 API キーがまだ接続されていません。',
  'API Key Translator belum disimpan di Pengaturan API.': '翻訳 API キーが API 設定に保存されていません。',
  'Teks caption tidak boleh kosong.': 'キャプションテキストを入力してください。',
  'Teks yang akan diterjemahkan wajib diisi.': '翻訳するテキストが必要です。',
  'Gagal menerjemahkan.': '翻訳に失敗しました。',
  'Terjemahan gagal melalui DeepL API.': 'DeepL API での翻訳に失敗しました。',
  'Terjemahan gagal melalui Translation API.': '翻訳 API での翻訳に失敗しました。',
  'Gagal menghubungi layanan Translation API.': '翻訳 API サービスに接続できませんでした。',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    '管理者が API 設定で Fonnte トークンをまだ構成していません。',
  'Token Fonnte tidak boleh kosong.': 'Fonnte トークンは空にできません。',
  'Berhasil disimpan dan terverifikasi.': '正常に保存・検証されました。',
  'Token berhasil dihapus.': 'トークンを削除しました。',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Fonnte 経由で WhatsApp メッセージを送信しました。',
  'Permintaan tidak valid.': '無効なリクエストです。',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    '共有された動画ファイルが見つからないか有効期限が切れています。',
  'File bagikan tidak ditemukan.': '共有ファイルが見つかりません。',
  'File bagikan sudah dihapus.': '共有ファイルはすでに削除されています。',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'この動画をアップロード中です。完了するまでお待ちください。',
  'File video yang diunggah kosong atau rusak.': 'アップロードされた動画ファイルが空か破損しています。',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'クラウドストレージ上の動画 URL を検証できませんでした。',
  'Format alamat video tidak didukung.': '対応していない動画アドレス形式です。',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Supabase Storage にアップロードするローカル動画ファイルが見つかりません。',
  'File video kosong dan tidak dapat diunggah.': '動画ファイルが空のためアップロードできません。',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    '投稿を保存するための Supabase ユーザープロフィールがまだ連携されていません。',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'サーバーに SUPABASE_SERVICE_ROLE_KEY がまだ設定されていません。',
};

const EXACT_ERROR_VI: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Vui lòng đăng nhập trước để thực hiện thao tác này.',
  'Akses ditolak: panel ini khusus Admin.': 'Từ chối truy cập: bảng này chỉ dành riêng cho Admin.',
  'Email, username, dan password wajib diisi.': 'Email, tên người dùng và mật khẩu là bắt buộc.',
  'Password minimal 6 karakter.': 'Mật khẩu phải có ít nhất 6 ký tự.',
  'Username minimal 3 karakter huruf/angka.': 'Tên người dùng phải có ít nhất 3 ký tự chữ cái hoặc số.',
  'Email sudah terdaftar.': 'Email này đã được đăng ký.',
  'Username sudah digunakan.': 'Tên người dùng này đã được sử dụng.',
  'Email dan password wajib diisi.': 'Email và mật khẩu là bắt buộc.',
  'Email atau password tidak sesuai.': 'Email hoặc mật khẩu không chính xác.',
  'Kode verifikasi tidak cocok.': 'Mã xác minh không khớp.',
  'Akun dengan email tersebut tidak ditemukan.': 'Không tìm thấy tài khoản với email đó.',
  'Kode reset password telah dibuat.': 'Đã tạo mã đặt lại mật khẩu.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'Email, mã đặt lại và mật khẩu mới (tối thiểu 6 ký tự) là bắt buộc.',
  'Kode reset tidak valid.': 'Mã đặt lại không hợp lệ.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Đã cập nhật mật khẩu thành công. Vui lòng đăng nhập lại.',
  'Sesi tidak aktif.': 'Phiên đăng nhập không hoạt động. Vui lòng đăng nhập lại.',
  'Sesi kedaluwarsa.': 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  'Refresh token wajib disertakan.': 'Cần có mã làm mới phiên (refresh token).',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Phiên làm mới không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.',
  'Token sesi Supabase wajib disertakan.': 'Cần có token phiên Supabase.',
  'Konfigurasi Supabase belum aktif di server.': 'Cấu hình Supabase chưa được kích hoạt trên máy chủ.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Phiên Supabase không hợp lệ hoặc đã hết hạn.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Không tìm thấy danh tính người dùng Supabase.',
  'Koneksi ke server Supabase gagal sementara.': 'Kết nối đến máy chủ Supabase tạm thời thất bại.',
  'Nomor WhatsApp tidak valid.': 'Số WhatsApp không hợp lệ.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Quá nhiều yêu cầu OTP. Vui lòng đợi một lát.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Số WhatsApp này đã được đăng ký. Vui lòng chọn Đăng nhập bằng WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Vui lòng nhập mã OTP 6 chữ số.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'Không tìm thấy mã OTP hoặc mã đã hết hạn. Vui lòng gửi lại mã mới.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'Mã OTP đã hết hạn (hiệu lực 5 phút). Vui lòng gửi lại mã mới.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Đã đạt giới hạn số lần thử OTP (tối đa 5 lần). Vui lòng yêu cầu mã OTP mới.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Nhập sai OTP quá nhiều lần (tối đa 5 lần). Vui lòng gửi lại mã OTP mới.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'Xác minh OTP WhatsApp đã hết hạn. Vui lòng thực hiện lại.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'Mã OTP đã được gửi tới WhatsApp của bạn.',
  'Gagal memproses login WhatsApp.': 'Xử lý đăng nhập WhatsApp thất bại.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Số WhatsApp Trung Quốc (+86) phải bắt đầu bằng số 1 sau +86 (ví dụ: +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'Số WhatsApp Cộng hòa Dominica (+1) phải bắt đầu bằng mã vùng 809, 829 hoặc 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Vui lòng sử dụng xác minh OTP WhatsApp chính thức.',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Tải lên quá nhiều lần. Vui lòng thử lại sau ít phút.',
  'Format file tidak valid.': 'Định dạng tệp không hợp lệ.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Loại tệp phải là video hoặc hình ảnh được hỗ trợ.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'Dung lượng tệp vượt quá giới hạn tối đa 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'Dung lượng tệp video không hợp lệ hoặc bị trống.',
  'Ukuran satu klip video maksimal 250 MB.': 'Dung lượng mỗi đoạn video tối đa là 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'Không tìm thấy phiên tải video lên hoặc phiên đã hết hạn.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Bạn không có quyền truy cập vào phiên tải lên này.',
  'Offset potongan file tidak valid.': 'Vị trí phân đoạn tệp không hợp lệ.',
  'File unggahan sementara tidak ditemukan.': 'Không tìm thấy tệp tải lên tạm thời.',
  'File video kosong atau tidak terbaca.': 'Tệp video bị trống hoặc không thể đọc.',
  'File tidak valid atau gagal diproses.': 'Tệp không hợp lệ hoặc xử lý thất bại.',
  'File video tidak valid atau gagal diproses.': 'Tệp video không hợp lệ hoặc xử lý thất bại.',
  'File tidak mengandung stream video yang valid.': 'Tệp không chứa luồng video hợp lệ.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Tải lên quá nhiều đoạn video. Vui lòng đợi một lát.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.': 'Quá nhiều yêu cầu ghép video. Vui lòng đợi một lát.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Vui lòng chọn tối thiểu 2 và tối đa 20 video để ghép.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.': 'Không tìm thấy tác vụ ghép video hoặc đã hết hạn.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Bạn không có quyền truy cập vào tác vụ ghép video này.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Định dạng âm thanh không được hỗ trợ. Vui lòng dùng MP3, WAV, AAC, M4A hoặc OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Định dạng âm thanh không được hỗ trợ. Vui lòng dùng MP3, WAV, AAC, M4A, OGG, OPUS, FLAC hoặc AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Quá nhiều yêu cầu xuất video. Vui lòng đợi một lát.',
  'Video tidak ditemukan.': 'Không tìm thấy video.',
  'Video ini bersifat privat.': 'Video này đang ở chế độ riêng tư.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Bạn đăng bài quá nhanh. Vui lòng đợi một lát.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Vui lòng chọn hoặc quay video trước khi đăng.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Chỉ chủ sở hữu video mới có thể chỉnh sửa hoặc cài đặt quyền riêng tư cho video này.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Bạn chỉ có thể xóa video của chính mình.',
  'Video privat tidak dapat diunduh.': 'Không thể tải xuống video riêng tư.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'Nhà sáng tạo đã tắt tính năng tải xuống cho video này.',
  'Identitas pemilik video tidak ditemukan.': 'Không tìm thấy thông tin chủ sở hữu video.',
  'Identitas pemilik video (@username) tidak valid.': 'Tên người dùng chủ sở hữu video (@username) không hợp lệ.',
  'Video tidak dapat diunduh.': 'Không thể tải video này xuống.',
  'File sumber video tidak ditemukan di server.': 'Không tìm thấy tệp video nguồn trên máy chủ.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'Tài nguyên biểu tượng chính thức của JivLaw hiện không khả dụng.',
  'Nama folder koleksi wajib diisi.': 'Vui lòng nhập tên thư mục bộ sưu tập.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Đã tồn tại thư mục bộ sưu tập với tên này.',
  'Folder koleksi tidak ditemukan.': 'Không tìm thấy thư mục bộ sưu tập.',
  'ID video wajib disertakan.': 'Cần có mã ID video.',
  'Komentar tidak boleh kosong.': 'Bình luận không được để trống.',
  'Komentar dinonaktifkan oleh kreator.': 'Nhà sáng tạo đã tắt bình luận.',
  'Komentar tidak ditemukan.': 'Không tìm thấy bình luận.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Chỉ chủ sở hữu bình luận mới có thể chỉnh sửa.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Chỉ chủ sở hữu bình luận mới có thể xóa.',
  'Profil tidak ditemukan.': 'Không tìm thấy hồ sơ.',
  'Username minimal 3 karakter.': 'Tên người dùng phải có ít nhất 3 ký tự.',
  'Username sudah dipakai.': 'Tên người dùng này đã có người sử dụng.',
  'Pengguna tidak valid.': 'Người dùng không hợp lệ.',
  'Penerima tidak valid.': 'Người nhận không hợp lệ.',
  'Percakapan tidak ditemukan.': 'Không tìm thấy cuộc trò chuyện.',
  'Pesan tidak boleh kosong.': 'Tin nhắn không được để trống.',
  'Siaran tidak ditemukan.': 'Không tìm thấy buổi phát LIVE.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Chỉ chủ phòng mới có thể thay đổi cài đặt LIVE.',
  'Hanya host yang dapat mengakhiri siaran.': 'Chỉ chủ phòng mới có thể kết thúc buổi phát.',
  'Siaran tidak aktif.': 'Buổi phát này hiện không hoạt động.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Bạn đã bị chủ phòng chặn khỏi phòng LIVE này.',
  'Host menonaktifkan komentar untuk sementara.': 'Chủ phòng đã tạm thời tắt bình luận.',
  'Anda diblokir dari ruang LIVE ini.': 'Bạn đã bị chặn khỏi phòng LIVE này.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Không tìm thấy quà tặng ảo trong danh mục Magic Lex.',
  'Jumlah hadiah tidak valid.': 'Số lượng quà tặng không hợp lệ.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'Hiện tại chủ phòng chưa cho phép yêu cầu làm khách mời.',
  'Hanya host yang dapat mengatur tamu.': 'Chỉ chủ phòng mới có thể quản lý khách mời.',
  'Hanya host yang dapat memoderasi pengguna.': 'Chỉ chủ phòng mới có thể kiểm duyệt người dùng.',
  'Target pengguna tidak valid.': 'Người dùng mục tiêu không hợp lệ.',
  'Hanya host yang dapat mengatur mode PK.': 'Chỉ chủ phòng mới có thể điều chỉnh chế độ PK.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Số xu rút mô phỏng tối thiểu là 100 xu và không được vượt quá số dư.',
  'Keranjang belanja kosong.': 'Giỏ hàng đang trống.',
  'Produk tidak ditemukan.': 'Không tìm thấy sản phẩm.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Trình duyệt này không hỗ trợ truy cập camera MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Quyền truy cập máy ảnh hoặc micro bị từ chối. Vui lòng bật quyền máy ảnh trên trình duyệt của bạn.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Quyền truy cập máy ảnh hoặc micro bị từ chối. Vui lòng bật quyền trong cài đặt trình duyệt.',
  'Tidak ada perangkat kamera ditemukan.': 'Không tìm thấy thiết bị camera nào.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'Camera đang được ứng dụng khác sử dụng. Hãy đóng ứng dụng kia và thử lại.',
  'Gagal mengakses kamera.': 'Không thể truy cập camera.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Quyền truy cập camera và micro bị giới hạn bởi Preview hoặc trình duyệt. Hãy cấp quyền trong cài đặt trang web hoặc mở ứng dụng trực tiếp bằng trình duyệt trên thiết bị.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Quyền micro đã bị từ chối. Hãy bật cả quyền camera và micro trong cài đặt trình duyệt để bắt đầu phát LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'Quyền truy cập camera và micro yêu cầu kết nối HTTPS bảo mật.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Vui lòng bật quyền camera và micro trước khi bắt đầu phát LIVE.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Nhấn biểu tượng ổ khóa/quyền trên thanh địa chỉ trình duyệt và chọn Cho phép đối với Camera và Micro.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Trên Android: vào Cài đặt > Ứng dụng > Trình duyệt/JivLaw > Quyền, rồi bật Camera và Micro.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Nếu khung Google AI Studio Preview chặn quyền, hãy mở trực tiếp URL ứng dụng trong Chrome hoặc trình duyệt Android.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Đóng các ứng dụng khác đang dùng camera, sau đó nhấn nút bên dưới để kích hoạt.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Đảm bảo thiết bị có camera và micro hoạt động, sau đó nhấn nút bên dưới để thử lại.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Sau khi bật quyền, nhấn nút bên dưới để mở camera và micro trực tiếp.',
  'Video gagal dimuat': 'Tải video thất bại',
  'MediaRecorder canvas tidak didukung': 'Thiết bị này không hỗ trợ ghi hình canvas',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'Đã ghi nhận mô phỏng DEMO. Giao dịch tiền thật yêu cầu tích hợp cổng thanh toán chính thức.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Đơn hàng được lưu với trạng thái chờ cấu hình Cổng thanh toán (không xử lý thanh toán giả).',
  'Memeriksa metadata seluruh video...': 'Đang kiểm tra siêu dữ liệu của tất cả video...',
  'Penggabungan gagal': 'Ghép video thất bại',
  'Gagal menggabungkan video.': 'Không thể ghép video.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Một trong các tệp không có luồng video hợp lệ.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Tất cả các đoạn phải có URL video hợp lệ trước khi ghép.',
  'Menyatukan seluruh video & audio...': 'Đang hợp nhất toàn bộ video & âm thanh...',
  'Menerapkan transisi halus & menyatukan audio...': 'Đang áp dụng chuyển cảnh mượt & hợp nhất âm thanh...',
  'Video gabungan siap diputar & diposting!': 'Video đã ghép xong, sẵn sàng để phát & đăng tải!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Định dạng âm thanh phải là MP3, WAV, AAC, M4A hoặc OGG.',
  'Unggahan audio dibatalkan.': 'Đã hủy tải âm thanh lên.',
  'Gagal membaca file audio pribadi.': 'Không thể đọc tệp âm thanh cá nhân.',
  'Gagal menyimpan audio pribadi sementara.': 'Không thể lưu tạm tệp âm thanh cá nhân.',
  'File audio kosong.': 'Tệp âm thanh bị trống.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.': 'Quá nhiều yêu cầu ghép âm thanh. Vui lòng đợi một lát.',
  'URL video wajib disertakan.': 'Cần phải có URL video.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'Quyền truy cập vào tệp âm thanh cá nhân không hợp lệ hoặc đã hết hạn.',
  'Token atau API Key wajib diisi.': 'Vui lòng nhập Token hoặc Khóa API.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Vui lòng nhập Token Fonnte trước.',
  'Masukkan API Key Translator terlebih dahulu.': 'Vui lòng nhập Khóa API Dịch thuật trước.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Không thể kết nối tới máy chủ Fonnte API. Hãy kiểm tra kết nối mạng.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Không thể kết nối tới dịch vụ Translation API. Hãy kiểm tra kết nối mạng.',
  'API Key Translator belum dikonfigurasi.': 'Khóa API Dịch thuật chưa được cấu hình.',
  'API Key Translator belum terhubung.': 'Khóa API Dịch thuật chưa được kết nối.',
  'API Key Translator belum disimpan di Pengaturan API.': 'Khóa API Dịch thuật chưa được lưu trong Cài đặt API.',
  'Teks caption tidak boleh kosong.': 'Nội dung chú thích không được để trống.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Vui lòng nhập văn bản cần dịch.',
  'Gagal menerjemahkan.': 'Dịch thất bại.',
  'Terjemahan gagal melalui DeepL API.': 'Dịch qua DeepL API thất bại.',
  'Terjemahan gagal melalui Translation API.': 'Dịch qua Translation API thất bại.',
  'Gagal menghubungi layanan Translation API.': 'Không thể kết nối tới dịch vụ Translation API.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Quản trị viên chưa cấu hình Token Fonnte trong Cài đặt API.',
  'Token Fonnte tidak boleh kosong.': 'Token Fonnte không được để trống.',
  'Berhasil disimpan dan terverifikasi.': 'Đã lưu và xác thực thành công.',
  'Token berhasil dihapus.': 'Đã xóa token thành công.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Đã gửi tin nhắn WhatsApp qua Fonnte thành công.',
  'Permintaan tidak valid.': 'Yêu cầu không hợp lệ.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Không tìm thấy tệp video được chia sẻ hoặc liên kết đã hết hạn.',
  'File bagikan tidak ditemukan.': 'Không tìm thấy tệp chia sẻ.',
  'File bagikan sudah dihapus.': 'Tệp chia sẻ đã bị xóa.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'Video này đang được tải lên. Vui lòng đợi đến khi hoàn tất.',
  'File video yang diunggah kosong atau rusak.': 'Tệp video được tải lên bị trống hoặc bị lỗi.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Không thể xác minh URL video trên bộ nhớ đám mây.',
  'Format alamat video tidak didukung.': 'Định dạng địa chỉ video không được hỗ trợ.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Không tìm thấy tệp video cục bộ để tải lên Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'Tệp video bị trống và không thể tải lên.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Hồ sơ người dùng Supabase chưa được liên kết để lưu bài đăng.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'Biến SUPABASE_SERVICE_ROLE_KEY chưa được cấu hình trên máy chủ.',
};

const EXACT_ERROR_BN: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'এই কাজটি করতে অনুগ্রহ করে প্রথমে লগইন করুন।',
  'Akses ditolak: panel ini khusus Admin.': 'অ্যাক্সেস অস্বীকৃত: এই প্যানেলটি শুধুমাত্র অ্যাডমিনদের জন্য।',
  'Email, username, dan password wajib diisi.': 'ইমেইল, ইউজারনেম এবং পাসওয়ার্ড অবশ্যই দিতে হবে।',
  'Password minimal 6 karakter.': 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
  'Username minimal 3 karakter huruf/angka.': 'ইউজারনেম কমপক্ষে ৩টি অক্ষর বা সংখ্যার হতে হবে।',
  'Email sudah terdaftar.': 'এই ইমেইলটি ইতোমধ্যেই নিবন্ধিত।',
  'Username sudah digunakan.': 'এই ইউজারনেমটি ইতোমধ্যেই ব্যবহৃত হচ্ছে।',
  'Email dan password wajib diisi.': 'ইমেইল এবং পাসওয়ার্ড অবশ্যই দিতে হবে।',
  'Email atau password tidak sesuai.': 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।',
  'Kode verifikasi tidak cocok.': 'যাচাইকরণ কোডটি মেলেনি।',
  'Akun dengan email tersebut tidak ditemukan.': 'এই ইমেইল ঠিকানার সাথে যুক্ত কোনো অ্যাকাউন্ট পাওয়া যায়নি।',
  'Kode reset password telah dibuat.': 'পাসওয়ার্ড রিসেট কোড তৈরি হয়েছে।',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'ইমেইল, রিসেট কোড এবং নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) অবশ্যই দিতে হবে।',
  'Kode reset tidak valid.': 'রিসেট কোডটি সঠিক নয়।',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'পাসওয়ার্ড সফলভাবে আপডেট হয়েছে। অনুগ্রহ করে আবার লগইন করুন।',
  'Sesi tidak aktif.': 'সেশন সক্রিয় নয়। অনুগ্রহ করে আবার লগইন করুন।',
  'Sesi kedaluwarsa.': 'সেশনের মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার লগইন করুন।',
  'Refresh token wajib disertakan.': 'রিফ্রেশ টোকেন অবশ্যই প্রদান করতে হবে।',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'রিফ্রেশ সেশন অবৈধ বা মেয়াদোত্তীর্ণ। অনুগ্রহ করে আবার লগইন করুন।',
  'Token sesi Supabase wajib disertakan.': 'Supabase সেশন টোকেন অবশ্যই প্রদান করতে হবে।',
  'Konfigurasi Supabase belum aktif di server.': 'সার্ভারে Supabase কনফিগারেশন এখনো সক্রিয় করা হয়নি।',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Supabase সেশন অবৈধ বা মেয়াদোত্তীর্ণ।',
  'Identitas pengguna Supabase tidak ditemukan.': 'Supabase ব্যবহারকারীর পরিচয় পাওয়া যায়নি।',
  'Koneksi ke server Supabase gagal sementara.': 'Supabase সার্ভারের সাথে সংযোগ সাময়িকভাবে ব্যর্থ হয়েছে।',
  'Nomor WhatsApp tidak valid.': 'WhatsApp নম্বরটি সঠিক নয়।',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'অনেকবার OTP অনুরোধ করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'এই WhatsApp নম্বরটি ইতোমধ্যেই নিবন্ধিত। অনুগ্রহ করে WhatsApp দিয়ে লগইন ব্যবহার করুন।',
  'Masukkan 6 digit kode OTP.': 'অনুগ্রহ করে ৬ সংখ্যার OTP কোড লিখুন।',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'OTP কোডটি পাওয়া যায়নি বা মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার OTP পাঠান।',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'OTP কোডের মেয়াদ শেষ হয়ে গেছে (৫ মিনিট পর্যন্ত বৈধ)। অনুগ্রহ করে আবার OTP পাঠান।',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'OTP চেষ্টার সীমা পূর্ণ হয়েছে (সর্বোচ্চ ৫ বার)। অনুগ্রহ করে নতুন OTP কোড চান।',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'ভুল OTP দেওয়ার চেষ্টা অনেক বেশি হয়েছে (সর্বোচ্চ ৫ বার)। অনুগ্রহ করে নতুন OTP পাঠান।',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'WhatsApp OTP যাচাইয়ের মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'আপনার WhatsApp-এ OTP কোড সফলভাবে পাঠানো হয়েছে।',
  'Gagal memproses login WhatsApp.': 'WhatsApp লগইন প্রক্রিয়া সম্পন্ন করতে ব্যর্থ হয়েছে।',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'চীনের WhatsApp নম্বর (+86) এর পরে 1 দিয়ে শুরু হতে হবে (যেমন: +86 13800138000)।',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'ডোমিনিকান প্রজাতন্ত্রের WhatsApp নম্বর (+1) 809, 829 বা 849 এরিয়া কোড দিয়ে শুরু হতে হবে।',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'অনুগ্রহ করে অফিশিয়াল WhatsApp OTP যাচাইকরণ ব্যবহার করুন।',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'অনেক বেশি আপলোড হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
  'Format file tidak valid.': 'ফাইলের ফরম্যাট সঠিক নয়।',
  'Tipe file harus berupa video atau gambar yang didukung.': 'ফাইলটি অবশ্যই সমর্থিত ভিডিও বা ছবি হতে হবে।',
  'Ukuran file melebihi batas maksimum 50 MB.': 'ফাইলের আকার সর্বোচ্চ ৫০ MB সীমা অতিক্রম করেছে।',
  'Ukuran file video tidak valid atau kosong.': 'ভিডিও ফাইলের আকার অবৈধ বা খালি।',
  'Ukuran satu klip video maksimal 250 MB.': 'প্রতিটি ভিডিও ক্লিপের সর্বোচ্চ আকার ২৫০ MB।',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.': 'ভিডিও আপলোড সেশন পাওয়া যায়নি বা মেয়াদ শেষ হয়েছে।',
  'Tidak memiliki akses ke sesi unggahan ini.': 'এই আপলোড সেশনে আপনার অ্যাক্সেস নেই।',
  'Offset potongan file tidak valid.': 'ফাইল অংশের অফসেট সঠিক নয়।',
  'File unggahan sementara tidak ditemukan.': 'অস্থায়ী আপলোড ফাইল পাওয়া যায়নি।',
  'File video kosong atau tidak terbaca.': 'ভিডিও ফাইলটি খালি বা পড়া যাচ্ছে না।',
  'File tidak valid atau gagal diproses.': 'ফাইলটি অবৈধ বা প্রক্রিয়া করতে ব্যর্থ হয়েছে।',
  'File video tidak valid atau gagal diproses.': 'ভিডিও ফাইলটি অবৈধ বা প্রক্রিয়া করতে ব্যর্থ হয়েছে।',
  'File tidak mengandung stream video yang valid.': 'ফাইলটিতে কোনো বৈধ ভিডিও স্ট্রিম নেই।',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'অনেক বেশি ক্লিপ আপলোড করা হয়েছে। অনুগ্রহ করে একটু অপেক্ষা করুন।',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.':
    'অনেক বেশি ভিডিও একত্রিত করার অনুরোধ করা হয়েছে। একটু অপেক্ষা করুন।',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'একত্রিত করতে কমপক্ষে ২টি এবং সর্বোচ্চ ২০টি ভিডিও নির্বাচন করুন।',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.':
    'ভিডিও একত্রিত করার কাজটি পাওয়া যায়নি বা মেয়াদ শেষ হয়েছে।',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'এই ভিডিও একত্রিত করার কাজে আপনার অ্যাক্সেস নেই।',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'অডিও ফরম্যাট সমর্থিত নয়। অনুগ্রহ করে MP3, WAV, AAC, M4A বা OGG ব্যবহার করুন।',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'অডিও ফরম্যাট সমর্থিত নয়। অনুগ্রহ করে MP3, WAV, AAC, M4A, OGG, OPUS, FLAC বা AMR ব্যবহার করুন।',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'অনেক বেশি ভিডিও এক্সপোর্ট অনুরোধ করা হয়েছে। একটু অপেক্ষা করুন।',
  'Video tidak ditemukan.': 'ভিডিওটি পাওয়া যায়নি।',
  'Video ini bersifat privat.': 'এই ভিডিওটি ব্যক্তিগত।',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'আপনি খুব দ্রুত পোস্ট করছেন। অনুগ্রহ করে একটু অপেক্ষা করুন।',
  'Video wajib dipilih atau direkam sebelum memposting.': 'পোস্ট করার আগে অবশ্যই একটি ভিডিও নির্বাচন বা রেকর্ড করতে হবে।',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'শুধুমাত্র ভিডিওর মালিক এই ভিডিওটি সম্পাদনা করতে বা প্রাইভেসি পরিবর্তন করতে পারবেন।',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'আপনি শুধুমাত্র আপনার নিজের ভিডিও মুছে ফেলতে পারবেন।',
  'Video privat tidak dapat diunduh.': 'ব্যক্তিগত ভিডিও ডাউনলোড করা যাবে না।',
  'Kreator menonaktifkan unduhan untuk video ini.': 'নির্মাতা এই ভিডিওর ডাউনলোড বন্ধ করে রেখেছেন।',
  'Identitas pemilik video tidak ditemukan.': 'ভিডিওর মালিকের তথ্য পাওয়া যায়নি।',
  'Identitas pemilik video (@username) tidak valid.': 'ভিডিওর মালিকের পরিচয় (@username) সঠিক নয়।',
  'Video tidak dapat diunduh.': 'এই ভিডিওটি ডাউনলোড করা যাচ্ছে না।',
  'File sumber video tidak ditemukan di server.': 'সার্ভারে মূল ভিডিও ফাইলটি পাওয়া যায়নি।',
  'Aset ikon resmi JivLaw tidak tersedia.': 'JivLaw-এর অফিশিয়াল আইকন রিসোর্স বর্তমানে উপলব্ধ নয়।',
  'Nama folder koleksi wajib diisi.': 'সংগ্রহ ফোল্ডারের নাম অবশ্যই দিতে হবে।',
  'Folder koleksi dengan nama tersebut sudah ada.': 'এই নামে একটি সংগ্রহ ফোল্ডার ইতোমধ্যেই রয়েছে।',
  'Folder koleksi tidak ditemukan.': 'সংগ্রহ ফোল্ডার পাওয়া যায়নি।',
  'ID video wajib disertakan.': 'ভিডিও ID অবশ্যই প্রদান করতে হবে।',
  'Komentar tidak boleh kosong.': 'মন্তব্য খালি রাখা যাবে না।',
  'Komentar dinonaktifkan oleh kreator.': 'নির্মাতা মন্তব্য বন্ধ করে দিয়েছেন।',
  'Komentar tidak ditemukan.': 'মন্তব্য পাওয়া যায়নি।',
  'Hanya pemilik komentar yang dapat mengedit.': 'শুধুমাত্র মন্তব্যের মালিক এটি সম্পাদনা করতে পারবেন।',
  'Hanya pemilik komentar yang dapat menghapus.': 'শুধুমাত্র মন্তব্যের মালিক এটি মুছে ফেলতে পারবেন।',
  'Profil tidak ditemukan.': 'প্রোফাইল পাওয়া যায়নি।',
  'Username minimal 3 karakter.': 'ইউজারনেম কমপক্ষে ৩ অক্ষরের হতে হবে।',
  'Username sudah dipakai.': 'এই ইউজারনেমটি ইতোমধ্যেই ব্যবহৃত হচ্ছে।',
  'Pengguna tidak valid.': 'ব্যবহারকারী সঠিক নয়।',
  'Penerima tidak valid.': 'প্রাপক সঠিক নয়।',
  'Percakapan tidak ditemukan.': 'কথোপকথন পাওয়া যায়নি।',
  'Pesan tidak boleh kosong.': 'বার্তা খালি রাখা যাবে না।',
  'Siaran tidak ditemukan.': 'LIVE সম্প্রচার পাওয়া যায়নি।',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'শুধুমাত্র হোস্ট LIVE সেটিংস পরিবর্তন করতে পারবেন।',
  'Hanya host yang dapat mengakhiri siaran.': 'শুধুমাত্র হোস্ট সম্প্রচার শেষ করতে পারবেন।',
  'Siaran tidak aktif.': 'এই সম্প্রচারটি এখন সক্রিয় নয়।',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'হোস্ট আপনাকে এই LIVE রুম থেকে ব্লক করেছেন।',
  'Host menonaktifkan komentar untuk sementara.': 'হোস্ট সাময়িকভাবে মন্তব্য বন্ধ করেছেন।',
  'Anda diblokir dari ruang LIVE ini.': 'আপনাকে এই LIVE রুম থেকে ব্লক করা হয়েছে।',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Magic Lex ক্যাটালগে ভার্চুয়াল উপহার পাওয়া যায়নি।',
  'Jumlah hadiah tidak valid.': 'উপহারের পরিমাণ সঠিক নয়।',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'হোস্ট এই মুহূর্তে অতিথি হওয়ার অনুরোধ অনুমোদন করছেন না।',
  'Hanya host yang dapat mengatur tamu.': 'শুধুমাত্র হোস্ট অতিথি পরিচালনা করতে পারবেন।',
  'Hanya host yang dapat memoderasi pengguna.': 'শুধুমাত্র হোস্ট ব্যবহারকারীদের নিয়ন্ত্রণ করতে পারবেন।',
  'Target pengguna tidak valid.': 'নির্বাচিত ব্যবহারকারী সঠিক নয়।',
  'Hanya host yang dapat mengatur mode PK.': 'শুধুমাত্র হোস্ট PK মোড পরিচালনা করতে পারবেন।',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'সিমুলেশন উত্তোলনের ন্যূনতম পরিমাণ ১০০ কয়েন এবং ব্যালেন্সের বেশি হওয়া যাবে না।',
  'Keranjang belanja kosong.': 'শপিং কার্ট খালি।',
  'Produk tidak ditemukan.': 'পণ্যটি পাওয়া যায়নি।',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'এই ব্রাউজারটি MediaDevices ক্যামেরা অ্যাক্সেস সমর্থন করে না।',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'ক্যামেরা বা মাইক্রোফোনের অনুমতি প্রত্যাখ্যান করা হয়েছে। আপনার ব্রাউজারে ক্যামেরার অনুমতি চালু করুন।',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'ক্যামেরা বা মাইক্রোফোনের অনুমতি প্রত্যাখ্যান করা হয়েছে। আপনার ব্রাউজার সেটিংস থেকে অনুমতি চালু করুন।',
  'Tidak ada perangkat kamera ditemukan.': 'কোনো ক্যামেরা ডিভাইস পাওয়া যায়নি।',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'ক্যামেরাটি অন্য কোনো অ্যাপ ব্যবহার করছে। অন্য অ্যাপটি বন্ধ করে আবার চেষ্টা করুন।',
  'Gagal mengakses kamera.': 'ক্যামেরা অ্যাক্সেস করা যায়নি।',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'প্রিভিউ বা ব্রাউজারের অনুমতির কারণে ক্যামেরা ও মাইক্রোফোন অ্যাক্সেস সীমিত হয়েছে। সাইট সেটিংসে অনুমতি দিন অথবা ডিভাইসের ব্রাউজারে সরাসরি খুলুন।',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'মাইক্রোফোনের অনুমতি প্রত্যাখ্যান করা হয়েছে। LIVE শুরু করতে ব্রাউজার সেটিংস থেকে ক্যামেরা ও মাইক্রোফোন উভয়ের অনুমতি চালু করুন।',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'ক্যামেরা ও মাইক্রোফোন ব্যবহারের জন্য নিরাপদ HTTPS সংযোগ প্রয়োজন।',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'LIVE সম্প্রচার শুরু করার আগে অনুগ্রহ করে ক্যামেরা ও মাইক্রোফোনের অনুমতি চালু করুন।',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. ব্রাউজারের অ্যাড্রেস বারে তালা/অনুমতি আইকনে ট্যাপ করে ক্যামেরা ও মাইক্রোফোনের অনুমতি দিন।',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Android-এ: Settings > Apps > Browser/JivLaw > Permissions খুলে Camera ও Microphone চালু করুন।',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Google AI Studio Preview ফ্রেম অনুমতি আটকালে, সরাসরি Chrome বা Android ব্রাউজারে অ্যাপ URL খুলুন।',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. ক্যামেরা ব্যবহার করছে এমন অন্য অ্যাপ বন্ধ করে নিচের বাটনে ট্যাপ করুন।',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. আপনার ডিভাইসে সক্রিয় ক্যামেরা ও মাইক্রোফোন রয়েছে কিনা নিশ্চিত করে নিচে আবার চেষ্টা করুন।',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. অনুমতি চালু করার পর, লাইভ ক্যামেরা ও মাইক্রোফোন চালু করতে নিচের বাটনে ট্যাপ করুন।',
  'Video gagal dimuat': 'ভিডিও লোড করতে ব্যর্থ হয়েছে',
  'MediaRecorder canvas tidak didukung': 'এই ডিভাইসে ক্যানভাস রেকর্ডিং সমর্থিত নয়',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'DEMO সিমুলেশন সংরক্ষিত হয়েছে। আসল টাকার লেনদেনের জন্য অফিশিয়াল পেমেন্ট গেটওয়ে ইন্টিগ্রেশন প্রয়োজন।',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'অর্ডারটি পেমেন্ট গেটওয়ে কনফিগারেশনের অপেক্ষায় সংরক্ষিত হয়েছে (কোনো ভুয়া পেমেন্ট করা হয়নি)।',
  'Memeriksa metadata seluruh video...': 'সব ভিডিওর মেটাডাটা যাচাই করা হচ্ছে...',
  'Penggabungan gagal': 'ভিডিও একত্রিত করা ব্যর্থ হয়েছে',
  'Gagal menggabungkan video.': 'ভিডিও একত্রিত করা যায়নি।',
  'Salah satu file tidak memiliki stream video yang valid.': 'একটি ফাইলে বৈধ ভিডিও স্ট্রিম নেই।',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'একত্রিত করার আগে সব ক্লিপের বৈধ ভিডিও URL থাকতে হবে।',
  'Menyatukan seluruh video & audio...': 'সব ভিডিও ও অডিও একত্রিত করা হচ্ছে...',
  'Menerapkan transisi halus & menyatukan audio...': 'মসৃণ ট্রানজিশন প্রয়োগ ও অডিও যুক্ত করা হচ্ছে...',
  'Video gabungan siap diputar & diposting!': 'একত্রিত ভিডিও চালানো এবং পোস্ট করার জন্য প্রস্তুত!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'অডিও ফরম্যাট অবশ্যই MP3, WAV, AAC, M4A বা OGG হতে হবে।',
  'Unggahan audio dibatalkan.': 'অডিও আপলোড বাতিল করা হয়েছে।',
  'Gagal membaca file audio pribadi.': 'ব্যক্তিগত অডিও ফাইল পড়া যায়নি।',
  'Gagal menyimpan audio pribadi sementara.': 'অস্থায়ী ব্যক্তিগত অডিও সংরক্ষণ করা যায়নি।',
  'File audio kosong.': 'অডিও ফাইলটি খালি।',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.':
    'অনেক বেশি অডিও যুক্ত করার অনুরোধ করা হয়েছে। একটু অপেক্ষা করুন।',
  'URL video wajib disertakan.': 'ভিডিও URL অবশ্যই প্রদান করতে হবে।',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'ব্যক্তিগত অডিও ফাইলের অ্যাক্সেস অবৈধ বা মেয়াদ শেষ হয়েছে।',
  'Token atau API Key wajib diisi.': 'টোকেন বা API Key অবশ্যই পূরণ করতে হবে।',
  'Masukkan Token Fonnte terlebih dahulu.': 'অনুগ্রহ করে প্রথমে Fonnte টোকেন লিখুন।',
  'Masukkan API Key Translator terlebih dahulu.': 'অনুগ্রহ করে প্রথমে অনুবাদ API Key লিখুন।',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Fonnte API সার্ভারের সাথে যোগাযোগ করা যায়নি। আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন।',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Translation API সেবার সাথে যোগাযোগ করা যায়নি। আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন।',
  'API Key Translator belum dikonfigurasi.': 'অনুবাদ API Key এখনো কনফিগার করা হয়নি।',
  'API Key Translator belum terhubung.': 'অনুবাদ API Key এখনো সংযুক্ত হয়নি।',
  'API Key Translator belum disimpan di Pengaturan API.': 'API সেটিংসে অনুবাদ API Key এখনো সংরক্ষণ করা হয়নি।',
  'Teks caption tidak boleh kosong.': 'ক্যাপশনের লেখা খালি রাখা যাবে না।',
  'Teks yang akan diterjemahkan wajib diisi.': 'অনুবাদ করার জন্য লেখা অবশ্যই দিতে হবে।',
  'Gagal menerjemahkan.': 'অনুবাদ করতে ব্যর্থ হয়েছে।',
  'Terjemahan gagal melalui DeepL API.': 'DeepL API-এর মাধ্যমে অনুবাদ ব্যর্থ হয়েছে।',
  'Terjemahan gagal melalui Translation API.': 'Translation API-এর মাধ্যমে অনুবাদ ব্যর্থ হয়েছে।',
  'Gagal menghubungi layanan Translation API.': 'Translation API সেবার সাথে যোগাযোগ করা যায়নি।',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'অ্যাডমিনিস্ট্রেটর API সেটিংসে এখনো Fonnte টোকেন কনফিগার করেননি।',
  'Token Fonnte tidak boleh kosong.': 'Fonnte টোকেন খালি রাখা যাবে না।',
  'Berhasil disimpan dan terverifikasi.': 'সফলভাবে সংরক্ষিত ও যাচাইকৃত হয়েছে।',
  'Token berhasil dihapus.': 'টোকেন সফলভাবে মুছে ফেলা হয়েছে।',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Fonnte-এর মাধ্যমে WhatsApp বার্তা সফলভাবে পাঠানো হয়েছে।',
  'Permintaan tidak valid.': 'অনুরোধটি সঠিক নয়।',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'শেয়ার করা ভিডিও ফাইলটি পাওয়া যায়নি বা মেয়াদ শেষ হয়েছে।',
  'File bagikan tidak ditemukan.': 'শেয়ার ফাইল পাওয়া যায়নি।',
  'File bagikan sudah dihapus.': 'শেয়ার ফাইলটি মুছে ফেলা হয়েছে।',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'এই ভিডিওটির আপলোড চলছে। অনুগ্রহ করে সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন।',
  'File video yang diunggah kosong atau rusak.': 'আপলোড করা ভিডিও ফাইলটি খালি বা ক্ষতিগ্রস্ত।',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'ক্লাউড স্টোরেজে ভিডিও URL যাচাই করা যায়নি।',
  'Format alamat video tidak didukung.': 'ভিডিও ঠিকানার ফরম্যাট সমর্থিত নয়।',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Supabase Storage-এ আপলোড করার জন্য স্থানীয় ভিডিও ফাইল পাওয়া যায়নি।',
  'File video kosong dan tidak dapat diunggah.': 'ভিডিও ফাইলটি খালি এবং আপলোড করা যাবে না।',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'পোস্ট সংরক্ষণের জন্য Supabase-এ ব্যবহারকারীর প্রোফাইল এখনো সংযুক্ত হয়নি।',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'সার্ভারে SUPABASE_SERVICE_ROLE_KEY এখনো কনফিগার করা হয়নি।',
};

const EXACT_ERROR_MS: Record<string, string> = {
  'Silakan masuk terlebih dahulu untuk melakukan tindakan ini.': 'Sila log masuk terlebih dahulu untuk melakukan tindakan ini.',
  'Akses ditolak: panel ini khusus Admin.': 'Akses ditolak: panel ini khusus untuk Admin.',
  'Email, username, dan password wajib diisi.': 'E-mel, nama pengguna, dan kata laluan wajib diisi.',
  'Password minimal 6 karakter.': 'Kata laluan mestilah sekurang-kurangnya 6 aksara.',
  'Username minimal 3 karakter huruf/angka.': 'Nama pengguna mestilah sekurang-kurangnya 3 aksara huruf atau nombor.',
  'Email sudah terdaftar.': 'E-mel ini sudah didaftarkan.',
  'Username sudah digunakan.': 'Nama pengguna ini sudah digunakan.',
  'Email dan password wajib diisi.': 'E-mel dan kata laluan wajib diisi.',
  'Email atau password tidak sesuai.': 'E-mel atau kata laluan tidak sepadan.',
  'Kode verifikasi tidak cocok.': 'Kod pengesahan tidak sepadan.',
  'Akun dengan email tersebut tidak ditemukan.': 'Akaun dengan e-mel tersebut tidak ditemui.',
  'Kode reset password telah dibuat.': 'Kod tetapan semula kata laluan telah dijana.',
  'Email, kode reset, dan password baru (min. 6 karakter) wajib diisi.':
    'E-mel, kod tetapan semula, dan kata laluan baharu (min. 6 aksara) wajib diisi.',
  'Kode reset tidak valid.': 'Kod tetapan semula tidak sah.',
  'Password berhasil diperbarui. Silakan masuk kembali.': 'Kata laluan berjaya dikemas kini. Sila log masuk semula.',
  'Sesi tidak aktif.': 'Sesi tidak aktif. Sila log masuk semula.',
  'Sesi kedaluwarsa.': 'Sesi telah tamat tempoh. Sila log masuk semula.',
  'Refresh token wajib disertakan.': 'Token segar semula wajib disertakan.',
  'Sesi refresh tidak valid atau telah kedaluwarsa. Silakan masuk kembali.':
    'Sesi segar semula tidak sah atau telah tamat tempoh. Sila log masuk semula.',
  'Token sesi Supabase wajib disertakan.': 'Token sesi Supabase wajib disertakan.',
  'Konfigurasi Supabase belum aktif di server.': 'Konfigurasi Supabase belum aktif di pelayan.',
  'Sesi Supabase tidak valid atau kedaluwarsa.': 'Sesi Supabase tidak sah atau telah tamat tempoh.',
  'Identitas pengguna Supabase tidak ditemukan.': 'Identiti pengguna Supabase tidak ditemui.',
  'Koneksi ke server Supabase gagal sementara.': 'Sambungan ke pelayan Supabase gagal buat sementara waktu.',
  'Nomor WhatsApp tidak valid.': 'Nombor WhatsApp tidak sah.',
  'Terlalu banyak permintaan OTP. Silakan tunggu sebentar.': 'Terlalu banyak permintaan OTP. Sila tunggu sebentar.',
  'Nomor WhatsApp sudah terdaftar. Silakan gunakan Masuk dengan WhatsApp.':
    'Nombor WhatsApp sudah berdaftar. Sila gunakan Log Masuk dengan WhatsApp.',
  'Masukkan 6 digit kode OTP.': 'Masukkan kod OTP 6 digit.',
  'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang OTP.':
    'Kod OTP tidak ditemui atau telah tamat tempoh. Sila hantar semula OTP.',
  'Kode OTP sudah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang OTP.':
    'Kod OTP telah tamat tempoh (sah 5 minit). Sila hantar semula OTP.',
  'Batas percobaan OTP tercapai (maks. 5 kali). Silakan minta kode OTP baru.':
    'Had cubaan OTP telah dicapai (maks. 5 kali). Sila minta kod OTP baharu.',
  'Terlalu banyak percobaan OTP salah (maks. 5 kali). Silakan kirim ulang OTP baru.':
    'Terlalu banyak cubaan OTP salah (maks. 5 kali). Sila hantar semula OTP baharu.',
  'Verifikasi OTP WhatsApp sudah kedaluwarsa. Silakan ulangi.':
    'Pengesahan OTP WhatsApp telah tamat tempoh. Sila ulangi semula.',
  'Kode OTP berhasil dikirim ke WhatsApp Anda.': 'Kod OTP berjaya dihantar ke WhatsApp anda.',
  'Gagal memproses login WhatsApp.': 'Gagal memproses log masuk WhatsApp.',
  'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).':
    'Nombor WhatsApp China (+86) mesti bermula dengan angka 1 selepas +86 (contoh: +86 13800138000).',
  'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.':
    'Nombor WhatsApp Republik Dominika (+1) mesti bermula dengan kod kawasan 809, 829, atau 849.',
  'Gunakan verifikasi OTP WhatsApp resmi (/api/auth/whatsapp/send-otp & verify-otp).':
    'Gunakan pengesahan OTP WhatsApp rasmi (/api/auth/whatsapp/send-otp & verify-otp).',
  'Terlalu banyak unggahan. Coba lagi sebentar.': 'Terlalu banyak muat naik. Cuba lagi sebentar lagi.',
  'Format file tidak valid.': 'Format fail tidak sah.',
  'Tipe file harus berupa video atau gambar yang didukung.': 'Jenis fail mestilah video atau gambar yang disokong.',
  'Ukuran file melebihi batas maksimum 50 MB.': 'Saiz fail melebihi had maksimum 50 MB.',
  'Ukuran file video tidak valid atau kosong.': 'Saiz fail video tidak sah atau kosong.',
  'Ukuran satu klip video maksimal 250 MB.': 'Saiz satu klip video maksimum 250 MB.',
  'Sesi unggahan video tidak ditemukan atau sudah kedaluwarsa.':
    'Sesi muat naik video tidak ditemui atau telah tamat tempoh.',
  'Tidak memiliki akses ke sesi unggahan ini.': 'Tiada akses ke sesi muat naik ini.',
  'Offset potongan file tidak valid.': 'Ofset bahagian fail tidak sah.',
  'File unggahan sementara tidak ditemukan.': 'Fail muat naik sementara tidak ditemui.',
  'File video kosong atau tidak terbaca.': 'Fail video kosong atau tidak dapat dibaca.',
  'File tidak valid atau gagal diproses.': 'Fail tidak sah atau gagal diproses.',
  'File video tidak valid atau gagal diproses.': 'Fail video tidak sah atau gagal diproses.',
  'File tidak mengandung stream video yang valid.': 'Fail tidak mengandungi strim video yang sah.',
  'Terlalu banyak unggahan klip. Mohon tunggu sebentar.': 'Terlalu banyak muat naik klip. Sila tunggu sebentar.',
  'Terlalu banyak permintaan penggabungan video. Tunggu sebentar.':
    'Terlalu banyak permintaan penggabungan video. Sila tunggu sebentar.',
  'Pilih minimal 2 dan maksimal 20 video untuk digabungkan.': 'Pilih sekurang-kurangnya 2 dan maksimum 20 video untuk digabungkan.',
  'Tugas penggabungan video tidak ditemukan atau sudah kedaluwarsa.':
    'Tugas penggabungan video tidak ditemui atau telah tamat tempoh.',
  'Tidak memiliki akses ke tugas penggabungan video ini.': 'Tiada akses ke tugas penggabungan video ini.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, atau OGG.':
    'Format audio tidak disokong. Gunakan MP3, WAV, AAC, M4A, atau OGG.',
  'Format audio tidak didukung. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.':
    'Format audio tidak disokong. Gunakan MP3, WAV, AAC, M4A, OGG, OPUS, FLAC, atau AMR.',
  'Terlalu banyak permintaan ekspor video. Tunggu sebentar.': 'Terlalu banyak permintaan eksport video. Sila tunggu sebentar.',
  'Video tidak ditemukan.': 'Video tidak ditemui.',
  'Video ini bersifat privat.': 'Video ini bersifat peribadi.',
  'Terlalu cepat memposting. Mohon tunggu sebentar.': 'Terlalu cepat menyiarkan. Sila tunggu sebentar.',
  'Video wajib dipilih atau direkam sebelum memposting.': 'Video wajib dipilih atau dirakam sebelum menyiarkan.',
  'Hanya pemilik video yang dapat mengedit atau mengatur privasi video ini.':
    'Hanya pemilik video yang boleh menyunting atau menetapkan privasi video ini.',
  'Kamu hanya dapat menghapus video milikmu sendiri.': 'Anda hanya boleh memadamkan video milik anda sendiri.',
  'Video privat tidak dapat diunduh.': 'Video peribadi tidak boleh dimuat turun.',
  'Kreator menonaktifkan unduhan untuk video ini.': 'Pencipta menyahaktifkan muat turun untuk video ini.',
  'Identitas pemilik video tidak ditemukan.': 'Identiti pemilik video tidak ditemui.',
  'Identitas pemilik video (@username) tidak valid.': 'Identiti pemilik video (@username) tidak sah.',
  'Video tidak dapat diunduh.': 'Video tidak dapat dimuat turun.',
  'File sumber video tidak ditemukan di server.': 'Fail sumber video tidak ditemui di pelayan.',
  'Aset ikon resmi JivLaw tidak tersedia.': 'Aset ikon rasmi JivLaw tidak tersedia.',
  'Nama folder koleksi wajib diisi.': 'Nama folder koleksi wajib diisi.',
  'Folder koleksi dengan nama tersebut sudah ada.': 'Folder koleksi dengan nama tersebut sudah wujud.',
  'Folder koleksi tidak ditemukan.': 'Folder koleksi tidak ditemui.',
  'ID video wajib disertakan.': 'ID video wajib disertakan.',
  'Komentar tidak boleh kosong.': 'Komen tidak boleh kosong.',
  'Komentar dinonaktifkan oleh kreator.': 'Komen dinyahaktifkan oleh pencipta.',
  'Komentar tidak ditemukan.': 'Komen tidak ditemui.',
  'Hanya pemilik komentar yang dapat mengedit.': 'Hanya pemilik komen yang boleh menyunting.',
  'Hanya pemilik komentar yang dapat menghapus.': 'Hanya pemilik komen yang boleh memadamkan.',
  'Profil tidak ditemukan.': 'Profil tidak ditemui.',
  'Username minimal 3 karakter.': 'Nama pengguna mestilah sekurang-kurangnya 3 aksara.',
  'Username sudah dipakai.': 'Nama pengguna sudah digunakan.',
  'Pengguna tidak valid.': 'Pengguna tidak sah.',
  'Penerima tidak valid.': 'Penerima tidak sah.',
  'Percakapan tidak ditemukan.': 'Perbualan tidak ditemui.',
  'Pesan tidak boleh kosong.': 'Mesej tidak boleh kosong.',
  'Siaran tidak ditemukan.': 'Siaran tidak ditemui.',
  'Hanya host yang dapat mengubah pengaturan LIVE.': 'Hanya hos yang boleh mengubah tetapan LIVE.',
  'Hanya host yang dapat mengakhiri siaran.': 'Hanya hos yang boleh menamatkan siaran.',
  'Siaran tidak aktif.': 'Siaran tidak aktif.',
  'Anda diblokir dari ruang LIVE ini oleh host.': 'Anda telah disekat daripada bilik LIVE ini oleh hos.',
  'Host menonaktifkan komentar untuk sementara.': 'Hos menyahaktifkan komen buat sementara waktu.',
  'Anda diblokir dari ruang LIVE ini.': 'Anda telah disekat daripada bilik LIVE ini.',
  'Hadiah virtual tidak ditemukan pada katalog Magic Lex.': 'Hadiah maya tidak ditemui dalam katalog Magic Lex.',
  'Jumlah hadiah tidak valid.': 'Jumlah hadiah tidak sah.',
  'Host tidak mengizinkan permintaan tamu saat ini.': 'Hos tidak membenarkan permintaan tetamu buat masa ini.',
  'Hanya host yang dapat mengatur tamu.': 'Hanya hos yang boleh menguruskan tetamu.',
  'Hanya host yang dapat memoderasi pengguna.': 'Hanya hos yang boleh menyelia pengguna.',
  'Target pengguna tidak valid.': 'Pengguna sasaran tidak sah.',
  'Hanya host yang dapat mengatur mode PK.': 'Hanya hos yang boleh menguruskan mod PK.',
  'Minimal penarikan simulasi 100 koin dan tidak melebihi saldo.':
    'Minimum pengeluaran simulasi ialah 100 syiling dan tidak melebihi baki.',
  'Keranjang belanja kosong.': 'Troli beli-belah kosong.',
  'Produk tidak ditemukan.': 'Produk tidak ditemui.',
  'Browser ini tidak mendukung akses kamera MediaDevices.': 'Pelayar ini tidak menyokong akses kamera MediaDevices.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin kamera pada browser Anda.':
    'Kebenaran kamera atau mikrofon ditolak. Aktifkan kebenaran kamera pada pelayar anda.',
  'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.':
    'Kebenaran kamera atau mikrofon ditolak. Aktifkan kebenaran dalam tetapan pelayar anda.',
  'Tidak ada perangkat kamera ditemukan.': 'Tiada peranti kamera ditemui.',
  'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.':
    'Kamera sedang digunakan oleh aplikasi lain. Tutup aplikasi lain kemudian cuba lagi.',
  'Gagal mengakses kamera.': 'Gagal mengakses kamera.',
  'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.':
    'Akses kamera dan mikrofon dihadkan oleh kebenaran Pratonton atau pelayar. Benarkan Kamera & Mikrofon dalam tetapan laman, atau buka terus dalam pelayar peranti anda.',
  'Izin mikrofon ditolak. Aktifkan izin kamera dan mikrofon di pengaturan browser untuk memulai LIVE.':
    'Kebenaran mikrofon ditolak. Aktifkan kebenaran kamera dan mikrofon dalam tetapan pelayar untuk memulakan LIVE.',
  'Akses kamera dan mikrofon memerlukan koneksi HTTPS yang aman.':
    'Akses kamera dan mikrofon memerlukan sambungan HTTPS yang selamat.',
  'Aktifkan izin kamera dan mikrofon sebelum memulai siaran LIVE.':
    'Sila aktifkan kebenaran kamera dan mikrofon sebelum memulakan siaran LIVE.',
  '1. Ketuk ikon gembok / izin di bilah alamat browser, lalu pilih Izinkan untuk Kamera dan Mikrofon.':
    '1. Ketik ikon kunci/kebenaran di bar alamat pelayar dan pilih Benarkan untuk Kamera dan Mikrofon.',
  '2. Di Android: buka Pengaturan > Aplikasi > Browser/JivLaw > Izin, lalu aktifkan Kamera dan Mikrofon.':
    '2. Pada Android: buka Tetapan > Apl > Pelayar/JivLaw > Kebenaran, kemudian aktifkan Kamera dan Mikrofon.',
  '3. Jika memakai Google AI Studio Preview yang dibatasi iframe, buka URL aplikasi langsung di Chrome/browser Android.':
    '3. Jika bingkai Google AI Studio Preview menyekat kebenaran, buka URL aplikasi terus dalam Chrome atau pelayar Android.',
  '3. Tutup aplikasi kamera lain yang sedang aktif, lalu ketuk tombol di bawah untuk mengaktifkan kamera.':
    '3. Tutup aplikasi lain yang sedang menggunakan kamera, kemudian ketik butang di bawah untuk mengaktifkan.',
  '3. Pastikan perangkat memiliki kamera & mikrofon aktif, lalu ketuk tombol di bawah untuk mencoba lagi.':
    '3. Pastikan peranti anda mempunyai kamera & mikrofon yang aktif, kemudian ketik butang di bawah untuk cuba lagi.',
  '4. Setelah izin aktif, ketuk tombol di bawah untuk menyalakan kamera & mikrofon secara langsung.':
    '4. Selepas kebenaran diaktifkan, ketik butang di bawah untuk menghidupkan kamera & mikrofon secara langsung.',
  'Video gagal dimuat': 'Video gagal dimuatkan',
  'MediaRecorder canvas tidak didukung': 'Rakaman kanvas tidak disokong pada peranti ini',
  'Simulasi DEMO dicatat. Transaksi uang nyata memerlukan integrasi payment gateway resmi.':
    'Simulasi DEMO direkodkan. Transaksi wang sebenar memerlukan penyepaduan gerbang pembayaran rasmi.',
  'Pesanan tersimpan dengan status menunggu konfigurasi Payment Gateway (tidak ada pembayaran palsu).':
    'Pesanan disimpan dengan status menunggu konfigurasi Gerbang Pembayaran (tiada pembayaran palsu diproses).',
  'Memeriksa metadata seluruh video...': 'Memeriksa metadata semua video...',
  'Penggabungan gagal': 'Penggabungan gagal',
  'Gagal menggabungkan video.': 'Gagal menggabungkan video.',
  'Salah satu file tidak memiliki stream video yang valid.': 'Salah satu fail tidak mempunyai strim video yang sah.',
  'Semua klip harus memiliki URL video yang valid sebelum digabungkan.':
    'Semua klip mesti mempunyai URL video yang sah sebelum digabungkan.',
  'Menyatukan seluruh video & audio...': 'Menyatukan semua video & audio...',
  'Menerapkan transisi halus & menyatukan audio...': 'Menggunakan peralihan lancar & menyatukan audio...',
  'Video gabungan siap diputar & diposting!': 'Video gabungan sedia dimainkan & disiarkan!',
  'Format audio harus MP3, WAV, AAC, M4A, atau OGG.': 'Format audio mestilah MP3, WAV, AAC, M4A, atau OGG.',
  'Unggahan audio dibatalkan.': 'Muat naik audio dibatalkan.',
  'Gagal membaca file audio pribadi.': 'Gagal membaca fail audio peribadi.',
  'Gagal menyimpan audio pribadi sementara.': 'Gagal menyimpan audio peribadi buat sementara waktu.',
  'File audio kosong.': 'Fail audio kosong.',
  'Terlalu banyak permintaan penggabungan audio. Tunggu sebentar.':
    'Terlalu banyak permintaan penggabungan audio. Sila tunggu sebentar.',
  'URL video wajib disertakan.': 'URL video wajib disertakan.',
  'Akses ke file audio pribadi tidak valid atau sudah kedaluwarsa.':
    'Akses kepada fail audio peribadi tidak sah atau telah tamat tempoh.',
  'Token atau API Key wajib diisi.': 'Token atau Kunci API wajib diisi.',
  'Masukkan Token Fonnte terlebih dahulu.': 'Masukkan Token Fonnte terlebih dahulu.',
  'Masukkan API Key Translator terlebih dahulu.': 'Masukkan Kunci API Penterjemah terlebih dahulu.',
  'Gagal menghubungi server Fonnte API. Periksa koneksi internet.':
    'Gagal menghubungi pelayan Fonnte API. Semak sambungan internet anda.',
  'Gagal menghubungi layanan Translation API. Periksa koneksi internet.':
    'Gagal menghubungi perkhidmatan Translation API. Semak sambungan internet anda.',
  'API Key Translator belum dikonfigurasi.': 'Kunci API Penterjemah belum dikonfigurasikan.',
  'API Key Translator belum terhubung.': 'Kunci API Penterjemah belum bersambung.',
  'API Key Translator belum disimpan di Pengaturan API.': 'Kunci API Penterjemah belum disimpan dalam Tetapan API.',
  'Teks caption tidak boleh kosong.': 'Teks kapsyen tidak boleh kosong.',
  'Teks yang akan diterjemahkan wajib diisi.': 'Teks yang hendak diterjemahkan wajib diisi.',
  'Gagal menerjemahkan.': 'Gagal menterjemah.',
  'Terjemahan gagal melalui DeepL API.': 'Terjemahan gagal melalui DeepL API.',
  'Terjemahan gagal melalui Translation API.': 'Terjemahan gagal melalui Translation API.',
  'Gagal menghubungi layanan Translation API.': 'Gagal menghubungi perkhidmatan Translation API.',
  'Token Fonnte belum dikonfigurasi oleh administrator di Pengaturan API.':
    'Token Fonnte belum dikonfigurasikan oleh pentadbir dalam Tetapan API.',
  'Token Fonnte tidak boleh kosong.': 'Token Fonnte tidak boleh kosong.',
  'Berhasil disimpan dan terverifikasi.': 'Berjaya disimpan dan disahkan.',
  'Token berhasil dihapus.': 'Token berjaya dipadamkan.',
  'Pesan WhatsApp berhasil dikirim via Fonnte.': 'Mesej WhatsApp berjaya dihantar melalui Fonnte.',
  'Permintaan tidak valid.': 'Permintaan tidak sah.',
  'Berkas video yang dibagikan tidak ditemukan atau sudah kedaluwarsa.':
    'Fail video yang dikongsi tidak ditemui atau telah tamat tempoh.',
  'File bagikan tidak ditemukan.': 'Fail perkongsian tidak ditemui.',
  'File bagikan sudah dihapus.': 'Fail perkongsian telah dipadamkan.',
  'Proses upload video ini sedang berlangsung. Mohon tunggu hingga selesai.':
    'Proses muat naik video ini sedang berjalan. Sila tunggu hingga selesai.',
  'File video yang diunggah kosong atau rusak.': 'Fail video yang dimuat naik kosong atau rosak.',
  'Gagal memverifikasi URL video di penyimpanan cloud.': 'Gagal mengesahkan URL video di storan awan.',
  'Format alamat video tidak didukung.': 'Format alamat video tidak disokong.',
  'File video lokal tidak ditemukan untuk diunggah ke Supabase Storage.':
    'Fail video tempatan tidak ditemui untuk dimuat naik ke Supabase Storage.',
  'File video kosong dan tidak dapat diunggah.': 'Fail video kosong dan tidak boleh dimuat naik.',
  'Profil pengguna di Supabase belum terhubung untuk menyimpan postingan.':
    'Profil pengguna di Supabase belum disambungkan untuk menyimpan siaran.',
  'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.':
    'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasikan di pelayan.',
};

function normalizeRawMediaError(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return trimmed;
  if (/permissions?\s*policy|feature\s*policy|securityerror/i.test(trimmed)) {
    return 'Akses kamera dan mikrofon dibatasi oleh izin Preview atau browser. Izinkan kamera & mikrofon di pengaturan situs, atau buka langsung di browser perangkat.';
  }
  if (/^(permission\s*(denied|dismissed)|notallowederror|not\s*allowed)/i.test(trimmed)) {
    return 'Izin kamera atau mikrofon ditolak. Aktifkan izin di pengaturan browser Anda.';
  }
  if (/requested\s*device\s*not\s*found|notfounderror|devicesnotfounderror/i.test(trimmed)) {
    return 'Tidak ada perangkat kamera ditemukan.';
  }
  if (/could\s*not\s*start\s*(video|audio)\s*source|notreadableerror|trackstarterror/i.test(trimmed)) {
    return 'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain lalu coba lagi.';
  }
  return trimmed;
}

function translateDeNlPlError(trimmed: string, language: 'de' | 'nl' | 'pl'): string {
  const exactMap =
    language === 'de' ? EXACT_ERROR_DE : language === 'nl' ? EXACT_ERROR_NL : EXACT_ERROR_PL;
  if (exactMap[trimmed]) return exactMap[trimmed];

  const c =
    language === 'de'
      ? {
          renderDl: 'Video konnte für den Download nicht gerendert werden.',
          mergeMusicVideo: 'Musik und Video konnten nicht kombiniert werden.',
          exportVideo: 'Videoexport fehlgeschlagen.',
          savePerm: 'Videodaten konnten nicht dauerhaft gespeichert werden.',
          sendOtp: 'OTP-Code konnte nicht gesendet werden.',
          verifySupabase: 'Supabase-Sitzung konnte nicht verifiziert werden.',
          bucketMissing: 'Der Supabase-Speicher-Bucket ist auf dem Server nicht verfügbar.',
          bucketCheck: 'Speicher-Bucket konnte nicht überprüft werden.',
          supabaseConn: 'Verbindung zu Supabase Storage fehlgeschlagen.',
          supabaseUpload: 'Video-Upload zu Supabase Storage fehlgeschlagen.',
          supabaseAbort: 'Upload zu Supabase Storage unterbrochen.',
          supabaseDbSave: 'Videodaten konnten nicht in der Supabase-Datenbank gespeichert werden.',
          supabaseDbConn: 'Verbindung zur Supabase-Datenbank fehlgeschlagen.',
          fonnteBadFormat: 'Ungültiges Token — Das Format des Fonnte-Tokens ist falsch.',
          fonnteRejected: 'Ungültiges Token — Fonnte-Token wurde abgelehnt. Prüfe dein aktives Geräte-Token.',
          fonnteExpired: 'Token abgelaufen — Verlängere dein Token oder Abo im Fonnte-Dashboard.',
          fonnteDisconnected: 'Gerät getrennt — Verbinde WhatsApp im Fonnte-Dashboard erneut.',
          fonnteSameNum: 'Die Zielnummer darf nicht mit der Fonnte-Absendernummer identisch sein.',
          fonnteBadDest: 'Die Ziel-WhatsApp-Nummer ist ungültig oder nicht bei WhatsApp registriert.',
          waOtpFail: 'Versand des WhatsApp-OTP-Codes fehlgeschlagen.',
          fonnteConnWithName: (n: string) => `Verbunden mit Fonnte WhatsApp API (${n}).`,
          fonnteConn: 'Verbunden mit Fonnte WhatsApp API.',
          deeplConnWithUsage: (u: string) => `Verbunden mit DeepL Translation API (${u}).`,
          deeplConn: 'Verbunden mit DeepL Translation API.',
          transConnWithTest: (t: string) => `Verbunden mit Translation API (Test: "${t}").`,
          transConn: 'Verbunden mit Translation API.',
          fonnteNetFail: 'Fonnte-Server nicht erreichbar. Prüfe dein Netzwerk und versuche es erneut.',
          waitOtp: (s: string) => `Bitte warte ${s} Sekunden, bevor du einen weiteren OTP-Code sendest.`,
          remOtp: (n: string) => `Der OTP-Code stimmt nicht überein. Verbleibende Versuche: ${n}.`,
          waCountryReq: (cc: string) => `Gib eine gültige WhatsApp-Nummer für das Land (${cc}) ein.`,
          waDigits: (cc: string, min: string, max: string) =>
            `Ungültige WhatsApp-Nummer für ${cc} (erfordert ${min} bis ${max} Ziffern nach der Landesvorwahl).`,
          clipProc: (a: string, b: string) => `Clip ${a} von ${b} wird verarbeitet...`,
          clipNotFoundServer: (n: string) => `Videodatei von Clip Nr. ${n} auf dem Server nicht gefunden.`,
          clipSourceMissing: (n: string) => `Quellvideodatei Nr. ${n} nicht gefunden.`,
          clipDlFail: (n: string) => `Quellclip Nr. ${n} konnte nicht heruntergeladen werden.`,
          clipEmpty: (n: string) => `Datei von Quellclip Nr. ${n} ist leer.`,
          userNotFound: (u: string) => `Benutzer @${u} nicht gefunden.`,
          insufficientCoins: (req: string, bal: string) =>
            `Nicht genügend Münzen. Benötigt: ${req} Münzen, dein Guthaben: ${bal} Münzen.`,
          statusMap: {
            'Gagal mengirim OTP': (code: string) => `OTP-Code konnte nicht gesendet werden (${code}).`,
            'Verifikasi OTP gagal': (code: string) => `OTP-Verifizierung fehlgeschlagen (${code}).`,
            'Pendaftaran WhatsApp gagal': (code: string) => `WhatsApp-Registrierung fehlgeschlagen (${code}).`,
            'Pengiriman pesan gagal': (code: string) => `Nachrichtenversand fehlgeschlagen (${code}).`,
            'Gagal menerjemahkan': (code: string) => `Übersetzung fehlgeschlagen (${code}).`,
            'Gagal menerjemahkan dengan DeepL': (code: string) => `Übersetzung über DeepL fehlgeschlagen (${code}).`,
            'API Key DeepL ditolak': (code: string) => `DeepL API-Schlüssel abgelehnt (${code}).`,
          } as Record<string, (code: string) => string>,
          reqFail: (code: string) => `Anfrage fehlgeschlagen (${code})`,
          parseFail: 'Serverantwort konnte nicht verarbeitet werden.',
          uploadFail: 'Datei-Upload fehlgeschlagen.',
          netFail: 'Server nicht erreichbar. Prüfe deine Internetverbindung.',
        }
      : language === 'nl'
        ? {
            renderDl: 'Kan video niet verwerken om te downloaden.',
            mergeMusicVideo: 'Kan muziek en video niet samenvoegen.',
            exportVideo: 'Video exporteren mislukt.',
            savePerm: 'Kan videogegevens niet permanent opslaan.',
            sendOtp: 'Verzenden van OTP-code mislukt.',
            verifySupabase: 'Kan Supabase-sessie niet verifiëren.',
            bucketMissing: 'De Supabase-opslagbucket is niet beschikbaar op de server.',
            bucketCheck: 'Kan opslagbucket niet controleren.',
            supabaseConn: 'Verbinding met Supabase Storage mislukt.',
            supabaseUpload: 'Uploaden van video naar Supabase Storage mislukt.',
            supabaseAbort: 'Upload naar Supabase Storage onderbroken.',
            supabaseDbSave: 'Kan videogegevens niet opslaan in de Supabase-database.',
            supabaseDbConn: 'Verbinding met Supabase-database mislukt.',
            fonnteBadFormat: 'Ongeldig token — Het formaat van het Fonnte-token is onjuist.',
            fonnteRejected: 'Ongeldig token — Fonnte-token is geweigerd. Controleer het actieve apparaattoken.',
            fonnteExpired: 'Token verlopen — Verleng je token of abonnement in het Fonnte-dashboard.',
            fonnteDisconnected: 'Apparaat losgekoppeld — Verbind WhatsApp opnieuw vanuit het Fonnte-dashboard.',
            fonnteSameNum: 'Het doelnummer mag niet hetzelfde zijn als het Fonnte WhatsApp-afzendernummer.',
            fonnteBadDest: 'Het WhatsApp-doelnummer is ongeldig of niet geregistreerd op WhatsApp.',
            waOtpFail: 'Verzenden van WhatsApp OTP-code mislukt.',
            fonnteConnWithName: (n: string) => `Verbonden met Fonnte WhatsApp API (${n}).`,
            fonnteConn: 'Verbonden met Fonnte WhatsApp API.',
            deeplConnWithUsage: (u: string) => `Verbonden met DeepL Translation API (${u}).`,
            deeplConn: 'Verbonden met DeepL Translation API.',
            transConnWithTest: (t: string) => `Verbonden met Translation API (test: "${t}").`,
            transConn: 'Verbonden met Translation API.',
            fonnteNetFail: 'Kan geen verbinding maken met de Fonnte-server. Controleer je netwerk en probeer opnieuw.',
            waitOtp: (s: string) => `Wacht ${s} seconden voordat je opnieuw een OTP-code verstuurt.`,
            remOtp: (n: string) => `De OTP-code komt niet overeen. Resterende pogingen: ${n}.`,
            waCountryReq: (cc: string) => `Voer een geldig WhatsApp-nummer in voor het land (${cc}).`,
            waDigits: (cc: string, min: string, max: string) =>
              `Ongeldig WhatsApp-nummer voor ${cc} (moet ${min} tot ${max} cijfers bevatten na de landcode).`,
            clipProc: (a: string, b: string) => `Clip ${a} van ${b} verwerken...`,
            clipNotFoundServer: (n: string) => `Videobestand van clip nr. ${n} niet gevonden op de server.`,
            clipSourceMissing: (n: string) => `Bronvideobestand nr. ${n} niet gevonden.`,
            clipDlFail: (n: string) => `Kan bronclip nr. ${n} niet downloaden.`,
            clipEmpty: (n: string) => `Bestand van bronclip nr. ${n} is leeg.`,
            userNotFound: (u: string) => `Gebruiker @${u} niet gevonden.`,
            insufficientCoins: (req: string, bal: string) =>
              `Onvoldoende munten. Vereist: ${req} munten, je saldo is ${bal} munten.`,
            statusMap: {
              'Gagal mengirim OTP': (code: string) => `Verzenden van OTP-code mislukt (${code}).`,
              'Verifikasi OTP gagal': (code: string) => `OTP-verificatie mislukt (${code}).`,
              'Pendaftaran WhatsApp gagal': (code: string) => `WhatsApp-registratie mislukt (${code}).`,
              'Pengiriman pesan gagal': (code: string) => `Verzenden van bericht mislukt (${code}).`,
              'Gagal menerjemahkan': (code: string) => `Vertalen mislukt (${code}).`,
              'Gagal menerjemahkan dengan DeepL': (code: string) => `Vertaling met DeepL mislukt (${code}).`,
              'API Key DeepL ditolak': (code: string) => `DeepL API-sleutel geweigerd (${code}).`,
            } as Record<string, (code: string) => string>,
            reqFail: (code: string) => `Verzoek mislukt (${code})`,
            parseFail: 'Kan het serverantwoord niet verwerken.',
            uploadFail: 'Uploaden van bestand mislukt.',
            netFail: 'Kan de server niet bereiken. Controleer je internetverbinding.',
          }
        : {
            renderDl: 'Nie udało się wyrenderować wideo do pobrania.',
            mergeMusicVideo: 'Nie udało się połączyć muzyki i wideo.',
            exportVideo: 'Eksport wideo nie powiódł się.',
            savePerm: 'Nie udało się zapisać danych wideo w pamięci trwałej.',
            sendOtp: 'Nie udało się wysłać kodu OTP.',
            verifySupabase: 'Nie udało się zweryfikować sesji Supabase.',
            bucketMissing: 'Zasobnik pamięci Supabase nie jest dostępny na serwerze.',
            bucketCheck: 'Nie udało się sprawdzić zasobnika pamięci.',
            supabaseConn: 'Połączenie z Supabase Storage nie powiodło się.',
            supabaseUpload: 'Przesyłanie wideo do Supabase Storage nie powiodło się.',
            supabaseAbort: 'Przesyłanie do Supabase Storage zostało przerwane.',
            supabaseDbSave: 'Nie udało się zapisać danych wideo w bazie danych Supabase.',
            supabaseDbConn: 'Połączenie z bazą danych Supabase nie powiodło się.',
            fonnteBadFormat: 'Nieprawidłowy token — Format tokenu Fonnte jest niepoprawny.',
            fonnteRejected: 'Nieprawidłowy token — Token Fonnte został odrzucony. Sprawdź aktywny token urządzenia.',
            fonnteExpired: 'Token wygasł — Odnów token lub subskrypcję w panelu Fonnte.',
            fonnteDisconnected: 'Urządzenie odłączone — Połącz ponownie WhatsApp w panelu Fonnte.',
            fonnteSameNum: 'Numer docelowy nie może być taki sam jak numer nadawcy WhatsApp Fonnte.',
            fonnteBadDest: 'Docelowy numer WhatsApp jest nieprawidłowy lub nie jest zarejestrowany na WhatsAppie.',
            waOtpFail: 'Nie udało się wysłać kodu OTP WhatsApp.',
            fonnteConnWithName: (n: string) => `Połączono z Fonnte WhatsApp API (${n}).`,
            fonnteConn: 'Połączono z Fonnte WhatsApp API.',
            deeplConnWithUsage: (u: string) => `Połączono z DeepL Translation API (${u}).`,
            deeplConn: 'Połączono z DeepL Translation API.',
            transConnWithTest: (t: string) => `Połączono z Translation API (test: "${t}").`,
            transConn: 'Połączono z Translation API.',
            fonnteNetFail: 'Nie można połączyć się z serwerem Fonnte. Sprawdź sieć i spróbuj ponownie.',
            waitOtp: (s: string) => `Odczekaj ${s} sekund przed ponownym wysłaniem kodu OTP.`,
            remOtp: (n: string) => `Kod OTP nie zgadza się. Pozostałe próby: ${n}.`,
            waCountryReq: (cc: string) => `Wprowadź prawidłowy numer WhatsApp dla kraju (${cc}).`,
            waDigits: (cc: string, min: string, max: string) =>
              `Nieprawidłowy numer WhatsApp dla ${cc} (musi mieć od ${min} do ${max} cyfr po numerze kierunkowym).`,
            clipProc: (a: string, b: string) => `Przetwarzanie klipu ${a} z ${b}...`,
            clipNotFoundServer: (n: string) => `Plik wideo klipu nr ${n} nie został znaleziony na serwerze.`,
            clipSourceMissing: (n: string) => `Nie znaleziono pliku źródłowego klipu nr ${n}.`,
            clipDlFail: (n: string) => `Nie udało się pobrać klipu źródłowego nr ${n}.`,
            clipEmpty: (n: string) => `Plik klipu źródłowego nr ${n} jest pusty.`,
            userNotFound: (u: string) => `Nie znaleziono użytkownika @${u}.`,
            insufficientCoins: (req: string, bal: string) =>
              `Niewystarczająca liczba monet. Wymagane: ${req} monet, Twoje saldo: ${bal} monet.`,
            statusMap: {
              'Gagal mengirim OTP': (code: string) => `Nie udało się wysłać kodu OTP (${code}).`,
              'Verifikasi OTP gagal': (code: string) => `Weryfikacja OTP nie powiodła się (${code}).`,
              'Pendaftaran WhatsApp gagal': (code: string) => `Rejestracja WhatsApp nie powiodła się (${code}).`,
              'Pengiriman pesan gagal': (code: string) => `Wysłanie wiadomości nie powiodło się (${code}).`,
              'Gagal menerjemahkan': (code: string) => `Tłumaczenie nie powiodło się (${code}).`,
              'Gagal menerjemahkan dengan DeepL': (code: string) => `Tłumaczenie przez DeepL nie powiodło się (${code}).`,
              'API Key DeepL ditolak': (code: string) => `Klucz API DeepL został odrzucony (${code}).`,
            } as Record<string, (code: string) => string>,
            reqFail: (code: string) => `Żądanie nie powiodło się (${code})`,
            parseFail: 'Nie udało się przetworzyć odpowiedzi serwera.',
            uploadFail: 'Przesyłanie pliku nie powiodło się.',
            netFail: 'Nie można połączyć się z serwerem. Sprawdź połączenie internetowe.',
          };

  if (trimmed.startsWith('Gagal merender video unduhan:')) return c.renderDl;
  if (trimmed.startsWith('Gagal menggabungkan musik & video:')) return c.mergeMusicVideo;
  if (trimmed.startsWith('Gagal mengekspor video:')) return c.exportVideo;
  if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) return c.savePerm;
  if (trimmed.startsWith('Gagal mengirim OTP:')) return c.sendOtp;
  if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) return c.verifySupabase;
  if (trimmed.startsWith('Bucket Supabase')) return c.bucketMissing;
  if (trimmed.startsWith('Gagal memeriksa bucket')) return c.bucketCheck;
  if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) return c.supabaseConn;
  if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) return c.supabaseUpload;
  if (trimmed.startsWith('Upload ke Supabase Storage terputus')) return c.supabaseAbort;
  if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) return c.supabaseDbSave;
  if (trimmed.startsWith('Koneksi database Supabase gagal')) return c.supabaseDbConn;
  if (trimmed.startsWith('Invalid Token — Format token Fonnte')) return c.fonnteBadFormat;
  if (trimmed.startsWith('Invalid Token —')) return c.fonnteRejected;
  if (trimmed.startsWith('Token Expired —')) return c.fonnteExpired;
  if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
    return c.fonnteDisconnected;
  }
  if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) return c.fonnteSameNum;
  if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) return c.fonnteBadDest;
  if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) return c.waOtpFail;
  if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
    const nameMatch = trimmed.match(/\(([^)]+)\)/);
    return nameMatch ? c.fonnteConnWithName(nameMatch[1]) : c.fonnteConn;
  }
  if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
    const usageMatch = trimmed.match(/\(([^)]+)\)/);
    return usageMatch ? c.deeplConnWithUsage(usageMatch[1]) : c.deeplConn;
  }
  if (trimmed.startsWith('Terhubung ke Translation API')) {
    const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
    return testMatch ? c.transConnWithTest(testMatch[1]) : c.transConn;
  }
  if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) return c.fonnteNetFail;

  const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
  if (waitOtpMatch) return c.waitOtp(waitOtpMatch[1]);

  const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
  if (remainingOtpMatch) return c.remOtp(remainingOtpMatch[1]);

  const phoneCountryRequiredMatch = trimmed.match(/^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/);
  if (phoneCountryRequiredMatch) return c.waCountryReq(phoneCountryRequiredMatch[1]);

  const phoneDigitsMatch = trimmed.match(
    /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
  );
  if (phoneDigitsMatch) return c.waDigits(phoneDigitsMatch[1], phoneDigitsMatch[2], phoneDigitsMatch[3]);

  const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
  if (clipProcMatch) return c.clipProc(clipProcMatch[1], clipProcMatch[2]);

  const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
  if (clipNotFoundServer) return c.clipNotFoundServer(clipNotFoundServer[1]);

  const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
  if (clipSourceMissing) return c.clipSourceMissing(clipSourceMissing[1]);

  const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
  if (clipDownloadFailed) return c.clipDlFail(clipDownloadFailed[1]);

  const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
  if (clipEmpty) return c.clipEmpty(clipEmpty[1]);

  const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
  if (userNotFoundMatch) return c.userNotFound(userNotFoundMatch[1]);

  const insufficientCoinsMatch = trimmed.match(
    /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
  );
  if (insufficientCoinsMatch) return c.insufficientCoins(insufficientCoinsMatch[1], insufficientCoinsMatch[2]);

  const statusErrMatch = trimmed.match(
    /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
  );
  if (statusErrMatch) {
    const fn = c.statusMap[statusErrMatch[1]];
    return fn ? fn(statusErrMatch[2]) : c.reqFail(statusErrMatch[2]);
  }

  const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
  if (serverErrMatch) return c.reqFail(serverErrMatch[1]);

  if (/gagal memproses respons server/i.test(trimmed)) return c.parseFail;
  if (/upload gagal/i.test(trimmed)) return c.uploadFail;
  if (/failed to fetch|network/i.test(trimmed)) return c.netFail;

  return trimmed;
}

function translateSeaSouthAsiaError(
  trimmed: string,
  language: 'fil' | 'my' | 'km' | 'lo' | 'ne'
): string {
  const exactMap =
    language === 'fil'
      ? EXACT_ERROR_FIL
      : language === 'my'
        ? EXACT_ERROR_MY
        : language === 'km'
          ? EXACT_ERROR_KM
          : language === 'lo'
            ? EXACT_ERROR_LO
            : EXACT_ERROR_NE;
  if (exactMap[trimmed]) return exactMap[trimmed];

  const c =
    language === 'fil'
      ? {
          renderDl: 'Hindi ma-render ang video para ma-download.',
          mergeMusicVideo: 'Hindi mapagsama ang musika at video.',
          exportVideo: 'Nabigo ang pag-export ng video.',
          savePerm: 'Hindi ma-save nang permanente ang data ng video.',
          sendOtp: 'Nabigong ipadala ang OTP code.',
          verifySupabase: 'Hindi ma-verify ang session sa Supabase.',
          bucketMissing: 'Hindi available sa server ang Supabase storage bucket.',
          bucketCheck: 'Hindi masuri ang storage bucket.',
          supabaseConn: 'Nabigo ang koneksyon sa Supabase Storage.',
          supabaseUpload: 'Nabigong i-upload ang video sa Supabase Storage.',
          supabaseAbort: 'Naputol ang pag-upload sa Supabase Storage.',
          supabaseDbSave: 'Hindi ma-save ang data ng video sa database ng Supabase.',
          supabaseDbConn: 'Nabigo ang koneksyon sa database ng Supabase.',
          fonnteBadFormat: 'Di-wastong Token — Mali ang format ng Fonnte token.',
          fonnteRejected: 'Di-wastong Token — Tinanggihan ang Fonnte token. Suriin ang aktibong token ng device.',
          fonnteExpired: 'Nag-expire ang Token — I-renew ang iyong token o plano sa Fonnte dashboard.',
          fonnteDisconnected: 'Nadiskonekta ang Device — Ikonekta muli ang WhatsApp sa Fonnte dashboard.',
          fonnteSameNum: 'Hindi maaaring kapareho ng numero ng tagapadala sa Fonnte ang tatanggap na numero.',
          fonnteBadDest: 'Hindi wasto o hindi nakarehistro sa WhatsApp ang tatanggap na numero.',
          waOtpFail: 'Nabigo ang pagpapadala ng WhatsApp OTP code.',
          fonnteConnWithName: (n: string) => `Nakakonekta sa Fonnte WhatsApp API (${n}).`,
          fonnteConn: 'Nakakonekta sa Fonnte WhatsApp API.',
          deeplConnWithUsage: (u: string) => `Nakakonekta sa DeepL Translation API (${u}).`,
          deeplConn: 'Nakakonekta sa DeepL Translation API.',
          transConnWithTest: (t: string) => `Nakakonekta sa Translation API (pagsubok: "${t}").`,
          transConn: 'Nakakonekta sa Translation API.',
          fonnteNetFail: 'Hindi maabot ang Fonnte server. Suriin ang iyong network at subukan muli.',
          waitOtp: (s: string) => `Mangyaring maghintay ng ${s} segundo bago magpadala muli ng OTP code.`,
          remOtp: (n: string) => `Hindi tugma ang OTP code. Natitirang pagsubok: ${n}.`,
          waCountryReq: (cc: string) => `Maglagay ng wastong numero sa WhatsApp para sa bansang (${cc}).`,
          waDigits: (cc: string, min: string, max: string) =>
            `Hindi wastong numero sa WhatsApp para sa ${cc} (kailangan ng ${min} hanggang ${max} na numero pagkatapos ng country code).`,
          clipProc: (a: string, b: string) => `Pinoproseso ang clip ${a} ng ${b}...`,
          clipNotFoundServer: (n: string) => `Hindi nahanap sa server ang video file ng clip #${n}.`,
          clipSourceMissing: (n: string) => `Hindi nahanap ang pinagmulang video file #${n}.`,
          clipDlFail: (n: string) => `Hindi ma-download ang pinagmulang clip #${n}.`,
          clipEmpty: (n: string) => `Walang laman ang file ng pinagmulang clip #${n}.`,
          userNotFound: (u: string) => `Hindi nahanap ang user na @${u}.`,
          insufficientCoins: (req: string, bal: string) =>
            `Hindi sapat ang barya. Kailangan: ${req} barya, balanse mo: ${bal} barya.`,
          statusMap: {
            'Gagal mengirim OTP': (code: string) => `Nabigong ipadala ang OTP code (${code}).`,
            'Verifikasi OTP gagal': (code: string) => `Nabigo ang pag-verify ng OTP (${code}).`,
            'Pendaftaran WhatsApp gagal': (code: string) => `Nabigo ang pagrehistro ng WhatsApp (${code}).`,
            'Pengiriman pesan gagal': (code: string) => `Nabigo ang pagpapadala ng mensahe (${code}).`,
            'Gagal menerjemahkan': (code: string) => `Nabigo ang pagsasalin (${code}).`,
            'Gagal menerjemahkan dengan DeepL': (code: string) => `Nabigo ang pagsasalin gamit ang DeepL (${code}).`,
            'API Key DeepL ditolak': (code: string) => `Tinanggihan ang DeepL API Key (${code}).`,
          } as Record<string, (code: string) => string>,
          reqFail: (code: string) => `Nabigo ang kahilingan (${code})`,
          parseFail: 'Hindi maproseso ang tugon ng server.',
          uploadFail: 'Nabigo ang pag-upload ng file.',
          netFail: 'Hindi maabot ang server. Suriin ang iyong koneksyon sa internet.',
        }
      : language === 'my'
        ? {
            renderDl: 'ဒေါင်းလုဒ်လုပ်ရန် ဗီဒီယိုကို ပြင်ဆင်၍မရပါ။',
            mergeMusicVideo: 'ဂီတနှင့် ဗီဒီယိုကို ပေါင်းစည်း၍မရပါ။',
            exportVideo: 'ဗီဒီယို ထုတ်ယူမှု မအောင်မြင်ပါ။',
            savePerm: 'ဗီဒီယိုဒေတာကို အမြဲတမ်း သိမ်းဆည်း၍မရပါ။',
            sendOtp: 'OTP ကုဒ် ပေးပို့၍မရပါ။',
            verifySupabase: 'Supabase စက်ရှင်ကို အတည်ပြု၍မရပါ။',
            bucketMissing: 'ဆာဗာတွင် Supabase သိုလှောင်မှု bucket မရရှိနိုင်ပါ။',
            bucketCheck: 'သိုလှောင်မှု bucket ကို စစ်ဆေး၍မရပါ။',
            supabaseConn: 'Supabase Storage နှင့် ချိတ်ဆက်မှု မအောင်မြင်ပါ။',
            supabaseUpload: 'Supabase Storage သို့ ဗီဒီယိုတင်မှု မအောင်မြင်ပါ။',
            supabaseAbort: 'Supabase Storage သို့ တင်နေစဉ် ပြတ်တောက်သွားပါသည်။',
            supabaseDbSave: 'Supabase ဒေတာဘေ့စ်တွင် ဗီဒီယိုဒေတာ သိမ်းဆည်း၍မရပါ။',
            supabaseDbConn: 'Supabase ဒေတာဘေ့စ်နှင့် ချိတ်ဆက်မှု မအောင်မြင်ပါ။',
            fonnteBadFormat: 'မမှန်ကန်သော Token — Fonnte token ပုံစံ မှားယွင်းနေပါသည်။',
            fonnteRejected: 'မမှန်ကန်သော Token — Fonnte token ငြင်းပယ်ခံရပါသည်။ စက်ပစ္စည်း token ကို စစ်ဆေးပါ။',
            fonnteExpired: 'Token သက်တမ်းကုန်ဆုံးပါပြီ — Fonnte dashboard တွင် သက်တမ်းတိုးပါ။',
            fonnteDisconnected: 'စက်ပစ္စည်း ချိတ်ဆက်မှုပြတ်တောက်နေပါသည် — Fonnte dashboard တွင် WhatsApp ကို ပြန်ချိတ်ဆက်ပါ။',
            fonnteSameNum: 'လက်ခံမည့်နံပါတ်သည် Fonnte ပေးပို့သူနံပါတ်နှင့် တူညီ၍မရပါ။',
            fonnteBadDest: 'လက်ခံမည့် WhatsApp နံပါတ် မမှန်ကန်ပါ သို့မဟုတ် WhatsApp တွင် မှတ်ပုံတင်ထားခြင်းမရှိပါ။',
            waOtpFail: 'WhatsApp OTP ကုဒ် ပေးပို့မှု မအောင်မြင်ပါ။',
            fonnteConnWithName: (n: string) => `Fonnte WhatsApp API (${n}) နှင့် ချိတ်ဆက်ပြီးပါပြီ။`,
            fonnteConn: 'Fonnte WhatsApp API နှင့် ချိတ်ဆက်ပြီးပါပြီ။',
            deeplConnWithUsage: (u: string) => `DeepL Translation API (${u}) နှင့် ချိတ်ဆက်ပြီးပါပြီ။`,
            deeplConn: 'DeepL Translation API နှင့် ချိတ်ဆက်ပြီးပါပြီ။',
            transConnWithTest: (t: string) => `Translation API နှင့် ချိတ်ဆက်ပြီးပါပြီ (စမ်းသပ်ချက်- "${t}")။`,
            transConn: 'Translation API နှင့် ချိတ်ဆက်ပြီးပါပြီ။',
            fonnteNetFail: 'Fonnte ဆာဗာသို့ ချိတ်ဆက်၍မရပါ။ အင်တာနက်ကို စစ်ဆေးပြီး ထပ်စမ်းကြည့်ပါ။',
            waitOtp: (s: string) => `နောက်ထပ် OTP ကုဒ်မပို့မီ ${s} စက္ကန့် စောင့်ဆိုင်းပါ။`,
            remOtp: (n: string) => `OTP ကုဒ် မကိုက်ညီပါ။ ကျန်ရှိသော ကြိုးစားခွင့်- ${n} ကြိမ်။`,
            waCountryReq: (cc: string) => `နိုင်ငံ (${cc}) အတွက် မှန်ကန်သော WhatsApp နံပါတ် ထည့်သွင်းပါ။`,
            waDigits: (cc: string, min: string, max: string) =>
              `${cc} အတွက် WhatsApp နံပါတ် မမှန်ကန်ပါ (နိုင်ငံကုဒ်နောက်တွင် ဂဏန်း ${min} မှ ${max} လုံး ရှိရမည်)။`,
            clipProc: (a: string, b: string) => `ကလစ် ${b} ခုအနက် ${a} ခုမြောက်ကို လုပ်ဆောင်နေသည်...`,
            clipNotFoundServer: (n: string) => `ဆာဗာတွင် ကလစ်အမှတ် ${n} ၏ ဗီဒီယိုဖိုင်ကို မတွေ့ပါ။`,
            clipSourceMissing: (n: string) => `မူရင်း ဗီဒီယိုဖိုင် အမှတ် ${n} ကို မတွေ့ပါ။`,
            clipDlFail: (n: string) => `မူရင်းကလစ် အမှတ် ${n} ကို ဒေါင်းလုဒ်လုပ်၍မရပါ။`,
            clipEmpty: (n: string) => `မူရင်းကလစ် အမှတ် ${n} ၏ ဖိုင်သည် အလွတ်ဖြစ်နေပါသည်။`,
            userNotFound: (u: string) => `အသုံးပြုသူ @${u} ကို မတွေ့ပါ။`,
            insufficientCoins: (req: string, bal: string) =>
              `ဒင်္ဂါးမလုံလောက်ပါ။ လိုအပ်ချက်- ${req} ဒင်္ဂါး၊ သင့်လက်ကျန်- ${bal} ဒင်္ဂါး။`,
            statusMap: {
              'Gagal mengirim OTP': (code: string) => `OTP ကုဒ် ပေးပို့မှု မအောင်မြင်ပါ (${code})။`,
              'Verifikasi OTP gagal': (code: string) => `OTP အတည်ပြုမှု မအောင်မြင်ပါ (${code})။`,
              'Pendaftaran WhatsApp gagal': (code: string) => `WhatsApp မှတ်ပုံတင်မှု မအောင်မြင်ပါ (${code})။`,
              'Pengiriman pesan gagal': (code: string) => `မက်ဆေ့ချ် ပေးပို့မှု မအောင်မြင်ပါ (${code})။`,
              'Gagal menerjemahkan': (code: string) => `ဘာသာပြန်ဆိုမှု မအောင်မြင်ပါ (${code})။`,
              'Gagal menerjemahkan dengan DeepL': (code: string) => `DeepL ဖြင့် ဘာသာပြန်ဆိုမှု မအောင်မြင်ပါ (${code})။`,
              'API Key DeepL ditolak': (code: string) => `DeepL API Key ငြင်းပယ်ခံရပါသည် (${code})။`,
            } as Record<string, (code: string) => string>,
            reqFail: (code: string) => `တောင်းဆိုမှု မအောင်မြင်ပါ (${code})`,
            parseFail: 'ဆာဗာ၏ တုံ့ပြန်ချက်ကို ဖတ်ရှု၍မရပါ။',
            uploadFail: 'ဖိုင်တင်မှု မအောင်မြင်ပါ။',
            netFail: 'ဆာဗာသို့ ချိတ်ဆက်၍မရပါ။ အင်တာနက်ချိတ်ဆက်မှုကို စစ်ဆေးပါ။',
          }
        : language === 'km'
          ? {
              renderDl: 'មិនអាចរៀបចំវីដេអូសម្រាប់ទាញយកបានទេ។',
              mergeMusicVideo: 'មិនអាចបញ្ចូលតន្ត្រី និងវីដេអូជាមួយគ្នាបានទេ។',
              exportVideo: 'ការនាំចេញវីដេអូបានបរាជ័យ។',
              savePerm: 'មិនអាចរក្សាទុកទិន្នន័យវីដេអូជាអចិន្ត្រៃយ៍បានទេ។',
              sendOtp: 'មិនអាចផ្ញើលេខកូដ OTP បានទេ។',
              verifySupabase: 'មិនអាចផ្ទៀងផ្ទាត់សម័យ Supabase បានទេ។',
              bucketMissing: 'Supabase Storage bucket មិនមាននៅលើម៉ាស៊ីនមេទេ។',
              bucketCheck: 'មិនអាចពិនិត្យមើល storage bucket បានទេ។',
              supabaseConn: 'ការតភ្ជាប់ទៅ Supabase Storage បានបរាជ័យ។',
              supabaseUpload: 'ការបង្ហោះវីដេអូទៅ Supabase Storage បានបរាជ័យ។',
              supabaseAbort: 'ការបង្ហោះទៅ Supabase Storage ត្រូវបានកាត់ផ្តាច់។',
              supabaseDbSave: 'មិនអាចរក្សាទុកទិន្នន័យវីដេអូក្នុងមូលដ្ឋានទិន្នន័យ Supabase បានទេ។',
              supabaseDbConn: 'ការតភ្ជាប់ទៅមូលដ្ឋានទិន្នន័យ Supabase បានបរាជ័យ។',
              fonnteBadFormat: 'Token មិនត្រឹមត្រូវ — ទម្រង់ Fonnte token មិនត្រឹមត្រូវទេ។',
              fonnteRejected: 'Token មិនត្រឹមត្រូវ — Fonnte token ត្រូវបានបដិសេធ។ សូមពិនិត្យ token ឧបករណ៍សកម្មរបស់អ្នក។',
              fonnteExpired: 'Token ផុតកំណត់ — សូមបន្តសុពលភាព token ឬគម្រោងនៅក្នុងផ្ទាំងគ្រប់គ្រង Fonnte។',
              fonnteDisconnected: 'ឧបករណ៍បានផ្តាច់ — សូមភ្ជាប់ WhatsApp ឡើងវិញនៅក្នុងផ្ទាំងគ្រប់គ្រង Fonnte។',
              fonnteSameNum: 'លេខគោលដៅមិនអាចដូចគ្នានឹងលេខអ្នកផ្ញើ WhatsApp របស់ Fonnte បានទេ។',
              fonnteBadDest: 'លេខ WhatsApp គោលដៅមិនត្រឹមត្រូវ ឬមិនបានចុះឈ្មោះនៅលើ WhatsApp ទេ។',
              waOtpFail: 'ការផ្ញើលេខកូដ OTP WhatsApp បានបរាជ័យ។',
              fonnteConnWithName: (n: string) => `បានភ្ជាប់ទៅ Fonnte WhatsApp API (${n})។`,
              fonnteConn: 'បានភ្ជាប់ទៅ Fonnte WhatsApp API។',
              deeplConnWithUsage: (u: string) => `បានភ្ជាប់ទៅ DeepL Translation API (${u})។`,
              deeplConn: 'បានភ្ជាប់ទៅ DeepL Translation API។',
              transConnWithTest: (t: string) => `បានភ្ជាប់ទៅ Translation API (សាកល្បង៖ "${t}")។`,
              transConn: 'បានភ្ជាប់ទៅ Translation API។',
              fonnteNetFail: 'មិនអាចទាក់ទងម៉ាស៊ីនមេ Fonnte បានទេ។ សូមពិនិត្យបណ្តាញ ហើយព្យាយាមម្តងទៀត។',
              waitOtp: (s: string) => `សូមរង់ចាំ ${s} វិនាទី មុនពេលផ្ញើលេខកូដ OTP ម្តងទៀត។`,
              remOtp: (n: string) => `លេខកូដ OTP មិនត្រូវគ្នាទេ។ ចំនួនសាកល្បងនៅសល់៖ ${n} ដង។`,
              waCountryReq: (cc: string) => `សូមបញ្ចូលលេខ WhatsApp ត្រឹមត្រូវសម្រាប់ប្រទេស (${cc})។`,
              waDigits: (cc: string, min: string, max: string) =>
                `លេខ WhatsApp មិនត្រឹមត្រូវសម្រាប់ ${cc} (ត្រូវមាន ${min} ដល់ ${max} ខ្ទង់ បន្ទាប់ពីកូដប្រទេស)។`,
              clipProc: (a: string, b: string) => `កំពុងដំណើរការឈុត ${a} នៃ ${b}...`,
              clipNotFoundServer: (n: string) => `រកមិនឃើញឯកសារវីដេអូនៃឈុតលេខ ${n} នៅលើម៉ាស៊ីនមេទេ។`,
              clipSourceMissing: (n: string) => `រកមិនឃើញឯកសារវីដេអូដើមលេខ ${n} ទេ។`,
              clipDlFail: (n: string) => `មិនអាចទាញយកឈុតដើមលេខ ${n} បានទេ។`,
              clipEmpty: (n: string) => `ឯកសារឈុតដើមលេខ ${n} ទទេ។`,
              userNotFound: (u: string) => `រកមិនឃើញអ្នកប្រើ @${u} ទេ។`,
              insufficientCoins: (req: string, bal: string) =>
                `កាក់មិនគ្រប់គ្រាន់ទេ។ ត្រូវការ៖ ${req} កាក់, សមតុល្យរបស់អ្នក៖ ${bal} កាក់។`,
              statusMap: {
                'Gagal mengirim OTP': (code: string) => `ការផ្ញើលេខកូដ OTP បានបរាជ័យ (${code})។`,
                'Verifikasi OTP gagal': (code: string) => `ការផ្ទៀងផ្ទាត់ OTP បានបរាជ័យ (${code})។`,
                'Pendaftaran WhatsApp gagal': (code: string) => `ការចុះឈ្មោះ WhatsApp បានបរាជ័យ (${code})។`,
                'Pengiriman pesan gagal': (code: string) => `ការផ្ញើសារបានបរាជ័យ (${code})។`,
                'Gagal menerjemahkan': (code: string) => `ការបកប្រែបានបរាជ័យ (${code})។`,
                'Gagal menerjemahkan dengan DeepL': (code: string) => `ការបកប្រែតាម DeepL បានបរាជ័យ (${code})។`,
                'API Key DeepL ditolak': (code: string) => `API Key របស់ DeepL ត្រូវបានបដិសេធ (${code})។`,
              } as Record<string, (code: string) => string>,
              reqFail: (code: string) => `សំណើបានបរាជ័យ (${code})`,
              parseFail: 'មិនអាចដំណើរការការឆ្លើយតបពីម៉ាស៊ីនមេបានទេ។',
              uploadFail: 'ការបង្ហោះឯកសារបានបរាជ័យ។',
              netFail: 'មិនអាចទាក់ទងម៉ាស៊ីនមេបានទេ។ សូមពិនិត្យការតភ្ជាប់អ៊ីនធឺណិត។',
            }
          : language === 'lo'
            ? {
                renderDl: 'ບໍ່ສາມາດປະມວນຜົນວິດີໂອສຳລັບດາວໂຫຼດໄດ້.',
                mergeMusicVideo: 'ບໍ່ສາມາດລວມດົນຕີ ແລະ ວິດີໂອເຂົ້າກັນໄດ້.',
                exportVideo: 'ການສົ່ງອອກວິດີໂອລົ້ມເຫຼວ.',
                savePerm: 'ບໍ່ສາມາດບັນທຶກຂໍ້ມູນວິດີໂອຖາວອນໄດ້.',
                sendOtp: 'ບໍ່ສາມາດສົ່ງລະຫັດ OTP ໄດ້.',
                verifySupabase: 'ບໍ່ສາມາດຢືນຢັນເຊສຊັນ Supabase ໄດ້.',
                bucketMissing: 'ບໍ່ພົບ Supabase storage bucket ຢູ່ເຊີບເວີ.',
                bucketCheck: 'ບໍ່ສາມາດກວດສອບ storage bucket ໄດ້.',
                supabaseConn: 'ການເຊື່ອມຕໍ່ຫາ Supabase Storage ລົ້ມເຫຼວ.',
                supabaseUpload: 'ການອັບໂຫຼດວິດີໂອໄປຍັງ Supabase Storage ລົ້ມເຫຼວ.',
                supabaseAbort: 'ການອັບໂຫຼດໄປຍັງ Supabase Storage ຖືກຂັດຈັງຫວະ.',
                supabaseDbSave: 'ບໍ່ສາມາດບັນທຶກຂໍ້ມູນວິດີໂອໃນຖານຂໍ້ມູນ Supabase ໄດ້.',
                supabaseDbConn: 'ການເຊື່ອມຕໍ່ຫາຖານຂໍ້ມູນ Supabase ລົ້ມເຫຼວ.',
                fonnteBadFormat: 'Token ບໍ່ຖືກຕ້ອງ — ຮູບແບບ Fonnte token ບໍ່ຖືກຕ້ອງ.',
                fonnteRejected: 'Token ບໍ່ຖືກຕ້ອງ — Fonnte token ຖືກປະຕິເສດ. ກວດສອບ token ອຸປະກອນທີ່ເປີດໃຊ້.',
                fonnteExpired: 'Token ໝົດອາຍຸ — ຕໍ່ອາຍຸ token ຫຼື ແພັກເກັດໃນ Fonnte dashboard.',
                fonnteDisconnected: 'ອຸປະກອນຕັດການເຊື່ອມຕໍ່ — ເຊື່ອມຕໍ່ WhatsApp ຄືນໃໝ່ໃນ Fonnte dashboard.',
                fonnteSameNum: 'ເບີປາຍທາງບໍ່ສາມາດຄືກັນກັບເບີຜູ້ສົ່ງ Fonnte WhatsApp.',
                fonnteBadDest: 'ເບີ WhatsApp ປາຍທາງບໍ່ຖືກຕ້ອງ ຫຼື ບໍ່ໄດ້ລົງທະບຽນຢູ່ WhatsApp.',
                waOtpFail: 'ການສົ່ງລະຫັດ OTP WhatsApp ລົ້ມເຫຼວ.',
                fonnteConnWithName: (n: string) => `ເຊື່ອມຕໍ່ຫາ Fonnte WhatsApp API (${n}) ແລ້ວ.`,
                fonnteConn: 'ເຊື່ອມຕໍ່ຫາ Fonnte WhatsApp API ແລ້ວ.',
                deeplConnWithUsage: (u: string) => `ເຊື່ອມຕໍ່ຫາ DeepL Translation API (${u}) ແລ້ວ.`,
                deeplConn: 'ເຊື່ອມຕໍ່ຫາ DeepL Translation API ແລ້ວ.',
                transConnWithTest: (t: string) => `ເຊື່ອມຕໍ່ຫາ Translation API ແລ້ວ (ທົດສອບ: "${t}").`,
                transConn: 'ເຊື່ອມຕໍ່ຫາ Translation API ແລ້ວ.',
                fonnteNetFail: 'ບໍ່ສາມາດເຊື່ອມຕໍ່ຫາເຊີບເວີ Fonnte ໄດ້. ກວດສອບເຄືອຂ່າຍແລ້ວລອງໃໝ່.',
                waitOtp: (s: string) => `ກະລຸນາລໍຖ້າ ${s} ວິນາທີ ກ່ອນສົ່ງລະຫັດ OTP ອີກຄັ້ງ.`,
                remOtp: (n: string) => `ລະຫັດ OTP ບໍ່ກົງກັນ. ໂອກາດທີ່ເຫຼືອ: ${n} ຄັ້ງ.`,
                waCountryReq: (cc: string) => `ປ້ອນເບີ WhatsApp ທີ່ຖືກຕ້ອງສຳລັບປະເທດ (${cc}).`,
                waDigits: (cc: string, min: string, max: string) =>
                  `ເບີ WhatsApp ບໍ່ຖືກຕ້ອງສຳລັບ ${cc} (ຕ້ອງມີ ${min} ຫາ ${max} ຕົວເລກ ຫຼັງລະຫັດປະເທດ).`,
                clipProc: (a: string, b: string) => `ກຳລັງປະມວນຜົນຄລິບ ${a} ຈາກ ${b}...`,
                clipNotFoundServer: (n: string) => `ບໍ່ພົບໄຟລ໌ວິດີໂອຂອງຄລິບທີ ${n} ຢູ່ເຊີບເວີ.`,
                clipSourceMissing: (n: string) => `ບໍ່ພົບໄຟລ໌ວິດີໂອຕົ້ນສະບັບທີ ${n}.`,
                clipDlFail: (n: string) => `ບໍ່ສາມາດດາວໂຫຼດຄລິບຕົ້ນສະບັບທີ ${n} ໄດ້.`,
                clipEmpty: (n: string) => `ໄຟລ໌ຄລິບຕົ້ນສະບັບທີ ${n} ວ່າງເປົ່າ.`,
                userNotFound: (u: string) => `ບໍ່ພົບຜູ້ໃຊ້ @${u}.`,
                insufficientCoins: (req: string, bal: string) =>
                  `ຫຼຽນບໍ່ພຽງພໍ. ຕ້ອງການ: ${req} ຫຼຽນ, ຍອດຄົງເຫຼືອ: ${bal} ຫຼຽນ.`,
                statusMap: {
                  'Gagal mengirim OTP': (code: string) => `ການສົ່ງລະຫັດ OTP ລົ້ມເຫຼວ (${code}).`,
                  'Verifikasi OTP gagal': (code: string) => `ການຢືນຢັນ OTP ລົ້ມເຫຼວ (${code}).`,
                  'Pendaftaran WhatsApp gagal': (code: string) => `ການລົງທະບຽນ WhatsApp ລົ້ມເຫຼວ (${code}).`,
                  'Pengiriman pesan gagal': (code: string) => `ການສົ່ງຂໍ້ຄວາມລົ້ມເຫຼວ (${code}).`,
                  'Gagal menerjemahkan': (code: string) => `ການແປພາສາລົ້ມເຫຼວ (${code}).`,
                  'Gagal menerjemahkan dengan DeepL': (code: string) => `ການແປຜ່ານ DeepL ລົ້ມເຫຼວ (${code}).`,
                  'API Key DeepL ditolak': (code: string) => `API Key ຂອງ DeepL ຖືກປະຕິເສດ (${code}).`,
                } as Record<string, (code: string) => string>,
                reqFail: (code: string) => `ຄຳຂໍລົ້ມເຫຼວ (${code})`,
                parseFail: 'ບໍ່ສາມາດປະມວນຜົນຄຳຕອບຈາກເຊີບເວີໄດ້.',
                uploadFail: 'ການອັບໂຫຼດໄຟລ໌ລົ້ມເຫຼວ.',
                netFail: 'ບໍ່ສາມາດຕິດຕໍ່ເຊີບເວີໄດ້. ກະລຸນາກວດສອບການເຊື່ອມຕໍ່ອິນເຕີເນັດ.',
              }
            : {
                renderDl: 'डाउनलोडका लागि भिडियो रेन्डर गर्न असफल।',
                mergeMusicVideo: 'सङ्गीत र भिडियो मर्ज गर्न असफल।',
                exportVideo: 'भिडियो निर्यात असफल भयो।',
                savePerm: 'भिडियो डेटा स्थायी रूपमा सुरक्षित गर्न असफल।',
                sendOtp: 'OTP कोड पठाउन असफल।',
                verifySupabase: 'Supabase सत्र प्रमाणित गर्न असफल।',
                bucketMissing: 'सर्भरमा Supabase भण्डारण बकेट उपलब्ध छैन।',
                bucketCheck: 'भण्डारण बकेट जाँच गर्न असफल।',
                supabaseConn: 'Supabase Storage सँगको जडान असफल भयो।',
                supabaseUpload: 'Supabase Storage मा भिडियो अपलोड असफल भयो।',
                supabaseAbort: 'Supabase Storage मा अपलोड अवरुद्ध भयो।',
                supabaseDbSave: 'Supabase डाटाबेसमा भिडियो डेटा सुरक्षित गर्न असफल।',
                supabaseDbConn: 'Supabase डाटाबेससँगको जडान असफल भयो।',
                fonnteBadFormat: 'अमान्य टोकन — Fonnte टोकन ढाँचा गलत छ।',
                fonnteRejected: 'अमान्य टोकन — Fonnte टोकन अस्वीकृत गरियो। सक्रिय यन्त्र टोकन जाँच गर्नुहोस्।',
                fonnteExpired: 'टोकनको म्याद सकियो — Fonnte ड्यासबोर्डमा टोकन वा सदस्यता नवीकरण गर्नुहोस्।',
                fonnteDisconnected: 'यन्त्र विच्छेद भयो — Fonnte ड्यासबोर्डबाट WhatsApp पुन: जडान गर्नुहोस्।',
                fonnteSameNum: 'लक्षित नम्बर Fonnte WhatsApp प्रेषक नम्बरसँग मिल्नुहुँदैन।',
                fonnteBadDest: 'लक्षित WhatsApp नम्बर मान्य छैन वा WhatsApp मा दर्ता गरिएको छैन।',
                waOtpFail: 'WhatsApp OTP कोड पठाउन असफल भयो।',
                fonnteConnWithName: (n: string) => `Fonnte WhatsApp API (${n}) सँग जडान भयो।`,
                fonnteConn: 'Fonnte WhatsApp API सँग जडान भयो।',
                deeplConnWithUsage: (u: string) => `DeepL Translation API (${u}) सँग जडान भयो।`,
                deeplConn: 'DeepL Translation API सँग जडान भयो।',
                transConnWithTest: (t: string) => `Translation API सँग जडान भयो (परीक्षण: "${t}")।`,
                transConn: 'Translation API सँग जडान भयो।',
                fonnteNetFail: 'Fonnte सर्भरमा जडान गर्न सकिएन। नेटवर्क जाँच गरी फेरि प्रयास गर्नुहोस्।',
                waitOtp: (s: string) => `अर्को OTP कोड पठाउनुअघि कृपया ${s} सेकेन्ड पर्खनुहोस्।`,
                remOtp: (n: string) => `OTP कोड मिलेन। बाँकी प्रयासहरू: ${n}।`,
                waCountryReq: (cc: string) => `देश (${cc}) का लागि मान्य WhatsApp नम्बर प्रविष्ट गर्नुहोस्।`,
                waDigits: (cc: string, min: string, max: string) =>
                  `${cc} का लागि अमान्य WhatsApp नम्बर (देश कोड पछि ${min} देखि ${max} अङ्क हुनुपर्छ)।`,
                clipProc: (a: string, b: string) => `${b} मध्ये क्लिप ${a} प्रशोधन गरिँदैछ...`,
                clipNotFoundServer: (n: string) => `सर्भरमा क्लिप #${n} को भिडियो फाइल फेला परेन।`,
                clipSourceMissing: (n: string) => `स्रोत भिडियो फाइल #${n} फेला परेन।`,
                clipDlFail: (n: string) => `स्रोत क्लिप #${n} डाउनलोड गर्न असफल।`,
                clipEmpty: (n: string) => `स्रोत क्लिप #${n} को फाइल खाली छ।`,
                userNotFound: (u: string) => `प्रयोगकर्ता @${u} फेला परेन।`,
                insufficientCoins: (req: string, bal: string) =>
                  `अपर्याप्त सिक्का। आवश्यक: ${req} सिक्का, तपाईंको मौज्दात: ${bal} सिक्का।`,
                statusMap: {
                  'Gagal mengirim OTP': (code: string) => `OTP कोड पठाउन असफल (${code})।`,
                  'Verifikasi OTP gagal': (code: string) => `OTP प्रमाणीकरण असफल (${code})।`,
                  'Pendaftaran WhatsApp gagal': (code: string) => `WhatsApp दर्ता असफल (${code})।`,
                  'Pengiriman pesan gagal': (code: string) => `सन्देश पठाउन असफल (${code})।`,
                  'Gagal menerjemahkan': (code: string) => `अनुवाद असफल (${code})।`,
                  'Gagal menerjemahkan dengan DeepL': (code: string) => `DeepL मार्फत अनुवाद असफल (${code})।`,
                  'API Key DeepL ditolak': (code: string) => `DeepL API कुञ्जी अस्वीकृत (${code})।`,
                } as Record<string, (code: string) => string>,
                reqFail: (code: string) => `अनुरोध असफल भयो (${code})`,
                parseFail: 'सर्भर प्रतिक्रिया प्रशोधन गर्न असफल।',
                uploadFail: 'फाइल अपलोड असफल भयो।',
                netFail: 'सर्भरमा सम्पर्क गर्न सकिएन। कृपया इन्टरनेट जडान जाँच गर्नुहोस्।',
              };

  if (trimmed.startsWith('Gagal merender video unduhan:')) return c.renderDl;
  if (trimmed.startsWith('Gagal menggabungkan musik & video:')) return c.mergeMusicVideo;
  if (trimmed.startsWith('Gagal mengekspor video:')) return c.exportVideo;
  if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) return c.savePerm;
  if (trimmed.startsWith('Gagal mengirim OTP:')) return c.sendOtp;
  if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) return c.verifySupabase;
  if (trimmed.startsWith('Bucket Supabase')) return c.bucketMissing;
  if (trimmed.startsWith('Gagal memeriksa bucket')) return c.bucketCheck;
  if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) return c.supabaseConn;
  if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) return c.supabaseUpload;
  if (trimmed.startsWith('Upload ke Supabase Storage terputus')) return c.supabaseAbort;
  if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) return c.supabaseDbSave;
  if (trimmed.startsWith('Koneksi database Supabase gagal')) return c.supabaseDbConn;
  if (trimmed.startsWith('Invalid Token — Format token Fonnte')) return c.fonnteBadFormat;
  if (trimmed.startsWith('Invalid Token —')) return c.fonnteRejected;
  if (trimmed.startsWith('Token Expired —')) return c.fonnteExpired;
  if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
    return c.fonnteDisconnected;
  }
  if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) return c.fonnteSameNum;
  if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) return c.fonnteBadDest;
  if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) return c.waOtpFail;
  if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
    const nameMatch = trimmed.match(/\(([^)]+)\)/);
    return nameMatch ? c.fonnteConnWithName(nameMatch[1]) : c.fonnteConn;
  }
  if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
    const usageMatch = trimmed.match(/\(([^)]+)\)/);
    return usageMatch ? c.deeplConnWithUsage(usageMatch[1]) : c.deeplConn;
  }
  if (trimmed.startsWith('Terhubung ke Translation API')) {
    const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
    return testMatch ? c.transConnWithTest(testMatch[1]) : c.transConn;
  }
  if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) return c.fonnteNetFail;

  const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
  if (waitOtpMatch) return c.waitOtp(waitOtpMatch[1]);

  const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
  if (remainingOtpMatch) return c.remOtp(remainingOtpMatch[1]);

  const phoneCountryRequiredMatch = trimmed.match(/^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/);
  if (phoneCountryRequiredMatch) return c.waCountryReq(phoneCountryRequiredMatch[1]);

  const phoneDigitsMatch = trimmed.match(
    /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
  );
  if (phoneDigitsMatch) return c.waDigits(phoneDigitsMatch[1], phoneDigitsMatch[2], phoneDigitsMatch[3]);

  const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
  if (clipProcMatch) return c.clipProc(clipProcMatch[1], clipProcMatch[2]);

  const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
  if (clipNotFoundServer) return c.clipNotFoundServer(clipNotFoundServer[1]);

  const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
  if (clipSourceMissing) return c.clipSourceMissing(clipSourceMissing[1]);

  const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
  if (clipDownloadFailed) return c.clipDlFail(clipDownloadFailed[1]);

  const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
  if (clipEmpty) return c.clipEmpty(clipEmpty[1]);

  const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
  if (userNotFoundMatch) return c.userNotFound(userNotFoundMatch[1]);

  const insufficientCoinsMatch = trimmed.match(
    /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
  );
  if (insufficientCoinsMatch) return c.insufficientCoins(insufficientCoinsMatch[1], insufficientCoinsMatch[2]);

  const statusErrMatch = trimmed.match(
    /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
  );
  if (statusErrMatch) {
    const fn = c.statusMap[statusErrMatch[1]];
    return fn ? fn(statusErrMatch[2]) : c.reqFail(statusErrMatch[2]);
  }

  const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
  if (serverErrMatch) return c.reqFail(serverErrMatch[1]);

  if (/gagal memproses respons server/i.test(trimmed)) return c.parseFail;
  if (/upload gagal/i.test(trimmed)) return c.uploadFail;
  if (/failed to fetch|network/i.test(trimmed)) return c.netFail;

  return trimmed;
}

export function translateError(raw: string, language: AppLanguage): string {
  if (!raw) return raw;
  const trimmed = normalizeRawMediaError(raw);
  if (language === 'id') return trimmed;
  if (isExtraLanguage(language)) return translateExtraError(trimmed, language);

  if (language === 'hi') {
    if (EXACT_ERROR_HI[trimmed]) return EXACT_ERROR_HI[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'डाउनलोड के लिए वीडियो रेंडर करने में विफल।';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'संगीत और वीडियो मिलाने में विफल।';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'वीडियो निर्यात करने में विफल।';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return 'स्थायी संग्रहण में वीडियो डेटा सहेजने में विफल।';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'OTP भेजने में विफल।';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Supabase सत्र सत्यापित करने में विफल।';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'सर्वर पर Supabase बकेट उपलब्ध नहीं है।';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'स्टोरेज बकेट जाँचने में विफल।';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'Supabase Storage से कनेक्शन विफल रहा।';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return 'Supabase Storage में वीडियो फ़ाइल अपलोड करने में विफल।';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'Supabase Storage में अपलोड बाधित हो गया।';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'Supabase डेटाबेस में वीडियो डेटा सहेजने में विफल।';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'Supabase डेटाबेस कनेक्शन विफल रहा।';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return 'अमान्य टोकन — Fonnte टोकन का फ़ॉर्मेट मान्य नहीं है।';
    }
    if (trimmed.startsWith('Invalid Token — Token Fonnte ditolak')) {
      return 'अमान्य टोकन — Fonnte सर्वर द्वारा टोकन अस्वीकार किया गया। सक्रिय Device Token जाँचें।';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'टोकन समाप्त — Fonnte डिवाइस टोकन या सदस्यता की अवधि समाप्त हो गई है।';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'डिवाइस डिस्कनेक्ट — Fonnte डैशबोर्ड पर WhatsApp डिवाइस पुनः कनेक्ट करें।';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'लक्ष्य नंबर Fonnte प्रेषक WhatsApp नंबर के समान नहीं हो सकता। कृपया कोई अन्य नंबर उपयोग करें।';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'लक्ष्य WhatsApp नंबर अमान्य है या WhatsApp पर पंजीकृत नहीं है।';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'WhatsApp OTP भेजने में विफल।';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Fonnte WhatsApp API (${nameMatch[1]}) से सफलतापूर्वक जुड़ गया।`
        : 'Fonnte WhatsApp API से सफलतापूर्वक जुड़ गया।';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `DeepL अनुवाद API (${usageMatch[1]}) से जुड़ गया।`
        : 'DeepL अनुवाद API से जुड़ गया।';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Translation API से जुड़ गया (परीक्षण: "${testMatch[1]}")।`
        : 'Translation API से जुड़ गया।';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Fonnte सर्वर से कनेक्शन विफल रहा। नेटवर्क जाँचें और पुनः प्रयास करें।';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `OTP पुनः भेजने से पहले ${waitOtpMatch[1]} सेकंड प्रतीक्षा करें।`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `OTP कोड मेल नहीं खाता। शेष प्रयास: ${remainingOtpMatch[1]}।`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `देश (${phoneCountryRequiredMatch[1]}) के लिए मान्य WhatsApp नंबर दर्ज करें।`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `${phoneDigitsMatch[1]} के लिए WhatsApp नंबर अमान्य है (देश कोड के बाद ${phoneDigitsMatch[2]}–${phoneDigitsMatch[3]} अंक होने चाहिए)।`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `${clipProcMatch[2]} में से क्लिप ${clipProcMatch[1]} प्रोसेस हो रही है...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `सर्वर पर क्लिप #${clipNotFoundServer[1]} की वीडियो फ़ाइल नहीं मिली।`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `स्रोत क्लिप #${clipSourceMissing[1]} की वीडियो फ़ाइल नहीं मिली।`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `स्रोत क्लिप #${clipDownloadFailed[1]} डाउनलोड करने में विफल।`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `स्रोत क्लिप #${clipEmpty[1]} फ़ाइल खाली है।`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `उपयोगकर्ता @${userNotFoundMatch[1]} नहीं मिला।`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `सिक्कों की शेष राशि अपर्याप्त है। आवश्यक ${insufficientCoinsMatch[1]} सिक्के, आपका शेष ${insufficientCoinsMatch[2]} सिक्के।`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `OTP भेजने में विफल (${code})।`,
        'Verifikasi OTP gagal': `OTP सत्यापन विफल (${code})।`,
        'Pendaftaran WhatsApp gagal': `WhatsApp पंजीकरण विफल (${code})।`,
        'Pengiriman pesan gagal': `संदेश भेजने में विफल (${code})।`,
        'Gagal menerjemahkan': `अनुवाद करने में विफल (${code})।`,
        'Gagal menerjemahkan dengan DeepL': `DeepL अनुवाद विफल (${code})।`,
        'API Key DeepL ditolak': `DeepL API कुंजी अस्वीकृत (${code})।`,
      };
      return map[statusErrMatch[1]] ?? `अनुरोध विफल (${code})।`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `अनुरोध विफल (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'सर्वर प्रतिक्रिया प्रोसेस करने में विफल।';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'फ़ाइल अपलोड विफल।';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'सर्वर से संपर्क नहीं हो सका। कृपया अपना इंटरनेट कनेक्शन जाँचें।';
    }
    if (/[\u0900-\u097F]/.test(trimmed)) {
      return trimmed;
    }
    return 'अप्रत्याशित त्रुटि हुई। कृपया पुनः प्रयास करें।';
  }

  if (language === 'es') {
    if (EXACT_ERROR_ES[trimmed]) return EXACT_ERROR_ES[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'No se pudo procesar la descarga del video.';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'No se pudo mezclar la música con el video.';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'No se pudo exportar el video.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return 'No se pudo guardar el video en el almacenamiento permanente.';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return 'Token no válido — El token de Fonnte fue rechazado o tiene formato incorrecto.';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'Token expirado — Renueva tu token o dispositivo en el panel de Fonnte.';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'Dispositivo desconectado — Reconecta tu WhatsApp en el panel de Fonnte.';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'El número de destino no puede ser igual al número emisor de Fonnte.';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'El número de WhatsApp de destino no es válido o no está registrado.';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Conectado a Fonnte WhatsApp API (${nameMatch[1]}).`
        : 'Conectado a Fonnte WhatsApp API.';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `Conectado a DeepL Translation API (${usageMatch[1]}).`
        : 'Conectado a DeepL Translation API.';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Conectado a Translation API (prueba: "${testMatch[1]}").`
        : 'Conectado a Translation API.';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Error al conectar con el servidor de Fonnte. Verifica tu conexión e inténtalo de nuevo.';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `Espera ${waitOtpMatch[1]} segundos antes de reenviar el OTP.`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `El código OTP no coincide. Intentos restantes: ${remainingOtpMatch[1]}.`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `Ingresa un número de WhatsApp válido para el país (${phoneCountryRequiredMatch[1]}).`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `Número de WhatsApp no válido para ${phoneDigitsMatch[1]} (debe tener entre ${phoneDigitsMatch[2]} y ${phoneDigitsMatch[3]} dígitos después del prefijo).`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `Procesando clip ${clipProcMatch[1]} de ${clipProcMatch[2]}...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `No se encontró el archivo de video del clip #${clipNotFoundServer[1]} en el servidor.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `No se encontró el archivo de video fuente #${clipSourceMissing[1]}.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `No se pudo descargar el clip fuente #${clipDownloadFailed[1]}.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `El archivo del clip fuente #${clipEmpty[1]} está vacío.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `Usuario @${userNotFoundMatch[1]} no encontrado.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `Saldo de monedas insuficiente. Se necesitan ${insufficientCoinsMatch[1]} monedas; tu saldo es ${insufficientCoinsMatch[2]}.`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `No se pudo enviar el OTP (${code}).`,
        'Verifikasi OTP gagal': `La verificación del OTP falló (${code}).`,
        'Pendaftaran WhatsApp gagal': `Error en el registro por WhatsApp (${code}).`,
        'Pengiriman pesan gagal': `No se pudo enviar el mensaje (${code}).`,
        'Gagal menerjemahkan': `Error al traducir (${code}).`,
        'Gagal menerjemahkan dengan DeepL': `Error al traducir con DeepL (${code}).`,
        'API Key DeepL ditolak': `Clave API de DeepL rechazada (${code}).`,
      };
      return map[statusErrMatch[1]] ?? `Error en la solicitud (${code}).`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `Error en la solicitud (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'No se pudo procesar la respuesta del servidor.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'Error al subir el archivo.';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'No se pudo conectar al servidor. Verifica tu conexión a internet.';
    }
    return trimmed;
  }

  if (language === 'fr') {
    if (EXACT_ERROR_FR[trimmed]) return EXACT_ERROR_FR[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'Échec du rendu de la vidéo téléchargée.';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'Impossible de mixer la musique et la vidéo.';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'Échec de l’exportation de la vidéo.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return 'Impossible d’enregistrer la vidéo dans le stockage permanent.';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'Échec de l’envoi du code OTP.';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Impossible de vérifier la session Supabase.';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'Le bucket Supabase est indisponible sur le serveur.';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'Impossible de vérifier le bucket de stockage.';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'Échec de connexion à Supabase Storage.';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return 'Échec de l’envoi de la vidéo vers Supabase Storage.';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'L’envoi vers Supabase Storage a été interrompu.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'Impossible d’enregistrer les données vidéo dans la base Supabase.';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'Échec de connexion à la base de données Supabase.';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return 'Jeton non valide — Le format du jeton Fonnte est incorrect.';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return 'Jeton non valide — Le jeton Fonnte a été refusé. Vérifiez le jeton de l’appareil actif.';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'Jeton expiré — Renouvelez votre jeton ou abonnement dans le panneau Fonnte.';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'Appareil déconnecté — Reconnectez votre WhatsApp dans le tableau de bord Fonnte.';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'Le numéro destinataire ne peut pas être identique au numéro WhatsApp émetteur de Fonnte.';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'Le numéro WhatsApp destinataire n’est pas valide ou n’est pas inscrit sur WhatsApp.';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'L’envoi du code OTP WhatsApp a échoué.';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Connecté à Fonnte WhatsApp API (${nameMatch[1]}).`
        : 'Connecté à Fonnte WhatsApp API.';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `Connecté à l’API de traduction DeepL (${usageMatch[1]}).`
        : 'Connecté à l’API de traduction DeepL.';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Connecté à Translation API (test : « ${testMatch[1]} »).`
        : 'Connecté à Translation API.';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Impossible de se connecter au serveur Fonnte. Vérifiez votre réseau et réessayez.';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `Attendez ${waitOtpMatch[1]} secondes avant de renvoyer le code OTP.`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `Le code OTP ne correspond pas. Tentatives restantes : ${remainingOtpMatch[1]}.`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `Saisissez un numéro WhatsApp valide pour le pays (${phoneCountryRequiredMatch[1]}).`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `Numéro WhatsApp non valide pour ${phoneDigitsMatch[1]} (doit comporter de ${phoneDigitsMatch[2]} à ${phoneDigitsMatch[3]} chiffres après l’indicatif).`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `Traitement de la séquence ${clipProcMatch[1]} sur ${clipProcMatch[2]}...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `Fichier vidéo de la séquence n°${clipNotFoundServer[1]} introuvable sur le serveur.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `Fichier vidéo source n°${clipSourceMissing[1]} introuvable.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `Échec du téléchargement de la séquence source n°${clipDownloadFailed[1]}.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `Le fichier de la séquence source n°${clipEmpty[1]} est vide.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `Utilisateur @${userNotFoundMatch[1]} introuvable.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `Solde de pièces insuffisant. Il faut ${insufficientCoinsMatch[1]} pièces, votre solde est de ${insufficientCoinsMatch[2]} pièces.`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `Échec de l’envoi du code OTP (${code}).`,
        'Verifikasi OTP gagal': `La vérification du code OTP a échoué (${code}).`,
        'Pendaftaran WhatsApp gagal': `L’inscription via WhatsApp a échoué (${code}).`,
        'Pengiriman pesan gagal': `Échec de l’envoi du message (${code}).`,
        'Gagal menerjemahkan': `Échec de la traduction (${code}).`,
        'Gagal menerjemahkan dengan DeepL': `Échec de la traduction avec DeepL (${code}).`,
        'API Key DeepL ditolak': `Clé API DeepL refusée (${code}).`,
      };
      return map[statusErrMatch[1]] ?? `La requête a échoué (${code}).`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `La requête a échoué (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'Impossible de traiter la réponse du serveur.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'Échec de l’envoi du fichier.';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'Impossible de joindre le serveur. Vérifiez votre connexion Internet.';
    }
    return trimmed;
  }

  if (language === 'it') {
    if (EXACT_ERROR_IT[trimmed]) return EXACT_ERROR_IT[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'Impossibile elaborare il video per il download.';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'Impossibile unire musica e video.';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'Esportazione del video non riuscita.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return 'Impossibile salvare il video nell’archivio permanente.';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'Invio del codice OTP non riuscito.';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Impossibile verificare la sessione Supabase.';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'Il bucket Supabase non è disponibile sul server.';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'Impossibile verificare il bucket di archiviazione.';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'Connessione a Supabase Storage non riuscita.';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return 'Caricamento del video su Supabase Storage non riuscito.';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'Caricamento su Supabase Storage interrotto.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'Impossibile salvare i dati del video nel database Supabase.';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'Connessione al database Supabase non riuscita.';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return 'Token non valido — Il formato del token Fonnte non è corretto.';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return 'Token non valido — Il token Fonnte è stato rifiutato. Verifica il token del dispositivo attivo.';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'Token scaduto — Rinnova il token o l’abbonamento nel pannello Fonnte.';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'Dispositivo disconnesso — Riconnetti WhatsApp dalla dashboard Fonnte.';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'Il numero destinatario non può coincidere con il numero mittente WhatsApp di Fonnte.';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'Il numero WhatsApp destinatario non è valido o non è registrato su WhatsApp.';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'Invio del codice OTP WhatsApp non riuscito.';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Connesso a Fonnte WhatsApp API (${nameMatch[1]}).`
        : 'Connesso a Fonnte WhatsApp API.';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `Connesso a DeepL Translation API (${usageMatch[1]}).`
        : 'Connesso a DeepL Translation API.';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Connesso a Translation API (test: "${testMatch[1]}").`
        : 'Connesso a Translation API.';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Impossibile connettersi al server Fonnte. Controlla la rete e riprova.';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `Attendi ${waitOtpMatch[1]} secondi prima di inviare un altro codice OTP.`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `Il codice OTP non corrisponde. Tentativi rimasti: ${remainingOtpMatch[1]}.`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `Inserisci un numero WhatsApp valido per il Paese (${phoneCountryRequiredMatch[1]}).`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `Numero WhatsApp non valido per ${phoneDigitsMatch[1]} (deve avere da ${phoneDigitsMatch[2]} a ${phoneDigitsMatch[3]} cifre dopo il prefisso).`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `Elaborazione clip ${clipProcMatch[1]} di ${clipProcMatch[2]}...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `File video della clip n. ${clipNotFoundServer[1]} non trovato sul server.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `File video sorgente n. ${clipSourceMissing[1]} non trovato.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `Impossibile scaricare la clip sorgente n. ${clipDownloadFailed[1]}.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `Il file della clip sorgente n. ${clipEmpty[1]} è vuoto.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `Utente @${userNotFoundMatch[1]} non trovato.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `Saldo monete insufficiente. Servono ${insufficientCoinsMatch[1]} monete, il tuo saldo è ${insufficientCoinsMatch[2]} monete.`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `Invio codice OTP non riuscito (${code}).`,
        'Verifikasi OTP gagal': `Verifica codice OTP non riuscita (${code}).`,
        'Pendaftaran WhatsApp gagal': `Registrazione WhatsApp non riuscita (${code}).`,
        'Pengiriman pesan gagal': `Invio messaggio non riuscito (${code}).`,
        'Gagal menerjemahkan': `Traduzione non riuscita (${code}).`,
        'Gagal menerjemahkan dengan DeepL': `Traduzione con DeepL non riuscita (${code}).`,
        'API Key DeepL ditolak': `Chiave API DeepL rifiutata (${code}).`,
      };
      return map[statusErrMatch[1]] ?? `Richiesta non riuscita (${code}).`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `Richiesta non riuscita (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'Impossibile elaborare la risposta del server.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'Caricamento del file non riuscito.';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'Impossibile raggiungere il server. Controlla la connessione Internet.';
    }
    return trimmed;
  }

  if (language === 'de' || language === 'nl' || language === 'pl') {
    return translateDeNlPlError(trimmed, language);
  }

  if (
    language === 'fil' ||
    language === 'my' ||
    language === 'km' ||
    language === 'lo' ||
    language === 'ne'
  ) {
    return translateSeaSouthAsiaError(trimmed, language);
  }

  if (language === 'sw') {
    if (EXACT_ERROR_SW[trimmed]) return EXACT_ERROR_SW[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'Imeshindwa kuchakata video kwa ajili ya kupakua.';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'Imeshindwa kuchanganya muziki na video.';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'Imeshindwa kuhamisha video.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return 'Imeshindwa kuhifadhi taarifa za video kwenye hifadhi ya kudumu.';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'Imeshindwa kutuma msimbo wa OTP.';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Imeshindwa kuthibitisha kipindi cha Supabase.';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'Hifadhi ya bucket ya Supabase haipatikani kwenye seva.';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'Imeshindwa kukagua bucket ya hifadhi.';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'Muunganisho na Supabase Storage umeshindikana.';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return 'Imeshindwa kupakia video kwenye Supabase Storage.';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'Upakiaji kwenda Supabase Storage umekatizwa.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'Imeshindwa kuhifadhi data ya video kwenye hifadhidata ya Supabase.';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'Muunganisho kwenye hifadhidata ya Supabase umeshindwa.';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return 'Tokeni si sahihi — Muundo wa tokeni ya Fonnte si sahihi.';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return 'Tokeni si sahihi — Tokeni ya Fonnte imekataliwa. Kagua tokeni ya kifaa kinachotumika.';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'Muda wa tokeni umeisha — Sasisha tokeni au usajili wako kwenye jopo la Fonnte.';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'Kifaa kimekatika — Unganisha tena WhatsApp yako kwenye dashibodi ya Fonnte.';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'Namba ya mpokeaji haiwezi kuwa sawa na namba ya mtumaji wa WhatsApp kwenye Fonnte.';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'Namba ya WhatsApp ya mpokeaji si sahihi au haijasajiliwa kwenye WhatsApp.';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'Utumaji wa msimbo wa OTP ya WhatsApp umeshindikana.';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Imeunganishwa na Fonnte WhatsApp API (${nameMatch[1]}).`
        : 'Imeunganishwa na Fonnte WhatsApp API.';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `Imeunganishwa na DeepL Translation API (${usageMatch[1]}).`
        : 'Imeunganishwa na DeepL Translation API.';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Imeunganishwa na Translation API (jaribio: "${testMatch[1]}").`
        : 'Imeunganishwa na Translation API.';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Imeshindwa kuunganisha na seva ya Fonnte. Kagua mtandao wako kisha jaribu tena.';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `Subiri sekunde ${waitOtpMatch[1]} kabla ya kutuma tena msimbo wa OTP.`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `Msimbo wa OTP haulingani. Majaribio yaliyosalia: ${remainingOtpMatch[1]}.`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `Weka namba sahihi ya WhatsApp kwa nchi (${phoneCountryRequiredMatch[1]}).`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `Namba ya WhatsApp si sahihi kwa ${phoneDigitsMatch[1]} (lazima iwe na tarakimu ${phoneDigitsMatch[2]} hadi ${phoneDigitsMatch[3]} baada ya msimbo wa nchi).`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `Inachakata kipande ${clipProcMatch[1]} kati ya ${clipProcMatch[2]}...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `Faili la video la kipande namba ${clipNotFoundServer[1]} halipatikani kwenye seva.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `Faili la video chanzo namba ${clipSourceMissing[1]} halipatikani.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `Imeshindwa kupakua kipande chanzo namba ${clipDownloadFailed[1]}.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `Faili la kipande chanzo namba ${clipEmpty[1]} ni tupu.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `Mtumiaji @${userNotFoundMatch[1]} hapatikani.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `Salio la sarafu halitoshi. Zinahitajika sarafu ${insufficientCoinsMatch[1]}, salio lako ni sarafu ${insufficientCoinsMatch[2]}.`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `Imeshindwa kutuma msimbo wa OTP (${code}).`,
        'Verifikasi OTP gagal': `Uthibitishaji wa OTP umeshindwa (${code}).`,
        'Pendaftaran WhatsApp gagal': `Usajili wa WhatsApp umeshindwa (${code}).`,
        'Pengiriman pesan gagal': `Utumaji wa ujumbe umeshindwa (${code}).`,
        'Gagal menerjemahkan': `Imeshindwa kutafsiri (${code}).`,
        'Gagal menerjemahkan dengan DeepL': `Tafsiri kupitia DeepL imeshindwa (${code}).`,
        'API Key DeepL ditolak': `Ufunguo wa API wa DeepL umekataliwa (${code}).`,
      };
      return map[statusErrMatch[1]] ?? `Ombi limeshindikana (${code}).`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `Ombi limeshindikana (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'Imeshindwa kuchakata jibu la seva.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'Upakiaji wa faili umeshindikana.';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'Imeshindwa kuwasiliana na seva. Kagua muunganisho wako wa intaneti.';
    }
    return trimmed;
  }

  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') {
    const isBr = language === 'pt-BR';
    if (EXACT_ERROR_PT[trimmed]) return EXACT_ERROR_PT[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return isBr ? 'Falha ao processar o vídeo para download.' : 'Falha ao processar o vídeo para transferência.';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return isBr ? 'Não foi possível mixar a música com o vídeo.' : 'Não foi possível misturar a música com o vídeo.';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'Falha ao exportar o vídeo.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return isBr
        ? 'Não foi possível salvar os dados do vídeo no armazenamento permanente.'
        : 'Não foi possível guardar os dados do vídeo no armazenamento permanente.';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'Falha ao enviar o código OTP.';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Não foi possível verificar a sessão do Supabase.';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'O bucket do Supabase não está disponível no servidor.';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'Não foi possível verificar o bucket de armazenamento.';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return isBr ? 'Falha na conexão ao Supabase Storage.' : 'Falha na ligação ao Supabase Storage.';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return isBr
        ? 'Falha ao enviar o arquivo de vídeo para o Supabase Storage.'
        : 'Falha ao enviar o ficheiro de vídeo para o Supabase Storage.';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'O envio para o Supabase Storage foi interrompido.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return isBr
        ? 'Não foi possível salvar os dados do vídeo no banco Supabase.'
        : 'Não foi possível guardar os dados do vídeo na base de dados Supabase.';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return isBr
        ? 'Falha na conexão com o banco de dados Supabase.'
        : 'Falha na ligação à base de dados Supabase.';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return isBr
        ? 'Token inválido — O formato do token Fonnte está incorreto.'
        : 'Token inválido — O formato do token Fonnte é inválido.';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return 'Token inválido — O token Fonnte foi recusado. Verifique o token do dispositivo ativo.';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'Token expirado — Renove o seu token ou subscrição no painel Fonnte.';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return isBr
        ? 'Dispositivo desconectado — Reconecte seu WhatsApp no painel do Fonnte.'
        : 'Dispositivo desligado — Volte a ligar o seu WhatsApp no painel do Fonnte.';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'O número de destino não pode ser igual ao número de WhatsApp emissor do Fonnte.';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return isBr
        ? 'O número de WhatsApp de destino não é válido ou não está cadastrado no WhatsApp.'
        : 'O número de WhatsApp de destino não é válido ou não está registado no WhatsApp.';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'O envio do código OTP por WhatsApp falhou.';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `${isBr ? 'Conectado' : 'Ligado'} à API WhatsApp Fonnte (${nameMatch[1]}).`
        : `${isBr ? 'Conectado' : 'Ligado'} à API WhatsApp Fonnte.`;
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `${isBr ? 'Conectado' : 'Ligado'} à API de tradução DeepL (${usageMatch[1]}).`
        : `${isBr ? 'Conectado' : 'Ligado'} à API de tradução DeepL.`;
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `${isBr ? 'Conectado' : 'Ligado'} à Translation API (teste: "${testMatch[1]}").`
        : `${isBr ? 'Conectado' : 'Ligado'} à Translation API.`;
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return isBr
        ? 'Não foi possível conectar ao servidor do Fonnte. Verifique sua internet e tente novamente.'
        : 'Não foi possível ligar ao servidor do Fonnte. Verifique a sua ligação e tente novamente.';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `Aguarde ${waitOtpMatch[1]} segundos antes de reenviar o código OTP.`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `O código OTP não coincide. Tentativas restantes: ${remainingOtpMatch[1]}.`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return isBr
        ? `Digite um número de WhatsApp válido para o país (${phoneCountryRequiredMatch[1]}).`
        : `Introduza um número de WhatsApp válido para o país (${phoneCountryRequiredMatch[1]}).`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `Número de WhatsApp inválido para ${phoneDigitsMatch[1]} (deve ter entre ${phoneDigitsMatch[2]} e ${phoneDigitsMatch[3]} dígitos após o indicativo).`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return isBr
        ? `Processando clipe ${clipProcMatch[1]} de ${clipProcMatch[2]}...`
        : `A processar sequência ${clipProcMatch[1]} de ${clipProcMatch[2]}...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return isBr
        ? `Arquivo de vídeo do clipe n.º ${clipNotFoundServer[1]} não encontrado no servidor.`
        : `Ficheiro de vídeo da sequência n.º ${clipNotFoundServer[1]} não encontrado no servidor.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return isBr
        ? `Arquivo de vídeo de origem n.º ${clipSourceMissing[1]} não encontrado.`
        : `Ficheiro de vídeo de origem n.º ${clipSourceMissing[1]} não encontrado.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return isBr
        ? `Falha ao baixar o clipe de origem n.º ${clipDownloadFailed[1]}.`
        : `Falha ao transferir a sequência de origem n.º ${clipDownloadFailed[1]}.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return isBr
        ? `O arquivo do clipe de origem n.º ${clipEmpty[1]} está vazio.`
        : `O ficheiro da sequência de origem n.º ${clipEmpty[1]} está vazio.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return isBr
        ? `Usuário @${userNotFoundMatch[1]} não encontrado.`
        : `Utilizador @${userNotFoundMatch[1]} não encontrado.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `Saldo de moedas insuficiente. São necessárias ${insufficientCoinsMatch[1]} moedas e o saldo atual é ${insufficientCoinsMatch[2]} moedas.`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `Falha ao enviar o código OTP (${code}).`,
        'Verifikasi OTP gagal': `A verificação do código OTP falhou (${code}).`,
        'Pendaftaran WhatsApp gagal': `${isBr ? 'O cadastro' : 'O registo'} via WhatsApp falhou (${code}).`,
        'Pengiriman pesan gagal': `Falha ao enviar a mensagem (${code}).`,
        'Gagal menerjemahkan': `Falha ao traduzir (${code}).`,
        'Gagal menerjemahkan dengan DeepL': `Falha ao traduzir com DeepL (${code}).`,
        'API Key DeepL ditolak': `Chave API DeepL recusada (${code}).`,
      };
      return map[statusErrMatch[1]] ?? `O pedido falhou (${code}).`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `O pedido falhou (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'Não foi possível processar a resposta do servidor.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return isBr ? 'Falha ao enviar o arquivo.' : 'Falha ao carregar o ficheiro.';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return isBr
        ? 'Não foi possível conectar ao servidor. Verifique sua internet.'
        : 'Não foi possível contactar o servidor. Verifique a sua ligação à Internet.';
    }
    return trimmed;
  }

  if (language === 'ar') {
    if (EXACT_ERROR_AR[trimmed]) return EXACT_ERROR_AR[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'تعذرت معالجة تنزيل الفيديو.';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'تعذر دمج الموسيقى مع الفيديو.';
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `جارٍ معالجة المقطع ${clipProcMatch[1]} من ${clipProcMatch[2]}...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `لم يتم العثور على ملف الفيديو للمقطع رقم ${clipNotFoundServer[1]} على الخادم.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `لم يتم العثور على ملف الفيديو الأصلي رقم ${clipSourceMissing[1]}.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `تعذر تنزيل المقطع الأصلي رقم ${clipDownloadFailed[1]}.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `ملف المقطع الأصلي رقم ${clipEmpty[1]} فارغ.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `لم يتم العثور على المستخدم @${userNotFoundMatch[1]}.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `رصيد العملات غير كافٍ. المطلوب ${insufficientCoinsMatch[1]} عملة، ورصيدك ${insufficientCoinsMatch[2]} عملة.`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `فشل الطلب (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'تعذرت معالجة استجابة الخادم.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'فشل رفع الملف.';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت.';
    }
    if (/[\u0600-\u06FF]/.test(trimmed)) {
      return trimmed;
    }
    return 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
  }

  if (language === 'zh-CN') {
    if (EXACT_ERROR_ZH[trimmed]) return EXACT_ERROR_ZH[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return '合成下载视频失败，请重试。';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return '合成背景音乐与视频失败。';
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `正在处理第 ${clipProcMatch[1]} / ${clipProcMatch[2]} 个片段...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `服务器上未找到第 ${clipNotFoundServer[1]} 个片段的视频文件。`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `未找到第 ${clipSourceMissing[1]} 个源片段的视频文件。`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `下载第 ${clipDownloadFailed[1]} 个源片段失败。`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `第 ${clipEmpty[1]} 个源片段文件为空。`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `未找到用户 @${userNotFoundMatch[1]}。`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `金币余额不足。本次需要 ${insufficientCoinsMatch[1]} 金币，当前余额 ${insufficientCoinsMatch[2]} 金币。`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `请求失败 (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return '解析服务器响应失败';
    }
    if (/upload gagal/i.test(trimmed)) {
      return '文件上传失败';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return '网络连接异常，请检查网络后重试。';
    }
    if (/[\u4E00-\u9FFF]/.test(trimmed)) {
      return trimmed;
    }
    return '发生未知错误，请稍后重试。';
  }

  if (language === 'th') {
    if (EXACT_ERROR_TH[trimmed]) return EXACT_ERROR_TH[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'ประมวลผลวิดีโอสำหรับดาวน์โหลดไม่สำเร็จ';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'ผสมเสียงเพลงกับวิดีโอไม่สำเร็จ';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'ส่งออกวิดีโอไม่สำเร็จ';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return 'บันทึกข้อมูลวิดีโอไปยังที่เก็บถาวรไม่สำเร็จ';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'ส่งรหัส OTP ไม่สำเร็จ';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'ตรวจสอบเซสชัน Supabase ไม่สำเร็จ';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'ไม่พบพื้นที่จัดเก็บข้อมูล Supabase บนเซิร์ฟเวอร์';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'ตรวจสอบพื้นที่จัดเก็บข้อมูลไม่สำเร็จ';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'เชื่อมต่อ Supabase Storage ไม่สำเร็จ';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return 'อัปโหลดไฟล์วิดีโอไปยัง Supabase Storage ไม่สำเร็จ';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'การอัปโหลดไปยัง Supabase Storage ขาดการเชื่อมต่อ';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'บันทึกข้อมูลวิดีโอลงฐานข้อมูล Supabase ไม่สำเร็จ';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'เชื่อมต่อฐานข้อมูล Supabase ไม่สำเร็จ';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return 'โทเค็นไม่ถูกต้อง — รูปแบบโทเค็น Fonnte ไม่ถูกต้อง';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return 'โทเค็นไม่ถูกต้อง — เซิร์ฟเวอร์ Fonnte ปฏิเสธโทเค็น โปรดตรวจสอบโทเค็นอุปกรณ์ที่ใช้งานอยู่';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'โทเค็นหมดอายุ — โปรดต่ออายุโทเค็นหรือแพ็กเกจในแดชบอร์ด Fonnte';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'อุปกรณ์ตัดการเชื่อมต่อ — โปรดเชื่อมต่ออุปกรณ์ WhatsApp ในแดชบอร์ด Fonnte อีกครั้ง';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'หมายเลขปลายทางต้องไม่ซ้ำกับหมายเลข WhatsApp ผู้ส่งของ Fonnte โปรดใช้หมายเลขอื่น';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'หมายเลข WhatsApp ปลายทางไม่ถูกต้องหรือยังไม่ได้ลงทะเบียนบน WhatsApp';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'ส่งรหัส OTP ทาง WhatsApp ไม่สำเร็จ';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `เชื่อมต่อกับ Fonnte WhatsApp API (${nameMatch[1]}) เรียบร้อยแล้ว`
        : 'เชื่อมต่อกับ Fonnte WhatsApp API เรียบร้อยแล้ว';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `เชื่อมต่อกับ DeepL Translation API (${usageMatch[1]}) เรียบร้อยแล้ว`
        : 'เชื่อมต่อกับ DeepL Translation API เรียบร้อยแล้ว';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `เชื่อมต่อกับ Translation API เรียบร้อยแล้ว (ทดสอบ: "${testMatch[1]}")`
        : 'เชื่อมต่อกับ Translation API เรียบร้อยแล้ว';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Fonnte ได้ โปรดตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `โปรดรอ ${waitOtpMatch[1]} วินาทีก่อนส่งรหัส OTP อีกครั้ง`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `รหัส OTP ไม่ถูกต้อง เหลือโอกาสอีก ${remainingOtpMatch[1]} ครั้ง`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `โปรดกรอกหมายเลข WhatsApp ที่ถูกต้องสำหรับประเทศ (${phoneCountryRequiredMatch[1]})`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `หมายเลข WhatsApp สำหรับ ${phoneDigitsMatch[1]} ไม่ถูกต้อง (ต้องมี ${phoneDigitsMatch[2]}–${phoneDigitsMatch[3]} หลักหลังรหัสประเทศ)`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `กำลังประมวลผลคลิปที่ ${clipProcMatch[1]} จาก ${clipProcMatch[2]}...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `ไม่พบไฟล์วิดีโอของคลิปที่ ${clipNotFoundServer[1]} บนเซิร์ฟเวอร์`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `ไม่พบไฟล์วิดีโอต้นฉบับที่ ${clipSourceMissing[1]}`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `ดาวน์โหลดคลิปต้นฉบับที่ ${clipDownloadFailed[1]} ไม่สำเร็จ`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `ไฟล์คลิปต้นฉบับที่ ${clipEmpty[1]} ว่างเปล่า`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `ไม่พบผู้ใช้ @${userNotFoundMatch[1]}`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `ยอดเหรียญไม่เพียงพอ ต้องใช้ ${insufficientCoinsMatch[1]} เหรียญ ยอดคงเหลือของคุณมี ${insufficientCoinsMatch[2]} เหรียญ`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `ส่งรหัส OTP ไม่สำเร็จ (${code})`,
        'Verifikasi OTP gagal': `ยืนยันรหัส OTP ไม่สำเร็จ (${code})`,
        'Pendaftaran WhatsApp gagal': `สมัครสมาชิกด้วย WhatsApp ไม่สำเร็จ (${code})`,
        'Pengiriman pesan gagal': `ส่งข้อความไม่สำเร็จ (${code})`,
        'Gagal menerjemahkan': `แปลภาษาไม่สำเร็จ (${code})`,
        'Gagal menerjemahkan dengan DeepL': `แปลภาษาด้วย DeepL ไม่สำเร็จ (${code})`,
        'API Key DeepL ditolak': `คีย์ API DeepL ถูกปฏิเสธ (${code})`,
      };
      return map[statusErrMatch[1]] ?? `คำขอล้มเหลว (${code})`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `คำขอล้มเหลว (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'ประมวลผลการตอบกลับจากเซิร์ฟเวอร์ไม่สำเร็จ';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'อัปโหลดไฟล์ไม่สำเร็จ';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'ไม่สามารถติดต่อเซิร์ฟเวอร์ได้ โปรดตรวจสอบการเชื่อมต่ออินเทอร์เน็ตของคุณ';
    }
    if (/[\u0E00-\u0E7F]/.test(trimmed)) {
      return trimmed;
    }
    return 'เกิดข้อผิดพลาดที่ไม่คาดคิด โปรดลองใหม่อีกครั้ง';
  }

  if (language === 'ru') {
    if (EXACT_ERROR_RU[trimmed]) return EXACT_ERROR_RU[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'Не удалось обработать видео для скачивания.';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'Не удалось объединить музыку и видео.';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'Не удалось экспортировать видео.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return 'Не удалось сохранить данные видео в постоянное хранилище.';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'Не удалось отправить код OTP.';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Не удалось проверить сессию Supabase.';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'Хранилище Supabase недоступно на сервере.';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'Не удалось проверить бакет хранилища.';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'Не удалось подключиться к Supabase Storage.';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return 'Не удалось загрузить видеофайл в Supabase Storage.';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'Загрузка в Supabase Storage была прервана.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'Не удалось сохранить данные видео в базу данных Supabase.';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'Ошибка подключения к базе данных Supabase.';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return 'Неверный токен — неверный формат токена Fonnte.';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return 'Неверный токен — сервер Fonnte отклонил токен. Проверьте токен активного устройства.';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'Срок действия токена истёк — обновите токен или подписку в панели Fonnte.';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'Устройство отключено — переподключите WhatsApp в панели Fonnte.';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'Номер получателя не может совпадать с номером WhatsApp отправителя Fonnte. Используйте другой номер.';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'Номер WhatsApp получателя недействителен или не зарегистрирован в WhatsApp.';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'Не удалось отправить OTP через WhatsApp.';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Подключено к Fonnte WhatsApp API (${nameMatch[1]}).`
        : 'Подключено к Fonnte WhatsApp API.';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `Подключено к DeepL Translation API (${usageMatch[1]}).`
        : 'Подключено к DeepL Translation API.';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Подключено к Translation API (тест: «${testMatch[1]}»).`
        : 'Подключено к Translation API.';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Не удалось подключиться к серверу Fonnte. Проверьте интернет и попробуйте снова.';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `Подождите ${waitOtpMatch[1]} с перед повторной отправкой OTP.`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `Код OTP не подходит. Осталось попыток: ${remainingOtpMatch[1]}.`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `Введите корректный номер WhatsApp для страны (${phoneCountryRequiredMatch[1]}).`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `Некорректный номер WhatsApp для ${phoneDigitsMatch[1]} (требуется от ${phoneDigitsMatch[2]} до ${phoneDigitsMatch[3]} цифр после кода страны).`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `Обработка клипа ${clipProcMatch[1]} из ${clipProcMatch[2]}...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `Видеофайл клипа №${clipNotFoundServer[1]} не найден на сервере.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `Исходный видеофайл №${clipSourceMissing[1]} не найден.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `Не удалось скачать исходный клип №${clipDownloadFailed[1]}.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `Файл исходного клипа №${clipEmpty[1]} пуст.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `Пользователь @${userNotFoundMatch[1]} не найден.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `Недостаточно монет. Требуется ${insufficientCoinsMatch[1]} монет, ваш баланс: ${insufficientCoinsMatch[2]} монет.`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `Не удалось отправить код OTP (${code}).`,
        'Verifikasi OTP gagal': `Ошибка проверки кода OTP (${code}).`,
        'Pendaftaran WhatsApp gagal': `Ошибка регистрации через WhatsApp (${code}).`,
        'Pengiriman pesan gagal': `Не удалось отправить сообщение (${code}).`,
        'Gagal menerjemahkan': `Ошибка перевода (${code}).`,
        'Gagal menerjemahkan dengan DeepL': `Ошибка перевода через DeepL (${code}).`,
        'API Key DeepL ditolak': `Ключ DeepL API отклонён (${code}).`,
      };
      return map[statusErrMatch[1]] ?? `Ошибка запроса (${code}).`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `Ошибка запроса (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'Не удалось обработать ответ сервера.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'Ошибка загрузки файла.';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'Не удалось связаться с сервером. Проверьте подключение к интернету.';
    }
    if (/[\u0400-\u04FF]/.test(trimmed)) {
      return trimmed;
    }
    return 'Произошла непредвиденная ошибка. Пожалуйста, попробуйте снова.';
  }

  if (language === 'ko') {
    if (EXACT_ERROR_KO[trimmed]) return EXACT_ERROR_KO[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return '다운로드할 동영상을 렌더링하지 못했습니다.';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return '음악과 동영상을 믹싱하지 못했습니다.';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return '동영상을 내보내지 못했습니다.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return '동영상 데이터를 영구 저장소에 저장하지 못했습니다.';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'OTP 코드를 전송하지 못했습니다.';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Supabase 세션을 검증하지 못했습니다.';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return '서버에서 Supabase 저장소 버킷을 사용할 수 없습니다.';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return '저장소 버킷을 확인하지 못했습니다.';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'Supabase Storage에 연결하지 못했습니다.';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return '동영상 파일을 Supabase Storage에 업로드하지 못했습니다.';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'Supabase Storage 업로드가 중단되었습니다.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'Supabase 데이터베이스에 동영상 데이터를 저장하지 못했습니다.';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'Supabase 데이터베이스 연결에 실패했습니다.';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return '유효하지 않은 토큰 — Fonnte 토큰 형식이 올바르지 않습니다.';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return '유효하지 않은 토큰 — Fonnte 서버에서 토큰이 거부되었습니다. 활성 기기 토큰을 확인하세요.';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return '토큰 만료 — Fonnte 대시보드에서 토큰 또는 구독을 갱신해 주세요.';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return '기기 연결 끊김 — Fonnte 대시보드에서 WhatsApp을 다시 연결해 주세요.';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return '수신 번호는 Fonnte 발신 WhatsApp 번호와 같을 수 없습니다. 다른 번호를 사용해 주세요.';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return '수신 WhatsApp 번호가 유효하지 않거나 WhatsApp에 등록되어 있지 않습니다.';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'WhatsApp OTP 전송에 실패했습니다.';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Fonnte WhatsApp API에 연결되었습니다 (${nameMatch[1]}).`
        : 'Fonnte WhatsApp API에 연결되었습니다.';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `DeepL Translation API에 연결되었습니다 (${usageMatch[1]}).`
        : 'DeepL Translation API에 연결되었습니다.';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Translation API에 연결되었습니다 (테스트: "${testMatch[1]}").`
        : 'Translation API에 연결되었습니다.';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Fonnte 서버에 연결할 수 없습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `OTP를 다시 보내기 전에 ${waitOtpMatch[1]}초 기다려 주세요.`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `OTP 코드가 일치하지 않습니다. 남은 시도 횟수: ${remainingOtpMatch[1]}회.`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `국가(${phoneCountryRequiredMatch[1]})에 맞는 올바른 WhatsApp 번호를 입력해 주세요.`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `${phoneDigitsMatch[1]} 번호 형식이 올바르지 않습니다 (국가 코드 뒤 ${phoneDigitsMatch[2]}~${phoneDigitsMatch[3]}자리 필요).`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `클립 처리 중 (${clipProcMatch[1]}/${clipProcMatch[2]})...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `서버에서 ${clipNotFoundServer[1]}번 클립 동영상 파일을 찾을 수 없습니다.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `${clipSourceMissing[1]}번 원본 동영상 파일을 찾을 수 없습니다.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `${clipDownloadFailed[1]}번 원본 클립을 다운로드하지 못했습니다.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `${clipEmpty[1]}번 원본 클립 파일이 비어 있습니다.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `@${userNotFoundMatch[1]} 사용자를 찾을 수 없습니다.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `코인 잔액이 부족합니다. ${insufficientCoinsMatch[1]}코인이 필요하며 현재 잔액은 ${insufficientCoinsMatch[2]}코인입니다.`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `OTP 코드를 전송하지 못했습니다 (${code}).`,
        'Verifikasi OTP gagal': `OTP 인증에 실패했습니다 (${code}).`,
        'Pendaftaran WhatsApp gagal': `WhatsApp 가입에 실패했습니다 (${code}).`,
        'Pengiriman pesan gagal': `메시지 전송에 실패했습니다 (${code}).`,
        'Gagal menerjemahkan': `번역에 실패했습니다 (${code}).`,
        'Gagal menerjemahkan dengan DeepL': `DeepL 번역에 실패했습니다 (${code}).`,
        'API Key DeepL ditolak': `DeepL API 키가 거부되었습니다 (${code}).`,
      };
      return map[statusErrMatch[1]] ?? `요청에 실패했습니다 (${code}).`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `요청에 실패했습니다 (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return '서버 응답을 처리하지 못했습니다.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return '파일 업로드에 실패했습니다.';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return '서버에 연결할 수 없습니다. 인터넷 연결을 확인해 주세요.';
    }
    if (/[\uAC00-\uD7AF]/.test(trimmed)) {
      return trimmed;
    }
    return '예기치 않은 오류가 발생했습니다. 다시 시도해 주세요.';
  }

  if (language === 'tr') {
    if (EXACT_ERROR_TR[trimmed]) return EXACT_ERROR_TR[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'İndirilecek video işlenemedi.';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'Müzik ve video birleştirilemedi.';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'Video dışa aktarılamadı.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return 'Video verileri kalıcı depolamaya kaydedilemedi.';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'OTP kodu gönderilemedi.';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Supabase oturumu doğrulanamadı.';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'Sunucuda Supabase depolama alanı kullanılamıyor.';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'Depolama alanı kontrol edilemedi.';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'Supabase Storage bağlantısı başarısız oldu.';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return 'Video dosyası Supabase Storage alanına yüklenemedi.';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'Supabase Storage yüklemesi kesintiye uğradı.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'Video verileri Supabase veritabanına kaydedilemedi.';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'Supabase veritabanı bağlantısı başarısız oldu.';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return 'Geçersiz Belirteç — Fonnte belirteç biçimi hatalı.';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return 'Geçersiz Belirteç — Fonnte sunucusu belirteci reddetti. Etkin cihaz belirtecini kontrol edin.';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'Belirteç Süresi Doldu — Fonnte kontrol panelinden belirtecinizi veya aboneliğinizi yenileyin.';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'Cihaz Bağlantısı Kesildi — Fonnte kontrol panelinden WhatsApp’ı yeniden bağlayın.';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'Alıcı numara Fonnte gönderici WhatsApp numarasıyla aynı olamaz. Başka bir numara kullanın.';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'Hedef WhatsApp numarası geçersiz veya WhatsApp’ta kayıtlı değil.';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'WhatsApp OTP gönderimi başarısız oldu.';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Fonnte WhatsApp API bağlantısı kuruldu (${nameMatch[1]}).`
        : 'Fonnte WhatsApp API bağlantısı kuruldu.';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `DeepL Çeviri API bağlantısı kuruldu (${usageMatch[1]}).`
        : 'DeepL Çeviri API bağlantısı kuruldu.';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Çeviri API bağlantısı kuruldu (test: "${testMatch[1]}").`
        : 'Çeviri API bağlantısı kuruldu.';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Fonnte sunucusuna bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `OTP’yi tekrar göndermeden önce lütfen ${waitOtpMatch[1]} saniye bekleyin.`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `OTP kodu eşleşmiyor. Kalan deneme hakkı: ${remainingOtpMatch[1]}.`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `Lütfen (${phoneCountryRequiredMatch[1]}) ülkesi için geçerli bir WhatsApp numarası girin.`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `${phoneDigitsMatch[1]} için geçersiz WhatsApp numarası (ülke kodundan sonra ${phoneDigitsMatch[2]}–${phoneDigitsMatch[3]} hane olmalıdır).`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `Klip işleniyor (${clipProcMatch[1]}/${clipProcMatch[2]})...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `#${clipNotFoundServer[1]} numaralı klip video dosyası sunucuda bulunamadı.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `#${clipSourceMissing[1]} numaralı kaynak video dosyası bulunamadı.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `#${clipDownloadFailed[1]} numaralı kaynak klip indirilemedi.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `#${clipEmpty[1]} numaralı kaynak klip dosyası boş.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `@${userNotFoundMatch[1]} kullanıcısı bulunamadı.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `Yetersiz jeton bakiyesi. ${insufficientCoinsMatch[1]} jeton gerekiyor, bakiyeniz ${insufficientCoinsMatch[2]} jeton.`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `OTP kodu gönderilemedi (${code}).`,
        'Verifikasi OTP gagal': `OTP doğrulaması başarısız oldu (${code}).`,
        'Pendaftaran WhatsApp gagal': `WhatsApp kaydı başarısız oldu (${code}).`,
        'Pengiriman pesan gagal': `Mesaj gönderilemedi (${code}).`,
        'Gagal menerjemahkan': `Çeviri başarısız oldu (${code}).`,
        'Gagal menerjemahkan dengan DeepL': `DeepL ile çeviri başarısız oldu (${code}).`,
        'API Key DeepL ditolak': `DeepL API Anahtarı reddedildi (${code}).`,
      };
      return map[statusErrMatch[1]] ?? `İstek başarısız oldu (${code}).`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `İstek başarısız oldu (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'Sunucu yanıtı işlenemedi.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'Dosya yükleme başarısız oldu.';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edin.';
    }
    if (/[çğıİöşüÇĞÖŞÜ]/.test(trimmed)) {
      return trimmed;
    }
    return 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.';
  }

  if (language === 'ja') {
    if (EXACT_ERROR_JA[trimmed]) return EXACT_ERROR_JA[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'ダウンロード用動画のレンダリングに失敗しました。';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return '音楽と動画のミックスに失敗しました。';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return '動画の書き出しに失敗しました。';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return '動画データを永続ストレージに保存できませんでした。';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'OTP コードの送信に失敗しました。';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Supabase セッションの検証に失敗しました。';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'サーバー上で Supabase ストレージバケットが利用できません。';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'ストレージバケットの確認に失敗しました。';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'Supabase Storage への接続に失敗しました。';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return '動画ファイルを Supabase Storage にアップロードできませんでした。';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'Supabase Storage へのアップロードが中断されました。';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'Supabase データベースへの動画データ保存に失敗しました。';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'Supabase データベースへの接続に失敗しました。';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return '無効なトークン — Fonnte トークンの形式が正しくありません。';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return '無効なトークン — Fonnte サーバーによってトークンが拒否されました。有効なデバイストークンをご確認ください。';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'トークン期限切れ — Fonnte ダッシュボードでトークンまたは契約を更新してください。';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'デバイス切断 — Fonnte ダッシュボードから WhatsApp を再接続してください。';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return '宛先番号は Fonnte の送信元 WhatsApp 番号と同じにできません。別の番号をご使用ください。';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return '宛先の WhatsApp 番号が無効か、WhatsApp に登録されていません。';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'WhatsApp OTP の送信に失敗しました。';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Fonnte WhatsApp API に接続しました (${nameMatch[1]})。`
        : 'Fonnte WhatsApp API に接続しました。';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `DeepL 翻訳 API に接続しました (${usageMatch[1]})。`
        : 'DeepL 翻訳 API に接続しました。';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `翻訳 API に接続しました（テスト: "${testMatch[1]}"）。`
        : '翻訳 API に接続しました。';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Fonnte サーバーに接続できませんでした。インターネット接続を確認して再試行してください。';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `OTP を再送信する前に ${waitOtpMatch[1]}秒お待ちください。`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `OTP コードが一致しません。残り試行回数: ${remainingOtpMatch[1]}回。`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `国番号 (${phoneCountryRequiredMatch[1]}) に対応する有効な WhatsApp 番号を入力してください。`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `${phoneDigitsMatch[1]} の番号形式が正しくありません（国番号の後に ${phoneDigitsMatch[2]}〜${phoneDigitsMatch[3]}桁が必要です）。`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `クリップを処理中 (${clipProcMatch[1]}/${clipProcMatch[2]})...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `サーバー上で ${clipNotFoundServer[1]}番目のクリップ動画ファイルが見つかりません。`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `${clipSourceMissing[1]}番目の元動画ファイルが見つかりません。`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `${clipDownloadFailed[1]}番目の元クリップをダウンロードできませんでした。`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `${clipEmpty[1]}番目の元クリップファイルが空です。`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `ユーザー @${userNotFoundMatch[1]} が見つかりません。`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `コイン残高が不足しています。${insufficientCoinsMatch[1]}コイン必要ですが、現在の残高は ${insufficientCoinsMatch[2]}コインです。`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `OTP コードを送信できませんでした (${code})。`,
        'Verifikasi OTP gagal': `OTP 認証に失敗しました (${code})。`,
        'Pendaftaran WhatsApp gagal': `WhatsApp 登録に失敗しました (${code})。`,
        'Pengiriman pesan gagal': `メッセージの送信に失敗しました (${code})。`,
        'Gagal menerjemahkan': `翻訳に失敗しました (${code})。`,
        'Gagal menerjemahkan dengan DeepL': `DeepL での翻訳に失敗しました (${code})。`,
        'API Key DeepL ditolak': `DeepL API キーが拒否されました (${code})。`,
      };
      return map[statusErrMatch[1]] ?? `リクエストに失敗しました (${code})。`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `リクエストに失敗しました (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'サーバー応答の処理に失敗しました。';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'ファイルのアップロードに失敗しました。';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'サーバーに接続できませんでした。インターネット接続をご確認ください。';
    }
    if (/[\u3040-\u30FF\u4E00-\u9FFF]/.test(trimmed)) {
      return trimmed;
    }
    return '予期しないエラーが発生しました。もう一度お試しください。';
  }

  if (language === 'vi') {
    if (EXACT_ERROR_VI[trimmed]) return EXACT_ERROR_VI[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'Kết xuất video để tải xuống thất bại.';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'Trộn nhạc & video thất bại.';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'Xuất video thất bại.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return 'Không thể lưu dữ liệu video vào bộ nhớ vĩnh viễn.';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'Gửi mã OTP thất bại.';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Xác minh phiên Supabase thất bại.';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'Bucket lưu trữ Supabase không khả dụng trên máy chủ.';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'Không thể kiểm tra bucket lưu trữ.';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'Kết nối tới Supabase Storage thất bại.';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return 'Tải tệp video lên Supabase Storage thất bại.';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'Quá trình tải lên Supabase Storage bị gián đoạn.';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'Lưu dữ liệu video vào cơ sở dữ liệu Supabase thất bại.';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'Kết nối cơ sở dữ liệu Supabase thất bại.';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return 'Token không hợp lệ — Định dạng token Fonnte không đúng.';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return 'Token không hợp lệ — Máy chủ Fonnte đã từ chối token này. Vui lòng kiểm tra lại token thiết bị.';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'Token đã hết hạn — Vui lòng gia hạn token hoặc gói dịch vụ trên bảng điều khiển Fonnte.';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'Thiết bị mất kết nối — Vui lòng kết nối lại WhatsApp trong bảng điều khiển Fonnte.';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'Số nhận không được trùng với số WhatsApp gửi của Fonnte. Vui lòng sử dụng số khác.';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'Số WhatsApp nhận không hợp lệ hoặc chưa đăng ký WhatsApp.';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'Gửi OTP WhatsApp thất bại.';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Đã kết nối tới Fonnte WhatsApp API (${nameMatch[1]}).`
        : 'Đã kết nối tới Fonnte WhatsApp API.';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `Đã kết nối tới DeepL Translation API (${usageMatch[1]}).`
        : 'Đã kết nối tới DeepL Translation API.';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Đã kết nối tới Translation API (thử nghiệm: "${testMatch[1]}").`
        : 'Đã kết nối tới Translation API.';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Không thể kết nối tới máy chủ Fonnte. Vui lòng kiểm tra kết nối mạng và thử lại.';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `Vui lòng đợi ${waitOtpMatch[1]} giây trước khi gửi lại OTP.`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `Mã OTP không khớp. Số lần thử còn lại: ${remainingOtpMatch[1]}.`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `Vui lòng nhập số WhatsApp hợp lệ cho mã quốc gia (${phoneCountryRequiredMatch[1]}).`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `Số WhatsApp không hợp lệ cho ${phoneDigitsMatch[1]} (cần ${phoneDigitsMatch[2]}–${phoneDigitsMatch[3]} chữ số sau mã quốc gia).`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `Đang xử lý đoạn ${clipProcMatch[1]} trên ${clipProcMatch[2]}...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `Không tìm thấy tệp video của đoạn thứ ${clipNotFoundServer[1]} trên máy chủ.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `Không tìm thấy tệp video nguồn thứ ${clipSourceMissing[1]}.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `Không thể tải xuống đoạn nguồn thứ ${clipDownloadFailed[1]}.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `Tệp đoạn nguồn thứ ${clipEmpty[1]} bị trống.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `Không tìm thấy người dùng @${userNotFoundMatch[1]}.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `Số dư xu không đủ. Cần ${insufficientCoinsMatch[1]} xu, số dư hiện tại của bạn là ${insufficientCoinsMatch[2]} xu.`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `Gửi mã OTP thất bại (${code}).`,
        'Verifikasi OTP gagal': `Xác minh OTP thất bại (${code}).`,
        'Pendaftaran WhatsApp gagal': `Đăng ký WhatsApp thất bại (${code}).`,
        'Pengiriman pesan gagal': `Gửi tin nhắn thất bại (${code}).`,
        'Gagal menerjemahkan': `Dịch thất bại (${code}).`,
        'Gagal menerjemahkan dengan DeepL': `Dịch bằng DeepL thất bại (${code}).`,
        'API Key DeepL ditolak': `Khóa API DeepL bị từ chối (${code}).`,
      };
      return map[statusErrMatch[1]] ?? `Yêu cầu thất bại (${code}).`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `Yêu cầu thất bại (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'Xử lý phản hồi từ máy chủ thất bại.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'Tải tệp lên thất bại.';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra kết nối mạng.';
    }
    if (/[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/i.test(trimmed)) {
      return trimmed;
    }
    return 'Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.';
  }

  if (language === 'bn') {
    if (EXACT_ERROR_BN[trimmed]) return EXACT_ERROR_BN[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return 'ডাউনলোডের জন্য ভিডিও রেন্ডার করতে ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return 'সঙ্গীত ও ভিডিও একত্রিত করতে ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Gagal mengekspor video:')) {
      return 'ভিডিও এক্সপোর্ট করতে ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) {
      return 'স্থায়ী স্টোরেজে ভিডিও ডেটা সংরক্ষণ করতে ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Gagal mengirim OTP:')) {
      return 'OTP পাঠাতে ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) {
      return 'Supabase সেশন যাচাই করতে ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Bucket Supabase')) {
      return 'সার্ভারে Supabase স্টোরেজ বাকেট উপলব্ধ নয়।';
    }
    if (trimmed.startsWith('Gagal memeriksa bucket')) {
      return 'স্টোরেজ বাকেট যাচাই করা যায়নি।';
    }
    if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) {
      return 'Supabase Storage-এর সাথে সংযোগ ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) {
      return 'Supabase Storage-এ ভিডিও ফাইল আপলোড করতে ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Upload ke Supabase Storage terputus')) {
      return 'Supabase Storage-এ আপলোড বিচ্ছিন্ন হয়েছে।';
    }
    if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) {
      return 'Supabase ডেটাবেসে ভিডিও ডেটা সংরক্ষণ করতে ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Koneksi database Supabase gagal')) {
      return 'Supabase ডেটাবেস সংযোগ ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Invalid Token — Format token Fonnte')) {
      return 'অবৈধ টোকেন — Fonnte টোকেনের ফরম্যাট সঠিক নয়।';
    }
    if (trimmed.startsWith('Invalid Token —')) {
      return 'অবৈধ টোকেন — Fonnte সার্ভার এই টোকেনটি প্রত্যাখ্যান করেছে। অনুগ্রহ করে ডিভাইস টোকেন পরীক্ষা করুন।';
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'টোকেনের মেয়াদ শেষ — অনুগ্রহ করে Fonnte ড্যাশবোর্ডে টোকেন বা প্যাকেজ নবায়ন করুন।';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'ডিভাইস বিচ্ছিন্ন — অনুগ্রহ করে Fonnte ড্যাশবোর্ডে WhatsApp পুনরায় সংযুক্ত করুন।';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'প্রাপকের নম্বর Fonnte-এর প্রেরক WhatsApp নম্বরের সাথে একই হতে পারবে না। অন্য নম্বর ব্যবহার করুন।';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'প্রাপকের WhatsApp নম্বরটি অবৈধ বা WhatsApp-এ নিবন্ধিত নয়।';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'WhatsApp OTP পাঠাতে ব্যর্থ হয়েছে।';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Fonnte WhatsApp API-এর সাথে সংযুক্ত (${nameMatch[1]})।`
        : 'Fonnte WhatsApp API-এর সাথে সংযুক্ত।';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `DeepL Translation API-এর সাথে সংযুক্ত (${usageMatch[1]})।`
        : 'DeepL Translation API-এর সাথে সংযুক্ত।';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Translation API-এর সাথে সংযুক্ত (পরীক্ষা: "${testMatch[1]}")।`
        : 'Translation API-এর সাথে সংযুক্ত।';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Fonnte সার্ভারের সাথে সংযোগ করা যায়নি। আপনার ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `আবার OTP পাঠানোর আগে অনুগ্রহ করে ${waitOtpMatch[1]} সেকেন্ড অপেক্ষা করুন।`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `OTP কোড মেলেনি। বাকি চেষ্টা: ${remainingOtpMatch[1]} বার।`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `দেশের কোড (${phoneCountryRequiredMatch[1]})-এর জন্য একটি বৈধ WhatsApp নম্বর লিখুন।`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `${phoneDigitsMatch[1]}-এর জন্য WhatsApp নম্বরটি সঠিক নয় (দেশের কোডের পর ${phoneDigitsMatch[2]}–${phoneDigitsMatch[3]} অঙ্ক হতে হবে)।`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `ক্লিপ ${clipProcMatch[1]} / ${clipProcMatch[2]} প্রক্রিয়া করা হচ্ছে...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `সার্ভারে ক্লিপ #${clipNotFoundServer[1]}-এর ভিডিও ফাইল পাওয়া যায়নি।`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `মূল ক্লিপ #${clipSourceMissing[1]}-এর ভিডিও ফাইল পাওয়া যায়নি।`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `মূল ক্লিপ #${clipDownloadFailed[1]} ডাউনলোড করতে ব্যর্থ হয়েছে।`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `মূল ক্লিপ #${clipEmpty[1]}-এর ফাইল খালি।`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `ব্যবহারকারী @${userNotFoundMatch[1]}-কে পাওয়া যায়নি।`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `পর্যাপ্ত কয়েন ব্যালেন্স নেই। প্রয়োজন ${insufficientCoinsMatch[1]} কয়েন, আপনার ব্যালেন্স ${insufficientCoinsMatch[2]} কয়েন।`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `OTP পাঠাতে ব্যর্থ হয়েছে (${code})।`,
        'Verifikasi OTP gagal': `OTP যাচাই ব্যর্থ হয়েছে (${code})।`,
        'Pendaftaran WhatsApp gagal': `WhatsApp নিবন্ধন ব্যর্থ হয়েছে (${code})।`,
        'Pengiriman pesan gagal': `বার্তা পাঠাতে ব্যর্থ হয়েছে (${code})।`,
        'Gagal menerjemahkan': `অনুবাদ ব্যর্থ হয়েছে (${code})।`,
        'Gagal menerjemahkan dengan DeepL': `DeepL দিয়ে অনুবাদ ব্যর্থ হয়েছে (${code})।`,
        'API Key DeepL ditolak': `DeepL API Key প্রত্যাখ্যাত হয়েছে (${code})।`,
      };
      return map[statusErrMatch[1]] ?? `অনুরোধ ব্যর্থ হয়েছে (${code})।`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `অনুরোধ ব্যর্থ হয়েছে (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'সার্ভারের প্রতিক্রিয়া প্রক্রিয়া করতে ব্যর্থ হয়েছে।';
    }
    if (/upload gagal/i.test(trimmed)) {
      return 'আপলোড ব্যর্থ হয়েছে।';
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'সার্ভারের সাথে সংযোগ করা যাচ্ছে না। অনুগ্রহ করে ইন্টারনেট সংযোগ পরীক্ষা করুন।';
    }
    if (/[\u0980-\u09FF]/.test(trimmed)) {
      return trimmed;
    }
    return 'একটি অপ্রত্যাশিত ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।';
  }

  if (language === 'ms') {
    if (EXACT_ERROR_MS[trimmed]) return EXACT_ERROR_MS[trimmed];

    if (trimmed.startsWith('Gagal merender video unduhan:')) {
      return trimmed.replace('Gagal merender video unduhan:', 'Gagal memproses video muat turun:');
    }
    if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
      return trimmed.replace('Gagal menggabungkan musik & video:', 'Gagal menggabungkan muzik & video:');
    }
    if (trimmed.startsWith('Token Expired —')) {
      return 'Token Tamat Tempoh — sila perbaharui token atau pakej di papan pemuka Fonnte.';
    }
    if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
      return 'Peranti Terputus — sila sambungkan semula WhatsApp di papan pemuka Fonnte.';
    }
    if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) {
      return 'Nombor penerima tidak boleh sama dengan nombor penghantar WhatsApp Fonnte. Gunakan nombor lain.';
    }
    if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) {
      return 'Nombor WhatsApp penerima tidak sah atau tidak berdaftar di WhatsApp.';
    }
    if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) {
      return 'Penghantaran OTP WhatsApp gagal.';
    }
    if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
      const nameMatch = trimmed.match(/\(([^)]+)\)/);
      return nameMatch
        ? `Disambungkan ke Fonnte WhatsApp API (${nameMatch[1]}).`
        : 'Disambungkan ke Fonnte WhatsApp API.';
    }
    if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
      const usageMatch = trimmed.match(/\(([^)]+)\)/);
      return usageMatch
        ? `Disambungkan ke DeepL Translation API (${usageMatch[1]}).`
        : 'Disambungkan ke DeepL Translation API.';
    }
    if (trimmed.startsWith('Terhubung ke Translation API')) {
      const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
      return testMatch
        ? `Disambungkan ke Translation API (ujian: "${testMatch[1]}").`
        : 'Disambungkan ke Translation API.';
    }
    if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) {
      return 'Gagal menyambung ke pelayan Fonnte. Semak sambungan internet anda kemudian cuba lagi.';
    }

    const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
    if (waitOtpMatch) {
      return `Sila tunggu ${waitOtpMatch[1]} saat sebelum menghantar semula OTP.`;
    }

    const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
    if (remainingOtpMatch) {
      return `Kod OTP tidak sepadan. Baki cubaan: ${remainingOtpMatch[1]} kali.`;
    }

    const phoneCountryRequiredMatch = trimmed.match(
      /^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/
    );
    if (phoneCountryRequiredMatch) {
      return `Masukkan nombor WhatsApp yang sah untuk kod negara (${phoneCountryRequiredMatch[1]}).`;
    }

    const phoneDigitsMatch = trimmed.match(
      /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
    );
    if (phoneDigitsMatch) {
      return `Nombor WhatsApp tidak sah untuk ${phoneDigitsMatch[1]} (mestilah ${phoneDigitsMatch[2]}–${phoneDigitsMatch[3]} digit selepas kod negara).`;
    }

    const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
    if (clipProcMatch) {
      return `Memproses klip ${clipProcMatch[1]} daripada ${clipProcMatch[2]}...`;
    }

    const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
    if (clipNotFoundServer) {
      return `Fail video klip ke-${clipNotFoundServer[1]} tidak ditemui di pelayan.`;
    }

    const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
    if (clipSourceMissing) {
      return `Fail video sumber ke-${clipSourceMissing[1]} tidak ditemui.`;
    }

    const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
    if (clipDownloadFailed) {
      return `Gagal memuat turun klip sumber ke-${clipDownloadFailed[1]}.`;
    }

    const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
    if (clipEmpty) {
      return `Fail klip sumber ke-${clipEmpty[1]} kosong.`;
    }

    const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
    if (userNotFoundMatch) {
      return `Pengguna @${userNotFoundMatch[1]} tidak ditemui.`;
    }

    const insufficientCoinsMatch = trimmed.match(
      /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
    );
    if (insufficientCoinsMatch) {
      return `Baki syiling tidak mencukupi. Diperlukan ${insufficientCoinsMatch[1]} syiling, baki anda ialah ${insufficientCoinsMatch[2]} syiling.`;
    }

    const statusErrMatch = trimmed.match(
      /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
    );
    if (statusErrMatch) {
      const code = statusErrMatch[2];
      const map: Record<string, string> = {
        'Gagal mengirim OTP': `Gagal menghantar OTP (${code}).`,
        'Verifikasi OTP gagal': `Pengesahan OTP gagal (${code}).`,
        'Pendaftaran WhatsApp gagal': `Pendaftaran WhatsApp gagal (${code}).`,
        'Pengiriman pesan gagal': `Penghantaran mesej gagal (${code}).`,
        'Gagal menerjemahkan': `Gagal menterjemah (${code}).`,
        'Gagal menerjemahkan dengan DeepL': `Gagal menterjemah dengan DeepL (${code}).`,
        'API Key DeepL ditolak': `Kunci API DeepL ditolak (${code}).`,
      };
      return map[statusErrMatch[1]] ?? `Permintaan gagal (${code}).`;
    }

    const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
    if (serverErrMatch) {
      return `Permintaan gagal (${serverErrMatch[1]})`;
    }

    if (/gagal memproses respons server/i.test(trimmed)) {
      return 'Gagal memproses respons pelayan.';
    }
    if (/upload gagal/i.test(trimmed)) {
      return trimmed.replace(/upload gagal/i, 'Muat naik gagal');
    }
    if (/failed to fetch|network/i.test(trimmed)) {
      return 'Tidak dapat menyambung ke pelayan. Sila semak sambungan internet anda.';
    }
    return trimmed;
  }

  // English translations
  if (EXACT_ERROR_EN[trimmed]) return EXACT_ERROR_EN[trimmed];

  if (trimmed.startsWith('Gagal merender video unduhan:')) {
    return trimmed.replace('Gagal merender video unduhan:', 'Failed to render downloaded video:');
  }
  if (trimmed.startsWith('Gagal menggabungkan musik & video:')) {
    return trimmed.replace('Gagal menggabungkan musik & video:', 'Failed to mix music & video:');
  }

  const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
  if (clipProcMatch) {
    return `Processing clip ${clipProcMatch[1]} of ${clipProcMatch[2]}...`;
  }

  const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
  if (clipNotFoundServer) {
    return `Clip #${clipNotFoundServer[1]} video file was not found on the server.`;
  }

  const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
  if (clipSourceMissing) {
    return `Source clip #${clipSourceMissing[1]} video file was not found.`;
  }

  const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
  if (clipDownloadFailed) {
    return `Failed to download source clip #${clipDownloadFailed[1]}.`;
  }

  const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
  if (clipEmpty) {
    return `Source clip #${clipEmpty[1]} file is empty.`;
  }

  const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
  if (userNotFoundMatch) {
    return `User @${userNotFoundMatch[1]} was not found.`;
  }

  const insufficientCoinsMatch = trimmed.match(
    /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
  );
  if (insufficientCoinsMatch) {
    return `Insufficient coin balance. Need ${insufficientCoinsMatch[1]} coins, your balance is ${insufficientCoinsMatch[2]} coins.`;
  }

  const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
  if (serverErrMatch) {
    return `Request failed (${serverErrMatch[1]})`;
  }

  if (/gagal memproses respons server/i.test(trimmed)) {
    return 'Failed to process server response';
  }
  if (/upload gagal/i.test(trimmed)) {
    return trimmed.replace(/upload gagal/i, 'Upload failed');
  }
  return trimmed;
}

export function translateCategory(cat: string, language: AppLanguage): string {
  if (language === 'id') return cat;
  if (isExtraLanguage(language)) return translateExtraCategory(cat, language);
  if (language === 'ar') return VIDEO_CATEGORY_AR[cat] ?? cat;
  if (language === 'zh-CN') return VIDEO_CATEGORY_ZH[cat] ?? cat;
  if (language === 'hi') return VIDEO_CATEGORY_HI[cat] ?? cat;
  if (language === 'es') return VIDEO_CATEGORY_ES[cat] ?? cat;
  if (language === 'fr') return VIDEO_CATEGORY_FR[cat] ?? cat;
  if (language === 'it') return VIDEO_CATEGORY_IT[cat] ?? cat;
  if (language === 'de') return VIDEO_CATEGORY_DE[cat] ?? cat;
  if (language === 'nl') return VIDEO_CATEGORY_NL[cat] ?? cat;
  if (language === 'pl') return VIDEO_CATEGORY_PL[cat] ?? cat;
  if (language === 'fil') return VIDEO_CATEGORY_FIL[cat] ?? cat;
  if (language === 'my') return VIDEO_CATEGORY_MY[cat] ?? cat;
  if (language === 'km') return VIDEO_CATEGORY_KM[cat] ?? cat;
  if (language === 'lo') return VIDEO_CATEGORY_LO[cat] ?? cat;
  if (language === 'ne') return VIDEO_CATEGORY_NE[cat] ?? cat;
  if (language === 'sw') return VIDEO_CATEGORY_SW[cat] ?? cat;
  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') return VIDEO_CATEGORY_PT[cat] ?? cat;
  if (language === 'th') return VIDEO_CATEGORY_TH[cat] ?? cat;
  if (language === 'ru') return VIDEO_CATEGORY_RU[cat] ?? cat;
  if (language === 'ko') return VIDEO_CATEGORY_KO[cat] ?? cat;
  if (language === 'tr') return VIDEO_CATEGORY_TR[cat] ?? cat;
  if (language === 'ja') return VIDEO_CATEGORY_JA[cat] ?? cat;
  if (language === 'vi') return VIDEO_CATEGORY_VI[cat] ?? cat;
  if (language === 'bn') return VIDEO_CATEGORY_BN[cat] ?? cat;
  if (language === 'ms') return VIDEO_CATEGORY_MS[cat] ?? cat;
  return VIDEO_CATEGORY_EN[cat] ?? cat;
}

export function translateShopCategory(cat: string, language: AppLanguage): string {
  if (language === 'id') return cat;
  if (isExtraLanguage(language)) return translateExtraShopCategory(cat, language);
  if (language === 'ar') return SHOP_CATEGORY_AR[cat] ?? cat;
  if (language === 'zh-CN') return SHOP_CATEGORY_ZH[cat] ?? cat;
  if (language === 'hi') return SHOP_CATEGORY_HI[cat] ?? cat;
  if (language === 'es') return SHOP_CATEGORY_ES[cat] ?? cat;
  if (language === 'fr') return SHOP_CATEGORY_FR[cat] ?? cat;
  if (language === 'it') return SHOP_CATEGORY_IT[cat] ?? cat;
  if (language === 'de') return SHOP_CATEGORY_DE[cat] ?? cat;
  if (language === 'nl') return SHOP_CATEGORY_NL[cat] ?? cat;
  if (language === 'pl') return SHOP_CATEGORY_PL[cat] ?? cat;
  if (language === 'fil') return SHOP_CATEGORY_FIL[cat] ?? cat;
  if (language === 'my') return SHOP_CATEGORY_MY[cat] ?? cat;
  if (language === 'km') return SHOP_CATEGORY_KM[cat] ?? cat;
  if (language === 'lo') return SHOP_CATEGORY_LO[cat] ?? cat;
  if (language === 'ne') return SHOP_CATEGORY_NE[cat] ?? cat;
  if (language === 'sw') return SHOP_CATEGORY_SW[cat] ?? cat;
  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') return SHOP_CATEGORY_PT[cat] ?? cat;
  if (language === 'th') return SHOP_CATEGORY_TH[cat] ?? cat;
  if (language === 'ru') return SHOP_CATEGORY_RU[cat] ?? cat;
  if (language === 'ko') return SHOP_CATEGORY_KO[cat] ?? cat;
  if (language === 'tr') return SHOP_CATEGORY_TR[cat] ?? cat;
  if (language === 'ja') return SHOP_CATEGORY_JA[cat] ?? cat;
  if (language === 'vi') return SHOP_CATEGORY_VI[cat] ?? cat;
  if (language === 'bn') return SHOP_CATEGORY_BN[cat] ?? cat;
  if (language === 'ms') return SHOP_CATEGORY_MS[cat] ?? cat;
  return SHOP_CATEGORY_EN[cat] ?? cat;
}

export function translateGiftCategory(cat: string, language: AppLanguage): string {
  if (cat === 'Future Organic') return 'JIVLO Future Organic';
  if (language === 'id') return cat;
  if (isExtraLanguage(language)) return translateExtraGiftCategory(cat, language);
  if (language === 'ar') return GIFT_CATEGORY_AR[cat] ?? cat;
  if (language === 'zh-CN') return GIFT_CATEGORY_ZH[cat] ?? cat;
  if (language === 'hi') return GIFT_CATEGORY_HI[cat] ?? cat;
  if (language === 'es') return GIFT_CATEGORY_ES[cat] ?? cat;
  if (language === 'fr') return GIFT_CATEGORY_FR[cat] ?? cat;
  if (language === 'it') return GIFT_CATEGORY_IT[cat] ?? cat;
  if (language === 'de') return GIFT_CATEGORY_DE[cat] ?? cat;
  if (language === 'nl') return GIFT_CATEGORY_NL[cat] ?? cat;
  if (language === 'pl') return GIFT_CATEGORY_PL[cat] ?? cat;
  if (language === 'fil') return GIFT_CATEGORY_FIL[cat] ?? cat;
  if (language === 'my') return GIFT_CATEGORY_MY[cat] ?? cat;
  if (language === 'km') return GIFT_CATEGORY_KM[cat] ?? cat;
  if (language === 'lo') return GIFT_CATEGORY_LO[cat] ?? cat;
  if (language === 'ne') return GIFT_CATEGORY_NE[cat] ?? cat;
  if (language === 'sw') return GIFT_CATEGORY_SW[cat] ?? cat;
  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') return GIFT_CATEGORY_PT[cat] ?? cat;
  if (language === 'th') return GIFT_CATEGORY_TH[cat] ?? cat;
  if (language === 'ru') return GIFT_CATEGORY_RU[cat] ?? cat;
  if (language === 'ko') return GIFT_CATEGORY_KO[cat] ?? cat;
  if (language === 'tr') return GIFT_CATEGORY_TR[cat] ?? cat;
  if (language === 'ja') return GIFT_CATEGORY_JA[cat] ?? cat;
  if (language === 'vi') return GIFT_CATEGORY_VI[cat] ?? cat;
  if (language === 'bn') return GIFT_CATEGORY_BN[cat] ?? cat;
  if (language === 'ms') return GIFT_CATEGORY_MS[cat] ?? cat;
  return GIFT_CATEGORY_EN[cat] ?? cat;
}

export function translateGiftName(codeOrName: string, fallbackName: string, language: AppLanguage): string {
  if (language === 'id') return fallbackName;
  if (isExtraLanguage(language)) return translateExtraGiftName(codeOrName, fallbackName, language);
  if (language === 'ar') {
    return GIFT_NAME_AR_BY_CODE[codeOrName] ?? GIFT_NAME_AR_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'zh-CN') {
    return GIFT_NAME_ZH_BY_CODE[codeOrName] ?? GIFT_NAME_ZH_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'hi') {
    return GIFT_NAME_HI_BY_CODE[codeOrName] ?? GIFT_NAME_HI_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'es') {
    return GIFT_NAME_ES_BY_CODE[codeOrName] ?? GIFT_NAME_ES_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'fr') {
    return GIFT_NAME_FR_BY_CODE[codeOrName] ?? GIFT_NAME_FR_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'it') {
    return GIFT_NAME_IT_BY_CODE[codeOrName] ?? GIFT_NAME_IT_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'de') {
    return GIFT_NAME_DE_BY_CODE[codeOrName] ?? GIFT_NAME_DE_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'nl') {
    return GIFT_NAME_NL_BY_CODE[codeOrName] ?? GIFT_NAME_NL_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'pl') {
    return GIFT_NAME_PL_BY_CODE[codeOrName] ?? GIFT_NAME_PL_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'fil') {
    return GIFT_NAME_FIL_BY_CODE[codeOrName] ?? GIFT_NAME_FIL_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'my') {
    return GIFT_NAME_MY_BY_CODE[codeOrName] ?? GIFT_NAME_MY_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'km') {
    return GIFT_NAME_KM_BY_CODE[codeOrName] ?? GIFT_NAME_KM_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'lo') {
    return GIFT_NAME_LO_BY_CODE[codeOrName] ?? GIFT_NAME_LO_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'ne') {
    return GIFT_NAME_NE_BY_CODE[codeOrName] ?? GIFT_NAME_NE_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'sw') {
    return GIFT_NAME_SW_BY_CODE[codeOrName] ?? GIFT_NAME_SW_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') {
    return GIFT_NAME_PT_BY_CODE[codeOrName] ?? GIFT_NAME_PT_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'th') {
    return GIFT_NAME_TH_BY_CODE[codeOrName] ?? GIFT_NAME_TH_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'ru') {
    return GIFT_NAME_RU_BY_CODE[codeOrName] ?? GIFT_NAME_RU_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'ko') {
    return GIFT_NAME_KO_BY_CODE[codeOrName] ?? GIFT_NAME_KO_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'tr') {
    return GIFT_NAME_TR_BY_CODE[codeOrName] ?? GIFT_NAME_TR_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'ja') {
    return GIFT_NAME_JA_BY_CODE[codeOrName] ?? GIFT_NAME_JA_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'vi') {
    return GIFT_NAME_VI_BY_CODE[codeOrName] ?? GIFT_NAME_VI_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'bn') {
    return GIFT_NAME_BN_BY_CODE[codeOrName] ?? GIFT_NAME_BN_BY_NAME[fallbackName] ?? fallbackName;
  }
  if (language === 'ms') {
    return GIFT_NAME_MS_BY_CODE[codeOrName] ?? GIFT_NAME_MS_BY_NAME[fallbackName] ?? fallbackName;
  }
  return GIFT_NAME_EN_BY_CODE[codeOrName] ?? GIFT_NAME_EN_BY_ID_NAME[fallbackName] ?? fallbackName;
}

export function translateGiftBracket(bracketLabel: string, language: AppLanguage): string {
  if (language === 'id') return bracketLabel;
  if (isExtraLanguage(language)) return translateExtraGiftBracket(bracketLabel, language);
  if (language === 'ar') return GIFT_BRACKET_AR[bracketLabel] ?? bracketLabel;
  if (language === 'zh-CN') return GIFT_BRACKET_ZH[bracketLabel] ?? bracketLabel;
  if (language === 'hi') return GIFT_BRACKET_HI[bracketLabel] ?? bracketLabel;
  if (language === 'es') return GIFT_BRACKET_ES[bracketLabel] ?? bracketLabel;
  if (language === 'fr') return GIFT_BRACKET_FR[bracketLabel] ?? bracketLabel;
  if (language === 'it') return GIFT_BRACKET_IT[bracketLabel] ?? bracketLabel;
  if (language === 'de') return GIFT_BRACKET_DE[bracketLabel] ?? bracketLabel;
  if (language === 'nl') return GIFT_BRACKET_NL[bracketLabel] ?? bracketLabel;
  if (language === 'pl') return GIFT_BRACKET_PL[bracketLabel] ?? bracketLabel;
  if (language === 'fil') return GIFT_BRACKET_FIL[bracketLabel] ?? bracketLabel;
  if (language === 'my') return GIFT_BRACKET_MY[bracketLabel] ?? bracketLabel;
  if (language === 'km') return GIFT_BRACKET_KM[bracketLabel] ?? bracketLabel;
  if (language === 'lo') return GIFT_BRACKET_LO[bracketLabel] ?? bracketLabel;
  if (language === 'ne') return GIFT_BRACKET_NE[bracketLabel] ?? bracketLabel;
  if (language === 'sw') return GIFT_BRACKET_SW[bracketLabel] ?? bracketLabel;
  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') return GIFT_BRACKET_PT[bracketLabel] ?? bracketLabel;
  if (language === 'th') return GIFT_BRACKET_TH[bracketLabel] ?? bracketLabel;
  if (language === 'ru') return GIFT_BRACKET_RU[bracketLabel] ?? bracketLabel;
  if (language === 'ko') return GIFT_BRACKET_KO[bracketLabel] ?? bracketLabel;
  if (language === 'tr') return GIFT_BRACKET_TR[bracketLabel] ?? bracketLabel;
  if (language === 'ja') return GIFT_BRACKET_JA[bracketLabel] ?? bracketLabel;
  if (language === 'vi') return GIFT_BRACKET_VI[bracketLabel] ?? bracketLabel;
  if (language === 'bn') return GIFT_BRACKET_BN[bracketLabel] ?? bracketLabel;
  if (language === 'ms') return GIFT_BRACKET_MS[bracketLabel] ?? bracketLabel;
  return GIFT_BRACKET_EN[bracketLabel] ?? bracketLabel;
}

export function translateFilterLabel(label: string, language: AppLanguage): string {
  if (language === 'id') return label;
  if (isExtraLanguage(language)) return translateExtraFilterLabel(label, language);
  if (language === 'ar') return FILTER_EFFECT_LABEL_AR[label] ?? label;
  if (language === 'zh-CN') return FILTER_EFFECT_LABEL_ZH[label] ?? label;
  if (language === 'hi') return FILTER_EFFECT_LABEL_HI[label] ?? label;
  if (language === 'es') return FILTER_EFFECT_LABEL_ES[label] ?? label;
  if (language === 'fr') return FILTER_EFFECT_LABEL_FR[label] ?? label;
  if (language === 'it') return FILTER_EFFECT_LABEL_IT[label] ?? label;
  if (language === 'de') return FILTER_EFFECT_LABEL_DE[label] ?? label;
  if (language === 'nl') return FILTER_EFFECT_LABEL_NL[label] ?? label;
  if (language === 'pl') return FILTER_EFFECT_LABEL_PL[label] ?? label;
  if (language === 'fil') return FILTER_EFFECT_LABEL_FIL[label] ?? label;
  if (language === 'my') return FILTER_EFFECT_LABEL_MY[label] ?? label;
  if (language === 'km') return FILTER_EFFECT_LABEL_KM[label] ?? label;
  if (language === 'lo') return FILTER_EFFECT_LABEL_LO[label] ?? label;
  if (language === 'ne') return FILTER_EFFECT_LABEL_NE[label] ?? label;
  if (language === 'sw') return FILTER_EFFECT_LABEL_SW[label] ?? label;
  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') return FILTER_EFFECT_LABEL_PT[label] ?? label;
  if (language === 'th') return FILTER_EFFECT_LABEL_TH[label] ?? label;
  if (language === 'ru') return FILTER_EFFECT_LABEL_RU[label] ?? label;
  if (language === 'ko') return FILTER_EFFECT_LABEL_KO[label] ?? label;
  if (language === 'tr') return FILTER_EFFECT_LABEL_TR[label] ?? label;
  if (language === 'ja') return FILTER_EFFECT_LABEL_JA[label] ?? label;
  if (language === 'vi') return FILTER_EFFECT_LABEL_VI[label] ?? label;
  if (language === 'bn') return FILTER_EFFECT_LABEL_BN[label] ?? label;
  if (language === 'ms') return FILTER_EFFECT_LABEL_MS[label] ?? label;
  return FILTER_EFFECT_LABEL_EN[label] ?? label;
}

export function translateNotification(
  title: string,
  body: string,
  language: AppLanguage
): { title: string; body: string } {
  if (language === 'id') return { title, body };
  if (isExtraLanguage(language)) return translateExtraNotification(title, body, language);

  if (language === 'ar') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'إعجاب بنجمة';
    else if (title === 'Bintang Baru') nextTitle = 'نجمة إعجاب جديدة';
    else if (title === 'Balasan Komentar') nextTitle = 'رد على تعليق';
    else if (title === 'Komentar Baru') nextTitle = 'تعليق جديد';
    else if (title === 'Pengikut Baru') nextTitle = 'متابع جديد';
    else if (title === 'Pesan Baru') nextTitle = 'رسالة جديدة';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'بدأ بث مباشر';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `هدية Magic Lex: ${translateGiftName('', giftName, 'ar')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `أعطى ${actor} نجمة إعجاب لفيديوك.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `أعطى ${specificKamuMatch[1]} نجمة إعجاب لفيديو ${specificKamuMatch[2]} الخاص بك.`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `أعطى ${specificStarMatch[1]} نجمة إعجاب لفيديو ${specificStarMatch[2]}.`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `بدأ ${followMatch[1]} بمتابعتك.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `علّق ${commentMatch[1]} على فيديوك: ${commentMatch[2]}`
        : `علّق ${commentMatch[1]} على فيديوك.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `ردّ ${replyMatch[1]} على تعليقك: ${replyMatch[2]}`
        : `ردّ ${replyMatch[1]} على تعليقك.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `أرسل ${msgMatch[1]} رسالة: ${msgMatch[2]}`
        : `أرسل لك ${msgMatch[1]} رسالة جديدة.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} يبث الآن مباشرًا: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'ar');
      const coins = giftBodyMatch[4];
      nextBody = `أرسل ${sender} ${mult}${giftName} (+${coins} عملة).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'zh-CN') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = '星标点赞';
    else if (title === 'Bintang Baru') nextTitle = '收到新点赞';
    else if (title === 'Balasan Komentar') nextTitle = '评论回复';
    else if (title === 'Komentar Baru') nextTitle = '新评论';
    else if (title === 'Pengikut Baru') nextTitle = '新粉丝关注';
    else if (title === 'Pesan Baru') nextTitle = '新私信';
    else if (title === 'Siaran Live Dimulai') nextTitle = '直播已开始';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Magic Lex 礼物：${translateGiftName('', giftName, 'zh-CN')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} 点赞了你的视频。`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} 点赞了你的「${specificKamuMatch[2]}」视频。`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} 点赞了你的视频「${specificStarMatch[2]}」。`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} 开始关注了你。`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} 评论了你的视频：${commentMatch[2]}`
        : `${commentMatch[1]} 评论了你的视频。`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} 回复了你的评论：${replyMatch[2]}`
        : `${replyMatch[1]} 回复了你的评论。`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} 发来消息：${msgMatch[2]}`
        : `${msgMatch[1]} 给你发送了一条新私信。`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} 正在直播：${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'zh-CN');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} 送出了 ${mult}${giftName} (+${coins} 金币)。`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'hi') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Aurora स्टार लाइक';
    else if (title === 'Bintang Baru') nextTitle = 'नया स्टार लाइक';
    else if (title === 'Balasan Komentar') nextTitle = 'टिप्पणी का उत्तर';
    else if (title === 'Komentar Baru') nextTitle = 'नई टिप्पणी';
    else if (title === 'Pengikut Baru') nextTitle = 'नए फ़ॉलोअर';
    else if (title === 'Pesan Baru') nextTitle = 'नया संदेश';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'LIVE प्रसारण शुरू हुआ';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Magic Lex उपहार: ${translateGiftName('', giftName, 'hi')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} ने आपके वीडियो को स्टार लाइक दिया।`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} ने आपके वीडियो "${specificKamuMatch[2]}" को स्टार लाइक दिया।`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} ने आपके वीडियो "${specificStarMatch[2]}" को स्टार लाइक दिया।`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} ने आपको फ़ॉलो करना शुरू किया।`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} ने आपके वीडियो पर टिप्पणी की: ${commentMatch[2]}`
        : `${commentMatch[1]} ने आपके वीडियो पर टिप्पणी की।`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} ने आपकी टिप्पणी का उत्तर दिया: ${replyMatch[2]}`
        : `${replyMatch[1]} ने आपकी टिप्पणी का उत्तर दिया।`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} ने संदेश भेजा: ${msgMatch[2]}`
        : `${msgMatch[1]} ने आपको एक नया संदेश भेजा।`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} अभी LIVE हैं: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'hi');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} ने ${mult}${giftName} भेजा (+${coins} सिक्के)।`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'es') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Me gusta Aurora';
    else if (title === 'Bintang Baru') nextTitle = 'Nueva estrella';
    else if (title === 'Balasan Komentar') nextTitle = 'Respuesta a comentario';
    else if (title === 'Komentar Baru') nextTitle = 'Nuevo comentario';
    else if (title === 'Pengikut Baru') nextTitle = 'Nuevo seguidor';
    else if (title === 'Pesan Baru') nextTitle = 'Nuevo mensaje';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'Transmisión LIVE iniciada';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Regalo Magic Lex: ${translateGiftName('', giftName, 'es')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} dio una estrella a tu video.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} dio una estrella a tu video ${specificKamuMatch[2]}.`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} dio una estrella a tu video ${specificStarMatch[2]}.`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} comenzó a seguirte.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} comentó en tu video: ${commentMatch[2]}`
        : `${commentMatch[1]} comentó en tu video.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} respondió a tu comentario: ${replyMatch[2]}`
        : `${replyMatch[1]} respondió a tu comentario.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} envió un mensaje: ${msgMatch[2]}`
        : `${msgMatch[1]} te envió un nuevo mensaje.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} está en LIVE: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'es');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} envió ${mult}${giftName} (+${coins} monedas).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'fr') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'J’aime Aurora';
    else if (title === 'Bintang Baru') nextTitle = 'Nouvelle étoile';
    else if (title === 'Balasan Komentar') nextTitle = 'Réponse au commentaire';
    else if (title === 'Komentar Baru') nextTitle = 'Nouveau commentaire';
    else if (title === 'Pengikut Baru') nextTitle = 'Nouvel abonné';
    else if (title === 'Pesan Baru') nextTitle = 'Nouveau message';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'Diffusion LIVE lancée';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Cadeau Magic Lex : ${translateGiftName('', giftName, 'fr')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} a envoyé une étoile à votre vidéo.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} a envoyé une étoile à votre vidéo ${specificKamuMatch[2]}.`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} a envoyé une étoile à votre vidéo ${specificStarMatch[2]}.`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} a commencé à vous suivre.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} a commenté votre vidéo : ${commentMatch[2]}`
        : `${commentMatch[1]} a commenté votre vidéo.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} a répondu à votre commentaire : ${replyMatch[2]}`
        : `${replyMatch[1]} a répondu à votre commentaire.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} a envoyé un message : ${msgMatch[2]}`
        : `${msgMatch[1]} vous a envoyé un nouveau message.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} est en LIVE : ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'fr');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} a envoyé ${mult}${giftName} (+${coins} pièces).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'it') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Mi piace Aurora';
    else if (title === 'Bintang Baru') nextTitle = 'Nuova stella';
    else if (title === 'Balasan Komentar') nextTitle = 'Risposta al commento';
    else if (title === 'Komentar Baru') nextTitle = 'Nuovo commento';
    else if (title === 'Pengikut Baru') nextTitle = 'Nuovo follower';
    else if (title === 'Pesan Baru') nextTitle = 'Nuovo messaggio';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'Diretta LIVE avviata';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Regalo Magic Lex: ${translateGiftName('', giftName, 'it')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} ha inviato una stella al tuo video.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} ha inviato una stella al tuo video ${specificKamuMatch[2]}.`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} ha inviato una stella al tuo video ${specificStarMatch[2]}.`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} ha iniziato a seguirti.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} ha commentato il tuo video: ${commentMatch[2]}`
        : `${commentMatch[1]} ha commentato il tuo video.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} ha risposto al tuo commento: ${replyMatch[2]}`
        : `${replyMatch[1]} ha risposto al tuo commento.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} ha inviato un messaggio: ${msgMatch[2]}`
        : `${msgMatch[1]} ti ha inviato un nuovo messaggio.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} è in LIVE: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'it');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} ha inviato ${mult}${giftName} (+${coins} monete).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'de' || language === 'nl' || language === 'pl') {
    const cfg =
      language === 'de'
        ? {
            starLike: 'Aurora-Gefällt-mir',
            newStar: 'Neuer Stern',
            replyTitle: 'Kommentarantwort',
            newComment: 'Neuer Kommentar',
            newFollower: 'Neuer Follower',
            newMsg: 'Neue Nachricht',
            liveStarted: 'LIVE-Stream gestartet',
            giftPrefix: 'Magic Lex-Geschenk',
            gaveStar: (a: string) => `${a} hat deinem Video einen Stern gegeben.`,
            gaveStarVideo: (a: string, v: string) => `${a} hat deinem Video ${v} einen Stern gegeben.`,
            startedFollow: (a: string) => `${a} folgt dir jetzt.`,
            commentedWith: (a: string, c: string) => `${a} hat dein Video kommentiert: ${c}`,
            commented: (a: string) => `${a} hat dein Video kommentiert.`,
            repliedWith: (a: string, r: string) => `${a} hat auf deinen Kommentar geantwortet: ${r}`,
            replied: (a: string) => `${a} hat auf deinen Kommentar geantwortet.`,
            msgWith: (a: string, m: string) => `${a} hat eine Nachricht gesendet: ${m}`,
            msg: (a: string) => `${a} hat dir eine neue Nachricht gesendet.`,
            isLive: (a: string, t: string) => `${a} ist jetzt LIVE: ${t}`,
            sentGift: (s: string, mult: string, g: string, c: string) => `${s} hat ${mult}${g} gesendet (+${c} Münzen).`,
          }
        : language === 'nl'
          ? {
              starLike: 'Aurora-vind-ik-leuk',
              newStar: 'Nieuwe ster',
              replyTitle: 'Reactie op opmerking',
              newComment: 'Nieuwe reactie',
              newFollower: 'Nieuwe volger',
              newMsg: 'Nieuw bericht',
              liveStarted: 'LIVE-uitzending gestart',
              giftPrefix: 'Magic Lex-cadeau',
              gaveStar: (a: string) => `${a} heeft je video een ster gegeven.`,
              gaveStarVideo: (a: string, v: string) => `${a} heeft je video ${v} een ster gegeven.`,
              startedFollow: (a: string) => `${a} volgt je nu.`,
              commentedWith: (a: string, c: string) => `${a} heeft op je video gereageerd: ${c}`,
              commented: (a: string) => `${a} heeft op je video gereageerd.`,
              repliedWith: (a: string, r: string) => `${a} heeft op je reactie geantwoord: ${r}`,
              replied: (a: string) => `${a} heeft op je reactie geantwoord.`,
              msgWith: (a: string, m: string) => `${a} heeft een bericht gestuurd: ${m}`,
              msg: (a: string) => `${a} heeft je een nieuw bericht gestuurd.`,
              isLive: (a: string, t: string) => `${a} is nu LIVE: ${t}`,
              sentGift: (s: string, mult: string, g: string, c: string) => `${s} heeft ${mult}${g} gestuurd (+${c} munten).`,
            }
          : {
              starLike: 'Polubienie Aurora',
              newStar: 'Nowa gwiazdka',
              replyTitle: 'Odpowiedź na komentarz',
              newComment: 'Nowy komentarz',
              newFollower: 'Nowy obserwujący',
              newMsg: 'Nowa wiadomość',
              liveStarted: 'Rozpoczęto transmisję LIVE',
              giftPrefix: 'Prezent Magic Lex',
              gaveStar: (a: string) => `${a} przyznał(a) gwiazdkę Twojemu filmowi.`,
              gaveStarVideo: (a: string, v: string) => `${a} przyznał(a) gwiazdkę Twojemu filmowi ${v}.`,
              startedFollow: (a: string) => `${a} zaczął/zaczęła Cię obserwować.`,
              commentedWith: (a: string, c: string) => `${a} skomentował(a) Twój film: ${c}`,
              commented: (a: string) => `${a} skomentował(a) Twój film.`,
              repliedWith: (a: string, r: string) => `${a} odpowiedział(a) na Twój komentarz: ${r}`,
              replied: (a: string) => `${a} odpowiedział(a) na Twój komentarz.`,
              msgWith: (a: string, m: string) => `${a} wysłał(a) wiadomość: ${m}`,
              msg: (a: string) => `${a} wysłał(a) Ci nową wiadomość.`,
              isLive: (a: string, t: string) => `${a} jest teraz LIVE: ${t}`,
              sentGift: (s: string, mult: string, g: string, c: string) => `${s} wysłał(a) ${mult}${g} (+${c} monet).`,
            };

    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = cfg.starLike;
    else if (title === 'Bintang Baru') nextTitle = cfg.newStar;
    else if (title === 'Balasan Komentar') nextTitle = cfg.replyTitle;
    else if (title === 'Komentar Baru') nextTitle = cfg.newComment;
    else if (title === 'Pengikut Baru') nextTitle = cfg.newFollower;
    else if (title === 'Pesan Baru') nextTitle = cfg.newMsg;
    else if (title === 'Siaran Live Dimulai') nextTitle = cfg.liveStarted;
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `${cfg.giftPrefix}: ${translateGiftName('', giftName, language)}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = cfg.gaveStar(actor);
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = cfg.gaveStarVideo(specificKamuMatch[1], specificKamuMatch[2]);
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = cfg.gaveStarVideo(specificStarMatch[1], specificStarMatch[2]);
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = cfg.startedFollow(followMatch[1]);
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? cfg.commentedWith(commentMatch[1], commentMatch[2])
        : cfg.commented(commentMatch[1]);
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? cfg.repliedWith(replyMatch[1], replyMatch[2])
        : cfg.replied(replyMatch[1]);
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2] ? cfg.msgWith(msgMatch[1], msgMatch[2]) : cfg.msg(msgMatch[1]);
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = cfg.isLive(liveMatch[1], liveMatch[2]);
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], language);
      const coins = giftBodyMatch[4];
      nextBody = cfg.sentGift(sender, mult, giftName, coins);
    }

    return { title: nextTitle, body: nextBody };
  }

  if (
    language === 'fil' ||
    language === 'my' ||
    language === 'km' ||
    language === 'lo' ||
    language === 'ne'
  ) {
    const cfg =
      language === 'fil'
        ? {
            starLike: 'Gusto ng Aurora Star',
            newStar: 'Bagong Bituin',
            replyTitle: 'Tugon sa Komento',
            newComment: 'Bagong Komento',
            newFollower: 'Bagong Tagasubaybay',
            newMsg: 'Bagong Mensahe',
            liveStarted: 'Nagsimula ang LIVE Stream',
            giftPrefix: 'Regalong Magic Lex',
            gaveStar: (a: string) => `Nagbigay ng bituin si ${a} sa iyong video.`,
            gaveStarVideo: (a: string, v: string) => `Nagbigay ng bituin si ${a} sa iyong video na ${v}.`,
            startedFollow: (a: string) => `Nagsimulang sumubaybay sa iyo si ${a}.`,
            commentedWith: (a: string, c: string) => `Nagkomento si ${a} sa iyong video: ${c}`,
            commented: (a: string) => `Nagkomento si ${a} sa iyong video.`,
            repliedWith: (a: string, r: string) => `Sumagot si ${a} sa iyong komento: ${r}`,
            replied: (a: string) => `Sumagot si ${a} sa iyong komento.`,
            msgWith: (a: string, m: string) => `Nagpadala ng mensahe si ${a}: ${m}`,
            msg: (a: string) => `Nagpadala sa iyo ng bagong mensahe si ${a}.`,
            isLive: (a: string, t: string) => `Naka-LIVE ngayon si ${a}: ${t}`,
            sentGift: (s: string, mult: string, g: string, c: string) =>
              `Nagpadala si ${s} ng ${mult}${g} (+${c} barya).`,
          }
        : language === 'my'
          ? {
              starLike: 'Aurora ကြယ်ပွင့် နှစ်သက်မှု',
              newStar: 'ကြယ်ပွင့်အသစ်',
              replyTitle: 'မှတ်ချက်ပြန်ကြားချက်',
              newComment: 'မှတ်ချက်အသစ်',
              newFollower: 'Follower အသစ်',
              newMsg: 'မက်ဆေ့ချ်အသစ်',
              liveStarted: 'LIVE ထုတ်လွှင့်မှု စတင်ပါပြီ',
              giftPrefix: 'Magic Lex လက်ဆောင်',
              gaveStar: (a: string) => `${a} သည် သင့်ဗီဒီယိုကို ကြယ်ပွင့်ပေးခဲ့သည်။`,
              gaveStarVideo: (a: string, v: string) => `${a} သည် သင့်ဗီဒီယို ${v} ကို ကြယ်ပွင့်ပေးခဲ့သည်။`,
              startedFollow: (a: string) => `${a} သည် သင့်ကို စတင် follow လုပ်လိုက်ပါပြီ။`,
              commentedWith: (a: string, c: string) => `${a} သည် သင့်ဗီဒီယိုတွင် မှတ်ချက်ပေးခဲ့သည်- ${c}`,
              commented: (a: string) => `${a} သည် သင့်ဗီဒီယိုတွင် မှတ်ချက်ပေးခဲ့သည်။`,
              repliedWith: (a: string, r: string) => `${a} သည် သင့်မှတ်ချက်ကို ပြန်ဖြေခဲ့သည်- ${r}`,
              replied: (a: string) => `${a} သည် သင့်မှတ်ချက်ကို ပြန်ဖြေခဲ့သည်။`,
              msgWith: (a: string, m: string) => `${a} က မက်ဆေ့ချ်ပို့ခဲ့သည်- ${m}`,
              msg: (a: string) => `${a} သည် သင့်ထံ မက်ဆေ့ချ်အသစ်တစ်စောင် ပို့လိုက်သည်။`,
              isLive: (a: string, t: string) => `${a} သည် ယခု LIVE လွှင့်နေသည်- ${t}`,
              sentGift: (s: string, mult: string, g: string, c: string) =>
                `${s} သည် ${mult}${g} ပေးပို့ခဲ့သည် (+${c} ဒင်္ဂါး)။`,
            }
          : language === 'km'
            ? {
                starLike: 'ការចូលចិត្តផ្កាយ Aurora',
                newStar: 'ផ្កាយថ្មី',
                replyTitle: 'ការឆ្លើយតបមតិយោបល់',
                newComment: 'មតិយោបល់ថ្មី',
                newFollower: 'អ្នកតាមដានថ្មី',
                newMsg: 'សារថ្មី',
                liveStarted: 'ការផ្សាយ LIVE បានចាប់ផ្តើម',
                giftPrefix: 'អំណោយ Magic Lex',
                gaveStar: (a: string) => `${a} បានផ្តល់ផ្កាយដល់វីដេអូរបស់អ្នក។`,
                gaveStarVideo: (a: string, v: string) => `${a} បានផ្តល់ផ្កាយដល់វីដេអូ ${v} របស់អ្នក។`,
                startedFollow: (a: string) => `${a} បានចាប់ផ្តើមតាមដានអ្នក។`,
                commentedWith: (a: string, c: string) => `${a} បានបញ្ចេញមតិលើវីដេអូរបស់អ្នក៖ ${c}`,
                commented: (a: string) => `${a} បានបញ្ចេញមតិលើវីដេអូរបស់អ្នក។`,
                repliedWith: (a: string, r: string) => `${a} បានឆ្លើយតបមតិរបស់អ្នក៖ ${r}`,
                replied: (a: string) => `${a} បានឆ្លើយតបមតិរបស់អ្នក។`,
                msgWith: (a: string, m: string) => `${a} បានផ្ញើសារ៖ ${m}`,
                msg: (a: string) => `${a} បានផ្ញើសារថ្មីមកអ្នក។`,
                isLive: (a: string, t: string) => `${a} កំពុងផ្សាយ LIVE៖ ${t}`,
                sentGift: (s: string, mult: string, g: string, c: string) =>
                  `${s} បានផ្ញើ ${mult}${g} (+${c} កាក់)។`,
              }
            : language === 'lo'
              ? {
                  starLike: 'ການຖືກໃຈດາວ Aurora',
                  newStar: 'ດາວໃໝ່',
                  replyTitle: 'ການຕອບກັບຄຳເຫັນ',
                  newComment: 'ຄຳເຫັນໃໝ່',
                  newFollower: 'ຜູ້ຕິດຕາມໃໝ່',
                  newMsg: 'ຂໍ້ຄວາມໃໝ່',
                  liveStarted: 'ເລີ່ມຖ່າຍທອດ LIVE ແລ້ວ',
                  giftPrefix: 'ຂອງຂວັນ Magic Lex',
                  gaveStar: (a: string) => `${a} ໄດ້ໃຫ້ດາວແກ່ວິດີໂອຂອງທ່ານ.`,
                  gaveStarVideo: (a: string, v: string) => `${a} ໄດ້ໃຫ້ດາວແກ່ວິດີໂອ ${v} ຂອງທ່ານ.`,
                  startedFollow: (a: string) => `${a} ໄດ້ເລີ່ມຕິດຕາມທ່ານແລ້ວ.`,
                  commentedWith: (a: string, c: string) => `${a} ໄດ້ສະແດງຄຳເຫັນໃນວິດີໂອຂອງທ່ານ: ${c}`,
                  commented: (a: string) => `${a} ໄດ້ສະແດງຄຳເຫັນໃນວິດີໂອຂອງທ່ານ.`,
                  repliedWith: (a: string, r: string) => `${a} ໄດ້ຕອບກັບຄຳເຫັນຂອງທ່ານ: ${r}`,
                  replied: (a: string) => `${a} ໄດ້ຕອບກັບຄຳເຫັນຂອງທ່ານ.`,
                  msgWith: (a: string, m: string) => `${a} ໄດ້ສົ່ງຂໍ້ຄວາມ: ${m}`,
                  msg: (a: string) => `${a} ໄດ້ສົ່ງຂໍ້ຄວາມໃໝ່ໃຫ້ທ່ານ.`,
                  isLive: (a: string, t: string) => `${a} ກຳລັງ LIVE: ${t}`,
                  sentGift: (s: string, mult: string, g: string, c: string) =>
                    `${s} ໄດ້ສົ່ງ ${mult}${g} (+${c} ຫຼຽນ).`,
                }
              : {
                  starLike: 'Aurora तारा मन पराइ',
                  newStar: 'नयाँ तारा',
                  replyTitle: 'टिप्पणीको जवाफ',
                  newComment: 'नयाँ टिप्पणी',
                  newFollower: 'नयाँ फलोअर',
                  newMsg: 'नयाँ सन्देश',
                  liveStarted: 'LIVE प्रसारण सुरु भयो',
                  giftPrefix: 'Magic Lex उपहार',
                  gaveStar: (a: string) => `${a} ले तपाईंको भिडियोलाई तारा दिनुभयो।`,
                  gaveStarVideo: (a: string, v: string) => `${a} ले तपाईंको भिडियो ${v} लाई तारा दिनुभयो।`,
                  startedFollow: (a: string) => `${a} ले तपाईंलाई फलो गर्न थाल्नुभयो।`,
                  commentedWith: (a: string, c: string) => `${a} ले तपाईंको भिडियोमा टिप्पणी गर्नुभयो: ${c}`,
                  commented: (a: string) => `${a} ले तपाईंको भिडियोमा टिप्पणी गर्नुभयो।`,
                  repliedWith: (a: string, r: string) => `${a} ले तपाईंको टिप्पणीको जवाफ दिनुभयो: ${r}`,
                  replied: (a: string) => `${a} ले तपाईंको टिप्पणीको जवाफ दिनुभयो।`,
                  msgWith: (a: string, m: string) => `${a} ले सन्देश पठाउनुभयो: ${m}`,
                  msg: (a: string) => `${a} ले तपाईंलाई नयाँ सन्देश पठाउनुभयो।`,
                  isLive: (a: string, t: string) => `${a} अहिले LIVE हुनुहुन्छ: ${t}`,
                  sentGift: (s: string, mult: string, g: string, c: string) =>
                    `${s} ले ${mult}${g} पठाउनुभयो (+${c} सिक्का)।`,
                };

    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = cfg.starLike;
    else if (title === 'Bintang Baru') nextTitle = cfg.newStar;
    else if (title === 'Balasan Komentar') nextTitle = cfg.replyTitle;
    else if (title === 'Komentar Baru') nextTitle = cfg.newComment;
    else if (title === 'Pengikut Baru') nextTitle = cfg.newFollower;
    else if (title === 'Pesan Baru') nextTitle = cfg.newMsg;
    else if (title === 'Siaran Live Dimulai') nextTitle = cfg.liveStarted;
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `${cfg.giftPrefix}: ${translateGiftName('', giftName, language)}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = cfg.gaveStar(actor);
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = cfg.gaveStarVideo(specificKamuMatch[1], specificKamuMatch[2]);
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = cfg.gaveStarVideo(specificStarMatch[1], specificStarMatch[2]);
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = cfg.startedFollow(followMatch[1]);
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? cfg.commentedWith(commentMatch[1], commentMatch[2])
        : cfg.commented(commentMatch[1]);
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? cfg.repliedWith(replyMatch[1], replyMatch[2])
        : cfg.replied(replyMatch[1]);
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2] ? cfg.msgWith(msgMatch[1], msgMatch[2]) : cfg.msg(msgMatch[1]);
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = cfg.isLive(liveMatch[1], liveMatch[2]);
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], language);
      const coins = giftBodyMatch[4];
      nextBody = cfg.sentGift(sender, mult, giftName, coins);
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'sw') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Nyota ya Kupenda';
    else if (title === 'Bintang Baru') nextTitle = 'Nyota Mpya';
    else if (title === 'Balasan Komentar') nextTitle = 'Jibu la Maoni';
    else if (title === 'Komentar Baru') nextTitle = 'Maoni Mapya';
    else if (title === 'Pengikut Baru') nextTitle = 'Mfuasi Mpya';
    else if (title === 'Pesan Baru') nextTitle = 'Ujumbe Mpya';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'Matangazo ya LIVE Yameanza';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Zawadi ya Magic Lex: ${translateGiftName('', giftName, 'sw')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} ametuma nyota ya kupenda kwenye video yako.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} ametuma nyota kwenye video yako ${specificKamuMatch[2]}.`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} ametuma nyota kwenye video yako ${specificStarMatch[2]}.`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} ameanza kukufuata.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} ametoa maoni kwenye video yako: ${commentMatch[2]}`
        : `${commentMatch[1]} ametoa maoni kwenye video yako.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} amejibu maoni yako: ${replyMatch[2]}`
        : `${replyMatch[1]} amejibu maoni yako.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} ametuma ujumbe: ${msgMatch[2]}`
        : `${msgMatch[1]} amekutumia ujumbe mpya.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} yuko LIVE: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'sw');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} ametuma ${mult}${giftName} (+sarafu ${coins}).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') {
    const isBr = language === 'pt-BR';
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = isBr ? 'Curtida Aurora' : 'Gosto Aurora';
    else if (title === 'Bintang Baru') nextTitle = 'Nova estrela';
    else if (title === 'Balasan Komentar') nextTitle = 'Resposta ao comentário';
    else if (title === 'Komentar Baru') nextTitle = 'Novo comentário';
    else if (title === 'Pengikut Baru') nextTitle = 'Novo seguidor';
    else if (title === 'Pesan Baru') nextTitle = 'Nova mensagem';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'Transmissão LIVE iniciada';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Presente Magic Lex: ${translateGiftName('', giftName, 'pt')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} enviou uma estrela ao ${isBr ? 'seu' : 'teu'} vídeo.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} enviou uma estrela ao ${isBr ? 'seu' : 'teu'} vídeo ${specificKamuMatch[2]}.`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} enviou uma estrela ao ${isBr ? 'seu' : 'teu'} vídeo ${specificStarMatch[2]}.`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = isBr ? `${followMatch[1]} começou a seguir você.` : `${followMatch[1]} começou a seguir-te.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} comentou no ${isBr ? 'seu' : 'teu'} vídeo: ${commentMatch[2]}`
        : `${commentMatch[1]} comentou no ${isBr ? 'seu' : 'teu'} vídeo.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} respondeu ao ${isBr ? 'seu' : 'teu'} comentário: ${replyMatch[2]}`
        : `${replyMatch[1]} respondeu ao ${isBr ? 'seu' : 'teu'} comentário.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} enviou uma mensagem: ${msgMatch[2]}`
        : `${msgMatch[1]} enviou-lhe uma nova mensagem.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} está em LIVE: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'pt');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} enviou ${mult}${giftName} (+${coins} moedas).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'th') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'ดาวถูกใจ Aurora';
    else if (title === 'Bintang Baru') nextTitle = 'ดาวถูกใจใหม่';
    else if (title === 'Balasan Komentar') nextTitle = 'การตอบกลับความคิดเห็น';
    else if (title === 'Komentar Baru') nextTitle = 'ความคิดเห็นใหม่';
    else if (title === 'Pengikut Baru') nextTitle = 'ผู้ติดตามใหม่';
    else if (title === 'Pesan Baru') nextTitle = 'ข้อความใหม่';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'เริ่มถ่ายทอดสด LIVE แล้ว';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `ของขวัญ Magic Lex: ${translateGiftName('', giftName, 'th')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} ให้ดาวถูกใจวิดีโอของคุณ`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} ให้ดาวถูกใจวิดีโอ ${specificKamuMatch[2]} ของคุณ`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} ให้ดาวถูกใจวิดีโอ ${specificStarMatch[2]} ของคุณ`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} เริ่มติดตามคุณแล้ว`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} แสดงความคิดเห็นในวิดีโอของคุณ: ${commentMatch[2]}`
        : `${commentMatch[1]} แสดงความคิดเห็นในวิดีโอของคุณ`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} ตอบกลับความคิดเห็นของคุณ: ${replyMatch[2]}`
        : `${replyMatch[1]} ตอบกลับความคิดเห็นของคุณ`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} ส่งข้อความ: ${msgMatch[2]}`
        : `${msgMatch[1]} ส่งข้อความใหม่ถึงคุณ`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} กำลัง LIVE: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'th');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} ส่ง ${mult}${giftName} (+${coins} เหรียญ)`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'ru') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Звёздный лайк Aurora';
    else if (title === 'Bintang Baru') nextTitle = 'Новая звезда';
    else if (title === 'Balasan Komentar') nextTitle = 'Ответ на комментарий';
    else if (title === 'Komentar Baru') nextTitle = 'Новый комментарий';
    else if (title === 'Pengikut Baru') nextTitle = 'Новый подписчик';
    else if (title === 'Pesan Baru') nextTitle = 'Новое сообщение';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'Прямой эфир LIVE начался';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Подарок Magic Lex: ${translateGiftName('', giftName, 'ru')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} поставил(а) звезду вашему видео.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} поставил(а) звезду вашему видео «${specificKamuMatch[2]}».`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} поставил(а) звезду вашему видео «${specificStarMatch[2]}».`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} подписался(ась) на вас.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} прокомментировал(а) ваше видео: ${commentMatch[2]}`
        : `${commentMatch[1]} прокомментировал(а) ваше видео.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} ответил(а) на ваш комментарий: ${replyMatch[2]}`
        : `${replyMatch[1]} ответил(а) на ваш комментарий.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} отправил(а) сообщение: ${msgMatch[2]}`
        : `${msgMatch[1]} отправил(а) вам новое сообщение.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} сейчас в LIVE: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'ru');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} отправил(а) ${mult}${giftName} (+${coins} монет).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'ko') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Aurora 별 좋아요';
    else if (title === 'Bintang Baru') nextTitle = '새 별 좋아요';
    else if (title === 'Balasan Komentar') nextTitle = '댓글 답글';
    else if (title === 'Komentar Baru') nextTitle = '새 댓글';
    else if (title === 'Pengikut Baru') nextTitle = '새 팔로워';
    else if (title === 'Pesan Baru') nextTitle = '새 메시지';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'LIVE 방송이 시작되었습니다';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Magic Lex 선물: ${translateGiftName('', giftName, 'ko')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor}님이 회원님의 동영상에 별 좋아요를 눌렀습니다.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]}님이 회원님의 "${specificKamuMatch[2]}" 동영상에 별 좋아요를 눌렀습니다.`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]}님이 "${specificStarMatch[2]}" 동영상에 별 좋아요를 눌렀습니다.`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]}님이 회원님을 팔로우하기 시작했습니다.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]}님이 회원님의 동영상에 댓글을 남겼습니다: ${commentMatch[2]}`
        : `${commentMatch[1]}님이 회원님의 동영상에 댓글을 남겼습니다.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]}님이 회원님의 댓글에 답글을 남겼습니다: ${replyMatch[2]}`
        : `${replyMatch[1]}님이 회원님의 댓글에 답글을 남겼습니다.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]}님이 메시지를 보냈습니다: ${msgMatch[2]}`
        : `${msgMatch[1]}님이 새 메시지를 보냈습니다.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]}님이 지금 LIVE 중입니다: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'ko');
      const coins = giftBodyMatch[4];
      nextBody = `${sender}님이 ${mult}${giftName} 선물을 보냈습니다 (+${coins} 코인).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'tr') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Aurora Yıldız Beğenisi';
    else if (title === 'Bintang Baru') nextTitle = 'Yeni Yıldız Beğenisi';
    else if (title === 'Balasan Komentar') nextTitle = 'Yorum Yanıtı';
    else if (title === 'Komentar Baru') nextTitle = 'Yeni Yorum';
    else if (title === 'Pengikut Baru') nextTitle = 'Yeni Takipçi';
    else if (title === 'Pesan Baru') nextTitle = 'Yeni Mesaj';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'LIVE Yayını Başladı';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Magic Lex Hediyesi: ${translateGiftName('', giftName, 'tr')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} videona yıldız beğenisi gönderdi.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]}, "${specificKamuMatch[2]}" videona yıldız beğenisi gönderdi.`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]}, "${specificStarMatch[2]}" videosuna yıldız beğenisi gönderdi.`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} seni takip etmeye başladı.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} videona yorum yaptı: ${commentMatch[2]}`
        : `${commentMatch[1]} videona yorum yaptı.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} yorumuna yanıt verdi: ${replyMatch[2]}`
        : `${replyMatch[1]} yorumuna yanıt verdi.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} mesaj gönderdi: ${msgMatch[2]}`
        : `${msgMatch[1]} sana yeni bir mesaj gönderdi.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} şu anda LIVE yayında: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'tr');
      const coins = giftBodyMatch[4];
      nextBody = `${sender}, ${mult}${giftName} gönderdi (+${coins} jeton).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'ja') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Aurora スターいいね';
    else if (title === 'Bintang Baru') nextTitle = '新しいスターいいね';
    else if (title === 'Balasan Komentar') nextTitle = 'コメントへの返信';
    else if (title === 'Komentar Baru') nextTitle = '新しいコメント';
    else if (title === 'Pengikut Baru') nextTitle = '新しいフォロワー';
    else if (title === 'Pesan Baru') nextTitle = '新しいメッセージ';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'LIVE 配信が開始されました';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Magic Lex ギフト: ${translateGiftName('', giftName, 'ja')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} さんがあなたの動画にスターいいねしました。`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} さんがあなたの動画「${specificKamuMatch[2]}」にスターいいねしました。`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} さんが動画「${specificStarMatch[2]}」にスターいいねしました。`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} さんがあなたをフォローしました。`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} さんがあなたの動画にコメントしました: ${commentMatch[2]}`
        : `${commentMatch[1]} さんがあなたの動画にコメントしました。`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} さんがあなたのコメントに返信しました: ${replyMatch[2]}`
        : `${replyMatch[1]} さんがあなたのコメントに返信しました。`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} さんからメッセージ: ${msgMatch[2]}`
        : `${msgMatch[1]} さんから新しいメッセージが届きました。`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} さんが現在 LIVE 配信中: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'ja');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} さんが ${mult}${giftName} を贈りました (+${coins} コイン)。`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'vi') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Sao thích Aurora';
    else if (title === 'Bintang Baru') nextTitle = 'Sao thích mới';
    else if (title === 'Balasan Komentar') nextTitle = 'Trả lời bình luận';
    else if (title === 'Komentar Baru') nextTitle = 'Bình luận mới';
    else if (title === 'Pengikut Baru') nextTitle = 'Người theo dõi mới';
    else if (title === 'Pesan Baru') nextTitle = 'Tin nhắn mới';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'Buổi phát LIVE đã bắt đầu';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Quà tặng Magic Lex: ${translateGiftName('', giftName, 'vi')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} đã thả sao thích video của bạn.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} đã thả sao thích video "${specificKamuMatch[2]}" của bạn.`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} đã thả sao thích video "${specificStarMatch[2]}".`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} đã bắt đầu theo dõi bạn.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} đã bình luận video của bạn: ${commentMatch[2]}`
        : `${commentMatch[1]} đã bình luận video của bạn.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} đã trả lời bình luận của bạn: ${replyMatch[2]}`
        : `${replyMatch[1]} đã trả lời bình luận của bạn.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} đã gửi tin nhắn: ${msgMatch[2]}`
        : `${msgMatch[1]} đã gửi cho bạn một tin nhắn mới.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} đang phát LIVE: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'vi');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} đã tặng ${mult}${giftName} (+${coins} xu).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'bn') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Aurora তারকা লাইক';
    else if (title === 'Bintang Baru') nextTitle = 'নতুন তারকা লাইক';
    else if (title === 'Balasan Komentar') nextTitle = 'মন্তব্যের উত্তর';
    else if (title === 'Komentar Baru') nextTitle = 'নতুন মন্তব্য';
    else if (title === 'Pengikut Baru') nextTitle = 'নতুন অনুসারী';
    else if (title === 'Pesan Baru') nextTitle = 'নতুন বার্তা';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'LIVE সম্প্রচার শুরু হয়েছে';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Magic Lex উপহার: ${translateGiftName('', giftName, 'bn')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} আপনার ভিডিওতে তারকা লাইক দিয়েছেন।`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} আপনার "${specificKamuMatch[2]}" ভিডিওতে তারকা লাইক দিয়েছেন।`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} "${specificStarMatch[2]}" ভিডিওতে তারকা লাইক দিয়েছেন।`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} আপনাকে অনুসরণ করা শুরু করেছেন।`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} আপনার ভিডিওতে মন্তব্য করেছেন: ${commentMatch[2]}`
        : `${commentMatch[1]} আপনার ভিডিওতে মন্তব্য করেছেন।`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} আপনার মন্তব্যের উত্তর দিয়েছেন: ${replyMatch[2]}`
        : `${replyMatch[1]} আপনার মন্তব্যের উত্তর দিয়েছেন।`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} একটি বার্তা পাঠিয়েছেন: ${msgMatch[2]}`
        : `${msgMatch[1]} আপনাকে একটি নতুন বার্তা পাঠিয়েছেন।`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} এখন LIVE-এ আছেন: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'bn');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} পাঠিয়েছেন ${mult}${giftName} (+${coins} কয়েন)।`;
    }

    return { title: nextTitle, body: nextBody };
  }

  if (language === 'ms') {
    let nextTitle = title;
    if (title === 'Bintang Suka') nextTitle = 'Bintang Suka';
    else if (title === 'Bintang Baru') nextTitle = 'Bintang Baharu';
    else if (title === 'Balasan Komentar') nextTitle = 'Balasan Komen';
    else if (title === 'Komentar Baru') nextTitle = 'Komen Baharu';
    else if (title === 'Pengikut Baru') nextTitle = 'Pengikut Baharu';
    else if (title === 'Pesan Baru') nextTitle = 'Mesej Baharu';
    else if (title === 'Siaran Live Dimulai') nextTitle = 'Siaran LIVE Dimulakan';
    else if (title.startsWith('Hadiah Magic Lex: ')) {
      const giftName = title.slice('Hadiah Magic Lex: '.length);
      nextTitle = `Hadiah Magic Lex: ${translateGiftName('', giftName, 'ms')}`;
    }

    let nextBody = body;
    const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
    if (starMatch) {
      const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
      nextBody = `${actor} memberikan bintang pada video anda.`;
    } else {
      const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
      if (specificKamuMatch) {
        nextBody = `${specificKamuMatch[1]} memberikan bintang pada video "${specificKamuMatch[2]}" anda.`;
      } else {
        const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
        if (specificStarMatch) {
          nextBody = `${specificStarMatch[1]} memberikan bintang pada video "${specificStarMatch[2]}".`;
        }
      }
    }

    const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
    if (followMatch) {
      nextBody = `${followMatch[1]} mula mengikuti anda.`;
    }

    const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
    if (commentMatch) {
      nextBody = commentMatch[2]
        ? `${commentMatch[1]} mengulas video anda: ${commentMatch[2]}`
        : `${commentMatch[1]} mengulas video anda.`;
    }

    const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
    if (replyMatch) {
      nextBody = replyMatch[2]
        ? `${replyMatch[1]} membalas komen anda: ${replyMatch[2]}`
        : `${replyMatch[1]} membalas komen anda.`;
    }

    const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
    if (msgMatch) {
      nextBody = msgMatch[2]
        ? `${msgMatch[1]} menghantar mesej: ${msgMatch[2]}`
        : `${msgMatch[1]} menghantar mesej baharu kepada anda.`;
    }

    const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
    if (liveMatch) {
      nextBody = `${liveMatch[1]} sedang bersiaran LIVE: ${liveMatch[2]}`;
    }

    const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
    if (giftBodyMatch) {
      const sender = giftBodyMatch[1];
      const mult = giftBodyMatch[2] || '';
      const giftName = translateGiftName('', giftBodyMatch[3], 'ms');
      const coins = giftBodyMatch[4];
      nextBody = `${sender} menghantar ${mult}${giftName} (+${coins} syiling).`;
    }

    return { title: nextTitle, body: nextBody };
  }

  let nextTitle = title;
  if (title === 'Bintang Suka') nextTitle = 'Aurora Star Like';
  else if (title === 'Bintang Baru') nextTitle = 'New Star Like';
  else if (title === 'Balasan Komentar') nextTitle = 'Comment Reply';
  else if (title === 'Komentar Baru') nextTitle = 'New Comment';
  else if (title === 'Pengikut Baru') nextTitle = 'New Follower';
  else if (title === 'Pesan Baru') nextTitle = 'New Message';
  else if (title === 'Siaran Live Dimulai') nextTitle = 'LIVE Stream Started';
  else if (title.startsWith('Hadiah Magic Lex: ')) {
    const giftName = title.slice('Hadiah Magic Lex: '.length);
    nextTitle = `Magic Lex Gift: ${translateGiftName('', giftName, 'en')}`;
  }

  let nextBody = body;
  const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
  if (starMatch) {
    const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
    nextBody = `${actor} gave a star to your video.`;
  } else {
    const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
    if (specificKamuMatch) {
      nextBody = `${specificKamuMatch[1]} gave a star to your ${specificKamuMatch[2]} video.`;
    } else {
      const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
      if (specificStarMatch) {
        nextBody = `${specificStarMatch[1]} gave a star to your ${specificStarMatch[2]} video.`;
      }
    }
  }

  const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
  if (followMatch) {
    nextBody = `${followMatch[1]} started following you.`;
  }

  const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
  if (commentMatch) {
    nextBody = commentMatch[2]
      ? `${commentMatch[1]} commented on your video: ${commentMatch[2]}`
      : `${commentMatch[1]} commented on your video.`;
  }

  const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
  if (replyMatch) {
    nextBody = replyMatch[2]
      ? `${replyMatch[1]} replied to your comment: ${replyMatch[2]}`
      : `${replyMatch[1]} replied to your comment.`;
  }

  const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
  if (msgMatch) {
    nextBody = msgMatch[2]
      ? `${msgMatch[1]} sent a message: ${msgMatch[2]}`
      : `${msgMatch[1]} sent you a new message.`;
  }

  const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
  if (liveMatch) {
    nextBody = `${liveMatch[1]} is LIVE: ${liveMatch[2]}`;
  }

  const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
  if (giftBodyMatch) {
    const sender = giftBodyMatch[1];
    const mult = giftBodyMatch[2] || '';
    const giftName = translateGiftName('', giftBodyMatch[3], 'en');
    const coins = giftBodyMatch[4];
    nextBody = `${sender} sent ${mult}${giftName} (+${coins} coins).`;
  }

  return { title: nextTitle, body: nextBody };
}

export function translateTransactionDescription(description: string, language: AppLanguage): string {
  if (language === 'id') return description;
  if (isExtraLanguage(language)) return translateExtraTransactionDescription(description, language);

  if (language === 'ar') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'مكافأة صانع محتوى الشفق (محاكاة تجريبية)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'هدايا البث المباشر (محاكاة تجريبية)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'طلب سحب تجريبي (بانتظار بوابة الدفع)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description
        .replace('Top-up DEMO', 'شحن تجريبي')
        .replace('koin', 'عملة');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'ar');
      const recipient = sentMatch[3];
      return `إرسال ${mult}${giftName} إلى ${recipient} في البث المباشر`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'ar');
      const sender = recvMatch[3];
      return `استلام ${mult}${giftName} من @${sender} في البث المباشر`;
    }

    return description;
  }

  if (language === 'zh-CN') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return '极光创作者激励奖金（演示模拟）';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return '直播打赏礼物收入（演示模拟）';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return '演示提现申请（等待支付网关）';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description
        .replace('Top-up DEMO', '演示充值')
        .replace('koin', '金币');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'zh-CN');
      const recipient = sentMatch[3];
      return `在直播中向 ${recipient} 送出 ${mult}${giftName}`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'zh-CN');
      const sender = recvMatch[3];
      return `在直播中收到 @${sender} 送出的 ${mult}${giftName}`;
    }

    return description;
  }

  if (language === 'hi') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Aurora क्रिएटर बोनस (DEMO सिमुलेशन)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'LIVE प्रसारण उपहार (DEMO सिमुलेशन)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'DEMO धन निकासी अनुरोध (पेमेंट गेटवे की प्रतीक्षा में)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description
        .replace('Top-up DEMO', 'DEMO रिचार्ज')
        .replace('koin', 'सिक्के');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'hi');
      const recipient = sentMatch[3];
      return `LIVE में ${recipient} को ${mult}${giftName} भेजा`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'hi');
      const sender = recvMatch[3];
      return `LIVE में @${sender} से ${mult}${giftName} प्राप्त हुआ`;
    }

    return description;
  }

  if (language === 'es') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Bono de creador Aurora (Simulación DEMO)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'Regalo en transmisión en vivo (Simulación DEMO)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'Solicitud de retiro DEMO (En espera de pasarela de pago)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'Recarga DEMO').replace('koin', 'monedas');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'es');
      const recipient = sentMatch[3];
      return `Enviaste ${mult}${giftName} a ${recipient} en LIVE`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'es');
      const sender = recvMatch[3];
      return `Recibiste ${mult}${giftName} de @${sender} en LIVE`;
    }

    return description;
  }

  if (language === 'fr') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Bonus créateur Aurora (Simulation DEMO)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'Cadeaux de diffusion en direct (Simulation DEMO)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'Demande de retrait DEMO (En attente de passerelle de paiement)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'Recharge DEMO').replace('koin', 'pièces');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'fr');
      const recipient = sentMatch[3];
      return `${mult}${giftName} envoyé à ${recipient} en LIVE`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'fr');
      const sender = recvMatch[3];
      return `${mult}${giftName} reçu de @${sender} en LIVE`;
    }

    return description;
  }

  if (language === 'it') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Bonus creator Aurora (Simulazione DEMO)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'Regali diretta LIVE (Simulazione DEMO)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'Richiesta di prelievo DEMO (In attesa del gateway di pagamento)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'Ricarica DEMO').replace('koin', 'monete');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'it');
      const recipient = sentMatch[3];
      return `${mult}${giftName} inviato a ${recipient} in LIVE`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'it');
      const sender = recvMatch[3];
      return `${mult}${giftName} ricevuto da @${sender} in LIVE`;
    }

    return description;
  }

  if (language === 'de' || language === 'nl' || language === 'pl') {
    const cfg =
      language === 'de'
        ? {
            bonus: 'Aurora Creator-Bonus (DEMO-Simulation)',
            liveGifts: 'LIVE-Stream-Geschenke (DEMO-Simulation)',
            withdraw: 'DEMO-Auszahlungsanfrage (Wartet auf Zahlungs-Gateway)',
            topUp: 'DEMO-Aufladung',
            coins: 'Münzen',
            sent: (mult: string, gift: string, rec: string) => `${mult}${gift} an ${rec} im LIVE gesendet`,
            recv: (mult: string, gift: string, sender: string) => `${mult}${gift} von @${sender} im LIVE erhalten`,
          }
        : language === 'nl'
          ? {
              bonus: 'Aurora Creator-bonus (DEMO-simulatie)',
              liveGifts: 'LIVE-uitzending cadeaus (DEMO-simulatie)',
              withdraw: 'DEMO-opnameverzoek (Wacht op betalingsgateway)',
              topUp: 'DEMO-opwaardering',
              coins: 'munten',
              sent: (mult: string, gift: string, rec: string) => `${mult}${gift} gestuurd naar ${rec} in LIVE`,
              recv: (mult: string, gift: string, sender: string) => `${mult}${gift} ontvangen van @${sender} in LIVE`,
            }
          : {
              bonus: 'Bonus Twórcy Aurora (Symulacja DEMO)',
              liveGifts: 'Prezenty z transmisji LIVE (Symulacja DEMO)',
              withdraw: 'Prośba o wypłatę DEMO (Oczekuje na bramkę płatności)',
              topUp: 'Doładowanie DEMO',
              coins: 'monet',
              sent: (mult: string, gift: string, rec: string) => `Wysłano ${mult}${gift} do ${rec} na LIVE`,
              recv: (mult: string, gift: string, sender: string) => `Otrzymano ${mult}${gift} od @${sender} na LIVE`,
            };

    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') return cfg.bonus;
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') return cfg.liveGifts;
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') return cfg.withdraw;
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', cfg.topUp).replace('koin', cfg.coins);
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], language);
      return cfg.sent(mult, giftName, sentMatch[3]);
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], language);
      return cfg.recv(mult, giftName, recvMatch[3]);
    }

    return description;
  }

  if (
    language === 'fil' ||
    language === 'my' ||
    language === 'km' ||
    language === 'lo' ||
    language === 'ne'
  ) {
    const cfg =
      language === 'fil'
        ? {
            bonus: 'Bonus ng Tagalikha ng Aurora (DEMO Simulation)',
            liveGifts: 'Mga Regalo sa LIVE Broadcast (DEMO Simulation)',
            withdraw: 'Kahilingan sa Pag-withdraw ng DEMO (Naghihintay ng Payment Gateway)',
            topUp: 'DEMO Top-up',
            coins: 'barya',
            sent: (mult: string, gift: string, rec: string) =>
              `Nagpadala ng ${mult}${gift} kay ${rec} sa LIVE`,
            recv: (mult: string, gift: string, sender: string) =>
              `Nakatanggap ng ${mult}${gift} mula kay @${sender} sa LIVE`,
          }
        : language === 'my'
          ? {
              bonus: 'Aurora ဖန်တီးသူ ဘောနပ်စ် (DEMO သရုပ်ပြ)',
              liveGifts: 'LIVE ထုတ်လွှင့်မှု လက်ဆောင်များ (DEMO သရုပ်ပြ)',
              withdraw: 'DEMO ငွေထုတ်ယူရန် တောင်းဆိုချက် (ငွေပေးချေမှုဂိတ်ဝေးကို စောင့်ဆိုင်းနေသည်)',
              topUp: 'DEMO ငွေဖြည့်သွင်းခြင်း',
              coins: 'ဒင်္ဂါး',
              sent: (mult: string, gift: string, rec: string) =>
                `LIVE တွင် ${rec} ထံသို့ ${mult}${gift} ပေးပို့ခဲ့သည်`,
              recv: (mult: string, gift: string, sender: string) =>
                `LIVE တွင် @${sender} ထံမှ ${mult}${gift} လက်ခံရရှိခဲ့သည်`,
            }
          : language === 'km'
            ? {
                bonus: 'ប្រាក់រង្វាន់អ្នកបង្កើតមាតិកា Aurora (សាកល្បង DEMO)',
                liveGifts: 'អំណោយការផ្សាយ LIVE (សាកល្បង DEMO)',
                withdraw: 'សំណើដកប្រាក់ DEMO (រង់ចាំប្រព័ន្ធទូទាត់)',
                topUp: 'បញ្ចូលទឹកប្រាក់ DEMO',
                coins: 'កាក់',
                sent: (mult: string, gift: string, rec: string) =>
                  `បានផ្ញើ ${mult}${gift} ទៅ ${rec} ក្នុង LIVE`,
                recv: (mult: string, gift: string, sender: string) =>
                  `បានទទួល ${mult}${gift} ពី @${sender} ក្នុង LIVE`,
              }
            : language === 'lo'
              ? {
                  bonus: 'ໂບນັດຜູ້ສ້າງ Aurora (ຈຳລອງ DEMO)',
                  liveGifts: 'ຂອງຂວັນການຖ່າຍທອດ LIVE (ຈຳລອງ DEMO)',
                  withdraw: 'ຄຳຂໍຖອນເງິນ DEMO (ລໍຖ້າລະບົບຊຳລະເງິນ)',
                  topUp: 'ເຕີມເງິນ DEMO',
                  coins: 'ຫຼຽນ',
                  sent: (mult: string, gift: string, rec: string) =>
                    `ໄດ້ສົ່ງ ${mult}${gift} ໃຫ້ ${rec} ໃນ LIVE`,
                  recv: (mult: string, gift: string, sender: string) =>
                    `ໄດ້ຮັບ ${mult}${gift} ຈາກ @${sender} ໃນ LIVE`,
                }
              : {
                  bonus: 'Aurora सिर्जनाकर्ता बोनस (DEMO सिमुलेशन)',
                  liveGifts: 'LIVE प्रसारण उपहार (DEMO सिमुलेशन)',
                  withdraw: 'DEMO निकासी अनुरोध (पेमेन्ट गेटवेको प्रतीक्षामा)',
                  topUp: 'DEMO टप-अप',
                  coins: 'सिक्का',
                  sent: (mult: string, gift: string, rec: string) =>
                    `LIVE मा ${rec} लाई ${mult}${gift} पठाइयो`,
                  recv: (mult: string, gift: string, sender: string) =>
                    `LIVE मा @${sender} बाट ${mult}${gift} प्राप्त भयो`,
                };

    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') return cfg.bonus;
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') return cfg.liveGifts;
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') return cfg.withdraw;
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', cfg.topUp).replace('koin', cfg.coins);
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], language);
      return cfg.sent(mult, giftName, sentMatch[3]);
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], language);
      return cfg.recv(mult, giftName, recvMatch[3]);
    }

    return description;
  }

  if (language === 'sw') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Bonasi ya Mbunifu wa Aurora (Majaribio ya DEMO)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'Zawadi za Matangazo ya LIVE (Majaribio ya DEMO)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'Ombi la kutoa fedha za DEMO (Inasubiri Lango la Malipo)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'Nyongeza ya DEMO').replace('koin', 'sarafu');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'sw');
      const recipient = sentMatch[3];
      return `${mult}${giftName} imetumwa kwa ${recipient} kwenye LIVE`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'sw');
      const sender = recvMatch[3];
      return `${mult}${giftName} imepokelewa kutoka kwa @${sender} kwenye LIVE`;
    }

    return description;
  }

  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') {
    const isBr = language === 'pt-BR';
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Bónus de Criador Aurora (Simulação DEMO)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return isBr ? 'Presentes de Transmissão ao Vivo (Simulação DEMO)' : 'Presentes de Transmissão em Direto (Simulação DEMO)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return isBr
        ? 'Solicitação de saque DEMO (Aguardando Gateway de Pagamento)'
        : 'Pedido de levantamento DEMO (A aguardar Gateway de Pagamento)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'Recarga DEMO').replace('koin', 'moedas');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'pt');
      const recipient = sentMatch[3];
      return `${mult}${giftName} enviado para ${recipient} no LIVE`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'pt');
      const sender = recvMatch[3];
      return `${mult}${giftName} recebido de @${sender} no LIVE`;
    }

    return description;
  }

  if (language === 'th') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'โบนัสครีเอเตอร์ Aurora (การจำลอง DEMO)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'ของขวัญจากการถ่ายทอดสด (การจำลอง DEMO)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'คำขอถอนเงิน DEMO (รอเกตเวย์การชำระเงิน)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'เติมเหรียญ DEMO').replace('koin', 'เหรียญ');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'th');
      const recipient = sentMatch[3];
      return `ส่ง ${mult}${giftName} ให้ ${recipient} ใน LIVE`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'th');
      const sender = recvMatch[3];
      return `ได้รับ ${mult}${giftName} จาก @${sender} ใน LIVE`;
    }

    return description;
  }

  if (language === 'ru') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Бонус автора Aurora (симуляция DEMO)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'Подарок в прямом эфире (симуляция DEMO)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'Запрос на вывод DEMO (ожидает платёжный шлюз)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'Пополнение DEMO').replace('koin', 'монет');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'ru');
      const recipient = sentMatch[3];
      return `Отправлено ${mult}${giftName} для ${recipient} в LIVE`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'ru');
      const sender = recvMatch[3];
      return `Получено ${mult}${giftName} от @${sender} в LIVE`;
    }

    return description;
  }

  if (language === 'ko') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Aurora 크리에이터 보너스 (DEMO 시뮬레이션)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'LIVE 방송 선물 (DEMO 시뮬레이션)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'DEMO 출금 요청 (결제 게이트웨이 대기 중)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'DEMO 충전').replace('koin', '코인');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'ko');
      const recipient = sentMatch[3];
      return `LIVE에서 ${recipient}님에게 ${mult}${giftName} 전송`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'ko');
      const sender = recvMatch[3];
      return `LIVE에서 @${sender}님으로부터 ${mult}${giftName} 받음`;
    }

    return description;
  }

  if (language === 'tr') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Aurora İçerik Üretici Bonusu (DEMO Simülasyonu)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'Canlı Yayın Hediyesi (DEMO Simülasyonu)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'DEMO Para Çekme Talebi (Ödeme Ağ Geçidi Bekleniyor)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'DEMO Yükleme').replace('koin', 'jeton');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'tr');
      const recipient = sentMatch[3];
      return `LIVE yayınında ${recipient} kullanıcısına ${mult}${giftName} gönderildi`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'tr');
      const sender = recvMatch[3];
      return `LIVE yayınında @${sender} kullanıcısından ${mult}${giftName} alındı`;
    }

    return description;
  }

  if (language === 'ja') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Aurora クリエイターボーナス（DEMO シミュレーション）';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'LIVE 配信ギフト（DEMO シミュレーション）';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'DEMO 出金申請（決済ゲートウェイ連携待ち）';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'DEMO チャージ').replace('koin', 'コイン');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'ja');
      const recipient = sentMatch[3];
      return `LIVE で ${recipient} さんに ${mult}${giftName} を贈りました`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'ja');
      const sender = recvMatch[3];
      return `LIVE で @${sender} さんから ${mult}${giftName} を受け取りました`;
    }

    return description;
  }

  if (language === 'vi') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Thưởng Nhà sáng tạo Aurora (Mô phỏng DEMO)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'Quà tặng phát trực tiếp (Mô phỏng DEMO)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'Yêu cầu rút tiền DEMO (Đang chờ Cổng thanh toán)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'Nạp xu DEMO').replace('koin', 'xu');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'vi');
      const recipient = sentMatch[3];
      return `Đã tặng ${mult}${giftName} cho ${recipient} trong LIVE`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'vi');
      const sender = recvMatch[3];
      return `Đã nhận ${mult}${giftName} từ @${sender} trong LIVE`;
    }

    return description;
  }

  if (language === 'bn') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Aurora নির্মাতা বোনাস (DEMO সিমুলেশন)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'লাইভ সম্প্রচার উপহার (DEMO সিমুলেশন)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'DEMO টাকা উত্তোলনের অনুরোধ (পেমেন্ট গেটওয়ের অপেক্ষায়)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'DEMO টপ-আপ').replace('koin', 'কয়েন');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', sentMatch[2], 'bn');
      const recipient = sentMatch[3];
      return `LIVE-এ ${recipient}-কে ${mult}${giftName} পাঠানো হয়েছে`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
      const giftName = translateGiftName('', recvMatch[2], 'bn');
      const sender = recvMatch[3];
      return `LIVE-এ @${sender}-এর কাছ থেকে ${mult}${giftName} গ্রহণ করা হয়েছে`;
    }

    return description;
  }

  if (language === 'ms') {
    if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
      return 'Bonus Pencipta Aurora (Simulasi DEMO)';
    }
    if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
      return 'Hadiah Siaran Langsung (Simulasi DEMO)';
    }
    if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
      return 'Permintaan pengeluaran dana DEMO (Menunggu Gerbang Pembayaran)';
    }
    if (description.startsWith('Top-up DEMO')) {
      return description.replace('Top-up DEMO', 'Tambah Nilai DEMO').replace('koin', 'syiling');
    }

    const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
    if (sentMatch) {
      const mult = sentMatch[1] || '';
      const giftName = translateGiftName('', sentMatch[2], 'ms');
      const recipient = sentMatch[3];
      return `Menghantar ${mult}${giftName} kepada ${recipient} dalam LIVE`;
    }

    const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
    if (recvMatch) {
      const mult = recvMatch[1] || '';
      const giftName = translateGiftName('', recvMatch[2], 'ms');
      const sender = recvMatch[3];
      return `Menerima ${mult}${giftName} daripada @${sender} dalam LIVE`;
    }

    return description;
  }

  if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') {
    return 'Aurora Creator Bonus (DEMO Simulation)';
  }
  if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') {
    return 'LIVE Broadcast Gift (DEMO Simulation)';
  }
  if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') {
    return 'DEMO Withdrawal Request (Awaiting Payment Gateway)';
  }
  if (description.startsWith('Top-up DEMO')) {
    return description.replace('Top-up DEMO', 'DEMO Top-up').replace('koin', 'coins');
  }

  const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
  if (sentMatch) {
    const mult = sentMatch[1] || '';
    const giftName = translateGiftName('', sentMatch[2], 'en');
    const recipient = sentMatch[3];
    return `Sent ${mult}${giftName} to ${recipient} in LIVE`;
  }

  const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
  if (recvMatch) {
    const mult = recvMatch[1] || '';
    const giftName = translateGiftName('', recvMatch[2], 'en');
    const sender = recvMatch[3];
    return `Received ${mult}${giftName} from @${sender} in LIVE`;
  }

  return description;
}

export function translateShopProduct(
  title: string,
  description: string,
  language: AppLanguage
): { title: string; description: string } {
  if (language === 'id') return { title, description };
  if (isExtraLanguage(language)) return translateExtraShopProduct(title, description, language);

  if (language === 'ar') {
    const mapTitleAr: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'سماعات الكريستال اللؤلؤية اللاسلكية',
      'Aurora Prism Desk Lamp 3D': 'مصباح المكتب المنشوري ثلاثي الأبعاد',
    };
    const mapDescAr: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'سماعات لاسلكية شفافة بلون لؤلؤي مع لمسات سماوية معدنية وعزل ضوضاء نشط لصناع المحتوى.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'مصباح مكتب من الكريستال البصري يعكس أطياف الأزرق السماوي والوردي الهادئ لخلفية تصوير مميزة.',
    };
    return {
      title: mapTitleAr[title] ?? title,
      description: mapDescAr[description] ?? description,
    };
  }

  if (language === 'zh-CN') {
    const mapTitleZh: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': '晶莹珍珠无线降噪耳机 X 系列',
      'Aurora Prism Desk Lamp 3D': '极光 3D 棱镜水晶氛围台灯',
    };
    const mapDescZh: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        '专为创作者打造的透明珍珠质感无线耳机，配金属青色点缀与主动降噪功能。',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        '光学水晶桌面氛围灯，可折射柔和天蓝与极光粉光影，完美烘托视频拍摄背景。',
    };
    return {
      title: mapTitleZh[title] ?? title,
      description: mapDescZh[description] ?? description,
    };
  }

  if (language === 'hi') {
    const mapTitleHi: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'क्रिस्टल पर्ल वायरलेस ईयरबड्स Series-X',
      'Aurora Prism Desk Lamp 3D': 'Aurora प्रिज़्म डेस्क लैंप 3D',
    };
    const mapDescHi: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'क्रिएटर्स के लिए मेटैलिक सियान एक्सेंट और एक्टिव नॉइज़ कैंसलेशन वाले पारदर्शी पर्ल वायरलेस ईयरबड्स।',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'वीडियो बैकग्राउंड के लिए हल्के स्काई-ब्लू और Aurora पिंक रंग की चमक बिखेरने वाला ऑप्टिकल क्रिस्टल डेस्क लैंप।',
    };
    return {
      title: mapTitleHi[title] ?? title,
      description: mapDescHi[description] ?? description,
    };
  }

  if (language === 'es') {
    const mapTitleEs: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Auriculares Inalámbricos Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'Lámpara de Escritorio Prisma Aurora 3D',
    };
    const mapDescEs: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Auriculares inalámbricos perlados transparentes con detalles cian metálico y cancelación activa de ruido para creadores.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Lámpara de escritorio de cristal óptico que refracta tonos azul cielo y rosa aurora para fondos de video.',
    };
    return {
      title: mapTitleEs[title] ?? title,
      description: mapDescEs[description] ?? description,
    };
  }

  if (language === 'fr') {
    const mapTitleFr: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Écouteurs sans fil Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'Lampe de bureau Prisme Aurora 3D',
    };
    const mapDescFr: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Écouteurs sans fil nacrés transparents avec détails cyan métallisés et réduction active du bruit pour créateurs.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Lampe de bureau en cristal optique réfractant des reflets bleu ciel et rose aurore doux pour vos arrière-plans vidéo.',
    };
    return {
      title: mapTitleFr[title] ?? title,
      description: mapDescFr[description] ?? description,
    };
  }

  if (language === 'it') {
    const mapTitleIt: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Auricolari wireless Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'Lampada da tavolo Prisma Aurora 3D',
    };
    const mapDescIt: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Auricolari wireless trasparenti perlati con dettagli ciano metallizzati e cancellazione attiva del rumore per creator.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Lampada da tavolo in cristallo ottico che rifrange riflessi azzurro cielo e rosa aurora per gli sfondi video.',
    };
    return {
      title: mapTitleIt[title] ?? title,
      description: mapDescIt[description] ?? description,
    };
  }

  if (language === 'de') {
    const mapTitleDe: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Crystal Pearl Kabellose Ohrhörer Series-X',
      'Aurora Prism Desk Lamp 3D': 'Aurora Prisma 3D-Schreibtischlampe',
    };
    const mapDescDe: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Perlen-transparente kabellose Ohrhörer mit metallischen Cyan-Akzenten und aktiver Geräuschunterdrückung für Creator.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Optische Kristall-Schreibtischlampe, die sanftes Himmelblau und Aurora-Rosa für Videohintergründe bricht.',
    };
    return {
      title: mapTitleDe[title] ?? title,
      description: mapDescDe[description] ?? description,
    };
  }

  if (language === 'nl') {
    const mapTitleNl: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Crystal Pearl Draadloze Oordopjes Series-X',
      'Aurora Prism Desk Lamp 3D': 'Aurora Prisma 3D-Bureaulamp',
    };
    const mapDescNl: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Parel-transparante draadloze oordopjes met metallic cyaanaccenten en actieve ruisonderdrukking voor makers.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Optische kristallen bureaulamp die zacht hemelsblauw en aurora-roze breekt voor video-achtergronden.',
    };
    return {
      title: mapTitleNl[title] ?? title,
      description: mapDescNl[description] ?? description,
    };
  }

  if (language === 'pl') {
    const mapTitlePl: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Bezprzewodowe słuchawki Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'Lampa biurkowa Aurora Pryzmat 3D',
    };
    const mapDescPl: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Perłowo-przezroczyste słuchawki bezprzewodowe z metalicznymi cyjanowymi akcentami i aktywną redukcją szumów dla twórców.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Optyczna kryształowa lampa biurkowa załamująca miękkie odcienie błękitu nieba i różu Aurora do teł wideo.',
    };
    return {
      title: mapTitlePl[title] ?? title,
      description: mapDescPl[description] ?? description,
    };
  }

  if (language === 'fil') {
    const mapTitleFil: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Crystal Pearl Wireless Earbuds Series-X',
      'Aurora Prism Desk Lamp 3D': 'Aurora Prism 3D Desk Lamp',
    };
    const mapDescFil: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Mga wireless earbud na malinaw na kulay-perlas na may metalikong cyan na detalye at active noise cancellation para sa mga tagalikha.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Kristal na ilaw sa mesa na nagpapakita ng banayad na sky-blue at aurora-pink na liwanag para sa mga background ng video.',
    };
    return {
      title: mapTitleFil[title] ?? title,
      description: mapDescFil[description] ?? description,
    };
  }

  if (language === 'my') {
    const mapTitleMy: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Crystal Pearl ကြိုးမဲ့နားကြပ် Series-X',
      'Aurora Prism Desk Lamp 3D': 'Aurora Prism 3D စားပွဲတင်မီးအိမ်',
    };
    const mapDescMy: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'ဖန်တီးသူများအတွက် သတ္တုစိမ်းပြာရောင်အနားကွပ်နှင့် ဆူညံသံပယ်ဖျက်စနစ်ပါရှိသော ပုလဲရောင်အကြည် ကြိုးမဲ့နားကြပ်။',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'ဗီဒီယိုနောက်ခံများအတွက် နူးညံ့သော ကောင်းကင်ပြာနှင့် အော်ရိုရာပန်းရောင် အလင်းတန်းများ ဖြာထွက်စေသည့် ဖန်သားစားပွဲတင်မီးအိမ်။',
    };
    return {
      title: mapTitleMy[title] ?? title,
      description: mapDescMy[description] ?? description,
    };
  }

  if (language === 'km') {
    const mapTitleKm: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'កាសឥតខ្សែ Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'ចង្កៀងតុគ្រីស្តាល់ Aurora Prism 3D',
    };
    const mapDescKm: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'កាសឥតខ្សែពណ៌គុជខ្យងថ្លា លម្អដោយពណ៌ខៀវលោហធាតុ និងមុខងារកាត់បន្ថយសំឡេងរំខានសម្រាប់អ្នកបង្កើតមាតិកា។',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'ចង្កៀងតុគ្រីស្តាល់អុបទិកដែលបញ្ចាំងពន្លឺពណ៌ផ្ទៃមេឃ និងផ្កាឈូក Aurora ស្រទន់សម្រាប់ផ្ទៃខាងក្រោយវីដេអូ។',
    };
    return {
      title: mapTitleKm[title] ?? title,
      description: mapDescKm[description] ?? description,
    };
  }

  if (language === 'lo') {
    const mapTitleLo: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'ຫູຟັງໄຮ້ສາຍ Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'ໂຄມໄຟຕັ້ງໂຕະ Aurora Prism 3D',
    };
    const mapDescLo: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'ຫູຟັງໄຮ້ສາຍສີໄຂ່ມຸກໃສ ພ້ອມຂອບສີຟ້າເມທາລິກ ແລະ ລະບົບຕັດສຽງລົບກວນສຳລັບຜູ້ສ້າງ.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'ໂຄມໄຟຕັ້ງໂຕະຄຣິສຕັລທີ່ສະທ້ອນແສງສີຟ້າທ້ອງຟ້າ ແລະ ສີບົວອໍໂຣຣາອ່ອນໆ ສຳລັບສາກຫຼັງວິດີໂອ.',
    };
    return {
      title: mapTitleLo[title] ?? title,
      description: mapDescLo[description] ?? description,
    };
  }

  if (language === 'ne') {
    const mapTitleNe: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Crystal Pearl वायरलेस इयरबड Series-X',
      'Aurora Prism Desk Lamp 3D': 'Aurora Prism 3D डेस्क ल्याम्प',
    };
    const mapDescNe: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'सिर्जनाकर्ताहरूका लागि मेटालिक सियान स्पर्श र सक्रिय आवाज रद्दीकरण भएको पारदर्शी मोती रङको वायरलेस इयरबड।',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'भिडियो पृष्ठभूमिका लागि कोमल आकाशी निलो र अरोरा गुलाबी प्रकाश परावर्तन गर्ने अप्टिकल क्रिस्टल डेस्क ल्याम्प।',
    };
    return {
      title: mapTitleNe[title] ?? title,
      description: mapDescNe[description] ?? description,
    };
  }

  if (language === 'sw') {
    const mapTitleSw: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Visikizio vya Masikioni Visivyotumia Waya Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'Taa ya Mezani ya Prism ya Aurora 3D',
    };
    const mapDescSw: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Visikizio vyenye muundo wa lulu angavu visivyotumia waya pamoja na nakshi ya samawati na kizuia kelele kwa wabunifu.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Taa ya mezani ya kioo inayoakisi mwangaza laini wa samawati ya anga na waridi ya aurora kwa mandhari ya video.',
    };
    return {
      title: mapTitleSw[title] ?? title,
      description: mapDescSw[description] ?? description,
    };
  }

  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') {
    const mapTitlePt: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Auriculares sem fios Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'Candeeiro de secretária Prisma Aurora 3D',
    };
    const mapTitlePtBr: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Fones sem fio Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'Luminária de mesa Prisma Aurora 3D',
    };
    const mapDescPt: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Áudio sem fios perolado transparente com detalhes ciano metálicos e cancelamento ativo de ruído para criadores.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Candeeiro de cristal ótico que refrata tons azul-celeste e rosa-aurora suaves para cenários de vídeo.',
    };
    const mapDescPtBr: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Fones sem fio perolados transparentes com detalhes ciano metálicos e cancelamento ativo de ruído para criadores.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Luminária de mesa em cristal ótico que refrata tons azul-celeste e rosa-aurora suaves para cenários de vídeo.',
    };
    const titles = language === 'pt-BR' ? mapTitlePtBr : mapTitlePt;
    const descs = language === 'pt-BR' ? mapDescPtBr : mapDescPt;
    return {
      title: titles[title] ?? title,
      description: descs[description] ?? description,
    };
  }

  if (language === 'th') {
    const mapTitleTh: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'หูฟังไร้สายไข่มุกคริสตัล Series-X',
      'Aurora Prism Desk Lamp 3D': 'โคมไฟตั้งโต๊ะปริซึม Aurora 3D',
    };
    const mapDescTh: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'หูฟังไร้สายโปร่งใสสีไข่มุกพร้อมแถบสีฟ้าเมทัลลิกและระบบตัดเสียงรบกวนสำหรับครีเอเตอร์',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'โคมไฟตั้งโต๊ะคริสตัลออปติคัลที่หักเหแสงสีฟ้าท้องฟ้าและชมพูออโรร่าอย่างนุ่มนวลสำหรับฉากหลังวิดีโอ',
    };
    return {
      title: mapTitleTh[title] ?? title,
      description: mapDescTh[description] ?? description,
    };
  }

  if (language === 'ru') {
    const mapTitleRu: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Беспроводные наушники Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'Настольная 3D-лампа-призма Aurora',
    };
    const mapDescRu: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Прозрачные жемчужные беспроводные наушники с металлическими бирюзовыми акцентами и активным шумоподавлением для авторов.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Настольная лампа из оптического хрусталя, преломляющая мягкий небесно-голубой и розовый свет Aurora для фона видео.',
    };
    return {
      title: mapTitleRu[title] ?? title,
      description: mapDescRu[description] ?? description,
    };
  }

  if (language === 'ko') {
    const mapTitleKo: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': '크리스탈 펄 무선 이어버드 Series-X',
      'Aurora Prism Desk Lamp 3D': 'Aurora 프리즘 3D 데스크 램프',
    };
    const mapDescKo: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        '크리에이터를 위한 메탈릭 시안 포인트와 액티브 노이즈 캔슬링이 탑재된 투명 펄 무선 이어버드입니다.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        '영상 배경을 위해 부드러운 스카이 블루와 Aurora 핑크 스펙트럼을 굴절시키는 광학 크리스탈 데스크 램프입니다.',
    };
    return {
      title: mapTitleKo[title] ?? title,
      description: mapDescKo[description] ?? description,
    };
  }

  if (language === 'tr') {
    const mapTitleTr: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Crystal Pearl Kablosuz Kulaklık Series-X',
      'Aurora Prism Desk Lamp 3D': 'Aurora Prizma 3D Masa Lambası',
    };
    const mapDescTr: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'İçerik üreticiler için metalik camgöbeği detaylı ve aktif gürültü engelleme özellikli şeffaf inci kablosuz kulaklık.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Video arka planları için yumuşak gök mavisi ve Aurora pembesi spektrumlarını yansıtan optik kristal masa lambası.',
    };
    return {
      title: mapTitleTr[title] ?? title,
      description: mapDescTr[description] ?? description,
    };
  }

  if (language === 'ja') {
    const mapTitleJa: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Crystal Pearl ワイヤレスイヤホン Series-X',
      'Aurora Prism Desk Lamp 3D': 'Aurora プリズム 3D デスクランプ',
    };
    const mapDescJa: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'メタリックシアンのアクセントとアクティブノイズキャンセリングを搭載した、クリエイター向け透明パール調ワイヤレスイヤホン。',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        '動画の背景向けに柔らかなスカイブルーと Aurora ピンクの光を屈折させる光学クリスタルデスクランプ。',
    };
    return {
      title: mapTitleJa[title] ?? title,
      description: mapDescJa[description] ?? description,
    };
  }

  if (language === 'vi') {
    const mapTitleVi: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Tai nghe không dây Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'Đèn bàn lăng kính Aurora 3D',
    };
    const mapDescVi: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Tai nghe không dây ngọc trai trong suốt với điểm nhấn xanh ngọc kim loại và chống ồn chủ động dành cho nhà sáng tạo.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Đèn bàn pha lê quang học khúc xạ dải màu xanh thiên thanh và hồng cực quang dịu nhẹ làm phông nền quay video.',
    };
    return {
      title: mapTitleVi[title] ?? title,
      description: mapDescVi[description] ?? description,
    };
  }

  if (language === 'bn') {
    const mapTitleBn: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Crystal Pearl ওয়্যারলেস ইয়ারবাডস Series-X',
      'Aurora Prism Desk Lamp 3D': 'Aurora প্রিজম 3D ডেস্ক ল্যাম্প',
    };
    const mapDescBn: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'নির্মাতাদের জন্য ধাতব সায়ান অ্যাকসেন্ট এবং অ্যাক্টিভ নয়েজ ক্যান্সেলেশনসহ স্বচ্ছ মুক্তার রঙের ওয়্যারলেস ইয়ারবাডস।',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'ভিডিও ব্যাকগ্রাউন্ডের জন্য কোমল স্কাই-ব্লু ও অরোরা গোলাপি আলো প্রতিফলিত করা অপটিক্যাল ক্রিস্টাল ডেস্ক ল্যাম্প।',
    };
    return {
      title: mapTitleBn[title] ?? title,
      description: mapDescBn[description] ?? description,
    };
  }

  if (language === 'ms') {
    const mapTitleMs: Record<string, string> = {
      'Crystal Pearl Earbuds Series-X': 'Fon Telinga Tanpa Wayar Crystal Pearl Series-X',
      'Aurora Prism Desk Lamp 3D': 'Lampu Meja Prisma Aurora 3D',
    };
    const mapDescMs: Record<string, string> = {
      'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
        'Audio tanpa wayar mutiara lut sinar dengan perincian sian metalik dan pembatalan hingar aktif untuk pencipta kandungan.',
      'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
        'Lampu meja kristal optik yang membiaskan spektrum biru langit dan merah jambu aurora lembut untuk latar belakang video.',
    };
    return {
      title: mapTitleMs[title] ?? title,
      description: mapDescMs[description] ?? description,
    };
  }

  const mapDesc: Record<string, string> = {
    'Audio nirkabel transparan mutiara dengan aksen cyan metalik dan peredam bising aktif untuk kreator.':
      'Pearl-transparent wireless earbuds with metallic cyan accents and active noise cancellation for creators.',
    'Lampu meja kristal optik yang membiaskan spektrum sky-blue dan aurora pink lembut untuk latar video.':
      'Optical crystal desk lamp refracting soft sky-blue and aurora pink spectrums for video backdrops.',
  };

  return {
    title,
    description: mapDesc[description] ?? description,
  };
}
