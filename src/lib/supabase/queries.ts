import { SEED_BLOG_POSTS, SEED_PRODUCTS } from "@/lib/seed";
import type { BlogPost, Product } from "@/lib/types";
import {
  BlogPostRow,
  mapBlogPostRow,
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
