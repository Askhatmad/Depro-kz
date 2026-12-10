import { SEED_BLOG_POSTS, SEED_PRODUCTS } from "@/lib/seed";
import type { BlogPost, CategoryMeta, Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/utils";
import {
  BlogPostRow,
  CategoryRow,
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
