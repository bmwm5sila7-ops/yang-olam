export type TimeOfDay = 'day' | 'sunset' | 'night';
export type ThemeMode = 'dark' | 'light';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface CityLandmark {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  description: string;
  position: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  accentColor: string;
  heightLabel: string;
  zoneCode: string;
}

export interface FlyingVehicleInfo {
  id: string;
  name: string;
  category: string;
  description: string;
  altitude: number;
  speed: number;
  color: string;
}

export interface AboutConcept {
  id: string;
  index: string;
  title: string;
  summary: string;
  detail: string;
  iconName: 'building' | 'navigation' | 'zap' | 'network' | 'users';
}

export interface TechFeature {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  metricLabel: string;
  metricValue: string;
}

export interface TimePresetConfig {
  id: TimeOfDay;
  label: string;
  skyColor: string;
  fogColor: string;
  fogDensity: number;
  ambientSky: string;
  ambientGround: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  rimColor: string;
  rimIntensity: number;
  windowEmissive: number;
  neonEmissive: number;
  starOpacity: number;
  bloomStrength: number;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'hero', label: 'Bosh sahifa', href: '#hero' },
  { id: 'about', label: 'Shahar haqida', href: '#about' },
  { id: 'districts', label: 'Hududlar', href: '#districts' },
  { id: 'technologies', label: 'Texnologiyalar', href: '#technologies' },
  { id: 'contact', label: 'Aloqa', href: '#contact' },
];

export const DEFAULT_CAMERA_VIEW = {
  position: [52, 34, 62] as [number, number, number],
  target: [0, 8, 0] as [number, number, number],
};

export const CENTER_CAMERA_VIEW = {
  position: [26, 20, 32] as [number, number, number],
  target: [0, 12, 0] as [number, number, number],
};

export const CITY_LANDMARKS: CityLandmark[] = [
  {
    id: 'neo-tower',
    name: 'Neo Tower',
    subtitle: 'Markaziy osmono‘par minora',
    category: 'Markaziy me’morchilik',
    description:
      'Shaharning yuragida joylashgan ko‘p qavatli futuristik minora. Energiya tejovchi shisha qoplamasi, yuqori kuzatuv maydoni va raqamli aloqa shpili bilan shaharning asosiy yo‘naltiruvchi nuqtasidir.',
    position: [0, 0, 0],
    cameraPosition: [24, 24, 30],
    cameraTarget: [0, 16, 0],
    accentColor: '#38BDF8',
    heightLabel: '420 m',
    zoneCode: 'MW-01',
  },
  {
    id: 'tech-district',
    name: 'Tech District',
    subtitle: 'Innovatsiya va tadqiqotlar klasteri',
    category: 'Texnologiyalar hududi',
    description:
      'Sun’iy intellekt, kvant hisoblash va ekologik muhandislik markazlarini birlashtiruvchi zamonaviy binolar majmuasi. Tom qismlarida quyosh energiyasini yig‘uvchi panellar o‘rnatilgan.',
    position: [-26, 0, -18],
    cameraPosition: [-8, 22, 6],
    cameraTarget: [-26, 10, -18],
    accentColor: '#818CF8',
    heightLabel: '260 m',
    zoneCode: 'MW-02',
  },
  {
    id: 'sky-bridge',
    name: 'Sky Bridge',
    subtitle: 'Yoritilgan osma havo ko‘prigi',
    category: 'Infratuzilma',
    description:
      'Shahar tumanlarini yer ustidan uzluksiz bog‘lab turuvchi ikki arkali futuristik ko‘prik. Piyodalar, veloyo‘laklar va avtonom yengil transportlar uchun mo‘ljallangan.',
    position: [18, 0, -18],
    cameraPosition: [36, 18, 6],
    cameraTarget: [18, 8, -18],
    accentColor: '#22D3EE',
    heightLabel: '85 m',
    zoneCode: 'MW-03',
  },
  {
    id: 'digital-plaza',
    name: 'Digital Plaza',
    subtitle: 'Raqamli ekranlar va madaniy maydon',
    category: 'Jamoat hududi',
    description:
      'Shahar aholisi va mehmonlari uchun mo‘ljallangan interaktiv maydon. Bu yerda katta raqamli media panellar, yoritilgan yo‘laklar va ochiq havo amfiteatri uyg‘unlashgan.',
    position: [-22, 0, 22],
    cameraPosition: [-4, 16, 42],
    cameraTarget: [-22, 5, 22],
    accentColor: '#C084FC',
    heightLabel: '48 m',
    zoneCode: 'MW-04',
  },
  {
    id: 'transport-hub',
    name: 'Future Transport Hub',
    subtitle: 'Kelajak havo va yer transporti markazi',
    category: 'Mobillik markazi',
    description:
      'Uchuvchi elektr kapsulalar va tezyurar yer usti liniyalari tutashadigan zamonaviy terminal. Aerodinamik gumbazi va aqlli qo‘nish maydonchalari bilan ajralib turadi.',
    position: [26, 0, 20],
    cameraPosition: [44, 18, 38],
    cameraTarget: [26, 5, 20],
    accentColor: '#34D399',
    heightLabel: '64 m',
    zoneCode: 'MW-05',
  },
];

