import {
  AboutContent,
  AboutSection,
  BedSizeType,
  BedStyle,
  BlogBlock,
  BlogPost,
  CategoryId,
  CategoryMeta,
  CategoryTypeGroup,
  GalleryItem,
  HeroSlide,
  MaterialTech,
  MaterialsBlock,
  AdvantagesBlock,
  CustomPageContent,
  CustomQuiz,
  Translations,
  MattressSegment,
  OrderItem,
  OrderRequest,
  Product,
  ProductSize,
  ProductSpec,
  Review,
  Showroom,
  SofaType,
} from "@/lib/types";
import { isOrderStatus } from "@/lib/orderStatus";
import { readTranslations, translationsColumn } from "@/lib/translations";

export interface CategoryRow {
  id: string;
  name: string;
  name_kz: string;
  short_name: string;
  short_name_kz: string;
  description: string;
  description_kz: string;
  image: string;
  sort_order?: number;
  /** Колонка из миграции 2026-12-10 (раздел 7) */
  type_groups?: CategoryTypeGroup[] | null;
}

export interface ProductRow {
  id: string;
  name: string;
  slug: string;
  category: string;
  segment: string | null;
  sofa_type: string | null;
  bed_style: string | null;
  bed_size_types: string[] | null;
  description: string;
  price: number;
  old_price: number | null;
  sizes: ProductSize[] | null;
  specs: ProductSpec[] | null;
  images: string[] | null;
  in_stock: boolean;
  is_bestseller: boolean;
  /** Колонка осталась в базе от оплаты через Kaspi, сайт её больше не использует */
  kaspi_link?: string | null;
  is_demo: boolean | null;
  created_at: string;
  /** Колонка из миграции 2026-12-10 (раздел 5) */
  translations?: Translations | null;
  /** Колонка из миграции 2026-12-10 (раздел 7) */
  attributes?: Record<string, string[]> | null;
  /** Колонка из миграции 2026-12-10 (раздел 9) */
  promo_tag?: string | null;
}

export interface HeroSlideRow {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  button_text: string;
  link: string;
  sort_order: number;
  /** Колонка из миграции 2026-12-10 (раздел 5) */
  translations?: Translations | null;
}

export interface BlogPostRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  blocks: BlogBlock[] | null;
  meta_title: string;
  meta_description: string;
  image: string;
  published_at: string;
  read_time: string;
  /** Колонка из миграции 2026-12-10 (раздел 5) */
  translations?: Translations | null;
}

export interface ReviewRow {
  id: string;
  author: string;
  city: string;
  rating: number;
  text: string;
  review_date: string;
}

export interface GalleryItemRow {
  id: string;
  title: string;
  category: string;
  image: string;
  images: string[] | null;
  description: string | null;
  /** Колонка из миграции 2026-12-10 (раздел 5) */
  translations?: Translations | null;
}

export interface AboutContentRow {
  id: string;
  hero_title: string;
  hero_subtitle: string;
  story: string;
  warranty_text: string;
  production_text: string;
  address: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  work_hours: string;
  sections: AboutSection[] | null;
  materials: MaterialTech[] | null;
  /** Колонки из миграции 2026-12-10; до её выполнения отсутствуют */
  showrooms?: Showroom[] | null;
  materials_block?: MaterialsBlock | null;
  /** Колонка из миграции 2026-12-10 (раздел 4) */
  custom_quiz?: CustomQuiz | null;
  /** Колонки из миграции 2026-12-10 (раздел 6) */
  advantages?: AdvantagesBlock | null;
  custom_page?: CustomPageContent | null;
  /** Колонка из миграции 2026-12-10 (раздел 5) */
  translations?: Translations | null;
}

export interface OrderRow {
  id: string;
  product_id: string;
  product_name: string;
  size_label: string | null;
  price: number;
  customer_name: string;
  phone: string;
  comment: string;
  created_at: string;
  status: string;
  kind?: string | null;
  city?: string | null;
  items?: OrderItem[] | null;
}

export function mapCategoryRow(row: CategoryRow): CategoryMeta {
  return {
    id: row.id as CategoryId,
    name: row.name,
    nameKz: row.name_kz,
    shortName: row.short_name,
    shortNameKz: row.short_name_kz,
    description: row.description,
    descriptionKz: row.description_kz,
    image: row.image,
    typeGroups: Array.isArray(row.type_groups) ? row.type_groups : undefined,
  };
}

