"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "./i18n";
import {
  localizeAbout,
  localizeGalleryItem,
  localizePost,
  localizeProduct,
  localizeSlide,
} from "./translations";
import {
  SEED_ABOUT,
  SEED_BLOG_POSTS,
  SEED_GALLERY,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SLIDES,
} from "./seed";
import {
  fetchAbout,
  fetchBlogPosts,
  fetchCategories,
  fetchGallery,
  fetchOrders,
  fetchProducts,
  fetchReviews,
  fetchSlides,
  getCachedCollection,
  STORE_EVENT,
  StoreCollectionKey,
} from "./store";
import {
  AboutContent,
  BlogPost,
  CategoryMeta,
  GalleryItem,
  HeroSlide,
  Locale,
  OrderRequest,
  Product,
  Review,
} from "./types";
import { CATEGORIES } from "./utils";

/** Hook for synchronous browser-local collections (cart, favorites) */
export function useStoreData<T>(getter: () => T, initial: T): [T, boolean] {
  const [data, setData] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      setData(getter());
      setHydrated(true);
    };
    sync();

    const onStorage = () => sync();
    window.addEventListener(STORE_EVENT, onStorage);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(STORE_EVENT, onStorage);
      window.removeEventListener("storage", onStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [data, hydrated];
}

/** Hook for async Supabase-backed collections with in-memory cache and live STORE_EVENT updates */
export function useSupabaseData<T>(
  key: StoreCollectionKey,
  fetcher: (force?: boolean) => Promise<T>,
  initial: T
): [T, boolean, string | null] {
  const [data, setData] = useState<T>(
    () => getCachedCollection<T>(key) ?? initial
  );
  const [loaded, setLoaded] = useState(() => getCachedCollection<T>(key) !== undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async (force = false) => {
      try {
        const result = await fetcher(force);
        if (!active) return;
        setData(result);
        setError(null);
        setLoaded(true);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Ошибка загрузки данных."
        );
        setLoaded(true);
      }
    };

    // Returns the cached value immediately if present, otherwise fetches once (deduplicated)
    void load(false);

    const onStoreEvent = (event: Event) => {
      const detailKey = (event as CustomEvent<{ key?: string }>).detail?.key;
      if (detailKey && detailKey !== key) return;
      const latest = getCachedCollection<T>(key);
      if (latest !== undefined) {
        setData(latest);
        setLoaded(true);
      } else {
        void load(true);
      }
    };

    window.addEventListener(STORE_EVENT, onStoreEvent);
    return () => {
      active = false;
      window.removeEventListener(STORE_EVENT, onStoreEvent);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [data, loaded, error];
}

const EMPTY_ORDERS: OrderRequest[] = [];

export const useCategories = () =>
  useSupabaseData<CategoryMeta[]>("categories", fetchCategories, CATEGORIES);
export const useProducts = () =>
  useSupabaseData<Product[]>("products", fetchProducts, SEED_PRODUCTS);
export const useSlides = () =>
  useSupabaseData<HeroSlide[]>("slides", fetchSlides, SEED_SLIDES);
export const useBlogPosts = () =>
  useSupabaseData<BlogPost[]>("posts", fetchBlogPosts, SEED_BLOG_POSTS);
export const useAbout = () =>
  useSupabaseData<AboutContent>("about", fetchAbout, SEED_ABOUT);
export const useReviews = () =>
  useSupabaseData<Review[]>("reviews", fetchReviews, SEED_REVIEWS);
export const useGallery = () =>
  useSupabaseData<GalleryItem[]>("gallery", fetchGallery, SEED_GALLERY);
export const useOrders = () =>
  useSupabaseData<OrderRequest[]>("orders", fetchOrders, EMPTY_ORDERS);

/* ---------- Данные для витрины с учётом языка ----------
 * Подставляют казахский перевод из админки, если выбран KZ.
 * В админке используйте обычные хуки выше — там нужен исходный русский текст. */
function useLocalized<T>(
  [data, loaded, error]: [T, boolean, string | null],
  localize: (value: T, locale: Locale) => T
): [T, boolean, string | null] {
  const { locale } = useLanguage();
  const localized = useMemo(() => localize(data, locale), [data, locale, localize]);
  return [localized, loaded, error];
}

const mapProducts = (list: Product[], locale: Locale) =>
  locale === "kz" ? list.map((p) => localizeProduct(p, locale)) : list;
const mapSlides = (list: HeroSlide[], locale: Locale) =>
  locale === "kz" ? list.map((s) => localizeSlide(s, locale)) : list;
const mapPosts = (list: BlogPost[], locale: Locale) =>
  locale === "kz" ? list.map((p) => localizePost(p, locale)) : list;
const mapGallery = (list: GalleryItem[], locale: Locale) =>
  locale === "kz" ? list.map((g) => localizeGalleryItem(g, locale)) : list;

export const useSiteProducts = () => useLocalized(useProducts(), mapProducts);
export const useSiteSlides = () => useLocalized(useSlides(), mapSlides);
export const useSiteBlogPosts = () => useLocalized(useBlogPosts(), mapPosts);
export const useSiteGallery = () => useLocalized(useGallery(), mapGallery);
export const useSiteAbout = () => useLocalized(useAbout(), localizeAbout);
