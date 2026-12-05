"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SEED_BLOG_POSTS } from "@/lib/seed";
import { getBlogPosts } from "@/lib/store";
import { useStoreData } from "@/lib/useStoreData";
import { formatDateRu } from "@/lib/utils";

interface BlogPostViewProps {
  slug: string;
}

export function BlogPostView({ slug }: BlogPostViewProps) {
  const [posts] = useStoreData(getBlogPosts, SEED_BLOG_POSTS);
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 text-center md:px-8">
        <h1 className="h2-editorial">Статья не найдена</h1>
        <Link
          href="/blog"
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ко всем советам</span>
        </Link>
      </div>
    );
  }

  const otherPosts = posts.filter((p) => p.id !== post.id).slice(0, 3);
  const paragraphs = post.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/blog"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Все советы</span>
        </Link>

        <header className="space-y-4">
          <p className="eyebrow">
            {formatDateRu(post.publishedAt)} · {post.readTime} чтения
          </p>
          <h1 className="h1-editorial">{post.title}</h1>
          <p className="text-lg leading-relaxed text-ink-secondary">
            {post.excerpt}
          </p>
        </header>

        <div className="my-8 aspect-square max-h-[460px] w-full overflow-hidden rounded-2xl border border-border bg-muted p-4 sm:p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.image}
            alt={post.title}
            className="h-full w-full object-contain"
          />
        </div>

        <div className="space-y-5 text-base leading-relaxed text-ink">
          {paragraphs.map((para, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {para}
            </p>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-muted p-6 sm:p-8">
          <p className="eyebrow">Консультация специалиста</p>
          <h2 className="mt-2 text-xl font-semibold text-ink">
            Поможем подобрать матрас или кровать под ваши параметры
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">
            Приходите протестировать модели в шоу-руме в ТД «Саламат-1» или
            выберите подходящий размер в онлайн-каталоге.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/catalog/mattresses"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Выбрать матрас
            </Link>
            <Link
              href="/catalog/beds"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-ink px-6 text-sm font-semibold text-ink hover:bg-ink hover:text-white transition-colors"
            >
              Выбрать кровать
            </Link>
          </div>
        </div>
      </div>

      {otherPosts.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="h2-editorial mb-8">Читайте также</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {otherPosts.map((item) => (
              <Link
                key={item.id}
                href={`/blog/${item.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="space-y-2">
                  <p className="text-xs text-ink-secondary">
                    {formatDateRu(item.publishedAt)}
                  </p>
                  <h3 className="text-base font-semibold text-ink group-hover:text-accent transition-colors">
                    {item.title}
                  </h3>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <span>Читать</span>
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
