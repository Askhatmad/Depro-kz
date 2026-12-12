import {
  AboutContent,
  BedSizeType,
  BedStyle,
  BlogBlock,
  CategoryId,
  CategoryMeta,
  GalleryItem,
  Locale,
  MaterialsBlock,
  MattressSegment,
  Product,
  ProductSpec,
  Showroom,
  SofaType,
} from "./types";

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "mattresses",
    name: "Ортопедические матрасы",
    nameKz: "Ортопедиялық матрастар",
    shortName: "Матрасы",
    shortNameKz: "Матрастар",
    description:
      "Пружинные и беспружинные модели собственного производства DEPRO в Алматы — от базовых до премиального уровня EuroTop.",
    descriptionKz:
      "Алматыдағы DEPRO өндірісінің серіппелі және серіппесіз үлгілері — базалықтан премиум EuroTop деңгейіне дейін.",
    image: "/categories/mattresses.jpg",
  },
  {
    id: "beds",
    name: "Кровати",
    nameKz: "Кереуеттер",
    shortName: "Кровати",
    shortNameKz: "Кереуеттер",
    description:
      "Каркасы из натурального бруса и берёзовой фанеры, полная круговая обшивка и ткани бизнес- и премиум-класса.",
    descriptionKz:
      "Табиғи брус пен қайың фанерінен жасалған қаңқа, толық айналмалы қаптама және бизнес пен премиум санаттағы маталар.",
    image: "/categories/beds.png",
  },
  {
    id: "sofas",
    name: "Диваны",
    nameKz: "Дивандар",
    shortName: "Диваны",
    shortNameKz: "Дивандар",
    description:
      "Модульные, прямые и угловые диваны в спокойной палитре с ортопедической посадкой для гостиной и отельных пространств.",
    descriptionKz:
      "Қонақ бөлме мен қонақүй кеңістіктеріне арналған ортопедиялық отырысы бар модульді, тік және бұрышты дивандар.",
    image: "https://picsum.photos/seed/depro-sofa-1/800/800",
  },
  {
    id: "armchairs",
    name: "Кресла",
    nameKz: "Креслолар",
    shortName: "Кресла",
    shortNameKz: "Креслолар",
    description:
      "Акцентные кресла для чтения и зоны отдыха в букле, велюре и текстурной рогожке.",
    descriptionKz:
      "Букле, велюр және текстуралы рогожкамен қапталған демалыс аймағына арналған акценттік креслолар.",
    image: "https://picsum.photos/seed/depro-chair-1/800/800",
  },
  {
    id: "tables",
    name: "Столы и стулья",
    nameKz: "Үстелдер мен орындықтар",
    shortName: "Столы и стулья",
    shortNameKz: "Үстелдер",
    description:
      "Обеденные группы, журнальные и прикроватные столики из натурального шпона, массива и матового металла.",
    descriptionKz:
      "Табиғи шпон, массив және күңгірт металдан жасалған асхана топтары, журнал және кереует жанындағы үстелшелер.",
    image: "https://picsum.photos/seed/depro-table-1/800/800",
  },
  {
    id: "textiles",
    name: "Домашний текстиль",
    nameKz: "Үй тоқымасы",
    shortName: "Текстиль",
    shortNameKz: "Тоқыма",
    description:
      "Защитные наматрасники, ортопедические подушки, сатиновое постельное бельё и пледы.",
    descriptionKz:
      "Қорғаныш тысқаптар, ортопедиялық жастықтар, сатин төсек-орын жабдықтары және пледтер.",
    image: "https://picsum.photos/seed/depro-textile-1/800/800",
  },
];

/**
 * Актуальный список категорий: стартовые CATEGORIES, затем — то, что пришло из Supabase.
 * store.fetchCategories() обновляет его после каждой загрузки/сохранения.
 */
let categoryRegistry: CategoryMeta[] = CATEGORIES;

export function setCategoryRegistry(list: CategoryMeta[]): void {
  categoryRegistry = list.length > 0 ? list : CATEGORIES;
}

export function getCategoryMeta(
  id: string,
  list: CategoryMeta[] = categoryRegistry
): CategoryMeta | undefined {
  return list.find((c) => c.id === id) ?? CATEGORIES.find((c) => c.id === id);
}

export function getCategoryName(
  id: CategoryId,
  locale: Locale = "ru",
  short = false
): string {
  const cat = getCategoryMeta(id);
  if (!cat) return id;
  if (locale === "kz") {
    return (short ? cat.shortNameKz : cat.nameKz) || (short ? cat.shortName : cat.name);
  }
  return short ? cat.shortName : cat.name;
}

