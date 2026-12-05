import {
  SEED_ABOUT,
  SEED_BLOG_POSTS,
  SEED_GALLERY,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SLIDES,
} from "./seed";
import {
  AboutContent,
  BlogPost,
  GalleryItem,
  HeroSlide,
  OrderRequest,
  Product,
  Review,
} from "./types";

const KEYS = {
  seeded: "depro_seeded_v1",
  products: "depro_products_v1",
  slides: "depro_slides_v1",
  posts: "depro_posts_v1",
  about: "depro_about_v1",
  reviews: "depro_reviews_v1",
  gallery: "depro_gallery_v1",
  orders: "depro_orders_v1",
} as const;

export const STORE_EVENT = "depro-store-updated";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function notifyStoreChanged(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event(STORE_EVENT));
}

function readCollection<T>(key: string, fallback: T): T {
  if (!isBrowser()) return clone(fallback);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return clone(fallback);
    }
    return JSON.parse(raw) as T;
  } catch {
    return clone(fallback);
  }
}

function writeCollection<T>(key: string, data: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
    notifyStoreChanged();
  } catch (err) {
    console.error("Failed to save to localStorage:", err);
    throw err;
  }
}

export function ensureSeeded(): void {
  if (!isBrowser()) return;
  if (window.localStorage.getItem(KEYS.seeded)) return;
  window.localStorage.setItem(KEYS.products, JSON.stringify(SEED_PRODUCTS));
  window.localStorage.setItem(KEYS.slides, JSON.stringify(SEED_SLIDES));
  window.localStorage.setItem(KEYS.posts, JSON.stringify(SEED_BLOG_POSTS));
  window.localStorage.setItem(KEYS.about, JSON.stringify(SEED_ABOUT));
  window.localStorage.setItem(KEYS.reviews, JSON.stringify(SEED_REVIEWS));
  window.localStorage.setItem(KEYS.gallery, JSON.stringify(SEED_GALLERY));
  window.localStorage.setItem(KEYS.orders, JSON.stringify(SEED_ORDERS));
  window.localStorage.setItem(KEYS.seeded, "1");
}

export function resetDemoData(): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.products, JSON.stringify(SEED_PRODUCTS));
  window.localStorage.setItem(KEYS.slides, JSON.stringify(SEED_SLIDES));
  window.localStorage.setItem(KEYS.posts, JSON.stringify(SEED_BLOG_POSTS));
  window.localStorage.setItem(KEYS.about, JSON.stringify(SEED_ABOUT));
  window.localStorage.setItem(KEYS.reviews, JSON.stringify(SEED_REVIEWS));
  window.localStorage.setItem(KEYS.gallery, JSON.stringify(SEED_GALLERY));
  window.localStorage.setItem(KEYS.orders, JSON.stringify(SEED_ORDERS));
  window.localStorage.setItem(KEYS.seeded, "1");
  notifyStoreChanged();
}

// --- Products ---
export function getProducts(): Product[] {
  ensureSeeded();
  return readCollection<Product[]>(KEYS.products, SEED_PRODUCTS);
}

export function getProductBySlug(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return getProducts().find((p) => p.id === id);
}

export function saveProduct(product: Product): Product[] {
  const list = getProducts();
  const idx = list.findIndex((p) => p.id === product.id);
  const next =
    idx >= 0
      ? list.map((p) => (p.id === product.id ? product : p))
      : [product, ...list];
  writeCollection(KEYS.products, next);
  return next;
}

export function deleteProduct(id: string): Product[] {
  const next = getProducts().filter((p) => p.id !== id);
  writeCollection(KEYS.products, next);
  return next;
}

// --- Hero Slides ---
export function getSlides(): HeroSlide[] {
  ensureSeeded();
  const slides = readCollection<HeroSlide[]>(KEYS.slides, SEED_SLIDES);
  return [...slides].sort((a, b) => a.order - b.order);
}

