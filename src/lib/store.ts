import {
  SEED_ABOUT,
  SEED_BLOG_POSTS,
  SEED_GALLERY,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SLIDES,
} from "./seed";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "./supabase/client";
import {
  AboutContentRow,
  BlogPostRow,
  CategoryRow,
  GalleryItemRow,
  HeroSlideRow,
  mapAboutRow,
  mapBlogPostRow,
  mapCategoryRow,
  mapGalleryRow,
  mapHeroSlideRow,
  mapOrderRow,
  mapProductRow,
  mapReviewRow,
  OrderRow,
  ProductRow,
  ReviewRow,
  toAboutRow,
  toBlogPostRow,
  toCategoryRow,
  toGalleryRow,
  toHeroSlideRow,
  toProductRow,
  toReviewRow,
} from "./supabase/mappers";
import {
  AboutContent,
  BlogPost,
  CartItem,
  CategoryMeta,
  GalleryItem,
  HeroSlide,
  Locale,
  OrderItem,
  OrderKind,
  OrderRequest,
  Product,
  Review,
} from "./types";
import { CATEGORIES, setCategoryRegistry } from "./utils";

const LOCAL_KEYS = {
  cart: "depro_cart_v1",
  favorites: "depro_favorites_v1",
  locale: "depro_lang_v1",
} as const;

export const STORE_EVENT = "depro-store-updated";

export type StoreCollectionKey =
  | "categories"
  | "products"
  | "slides"
  | "posts"
  | "about"
  | "reviews"
  | "gallery"
  | "orders";

const cache: Partial<{
  categories: CategoryMeta[];
  products: Product[];
  slides: HeroSlide[];
  posts: BlogPost[];
  about: AboutContent;
  reviews: Review[];
  gallery: GalleryItem[];
  orders: OrderRequest[];
}> = {};

const inflight: Partial<Record<StoreCollectionKey, Promise<unknown>>> = {};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function hasLocalStorage(): boolean {
  return isBrowser() && typeof window.localStorage !== "undefined";
}

function notifyStoreChanged(key?: string): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(STORE_EVENT, { detail: { key } }));
}

export function getCachedCollection<T>(key: StoreCollectionKey): T | undefined {
  return cache[key] as T | undefined;
}

async function loadWithCache<T>(
  key: StoreCollectionKey,
  loader: () => Promise<T>,
  force = false
): Promise<T> {
  if (!force && cache[key] !== undefined) {
    return cache[key] as T;
  }
  if (!force && inflight[key]) {
    return inflight[key] as Promise<T>;
  }
  const promise = loader()
    .then((value) => {
      (cache as Record<string, unknown>)[key] = value;
      return value;
    })
    .finally(() => {
      delete inflight[key];
    });
  inflight[key] = promise;
  return promise;
}

// --- Categories (Supabase + static fallback) ---
async function loadCategories(): Promise<CategoryMeta[]> {
  if (!isSupabaseConfigured()) return clone(CATEGORIES);
  try {
    const supabase = getSupabaseBrowserClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) {
      return clone(CATEGORIES);
    }
    return (data as CategoryRow[]).map(mapCategoryRow);
  } catch {
    return clone(CATEGORIES);
  }
}

function setCategoriesCache(list: CategoryMeta[]): void {
  cache.categories = list;
  setCategoryRegistry(list);
  notifyStoreChanged("categories");
}

export async function fetchCategories(force = false): Promise<CategoryMeta[]> {
  const list = await loadWithCache("categories", loadCategories, force);
  setCategoryRegistry(list);
  return list;
}

/**
 * Создать или обновить категорию. sortOrder — позиция в списке (1, 2, 3...).
 * Записываем весь список: если таблица ещё пуста (витрина работает на стартовых
 * категориях), стартовые категории сохраняются вместе с новой и не пропадают.
 */