export function getCategoryDescription(
  meta: CategoryMeta,
  locale: Locale = "ru"
): string {
  return locale === "kz" ? meta.descriptionKz || meta.description : meta.description;
}

/** Derive mattress segment with fallback for legacy localStorage products */
export function getMattressSegment(
  product: Product
): MattressSegment | undefined {
  if (product.category !== "mattresses") return undefined;
  if (product.segment) return product.segment;
  const hay = `${product.slug} ${product.name}`.toLowerCase();
  if (hay.includes("luxe")) return "luxe";
  if (hay.includes("elite")) return "elite";
  return "comfort";
}

/** Derive sofa subtype with fallback for legacy localStorage products */
export function getSofaType(product: Product): SofaType | undefined {
  if (product.category !== "sofas") return undefined;
  if (product.sofaType) return product.sofaType;
  const hay = `${product.name} ${product.description}`.toLowerCase();
  if (hay.includes("углов")) return "corner";
  if (hay.includes("модул")) return "modular";
  return "straight";
}

const PUFFY_BED_SLUGS = new Set([
  "leron",
  "laguna",
  "bella",
  "nuvolla",
  "soffichi",
  "lumi",
  "radzhio",
]);

const DESIGNER_BED_SLUGS = new Set([
  "aura",
  "dyuna",
  "montsa",
  "duet",
  "luno",
  "verona",
  "siena",
  "rimini",
  "lukano",
  "mantuya",
  "tesla",
]);

/** Derive bed style with fallback for legacy localStorage products */
export function getBedStyle(product: Product): BedStyle | undefined {
  if (product.category !== "beds") return undefined;
  if (product.bedStyle) return product.bedStyle;
  if (PUFFY_BED_SLUGS.has(product.slug)) return "puffy";
  if (DESIGNER_BED_SLUGS.has(product.slug)) return "designer";
  const hay = `${product.name} ${product.description}`.toLowerCase();
  if (hay.includes("дут") || hay.includes("объёмн") || hay.includes("пухл")) {
    return "puffy";
  }
  if (hay.includes("дизайн") || hay.includes("асимметр") || hay.includes("арт")) {
    return "designer";
  }
  return "classic";
}

/** Derive bed size types (single, semi, double) from product or sizes */
export function getBedSizeTypes(product: Product): BedSizeType[] {
  if (product.category !== "beds") return [];
  if (product.bedSizeTypes && product.bedSizeTypes.length > 0) {
    return product.bedSizeTypes;
  }
  const types = new Set<BedSizeType>();
  const labels = (product.sizes ?? []).map((s) => s.label).join(" ");
  if (/90|100|120/.test(labels)) types.add("single");
  if (/140/.test(labels)) types.add("semi");
  if (/160|180|200/.test(labels)) types.add("double");
  if (types.size === 0) types.add("double");
  return Array.from(types);
}

/** Extract concise specs for compact product cards (4 key specs for mattresses) */
export function getProductCardSpecs(product: Product): ProductSpec[] {
  if (product.category !== "mattresses") {
    return product.specs.slice(0, 3);
  }

  const findSpec = (needles: string[]) =>
    product.specs.find((s) =>
      needles.some((n) => s.key.toLowerCase().includes(n))
    );

  const height = findSpec(["высот"]);
  const load = findSpec(["нагруз"]);
  const firmness = findSpec(["жёстк", "жестк"]);
  const springs = findSpec(["пружин", "основ"]);

  const ordered: ProductSpec[] = [];
  if (height) {
    ordered.push({ key: "Высота", value: height.value });
  }
  if (load) {
    ordered.push({
      key: "Нагрузка",
      value: load.value.replace(/\s*на\s*спальное\s*место/i, " / место"),
    });
  }
  if (firmness) {
    ordered.push({ key: "Жёсткость", value: firmness.value });
  }
  if (springs) {
    const isSpringless = springs.key.toLowerCase().includes("основ");
    ordered.push({
      key: isSpringless ? "Основа" : "Пружины",
      value: springs.value.replace(/\s*на\s*1\s*место/i, ""),
    });
  }

  if (ordered.length > 0) return ordered;
  return product.specs.slice(0, 4);
}

/** Return all photos for a gallery item with backwards-compatible fallback */
export function getGalleryImages(item: GalleryItem): string[] {
  if (item.images && item.images.length > 0) {
    return item.images.filter(Boolean);
  }
  return item.image ? [item.image] : [];
}

/** Convert legacy plain-text article content into editable blocks */
export function blogContentToBlocks(content: string): BlogBlock[] {
  return content
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((text, idx) => ({
      id: `blk-${idx}-${Date.now()}`,
      type: "text" as const,
      text,
    }));
}