export function saveSlide(slide: HeroSlide): HeroSlide[] {
  const list = getSlides();
  const idx = list.findIndex((s) => s.id === slide.id);
  const next =
    idx >= 0
      ? list.map((s) => (s.id === slide.id ? slide : s))
      : [...list, slide];
  next.sort((a, b) => a.order - b.order);
  writeCollection(KEYS.slides, next);
  return next;
}

export function deleteSlide(id: string): HeroSlide[] {
  const next = getSlides().filter((s) => s.id !== id);
  writeCollection(KEYS.slides, next);
  return next;
}

// --- Blog Posts ---
export function getBlogPosts(): BlogPost[] {
  ensureSeeded();
  return readCollection<BlogPost[]>(KEYS.posts, SEED_BLOG_POSTS);
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return getBlogPosts().find((p) => p.slug === slug);
}

export function saveBlogPost(post: BlogPost): BlogPost[] {
  const list = getBlogPosts();
  const idx = list.findIndex((p) => p.id === post.id);
  const next =
    idx >= 0
      ? list.map((p) => (p.id === post.id ? post : p))
      : [post, ...list];
  writeCollection(KEYS.posts, next);
  return next;
}

export function deleteBlogPost(id: string): BlogPost[] {
  const next = getBlogPosts().filter((p) => p.id !== id);
  writeCollection(KEYS.posts, next);
  return next;
}

// --- About ---
export function getAbout(): AboutContent {
  ensureSeeded();
  return readCollection<AboutContent>(KEYS.about, SEED_ABOUT);
}

export function saveAbout(about: AboutContent): AboutContent {
  writeCollection(KEYS.about, about);
  return about;
}

// --- Reviews ---
export function getReviews(): Review[] {
  ensureSeeded();
  return readCollection<Review[]>(KEYS.reviews, SEED_REVIEWS);
}

export function saveReview(review: Review): Review[] {
  const list = getReviews();
  const idx = list.findIndex((r) => r.id === review.id);
  const next =
    idx >= 0
      ? list.map((r) => (r.id === review.id ? review : r))
      : [review, ...list];
  writeCollection(KEYS.reviews, next);
  return next;
}

export function deleteReview(id: string): Review[] {
  const next = getReviews().filter((r) => r.id !== id);
  writeCollection(KEYS.reviews, next);
  return next;
}

// --- Gallery ---
export function getGallery(): GalleryItem[] {
  ensureSeeded();
  return readCollection<GalleryItem[]>(KEYS.gallery, SEED_GALLERY);
}

export function saveGalleryItem(item: GalleryItem): GalleryItem[] {
  const list = getGallery();
  const idx = list.findIndex((g) => g.id === item.id);
  const next =
    idx >= 0
      ? list.map((g) => (g.id === item.id ? item : g))
      : [item, ...list];
  writeCollection(KEYS.gallery, next);
  return next;
}

export function deleteGalleryItem(id: string): GalleryItem[] {
  const next = getGallery().filter((g) => g.id !== id);
  writeCollection(KEYS.gallery, next);
  return next;
}

// --- Orders ---
export function getOrders(): OrderRequest[] {
  ensureSeeded();
  return readCollection<OrderRequest[]>(KEYS.orders, SEED_ORDERS);
}

export function saveOrder(order: OrderRequest): OrderRequest[] {
  const list = getOrders();
  const next = [order, ...list];
  writeCollection(KEYS.orders, next);
  return next;
}

export function updateOrderStatus(
  id: string,
  status: OrderRequest["status"]
): OrderRequest[] {
  const next = getOrders().map((o) => (o.id === id ? { ...o, status } : o));
  writeCollection(KEYS.orders, next);
  return next;
}

export function deleteOrder(id: string): OrderRequest[] {
  const next = getOrders().filter((o) => o.id !== id);
  writeCollection(KEYS.orders, next);
  return next;
}
