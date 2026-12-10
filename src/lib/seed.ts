import {
  AboutContent,
  BedSizeType,
  BedStyle,
  BlogPost,
  GalleryItem,
  HeroSlide,
  OrderRequest,
  Product,
  ProductSize,
  Review,
} from "./types";
import { buildKaspiUrl } from "./utils";

function makeMattressSizes(
  p90: number,
  p120: number,
  p140: number,
  p160: number,
  p180: number,
  p200: number,
  discountRatio?: number
): ProductSize[] {
  const withOld = (p: number) =>
    discountRatio ? Math.round((p * discountRatio) / 100) * 100 : undefined;
  return [
    { label: "90×200 см", price: p90, oldPrice: withOld(p90) },
    { label: "120×200 см", price: p120, oldPrice: withOld(p120) },
    { label: "140×200 см", price: p140, oldPrice: withOld(p140) },
    { label: "160×200 см", price: p160, oldPrice: withOld(p160) },
    { label: "180×200 см", price: p180, oldPrice: withOld(p180) },
    { label: "200×200 см", price: p200, oldPrice: withOld(p200) },
  ];
}

function mattressImages(slug: string): string[] {
  return [1, 2, 3, 4, 5, 6].map((n) => `/products/${slug}/${n}.jpg`);
}

function makeBedSizes(
  p160: number,
  p180: number,
  p200: number,
  discountRatio?: number
): ProductSize[] {
  const withOld = (p: number) =>
    discountRatio ? Math.round((p * discountRatio) / 100) * 100 : undefined;
  return [
    { label: "160×200 см", price: p160, oldPrice: withOld(p160) },
    { label: "180×200 см", price: p180, oldPrice: withOld(p180) },
    { label: "200×200 см", price: p200, oldPrice: withOld(p200) },
  ];
}

function bedImages(slug: string): string[] {
  return [`/products/${slug}/1.png`, `/products/${slug}/2.png`];
}

const BED_COMMON_SPECS = [
  {
    key: "Каркас",
    value: "Натуральный брус и берёзовая фанера высшего сорта (без ДСП)",
  },
  {
    key: "Крепления",
    value: "Жёсткая силовая болтовая стяжка без скрипов",
  },
  {
    key: "Обивка",
    value: "Велюр, букле, экозамша или рогожка (>50 000 циклов), круговая обшивка",
  },
  {
    key: "Опция хранения",
    value: "Подъёмный механизм на газлифтах с коробом (+20 000 ₸)",
  },
  {
    key: "Опоры на выбор",
    value: "5, 8, 10, 12 или 15 см (под робот-пылесос), дерево / металл / пластик",
  },
];

