import { WORLD_COUNTRIES, type WorldCountryDefinition } from './worldCountries';

export type DefaultWhatsAppCountryCode = 'ID' | 'GB' | 'SA' | 'CN';

export type SpanishWhatsAppCountryCode =
  | 'ES'
  | 'MX'
  | 'CO'
  | 'AR'
  | 'CL'
  | 'PE'
  | 'VE'
  | 'EC'
  | 'GT'
  | 'CU'
  | 'BO'
  | 'DO'
  | 'HN'
  | 'PY'
  | 'SV'
  | 'NI'
  | 'CR'
  | 'PA'
  | 'UY'
  | 'GQ';

export type FrancophoneWhatsAppCountryCode =
  | 'FR'
  | 'BE'
  | 'CH'
  | 'LU'
  | 'MC'
  | 'CI'
  | 'SN'
  | 'CD'
  | 'CG'
  | 'CM'
  | 'BJ'
  | 'TG'
  | 'BF'
  | 'NE'
  | 'TD'
  | 'GA'
  | 'GN'
  | 'DJ'
  | 'CF'
  | 'MG'
  | 'BI'
  | 'RW'
  | 'KM'
  | 'GQ'
  | 'MR'
  | 'CA'
  | 'HT';

export type PortugueseWhatsAppCountryCode =
  | 'PT'
  | 'BR'
  | 'AO'
  | 'MZ'
  | 'CV'
  | 'GW'
  | 'ST'
  | 'TL'
  | 'GQ';

export type WhatsAppCountryCode = string;

export type WhatsAppCountryOption = WorldCountryDefinition;

const DEFAULT_CODES: readonly string[] = ['ID', 'GB', 'SA', 'CN'];

const SPANISH_CODES: readonly string[] = [
  'ES',
  'MX',
  'CO',
  'AR',
  'CL',
  'PE',
  'VE',
  'EC',
  'GT',
  'CU',
  'BO',
  'DO',
  'HN',
  'PY',
  'SV',
  'NI',
  'CR',
  'PA',
  'UY',
  'GQ',
];

export const PORTUGUESE_CODES: readonly string[] = [
  'PT',
  'BR',
  'AO',
  'MZ',
  'CV',
  'GW',
  'ST',
  'TL',
  'GQ',
];

export const FRANCOPHONE_EUROPE_CODES: readonly string[] = ['FR', 'BE', 'CH', 'LU', 'MC'];
export const FRANCOPHONE_AFRICA_CODES: readonly string[] = [
  'CI',
  'SN',
  'CD',
  'CG',
  'CM',
  'BJ',
  'TG',
  'BF',
  'NE',
  'TD',
  'GA',
  'GN',
  'DJ',
  'CF',
  'MG',
  'BI',
  'RW',
  'KM',
  'GQ',
  'MR',
];
export const FRANCOPHONE_AMERICAS_CODES: readonly string[] = ['CA', 'HT'];

export const WHATSAPP_COUNTRIES: readonly WhatsAppCountryOption[] = WORLD_COUNTRIES;

const COUNTRY_BY_CODE = new Map<string, WhatsAppCountryOption>(
  WORLD_COUNTRIES.map((c) => [c.code, c])
);

function pickCountries(codes: readonly string[]): WhatsAppCountryOption[] {
  const result: WhatsAppCountryOption[] = [];
  for (const code of codes) {
    const found = COUNTRY_BY_CODE.get(code);
    if (found) result.push(found);
  }
  return result;
}

export const DEFAULT_WHATSAPP_COUNTRIES: readonly WhatsAppCountryOption[] = pickCountries(DEFAULT_CODES);
export const SPANISH_WHATSAPP_COUNTRIES: readonly WhatsAppCountryOption[] = pickCountries(SPANISH_CODES);
export const PORTUGUESE_WHATSAPP_COUNTRIES: readonly WhatsAppCountryOption[] = pickCountries(PORTUGUESE_CODES);

export const FRANCOPHONE_WHATSAPP_COUNTRIES: readonly WhatsAppCountryOption[] = pickCountries([
  ...FRANCOPHONE_EUROPE_CODES,
  ...FRANCOPHONE_AFRICA_CODES,
  ...FRANCOPHONE_AMERICAS_CODES,
]);

const FR_EXACT_COUNTRY_NAMES: Record<string, string> = {
  FR: 'France',
  BE: 'Belgique',
  CH: 'Suisse',
  LU: 'Luxembourg',
  MC: 'Monaco',
  CI: 'Côte d’Ivoire',
  SN: 'Sénégal',
  CD: 'République démocratique du Congo',
  CG: 'République du Congo',
  CM: 'Cameroun',
  BJ: 'Bénin',
  TG: 'Togo',
  BF: 'Burkina Faso',
  NE: 'Niger',
  TD: 'Tchad',
  GA: 'Gabon',
  GN: 'Guinée',
  DJ: 'Djibouti',
  CF: 'République centrafricaine',
  MG: 'Madagascar',
  BI: 'Burundi',
  RW: 'Rwanda',
  KM: 'Comores',
  GQ: 'Guinée équatoriale',
  MR: 'Mauritanie',
  CA: 'Canada',
  HT: 'Haïti',
  RE: 'Réunion',
  GF: 'Guyane française',
  GP: 'Guadeloupe',
  MQ: 'Martinique',
  NC: 'Nouvelle-Calédonie',
  PF: 'Polynésie française',
};

const IT_EXACT_COUNTRY_NAMES: Record<string, string> = {
  IT: 'Italia',
  SM: 'San Marino',
  VA: 'Città del Vaticano',
  CH: 'Svizzera',
  ID: 'Indonesia',
  US: 'Stati Uniti',
  GB: 'Regno Unito',
  FR: 'Francia',
  DE: 'Germania',
  ES: 'Spagna',
  PT: 'Portogallo',
  BR: 'Brasile',
  SA: 'Arabia Saudita',
  AE: 'Emirati Arabi Uniti',
  CN: 'Cina',
  JP: 'Giappone',
  KR: 'Corea del Sud',
  RU: 'Russia',
  TR: 'Turchia',
  TH: 'Thailandia',
  VN: 'Vietnam',
  MY: 'Malesia',
  SG: 'Singapore',
  IN: 'India',
  AU: 'Australia',
  NL: 'Paesi Bassi',
  BE: 'Belgio',
  AT: 'Austria',
  GR: 'Grecia',
  PL: 'Polonia',
  CA: 'Canada',
  AR: 'Argentina',
  MX: 'Messico',
};

const DE_EXACT_COUNTRY_NAMES: Record<string, string> = {
  DE: 'Deutschland',
  AT: 'Österreich',
  CH: 'Schweiz',
  LI: 'Liechtenstein',
  LU: 'Luxemburg',
  NL: 'Niederlande',
  BE: 'Belgien',
  PL: 'Polen',
  FR: 'Frankreich',
  IT: 'Italien',
  ES: 'Spanien',
  PT: 'Portugal',
  GB: 'Vereinigtes Königreich',
  US: 'Vereinigte Staaten',
  ID: 'Indonesien',
  SA: 'Saudi-Arabien',
  AE: 'Vereinigte Arabische Emirate',
  CN: 'China',
  JP: 'Japan',
  KR: 'Südkorea',
  RU: 'Russland',
  TR: 'Türkei',
  TH: 'Thailand',
  VN: 'Vietnam',
  MY: 'Malaysia',
  SG: 'Singapur',
  IN: 'Indien',
  AU: 'Australien',
  CA: 'Kanada',
  BR: 'Brasilien',
  MX: 'Mexiko',
  AR: 'Argentinien',
  GR: 'Griechenland',
  CZ: 'Tschechien',
  SE: 'Schweden',
  NO: 'Norwegen',
  DK: 'Dänemark',
};

