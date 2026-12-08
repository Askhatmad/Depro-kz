"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { SEED_BLOG_POSTS } from "@/lib/seed";
import { getBlogPosts } from "@/lib/store";
import { useStoreData } from "@/lib/useStoreData";
import { formatDateRu } from "@/lib/utils";

export default function BlogPage() {
  const { locale, t } = useLanguage();
  const [posts] = useStoreData(getBlogPosts, SEED_BLOG_POSTS);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
      <div className="mb-10 space-y-3 md:mb-12">
        <p className="eyebrow">{t("Полезные материалы", "Пайдалы материалдар")}</p>
        <h1 className="h1-editorial">
          {t("Советы экспертов DEPRO", "DEPRO сарапшыларының кеңестері")}
        </h1>
        <p className="max-w-2xl text-base text-ink-secondary">
          {t(
            "Как подобрать жёсткость, сравнить пружинные и беспружинные системы, продлить срок службы матраса и выбрать надёжный каркас кровати.",
            "Қаттылықты қалай таңдау, серіппелі және серіппесіз жүйелерді салыстыру, матрастың қызмет ету мерзімін ұзарту және сенімді кереует қаңқасын таңдау."
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md"
          >
            <div className="aspect-square w-full bg-muted p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.image}
                alt={post.title}
                loading="lazy"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between gap-4 p-6">
              <div className="space-y-2.5">
                <p className="text-xs text-ink-secondary">
                  {formatDateRu(post.publishedAt, locale)} · {post.readTime}
                </p>
                <h2 className="text-xl font-semibold leading-snug text-ink group-hover:text-accent transition-colors">
                  {post.title}
                </h2>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {post.excerpt}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                <span>{t("Читать полностью", "Толық оқу")}</span>
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
