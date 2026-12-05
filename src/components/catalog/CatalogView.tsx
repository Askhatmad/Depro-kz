"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { SEED_PRODUCTS } from "@/lib/seed";
import { getProducts } from "@/lib/store";
import { CategoryId } from "@/lib/types";
import { useStoreData } from "@/lib/useStoreData";
import { CATEGORIES, getCategoryMeta } from "@/lib/utils";

interface CatalogViewProps {
  initialCategory?: CategoryId | "all";
}

export function CatalogView({ initialCategory = "all" }: CatalogViewProps) {
  const [products] = useStoreData(getProducts, SEED_PRODUCTS);
  const [search, setSearch] = useState("");

  const activeMeta =
    initialCategory !== "all" ? getCategoryMeta(initialCategory) : undefined;

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk =
        initialCategory === "all" || p.category === initialCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.specs.some(
          (s) =>
            s.key.toLowerCase().includes(q) || s.value.toLowerCase().includes(q)
        )
      );
    });
  }, [products, initialCategory, search]);

  const bestsellers = useMemo(
    () => filteredProducts.filter((p) => p.isBestseller),
    [filteredProducts]
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
      <div className="mb-8 space-y-3 md:mb-10">
        <p className="eyebrow">Коллекция DEPRO HOME</p>
        <h1 className="h1-editorial">
          {activeMeta ? activeMeta.name : "Каталог мебели и матрасов"}
        </h1>
        <p className="max-w-2xl text-base text-ink-secondary">
          {activeMeta
            ? activeMeta.description
            : "Ортопедические матрасы, кровати на каркасе из натурального бруса и фанеры, а также мебель для спальни и гостиной."}
        </p>
      </div>

      {/* Фильтры категорий + поиск */}
      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Категории каталога"
        >
          <Link
            href="/catalog"
            className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
              initialCategory === "all"
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-ink hover:border-ink"
            }`}
          >
            Все ({products.length})
          </Link>
          {CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            const active = initialCategory === cat.id;
            return (
              <Link
                key={cat.id}
                href={`/catalog/${cat.id}`}
                className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-ink hover:border-ink"
                }`}
              >
                {cat.name} ({count})
              </Link>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по модели или жёсткости..."
            className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-4 text-sm text-ink outline-none focus:border-ink"
          />
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <p className="text-lg font-medium text-ink">
            По вашему запросу ничего не найдено
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Попробуйте сбросить поисковую строку или выбрать другую категорию.
          </p>
        </div>
      ) : initialCategory === "all" ? (
        <div className="space-y-14 md:space-y-20">
          {bestsellers.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-baseline justify-between border-b border-border pb-3">
                <div>
                  <p className="eyebrow">Лидеры спроса</p>
                  <h2 className="h2-editorial mt-1">Хиты продаж</h2>
                </div>
                <span className="text-sm text-ink-secondary tabular-nums">
                  {bestsellers.length} мод.
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
                {bestsellers.map((p) => (
                  <ProductCard key={`hit-${p.id}`} product={p} />
                ))}
              </div>
            </section>
          )}

          {CATEGORIES.map((cat) => {
            const catProducts = filteredProducts.filter(
              (p) => p.category === cat.id
            );
            if (catProducts.length === 0) return null;
            return (
              <section key={cat.id} className="space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <h2 className="h2-editorial">{cat.name}</h2>
                  </div>
                  <Link
                    href={`/catalog/${cat.id}`}
                    className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors tabular-nums"
                  >
                    Открыть раздел ({catProducts.length}) →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
                  {catProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {filteredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
