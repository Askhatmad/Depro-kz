"use client";

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { BestsellersCarousel } from "@/components/home/BestsellersCarousel";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { HeroSlider } from "@/components/home/HeroSlider";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { useLanguage } from "@/lib/i18n";

import { ADVANTAGE_ICONS, getAdvantages } from "@/lib/pageContent";
import {
  useReviews,
  useSiteAbout,
  useSiteBlogPosts,
  useSiteProducts,
  useSiteSlides,
} from "@/lib/useStoreData";
import { formatDateRu, getPromoProducts } from "@/lib/utils";

export function HomeView() {
  const { locale, t } = useLanguage();
  const [slides] = useSiteSlides();
  const [products] = useSiteProducts();
  const [posts] = useSiteBlogPosts();
  const [reviews] = useReviews();
  const [about] = useSiteAbout();
  const advantages = getAdvantages(about, locale);

  const bestsellers = products.filter((p) => p.isBestseller);
  const promoProducts = getPromoProducts(products);
  const latestPosts = posts.slice(0, 3);
  const topReviews = reviews.slice(0, 3);

  return (
    <div>
      <HeroSlider slides={slides} />

      {/* Категории каталога (карусель) */}
      <section className="mx-auto max-w-[1280px] px-4 pt-12 pb-6 md:px-8 md:pt-16 md:pb-8">
        <FadeInSection>
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end md:mb-8">
            <div className="space-y-1.5">
              <p className="eyebrow">
                {t("Коллекция для спальни и дома", "Жатын бөлме мен үйге арналған топтама")}
              </p>
              <h2 className="h2-editorial">
                {t("Категории каталога", "Каталог санаттары")}
              </h2>
            </div>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors"
            >
              <span>{t("Весь каталог", "Барлық каталог")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <CategoryCarousel />
        </FadeInSection>
      </section>

      {/* Хиты продаж (карусель) */}
      <section className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
        <FadeInSection>
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-10">
            <div className="space-y-2">
              <p className="eyebrow">{t("Выбор покупателей", "Сатып алушылар таңдауы")}</p>
              <h2 className="h2-editorial">{t("Хиты продаж", "Сату көшбасшылары")}</h2>
            </div>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors"
            >
              <span>{t("Смотреть все модели", "Барлық үлгілерді көру")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <BestsellersCarousel products={bestsellers} />
        </FadeInSection>
      </section>

      {/* Акции и распродажа (карусель): товары с тегом или со старой ценой */}
      {promoProducts.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
          <FadeInSection>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-10">
              <div className="space-y-2">
                <h2 className="h2-editorial">{t("Акции и распродажа", "Акциялар мен жеңілдіктер")}</h2>
                <p className="text-sm text-ink-secondary md:text-base">
                  {t(
                    "Выгодные предложения и товары со скидкой",
                    "Тиімді ұсыныстар мен жеңілдікпен тауарлар"
                  )}
                </p>
              </div>
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors"
              >
                <span>{t("Весь каталог", "Барлық каталог")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <BestsellersCarousel
              products={promoProducts}
              ariaLabel={t("Акции и распродажа", "Акциялар мен жеңілдіктер")}
            />
          </FadeInSection>
        </section>
      )}

      {/* Преимущества */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 md:px-8 md:py-24">
        <FadeInSection>
          <div className="mb-8 space-y-2 md:mb-12">
            {advantages.eyebrow && <p className="eyebrow">{advantages.eyebrow}</p>}
            {advantages.title && <h2 className="h2-editorial">{advantages.title}</h2>}
          </div>

          <div
            className={`grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 ${
              advantages.items.length % 3 === 0 && advantages.items.length % 4 !== 0
                ? "lg:grid-cols-3"
                : "lg:grid-cols-4"
            }`}
          >
            {advantages.items.map((adv) => {
              const Icon = ADVANTAGE_ICONS[adv.icon].Icon;
              return (
                <div
                  key={adv.id}
                  className="rounded-2xl border border-border bg-surface p-6 space-y-4"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-accent">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-ink">
                    {adv.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {adv.description}
                  </p>
                </div>
              );
            })}
          </div>
        </FadeInSection>
      </section>

      {/* Мебель на заказ */}
      <section className="mx-auto max-w-[1280px] px-4 pb-14 md:px-8 md:pb-24">
        <FadeInSection>
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#141414] p-6 text-white sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <p className="eyebrow" style={{ color: "#D8B994" }}>
                {t("Индивидуальное производство", "Жеке өндіріс")}
              </p>
              <h2 className="h2-editorial" style={{ color: "#fff" }}>
                {t("Мебель на заказ по вашим размерам", "Сіздің өлшеміңіз бойынша тапсырыспен жиһаз")}
              </h2>
              <p className="text-sm leading-relaxed text-white/75 md:text-base">
                {t(
                  "Кухни, шкафы, гардеробные, кровати и другая мебель по вашим размерам. Ответьте на несколько вопросов — рассчитаем стоимость и сроки бесплатно.",
                  "Ас үйлер, шкафтар, киім бөлмелері, кереуеттер және сіздің өлшемдеріңіз бойынша басқа жиһаз. Бірнеше сұраққа жауап беріңіз — құны мен мерзімін тегін есептейміз."
                )}
              </p>
            </div>
            <Link
              href="/custom"
              className="inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-ink transition-colors hover:bg-muted sm:w-auto"
            >
              <span>{t("Рассчитать заказ", "Тапсырысты есептеу")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </FadeInSection>
      </section>

      {/* Превью: Блог (3 статьи) */}
      <section className="border-t border-border bg-surface py-14 md:py-24">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8">
          <FadeInSection>
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-12">
              <div className="space-y-2">
                <h2 className="h2-editorial">
                  {t("Блог о мебели и комфорте", "Жиһаз және жайлылық туралы блог")}
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors"
              >
                <span>{t("Все статьи", "Барлық мақалалар")}</span>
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
                  <div className="aspect-video w-full shrink-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.image}
                      alt={post.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                    <div className="space-y-2">
                      <p className="text-xs text-ink-secondary">
                        {formatDateRu(post.publishedAt, locale)} · {post.readTime}
                      </p>
                      <h3 className="text-lg font-semibold leading-snug text-ink group-hover:text-accent transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-sm text-ink-secondary line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                      <span>{t("Читать статью", "Мақаланы оқу")}</span>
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
              <p className="eyebrow">{t("Опыт клиентов", "Клиенттер тәжірибесі")}</p>
              <h2 className="h2-editorial">{t("Отзывы покупателей", "Сатып алушылар пікірлері")}</h2>
            </div>
            <Link
              href="/reviews"
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors"
            >
              <span>{t("Все отзывы", "Барлық пікірлер")}</span>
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
                  <span>{formatDateRu(review.date, locale)}</span>
                </div>
              </div>
            ))}
          </div>
        </FadeInSection>
      </section>
    </div>
  );
}