export const FLYING_VEHICLES_DATA: FlyingVehicleInfo[] = [
  {
    id: 'aero-shuttle-1',
    name: 'AeroShuttle X1',
    category: 'Uchuvchi jamoat transporti',
    description:
      'Markaziy halqa bo‘ylab harakatlanuvchi sokin elektr havo kapsulasi. Yuqori xavfsizlik datchiklari va avtopilot tizimi bilan jihozlangan.',
    altitude: 19,
    speed: 0.24,
    color: '#38BDF8',
  },
  {
    id: 'aero-courier-2',
    name: 'SkyPulse S4',
    category: 'Tezkor shahar transporti',
    description:
      'Tech District va Future Transport Hub o‘rtasida qatnovchi ixcham futuristik havo kemasi. Nol emissiyali dvigatelda ishlaydi.',
    altitude: 24,
    speed: 0.31,
    color: '#A855F7',
  },
  {
    id: 'aero-glide-3',
    name: 'Horizon Glider M2',
    category: 'Panoramali sayohat kapsulasi',
    description:
      'Shahar manzarasini yuqoridan tomosha qilish uchun mo‘ljallangan shaffof kabinali turistik havo transporti.',
    altitude: 15.5,
    speed: 0.19,
    color: '#22D3EE',
  },
  {
    id: 'aero-express-4',
    name: 'Nova Express V7',
    category: 'Ekspress havo liniyasi',
    description:
      'Sky Bridge yo‘nalishi ustidan uchib o‘tuvchi tezkor avtonom transport moduli.',
    altitude: 27,
    speed: 0.28,
    color: '#34D399',
  },
];

export const ABOUT_CONCEPTS: AboutConcept[] = [
  {
    id: 'smart-buildings',
    index: '01',
    title: 'Aqlli binolar',
    summary: 'Moslashuvchan me’morchilik va avtomatik mikroiqlim',
    detail:
      'Konseptual kelajak shahrida osmono‘par binolar quyosh nuri, shamol bosimi va ichki bandlik darajasiga qarab oynalar shaffofligini hamda energiya sarfini mustaqil boshqaradi.',
    iconName: 'building',
  },
  {
    id: 'automated-transport',
    index: '02',
    title: 'Avtomatlashtirilgan transport',
    summary: 'Ko‘p qatlamli havo va yer usti harakati',
    detail:
      'Tirbandliksiz harakatlanish uchun yer usti elektro-yo‘llari va osmon bo‘ylab belgilangan xavfsiz havo yo‘laklari yagona raqamli dispetcherlik tizimi orqali muvofiqlashtiriladi.',
    iconName: 'navigation',
  },
  {
    id: 'energy-efficient',
    index: '03',
    title: 'Energiya tejamkor shahar',
    summary: 'Qayta tiklanuvchi manbalar va aqlli tarmoq',
    detail:
      'Binolar fasadiga singdirilgan quyosh qoplamalari va kinetik yo‘l qatlamlari shahar ehtiyoji uchun toza energiya ishlab chiqarish hamda ortiqchasini saqlash imkonini beradi.',
    iconName: 'zap',
  },
  {
    id: 'digital-infrastructure',
    index: '04',
    title: 'Raqamli infratuzilma',
    summary: 'Shahar egizagi va real vaqt tahlili',
    detail:
      'Yagona raqamli platforma shaharning yoritilishi, transport oqimi va xizmat ko‘rsatish sifatini uzluksiz optimallashtirib, resurslardan oqilona foydalanishga xizmat qiladi.',
    iconName: 'network',
  },
  {
    id: 'public-spaces',
    index: '05',
    title: 'Interaktiv jamoat hududlari',
    summary: 'Inson markazidagi ochiq maydonlar',
    detail:
      'Raqamli maydonlar, yoritilgan osma bog‘lar va piyodalar uchun xavfsiz ko‘priklar texnologiya hamda tabiat uyg‘unligida qulay ijtimoiy muhit yaratadi.',
    iconName: 'users',
  },
];

