export type Locale = "ru" | "kz";

/** Категории создаются в админке, поэтому id — произвольная строка (slug) */
export type CategoryId = string;

/** Категории с собственными фильтрами в каталоге */
export const BUILTIN_CATEGORY_IDS = [
  "mattresses",
  "beds",
  "sofas",
  "armchairs",
  "tables",
  "textiles",
] as const;

export type MattressSegment = "comfort" | "elite" | "luxe";
/** Тег на карточке товара: «Акция» или «Распродажа» */
export type PromoTag = "promo" | "sale";
export type SofaType = "straight" | "modular" | "corner";
export type BedStyle = "classic" | "puffy" | "designer";
export type BedSizeType = "single" | "semi" | "double";

/** Вариант типа товара: «Прямой», «Угловой», «Дутые модели»… */
export interface CategoryTypeOption {
  id: string;
  label: string;
  labelKz: string;
}

/** Тип (подкатегория) внутри категории: «Тип дивана», «Дизайн модели»… */
export interface CategoryTypeGroup {
  id: string;
  title: string;
  titleKz: string;
  /** Товар может относиться к нескольким вариантам (например, размеры кровати) */
  multiple: boolean;
  /** Делить каталог категории на разделы по этому типу */
  groupInCatalog: boolean;
  options: CategoryTypeOption[];
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  nameKz: string;
  shortName: string;
  shortNameKz: string;
  description: string;
  descriptionKz: string;
  image: string;
  /** Типы товаров; не задано — стандартные (см. lib/productTypes.ts) */
  typeGroups?: CategoryTypeGroup[];
}

/** Казахский перевод полей из админки; ключ — путь к полю (см. lib/translations.ts) */
export interface Translations {
  kz?: Record<string, string>;
  /** Русский текст, с которого сделан перевод: если он изменился — перевод устарел */
  kzSource?: Record<string, string>;
}

export interface ProductSize {
  label: string;
  price: number;
  oldPrice?: number;
}

export interface ProductSpec {
  key: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: CategoryId;
  segment?: MattressSegment;
  sofaType?: SofaType;
  bedStyle?: BedStyle;
  bedSizeTypes?: BedSizeType[];
  /** Выбранные варианты типов: { "sofaType": ["corner"], "bedSize": ["semi", "double"] } */
  attributes?: Record<string, string[]>;
  description: string;
  price: number;
  oldPrice?: number;
  sizes?: ProductSize[];
  specs: ProductSpec[];
  images: string[];
  inStock: boolean;
  isBestseller: boolean;
  /** Тег «Акция» / «Распродажа»; null — тег снят (нужно, чтобы очистить колонку в базе) */
  promoTag?: PromoTag | null;
  isDemo?: boolean;
  createdAt: string;
  translations?: Translations;
}

export interface CartItem {
  key: string;
  productId: string;
  sizeLabel?: string;
  quantity: number;
}

export interface HeroSlide {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  buttonText: string;
  link: string;
  order: number;
  translations?: Translations;
}

export interface BlogHeadingBlock {
  id: string;
  type: "heading";
  text: string;
}

export interface BlogTextBlock {
  id: string;
  type: "text";
  text: string;
}

export interface BlogImageBlock {
  id: string;
  type: "image";
  url: string;
  caption?: string;
}

export type BlogBlock = BlogHeadingBlock | BlogTextBlock | BlogImageBlock;

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  blocks?: BlogBlock[];
  metaTitle: string;
  metaDescription: string;
  image: string;
  publishedAt: string;
  readTime: string;
  translations?: Translations;
}

export interface Review {
  id: string;
  author: string;
  city: string;
  rating: number;
  text: string;
  date: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
  images?: string[];
  description?: string;
  translations?: Translations;
}

export interface MaterialTech {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image?: string;
  icon?: string;
}

export interface AboutSection {
  id: string;
  eyebrow?: string;
  title: string;
  text: string;
  image: string;
}

export interface Showroom {
  id: string;
  city: string;
  title: string;
  address: string;
  workHours: string;
  phone?: string;
  /** Ссылка на 2GIS / Яндекс / Google Maps; если пусто — строится поиск 2GIS по адресу */
  mapUrl?: string;
}

/** Заголовки блока «Анатомия комфорта» на странице «О компании» */
export interface MaterialsBlock {
  eyebrow: string;
  title: string;
  description: string;
}

/* ---------- Квиз «Мебель на заказ» ---------- */
export type QuizQuestionType = "single" | "multi" | "range" | "text";

export interface QuizOption {
  id: string;
  label: string;
  labelKz?: string;
}

export interface QuizRange {
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit: string;
}

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  title: string;
  titleKz?: string;
  hint?: string;
  hintKz?: string;
  required: boolean;
  /** Варианты для single / multi */
  options: QuizOption[];
  /** Настройки ползунка для range */
  range?: QuizRange;
  /** Доп. вариант вроде «Не знаю, нужен замер»; пусто — варианта нет */
  unknownLabel?: string;
  unknownLabelKz?: string;
  /** Показывать вопрос, только если в другом вопросе выбран вариант */
  showIf?: { questionId: string; optionId: string };
}

export interface CustomQuiz {
  title: string;
  titleKz?: string;
  subtitle: string;
  subtitleKz?: string;
  questions: QuizQuestion[];
}

/** Иконки для карточек «Почему DEPRO HOME» (выбираются в админке) */
export type AdvantageIcon =
  | "factory"
  | "clock"
  | "truck"
  | "shield"
  | "ruler"
  | "award"
  | "leaf"
  | "sparkles"
  | "heart"
  | "star";

export interface AdvantageItem {
  id: string;
  icon: AdvantageIcon;
  title: string;
  description: string;
}

/** Блок «Почему DEPRO HOME» на главной */
export interface AdvantagesBlock {
  eyebrow: string;
  title: string;
  items: AdvantageItem[];
}

/** Тексты и баннеры страницы «Мебель на заказ» */
export interface CustomPageContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  /** Баннеры под заголовком (как слайдер на главной) */
  banners: HeroSlide[];
  worksEyebrow: string;
  worksTitle: string;
  worksSubtitle: string;
}

export interface AboutContent {
  heroTitle: string;
  heroSubtitle: string;
  story: string;
  warrantyText: string;
  productionText: string;
  address: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  workHours: string;
  sections?: AboutSection[];
  materials: MaterialTech[];
  showrooms?: Showroom[];
  materialsBlock?: MaterialsBlock;
  customQuiz?: CustomQuiz;
  advantages?: AdvantagesBlock;
  customPage?: CustomPageContent;
  translations?: Translations;
}

export type OrderKind = "order" | "custom";

export type OrderStatus = "new" | "in_progress" | "completed" | "price_rejected" | "declined";

export interface OrderItem {
  name: string;
  sizeLabel?: string;
  quantity: number;
  lineTotal: number;
}

export interface OrderRequest {
  id: string;
  productId: string;
  productName: string;
  sizeLabel?: string;
  price: number;
  customerName: string;
  phone: string;
  comment: string;
  createdAt: string;
  status: OrderStatus;
  kind: OrderKind;
  city: string;
  items?: OrderItem[];
}