/** Serialize text/heading blocks back to plain text for fallback/search */
export function blogBlocksToContent(blocks: BlogBlock[]): string {
  return blocks
    .filter((b): b is Extract<BlogBlock, { text: string }> => b.type !== "image")
    .map((b) => b.text.trim())
    .filter(Boolean)
    .join("\n\n");
}

/** Format integer price in Kazakhstani Tenge: e.g. "149 990 ₸" */
export function formatPrice(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  return `${formatted} ₸`;
}

/** Calculate discount percentage or null */
export function getDiscountPercent(
  price: number,
  oldPrice?: number
): number | null {
  if (!oldPrice || oldPrice <= price) return null;
  const pct = Math.round(((oldPrice - price) / oldPrice) * 100);
  return pct > 0 ? pct : null;
}

const CYRILLIC_MAP: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
  ә: "a",
  ғ: "g",
  қ: "q",
  ң: "n",
  ө: "o",
  ұ: "u",
  ү: "u",
  һ: "h",
  і: "i",
};

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .split("")
    .map((ch) => CYRILLIC_MAP[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatDateRu(isoDate: string, locale: Locale = "ru"): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString(locale === "kz" ? "kk-KZ" : "ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}


/** Compress and convert an uploaded image in the browser to WebP (maxWidth=1600, quality=0.8) */
export function compressImageToWebP(
  file: File,
  maxWidth = 1600,
  quality = 0.8
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Не удалось декодировать изображение. Проверьте формат файла."));
    };

    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Браузер не поддерживает Canvas 2D для сжатия."));
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Не удалось конвертировать изображение в WebP."));
              return;
            }
            if (blob.type !== "image/webp") {
              reject(new Error("Ваш браузер не поддерживает экспорт в формат WebP."));
              return;
            }
            resolve(blob);
          },
          "image/webp",
          quality
        );
      } catch (err) {
        reject(
          err instanceof Error
            ? err
            : new Error("Ошибка обработки изображения.")
        );
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.src = objectUrl;
  });
}

/** Список шоурумов; для старых данных без списка — один шоурум из address/workHours */
export function getShowrooms(about: AboutContent): Showroom[] {
  if (about.showrooms && about.showrooms.length > 0) return about.showrooms;
  if (!about.address) return [];
  return [
    {
      id: "showroom-almaty",
      city: "Алматы",
      title: "Шоурум DEPRO HOME",
      address: about.address,
      workHours: about.workHours,
      phone: "",
      mapUrl: "",
    },
  ];
}

/** «Город, адрес» без повтора города, если он уже есть в адресе («г. Алматы, ул. ...») */
export function formatShowroomAddress(room: Showroom): string {
  const city = room.city.trim();
  if (!city || room.address.toLowerCase().includes(city.toLowerCase())) {
    return room.address;
  }
  return `${city}, ${room.address}`;
}

/** Карточка шоурума в Алматы (ТД «Саламат-1») в 2GIS — пока в админке не задана своя ссылка */
const DEFAULT_SHOWROOM_MAP_URLS: Record<string, string> = {
  "showroom-almaty": "https://go.2gis.com/oCF6n",
};

/** Ссылка «Построить маршрут»: своя ссылка из админки или поиск 2GIS по городу и адресу */
export function getShowroomMapUrl(room: Showroom): string {
  if (room.mapUrl && /^https?:\/\//i.test(room.mapUrl)) return room.mapUrl;
  if (DEFAULT_SHOWROOM_MAP_URLS[room.id]) return DEFAULT_SHOWROOM_MAP_URLS[room.id];
  return `https://2gis.kz/search/${encodeURIComponent(formatShowroomAddress(room))}`;
}

export const DEFAULT_MATERIALS_BLOCK: MaterialsBlock = {
  eyebrow: "Анатомия комфорта DEPRO",
  title: "Материалы и технологии",
  description:
    "Сертифицированные компоненты, используемые в каталогах матрасов и кроватей DEPRO коллекции 2026 года.",
};

/** Есть ли у товара скидка: старая цена у товара или у любого из размеров */
export function hasDiscount(product: Product): boolean {
  if (getDiscountPercent(product.price, product.oldPrice) !== null) return true;
  return (product.sizes ?? []).some((s) => getDiscountPercent(s.price, s.oldPrice) !== null);
}

/** Товары для блока «Акции и распродажа»: сначала с тегом, затем просто со скидкой */
export function getPromoProducts(products: Product[]): Product[] {
  return products
    .filter((p) => p.promoTag || hasDiscount(p))
    .sort((a, b) => Number(Boolean(b.promoTag)) - Number(Boolean(a.promoTag)));
}