/**
 * withTypeGroups — отправлять ли колонку type_groups. Её шлём для всех строк сразу
 * и только если типы где-то настроены: до миграции сохранение категорий не падает.
 */
export function toCategoryRow(
  cat: CategoryMeta,
  sortOrder: number,
  withTypeGroups = false
): CategoryRow {
  return {
    id: cat.id,
    name: cat.name,
    name_kz: cat.nameKz,
    short_name: cat.shortName,
    short_name_kz: cat.shortNameKz,
    description: cat.description,
    description_kz: cat.descriptionKz,
    image: cat.image,
    sort_order: sortOrder,
    ...(withTypeGroups ? { type_groups: cat.typeGroups ?? null } : {}),
  };
}

export function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.category as CategoryId,
    segment: (row.segment as MattressSegment | null) ?? undefined,
    sofaType: (row.sofa_type as SofaType | null) ?? undefined,
    bedStyle: (row.bed_style as BedStyle | null) ?? undefined,
    bedSizeTypes: (row.bed_size_types as BedSizeType[] | null) ?? undefined,
    description: row.description ?? "",
    price: Number(row.price) || 0,
    oldPrice: row.old_price != null ? Number(row.old_price) : undefined,
    sizes: Array.isArray(row.sizes) ? row.sizes : undefined,
    specs: Array.isArray(row.specs) ? row.specs : [],
    images: Array.isArray(row.images) ? row.images : [],
    inStock: Boolean(row.in_stock),
    isBestseller: Boolean(row.is_bestseller),
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at,
    translations: readTranslations(row.translations),
    attributes: readAttributes(row.attributes),
    promoTag: row.promo_tag === "promo" || row.promo_tag === "sale" ? row.promo_tag : undefined,
  };
}

function readAttributes(raw: unknown): Record<string, string[]> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (Array.isArray(value)) out[key] = value.filter((v): v is string => typeof v === "string");
  }
  return out;
}

export function toProductRow(product: Product): ProductRow {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    category: product.category,
    segment: product.segment ?? null,
    sofa_type: product.sofaType ?? null,
    bed_style: product.bedStyle ?? null,
    bed_size_types:
      product.bedSizeTypes && product.bedSizeTypes.length > 0
        ? product.bedSizeTypes
        : null,
    description: product.description,
    price: Math.round(Number(product.price) || 0),
    old_price:
      product.oldPrice != null ? Math.round(Number(product.oldPrice)) : null,
    sizes: product.sizes && product.sizes.length > 0 ? product.sizes : null,
    specs: product.specs ?? [],
    images: product.images ?? [],
    in_stock: product.inStock,
    is_bestseller: product.isBestseller,
    is_demo: Boolean(product.isDemo),
    created_at: product.createdAt || new Date().toISOString(),
    ...translationsColumn(product.translations),
    // Колонку отправляем, только если типы выбраны в редакторе товара
    ...(product.attributes ? { attributes: product.attributes } : {}),
    // Тег отправляем, только если его ставили или снимали — до миграции сохранение не ломается
    ...(product.promoTag !== undefined ? { promo_tag: product.promoTag } : {}),
  };
}

export function mapHeroSlideRow(row: HeroSlideRow): HeroSlide {
  return {
    id: row.id,
    image: row.image,
    title: row.title,
    subtitle: row.subtitle,
    buttonText: row.button_text,
    link: row.link,
    order: Number(row.sort_order) || 1,
    translations: readTranslations(row.translations),
  };
}

export function toHeroSlideRow(slide: HeroSlide): HeroSlideRow {
  return {
    id: slide.id,
    image: slide.image,
    title: slide.title,
    subtitle: slide.subtitle,
    button_text: slide.buttonText,
    link: slide.link,
    sort_order: Number(slide.order) || 1,
    ...translationsColumn(slide.translations),
  };
}

export function mapBlogPostRow(row: BlogPostRow): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    blocks: Array.isArray(row.blocks) ? row.blocks : undefined,
    metaTitle: row.meta_title,
    metaDescription: row.meta_description,
    image: row.image,
    publishedAt: row.published_at,
    readTime: row.read_time,
    translations: readTranslations(row.translations),
  };
}

