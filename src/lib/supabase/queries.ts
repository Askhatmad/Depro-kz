import { SEED_ABOUT, SEED_BLOG_POSTS, SEED_PRODUCTS } from "@/lib/seed";
import type { AboutContent, BlogPost, CategoryMeta, Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/utils";
import {
  AboutContentRow,
  BlogPostRow,
  CategoryRow,
  mapAboutRow,
  mapBlogPostRow,
  mapCategoryRow,
  mapProductRow,
  ProductRow,
} from "./mappers";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "./server";

/** Товар по slug из Supabase с fallback на стартовые данные (для generateMetadata) */
export async function getProductBySlugServer(slug: string): Promise<Product | undefined> {
  if (isSupabaseServerConfigured()) {
    try {
      const { data, error } = await createSupabaseServerClient()
        .from("products")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (!error && data) return mapProductRow(data as ProductRow);
    } catch {
      // fallback ниже
    }
  }
  return SEED_PRODUCTS.find((p) => p.slug === slug);
}

/** Статья по slug из Supabase с fallback на стартовые данные (для generateMetadata) */
export async function getBlogPostBySlugServer(slug: string): Promise<BlogPost | undefined> {
  if (isSupabaseServerConfigured()) {
    try {
      const { data, error } = await createSupabaseServerClient()
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (!error && data) return mapBlogPostRow(data as BlogPostRow);
    } catch {
      // fallback ниже
    }
  }
  return SEED_BLOG_POSTS.find((p) => p.slug === slug);
}

/** Категория по id из Supabase с fallback на стартовый список (страница /catalog/[category]) */
export async function getCategoryByIdServer(id: string): Promise<CategoryMeta | undefined> {
  if (isSupabaseServerConfigured()) {
    try {
      const { data, error } = await createSupabaseServerClient()
        .from("categories")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (!error && data) return mapCategoryRow(data as CategoryRow);
      if (!error && !data) {
        // Таблица доступна, но категории нет: если таблица пуста — работаем по стартовому списку
        const { count } = await createSupabaseServerClient()
          .from("categories")
          .select("id", { count: "exact", head: true });
        if ((count ?? 0) > 0) return undefined;
      }
    } catch {
      // fallback ниже
    }
  }
  return CATEGORIES.find((c) => c.id === id);
}

/* ---------- Списки для карты сайта и schema.org ---------- */

async function listServer<Row, T>(
  table: string,
  map: (row: Row) => T,
  fallback: T[],
  orderBy?: string
): Promise<T[]> {
  if (isSupabaseServerConfigured()) {
    try {
      let query = createSupabaseServerClient().from(table).select("*");
      if (orderBy) query = query.order(orderBy, { ascending: true });
      const { data, error } = await query;
      // Пустая таблица — сайт работает на стартовых данных, их и отдаём
      if (!error && data) return data.length > 0 ? (data as Row[]).map(map) : fallback;
    } catch {
      // fallback ниже
    }
  }
  return fallback;
}

export function listProductsServer(): Promise<Product[]> {
  return listServer<ProductRow, Product>("products", mapProductRow, SEED_PRODUCTS);
}

export function listBlogPostsServer(): Promise<BlogPost[]> {
  return listServer<BlogPostRow, BlogPost>("blog_posts", mapBlogPostRow, SEED_BLOG_POSTS);
}

export function listCategoriesServer(): Promise<CategoryMeta[]> {
  return listServer<CategoryRow, CategoryMeta>("categories", mapCategoryRow, CATEGORIES, "sort_order");
}

/** Контакты и шоурумы компании (для schema.org) */
export async function getAboutServer(): Promise<AboutContent> {
  if (isSupabaseServerConfigured()) {
    try {
      const { data, error } = await createSupabaseServerClient()
        .from("about_content")
        .select("*")
        .eq("id", "main")
        .maybeSingle();
      if (!error && data) return mapAboutRow(data as AboutContentRow);
    } catch {
      // fallback ниже
    }
  }
  return SEED_ABOUT;
}