export const TECH_FEATURES: TechFeature[] = [
  {
    id: 'procedural-3d',
    title: 'Protsedural 3D Shahar Arxitekturasi',
    subtitle: 'InstancedMesh va ko‘p qismli modellar',
    description:
      'Barcha binolar, neon yo‘llar, ko‘priklar va uchuvchi transportlar brauzerning o‘zida matematik geometriyalar yordamida tezkor yaratiladi.',
    metricLabel: 'Interaktiv hududlar',
    metricValue: '5 ta asosiy',
  },
  {
    id: 'adaptive-atmosphere',
    title: 'Dinamik Kun va Tun Atmosferasi',
    subtitle: 'Kunduz · Quyosh botishi · Tun',
    description:
      'Osmon rangi, quyosh burchagi, tuman zichligi, deraza yoritilishi va neon chiroqlar real vaqt rejimida silliq almashadi.',
    metricLabel: 'Yoritish rejimlari',
    metricValue: '3 xil holat',
  },
  {
    id: 'raycast-inspection',
    title: 'Aniq Raycaster Bino Tanlash',
    subtitle: 'Sichqoncha va sensorli boshqaruv',
    description:
      'Shahar ichidagi har qanday asosiy minora, bino yoki uchuvchi transportga bosish orqali uni ajratib ko‘rsatish va kamerani yo‘naltirish mumkin.',
    metricLabel: 'Kamera o‘tishi',
    metricValue: 'Silliq damp',
  },
  {
    id: 'lightweight-perf',
    title: 'Moslashuvchan Grafik Unumdorlik',
    subtitle: 'Mobil va kompyuterlar uchun optimallashtirilgan',
    description:
      'Qurilma imkoniyatiga qarab piksel nisbati, zarrachalar soni va yengil render rejimi avtomatik yoki qo‘lda sozlanadi.',
    metricLabel: 'Ekran moslashuvi',
    metricValue: '320px+',
  },
];

export const TIME_PRESETS: Record<TimeOfDay, TimePresetConfig> = {
  day: {
    id: 'day',
    label: 'Kunduz',
    skyColor: '#CBE4F9',
    fogColor: '#CBE4F9',
    fogDensity: 0.0052,
    ambientSky: '#E0F2FE',
    ambientGround: '#475569',
    ambientIntensity: 1.05,
    sunColor: '#FFF7E6',
    sunIntensity: 2.2,
    sunPosition: [48, 72, 36],
    rimColor: '#7DD3FC',
    rimIntensity: 0.65,
    windowEmissive: 0.25,
    neonEmissive: 0.45,
    starOpacity: 0.0,
    bloomStrength: 0.18,
  },
  sunset: {
    id: 'sunset',
    label: 'Quyosh botishi',
    skyColor: '#2B183D',
    fogColor: '#431C4A',
    fogDensity: 0.0068,
    ambientSky: '#FB923C',
    ambientGround: '#1E1B4B',
    ambientIntensity: 0.72,
    sunColor: '#FF7E47',
    sunIntensity: 1.75,
    sunPosition: [-65, 22, -38],
    rimColor: '#C084FC',
    rimIntensity: 1.05,
    windowEmissive: 0.95,
    neonEmissive: 1.1,
    starOpacity: 0.48,
    bloomStrength: 0.42,
  },
  night: {
    id: 'night',
    label: 'Tun',
    skyColor: '#040816',
    fogColor: '#060B1E',
    fogDensity: 0.0074,
    ambientSky: '#1E3A8A',
    ambientGround: '#090D1F',
    ambientIntensity: 0.55,
    sunColor: '#93C5FD',
    sunIntensity: 0.9,
    sunPosition: [35, 58, -42],
    rimColor: '#A855F7',
    rimIntensity: 1.25,
    windowEmissive: 1.45,
    neonEmissive: 1.55,
    starOpacity: 0.95,
    bloomStrength: 0.56,
  },
};

export const DISTRICT_BUILDING_PROFILES = [
  {
    name: 'Quantum Residence',
    category: 'Aqlli turar-joy minorasi',
    description:
      'Avtonom energiya ta’minoti, shovqinsiz havo filtrlash tizimi va vertikal bog‘larga ega zamonaviy turar-joy majmuasi.',
  },
  {
    name: 'Orbital Data Center',
    category: 'Raqamli ma’lumotlar markazi',
    description:
      'Shahar transporti va energetika tarmoqlarini real vaqt rejimida boshqaruvchi yuqori tezlikdagi hisoblash markazi.',
  },
  {
    name: 'Helios Eco Tower',
    category: 'Yashil biznes markazi',
    description:
      'Fasadining har bir kvadrat metri quyosh nuridan toza elektr energiyasi ishlab chiqarishga moslashtirilgan ofis minorasi.',
  },
  {
    name: 'Aether Lab Complex',
    category: 'Ilmiy-tadqiqot laboratoriyasi',
    description:
      'Yangi materiallar, robototexnika va barqaror shahar texnologiyalari sinovdan o‘tkaziladigan innovatsion majmua.',
  },
  {
    name: 'Lumen Media Hub',
    category: 'Raqamli san’at va media markazi',
    description:
      'Ochiq raqamli ko‘rgazmalar, interaktiv proyeksiya zallari va ijodkorlar studiyalarini birlashtirgan bino.',
  },
];