export async function saveCategory(
  category: CategoryMeta,
  sortOrder: number
): Promise<CategoryMeta[]> {
  const current = cache.categories ?? (await fetchCategories());
  const others = current.filter((c) => c.id !== category.id);
  const pos = Math.min(Math.max(0, sortOrder - 1), others.length);
  const list = [...others.slice(0, pos), category, ...others.slice(pos)];

  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase
    .from("categories")
    .upsert(
      list.map((c, idx) => toCategoryRow(c, idx + 1, list.some((x) => x.typeGroups))),
      { onConflict: "id" }
    );
  if (error) {
    throw new Error(saveErrorMessage("Не удалось сохранить категорию", error.message));
  }
  const next = await loadCategories();
  setCategoriesCache(next);
  return next;
}

/** Сохранить новый порядок категорий (как в переданном списке) */
export async function saveCategoryOrder(
  list: CategoryMeta[]
): Promise<CategoryMeta[]> {
  const supabase = getSupabaseBrowserClient();
  const withTypeGroups = list.some((c) => c.typeGroups);
  const rows = list.map((c, idx) => toCategoryRow(c, idx + 1, withTypeGroups));
  const { error } = await supabase
    .from("categories")
    .upsert(rows, { onConflict: "id" });
  if (error) {
    throw new Error(`Не удалось сохранить порядок категорий: ${error.message}`);
  }
  setCategoriesCache(list);
  return list;
}

/** Удалить категорию. Категорию с товарами удалить нельзя — сначала перенесите товары. */
export async function deleteCategory(id: string): Promise<CategoryMeta[]> {
  const supabase = getSupabaseBrowserClient();
  const { count, error: countError } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category", id);
  if (countError) {
    throw new Error(`Не удалось проверить товары категории: ${countError.message}`);
  }
  if ((count ?? 0) > 0) {
    throw new Error(
      `В категории ${count} товар(ов). Перенесите их в другую категорию или удалите, затем повторите.`
    );
  }
  // Если таблица ещё пуста, сначала сохраняем текущий (стартовый) список — иначе после
  // удаления витрина снова вернётся к стартовым категориям
  const current = cache.categories ?? (await fetchCategories());
  const { count: tableCount } = await supabase
    .from("categories")
    .select("id", { count: "exact", head: true });
  if ((tableCount ?? 0) === 0) {
    const { error: seedError } = await supabase
      .from("categories")
      .upsert(
        current.map((c, idx) =>
          toCategoryRow(c, idx + 1, current.some((x) => x.typeGroups))
        ),
        { onConflict: "id" }
      );
    if (seedError) {
      throw new Error(`Не удалось удалить категорию: ${seedError.message}`);
    }
  }
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    throw new Error(`Не удалось удалить категорию: ${error.message}`);
  }
  const next = current.filter((c) => c.id !== id);
  setCategoriesCache(next);
  return next;
}

// --- Products ---
export async function fetchProducts(force = false): Promise<Product[]> {
  return loadWithCache(
    "products",
    async () => {
      if (!isSupabaseConfigured()) return clone(SEED_PRODUCTS);
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        console.error("Failed to fetch products:", error);
        return clone(SEED_PRODUCTS);
      }
      return ((data as ProductRow[]) ?? []).map(mapProductRow);
    },
    force
  );
}

/** Понятная подсказка, если в базе нет колонки translations (миграция не выполнена) */
function saveErrorMessage(prefix: string, message: string): string {
  if (/translations/.test(message)) {
    return "В базе нет колонки для казахских переводов. Выполните supabase/migrations/2026-12-10_depro_changes.sql в Supabase → SQL Editor и сохраните ещё раз.";
  }
  if (/promo_tag/.test(message)) {
    return "В базе нет колонки для тегов «Акция» / «Распродажа». Выполните supabase/migrations/2026-12-10_depro_changes.sql в Supabase → SQL Editor и сохраните ещё раз.";
  }
  if (/attributes|type_groups/.test(message)) {
    return "В базе нет колонок для типов товаров. Выполните supabase/migrations/2026-12-10_depro_changes.sql в Supabase → SQL Editor и сохраните ещё раз.";
  }
  return `${prefix}: ${message}`;
}

