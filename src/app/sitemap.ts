import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import {
  listBlogPostsServer,
  listCategoriesServer,
  listProductsServer,
} from "@/lib/supabase/queries";

// Товары и статьи добавляются в админке — карта сайта обновляется раз в час
export const revalidate = 3600;

function date(value?: string): Date | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, posts] = await Promise.all([
    listCategoriesServer(),
    listProductsServer(),
    listBlogPostsServer(),
  ]);

  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/catalog"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/custom"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/blog"), changeFrequency: "weekly", priority: 0.6 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/contacts"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/reviews"), changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/gallery"), changeFrequency: "monthly", priority: 0.4 },
  ];

  return [
    ...pages,
    ...categories.map((c) => ({
      url: absoluteUrl(`/catalog/${encodeURIComponent(c.id)}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: absoluteUrl(`/product/${encodeURIComponent(p.slug)}`),
      lastModified: date(p.createdAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images: p.images.slice(0, 1).map((img) => absoluteUrl(img)),
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${encodeURIComponent(post.slug)}`),
      lastModified: date(post.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.5,
      images: post.image ? [absoluteUrl(post.image)] : undefined,
    })),
  ];
}