const NL_EXACT_COUNTRY_NAMES: Record<string, string> = {
  NL: 'Nederland',
  BE: 'België',
  SR: 'Suriname',
  CW: 'Curaçao',
  AW: 'Aruba',
  SX: 'Sint Maarten',
  DE: 'Duitsland',
  PL: 'Polen',
  FR: 'Frankrijk',
  IT: 'Italië',
  ES: 'Spanje',
  PT: 'Portugal',
  GB: 'Verenigd Koninkrijk',
  US: 'Verenigde Staten',
  ID: 'Indonesië',
  SA: 'Saoedi-Arabië',
  AE: 'Verenigde Arabische Emiraten',
  CN: 'China',
  JP: 'Japan',
  KR: 'Zuid-Korea',
  RU: 'Rusland',
  TR: 'Turkije',
  TH: 'Thailand',
  VN: 'Vietnam',
  MY: 'Maleisië',
  SG: 'Singapore',
  IN: 'India',
  AU: 'Australië',
  CA: 'Canada',
  BR: 'Brazilië',
  MX: 'Mexico',
  AR: 'Argentinië',
  CH: 'Zwitserland',
  AT: 'Oostenrijk',
  LU: 'Luxemburg',
  GR: 'Griekenland',
};

const PL_EXACT_COUNTRY_NAMES: Record<string, string> = {
  PL: 'Polska',
  DE: 'Niemcy',
  NL: 'Holandia',
  BE: 'Belgia',
  FR: 'Francja',
  IT: 'Włochy',
  ES: 'Hiszpania',
  PT: 'Portugalia',
  GB: 'Wielka Brytania',
  US: 'Stany Zjednoczone',
  ID: 'Indonezja',
  SA: 'Arabia Saudyjska',
  AE: 'Zjednoczone Emiraty Arabskie',
  CN: 'Chiny',
  JP: 'Japonia',
  KR: 'Korea Południowa',
  RU: 'Rosja',
  TR: 'Turcja',
  TH: 'Tajlandia',
  VN: 'Wietnam',
  MY: 'Malezja',
  SG: 'Singapur',
  IN: 'Indie',
  AU: 'Australia',
  CA: 'Kanada',
  BR: 'Brazylia',
  MX: 'Meksyk',
  AR: 'Argentyna',
  CH: 'Szwajcaria',
  AT: 'Austria',
  CZ: 'Czechy',
  SK: 'Słowacja',
  UA: 'Ukraina',
  LT: 'Litwa',
  SE: 'Szwecja',
  NO: 'Norwegia',
  GR: 'Grecja',
};

const SW_EXACT_COUNTRY_NAMES: Record<string, string> = {
  TZ: 'Tanzania',
  KE: 'Kenya',
  UG: 'Uganda',
  RW: 'Rwanda',
  BI: 'Burundi',
  CD: 'Jamhuri ya Kidemokrasia ya Kongo',
  SO: 'Somalia',
  ET: 'Ethiopia',
  ZM: 'Zambia',
  MW: 'Malawi',
  MZ: 'Msumbiji',
  ZA: 'Afrika Kusini',
  NG: 'Nigeria',
  GH: 'Ghana',
  EG: 'Misri',
  MA: 'Moroko',
  ID: 'Indonesia',
  US: 'Marekani',
  GB: 'Uingereza',
  FR: 'Ufaransa',
  DE: 'Ujerumani',
  IT: 'Italia',
  ES: 'Hispania',
  PT: 'Ureno',
  BR: 'Brazili',
  SA: 'Saudi Arabia',
  AE: 'Falme za Kiarabu',
  CN: 'China',
  JP: 'Japani',
  KR: 'Korea Kusini',
  RU: 'Urusi',
  TR: 'Uturuki',
  TH: 'Thailand',
  VN: 'Vietnam',
  MY: 'Malaysia',
  SG: 'Singapore',
  IN: 'India',
  AU: 'Australia',
  CA: 'Kanada',
};

const FIL_EXACT_COUNTRY_NAMES: Record<string, string> = {
  PH: 'Pilipinas',
  ID: 'Indonesia',
  US: 'Estados Unidos',
  GB: 'Reyno Unido',
  MM: 'Myanmar',
  KH: 'Cambodia',
  LA: 'Laos',
  NP: 'Nepal',
  MY: 'Malaysia',
  SG: 'Singapore',
  TH: 'Thailand',
  VN: 'Vietnam',
  BN: 'Brunei',
  JP: 'Hapon',
  KR: 'Timog Korea',
  CN: 'Tsina',
  SA: 'Saudi Arabia',
  AE: 'United Arab Emirates',
  IN: 'India',
  AU: 'Australia',
  CA: 'Kanada',
  FR: 'Pransya',
  DE: 'Alemanya',
  ES: 'Espanya',
  IT: 'Italya',
  PT: 'Portugal',
  BR: 'Brasil',
  NL: 'Olanda',
  PL: 'Polonya',
  RU: 'Rusya',
  TR: 'Turkiya',
};

const MY_EXACT_COUNTRY_NAMES: Record<string, string> = {
  MM: 'မြန်မာ',
  PH: 'ဖိလစ်ပိုင်',
  KH: 'ကမ္ဘောဒီးယား',
  LA: 'လာအို',
  NP: 'နီပေါ',
  TH: 'ထိုင်း',
  ID: 'အင်ဒိုနီးရှား',
  MY: 'မလေးရှား',
  SG: 'စင်ကာပူ',
  VN: 'ဗီယက်နမ်',
  BN: 'ဘရူနိုင်း',
  JP: 'ဂျပန်',
  KR: 'တောင်ကိုရီးယား',
  CN: 'တရုတ်',
  IN: 'အိန္ဒိယ',
  BD: 'ဘင်္ဂလားဒေ့ရှ်',
  US: 'အမေရိကန်ပြည်ထောင်စု',
  GB: 'ယူနိုက်တက်ကင်းဒမ်း',
  SA: 'ဆော်ဒီအာရေဗျ',
  AE: 'ယူအေအီး',
  AU: 'ဩစတြေးလျ',
  DE: 'ဂျာမနီ',
  FR: 'ပြင်သစ်',
  NL: 'နယ်သာလန်',
  PL: 'ပိုလန်',
  IT: 'အီတလီ',
  ES: 'စပိန်',
  RU: 'ရုရှား',
  TR: 'တူရကီ',
};

const KM_EXACT_COUNTRY_NAMES: Record<string, string> = {
  KH: 'កម្ពុជា',
  PH: 'ហ្វីលីពីន',
  MM: 'មីយ៉ាន់ម៉ា',
  LA: 'ឡាវ',
  NP: 'នេប៉ាល់',
  TH: 'ថៃ',
  VN: 'វៀតណាម',
  ID: 'ឥណ្ឌូនេស៊ី',
  MY: 'ម៉ាឡេស៊ី',
  SG: 'សិង្ហបុរី',
  BN: 'ប្រ៊ុយណេ',
  JP: 'ជប៉ុន',
  KR: 'កូរ៉េខាងត្បូង',
  CN: 'ចិន',
  IN: 'ឥណ្ឌា',
  BD: 'បង់ក្លាដែស',
  US: 'សហរដ្ឋអាមេរិក',
  GB: 'ចក្រភពអង់គ្លេស',
  FR: 'បារាំង',
  DE: 'អាល្លឺម៉ង់',
  IT: 'អ៊ីតាលី',
  ES: 'អេស្ប៉ាញ',
  NL: 'ហូឡង់',
  PL: 'ប៉ូឡូញ',
  RU: 'រុស្ស៊ី',
  TR: 'តួកគី',
  SA: 'អារ៉ាប៊ីសាអូឌីត',
  AE: 'អេមីរ៉ាតអារ៉ាប់រួម',
  AU: 'អូស្ត្រាលី',
  CA: 'កាណាដា',
};

