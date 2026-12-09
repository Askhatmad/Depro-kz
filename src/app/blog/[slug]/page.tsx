import type { Metadata } from "next";
import { getBlogPostBySlugServer } from "@/lib/supabase/queries";
import { BlogPostView } from "@/components/blog/BlogPostView";
import { SEED_BLOG_POSTS } from "@/lib/seed";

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
      title: "Советы экспертов — DEPRO HOME",
      description:
        "Статьи о выборе ортопедических матрасов, кроватей и уходе за спальным местом.",
    };
  }
  return {
    title: post.metaTitle,
    description: post.metaDescription,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  return <BlogPostView slug={slug} />;
}