export async function saveProduct(product: Product): Promise<Product[]> {
  const supabase = getSupabaseBrowserClient();
  const row = toProductRow(product);
  const { data, error } = await supabase
    .from("products")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();
  if (error) {
    throw new Error(saveErrorMessage("Не удалось сохранить товар", error.message));
  }
  const saved = mapProductRow(data as ProductRow);
  const prev = cache.products ?? [];
  const exists = prev.some((p) => p.id === saved.id);
  const next = exists
    ? prev.map((p) => (p.id === saved.id ? saved : p))
    : [saved, ...prev];
  cache.products = next;
  notifyStoreChanged("products");
  return next;
}

export async function deleteProduct(id: string): Promise<Product[]> {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    throw new Error(`Не удалось удалить товар: ${error.message}`);
  }
  const next = (cache.products ?? []).filter((p) => p.id !== id);
  cache.products = next;
  notifyStoreChanged("products");
  return next;
}

// --- Hero Slides ---
export async function fetchSlides(force = false): Promise<HeroSlide[]> {
  return loadWithCache(
    "slides",
    async () => {
      if (!isSupabaseConfigured()) return clone(SEED_SLIDES);
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("hero_slides")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) {
        console.error("Failed to fetch slides:", error);
        return clone(SEED_SLIDES);
      }
      return ((data as HeroSlideRow[]) ?? []).map(mapHeroSlideRow);
    },
    force
  );
}

export async function saveSlide(slide: HeroSlide): Promise<HeroSlide[]> {
  const supabase = getSupabaseBrowserClient();
  const row = toHeroSlideRow(slide);
  const { data, error } = await supabase
    .from("hero_slides")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();
  if (error) {
    throw new Error(saveErrorMessage("Не удалось сохранить слайд", error.message));
  }
  const saved = mapHeroSlideRow(data as HeroSlideRow);
  const prev = cache.slides ?? [];
  const exists = prev.some((s) => s.id === saved.id);
  const next = exists
    ? prev.map((s) => (s.id === saved.id ? saved : s))
    : [...prev, saved];
  next.sort((a, b) => a.order - b.order);
  cache.slides = next;
  notifyStoreChanged("slides");
  return next;
}

export async function deleteSlide(id: string): Promise<HeroSlide[]> {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("hero_slides").delete().eq("id", id);
  if (error) {
    throw new Error(`Не удалось удалить слайд: ${error.message}`);
  }
  const next = (cache.slides ?? []).filter((s) => s.id !== id);
  cache.slides = next;
  notifyStoreChanged("slides");
  return next;
}

// --- Blog Posts ---
export async function fetchBlogPosts(force = false): Promise<BlogPost[]> {
  return loadWithCache(
    "posts",
    async () => {
      if (!isSupabaseConfigured()) return clone(SEED_BLOG_POSTS);
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("published_at", { ascending: false });
      if (error) {
        console.error("Failed to fetch blog posts:", error);
        return clone(SEED_BLOG_POSTS);
      }
      return ((data as BlogPostRow[]) ?? []).map(mapBlogPostRow);
    },
    force
  );
}

export async function saveBlogPost(post: BlogPost): Promise<BlogPost[]> {
  const supabase = getSupabaseBrowserClient();
  const row = toBlogPostRow(post);
  const { data, error } = await supabase
    .from("blog_posts")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();
  if (error) {
    throw new Error(saveErrorMessage("Не удалось сохранить статью", error.message));
  }
  const saved = mapBlogPostRow(data as BlogPostRow);
  const prev = cache.posts ?? [];
  const exists = prev.some((p) => p.id === saved.id);
  const next = exists
    ? prev.map((p) => (p.id === saved.id ? saved : p))
    : [saved, ...prev];
  cache.posts = next;
  notifyStoreChanged("posts");
  return next;
}

export async function deleteBlogPost(id: string): Promise<BlogPost[]> {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) {
    throw new Error(`Не удалось удалить статью: ${error.message}`);
  }
  const next = (cache.posts ?? []).filter((p) => p.id !== id);
  cache.posts = next;
  notifyStoreChanged("posts");
  return next;
}

// --- About ---
export async function fetchAbout(force = false): Promise<AboutContent> {
  return loadWithCache(
    "about",
    async () => {
      if (!isSupabaseConfigured()) return clone(SEED_ABOUT);
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("about_content")
        .select("*")
        .eq("id", "main")
        .maybeSingle();
      if (error) {
        console.error("Failed to fetch about content:", error);
        return clone(SEED_ABOUT);
      }
      if (!data) {
        return clone(SEED_ABOUT);
      }
      return mapAboutRow(data as AboutContentRow);
    },
    force
  );
}

