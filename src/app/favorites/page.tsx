"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { useLanguage } from "@/lib/i18n";
import { SEED_PRODUCTS } from "@/lib/seed";
import { getFavorites, getProducts } from "@/lib/store";
import { useStoreData } from "@/lib/useStoreData";

const EMPTY_FAVS: string[] = [];

export default function FavoritesPage() {
  const { t } = useLanguage();
  const [products] = useStoreData(getProducts, SEED_PRODUCTS);
  const [favorites] = useStoreData(getFavorites, EMPTY_FAVS);

  const favProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
      <div className="mb-8 space-y-3 md:mb-10">
        <p className="eyebrow">{t("Ваш выбор", "Сіздің таңдауыңыз")}</p>
        <h1 className="h1-editorial">{t("Избранное", "Таңдаулылар")}</h1>
        <p className="max-w-2xl text-base text-ink-secondary">
          {t(
            "Сохранённые модели матрасов, кроватей и мебели для быстрого сравнения.",
            "Жылдам салыстыру үшін сақталған матрас, кереует және жиһаз үлгілері."
          )}
        </p>
      </div>

      {favProducts.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-muted text-accent">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-semibold text-ink">
            {t("В избранном пока пусто", "Таңдаулылар тізімі бос")}
          </h2>
          <p className="mx-auto max-w-md text-sm text-ink-secondary">
            {t(
              "Нажмите на сердечко на карточке любого товара, чтобы сохранить понравившуюся модель.",
              "Ұнаған үлгіні сақтау үшін кез келген тауар картасындағы жүрекше белгісін басыңыз."
            )}
          </p>
          <Link
            href="/catalog"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <span>{t("Перейти в каталог", "Каталогқа өту")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {favProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
