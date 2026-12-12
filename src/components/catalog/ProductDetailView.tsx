"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Heart,
  MessageCircle,
  Send,
  ShoppingBag,
} from "lucide-react";
import { OrderModal } from "@/components/catalog/OrderModal";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import {
  translateProductName,
  translateSpecKey,
  translateSpecValue,
  useLanguage,
} from "@/lib/i18n";

import { addToCart, getFavorites, toggleFavorite } from "@/lib/store";
import {
  useAbout,
  useProducts,
  useSiteProducts,
  useStoreData,
} from "@/lib/useStoreData";
import {
  formatPrice,
  getCategoryName,
  getDiscountPercent,
} from "@/lib/utils";
import { PROMO_TAGS } from "@/lib/promoTags";

interface ProductDetailViewProps {
  slug: string;
}

const EMPTY_FAVS: string[] = [];

export function ProductDetailView({ slug }: ProductDetailViewProps) {
  const { locale, t } = useLanguage();
  const [products] = useSiteProducts();
  // Исходные (русские) данные — для заявки менеджеру
  const [rawProducts] = useProducts();
  const [about] = useAbout();
  const [favorites] = useStoreData(getFavorites, EMPTY_FAVS);
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [orderOpen, setOrderOpen] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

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
        <h1 className="h2-editorial">
          {t("Товар не найден", "Тауар табылмады")}
        </h1>
        <p className="mt-2 text-ink-secondary">
          {t(
            "Возможно, модель была удалена или перемещена.",
            "Мүмкін, үлгі өшірілген немесе орны ауыстырылған."
          )}
        </p>
        <Link
          href="/catalog"
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("Вернуться в каталог", "Каталогқа оралу")}</span>
        </Link>
      </div>
    );
  }

  const displayName = translateProductName(product.name, locale);
  const isFav = favorites.includes(product.id);
  const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : null;
  const activeSize = sizes ? sizes[selectedSizeIndex] ?? sizes[0] : null;
  const activePrice = activeSize ? activeSize.price : product.price;
  const activeOldPrice = activeSize ? activeSize.oldPrice : product.oldPrice;
  const discount = getDiscountPercent(activePrice, activeOldPrice);

  // Сообщение в WhatsApp — по-русски, чтобы менеджеру было удобно
  const ruName = rawProducts.find((p) => p.id === product.id)?.name ?? product.name;
  const whatsappText = [
    `Здравствуйте! Хочу заказать: ${ruName}`,
    activeSize ? `Размер: ${activeSize.label}` : "",
    `Цена: ${formatPrice(activePrice)}`,
  ]
    .filter(Boolean)
    .join("\n");
  const whatsappHref = `https://wa.me/${about.whatsapp}?text=${encodeURIComponent(whatsappText)}`;

  const handleAddToCart = () => {
    addToCart(product.id, activeSize?.label, 1);
    setAddedToCart(true);
    window.setTimeout(() => setAddedToCart(false), 1800);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 pb-28 md:px-8 md:py-14 md:pb-20">
      {/* Хлебные крошки */}
      <nav
        aria-label={t("Хлебные крошки", "Навигация тізбегі")}
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-ink-secondary sm:text-sm"
      >
        <Link href="/" className="hover:text-ink transition-colors">
          {t("Главная", "Басты бет")}
        </Link>
        <span>/</span>
        <Link href="/catalog" className="hover:text-ink transition-colors">
          {t("Каталог", "Каталог")}
        </Link>
        <span>/</span>
        <Link
          href={`/catalog/${product.category}`}
          className="hover:text-ink transition-colors"
        >
          {getCategoryName(product.category, locale)}
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">{displayName}</span>
      </nav>

      {/* Основная сетка товара */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={displayName} />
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
                {product.inStock
                  ? t("В наличии", "Қоймада бар")
                  : t("Под заказ · 24 часа", "Тапсырыспен · 24 сағат")}
              </span>

              {product.isBestseller && (
                <span className="inline-flex items-center rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
                  {t("Хит продаж", "Сату көшбасшысы")}
                </span>
              )}

              {product.promoTag && (
                <span className="inline-flex items-center rounded-full bg-sale/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sale">
                  {t(PROMO_TAGS[product.promoTag].label, PROMO_TAGS[product.promoTag].labelKz)}
                </span>
              )}

              {discount !== null && (
                <span className="inline-flex items-center rounded-full bg-sale px-3 py-1 text-xs font-semibold text-white">
                  −{discount}%
                </span>
              )}
            </div>

            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink md:text-[36px]">
              {displayName}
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
                  {t("Выберите размер:", "Өлшемін таңдаңыз:")}
                </span>
                <span className="text-xs text-ink-secondary">
                  {t("Нестандарт за 24 ч", "Стандарттан тыс — 24 сағ")}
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

          {/* Кнопки: Корзина, Избранное, Заявка (Telegram), WhatsApp */}
          <div className="space-y-3 pt-1">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={handleAddToCart}
                className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors ${
                  addedToCart
                    ? "bg-accent text-white"
                    : "bg-primary text-white hover:bg-primary-hover"
                }`}
              >
                {addedToCart ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{t("Добавлено в корзину", "Себетке қосылды")}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <span>{t("В корзину", "Себетке қосу")}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                aria-label={
                  isFav
                    ? t("Убрать из избранного", "Таңдаулылардан өшіру")
                    : t("Добавить в избранное", "Таңдаулыларға қосу")
                }
                aria-pressed={isFav}
                className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                  isFav
                    ? "border-accent bg-accent text-white"
                    : "border-border bg-surface text-ink hover:border-ink"
                }`}
              >
                <Heart className={`h-5 w-5 ${isFav ? "fill-white" : ""}`} />
              </button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setOrderOpen(true)}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-ink bg-transparent px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
              >
                <Send className="h-4 w-4" />
                <span>{t("Оставить заявку", "Өтінім қалдыру")}</span>
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-ink"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t("Заказать в WhatsApp", "WhatsApp арқылы тапсырыс")}</span>
              </a>
            </div>

            {addedToCart && (
              <Link
                href="/cart"
                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border bg-surface px-5 text-sm font-semibold text-ink hover:border-ink"
              >
                {t("Перейти в корзину →", "Себетке өту →")}
              </Link>
            )}

            <p className="text-xs leading-relaxed text-ink-secondary">
              {t(
                "Оплата на сайте не производится: после заявки менеджер свяжется с вами, уточнит детали, доставку и способ оплаты.",
                "Сайтта төлем жасалмайды: өтінімнен кейін менеджер сізбен байланысып, мәліметтерді, жеткізуді және төлем тәсілін нақтылайды."
              )}
            </p>
          </div>

          {/* Описание */}
          <div className="space-y-2 border-t border-border pt-6">
            <p className="eyebrow">{t("О модели", "Үлгі туралы")}</p>
            <p className="text-base leading-relaxed text-ink">
              {product.description}
            </p>
          </div>

          {/* Таблица характеристик */}
          {product.specs.length > 0 && (
            <div className="space-y-3 border-t border-border pt-6">
              <p className="eyebrow">{t("Характеристики", "Сипаттамалары")}</p>
              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                <dl className="divide-y divide-border">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.key}
                      className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-12 sm:gap-4"
                    >
                      <dt className="text-sm text-ink-secondary sm:col-span-5">
                        {translateSpecKey(spec.key, locale)}
                      </dt>
                      <dd className="text-sm font-medium text-ink sm:col-span-7">
                        {translateSpecValue(spec.value, locale)}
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
              <p className="eyebrow">{t("Смотрите также", "Сондай-ақ қараңыз")}</p>
              <h2 className="h2-editorial mt-1">
                {t("Похожие товары", "Ұқсас тауарлар")}
              </h2>
            </div>
            <Link
              href={`/catalog/${product.category}`}
              className="text-sm font-semibold text-ink hover:text-accent transition-colors"
            >
              {t("Весь раздел →", "Бөлімнің барлығы →")}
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
        <div className="flex items-center justify-between gap-2.5">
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              aria-label={t("Избранное", "Таңдаулылар")}
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                isFav
                  ? "border-accent bg-accent text-white"
                  : "border-border bg-surface text-ink"
              }`}
            >
              <Heart className={`h-4.5 w-4.5 ${isFav ? "fill-white" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handleAddToCart}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-white"
            >
              {addedToCart ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{t("В корзине", "Себетте")}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  <span>{t("В корзину", "Себетке")}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <OrderModal
        open={orderOpen}
        onClose={() => setOrderOpen(false)}
        productId={product.id}
        productName={displayName}
        orderName={ruName}
        sizeLabel={activeSize?.label}
        price={activePrice}
      />
    </div>
  );
}