export async function saveAbout(about: AboutContent): Promise<AboutContent> {
  const supabase = getSupabaseBrowserClient();
  const row = toAboutRow(about);
  const { data, error } = await supabase
    .from("about_content")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();
  if (error) {
    if (/showrooms|materials_block|custom_quiz|advantages|custom_page/.test(error.message)) {
      throw new Error(
        "В базе нет новых колонок (шоурумы, «Анатомия комфорта», квиз и страница «На заказ», «Почему DEPRO HOME»). Выполните supabase/migrations/2026-12-10_depro_changes.sql в Supabase → SQL Editor и сохраните ещё раз."
      );
    }
    throw new Error(saveErrorMessage("Не удалось сохранить раздел «О компании»", error.message));
  }
  const saved = mapAboutRow(data as AboutContentRow);
  cache.about = saved;
  notifyStoreChanged("about");
  return saved;
}

// --- Reviews ---
export async function fetchReviews(force = false): Promise<Review[]> {
  return loadWithCache(
    "reviews",
    async () => {
      if (!isSupabaseConfigured()) return clone(SEED_REVIEWS);
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("review_date", { ascending: false });
      if (error) {
        console.error("Failed to fetch reviews:", error);
        return clone(SEED_REVIEWS);
      }
      return ((data as ReviewRow[]) ?? []).map(mapReviewRow);
    },
    force
  );
}

export async function saveReview(review: Review): Promise<Review[]> {
  const supabase = getSupabaseBrowserClient();
  const row = toReviewRow(review);
  const { data, error } = await supabase
    .from("reviews")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();
  if (error) {
    throw new Error(`Не удалось сохранить отзыв: ${error.message}`);
  }
  const saved = mapReviewRow(data as ReviewRow);
  const prev = cache.reviews ?? [];
  const exists = prev.some((r) => r.id === saved.id);
  const next = exists
    ? prev.map((r) => (r.id === saved.id ? saved : r))
    : [saved, ...prev];
  cache.reviews = next;
  notifyStoreChanged("reviews");
  return next;
}

export async function deleteReview(id: string): Promise<Review[]> {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  if (error) {
    throw new Error(`Не удалось удалить отзыв: ${error.message}`);
  }
  const next = (cache.reviews ?? []).filter((r) => r.id !== id);
  cache.reviews = next;
  notifyStoreChanged("reviews");
  return next;
}

// --- Gallery ---
export async function fetchGallery(force = false): Promise<GalleryItem[]> {
  return loadWithCache(
    "gallery",
    async () => {
      if (!isSupabaseConfigured()) return clone(SEED_GALLERY);
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("gallery_items")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        console.error("Failed to fetch gallery:", error);
        return clone(SEED_GALLERY);
      }
      return ((data as GalleryItemRow[]) ?? []).map(mapGalleryRow);
    },
    force
  );
}

export async function saveGalleryItem(item: GalleryItem): Promise<GalleryItem[]> {
  const supabase = getSupabaseBrowserClient();
  const row = toGalleryRow(item);
  const { data, error } = await supabase
    .from("gallery_items")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();
  if (error) {
    throw new Error(saveErrorMessage("Не удалось сохранить работу галереи", error.message));
  }
  const saved = mapGalleryRow(data as GalleryItemRow);
  const prev = cache.gallery ?? [];
  const exists = prev.some((g) => g.id === saved.id);
  const next = exists
    ? prev.map((g) => (g.id === saved.id ? saved : g))
    : [saved, ...prev];
  cache.gallery = next;
  notifyStoreChanged("gallery");
  return next;
}

export async function deleteGalleryItem(id: string): Promise<GalleryItem[]> {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("gallery_items").delete().eq("id", id);
  if (error) {
    throw new Error(`Не удалось удалить работу галереи: ${error.message}`);
  }
  const next = (cache.gallery ?? []).filter((g) => g.id !== id);
  cache.gallery = next;
  notifyStoreChanged("gallery");
  return next;
}

