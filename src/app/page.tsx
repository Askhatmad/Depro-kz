"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Factory,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { HeroSlider } from "@/components/home/HeroSlider";
import { FadeInSection } from "@/components/ui/FadeInSection";
import {
  SEED_BLOG_POSTS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SLIDES,
} from "@/lib/seed";
import { getBlogPosts, getProducts, getReviews, getSlides } from "@/lib/store";
import { useStoreData } from "@/lib/useStoreData";
import { CATEGORIES, formatDateRu } from "@/lib/utils";

const ADVANTAGES = [
  {
    icon: Factory,
    title: "Производство СТ-KZ в Алматы",
    description:
      "Полный цикл без посредников: от навивки независимых пружин до каркасов кроватей из натурального бруса и берёзовой фанеры.",
  },
  {
    icon: Clock,
    title: "Любые размеры за 24 часа",
    description:
      "Изготовим матрас по индивидуальным меркам вашей кровати за одни сутки с сохранением полной заводской гарантии.",
  },
  {
    icon: Truck,
    title: "Бесплатная доставка и сборка",
    description:
      "По Алматы — доставка и профессиональная сборка кроватей бесплатно. Бережная логистика по всему Казахстану.",
  },
  {
    icon: ShieldCheck,
    title: "Гарантия до 10 лет и хранение",
    description:
      "Честная гарантия производителя. Если ремонт ещё не окончен — бесплатно сохраним ваш заказ на нашем складе.",
  },
];

export default function HomePage() {
  const [slides] = useStoreData(getSlides, SEED_SLIDES);
  const [products] = useStoreData(getProducts, SEED_PRODUCTS);
  const [posts] = useStoreData(getBlogPosts, SEED_BLOG_POSTS);
  const [reviews] = useStoreData(getReviews, SEED_REVIEWS);

  const bestsellers = products.filter((p) => p.isBestseller).slice(0, 8);
  const latestPosts = posts.slice(0, 3);
  const topReviews = reviews.slice(0, 3);

  return (
    <div>
      <HeroSlider slides={slides} />

      {/* Хиты продаж */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 md:px-8 md:py-24">
        <FadeInSection>
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-12">
            <div className="space-y-2">
              <p className="eyebrow">Выбор покупателей</p>
              <h2 className="h2-editorial">Хиты продаж</h2>
            </div>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors"
            >
              <span>Весь каталог</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </FadeInSection>
      </section>

      {/* Плитки категорий */}
      <section className="bg-muted py-14 md:py-24">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8">
          <FadeInSection>
            <div className="mb-8 space-y-2 md:mb-12">
              <p className="eyebrow">Коллекция для спальни и дома</p>
              <h2 className="h2-editorial">Категории каталога</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
              {CATEGORIES.map((cat) => {
                const count = products.filter((p) => p.category === cat.id).length;
                return (
                  <Link
                    key={cat.id}
                    href={`/catalog/${cat.id}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="aspect-square w-full bg-muted/60 p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.image}
                        alt={cat.name}
                        loading="lazy"
                        className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-lg font-semibold text-ink">
                            {cat.name}
                          </h3>
                          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-ink-secondary tabular-nums">
                            {count}
                          </span>
                        </div>
                        <p className="text-sm text-ink-secondary line-clamp-2">
                          {cat.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                        <span>Перейти в раздел</span>
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* Преимущества */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 md:px-8 md:py-24">
        <FadeInSection>
          <div className="mb-8 space-y-2 md:mb-12">
            <p className="eyebrow">Почему DEPRO HOME</p>
            <h2 className="h2-editorial">Собственный стандарт тишины и качества</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
            {ADVANTAGES.map((adv) => {
              const Icon = adv.icon;
              return (
                <div
                  key={adv.title}
                  className="rounded-2xl border border-border bg-surface p-6 space-y-4"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-accent">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-ink">{adv.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {adv.description}
                  </p>
                </div>
              );
            })}
          </div>
        </FadeInSection>
      </section>

      {/* Превью: Советы (3 статьи) */}
      <section className="border-t border-border bg-surface py-14 md:py-24">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8">
          <FadeInSection>
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-12">
              <div className="space-y-2">
                <p className="eyebrow">Экспертиза сна</p>
                <h2 className="h2-editorial">Советы по выбору и уходу</h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors"
              >
                <span>Все статьи</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {latestPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md"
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
                  <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                    <div className="space-y-2">
                      <p className="text-xs text-ink-secondary">
                        {formatDateRu(post.publishedAt)} · {post.readTime}
                      </p>
                      <h3 className="text-lg font-semibold leading-snug text-ink group-hover:text-accent transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-sm text-ink-secondary line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                      <span>Читать статью</span>
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* Превью: Отзывы (3 отзыва) */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 md:px-8 md:py-24">
        <FadeInSection>
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-12">
            <div className="space-y-2">
              <p className="eyebrow">Опыт клиентов</p>
              <h2 className="h2-editorial">Отзывы покупателей</h2>
            </div>
            <Link
              href="/reviews"
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors"
            >
              <span>Все отзывы</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {topReviews.map((review) => (
              <div
                key={review.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-accent">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < review.rating
                            ? "fill-accent text-accent"
                            : "text-border"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-ink">
                    «{review.text}»
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-ink-secondary">
                  <span className="font-semibold text-ink">
                    {review.author} · {review.city}
                  </span>
                  <span>{formatDateRu(review.date)}</span>
                </div>
              </div>
            ))}
          </div>
        </FadeInSection>
      </section>
    </div>
  );
}
