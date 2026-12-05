export type CategoryId =
  | "mattresses"
  | "beds"
  | "sofas"
  | "armchairs"
  | "tables"
  | "textiles";

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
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

export interface HeroSlide {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  buttonText: string;
  link: string;
  order: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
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
  description?: string;
}

export interface MaterialTech {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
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
  materials: MaterialTech[];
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
}