// --- Orders (Admin read/update/delete; public creation goes through POST /api/orders) ---
export async function fetchOrders(force = false): Promise<OrderRequest[]> {
  return loadWithCache(
    "orders",
    async () => {
      if (!isSupabaseConfigured()) return [];
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        throw new Error(`Не удалось загрузить заявки: ${error.message}`);
      }
      return ((data as OrderRow[]) ?? []).map(mapOrderRow);
    },
    force
  );
}

export async function updateOrderStatus(
  id: string,
  status: OrderRequest["status"]
): Promise<OrderRequest[]> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();
  if (error) {
    if (/check constraint|status_check/i.test(error.message)) {
      throw new Error(
        "База пока не знает новые статусы заявок. Выполните supabase/migrations/2026-12-10_depro_changes.sql в Supabase → SQL Editor и повторите."
      );
    }
    throw new Error(`Не удалось обновить статус заявки: ${error.message}`);
  }
  const updated = mapOrderRow(data as OrderRow);
  const next = (cache.orders ?? []).map((o) => (o.id === id ? updated : o));
  cache.orders = next;
  notifyStoreChanged("orders");
  return next;
}

export async function deleteOrder(id: string): Promise<OrderRequest[]> {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) {
    throw new Error(`Не удалось удалить заявку: ${error.message}`);
  }
  const next = (cache.orders ?? []).filter((o) => o.id !== id);
  cache.orders = next;
  notifyStoreChanged("orders");
  return next;
}

// --- Admin-only: seed starter catalog & content into Supabase ---
export async function seedDatabaseFromDefaults(): Promise<void> {
  const supabase = getSupabaseBrowserClient();

  const categoryRows = CATEGORIES.map((c, idx) => toCategoryRow(c, idx + 1));
  const productRows = SEED_PRODUCTS.map(toProductRow);
  const slideRows = SEED_SLIDES.map(toHeroSlideRow);
  const postRows = SEED_BLOG_POSTS.map(toBlogPostRow);
  const reviewRows = SEED_REVIEWS.map(toReviewRow);
  const galleryRows = SEED_GALLERY.map(toGalleryRow);
  const aboutRow = toAboutRow(SEED_ABOUT);

  const results = await Promise.all([
    // Категории, уже отредактированные в админке, не перезаписываем
    supabase
      .from("categories")
      .upsert(categoryRows, { onConflict: "id", ignoreDuplicates: true }),
    supabase.from("products").upsert(productRows, { onConflict: "id" }),
    supabase.from("hero_slides").upsert(slideRows, { onConflict: "id" }),
    supabase.from("blog_posts").upsert(postRows, { onConflict: "id" }),
    supabase.from("reviews").upsert(reviewRows, { onConflict: "id" }),
    supabase.from("gallery_items").upsert(galleryRows, { onConflict: "id" }),
    supabase.from("about_content").upsert(aboutRow, { onConflict: "id" }),
  ]);

  const firstError = results.find((r) => r.error)?.error;
  if (firstError) {
    throw new Error(`Ошибка загрузки стартовых данных: ${firstError.message}`);
  }

  delete cache.categories;
  cache.products = clone(SEED_PRODUCTS);
  cache.slides = clone(SEED_SLIDES);
  cache.posts = clone(SEED_BLOG_POSTS);
  cache.reviews = clone(SEED_REVIEWS);
  cache.gallery = clone(SEED_GALLERY);
  cache.about = clone(SEED_ABOUT);

  notifyStoreChanged();
}

// --- Personal browser-local state (Cart, Favorites, Locale) ---
function readLocalCollection<T>(key: string, fallback: T): T {
  if (!hasLocalStorage()) return clone(fallback);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return clone(fallback);
    return JSON.parse(raw) as T;
  } catch {
    return clone(fallback);
  }
}

function writeLocalCollection<T>(key: string, data: T): void {
  if (!hasLocalStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
    notifyStoreChanged(key);
  } catch (err) {
    console.error("Failed to save to localStorage:", err);
    throw err;
  }
}

export function getCart(): CartItem[] {
  return readLocalCollection<CartItem[]>(LOCAL_KEYS.cart, []);
}

