"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, MessageCircle, ShoppingBag } from "lucide-react";
import { OrderModal } from "@/components/catalog/OrderModal";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { KaspiButton } from "@/components/ui/KaspiButton";
import { SEED_ABOUT, SEED_PRODUCTS } from "@/lib/seed";
import { getAbout, getProducts } from "@/lib/store";
import { useStoreData } from "@/lib/useStoreData";
import {
  formatPrice,
  getCategoryName,
  getDiscountPercent,
} from "@/lib/utils";

interface ProductDetailViewProps {
  slug: string;
}

export function ProductDetailView({ slug }: ProductDetailViewProps) {
  const [products] = useStoreData(getProducts, SEED_PRODUCTS);
  const [about] = useStoreData(getAbout, SEED_ABOUT);
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [orderOpen, setOrderOpen] = useState(false);

  const product = useMemo(
    () => products.find((p) => p.slug === slug),
    [products, slug]
  );

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 text-center md:px-8">
        <h1 className="h2-editorial">Товар не найден</h1>
        <p className="mt-2 text-ink-secondary">
          Возможно, модель была удалена или перемещена.
        </p>
        <Link
          href="/catalog"
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Вернуться в каталог</span>
        </Link>
      </div>
    );
  }

  const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : null;
  const activeSize = sizes ? sizes[selectedSizeIndex] ?? sizes[0] : null;
  const activePrice = activeSize ? activeSize.price : product.price;
  const activeOldPrice = activeSize ? activeSize.oldPrice : product.oldPrice;
  const discount = getDiscountPercent(activePrice, activeOldPrice);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 pb-28 md:px-8 md:py-14 md:pb-20">
      {/* Хлебные крошки */}
      <nav
        aria-label="Хлебные крошки"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-ink-secondary sm:text-sm"
      >
        <Link href="/" className="hover:text-ink transition-colors">
          Главная
        </Link>
        <span>/</span>
        <Link href="/catalog" className="hover:text-ink transition-colors">
          Каталог
        </Link>
        <span>/</span>
        <Link
          href={`/catalog/${product.category}`}
          className="hover:text-ink transition-colors"
        >
          {getCategoryName(product.category)}
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">{product.name}</span>
      </nav>

      {/* Основная сетка товара */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                  product.inStock
                    ? "bg-muted text-ink"
                    : "border border-border bg-surface text-ink-secondary"
                }`}
              >
                <CheckCircle2
                  className={`h-3.5 w-3.5 ${
                    product.inStock ? "text-accent" : "text-ink-secondary"
                  }`}
                />
                {product.inStock ? "В наличии" : "Под заказ · 24 часа"}
              </span>

              {product.isBestseller && (
                <span className="inline-flex items-center rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
                  Хит продаж
                </span>
              )}

              {discount !== null && (
                <span className="inline-flex items-center rounded-full bg-sale px-3 py-1 text-xs font-semibold text-white">
                  −{discount}%
                </span>
              )}
            </div>

            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink md:text-[36px]">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="text-3xl font-bold text-ink tabular-nums md:text-4xl">
                {formatPrice(activePrice)}
              </span>
              {activeOldPrice && activeOldPrice > activePrice && (
                <span className="text-lg text-ink-secondary line-through tabular-nums">
                  {formatPrice(activeOldPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Выбор размера */}
          {sizes && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">
                  Выберите размер:
                </span>
                <span className="text-xs text-ink-secondary">
                  Нестандарт за 24 ч
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size, idx) => {
                  const active = idx === selectedSizeIndex;
                  return (
                    <button
                      key={size.label}
                      type="button"
                      onClick={() => setSelectedSizeIndex(idx)}
                      className={`inline-flex h-11 items-center rounded-xl border px-4 text-sm font-medium transition-colors tabular-nums ${
                        active
                          ? "border-primary bg-primary text-white"
                          : "border-border bg-surface text-ink hover:border-ink"
                      }`}
                    >
                      {size.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Кнопки заказа / Kaspi */}
          <div className="space-y-3 pt-1">
            {product.kaspiLink ? (
              <>
                <KaspiButton href={product.kaspiLink} className="w-full" />
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setOrderOpen(true)}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-ink bg-transparent px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Заказать (скидка за наличные)</span>
                  </button>
                  <a
                    href={`https://wa.me/${about.whatsapp}?text=${encodeURIComponent(
                      `Здравствуйте! Интересует ${product.name}${
                        activeSize ? ` (${activeSize.label})` : ""
                      }`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-ink"
                  >
                    <MessageCircle className="h-4 w-4 text-accent" />
                    <span>Консультация в WhatsApp</span>
                  </a>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setOrderOpen(true)}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Заказать</span>
                </button>
                <a
                  href={`https://wa.me/${about.whatsapp}?text=${encodeURIComponent(
                    `Здравствуйте! Интересует ${product.name}${
                      activeSize ? ` (${activeSize.label})` : ""
                    }`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-ink px-6 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Спросить в WhatsApp</span>
                </a>
              </div>
            )}
          </div>

          {/* Описание */}
          <div className="space-y-2 border-t border-border pt-6">
            <p className="eyebrow">О модели</p>
            <p className="text-base leading-relaxed text-ink">
              {product.description}
            </p>
          </div>

          {/* Таблица характеристик */}
          {product.specs.length > 0 && (
            <div className="space-y-3 border-t border-border pt-6">
              <p className="eyebrow">Характеристики</p>
              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                <dl className="divide-y divide-border">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.key}
                      className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-12 sm:gap-4"
                    >
                      <dt className="text-sm text-ink-secondary sm:col-span-5">
                        {spec.key}
                      </dt>
                      <dd className="text-sm font-medium text-ink sm:col-span-7">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Похожие товары */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-border pt-14 md:mt-24 md:pt-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="eyebrow">Смотрите также</p>
              <h2 className="h2-editorial mt-1">Похожие товары</h2>
            </div>
            <Link
              href={`/catalog/${product.category}`}
              className="text-sm font-semibold text-ink hover:text-accent transition-colors"
            >
              Весь раздел →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            {activeSize && (
              <p className="truncate text-[11px] text-ink-secondary">
                {activeSize.label}
              </p>
            )}
            <p className="whitespace-nowrap text-base font-bold text-ink tabular-nums">
              {formatPrice(activePrice)}
            </p>
          </div>
          {product.kaspiLink ? (
            <KaspiButton href={product.kaspiLink} compact className="shrink-0" />
          ) : (
            <button
              type="button"
              onClick={() => setOrderOpen(true)}
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-white"
            >
              Заказать
            </button>
          )}
        </div>
      </div>

      <OrderModal
        open={orderOpen}
        onClose={() => setOrderOpen(false)}
        productId={product.id}
        productName={product.name}
        sizeLabel={activeSize?.label}
        price={activePrice}
      />
    </div>
  );
}