// --- 16 ОРТОПЕДИЧЕСКИХ МАТРАСОВ ИЗ КАТАЛОГА DEPRO 2026 ---
const MATTRESS_PRODUCTS: Product[] = [
  {
    id: "m-comfort-start",
    name: "Матрас Comfort START",
    slug: "comfort-start",
    category: "mattresses",
    segment: "comfort",
    description:
      "Двусторонний ортопедический матрас с эффектом «Зима — Лето»: мягкая сторона с пеной Orto Foam согревает, а упругая сторона с кокосовой койрой обеспечивает стабильную поддержку. Отличный выбор для ежедневного сна и детской комнаты.",
    price: 54000,
    sizes: makeMattressSizes(54000, 71000, 80000, 89000, 97000, 105000),
    specs: [
      { key: "Жёсткость", value: "Мягкая / Выше средней" },
      { key: "Высота", value: "22 см" },
      { key: "Пружинный блок", value: "Pocket Spring (512 на 1 место)" },
      { key: "Макс. нагрузка", value: "До 100 кг на спальное место" },
      { key: "Тип", value: "Двусторонний с разной жёсткостью" },
      { key: "Чехол и бурлет", value: "ХБ Вискоза 240 г/м², мебельный жаккард" },
      { key: "Состав слоёв", value: "Orto Foam 2 см, термовойлок, кокос 1 см" },
      { key: "Гарантия", value: "3 года" },
    ],
    images: mattressImages("comfort-start"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("Comfort START"),
    createdAt: "2026-01-10T10:00:00Z",
  },
  {
    id: "m-comfort-balance",
    name: "Матрас Comfort BALANCE",
    slug: "comfort-balance",
    category: "mattresses",
    segment: "comfort",
    description:
      "Эталонная модель со сбалансированной средней жёсткостью с обеих сторон. Симметричное сочетание кокосовой койры и пены Orto Foam дарит одинаковый комфорт после каждого переворачивания.",
    price: 63000,
    oldPrice: 71000, // DEMO PRICE (старая цена для акции)
    sizes: makeMattressSizes(63000, 81000, 93000, 104000, 115000, 124000, 1.12),
    specs: [
      { key: "Жёсткость", value: "Средняя / Средняя" },
      { key: "Высота", value: "22 см" },
      { key: "Пружинный блок", value: "Pocket Spring (512 на 1 место)" },
      { key: "Макс. нагрузка", value: "До 100 кг на спальное место" },
      { key: "Тип", value: "Двусторонний с одинаковой жёсткостью" },
      { key: "Чехол и бурлет", value: "ХБ Вискоза 240 г/м², мебельный жаккард" },
      { key: "Состав слоёв", value: "Orto Foam 2 см и кокос 1 см с двух сторон" },
      { key: "Гарантия", value: "3 года" },
    ],
    images: mattressImages("comfort-balance"),
    inStock: true,
    isBestseller: true,
    kaspiLink: buildKaspiUrl("Comfort BALANCE"),
    createdAt: "2026-01-11T10:00:00Z",
  },
  {
    id: "m-comfort-optimal",
    name: "Матрас Comfort OPTIMAL",
    slug: "comfort-optimal",
    category: "mattresses",
    segment: "comfort",
    description:
      "Двусторонняя модель с усиленным еврокаркасом ПВВ 60 плотности: средняя сторона бережно расслабляет мышцы, а жёсткая с 2 см кокоса надёжно выравнивает позвоночник.",
    price: 72000,
    sizes: makeMattressSizes(72000, 96000, 105000, 116000, 127000, 135000),
    specs: [
      { key: "Жёсткость", value: "Средняя / Жёсткая" },
      { key: "Высота", value: "24 см" },
      { key: "Пружинный блок", value: "Pocket Spring (512 на 1 место)" },
      { key: "Макс. нагрузка", value: "До 120 кг на спальное место" },
      { key: "Тип", value: "Двусторонний с разной жёсткостью" },
      { key: "Периметр", value: "Усиленный еврокаркас ПВВ 60 пл." },
      { key: "Состав слоёв", value: "Orto Foam 2 см, кокос 1 см / 2 см" },
      { key: "Гарантия", value: "3 года" },
    ],
    images: mattressImages("comfort-optimal"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("Comfort OPTIMAL"),
    createdAt: "2026-01-12T10:00:00Z",
  },
  {
    id: "m-comfort-hard",
    name: "Матрас Comfort HARD",
    slug: "comfort-hard",
    category: "mattresses",
    segment: "comfort",
    description:
      "Бескомпромиссно жёсткий матрас с плитами натуральной кокосовой койры по 3 см с каждой стороны. Снимает гипертонус мышц спины и исключает провисание поясницы.",
    price: 82000,
    sizes: makeMattressSizes(82000, 109000, 120000, 134000, 146000, 157000),
    specs: [
      { key: "Жёсткость", value: "Жёсткая / Жёсткая" },
      { key: "Высота", value: "25 см" },
      { key: "Пружинный блок", value: "Pocket Spring (512 на 1 место)" },
      { key: "Макс. нагрузка", value: "До 120 кг на спальное место" },
      { key: "Периметр", value: "Усиленный еврокаркас ПВВ 60 пл." },
      { key: "Состав слоёв", value: "Кокосовая койра 3 см с двух сторон" },
      { key: "Гарантия", value: "3 года" },
    ],
    images: mattressImages("comfort-hard"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("Comfort HARD"),
    createdAt: "2026-01-13T10:00:00Z",
  },
  {
    id: "m-comfort-orto-flex",
    name: "Матрас Comfort ORTO FLEX",
    slug: "comfort-orto-flex",
    category: "mattresses",
    segment: "comfort",
    description:
      "Компактный беспружинный матрас высотой 18 см на монолитной плите Orto Foam 16 см. Идеально подходит для детских, подростковых и двухъярусных кроватей с невысокими бортиками.",
    price: 58000,
    sizes: makeMattressSizes(58000, 74000, 84000, 95000, 104000, 114000),
    specs: [
      { key: "Жёсткость", value: "Средняя / Жёсткая" },
      { key: "Высота", value: "18 см" },
      { key: "Основа", value: "Беспружинный монолит Orto Foam 16 см" },
      { key: "Макс. нагрузка", value: "До 100 кг на спальное место" },
      { key: "Чехол и бурлет", value: "ХБ Вискоза 240 г/м², мебельный жаккард" },
      { key: "Состав слоёв", value: "Orto Foam 16 см + кокосовая койра 1 см" },
      { key: "Гарантия", value: "3 года" },
    ],
    images: mattressImages("comfort-orto-flex"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("Comfort ORTO FLEX"),
    createdAt: "2026-01-14T10:00:00Z",
  },
  {
    id: "m-elite-clima-dual",
    name: "Матрас ELITE CLIMA DUAL",
    slug: "elite-clima-dual",
    category: "mattresses",
    segment: "elite",
    description:
      "Премиальный климат-контроль круглый год: сторона с перфорированным натуральным латексом согревает зимой, а дышащий кокос отводит лишнее тепло летом. Бурлет выполнен из бархатистого велюра.",
    price: 89550,
    oldPrice: 99500, // DEMO PRICE (старая цена для акции)
    sizes: makeMattressSizes(89550, 117900, 132750, 148500, 161400, 171750, 1.11),
    specs: [
      { key: "Жёсткость", value: "Мягкая / Выше средней" },
      { key: "Высота", value: "24 см" },
      { key: "Пружинный блок", value: "Pocket Spring (512 на 1 место)" },
      { key: "Макс. нагрузка", value: "До 120 кг на спальное место" },
      { key: "Чехол и бурлет", value: "Вискоза 440 г/м², премиальный велюр" },
      { key: "Наполнители", value: "Натуральный латекс 2 см, кокосовая койра 1 см" },
      { key: "Гарантия", value: "5 лет" },
    ],
    images: mattressImages("elite-clima-dual"),
    inStock: true,
    isBestseller: true,
    kaspiLink: buildKaspiUrl("ELITE CLIMA DUAL"),
    createdAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "m-elite-strong",
    name: "Матрас ELITE STRONG",
    slug: "elite-strong",
    category: "mattresses",
    segment: "elite",
    description:
      "Усиленный мультипакет Multi Pocket (1024 пружины на спальное место) в дуэте с натуральным латексом и двойным кокосом. Выдерживает повышенные нагрузки до 140 кг без потери анатомичности.",
    price: 99300,
    sizes: makeMattressSizes(99300, 129000, 145500, 163500, 177000, 192000),
    specs: [
      { key: "Жёсткость", value: "Средняя / Жёсткая" },
      { key: "Высота", value: "24 см" },
      { key: "Пружинный блок", value: "Multi Pocket (1024 на 1 место)" },
      { key: "Макс. нагрузка", value: "До 140 кг на спальное место" },
      { key: "Чехол и бурлет", value: "Вискоза 440 г/м², мебельный трикотаж" },
      { key: "Наполнители", value: "Латекс 2 см + кокос 1 см / двойной кокос 2 см" },
      { key: "Гарантия", value: "5 лет" },
    ],
    images: mattressImages("elite-strong"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("ELITE STRONG"),
    createdAt: "2026-01-16T10:00:00Z",
  },
  {
    id: "m-elite-memory-grand",
    name: "Матрас ELITE MEMORY GRAND",
    slug: "elite-memory-grand",
    category: "mattresses",
    segment: "elite",
    description:
      "Впечатляющая высота 28 см и слой пены Memory Foam 4 см с эффектом памяти для невесомого сна без давления на суставы. Обратная сторона с двойным кокосом обеспечивает твёрдую опору.",
    price: 107100,
    sizes: makeMattressSizes(107100, 141300, 164100, 177000, 198900, 220500),
    specs: [
      { key: "Жёсткость", value: "Мягкая / Жёсткая" },
      { key: "Высота", value: "28 см" },
      { key: "Пружинный блок", value: "Pocket Spring (512 на 1 место)" },
      { key: "Макс. нагрузка", value: "До 140 кг на спальное место" },
      { key: "Чехол и бурлет", value: "Вискоза 440 г/м², натуральный лён" },
      { key: "Наполнители", value: "Memory Foam 4 см, кокос 2 см с двух сторон" },
      { key: "Гарантия", value: "5 лет" },
    ],
    images: mattressImages("elite-memory-grand"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("ELITE MEMORY GRAND"),
    createdAt: "2026-01-17T10:00:00Z",
  },
  {
    id: "m-elite-dream",
    name: "Матрас ELITE DREAM",
    slug: "elite-dream",
    category: "mattresses",
    segment: "elite",
    description:
      "Флагман линейки Elite: 1024 микропружины Multi Pocket, 3 см перфорированного латекса и 4 см пены Terra Foam 32 плотности. Выдерживает нагрузку до 160 кг на спальное место.",
    price: 111900,
    sizes: makeMattressSizes(111900, 145500, 170400, 187350, 207000, 229500),
    specs: [
      { key: "Жёсткость", value: "Средняя / Жёсткая" },
      { key: "Высота", value: "28 см" },
      { key: "Пружинный блок", value: "Multi Pocket (1024 на 1 место)" },
      { key: "Макс. нагрузка", value: "До 160 кг на спальное место" },
      { key: "Чехол и бурлет", value: "Вискоза 240 г/м², натуральный лён" },
      { key: "Наполнители", value: "Латекс 3 см, Terra Foam 4 см, кокос 2 см" },
      { key: "Гарантия", value: "5 лет" },
    ],
    images: mattressImages("elite-dream"),
    inStock: true,
    isBestseller: true,
    kaspiLink: buildKaspiUrl("ELITE DREAM"),
    createdAt: "2026-01-18T10:00:00Z",
  },
  {
    id: "m-elite-relax",
    name: "Матрас ELITE RELAX",
    slug: "elite-relax",
    category: "mattresses",
    segment: "elite",
    description:
      "Высокий беспружинный матрас 28 см на монолите Orto Foam 20 см. Сочетает тишину беспружинной конструкции с благородной упругостью натурального латекса и кокосовой койры.",
    price: 94920,
    sizes: makeMattressSizes(94920, 125160, 145320, 157920, 175560, 194600),
    specs: [
      { key: "Жёсткость", value: "Выше средней / Жёсткая" },
      { key: "Высота", value: "28 см" },
      { key: "Основа", value: "Беспружинный монолит Orto Foam 20 см" },
      { key: "Макс. нагрузка", value: "До 100 кг на спальное место" },
      { key: "Чехол и бурлет", value: "Вискоза 440 г/м², натуральный лён" },
      { key: "Наполнители", value: "Латекс 2 см, кокос 2 см с двух сторон" },
      { key: "Гарантия", value: "5 лет" },
    ],
    images: mattressImages("elite-relax"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("ELITE RELAX"),
    createdAt: "2026-01-19T10:00:00Z",
  },
  {
    id: "m-luxe-monolit",
    name: "Матрас LUXE MONOLIT",
    slug: "luxe-monolit",
    category: "mattresses",
    segment: "luxe",
    description:
      "Односторонний премиальный EuroTop высотой 30 см с мощной 5-сантиметровой плитой кокосовой койры. Создан для ценителей по-настоящему твёрдой ортопедической поверхности и отельного комфорта без переворачивания.",
    price: 134250,
    sizes: makeMattressSizes(134250, 171750, 189750, 209250, 227250, 244500),
    specs: [
      { key: "Жёсткость", value: "Жёсткая (односторонний EuroTop)" },
      { key: "Высота", value: "30 см" },
      { key: "Пружинный блок", value: "Усиленный Pocket Spring (512, высота 18 см)" },
      { key: "Макс. нагрузка", value: "До 160 кг на спальное место" },
      { key: "Чехол и бурлет", value: "Трикотаж Royal Touch 400 г/м², EuroTop" },
      { key: "Наполнители", value: "Монолит кокоса 5 см, Orto Foam 2 см" },
      { key: "Гарантия", value: "10 лет" },
    ],
    images: mattressImages("luxe-monolit"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("LUXE MONOLIT"),
    createdAt: "2026-01-20T10:00:00Z",
  },
  {
    id: "m-luxe-favorite",
    name: "Матрас LUXE FAVORITE",
    slug: "luxe-favorite",
    category: "mattresses",
    segment: "luxe",
    description:
      "Уровень пятизвёздочного отеля: пышная стёжка Royal Touch 4 см, натуральный латекс и 3 см кокосовой койры на усиленном пружинном блоке 18 см. Эталонная средняя жёсткость без необходимости переворачивания.",
    price: 143250,
    sizes: makeMattressSizes(143250, 184500, 204000, 225750, 246000, 264000),
    specs: [
      { key: "Жёсткость", value: "Средняя (односторонний EuroTop)" },
      { key: "Высота", value: "30 см" },
      { key: "Пружинный блок", value: "Усиленный Pocket Spring (512, высота 18 см)" },
      { key: "Макс. нагрузка", value: "До 150 кг на спальное место" },
      { key: "Чехол и бурлет", value: "Трикотаж Royal Touch 400 г/м², EuroTop" },
      { key: "Наполнители", value: "Латекс 2 см, кокос 3 см, Orto Foam 2 см" },
      { key: "Гарантия", value: "10 лет" },
    ],
    images: mattressImages("luxe-favorite"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("LUXE FAVORITE"),
    createdAt: "2026-01-21T10:00:00Z",
  },
  {
    id: "m-luxe-diamond",
    name: "Матрас LUXE DIAMOND",
    slug: "luxe-diamond",
    category: "mattresses",
    segment: "luxe",
    description:
      "Роскошный мягкий EuroTop с тандемом Memory Foam 4 см и натурального латекса 2 см. Мгновенно снимает мышечные зажимы, дарит ощущение погружения в облако и держит линию позвоночника ровной.",
    price: 147750,
    sizes: makeMattressSizes(147750, 192000, 214500, 240000, 259500, 279750),
    specs: [
      { key: "Жёсткость", value: "Мягкая (односторонний EuroTop)" },
      { key: "Высота", value: "30 см" },
      { key: "Пружинный блок", value: "Усиленный Pocket Spring (512, высота 18 см)" },
      { key: "Макс. нагрузка", value: "До 150 кг на спальное место" },
      { key: "Чехол и бурлет", value: "Трикотаж Royal Touch 400 г/м², EuroTop" },
      { key: "Наполнители", value: "Memory Foam 4 см, латекс 2 см, кокос 1 см" },
      { key: "Гарантия", value: "10 лет" },
    ],
    images: mattressImages("luxe-diamond"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("LUXE DIAMOND"),
    createdAt: "2026-01-22T10:00:00Z",
  },
  {
    id: "m-luxe-prime",
    name: "Матрас LUXE PRIME",
    slug: "luxe-prime",
    category: "mattresses",
    segment: "luxe",
    description:
      "Максимальная глубина комфорта: 8 см анатомических пен (Memory Foam 4 см + Terra Foam 4 см), 1024 независимых пружин Multi Pocket и королевская стёжка Royal Touch 400 г/м².",
    price: 168600,
    sizes: makeMattressSizes(168600, 222480, 258600, 275700, 309600, 342000),
    specs: [
      { key: "Жёсткость", value: "Мягкая (односторонний EuroTop)" },
      { key: "Высота", value: "30 см" },
      { key: "Пружинный блок", value: "Multi Pocket (1024 на 1 место)" },
      { key: "Макс. нагрузка", value: "До 150 кг на спальное место" },
      { key: "Чехол и бурлет", value: "Трикотаж Royal Touch 400 г/м², EuroTop" },
      { key: "Наполнители", value: "Memory Foam 4 см, Terra Foam 4 см, кокос 2+1 см" },
      { key: "Гарантия", value: "10 лет" },
    ],
    images: mattressImages("luxe-prime"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("LUXE PRIME"),
    createdAt: "2026-01-23T10:00:00Z",
  },
  {
    id: "m-luxe-grand",
    name: "Матрас LUXE GRAND",
    slug: "luxe-grand",
    category: "mattresses",
    segment: "luxe",
    description:
      "Ювелирная точечная поддержка на экстра-плотном блоке Micro Pocket 2000 пружин в связке с 7 см элитных слоёв натурального латекса и пены Terra Foam. Полное гашение колебаний для сна вдвоём.",
    price: 120300,
    oldPrice: 135000, // DEMO PRICE (старая цена для акции)
    sizes: makeMattressSizes(120300, 153900, 178800, 194100, 217800, 241500, 1.12),
    specs: [
      { key: "Жёсткость", value: "Средняя (односторонний EuroTop)" },
      { key: "Высота", value: "30 см" },
      { key: "Пружинный блок", value: "Micro Pocket (2000 пружин)" },
      { key: "Макс. нагрузка", value: "До 150 кг на спальное место" },
      { key: "Чехол и бурлет", value: "Трикотаж Royal Touch 400 г/м², EuroTop" },
      { key: "Наполнители", value: "Латекс 3 см, Terra Foam 4 см, кокос 1 см" },
      { key: "Гарантия", value: "10 лет" },
    ],
    images: mattressImages("luxe-grand"),
    inStock: true,
    isBestseller: true,
    kaspiLink: buildKaspiUrl("LUXE GRAND"),
    createdAt: "2026-01-24T10:00:00Z",
  },
  {
    id: "m-luxe-harmony",
    name: "Матрас LUXE HARMONY",
    slug: "luxe-harmony",
    category: "mattresses",
    segment: "luxe",
    description:
      "Уникальный двухзонный беспружинный матрас для пар: одна половина выполнена со средней жёсткостью на латексе и кокосе, вторая — с мягкой обволакивающей пеной Memory Foam.",
    price: 134100,
    sizes: makeMattressSizes(134100, 177300, 206100, 225300, 252900, 280500),
    specs: [
      { key: "Жёсткость", value: "2 зоны: Средняя и Мягкая" },
      { key: "Высота", value: "30 см" },
      { key: "Основа", value: "Беспружинный монолит Terra Foam 20 см" },
      { key: "Макс. нагрузка", value: "До 150 кг на спальное место" },
      { key: "Чехол", value: "Трикотаж Royal Touch 400 г/м², формат EuroTop" },
      { key: "Зона 1 / Зона 2", value: "Memory Foam 4 см / Латекс 2 см + Кокос 2 см" },
      { key: "Гарантия", value: "10 лет" },
    ],
    images: mattressImages("luxe-harmony"),
    inStock: true,
    isBestseller: false,
    kaspiLink: buildKaspiUrl("LUXE HARMONY"),
    createdAt: "2026-01-25T10:00:00Z",
  },
];

// --- 27 КРОВАТЕЙ ИЗ КАТАЛОГА DEPRO 2026 ---
interface BedSeedSpec {
  slug: string;
  name: string;
  description: string;
  prices: [number, number, number];
  isBestseller?: boolean;
  oldPriceRatio?: number;
  bedStyle?: BedStyle;
  bedSizeTypes?: BedSizeType[];
}

const BED_DEFS: BedSeedSpec[] = [
  {
    slug: "kvadro",
    name: "Кровать КВАДРО",
    description:
      "Высокое изголовье разделено на чёткие квадратные секции, создающие выразительный рельеф. Плотные царги гармонично дополняют лаконичный и солидный силуэт.",
    prices: [280000, 294000, 308000],
    isBestseller: true,
    oldPriceRatio: 1.1,
    bedStyle: "classic",
    bedSizeTypes: ["single", "semi", "double"],
  },
  {
    slug: "lineya",
    name: "Кровать ЛИНЕЯ",
    description:
      "Высокое изголовье и царги разделены на аккуратные вертикальные секции, создавая чёткий ритмичный рисунок. Строгие линии подчёркивают современный элегантный силуэт.",
    prices: [280000, 294000, 308000],
    bedStyle: "classic",
    bedSizeTypes: ["single", "semi", "double"],
  },
  {
    slug: "ardi",
    name: "Кровать АРДИ",
    description:
      "Прямоугольное изголовье со скруглёнными углами дополнено объёмной центральной вставкой контрастного оттенка. Выразительное обрамление для современной спальни.",
    prices: [280000, 294000, 308000],
    bedStyle: "classic",
    bedSizeTypes: ["single", "semi", "double"],
  },
  {
    slug: "skandi",
    name: "Кровать СКАНДИ",
    description:
      "Прямое лаконичное изголовье со скруглёнными углами и контрастным кантом создаёт лёгкий, сбалансированный образ в эстетике скандинавского минимализма.",
    prices: [280000, 294000, 308000],
    isBestseller: true,
    bedStyle: "classic",
    bedSizeTypes: ["single", "semi", "double"],
  },
  {
    slug: "mia",
    name: "Кровать МИА",
    description:
      "Высокое изголовье с чёткими боковыми крыльями и сдержанными линиями образует основательный, уверенный силуэт современного минимализма.",
    prices: [280000, 294000, 308000],
    bedStyle: "classic",
    bedSizeTypes: ["semi", "double"],
  },
  {
    slug: "mira",
    name: "Кровать МИРА",
    description:
      "Разделённое на две секции изголовье с деликатным наклоном назад для комфортного чтения и аккуратными боковыми крыльями.",
    prices: [280000, 294000, 308000],
    bedStyle: "classic",
    bedSizeTypes: ["semi", "double"],
  },
  {
    slug: "tessa",
    name: "Кровать ТЕССА",
    description:
      "Изящное изголовье трапециевидной формы плавно расширяется книзу, создавая устойчивый и сдержанный силуэт в паре с плотными царгами.",
    prices: [280000, 294000, 308000],
    bedStyle: "classic",
    bedSizeTypes: ["single", "semi", "double"],
  },
  {
    slug: "aura",
    name: "Кровать АУРА",
    description:
      "Эффектное изголовье и царги с расходящимися под углом секциями создают динамичный радиальный узор и запоминающийся архитектурный акцент.",
    prices: [280000, 294000, 308000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "orion",
    name: "Кровать ОРИОН",
    description:
      "Арочное изголовье с правильным полукруглым силуэтом в духе современной неоклассики. Лаконичные прямые царги подчёркивают чистоту пропорций.",
    prices: [280000, 294000, 308000],
    isBestseller: true,
    oldPriceRatio: 1.1,
    bedStyle: "classic",
    bedSizeTypes: ["single", "semi", "double"],
  },
  {
    slug: "leron",
    name: "Кровать ЛЕРОН",
    description:
      "Изголовье с мягким скруглённым верхом и массивные объёмные царги задают расслабленную атмосферу и подчёркивают монолитность конструкции.",
    prices: [322000, 336000, 350000],
    bedStyle: "puffy",
    bedSizeTypes: ["semi", "double"],
  },
  {
    slug: "dyuna",
    name: "Кровать ДЮНА",
    description:
      "Фигурное изголовье с изящным волнообразным изгибом верха и мягкими боковыми крыльями в сочетании с низкими объёмными царгами.",
    prices: [322000, 336000, 350000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "montsa",
    name: "Кровать МОНЦА",
    description:
      "Изогнутое высокое изголовье с мягкими боковыми крыльями создаёт уютное уединённое пространство, уравновешенное строгой геометрией царг.",
    prices: [322000, 336000, 350000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "duet",
    name: "Кровать ДУЭТ",
    description:
      "Двойное раздельное изголовье с чётким тёмным контуром и мягкими светлыми вставками задаёт выразительный ритм и графичный характер.",
    prices: [322000, 336000, 350000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "matera",
    name: "Кровать МАТЕРА",
    description:
      "Сдержанное высокое изголовье из двух раздельных секций и прямоугольные объёмные царги для ценителей спокойной современной классики.",
    prices: [322000, 336000, 350000],
    bedStyle: "classic",
    bedSizeTypes: ["semi", "double"],
  },
  {
    slug: "laguna",
    name: "Кровать ЛАГУНА",
    description:
      "Монолитное изголовье мягкой скруглённой формы и плавные обволакивающие линии царг создают ощущение абсолютного отельного уюта.",
    prices: [322000, 336000, 350000],
    bedStyle: "puffy",
    bedSizeTypes: ["semi", "double"],
  },
  {
    slug: "bella",
    name: "Кровать БЕЛЛА",
    description:
      "Глубокое изголовье и массивные царги с вертикальной утяжкой образуют единый скульптурный рельефный контур со смягчёнными углами.",
    prices: [322000, 336000, 350000],
    bedStyle: "puffy",
    bedSizeTypes: ["double"],
  },
  {
    slug: "luno",
    name: "Кровать ЛУНО",
    description:
      "Асимметричное изголовье с высокой мягкой секцией с одной стороны и скруглённый объём царг превращают кровать в современный арт-объект.",
    prices: [322000, 336000, 350000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "lumi",
    name: "Кровать ЛУМИ",
    description:
      "Изогнутое в стиле контемпорари изголовье с объёмным кантом и ультрамягкими закруглёнными царгами для спокойной современной спальни.",
    prices: [322000, 336000, 350000],
    bedStyle: "puffy",
    bedSizeTypes: ["semi", "double"],
  },
  {
    slug: "nuvolla",
    name: "Кровать НУВОЛЛА",
    description:
      "Высокое изголовье и массивные царги, разделённые на ритмичные объёмные секции, создают лёгкий, «парящий» и воздушный силуэт.",
    prices: [322000, 336000, 350000],
    isBestseller: true,
    bedStyle: "puffy",
    bedSizeTypes: ["double"],
  },
  {
    slug: "soffichi",
    name: "Кровать СОФФИЧИ",
    description:
      "Гармоничное деление мягких секций на изголовье и царгах придаёт модели выразительный рельеф, мягкость и ощущение уюта.",
    prices: [322000, 336000, 350000],
    bedStyle: "puffy",
    bedSizeTypes: ["double"],
  },
  {
    slug: "verona",
    name: "Кровать ВЕРОНА",
    description:
      "Фигурное изголовье с изысканным плавным изгибом и контрастным кантом подчёркивает благородный неоклассический характер спальни.",
    prices: [322000, 336000, 350000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "siena",
    name: "Кровать СИЕНА",
    description:
      "Высокое арочное изголовье с вертикальной внутренней вставкой и контрастным обрамлением на строгих геометричных царгах.",
    prices: [322000, 336000, 350000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "rimini",
    name: "Кровать РИМИНИ",
    description:
      "Фигурное изголовье с плавными волнами и контрастным кантом задаёт изящный ритм и сдержанную элегантность.",
    prices: [322000, 336000, 350000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "lukano",
    name: "Кровать ЛУКАНО",
    description:
      "Высокое изголовье и изножье с расходящимися лучами образуют эффектный геометрический узор в стиле арт-деко.",
    prices: [322000, 336000, 350000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "mantuya",
    name: "Кровать МАНТУЯ",
    description:
      "Широкое двойное изголовье с объёмным контуром создаёт чувство защищённости и масштаба в просторной спальне.",
    prices: [322000, 336000, 350000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "tesla",
    name: "Кровать ТЕСЛА",
    description:
      "Глубокое полукруглое изголовье с мягкими крыльями уютно охватывает спальное место, оставляя аккуратные зоны для прикроватных тумб.",
    prices: [322000, 336000, 350000],
    bedStyle: "designer",
    bedSizeTypes: ["double"],
  },
  {
    slug: "radzhio",
    name: "Кровать РАДЖИО",
    description:
      "Выразительное двойное изголовье с мягкими скруглёнными подушками и объёмными формами царг в современном ритме.",
    prices: [322000, 336000, 350000],
    bedStyle: "puffy",
    bedSizeTypes: ["double"],
  },
];

const BED_PRODUCTS: Product[] = BED_DEFS.map((b, i) => {
  const [p160, p180, p200] = b.prices;
  const oldPrice = b.oldPriceRatio
    ? Math.round((p160 * b.oldPriceRatio) / 100) * 100 // DEMO PRICE
    : undefined;
  return {
    id: `b-${b.slug}`,
    name: b.name,
    slug: b.slug,
    category: "beds",
    bedStyle: b.bedStyle,
    bedSizeTypes: b.bedSizeTypes,
    description: b.description,
    price: p160,
    oldPrice,
    sizes: makeBedSizes(p160, p180, p200, b.oldPriceRatio),
    specs: [
      { key: "Спальное место", value: "160×200 / 180×200 / 200×200 см" },
      ...BED_COMMON_SPECS,
    ],
    images: bedImages(b.slug),
    inStock: true,
    isBestseller: Boolean(b.isBestseller),
    kaspiLink: buildKaspiUrl(b.name),
    createdAt: `2026-02-${String(i + 1).padStart(2, "0")}T10:00:00Z`,
  };
});

// --- ДЕМО-ТОВАРЫ ДЛЯ КАТЕГОРИЙ БЕЗ СОБСТВЕННЫХ ФОТО (isDemo: true, // DEMO PRICE) ---
const DEMO_PRODUCTS: Product[] = [
  // Диваны
  {
    id: "d-sofa-oslo",
    name: "Диван прямой ОСЛО",
    slug: "divan-oslo",
    category: "sofas",
    sofaType: "straight",
    description:
      "Спокойный прямой диван в износостойком микровелюре с глубокой посадкой и ортопедическим блоком на каждый день.",
    price: 389000, // DEMO PRICE
    oldPrice: 430000, // DEMO PRICE
    specs: [
      { key: "Габариты", value: "235 × 102 × 84 см" },
      { key: "Механизм", value: "Тик-так (пантограф)" },
      { key: "Обивка", value: "Премиальный микровелюр, >60 000 циклов" },
      { key: "Каркас", value: "Массив сосны и берёзовая фанера" },
    ],
    images: [
      "https://picsum.photos/seed/depro-sofa-1/800/800",
      "https://picsum.photos/seed/depro-sofa-1b/800/800",
    ],
    inStock: true,
    isBestseller: true,
    isDemo: true,
    createdAt: "2026-03-01T10:00:00Z",
  },
  {
    id: "d-sofa-bergamo",
    name: "Модульный диван БЕРГАМО",
    slug: "divan-bergamo",
    category: "sofas",
    sofaType: "modular",
    description:
      "Низкая архитектурная посадка и скруглённые модули, которые легко адаптируются под планировку просторной гостиной.",
    price: 540000, // DEMO PRICE
    specs: [
      { key: "Габариты", value: "310 × 165 × 76 см" },
      { key: "Наполнитель", value: "Высокоэластичный HR-ППУ + пух-перо" },
      { key: "Обивка", value: "Фактурное букле молочного оттенка" },
    ],
    images: ["https://picsum.photos/seed/depro-sofa-2/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-02T10:00:00Z",
  },
  {
    id: "d-sofa-komo",
    name: "Диван КОМО на высоких опорах",
    slug: "divan-komo",
    category: "sofas",
    sofaType: "straight",
    description:
      "Лёгкий силуэт на металлических опорах 14 см — под диваном свободно проходит робот-пылесос, а рогожка устойчива к зацепкам.",
    price: 345000, // DEMO PRICE
    specs: [
      { key: "Габариты", value: "215 × 96 × 82 см" },
      { key: "Опоры", value: "Чёрный матовый металл, 14 см" },
      { key: "Обивка", value: "Плотная рогожка с пропиткой Easy Clean" },
    ],
    images: ["https://picsum.photos/seed/depro-sofa-3/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-03T10:00:00Z",
  },
  {
    id: "d-sofa-milan",
    name: "Угловой диван МИЛАН с оттоманкой",
    slug: "divan-milan",
    category: "sofas",
    sofaType: "corner",
    description:
      "Просторный угловой диван с вместительным бельевым ящиком, ортопедическим спальным местом и бархатистым велюром.",
    price: 465000, // DEMO PRICE
    specs: [
      { key: "Габариты", value: "285 × 170 × 85 см" },
      { key: "Механизм", value: "Дельфин, универсальный угол" },
      { key: "Обивка", value: "Велюр антикоготь" },
    ],
    images: ["https://picsum.photos/seed/depro-sofa-4/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-03T12:00:00Z",
  },
  // Кресла
  {
    id: "d-chair-nora",
    name: "Кресло для отдыха НОРА",
    slug: "kreslo-nora",
    category: "armchairs",
    description:
      "Обволакивающее кресло-кокон в мягком букле с поворотным основанием для уголка чтения в спальне или гостиной.",
    price: 149990, // DEMO PRICE
    oldPrice: 169000, // DEMO PRICE
    specs: [
      { key: "Габариты", value: "84 × 82 × 78 см" },
      { key: "Основание", value: "Поворотный механизм 360°" },
      { key: "Обивка", value: "Тёплое букле" },
    ],
    images: ["https://picsum.photos/seed/depro-chair-1/800/800"],
    inStock: true,
    isBestseller: true,
    isDemo: true,
    createdAt: "2026-03-04T10:00:00Z",
  },
  {
    id: "d-chair-sol",
    name: "Кресло СОЛЬ на дубовых ногах",
    slug: "kreslo-sol",
    category: "armchairs",
    description:
      "Сдержанная скандинавская форма с высокой спинкой и эргономичным углом наклона для долгого комфортного отдыха.",
    price: 128000, // DEMO PRICE
    specs: [
      { key: "Габариты", value: "76 × 80 × 88 см" },
      { key: "Каркас и ноги", value: "Массив дуба, масло-воск" },
      { key: "Обивка", value: "Велюр песочного оттенка" },
    ],
    images: ["https://picsum.photos/seed/depro-chair-2/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-05T10:00:00Z",
  },
  {
    id: "d-chair-lounge",
    name: "Лаунж-кресло МОДЕНА с пуфом",
    slug: "kreslo-modena",
    category: "armchairs",
    description:
      "Комплект из широкого низкого кресла и мягкой оттоманки для ног в отельной эстетике тишины и релакса.",
    price: 185000, // DEMO PRICE
    specs: [
      { key: "Габариты кресла", value: "90 × 94 × 76 см" },
      { key: "Пуф в комплекте", value: "65 × 52 × 40 см" },
      { key: "Обивка", value: "Экозамша премиум-класса" },
    ],
    images: ["https://picsum.photos/seed/depro-chair-3/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-06T10:00:00Z",
  },
  // Столы и стулья
  {
    id: "d-table-travertin",
    name: "Обеденный стол ТРАВЕРТИН 180",
    slug: "stol-travertin",
    category: "tables",
    description:
      "Минималистичный стол со столешницей под натуральный камень и архитектурным подстольем для 6–8 персон.",
    price: 265000, // DEMO PRICE
    specs: [
      { key: "Размеры", value: "180 × 95 × 75 см" },
      { key: "Столешница", value: "Керамогранит / шпон ясеня" },
      { key: "Опора", value: "Матовая порошковая сталь" },
    ],
    images: ["https://picsum.photos/seed/depro-table-1/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-07T10:00:00Z",
  },
  {
    id: "d-table-tumba",
    name: "Прикроватная тумба АЛМА в ткани",
    slug: "tumba-alma",
    category: "tables",
    description:
      "Мягкая прикроватная тумба с двумя выдвижными ящиками на доводчиках — идеально сочетается с обивкой кроватей DEPRO.",
    price: 78000, // DEMO PRICE
    specs: [
      { key: "Размеры", value: "50 × 42 × 52 см" },
      { key: "Ящики", value: "2 ящика с доводчиками" },
      { key: "Отделка", value: "Подбор ткани в цвет кровати" },
    ],
    images: ["https://picsum.photos/seed/depro-table-2/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "d-chair-dining",
    name: "Обеденный стул ВЕНЕЦИЯ (комплект 2 шт.)",
    slug: "stul-venetsiya",
    category: "tables",
    description:
      "Мягкая обтекаемая спинка и прочный металлокаркас — комфорт длинных ужинов и выверенный монохромный силуэт.",
    price: 89000, // DEMO PRICE
    specs: [
      { key: "Высота сиденья", value: "47 см" },
      { key: "Каркас", value: "Сталь чёрный мат" },
      { key: "Обивка", value: "Велюр с защитной пропиткой" },
    ],
    images: ["https://picsum.photos/seed/depro-table-3/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-09T10:00:00Z",
  },
  // Домашний текстиль
  {
    id: "d-textile-protector",
    name: "Водонепроницаемый наматрасник AQUA GUARD",
    slug: "namatrasnik-aqua-guard",
    category: "textiles",
    description:
      "Дышащий чехол с мембраной и мягким хлопковым верхом защищает матрас от влаги, пыли и сохраняет гарантию производителя.",
    price: 18900, // DEMO PRICE
    sizes: [
      { label: "90×200 см", price: 14900 },
      { label: "160×200 см", price: 18900 },
      { label: "180×200 см", price: 21500 },
      { label: "200×200 см", price: 23900 },
    ],
    specs: [
      { key: "Материал верха", value: "Хлопковый трикотаж + мембрана" },
      { key: "Крепление", value: "Круговой борт на резинке (до 32 см)" },
    ],
    images: ["https://picsum.photos/seed/depro-textile-1/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-10T10:00:00Z",
  },
  {
    id: "d-textile-pillow",
    name: "Ортопедическая подушка MEMORY CLOUD",
    slug: "podushka-memory-cloud",
    category: "textiles",
    description:
      "Вязкоэластичная пена Memory Foam с перфорацией подстраивается под изгиб шеи и поддерживает правильное дыхание во сне.",
    price: 24500, // DEMO PRICE
    oldPrice: 29000, // DEMO PRICE
    specs: [
      { key: "Размер", value: "60 × 40 × 12 см" },
      { key: "Наполнитель", value: "Перфорированный Memory Foam" },
      { key: "Чехол", value: "Съёмный трикотаж на молнии" },
    ],
    images: ["https://picsum.photos/seed/depro-textile-2/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-11T10:00:00Z",
  },
  {
    id: "d-textile-satin",
    name: "Комплект постельного белья HOTEL SATIN",
    slug: "postelnoe-hotel-satin",
    category: "textiles",
    description:
      "Страйп-сатин премиального плетения из 100% длинноволокнистого хлопка в тёплом оттенке слоновой кости — как в лучших отелях.",
    price: 46000, // DEMO PRICE
    specs: [
      { key: "Ткань", value: "100% хлопок, страйп-сатин 300 ТС" },
      { key: "Размер", value: "Евро (пододеяльник 200×220 см)" },
    ],
    images: ["https://picsum.photos/seed/depro-textile-3/800/800"],
    inStock: true,
    isBestseller: false,
    isDemo: true,
    createdAt: "2026-03-12T10:00:00Z",
  },
];

export const SEED_PRODUCTS: Product[] = [
  ...MATTRESS_PRODUCTS,
  ...BED_PRODUCTS,
  ...DEMO_PRODUCTS,
];

export const SEED_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    image: "/hero/slide-1.jpg",
    title: "Коллекция матрасов и кроватей DEPRO 2026",
    subtitle:
      "Собственное производство полного цикла в Алматы. Стандарты качества СТ-KZ, натуральный латекс, кокос и каркасы из бруса без ДСП.",
    buttonText: "Смотреть каталог",
    link: "/catalog",
    order: 1,
  },
  {
    id: "slide-2",
    image: "/hero/slide-2.jpg",
    title: "Бесплатная доставка и сборка по Алматы",
    subtitle:
      "Привезём кровать и матрас, аккуратно соберём по фабричным стандартам. При оплате наличными — скидка 10% на кровати и 5% на матрасы.",
    buttonText: "Выбрать кровать",
    link: "/catalog/beds",
    order: 2,
  },
  {
    id: "slide-3",
    image: "/hero/slide-3.jpg",
    title: "Нестандартные размеры за 24 часа",
    subtitle:
      "Изготовим матрас точно под вашу кровать за одни сутки. А если ремонт ещё идёт — бесплатно сохраним заказ на нашем складе.",
    buttonText: "Подобрать матрас",
    link: "/catalog/mattresses",
    order: 3,
  },
];

export const SEED_BLOG_POSTS: BlogPost[] = [
  {
    id: "post-1",
    slug: "kak-vybrat-zhestkost-matrasa",
    title: "Как выбрать идеальную жёсткость матраса",
    excerpt:
      "Почему слишком мягкий матрас заставляет позвоночник прогибаться, а чрезмерно жёсткий пережимает сосуды — разбираем подбор по весу и ощущениям.",
    metaTitle: "Как выбрать жёсткость матраса — советы DEPRO HOME",
    metaDescription:
      "Практическое руководство от фабрики DEPRO в Алматы: как подобрать мягкий, средний или жёсткий ортопедический матрас под свой вес и привычки сна.",
    image: "/products/comfort-balance/5.jpg",
    publishedAt: "2026-02-15",
    readTime: "4 мин",
    content: `Правильный ортопедический матрас точечно подстраивается под контуры тела и удерживает позвоночник ровным в течение всей ночи. Ошибка в выборе жёсткости сразу ощущается утром: слишком мягкая поверхность приводит к прогибу в пояснице, а излишне твёрдая пережимает сосуды в области плеч и бёдер.

Ориентируйтесь на три главных критерия:

1. Вес и телосложение. Людям с лёгким весом (до 60–65 кг) комфортнее на мягких и средне-мягких моделях с верхним слоем из натурального латекса или пены Memory Foam — например, Comfort START или LUXE DIAMOND. При весе выше среднего или выше 100 кг лучше рассматривать модели со средней или высокой жёсткостью на усиленном блоке: Comfort HARD, ELITE STRONG или LUXE MONOLIT.

2. Правило усиленной базы. Если вы любите мягкий обволакивающий верх, но имеете крупное телосложение, выбирайте матрас с усиленной базой до 150–160 кг на спальное место (например, линейку LUXE EuroTop). Тогда верхний слой останется нежным, а основа не провалится.

3. Двусторонние и двухзонные решения. Если вы не уверены или в паре разный вес, обратите внимание на двусторонние матрасы с разной жёсткостью сторон (ELITE CLIMA DUAL, Comfort OPTIMAL) или двухзонный беспружинный LUXE HARMONY, где каждая половина имеет собственную жёсткость.`,
  },
  {
    id: "post-2",
    slug: "pruzhinnyj-ili-bespruzhinnyj-matras",
    title: "Пружинный или беспружинный матрас: в чём разница",
    excerpt:
      "Сравниваем блоки независимых пружин Pocket Spring 512 / 1024 / 2000 с монолитными беспружинными системами Orto Foam и Terra Foam.",
    metaTitle: "Пружинный или беспружинный матрас — что выбрать | DEPRO",
    metaDescription:
      "Честное сравнение пружинных блоков Pocket Spring, Multi Pocket, Micro Pocket 2000 и беспружинных матрасов DEPRO.",
    image: "/products/luxe-grand/5.jpg",
    publishedAt: "2026-02-22",
    readTime: "5 мин",
    content: `И пружинные модели с независимыми блоками, и плотные беспружинные матрасы являются полноценными ортопедическими системами. Разница между ними — в характере отклика, тишине и ощущениях во сне.

Независимые пружины (Pocket Spring 512, Multi Pocket 1024, Micro Pocket 2000) дают упругую динамичную поддержку. Каждая пружина помещена в отдельный тканевый чехол и сжимается автономно, поэтому движения одного человека не передаются на вторую половину кровати. Чем больше пружин на спальное место — тем точнее матрас огибает изгибы спины и тем выше допустимая нагрузка.

Беспружинные матрасы (Comfort ORTO FLEX, ELITE RELAX, LUXE HARMONY) собираются на монолитной плите высокоплотной пены Orto Foam или Terra Foam (до 20 см) в сочетании с натуральным латексом и кокосовой койрой. Они абсолютно бесшумны, не создают остаточных колебаний и дают более собранное, обволакивающее или плотное ощущение без «пружинистости».

И пружинные, и беспружинные модели DEPRO собираются на сертифицированном клее на водной основе без запаха и дополняются антибактериальной пропиткой.`,
  },
  {
    id: "post-3",
    slug: "kak-uhazhivat-za-matrasom",
    title: "Как ухаживать за матрасом, чтобы он служил более 10 лет",
    excerpt:
      "Четыре простых правила из паспорта качества DEPRO: правильное основание, график переворачивания, защита от ударных нагрузок и влага.",
    metaTitle: "Правила ухода и эксплуатации матраса | DEPRO HOME",
    metaDescription:
      "Как продлить срок службы ортопедического матраса: шаг ламелей основания, переворачивание раз в 3–6 месяцев и защита чехла.",
    image: "/products/elite-memory-grand/5.jpg",
    publishedAt: "2026-03-01",
    readTime: "3 мин",
    content: `Срок службы качественного матраса напрямую зависит не только от плотности наполнителей, но и от ежедневных условий эксплуатации.

1. Переворачивайте двусторонние модели каждые 3–6 месяцев. Меняйте не только верхнюю и нижнюю стороны, но и положение «голова — ноги». Это позволяет пене, латексу и койре равномерно восстанавливаться и исключает слёживание. Односторонние модели серии LUXE EuroTop переворачивать по сторонам не нужно — достаточно разворачивать их по оси «голова — ноги» раз в полгода.

2. Проверьте шаг ламелей кровати. Используйте прочное ортопедическое основание с частыми ламелями. Слишком редкие или повреждённые рейки приводят к локальному проседанию пружин.

3. Исключите точечные ударные нагрузки. Не позволяйте детям и взрослым прыгать на матрасе — резкий удар разрушает стаканы независимых пружин и деформирует мягкие слои.

4. Используйте защитный наматрасник. Ткани чехлов Royal Touch и Imperial Touch отлично дышат, но влагозащитный наматрасник сбережёт их от случайных пятен и продлит свежесть спального места.`,
  },
  {
    id: "post-4",
    slug: "iz-chego-sdelany-krovati-depro",
    title: "Брус и фанера против ДСП: как выбрать кровать, которая не заскрипит",
    excerpt:
      "Разбираем конструкцию каркасов DEPRO: почему болтовая стяжка и круговая обивка изголовья отличают фабричную мебель от масс-маркета.",
    metaTitle: "Из чего делают прочные кровати DEPRO — без ДСП и скрипа",
    metaDescription:
      "Почему кровати из натурального бруса и берёзовой фанеры на болтовых соединениях служат десятилетиями.",
    image: "/products/kvadro/2.png",
    publishedAt: "2026-03-05",
    readTime: "4 мин",
    content: `Внешне две мягкие кровати могут выглядеть похоже, но через 1–2 года эксплуатации разница в конструктиве становится очевидной.

Каркас без ДСП. Масс-маркет часто использует хрупкую ДСП-плиту, которая боится влажности, крошится и теряет прочность в местах крепления. В кроватях DEPRO применяются исключительно сертифицированный натуральный брус и мебельная берёзовая фанера высшего сорта.

Болтовые соединения вместо саморезов. Обычные шурупы со временем расшатываются от динамических нагрузок, вызывая люфт и неприятный скрип. Мы собираем периметр царг на жёстких силовых болтовых стяжках — конструкция остаётся монолитной.

Круговая обшивка и выбор опор. Тыльная сторона изголовья обшивается той же премиальной тканью, что и лицевая (велюр, букле, рогожка или экозамша с износостойкостью 50 000+ циклов), поэтому кровать можно смело ставить даже в центре комнаты. А высоту ножек (от 5 до 15 см) можно подобрать под интерьер или свободный проезд робота-пылесоса.`,
  },
];

export const SEED_REVIEWS: Review[] = [
  {
    id: "rev-1",
    author: "Айгерим Нурланова",
    city: "Алматы",
    rating: 5,
    text: "Заказывали кровать Квадро 180×200 с подъёмным механизмом и матрас Luxe Grand в шоу-руме в ТД «Саламат-1». Привезли на следующий день, мастера собрали кровать за 40 минут и убрали за собой всю упаковку. Спина перестала болеть уже через неделю.",
    date: "2026-02-28",
  },
  {
    id: "rev-2",
    author: "Тимур Касымов",
    city: "Астана",
    rating: 5,
    text: "Нужен был нестандартный матрас 190×210 см под готовую кровать. Изготовили за сутки, как и обещали, и отправили транспортной компанией в Астану. Качество швов на трикотаже Royal Touch — реально уровень хорошего отеля.",
    date: "2026-02-20",
  },
  {
    id: "rev-3",
    author: "Марина Соколова",
    city: "Алматы",
    rating: 5,
    text: "Очень понравилось, что у кровати Орион ножки можно выбрать высотой 12 см — наш робот-пылесос спокойно заезжает под неё. И сзади изголовье полностью в велюре, без дешёвого чёрного спанбонда.",
    date: "2026-02-14",
  },
  {
    id: "rev-4",
    author: "Данияр Бектуров",
    city: "Шымкент",
    rating: 5,
    text: "Взяли двусторонний матрас Elite Clima Dual через Kaspi. Удобно, что одна сторона с мягким латексом, вторая более упругая на кокосе. Никакого запаха клея при распаковке не было.",
    date: "2026-02-05",
  },
  {
    id: "rev-5",
    author: "Елена Ким",
    city: "Алматы",
    rating: 5,
    text: "Покупали матрас Luxe Harmony для двоих — у нас с мужем разница в весе 35 кг, раньше вечно не могли сойтись в жёсткости. Две разные зоны в одном матрасе решили проблему полностью!",
    date: "2026-01-26",
  },
  {
    id: "rev-6",
    author: "Арман Сериков",
    city: "Караганда",
    rating: 4,
    text: "Заказывали кровать Сканди и два матраса Comfort Balance для новой квартиры. Пока шёл ремонт, фабрика бесплатно хранила всё на складе 3 недели, потом отправили точно к переезду.",
    date: "2026-01-19",
  },
];

export const SEED_GALLERY: GalleryItem[] = [
  {
    id: "gal-1",
    title: "Спальня в ЖК Esentai City — кровать КВАДРО",
    category: "Кровати",
    image: "/products/kvadro/1.png",
    images: ["/products/kvadro/1.png", "/products/kvadro/2.png"],
    description: "Обивка глубокий синий велюр, размер 180×200 см с подъёмным механизмом.",
  },
  {
    id: "gal-2",
    title: "Мастер-спальня в Алматы — кровать ОРИОН",
    category: "Кровати",
    image: "/products/orion/1.png",
    images: ["/products/orion/1.png", "/products/orion/2.png"],
    description: "Неоклассическое арочное изголовье в светлом букле, опоры 12 см под робот-пылесос.",
  },
  {
    id: "gal-3",
    title: "Проект «Тихий отель» — матрас LUXE GRAND",
    category: "Матрасы",
    image: "/products/luxe-grand/6.jpg",
    images: ["/products/luxe-grand/6.jpg", "/products/luxe-grand/2.jpg", "/products/luxe-grand/4.jpg"],
    description: "Односторонний EuroTop высотой 30 см на микропружинах Micro Pocket 2000.",
  },
  {
    id: "gal-4",
    title: "Скандинавская спальня — кровать СКАНДИ",
    category: "Кровати",
    image: "/products/skandi/1.png",
    images: ["/products/skandi/1.png", "/products/skandi/2.png"],
    description: "Контрастный кант и плотная рогожка, 160×200 см.",
  },
  {
    id: "gal-5",
    title: "Интерьер с кроватью НУВОЛЛА",
    category: "Кровати",
    image: "/products/nuvolla/1.png",
    images: ["/products/nuvolla/1.png", "/products/nuvolla/2.png"],
    description: "Воздушные объёмные секции в молочном велюре.",
  },
  {
    id: "gal-6",
    title: "Семейная спальня — матрас LUXE HARMONY",
    category: "Матрасы",
    image: "/products/luxe-harmony/6.jpg",
    images: ["/products/luxe-harmony/6.jpg", "/products/luxe-harmony/2.jpg"],
    description: "Индивидуальная жёсткость для каждого партнёра без стыка посередине.",
  },
  {
    id: "gal-7",
    title: "Арт-деко проект — кровать ЛУКАНО",
    category: "Кровати",
    image: "/products/lukano/1.png",
    images: ["/products/lukano/1.png", "/products/lukano/2.png"],
    description: "Лучевая геометрия изголовья и изножья в оттенке шампань.",
  },
  {
    id: "gal-8",
    title: "Гостевая спальня — матрас ELITE CLIMA DUAL",
    category: "Матрасы",
    image: "/products/elite-clima-dual/6.jpg",
    images: ["/products/elite-clima-dual/6.jpg", "/products/elite-clima-dual/2.jpg"],
    description: "Эффект «Зима — Лето» и велюровый бурлет.",
  },
];

export const SEED_ABOUT: AboutContent = {
  heroTitle: "Отечественное производство мебели и систем сна в Алматы",
  heroSubtitle:
    "DEPRO HOME — фабрика полного цикла, работающая по стандартам СТ-KZ. Мы создаём ортопедические матрасы и интерьерные кровати без компромиссов в материалах.",
  story:
    "Мы не собираем мебель на один сезон. За каждым матрасом и кроватью DEPRO стоят собственные производственные мощности в Алматы и ручной контроль каждого этапа — от навивки пружинной проволоки и сборки независимых блоков до финальной отшивки чехлов и круговой обивки изголовья. Прямое производство позволяет предлагать материалы премиум-класса (натуральный латекс, кокосовую койру, трикотаж Royal Touch и берёзовую фанеру высшего сорта) без наценок посредников.",
  warrantyText:
    "Мы даём честную расширенную гарантию от 3 до 10 лет в зависимости от серии матраса и полную заводскую поддержку на кровати. Все изделия изготавливаются с использованием сертифицированного водного клея без химического запаха.",
  productionText:
    "Изготавливаем матрасы любых нестандартных размеров всего за 24 часа с сохранением заводской гарантии. Бесплатно храним готовый заказ на нашем складе, если ремонт ещё не завершён, доставляем и профессионально собираем мебель по Алматы и отправляем заказы по всему Казахстану.",
  address: "г. Алматы, ул. Шевченко, 204а, ТД «Саламат-1», 2 этаж",
  phone: "+7-708-699-10-05",
  whatsapp: "77086991005",
  instagram: "https://instagram.com/depro.home",
  workHours: "Ежедневно с 10:00 до 19:00",
  sections: [
    {
      id: "sec-production",
      eyebrow: "Производство полного цикла",
      title: "Эволюция вашего сна: контроль каждого миллиметра",
      text: "Мы не собираем мебель на один сезон. За каждым матрасом и кроватью DEPRO стоят собственные производственные мощности в Алматы и ручной контроль каждого этапа — от навивки пружинной проволоки и сборки независимых блоков до финальной отшивки чехлов и круговой обивки изголовья.\n\nПрямое производство позволяет предлагать материалы премиум-класса (натуральный латекс, кокосовую койру, трикотаж Royal Touch и берёзовую фанеру высшего сорта) без наценок посредников.",
      image: "/hero/slide-1.jpg",
    },
    {
      id: "sec-warranty",
      eyebrow: "Сроки, сервис и гарантия",
      title: "Нестандартные размеры за 24 часа и гарантия до 10 лет",
      text: "Изготавливаем матрасы любых нестандартных размеров всего за 24 часа с сохранением полной заводской гарантии. Бесплатно храним готовый заказ на нашем складе, если ремонт ещё не завершён, доставляем и профессионально собираем мебель по Алматы.\n\nМы даём честную расширенную гарантию от 3 до 10 лет в зависимости от серии матраса и используем сертифицированный клей на водной основе без химического запаха.",
      image: "/hero/slide-2.jpg",
    },
  ],
  materials: [
    {
      id: "mat-springs",
      title: "Независимые пружинные блоки",
      subtitle: "512 / 1024 / 2000 пружин",
      description:
        "Pocket Spring 512, Multi Pocket 1024 и экстра-плотный Micro Pocket 2000. Автономно распределяют вес, точно повторяют контуры тела и полностью гасят колебания партнёра.",
      image: "/about/springs.jpg",
      icon: "Layers",
    },
    {
      id: "mat-natural",
      title: "Натуральный латекс и кокосовая койра",
      subtitle: "Природная упругость и вентиляция",
      description:
        "Перфорированный латекс премиум-класса дарит анатомическую мягкость и служит более 10 лет без усадки, а латексированная кокосовая койра задаёт правильную ортопедическую жёсткость.",
      image: "/about/natural.jpg",
      icon: "Leaf",
    },
    {
      id: "mat-foams",
      title: "Анатомические пены и Еврокаркас ПВВ",
      subtitle: "Memory Foam · Terra Foam · Orto Foam · ПВВ 60",
      description:
        "Вязкоэластичная пена с эффектом памяти снимает давление с суставов, плотные монолиты Orto/Terra Foam держат форму годами, а усиленный еврокаркас ПВВ защищает края от проседания.",
      image: "/about/foams.jpg",
      icon: "Sparkles",
    },
    {
      id: "mat-covers",
      title: "Элитные чехлы и бурлеты",
      subtitle: "Royal Touch 400 г · Imperial Touch · Велюр и Лён",
      description:
        "Объёмный дышащий трикотаж с антибактериальной пропиткой против пылевых клещей, нежный мебельный велюр, фактурный лён и жаккард для систем EuroTop.",
      image: "/about/covers.jpg",
      icon: "ShieldCheck",
    },
    {
      id: "mat-frames",
      title: "Каркас кроватей без ДСП",
      subtitle: "Натуральный брус + берёзовая фанера",
      description:
        "В основе кроватей DEPRO нет хрупкой ДСП. Силовая болтовая стяжка по периметру царг полностью исключает скрипы, а тыльная часть изголовья обшивается основной тканью.",
      image: "/about/frames.jpg",
      icon: "Hammer",
    },
    {
      id: "mat-eco",
      title: "Экологичность и клей на водной основе",
      subtitle: "Стандарт СТ-KZ · без запаха",
      description:
        "Безопасный сертифицированный клей на водной основе и ткани износостойкостью 50 000+ циклов делают спальню чистой, тихой и долговечной.",
      image: "/about/eco.jpg",
      icon: "Award",
    },
  ],
};

export const SEED_ORDERS: OrderRequest[] = [
  {
    id: "ord-demo-1",
    productId: "d-sofa-oslo",
    productName: "Диван прямой ОСЛО",
    price: 389000,
    customerName: "Нурлан Алимов",
    phone: "+7 701 555 23 11",
    comment: "Подскажите, есть ли в наличии в светло-сером велюре? Доставка по Алматы.",
    createdAt: "2026-03-04T14:20:00Z",
    status: "new",
    kind: "order",
    city: "Алматы",
  },
];