export function addToCart(
  productId: string,
  sizeLabel?: string,
  quantity = 1
): CartItem[] {
  const key = `${productId}::${sizeLabel ?? ""}`;
  const list = getCart();
  const existing = list.find((item) => item.key === key);
  const next = existing
    ? list.map((item) =>
        item.key === key
          ? { ...item, quantity: item.quantity + quantity }
          : item
      )
    : [...list, { key, productId, sizeLabel, quantity }];
  writeLocalCollection(LOCAL_KEYS.cart, next);
  return next;
}

export function updateCartQuantity(key: string, quantity: number): CartItem[] {
  const list = getCart();
  const next =
    quantity <= 0
      ? list.filter((item) => item.key !== key)
      : list.map((item) =>
          item.key === key ? { ...item, quantity } : item
        );
  writeLocalCollection(LOCAL_KEYS.cart, next);
  return next;
}

export function removeFromCart(key: string): CartItem[] {
  const next = getCart().filter((item) => item.key !== key);
  writeLocalCollection(LOCAL_KEYS.cart, next);
  return next;
}

export function clearCart(): CartItem[] {
  writeLocalCollection(LOCAL_KEYS.cart, []);
  return [];
}

export function getFavorites(): string[] {
  return readLocalCollection<string[]>(LOCAL_KEYS.favorites, []);
}

export function toggleFavorite(productId: string): string[] {
  const list = getFavorites();
  const exists = list.includes(productId);
  const next = exists
    ? list.filter((id) => id !== productId)
    : [productId, ...list];
  writeLocalCollection(LOCAL_KEYS.favorites, next);
  return next;
}

export function getStoredLocale(): Locale {
  if (!hasLocalStorage()) return "ru";
  const val = window.localStorage.getItem(LOCAL_KEYS.locale);
  return val === "kz" ? "kz" : "ru";
}

export function setStoredLocale(locale: Locale): void {
  if (!hasLocalStorage()) return;
  window.localStorage.setItem(LOCAL_KEYS.locale, locale);
  notifyStoreChanged(LOCAL_KEYS.locale);
}

// --- Public order submission (server route saves to Supabase + notifies Telegram) ---
export interface SubmitOrderInput {
  kind?: OrderKind;
  customerName: string;
  phone: string;
  city?: string;
  productId: string;
  productName: string;
  sizeLabel?: string;
  price: number;
  comment?: string;
  items?: OrderItem[];
  /** Ответы квиза «Мебель на заказ»: вопрос и ответ по-русски */
  answers?: { question: string; answer: string }[];
}

export async function submitOrder(input: SubmitOrderInput): Promise<string> {
  let res: Response;
  try {
    res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error("NETWORK");
  }
  const data = (await res.json().catch(() => null)) as
    | { ok?: boolean; id?: string; error?: string }
    | null;
  if (!res.ok || !data?.ok || !data.id) {
    throw new Error(data?.error || "Не удалось отправить заявку.");
  }
  return data.id;
}

/** Force-reload orders from Supabase (admin) and notify subscribers */
export async function refreshOrders(): Promise<OrderRequest[]> {
  const next = await fetchOrders(true);
  notifyStoreChanged("orders");
  return next;
}

/** Drop admin-only cached data (e.g. after sign-out) */
export function clearPrivateCache(): void {
  delete cache.orders;
  notifyStoreChanged("orders");
}

// --- Автоперевод (админка) ---
/** Переводит тексты на казахский через /api/translate; ключи — пути полей */
export async function translateToKz(
  texts: Record<string, string>,
  context: string
): Promise<Record<string, string>> {
  const { data } = await getSupabaseBrowserClient().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Сессия истекла — войдите в админ-панель заново.");
  let res: Response;
  try {
    res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ texts, context }),
    });
  } catch {
    throw new Error("Нет связи с сервером. Проверьте интернет и повторите.");
  }
  const json = (await res.json().catch(() => null)) as
    | { ok?: boolean; translations?: Record<string, string>; error?: string }
    | null;
  if (!res.ok || !json?.ok || !json.translations) {
    throw new Error(json?.error || "Не удалось выполнить перевод.");
  }
  return json.translations;
}
