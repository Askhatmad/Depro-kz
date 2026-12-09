"use client";

import Link from "next/link";
import { HorizontalCarousel } from "@/components/ui/HorizontalCarousel";
import { useLanguage } from "@/lib/i18n";
import { CategoryId } from "@/lib/types";
import { useCategories } from "@/lib/useStoreData";

interface CategoryCarouselProps {
  activeCategory?: CategoryId | "all";
}

export function CategoryCarousel({ activeCategory }: CategoryCarouselProps) {
  const { locale, t } = useLanguage();
  const [categories] = useCategories();

  return (
    <HorizontalCarousel
      ariaLabel={t("Категории каталога", "Каталог санаттары")}
      itemCount={categories.length}
    >
      {categories.map((cat) => {
        const isRemoteDemo = cat.image.startsWith("http");
        const isActive = activeCategory === cat.id;
        const label = locale === "kz" ? cat.shortNameKz : cat.shortName;

        return (
          <Link
            key={cat.id}
            href={isActive ? "/catalog" : `/catalog/${cat.id}`}
            aria-current={isActive ? "page" : undefined}
            className={`group flex w-[152px] shrink-0 snap-start flex-col items-center justify-between gap-2.5 rounded-2xl border p-3 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-sm sm:w-[178px] sm:p-3.5 lg:w-[210px] ${
              isActive
                ? "border-primary bg-surface shadow-sm"
                : "border-transparent bg-muted hover:border-border"
            }`}
          >
            <div className="flex aspect-[5/4] w-full items-center justify-center overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image}
                alt={label}
                loading="lazy"
                className={
                  isRemoteDemo
                    ? "h-full w-full rounded-xl object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    : "h-full w-full object-contain mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                }
              />
            </div>

            <span
              className={`w-full truncate text-center text-sm font-medium transition-colors ${
                isActive
                  ? "font-semibold text-primary"
                  : "text-ink group-hover:text-accent"
              }`}
            >
              {label}
            </span>
          </Link>
        );
      })}
    </HorizontalCarousel>
  );
}
