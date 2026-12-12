"use client";

import { ProductCard } from "@/components/catalog/ProductCard";
import { HorizontalCarousel } from "@/components/ui/HorizontalCarousel";
import { useLanguage } from "@/lib/i18n";
import { Product } from "@/lib/types";

interface BestsellersCarouselProps {
  products: Product[];
  ariaLabel?: string;
}

export function BestsellersCarousel({ products, ariaLabel }: BestsellersCarouselProps) {
  const { t } = useLanguage();
  if (products.length === 0) return null;

  return (
    <HorizontalCarousel
      ariaLabel={ariaLabel ?? t("Хиты продаж", "Сату көшбасшылары")}
      itemCount={products.length}
    >
      {products.map((product) => (
        <div
          key={product.id}
          className="w-[172px] shrink-0 snap-start sm:w-[208px] md:w-[228px] lg:w-[244px]"
        >
          <ProductCard product={product} className="h-full" />
        </div>
      ))}
    </HorizontalCarousel>
  );
}