const LO_EXACT_COUNTRY_NAMES: Record<string, string> = {
  LA: 'ລາວ',
  PH: 'ຟີລິບປິນ',
  MM: 'ມຽນມາ',
  KH: 'ກຳປູເຈຍ',
  NP: 'ເນປານ',
  TH: 'ໄທ',
  VN: 'ຫວຽດນາມ',
  ID: 'ອິນໂດເນເຊຍ',
  MY: 'ມາເລເຊຍ',
  SG: 'ສິງກະໂປ',
  BN: 'ບຣູໄນ',
  JP: 'ຍີ່ປຸ່ນ',
  KR: 'ເກົາຫຼីໃຕ້',
  CN: 'ຈີນ',
  IN: 'ອິນເດຍ',
  BD: 'ບັງກະລາເທດ',
  US: 'ສະຫະລັດອາເມຣິກາ',
  GB: 'ສະຫະຣາຊະອານາຈັກ',
  FR: 'ຝຣັ່ງ',
  DE: 'ເຢຍລະມັນ',
  IT: 'ອີຕາລີ',
  ES: 'ສະເປນ',
  NL: 'ເນເທີແລນ',
  PL: 'ໂປແລນ',
  RU: 'ຣັດເຊຍ',
  TR: 'ຕູຣະກີ',
  SA: 'ຊາອຸດີອາຣະເບຍ',
  AE: 'ສະຫະລັດອາຣັບເອມີເຣດ',
  AU: 'ອົດສະຕຣາລີ',
  CA: 'ການາດា',
};

const NE_EXACT_COUNTRY_NAMES: Record<string, string> = {
  NP: 'नेपाल',
  IN: 'भारत',
  BD: 'बङ्गलादेश',
  PH: 'फिलिपिन्स',
  MM: 'म्यान्मार',
  KH: 'कम्बोडिया',
  LA: 'लाओस',
  ID: 'इन्डोनेसिया',
  MY: 'मलेसिया',
  SG: 'सिङ्गापुर',
  TH: 'थाइल्याण्ड',
  VN: 'भियतनाम',
  JP: 'जापान',
  KR: 'दक्षिण कोरिया',
  CN: 'चीन',
  SA: 'साउदी अरब',
  AE: 'संयुक्त अरब इमिरेट्स',
  QA: 'कतार',
  KW: 'कुवेत',
  US: 'संयुक्त राज्य अमेरिका',
  GB: 'संयुक्त अधिराज्य',
  AU: 'अष्ट्रेलिया',
  CA: 'क्यानडा',
  DE: 'जर्मनी',
  FR: 'फ्रान्स',
  NL: 'नेदरल्याण्ड्स',
  PL: 'पोल्याण्ड',
  IT: 'इटाली',
  ES: 'स्पेन',
  RU: 'रुस',
  TR: 'टर्की',
};

const UR_EXACT_COUNTRY_NAMES: Record<string, string> = {
  PK: 'پاکستان',
  IN: 'بھارت',
  AE: 'متحدہ عرب امارات',
  SA: 'سعودی عرب',
  QA: 'قطر',
  KW: 'کویت',
  BH: 'بحرین',
  OM: 'عمان',
  AF: 'افغانستان',
  IR: 'ایران',
  BD: 'بنگلہ دیش',
  LK: 'سری لنکا',
  NP: 'نیپال',
  ID: 'انڈونیشیا',
  MY: 'ملائیشیا',
  SG: 'سنگاپور',
  US: 'ریاستہائے متحدہ امریکہ',
  GB: 'برطانیہ',
  CA: 'کینیڈا',
  AU: 'آسٹریلیا',
  DE: 'جرمنی',
  FR: 'فرانس',
  NL: 'نیدرلینڈز',
  PL: 'پولینڈ',
  IT: 'اٹلی',
  ES: 'ہسپانیہ',
  TR: 'ترکی',
  RU: 'روس',
  CN: 'چین',
  JP: 'جاپان',
  KR: 'جنوبی کوریا',
  NG: 'نائیجیریا',
};

const PA_EXACT_COUNTRY_NAMES: Record<string, string> = {
  IN: 'ਭਾਰਤ',
  PK: 'ਪਾਕਿਸਤਾਨ',
  CA: 'ਕੈਨੇਡਾ',
  US: 'ਸੰਯੁਕਤ ਰਾਜ ਅਮਰੀਕਾ',
  GB: 'ਯੂਨਾਈਟਿਡ ਕਿੰਗਡਮ',
  AU: 'ਆਸਟ੍ਰੇਲੀਆ',
  NZ: 'ਨਿਊਜ਼ੀਲੈਂਡ',
  AE: 'ਸੰਯੁਕਤ ਅਰਬ ਅਮੀਰਾਤ',
  SA: 'ਸਾਊਦੀ ਅਰਬ',
  QA: 'ਕਤਰ',
  KW: 'ਕੁਵੈਤ',
  DE: 'ਜਰਮਨੀ',
  IT: 'ਇਟਲੀ',
  FR: 'ਫਰਾਂਸ',
  NL: 'ਨੀਦਰਲੈਂਡ',
  PL: 'ਪੋਲੈਂਡ',
  ES: 'ਸਪੇਨ',
  ID: 'ਇੰਡੋਨੇਸ਼ੀਆ',
  MY: 'ਮਲੇਸ਼ੀਆ',
  SG: 'ਸਿੰਗਾਪੁਰ',
  TH: 'ਥਾਈਲੈਂਡ',
  JP: 'ਜਾਪਾਨ',
  KR: 'ਦੱਖਣੀ ਕੋਰੀਆ',
  CN: 'ਚੀਨ',
  BD: 'ਬੰਗਲਾਦੇਸ਼',
  NP: 'ਨੇਪਾਲ',
  LK: 'ਸ੍ਰੀਲੰਕਾ',
  AF: 'ਅਫ਼ਗਾਨਿਸਤਾਨ',
  IR: 'ਈਰਾਨ',
  NG: 'ਨਾਈਜੀਰੀਆ',
};

const PS_EXACT_COUNTRY_NAMES: Record<string, string> = {
  AF: 'افغانستان',
  PK: 'پاکستان',
  IR: 'ایران',
  AE: 'متحده عربي امارات',
  SA: 'سعودي عربستان',
  QA: 'قطر',
  KW: 'کویت',
  IN: 'هند',
  BD: 'بنګله دېش',
  ID: 'اندونیزیا',
  MY: 'مالیزیا',
  US: 'متحده ایالات',
  GB: 'بریتانیا',
  CA: 'کاناډا',
  AU: 'آسټرالیا',
  DE: 'جرمني',
  FR: 'فرانسه',
  NL: 'هالنډ',
  PL: 'پولنډ',
  IT: 'ایټالیا',
  ES: 'هسپانیه',
  TR: 'ترکیه',
  RU: 'روسیه',
  CN: 'چین',
  JP: 'جاپان',
  KR: 'سویلي کوریا',
  LK: 'سریلانکا',
  NG: 'نایجیریا',
};

const FA_EXACT_COUNTRY_NAMES: Record<string, string> = {
  IR: 'ایران',
  AF: 'افغانستان',
  TJ: 'تاجیکستان',
  AE: 'امارات متحده عربی',
  SA: 'عربستان سعودی',
  QA: 'قطر',
  KW: 'کویت',
  BH: 'بحرین',
  OM: 'عمان',
  TR: 'ترکیه',
  IQ: 'عراق',
  PK: 'پاکستان',
  IN: 'هند',
  ID: 'اندونزی',
  MY: 'مالزی',
  US: 'ایالات متحده آمریکا',
  GB: 'بریتانیا',
  CA: 'کانادا',
  AU: 'استرالیا',
  DE: 'آلمان',
  FR: 'فرانسه',
  NL: 'هلند',
  PL: 'لهستان',
  IT: 'ایتالیا',
  ES: 'اسپانیا',
  RU: 'روسیه',
  CN: 'چین',
  JP: 'ژاپن',
  KR: 'کره جنوبی',
  LK: 'سری‌لانکا',
  NG: 'نیجریه',
};