export function toBlogPostRow(post: BlogPost): BlogPostRow {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    blocks: post.blocks && post.blocks.length > 0 ? post.blocks : null,
    meta_title: post.metaTitle,
    meta_description: post.metaDescription,
    image: post.image,
    published_at: post.publishedAt,
    read_time: post.readTime,
    ...translationsColumn(post.translations),
  };
}

export function mapReviewRow(row: ReviewRow): Review {
  return {
    id: row.id,
    author: row.author,
    city: row.city,
    rating: Number(row.rating) || 5,
    text: row.text,
    date: row.review_date,
  };
}

export function toReviewRow(review: Review): ReviewRow {
  return {
    id: review.id,
    author: review.author,
    city: review.city,
    rating: Math.min(5, Math.max(1, Math.round(Number(review.rating) || 5))),
    text: review.text,
    review_date: review.date,
  };
}

export function mapGalleryRow(row: GalleryItemRow): GalleryItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    image: row.image,
    images: Array.isArray(row.images) ? row.images : undefined,
    description: row.description ?? undefined,
    translations: readTranslations(row.translations),
  };
}

export function toGalleryRow(item: GalleryItem): GalleryItemRow {
  return {
    id: item.id,
    title: item.title,
    category: item.category,
    image: item.image,
    images: item.images ?? [],
    description: item.description ?? null,
    ...translationsColumn(item.translations),
  };
}

export function mapAboutRow(row: AboutContentRow): AboutContent {
  return {
    heroTitle: row.hero_title,
    heroSubtitle: row.hero_subtitle,
    story: row.story,
    warrantyText: row.warranty_text,
    productionText: row.production_text,
    address: row.address,
    phone: row.phone,
    whatsapp: row.whatsapp,
    instagram: row.instagram,
    workHours: row.work_hours,
    sections: Array.isArray(row.sections) ? row.sections : undefined,
    materials: Array.isArray(row.materials) ? row.materials : [],
    showrooms: Array.isArray(row.showrooms) ? row.showrooms : undefined,
    materialsBlock:
      row.materials_block && typeof row.materials_block === "object"
        ? row.materials_block
        : undefined,
    customQuiz:
      row.custom_quiz && typeof row.custom_quiz === "object"
        ? row.custom_quiz
        : undefined,
    advantages:
      row.advantages && typeof row.advantages === "object" ? row.advantages : undefined,
    customPage:
      row.custom_page && typeof row.custom_page === "object" ? row.custom_page : undefined,
    translations: readTranslations(row.translations),
  };
}

export function toAboutRow(about: AboutContent): AboutContentRow {
  return {
    id: "main",
    hero_title: about.heroTitle,
    hero_subtitle: about.heroSubtitle,
    story: about.story,
    warranty_text: about.warrantyText,
    production_text: about.productionText,
    address: about.address,
    phone: about.phone,
    whatsapp: about.whatsapp,
    instagram: about.instagram,
    work_hours: about.workHours,
    sections: about.sections ?? null,
    materials: about.materials ?? [],
    showrooms: about.showrooms ?? null,
    materials_block: about.materialsBlock ?? null,
    // Колонку отправляем только когда квиз настроен: иначе сохранение других
    // вкладок не упадёт, пока миграция не выполнена
    ...(about.customQuiz ? { custom_quiz: about.customQuiz } : {}),
    ...(about.advantages ? { advantages: about.advantages } : {}),
    ...(about.customPage ? { custom_page: about.customPage } : {}),
    ...translationsColumn(about.translations),
  };
}

export function mapOrderRow(row: OrderRow): OrderRequest {
  const status: OrderRequest["status"] = isOrderStatus(row.status) ? row.status : "new";
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    sizeLabel: row.size_label ?? undefined,
    price: Number(row.price) || 0,
    customerName: row.customer_name,
    phone: row.phone,
    comment: row.comment ?? "",
    createdAt: row.created_at,
    status,
    kind: row.kind === "custom" ? "custom" : "order",
    city: row.city ?? "",
    items: Array.isArray(row.items) ? row.items : undefined,
  };
}
