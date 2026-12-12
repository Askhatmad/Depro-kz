import type { Metadata } from "next";
import { getBlogPostBySlugServer } from "@/lib/supabase/queries";
import { BlogPostView } from "@/components/blog/BlogPostView";
import { JsonLd } from "@/components/seo/JsonLd";
import { blogPostingSchema, breadcrumbSchema } from "@/lib/schema";
import { SEED_BLOG_POSTS } from "@/lib/seed";
import { pageMeta } from "@/lib/site";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return SEED_BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlugServer(slug);
  if (!post) {
    return {
      title: "Блог о мебели и комфорте — DEPRO HOME",
      description:
        "Статьи о выборе ортопедических матрасов, кроватей и уходе за спальным местом.",
    };
  }
  return pageMeta({
    title: post.metaTitle || `${post.title} — блог DEPRO HOME`,
    description: post.metaDescription || post.excerpt,
    path: `/blog/${encodeURIComponent(post.slug)}`,
    image: post.image,
    type: "article",
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getBlogPostBySlugServer(slug);
  return (
    <>
      {post && (
        <>
          <JsonLd data={blogPostingSchema(post)} />
          <JsonLd
            data={breadcrumbSchema([
              { name: "Главная", path: "/" },
              { name: "Блог", path: "/blog" },
              { name: post.title, path: `/blog/${encodeURIComponent(post.slug)}` },
            ])}
          />
        </>
      )}
      <BlogPostView slug={slug} />
    </>
  );
}