const SI_EXACT_COUNTRY_NAMES: Record<string, string> = {
  LK: 'ශ්‍රී ලංකාව',
  IN: 'ඉන්දියාව',
  PK: 'පාකිස්තානය',
  BD: 'බංග්ලාදේශය',
  NP: 'නේපාලය',
  MV: 'මාලදිවයින',
  AE: 'එක්සත් අරාබි එමීර් රාජ්‍යය',
  SA: 'සෞදි අරාබිය',
  QA: 'කටාර්',
  KW: 'කුවේට්',
  ID: 'ඉන්දුනීසියාව',
  MY: 'මැලේසියාව',
  SG: 'සිංගප්පූරුව',
  TH: 'තායිලන්තය',
  JP: 'ජපානය',
  KR: 'දකුණු කොරියාව',
  CN: 'චීනය',
  US: 'ඇමරිකා එක්සත් ජනපදය',
  GB: 'එක්සත් රාජධානිය',
  AU: 'ඕස්ට්‍රේලියාව',
  CA: 'කැනඩාව',
  DE: 'ජර්මනිය',
  FR: 'ප්‍රංශය',
  NL: 'නෙදර්ලන්තය',
  PL: 'පෝලන්තය',
  IT: 'ඉතාලිය',
  ES: 'ස්පාඤ්ඤය',
  RU: 'රුසියාව',
  TR: 'තුර්කිය',
  IR: 'ඉරානය',
  AF: 'ඇෆ්ගනිස්ථානය',
  NG: 'නයිජීරියාව',
};

const YO_EXACT_COUNTRY_NAMES: Record<string, string> = {
  NG: 'Nàìjíríà',
  BJ: 'Bẹ̀nẹ̀',
  TG: 'Tógò',
  GH: 'Gánà',
  CI: 'Kóòtù Dífóà',
  KE: 'Kẹ́nyà',
  ZA: 'Gúúsù Áfíríkà',
  EG: 'Ẹ́gíptì',
  GB: 'Ilẹ̀ Gẹ̀ẹ́sì',
  US: 'Orílẹ̀-èdè Amẹ́ríkà',
  CA: 'Kánádà',
  FR: 'Fránsì',
  DE: 'Jámánì',
  NL: 'Nẹ́dálándì',
  PL: 'Pólándì',
  IT: 'Ítálì',
  ES: 'Spéìn',
  BR: 'Bràsílì',
  ID: 'Indonéṣíà',
  MY: 'Maléṣíà',
  IN: 'Índíà',
  PK: 'Pakísítànì',
  IR: 'Ìránì',
  AF: 'Afùgànìsítánì',
  LK: 'Sìrí Láńkà',
  CN: 'Ṣáínà',
  JP: 'Jàpánù',
  KR: 'Kòríà Gúúsù',
  SA: 'Sáúdí Arébíà',
  AE: 'Àwọn Ìpínlẹ̀ Àrábù Aṣọ̀kan',
  AU: 'Ọsirélíà',
  RU: 'Rọ́ṣíà',
  TR: 'Tọ́kì',
};

const EL_EXACT_COUNTRY_NAMES: Record<string, string> = {
  GR: 'Ελλάδα',
  CY: 'Κύπρος',
  AL: 'Αλβανία',
  DK: 'Δανία',
  SE: 'Σουηδία',
  NO: 'Νορβηγία',
  DE: 'Γερμανία',
  GB: 'Ηνωμένο Βασίλειο',
  US: 'Ηνωμένες Πολιτείες',
  FR: 'Γαλλία',
  IT: 'Ιταλία',
  ES: 'Ισπανία',
  NL: 'Ολλανδία',
  PL: 'Πολωνία',
  TR: 'Τουρκία',
  ID: 'Ινδονησία',
  AU: 'Αυστραλία',
  CA: 'Καναδάς',
  SA: 'Σαουδική Αραβία',
  AE: 'Ηνωμένα Αραβικά Εμιράτα',
  RU: 'Ρωσία',
  CN: 'Κίνα',
  JP: 'Ιαπωνία',
  KR: 'Νότια Κορέα',
};

const SQ_EXACT_COUNTRY_NAMES: Record<string, string> = {
  AL: 'Shqipëria',
  XK: 'Kosova',
  GR: 'Greqia',
  MK: 'Maqedonia e Veriut',
  ME: 'Mali i Zi',
  IT: 'Italia',
  DE: 'Gjermania',
  CH: 'Zvicra',
  GB: 'Mbretëria e Bashkuar',
  US: 'Shtetet e Bashkuara',
  DK: 'Danimarka',
  SE: 'Suedia',
  NO: 'Norvegjia',
  FR: 'Franca',
  ES: 'Spanja',
  NL: 'Holanda',
  PL: 'Polonia',
  TR: 'Turqia',
  ID: 'Indonezia',
  AU: 'Australia',
  CA: 'Kanadaja',
  SA: 'Arabia Saudite',
  AE: 'Emiratet e Bashkuara Arabe',
};

const DA_EXACT_COUNTRY_NAMES: Record<string, string> = {
  DK: 'Danmark',
  SE: 'Sverige',
  NO: 'Norge',
  GL: 'Grønland',
  FO: 'Færøerne',
  DE: 'Tyskland',
  GB: 'Storbritannien',
  US: 'USA',
  GR: 'Grækenland',
  AL: 'Albanien',
  FR: 'Frankrig',
  IT: 'Italien',
  ES: 'Spanien',
  NL: 'Holland',
  PL: 'Polen',
  TR: 'Tyrkiet',
  ID: 'Indonesien',
  AU: 'Australien',
  CA: 'Canada',
  SA: 'Saudi-Arabien',
  AE: 'Forenede Arabiske Emirater',
};

const SV_EXACT_COUNTRY_NAMES: Record<string, string> = {
  SE: 'Sverige',
  DK: 'Danmark',
  NO: 'Norge',
  FI: 'Finland',
  DE: 'Tyskland',
  GB: 'Storbritannien',
  US: 'USA',
  GR: 'Grekland',
  AL: 'Albanien',
  FR: 'Frankrike',
  IT: 'Italien',
  ES: 'Spanien',
  NL: 'Nederländerna',
  PL: 'Polen',
  TR: 'Turkiet',
  ID: 'Indonesien',
  AU: 'Australien',
  CA: 'Kanada',
  SA: 'Saudiarabien',
  AE: 'Förenade Arabemiraten',
};

const NB_EXACT_COUNTRY_NAMES: Record<string, string> = {
  NO: 'Norge',
  SE: 'Sverige',
  DK: 'Danmark',
  FI: 'Finland',
  IS: 'Island',
  DE: 'Tyskland',
  GB: 'Storbritannia',
  US: 'USA',
  GR: 'Hellas',
  AL: 'Albania',
  FR: 'Frankrike',
  IT: 'Italia',
  ES: 'Spania',
  NL: 'Nederland',
  PL: 'Polen',
  TR: 'Tyrkia',
  ID: 'Indonesia',
  AU: 'Australia',
  CA: 'Canada',
  SA: 'Saudi-Arabia',
  AE: 'De forente arabiske emirater',
};

const PT_EXACT_COUNTRY_NAMES: Record<string, string> = {
  PT: 'Portugal',
  BR: 'Brasil',
  AO: 'Angola',
  MZ: 'Moçambique',
  CV: 'Cabo Verde',
  GW: 'Guiné-Bissau',
  ST: 'São Tomé e Príncipe',
  TL: 'Timor-Leste',
  GQ: 'Guiné Equatorial',
};

const ID_EXACT_COUNTRY_NAMES: Record<string, string> = {
  ID: 'Indonesia',
  US: 'Amerika Serikat',
  GB: 'Inggris',
  TL: 'Timor-Leste',
  AX: 'Kepulauan Åland',
};

