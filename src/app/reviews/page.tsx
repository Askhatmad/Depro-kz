"use client";

import { Star } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { SEED_REVIEWS } from "@/lib/seed";
import { getReviews } from "@/lib/store";
import { useStoreData } from "@/lib/useStoreData";
import { formatDateRu } from "@/lib/utils";

export default function ReviewsPage() {
  const { locale, t } = useLanguage();
  const [reviews] = useStoreData(getReviews, SEED_REVIEWS);

  const average =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        ).toFixed(1)
      : "5.0";

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div className="space-y-3">
          <p className="eyebrow">{t("Доверие клиентов", "Клиенттер сенімі")}</p>
          <h1 className="h1-editorial">
            {t("Отзывы о DEPRO HOME", "DEPRO HOME туралы пікірлер")}
          </h1>
          <p className="max-w-2xl text-base text-ink-secondary">
            {t(
              "Реальные впечатления покупателей из Алматы, Астаны, Шымкента и других городов Казахстана.",
              "Алматы, Астана, Шымкент және Қазақстанның басқа қалаларындағы сатып алушылардың шынайы әсерлері."
            )}
          </p>
        </div>

        <div className="inline-flex items-center gap-4 rounded-2xl border border-border bg-surface px-5 py-4">
          <div className="text-3xl font-bold text-ink tabular-nums">
            {average}
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-0.5 text-accent">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-accent text-accent" />
              ))}
            </div>
            <p className="text-xs text-ink-secondary tabular-nums">
              {t(
                `На основе ${reviews.length} отзывов`,
                `${reviews.length} пікір негізінде`
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-surface p-6"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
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
                <span className="text-xs text-ink-secondary">
                  {formatDateRu(review.date, locale)}
                </span>
              </div>
              <p className="text-base leading-relaxed text-ink">
                «{review.text}»
              </p>
            </div>

            <div className="border-t border-border pt-4">
              <p className="text-sm font-semibold text-ink">{review.author}</p>
              <p className="text-xs text-ink-secondary">{review.city}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
