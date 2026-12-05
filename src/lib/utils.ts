import { CategoryId, CategoryMeta } from "./types";

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "mattresses",
    name: "Ортопедические матрасы",
    shortName: "Матрасы",
    description:
      "Пружинные и беспружинные модели собственного производства DEPRO в Алматы — от базовых до премиального уровня EuroTop.",
    image: "/products/luxe-grand/1.jpg",
  },
  {
    id: "beds",
    name: "Кровати",
    shortName: "Кровати",
    description:
      "Каркасы из натурального бруса и берёзовой фанеры, полная круговая обшивка и ткани бизнес- и премиум-класса.",
    image: "/products/kvadro/1.png",
  },
  {
    id: "sofas",
    name: "Диваны",
    shortName: "Диваны",
    description:
      "Модульные и прямые диваны в спокойной палитре с ортопедической посадкой для гостиной и отельных пространств.",
    image: "https://picsum.photos/seed/depro-sofa-1/800/800",
  },
  {
    id: "armchairs",
    name: "Кресла",
    shortName: "Кресла",
    description:
      "Акцентные кресла для чтения и зоны отдыха в букле, велюре и текстурной рогожке.",
    image: "https://picsum.photos/seed/depro-chair-1/800/800",
  },
  {
    id: "tables",
    name: "Столы и стулья",
    shortName: "Столы и стулья",
    description:
      "Обеденные группы, журнальные и прикроватные столики из натурального шпона, массива и матового металла.",
    image: "https://picsum.photos/seed/depro-table-1/800/800",
  },
  {
    id: "textiles",
    name: "Домашний текстиль",
    shortName: "Текстиль",
    description:
      "Защитные наматрасники, ортопедические подушки, сатиновое постельное бельё и пледы.",
    image: "https://picsum.photos/seed/depro-textile-1/800/800",
  },
];

export function getCategoryMeta(id: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getCategoryName(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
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

export function formatDateRu(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function buildKaspiUrl(productName: string): string {
  return `https://kaspi.kz/shop/search/?text=${encodeURIComponent(`DEPRO ${productName}`)}`;
}

/** Compress uploaded image on client to max ~1200px JPEG ~0.75 */
export function compressImageFile(
  file: File,
  maxSize = 1200,
  quality = 0.75
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Не удалось прочитать файл"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Некорректное изображение"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width >= height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas недоступен"));
          return;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