const EN_EXACT_COUNTRY_NAMES: Record<string, string> = {
  ID: 'Indonesia',
  US: 'United States',
  GB: 'United Kingdom',
  CI: "Côte d'Ivoire",
  CG: 'Republic of the Congo',
  CD: 'Democratic Republic of the Congo',
  TL: 'Timor-Leste',
};

const TH_EXACT_COUNTRY_NAMES: Record<string, string> = {
  TH: 'ไทย',
};

const RU_EXACT_COUNTRY_NAMES: Record<string, string> = {
  RU: 'Россия',
  US: 'США',
  GB: 'Великобритания',
};

const KO_EXACT_COUNTRY_NAMES: Record<string, string> = {
  KR: '대한민국',
  KP: '북한',
  US: '미국',
  GB: '영국',
  JP: '일본',
  CN: '중국',
  ID: '인도네시아',
};

const TR_EXACT_COUNTRY_NAMES: Record<string, string> = {
  TR: 'Türkiye',
  US: 'Amerika Birleşik Devletleri',
  GB: 'Birleşik Krallık',
  DE: 'Almanya',
  ID: 'Endonezya',
};

const JA_EXACT_COUNTRY_NAMES: Record<string, string> = {
  JP: '日本',
  US: 'アメリカ合衆国',
  GB: 'イギリス',
  KR: '大韓民国',
  CN: '中華人民共和国',
  ID: 'インドネシア',
  TR: 'トルコ',
};

const VI_EXACT_COUNTRY_NAMES: Record<string, string> = {
  VN: 'Việt Nam',
  US: 'Hoa Kỳ',
  GB: 'Vương quốc Anh',
  KR: 'Hàn Quốc',
  JP: 'Nhật Bản',
  CN: 'Trung Quốc',
  ID: 'Indonesia',
  TH: 'Thái Lan',
  RU: 'Nga',
  TR: 'Thổ Nhĩ Kỳ',
};

const BN_EXACT_COUNTRY_NAMES: Record<string, string> = {
  BD: 'বাংলাদেশ',
  US: 'যুক্তরাষ্ট্র',
  GB: 'যুক্তরাজ্য',
  KR: 'দক্ষিণ কোরিয়া',
  JP: 'জাপান',
  CN: 'চীন',
  ID: 'ইন্দোনেশিয়া',
  TH: 'থাইল্যান্ড',
  RU: 'রাশিয়া',
  TR: 'তুরস্ক',
  VN: 'ভিয়েতনাম',
  IN: 'ভারত',
  SA: 'সৌদি আরব',
};

const MS_EXACT_COUNTRY_NAMES: Record<string, string> = {
  MY: 'Malaysia',
  BN: 'Brunei Darussalam',
  SG: 'Singapura',
  TH: 'Thailand',
  ID: 'Indonesia',
  US: 'Amerika Syarikat',
  GB: 'United Kingdom',
  SA: 'Arab Saudi',
  JP: 'Jepun',
  KR: 'Korea Selatan',
  CN: 'China',
  VN: 'Vietnam',
  PH: 'Filipina',
  IN: 'India',
  AU: 'Australia',
  FR: 'Perancis',
  DE: 'Jerman',
  ES: 'Sepanyol',
  RU: 'Rusia',
  TR: 'Turki',
};

const intlRegionDisplayNamesCache = new Map<string, Intl.DisplayNames>();
function getIntlRegionDisplayName(locale: string, code: string, fallback: string): string {
  try {
    let formatter = intlRegionDisplayNamesCache.get(locale);
    if (!formatter && typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      formatter = new Intl.DisplayNames([locale], { type: 'region' });
      intlRegionDisplayNamesCache.set(locale, formatter);
    }
    const localized = formatter?.of(code);
    if (localized && localized !== code && !localized.toLowerCase().includes('unknown')) {
      return localized;
    }
  } catch {
    // Fallback to default country name if Intl.DisplayNames is unavailable
  }
  return fallback;
}

function getFrenchRegionDisplayName(code: string, fallback: string): string {
  if (FR_EXACT_COUNTRY_NAMES[code]) return FR_EXACT_COUNTRY_NAMES[code];
  return getIntlRegionDisplayName('fr', code, fallback);
}

function getPortugueseRegionDisplayName(code: string, fallback: string): string {
  if (PT_EXACT_COUNTRY_NAMES[code]) return PT_EXACT_COUNTRY_NAMES[code];
  return getIntlRegionDisplayName('pt', code, fallback);
}

function getIndonesianRegionDisplayName(code: string, fallback: string): string {
  if (ID_EXACT_COUNTRY_NAMES[code]) return ID_EXACT_COUNTRY_NAMES[code];
  return getIntlRegionDisplayName('id', code, fallback);
}

export function getCountryDisplayName(
  country: WhatsAppCountryOption,
  language?: string | null
): string {
  if (language === 'id') {
    return getIndonesianRegionDisplayName(country.code, country.name);
  }
  if (language === 'es') {
    return country.nameEs || getIntlRegionDisplayName('es', country.code, country.name);
  }
  if (language === 'fr') {
    return getFrenchRegionDisplayName(country.code, country.name);
  }
  if (language === 'it') {
    return IT_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('it', country.code, country.name);
  }
  if (language === 'de') {
    return DE_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('de', country.code, country.name);
  }
  if (language === 'nl') {
    return NL_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('nl', country.code, country.name);
  }
  if (language === 'pl') {
    return PL_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('pl', country.code, country.name);
  }
  if (language === 'sw') {
    return SW_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('sw', country.code, country.name);
  }
  if (language === 'fil') {
    return FIL_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('fil', country.code, country.name);
  }
  if (language === 'my') {
    return MY_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('my', country.code, country.name);
  }
  if (language === 'km') {
    return KM_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('km', country.code, country.name);
  }
  if (language === 'lo') {
    return LO_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('lo', country.code, country.name);
  }
  if (language === 'ne') {
    return NE_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('ne', country.code, country.name);
  }
  if (language === 'ur') {
    return UR_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('ur', country.code, country.name);
  }
  if (language === 'pa') {
    return PA_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('pa', country.code, country.name);
  }
  if (language === 'ps') {
    return PS_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('ps', country.code, country.name);
  }
  if (language === 'fa') {
    return FA_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('fa', country.code, country.name);
  }
  if (language === 'si') {
    return SI_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('si', country.code, country.name);
  }
  if (language === 'yo') {
    return YO_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('yo', country.code, country.name);
  }
  if (language === 'el') {
    return EL_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('el', country.code, country.name);
  }
  if (language === 'sq') {
    return SQ_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('sq', country.code, country.name);
  }
  if (language === 'da') {
    return DA_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('da', country.code, country.name);
  }
  if (language === 'sv') {
    return SV_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('sv', country.code, country.name);
  }
  if (language === 'nb') {
    return NB_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('nb', country.code, country.name);
  }
  if (language === 'pt' || language === 'pt-BR' || language === 'pt-PT') {
    return getPortugueseRegionDisplayName(country.code, country.name);
  }
  if (language === 'th') {
    return TH_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('th', country.code, country.name);
  }
  if (language === 'ru') {
    return RU_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('ru', country.code, country.name);
  }
  if (language === 'ko') {
    return KO_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('ko', country.code, country.name);
  }
  if (language === 'tr') {
    return TR_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('tr', country.code, country.name);
  }
  if (language === 'ja') {
    return JA_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('ja', country.code, country.name);
  }
  if (language === 'vi') {
    return VI_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('vi', country.code, country.name);
  }
  if (language === 'bn') {
    return BN_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('bn', country.code, country.name);
  }
  if (language === 'ms') {
    return MS_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('ms', country.code, country.name);
  }
  if (language === 'ar' || language === 'zh-CN' || language === 'hi') {
    return getIntlRegionDisplayName(language, country.code, country.name);
  }
  if (language === 'en') {
    return EN_EXACT_COUNTRY_NAMES[country.code] || getIntlRegionDisplayName('en', country.code, country.name);
  }
  return getIndonesianRegionDisplayName(country.code, country.name);
}

