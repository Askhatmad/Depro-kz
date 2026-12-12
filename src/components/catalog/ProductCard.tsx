"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Heart, ShoppingBag } from "lucide-react";
import {
  translateProductName,
  translateSpecKey,
  translateSpecValue,
  useLanguage,
} from "@/lib/i18n";
import { addToCart, getFavorites, toggleFavorite } from "@/lib/store";
import { Product } from "@/lib/types";
import { useStoreData } from "@/lib/useStoreData";
import {
  formatPrice,
  getDiscountPercent,
  getProductCardSpecs,
} from "@/lib/utils";
import { PROMO_TAGS } from "@/lib/promoTags";

interface ProductCardProps {
  product: Product;
  className?: string;
}

const EMPTY_FAVS: string[] = [];

export function ProductCard({ product, className = "" }: ProductCardProps) {
  const { locale, t } = useLanguage();
  const [favorites] = useStoreData(getFavorites, EMPTY_FAVS);
  const [justAdded, setJustAdded] = useState(false);

  const isFav = favorites.includes(product.id);
  const discount = getDiscountPercent(product.price, product.oldPrice);
  const keySpecs = getProductCardSpecs(product);
  const mainImage = product.images[0] || "/brand/logo-black.png";
  const displayName = translateProductName(product.name, locale);
  const hasMultiSizes = Boolean(product.sizes && product.sizes.length > 1);

  const handleToggleFavorite = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product.id);
  };

  const handleQuickAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.id, product.sizes?.[0]?.label, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <Link
      href={`/product/${product.slug}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md ${className}`}
    >
      {/* Фото в карточке — фиксированно вертикальное 3:4, заполняет рамку целиком */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mainImage}
          alt={displayName}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />

        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={
            isFav
              ? t("Убрать из избранного", "Таңдаулылардан өшіру")
              : t("Добавить в избранное", "Таңдаулыларға қосу")
          }
          aria-pressed={isFav}
          className={`absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
            isFav
              ? "border-accent bg-accent text-white shadow-xs"
              : "border-border/80 bg-surface/90 text-ink-secondary hover:border-ink hover:text-ink"
          }`}
        >
          <Heart className={`h-4 w-4 ${isFav ? "fill-white" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2 p-3 sm:p-3.5">
        <div className="space-y-1.5">
          {(product.isBestseller || product.promoTag || discount !== null) && (
            <div className="flex flex-wrap items-center gap-1">
              {product.isBestseller && (
                <span className="inline-flex items-center rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
                  {t("Хит", "Хит")}
                </span>
              )}
              {product.promoTag && (
                <span className="inline-flex items-center rounded-full bg-sale/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sale">
                  {t(PROMO_TAGS[product.promoTag].label, PROMO_TAGS[product.promoTag].labelKz)}
                </span>
              )}
              {discount !== null && (
                <span className="inline-flex items-center rounded-full bg-sale px-2 py-0.5 text-[10px] font-semibold text-white">
                  −{discount}%
                </span>
              )}
            </div>
          )}

          <h3 className="text-sm font-semibold leading-snug text-ink line-clamp-2">
            {displayName}
          </h3>

          {keySpecs.length > 0 && (
            <dl className="space-y-0.5 text-[11px] leading-snug text-ink-secondary sm:text-xs">
              {keySpecs.map((spec) => (
                <div key={spec.key} className="truncate">
                  <dt className="inline text-ink-secondary/85">
                    {translateSpecKey(spec.key, locale)}:
                  </dt>{" "}
                  <dd className="inline font-medium text-ink">
                    {translateSpecValue(spec.value, locale)}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
            <span className="text-sm font-bold text-ink tabular-nums sm:text-base">
              {hasMultiSizes && locale === "ru" ? "от " : ""}
              {formatPrice(product.price)}
              {hasMultiSizes && locale === "kz" ? " бастап" : ""}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-[11px] text-ink-secondary line-through tabular-nums sm:text-xs">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAddToCart}
            aria-label={t("Добавить в корзину", "Себетке қосу")}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              justAdded
                ? "border-primary bg-primary text-white"
                : "border-border bg-background text-ink hover:border-ink hover:bg-muted"
            }`}
          >
            {justAdded ? (
              <Check className="h-4 w-4" />
            ) : (
              <ShoppingBag className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </Link>
  );
}
