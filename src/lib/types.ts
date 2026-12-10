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
export type SofaType = "straight" | "modular" | "corner";
export type BedStyle = "classic" | "puffy" | "designer";
export type BedSizeType = "single" | "semi" | "double";

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  nameKz: string;
  shortName: string;
  shortNameKz: string;
  description: string;
  descriptionKz: string;
  image: string;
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
  description: string;
  price: number;
  oldPrice?: number;
  sizes?: ProductSize[];
  specs: ProductSpec[];
  images: string[];
  inStock: boolean;
  isBestseller: boolean;
  kaspiLink?: string;
  isDemo?: boolean;
  createdAt: string;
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
}

export type OrderKind = "order" | "custom";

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
  status: "new" | "in_progress" | "completed";
  kind: OrderKind;
  city: string;
  items?: OrderItem[];
}