export function getWhatsAppCountriesForLanguage(language?: string | null): readonly WhatsAppCountryOption[] {
  const seen = new Set<string>();
  const unique: WhatsAppCountryOption[] = [];

  for (const item of WORLD_COUNTRIES) {
    if (!seen.has(item.code)) {
      seen.add(item.code);
      unique.push(item);
    }
  }

  const sortLocale = language || 'id';
  return [...unique].sort((a, b) =>
    getCountryDisplayName(a, language).localeCompare(getCountryDisplayName(b, language), sortLocale, {
      sensitivity: 'base',
    })
  );
}

export function normalizeSearchText(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`]/g, "'")
    .trim();
}

export function searchWhatsAppCountries(
  query: string,
  language?: string | null
): readonly WhatsAppCountryOption[] {
  const countries = getWhatsAppCountriesForLanguage(language);
  const rawQuery = normalizeSearchText(query);
  if (!rawQuery) return countries;

  const digitsQuery = rawQuery.replace(/\D/g, '');
  const sortLocale = language || 'id';

  const scored = countries
    .map((country) => {
      const displayName = normalizeSearchText(getCountryDisplayName(country, language));
      const baseName = normalizeSearchText(country.name);
      const idName = normalizeSearchText(getCountryDisplayName(country, 'id'));
      const enName = normalizeSearchText(getCountryDisplayName(country, 'en'));
      const frName = normalizeSearchText(getCountryDisplayName(country, 'fr'));
      const itName = normalizeSearchText(getCountryDisplayName(country, 'it'));
      const deName = normalizeSearchText(getCountryDisplayName(country, 'de'));
      const nlName = normalizeSearchText(getCountryDisplayName(country, 'nl'));
      const plName = normalizeSearchText(getCountryDisplayName(country, 'pl'));
      const swName = normalizeSearchText(getCountryDisplayName(country, 'sw'));
      const filName = normalizeSearchText(getCountryDisplayName(country, 'fil'));
      const myName = normalizeSearchText(getCountryDisplayName(country, 'my'));
      const kmName = normalizeSearchText(getCountryDisplayName(country, 'km'));
      const loName = normalizeSearchText(getCountryDisplayName(country, 'lo'));
      const neName = normalizeSearchText(getCountryDisplayName(country, 'ne'));
      const urName = normalizeSearchText(getCountryDisplayName(country, 'ur'));
      const paName = normalizeSearchText(getCountryDisplayName(country, 'pa'));
      const psName = normalizeSearchText(getCountryDisplayName(country, 'ps'));
      const faName = normalizeSearchText(getCountryDisplayName(country, 'fa'));
      const siName = normalizeSearchText(getCountryDisplayName(country, 'si'));
      const yoName = normalizeSearchText(getCountryDisplayName(country, 'yo'));
      const elName = normalizeSearchText(getCountryDisplayName(country, 'el'));
      const sqName = normalizeSearchText(getCountryDisplayName(country, 'sq'));
      const daName = normalizeSearchText(getCountryDisplayName(country, 'da'));
      const svName = normalizeSearchText(getCountryDisplayName(country, 'sv'));
      const nbName = normalizeSearchText(getCountryDisplayName(country, 'nb'));
      const ptName = normalizeSearchText(getCountryDisplayName(country, 'pt'));
      const esName = normalizeSearchText(getCountryDisplayName(country, 'es'));
      const thName = normalizeSearchText(getCountryDisplayName(country, 'th'));
      const ruName = normalizeSearchText(getCountryDisplayName(country, 'ru'));
      const koName = normalizeSearchText(getCountryDisplayName(country, 'ko'));
      const trName = normalizeSearchText(getCountryDisplayName(country, 'tr'));
      const jaName = normalizeSearchText(getCountryDisplayName(country, 'ja'));
      const viName = normalizeSearchText(getCountryDisplayName(country, 'vi'));
      const bnName = normalizeSearchText(getCountryDisplayName(country, 'bn'));
      const msName = normalizeSearchText(getCountryDisplayName(country, 'ms'));
      const aliases = normalizeSearchText(country.searchAliases || '');
      const codeLower = country.code.toLowerCase();
      const prefixLower = country.prefix.toLowerCase();

      let score = 0;
      if (codeLower === rawQuery || prefixLower === rawQuery || country.dialCode === digitsQuery) {
        score = 100;
      } else if (
        displayName.startsWith(rawQuery) ||
        baseName.startsWith(rawQuery) ||
        idName.startsWith(rawQuery) ||
        enName.startsWith(rawQuery) ||
        frName.startsWith(rawQuery) ||
        itName.startsWith(rawQuery) ||
        deName.startsWith(rawQuery) ||
        nlName.startsWith(rawQuery) ||
        plName.startsWith(rawQuery) ||
        swName.startsWith(rawQuery) ||
        filName.startsWith(rawQuery) ||
        myName.startsWith(rawQuery) ||
        kmName.startsWith(rawQuery) ||
        loName.startsWith(rawQuery) ||
        neName.startsWith(rawQuery) ||
        urName.startsWith(rawQuery) ||
        paName.startsWith(rawQuery) ||
        psName.startsWith(rawQuery) ||
        faName.startsWith(rawQuery) ||
        siName.startsWith(rawQuery) ||
        yoName.startsWith(rawQuery) ||
        elName.startsWith(rawQuery) ||
        sqName.startsWith(rawQuery) ||
        daName.startsWith(rawQuery) ||
        svName.startsWith(rawQuery) ||
        nbName.startsWith(rawQuery) ||
        ptName.startsWith(rawQuery) ||
        esName.startsWith(rawQuery) ||
        thName.startsWith(rawQuery) ||
        ruName.startsWith(rawQuery) ||
        koName.startsWith(rawQuery) ||
        trName.startsWith(rawQuery) ||
        jaName.startsWith(rawQuery) ||
        viName.startsWith(rawQuery) ||
        bnName.startsWith(rawQuery) ||
        msName.startsWith(rawQuery)
      ) {
        score = 80;
      } else if (rawQuery.startsWith('+') && prefixLower.startsWith(rawQuery)) {
        score = 75;
      } else if (digitsQuery && country.dialCode.startsWith(digitsQuery)) {
        score = 70;
      } else if (
        displayName.includes(rawQuery) ||
        baseName.includes(rawQuery) ||
        idName.includes(rawQuery) ||
        enName.includes(rawQuery) ||
        frName.includes(rawQuery) ||
        itName.includes(rawQuery) ||
        deName.includes(rawQuery) ||
        nlName.includes(rawQuery) ||
        plName.includes(rawQuery) ||
        swName.includes(rawQuery) ||
        filName.includes(rawQuery) ||
        myName.includes(rawQuery) ||
        kmName.includes(rawQuery) ||
        loName.includes(rawQuery) ||
        neName.includes(rawQuery) ||
        urName.includes(rawQuery) ||
        paName.includes(rawQuery) ||
        psName.includes(rawQuery) ||
        faName.includes(rawQuery) ||
        siName.includes(rawQuery) ||
        yoName.includes(rawQuery) ||
        elName.includes(rawQuery) ||
        sqName.includes(rawQuery) ||
        daName.includes(rawQuery) ||
        svName.includes(rawQuery) ||
        nbName.includes(rawQuery) ||
        ptName.includes(rawQuery) ||
        esName.includes(rawQuery) ||
        thName.includes(rawQuery) ||
        ruName.includes(rawQuery) ||
        koName.includes(rawQuery) ||
        trName.includes(rawQuery) ||
        jaName.includes(rawQuery) ||
        viName.includes(rawQuery) ||
        bnName.includes(rawQuery) ||
        msName.includes(rawQuery) ||
        aliases.includes(rawQuery)
      ) {
        score = 50;
      }

      return { country, score };
    })
    .filter((item) => item.score > 0);

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return getCountryDisplayName(a.country, language).localeCompare(
      getCountryDisplayName(b.country, language),
      sortLocale,
      { sensitivity: 'base' }
    );
  });
  return scored.map((item) => item.country);
}

export function isSpanishCountryCode(code?: string | null): boolean {
  const clean = String(code || '').trim().toUpperCase();
  return SPANISH_CODES.includes(clean);
}

export function isPortugueseCountryCode(code?: string | null): boolean {
  const clean = String(code || '').trim().toUpperCase();
  return PORTUGUESE_CODES.includes(clean);
}

export function getWhatsAppCountry(codeOrDial?: string | null): WhatsAppCountryOption {
  const clean = String(codeOrDial || '')
    .trim()
    .toUpperCase()
    .replace(/^\+/, '');
  const byCode = COUNTRY_BY_CODE.get(clean);
  if (byCode) return byCode;
  if (clean === '1') return COUNTRY_BY_CODE.get('US') || WORLD_COUNTRIES[0];
  if (clean === '7') return COUNTRY_BY_CODE.get('RU') || WORLD_COUNTRIES[0];
  const byDial = WORLD_COUNTRIES.find((c) => c.dialCode === clean);
  return byDial || COUNTRY_BY_CODE.get('ID') || WORLD_COUNTRIES[0];
}

const DIAL_SORTED_COUNTRIES = [...WORLD_COUNTRIES].sort(
  (a, b) => b.dialCode.length - a.dialCode.length
);

export function detectWhatsAppCountryFromInput(rawInput: string): WhatsAppCountryOption {
  let digits = String(rawInput || '').replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('1') && /^1(809|829|849)/.test(digits)) {
    return getWhatsAppCountry('DO');
  }
  for (const country of DIAL_SORTED_COUNTRIES) {
    if (digits.startsWith(country.dialCode)) {
      return country;
    }
  }
  return getWhatsAppCountry('ID');
}

export function formatWhatsAppLocalNumber(
  countryCode: WhatsAppCountryCode,
  localDigits: string
): string {
  const clean = localDigits.replace(/\D/g, '');
  if (!clean) return '';

  switch (countryCode) {
    case 'FR':
    case 'MC':
      return clean.replace(/^(\d)(\d{2})(\d{2})(\d{2})(\d{0,2}).*$/, (_, a, b, c, d, e) =>
        [a, b, c, d, e].filter(Boolean).join(' ')
      );
    case 'BE':
    case 'RE':
    case 'YT':
    case 'GP':
    case 'MQ':
    case 'GF':
    case 'BL':
    case 'MF':
      return clean.replace(/^(\d{3})(\d{2})(\d{2})(\d{0,2}).*$/, (_, a, b, c, d) =>
        [a, b, c, d].filter(Boolean).join(' ')
      );
    case 'CH':
    case 'SN':
    case 'CG':
    case 'TZ':
      return clean.replace(/^(\d{2})(\d{3})(\d{2})(\d{0,2}).*$/, (_, a, b, c, d) =>
        [a, b, c, d].filter(Boolean).join(' ')
      );
    case 'LU':
    case 'ES':
    case 'PE':
    case 'PY':
    case 'GQ':
    case 'RW':
    case 'MA':
    case 'EH':
    case 'ZA':
    case 'TW':
    case 'AE':
    case 'AU':
    case 'CX':
    case 'CC':
      return clean.replace(/^(\d{3})(\d{3})(\d{0,5}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'CI':
    case 'CD':
    case 'BJ':
    case 'TG':
    case 'BF':
    case 'NE':
    case 'TD':
    case 'GA':
    case 'DJ':
    case 'CF':
    case 'BI':
    case 'MR':
    case 'ML':
    case 'PF':
      return clean.replace(/^(\d{2})(\d{2})(\d{2})(\d{2})(\d{0,2}).*$/, (_, a, b, c, d, e) =>
        [a, b, c, d, e].filter(Boolean).join(' ')
      );
    case 'CM':
      return clean.replace(/^(\d)(\d{2})(\d{2})(\d{2})(\d{0,2}).*$/, (_, a, b, c, d, e) =>
        [a, b, c, d, e].filter(Boolean).join(' ')
      );
    case 'GN':
      return clean.replace(/^(\d{3})(\d{2})(\d{2})(\d{0,2}).*$/, (_, a, b, c, d) =>
        [a, b, c, d].filter(Boolean).join(' ')
      );
    case 'MG':
      return clean.replace(/^(\d{2})(\d{2})(\d{3})(\d{0,2}).*$/, (_, a, b, c, d) =>
        [a, b, c, d].filter(Boolean).join(' ')
      );
    case 'KM':
      return clean.replace(/^(\d{3})(\d{2})(\d{0,2}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'CA':
    case 'US':
    case 'PR':
    case 'JM':
    case 'TT':
    case 'BB':
    case 'BS':
    case 'LC':
    case 'GD':
    case 'VC':
    case 'AG':
    case 'DM':
    case 'KN':
    case 'GU':
    case 'AI':
    case 'AS':
    case 'BM':
    case 'KY':
    case 'MP':
    case 'MS':
    case 'SX':
    case 'TC':
    case 'VG':
    case 'VI':
    case 'CO':
    case 'VE':
    case 'DO':
      return clean.replace(/^(\d{3})(\d{3})(\d{0,4}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'MX':
    case 'JP':
    case 'KR':
    case 'SA':
      return clean.replace(/^(\d{2})(\d{4})(\d{0,4}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'AR':
      if (clean.startsWith('9') && clean.length === 11) {
        return clean.replace(/^(\d)(\d{2})(\d{4})(\d{4})$/, '$1 $2 $3 $4');
      }
      return clean.replace(/^(\d{2})(\d{4})(\d{0,4}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'CL':
      return clean.replace(/^(\d)(\d{4})(\d{0,4}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'EC':
    case 'UY':
      return clean.replace(/^(\d{2})(\d{3})(\d{0,4}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'GT':
    case 'CU':
    case 'BO':
    case 'HN':
    case 'SV':
    case 'NI':
    case 'CR':
    case 'PA':
    case 'HT':
    case 'SG':
    case 'HK':
    case 'MO':
      return clean.replace(/^(\d{4})(\d{0,4}).*$/, (_, a, b) =>
        [a, b].filter(Boolean).join(' ')
      );
    case 'PT':
    case 'AO':
    case 'GW':
      return clean.replace(/^(\d{3})(\d{3})(\d{0,3}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'BR':
      if (clean.length > 10) {
        return clean.replace(/^(\d{2})(\d{5})(\d{0,4}).*$/, (_, a, b, c) =>
          [a, b, c].filter(Boolean).join(' ')
        );
      }
      return clean.replace(/^(\d{2})(\d{4})(\d{0,4}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'MZ':
    case 'TH':
      return clean.replace(/^(\d{2})(\d{3})(\d{0,4}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'RU':
    case 'KZ':
      return clean.replace(/^(\d{3})(\d{3})(\d{2})(\d{0,2}).*$/, (_, a, b, c, d) =>
        [a, b, c, d].filter(Boolean).join(' ')
      );
    case 'KR':
    case 'JP':
      return clean.replace(/^(\d{2})(\d{4})(\d{0,4}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'TR':
      return clean.replace(/^(\d{3})(\d{3})(\d{0,4}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'VN':
      return clean.replace(/^(\d{2})(\d{3})(\d{2})(\d{0,3}).*$/, (_, a, b, c, d) =>
        [a, b, c, d].filter(Boolean).join(' ')
      );
    case 'BD':
      return clean.replace(/^(\d{4})(\d{0,6}).*$/, (_, a, b) =>
        [a, b].filter(Boolean).join(' ')
      );
    case 'CV':
      return clean.replace(/^(\d{3})(\d{2})(\d{0,2}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'ST':
    case 'BQ':
    case 'IO':
    case 'DG':
      return clean.replace(/^(\d{3})(\d{0,4}).*$/, (_, a, b) =>
        [a, b].filter(Boolean).join(' ')
      );
    case 'PM':
    case 'WF':
      return clean.replace(/^(\d{2})(\d{2})(\d{0,2}).*$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join(' ')
      );
    case 'TL':
      return clean.replace(/^(\d{4})(\d{0,4}).*$/, (_, a, b) =>
        [a, b].filter(Boolean).join(' ')
      );
    case 'GB':
    case 'GG':
    case 'IM':
    case 'JE':
      return clean.replace(/^(\d{4})(\d{0,6}).*$/, (_, a, b) =>
        [a, b].filter(Boolean).join(' ')
      );
    default:
      return clean;
  }
}

export function extractLocalDigitsForCountry(
  rawInput: string,
  country: WhatsAppCountryOption,
  options?: { preserveTypingZero?: boolean }
): string {
  const rawStr = String(rawInput || '').trim();
  if (!rawStr) return '';

  // Clean explicit duplicated prefix strings first (e.g., "+33 +33 612..." or "+33 0033 612...")
  let normalizedText = rawStr;
  const escapedDial = country.dialCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const repeatedExplicitPrefixRegex = new RegExp(
    `^\\+?${escapedDial}[\\s-]*(?:(?:\\+|00)${escapedDial}[\\s-]*)+`,
    'g'
  );
  if (repeatedExplicitPrefixRegex.test(normalizedText)) {
    const strippedHead = normalizedText.replace(repeatedExplicitPrefixRegex, '').trim();
    normalizedText = `${country.prefix} ${strippedHead}`;
  }

  let digits = normalizedText.replace(/\D/g, '');
  if (!digits) return '';

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Strip country's own dialCode (and any duplicate copies when pasted/typed repeatedly)
  if (digits.startsWith(country.dialCode)) {
    const afterFirstDial = digits.slice(country.dialCode.length);
    digits = afterFirstDial;

    // If user typed/pasted the dialCode a second time (e.g., "+33 33612345678" or "+225 00225...")
    if (digits.startsWith(`00${country.dialCode}`)) {
      digits = digits.slice(2 + country.dialCode.length);
    }
    while (
      digits.startsWith(country.dialCode) &&
      digits.length >= country.dialCode.length + country.minLocalDigits
    ) {
      digits = digits.slice(country.dialCode.length);
    }
  } else {
    // Handle pasted full number starting with 00<dialCode>
    if (digits.startsWith(`00${country.dialCode}`)) {
      digits = digits.slice(2 + country.dialCode.length);
    }
  }

  // Handle legacy Mexico mobile prefix +52 1 XX XXXX XXXX -> 10-digit national number
  if (country.code === 'MX' && digits.length === 11 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }

  // Strip domestic trunk leading zeros UNLESS the country's E.164 format requires leading zero (e.g. CI, CG, BJ, GA, IT)
  if (!country.keepLeadingZero) {
    if (options?.preserveTypingZero) {
      digits = digits.replace(/^0+(?=[1-9])/, '');
    } else {
      digits = digits.replace(/^0+/, '');
    }
  }

  return digits;
}

export function normalizePhoneInputWhileTyping(
  rawInput: string,
  countryCode: WhatsAppCountryCode
): string {
  const country = getWhatsAppCountry(countryCode);
  const raw = String(rawInput || '');

  // If user pasted a different explicit international number starting with +XX... that is not current country's prefix alone,
  // still strip duplication and anchor cleanly under the selected country
  const local = extractLocalDigitsForCountry(raw, country, { preserveTypingZero: true });
  if (!local) {
    return `${country.prefix} `;
  }
  const capped = local.slice(0, country.maxLocalDigits + 2);
  const formattedLocal = formatWhatsAppLocalNumber(country.code, capped);
  return `${country.prefix} ${formattedLocal}`;
}

export interface SanitizedWhatsAppResult {
  ok: boolean;
  country: WhatsAppCountryOption;
  localDigits: string;
  e164Digits: string; // e.g. '6283898134959' or '33612345678' (used for Fonnte target)
  displayValue: string; // e.g. '+62 83898134959' or '+33 6 12 34 56 78'
  error?: string;
}

export function sanitizeAndValidateWhatsAppPhone(
  rawInput: string,
  countryCode?: string | null
): SanitizedWhatsAppResult {
  const country = countryCode
    ? getWhatsAppCountry(countryCode)
    : detectWhatsAppCountryFromInput(rawInput);

  let cleanedRaw = String(rawInput || '').trim();
  const digitsOnly = cleanedRaw.replace(/\D/g, '');

  // If user pasted another country's full international number after the current prefix, remove outer prefix
  if (digitsOnly.startsWith(country.dialCode)) {
    const restAfterCurrent = digitsOnly.slice(country.dialCode.length);
    for (const other of DIAL_SORTED_COUNTRIES) {
      if (
        other.code !== country.code &&
        other.dialCode !== country.dialCode &&
        restAfterCurrent.startsWith(other.dialCode) &&
        restAfterCurrent.length >= other.dialCode.length + other.minLocalDigits &&
        restAfterCurrent.length > country.maxLocalDigits &&
        rawInput.includes('+', 1)
      ) {
        cleanedRaw = restAfterCurrent;
        break;
      }
    }
  }

  const localDigits = extractLocalDigitsForCountry(cleanedRaw, country);
  const formattedLocal = formatWhatsAppLocalNumber(country.code, localDigits);

  if (!localDigits) {
    return {
      ok: false,
      country,
      localDigits: '',
      e164Digits: '',
      displayValue: `${country.prefix} `,
      error: `Masukkan nomor WhatsApp yang valid untuk negara (${country.prefix}).`,
    };
  }

  if (
    localDigits.length < country.minLocalDigits ||
    localDigits.length > country.maxLocalDigits
  ) {
    const digitHint =
      country.minLocalDigits === country.maxLocalDigits
        ? `${country.minLocalDigits}–${country.maxLocalDigits}`
        : `${country.minLocalDigits}–${country.maxLocalDigits}`;
    return {
      ok: false,
      country,
      localDigits,
      e164Digits: `${country.dialCode}${localDigits}`,
      displayValue: `${country.prefix} ${formattedLocal}`,
      error: `Nomor WhatsApp tidak valid untuk ${country.prefix} (harus ${digitHint} digit setelah kode negara).`,
    };
  }

  if (country.code === 'CN' && !localDigits.startsWith('1')) {
    return {
      ok: false,
      country,
      localDigits,
      e164Digits: `${country.dialCode}${localDigits}`,
      displayValue: `${country.prefix} ${localDigits}`,
      error: 'Nomor WhatsApp China (+86) harus dimulai dengan angka 1 setelah +86 (contoh: +86 13800138000).',
    };
  }

  if (country.code === 'DO' && !/^(809|829|849)/.test(localDigits)) {
    return {
      ok: false,
      country,
      localDigits,
      e164Digits: `${country.dialCode}${localDigits}`,
      displayValue: `${country.prefix} ${formattedLocal}`,
      error: 'Nomor WhatsApp Republik Dominika (+1) harus diawali kode area 809, 829, atau 849.',
    };
  }

  const e164Digits = `${country.dialCode}${localDigits}`;
  return {
    ok: true,
    country,
    localDigits,
    e164Digits,
    displayValue: `${country.prefix} ${formattedLocal}`,
  };
}

export function formatPhoneInputOnCountrySelect(
  currentInput: string,
  prevCountryCode: WhatsAppCountryCode,
  nextCountryCode: WhatsAppCountryCode
): string {
  const prevCountry = getWhatsAppCountry(prevCountryCode);
  const nextCountry = getWhatsAppCountry(nextCountryCode);
  const local = extractLocalDigitsForCountry(currentInput, prevCountry);
  const formattedLocal = formatWhatsAppLocalNumber(nextCountry.code, local);
  return formattedLocal ? `${nextCountry.prefix} ${formattedLocal}` : `${nextCountry.prefix} `;
}
