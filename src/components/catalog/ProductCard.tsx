"use client";

import Link from "next/link";
import { Product } from "@/lib/types";
import { formatPrice, getDiscountPercent } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const discount = getDiscountPercent(product.price, product.oldPrice);
  const keySpecs = product.specs.slice(0, 2);
  const mainImage = product.images[0] || "/brand/logo-black.png";

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md"
    >
      <div className="aspect-square w-full bg-muted p-3 sm:p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mainImage}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
        <div className="space-y-2">
          {(product.isBestseller || discount !== null) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {product.isBestseller && (
                <span className="inline-flex items-center rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
                  Хит
                </span>
              )}
              {discount !== null && (
                <span className="inline-flex items-center rounded-full bg-sale px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  −{discount}%
                </span>
              )}
            </div>
          )}

          <h3 className="text-sm font-semibold leading-snug text-ink sm:text-base line-clamp-2">
            {product.name}
          </h3>

          {keySpecs.length > 0 && (
            <div className="space-y-0.5 text-xs text-ink-secondary">
              {keySpecs.map((spec) => (
                <p key={spec.key} className="truncate">
                  <span className="text-ink-secondary/80">{spec.key}:</span>{" "}
                  <span className="text-ink">{spec.value}</span>
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="pt-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-base font-bold text-ink tabular-nums sm:text-lg">
              {product.sizes && product.sizes.length > 1 ? "от " : ""}
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-xs text-ink-secondary line-through tabular-nums">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
