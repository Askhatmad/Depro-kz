"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";

import {
  clearCart,
  getCart,
  removeFromCart,
  submitOrder,
  updateCartQuantity,
} from "@/lib/store";
import { CartItem } from "@/lib/types";
import { useAbout, useProducts, useSiteProducts, useStoreData } from "@/lib/useStoreData";
import { formatPrice } from "@/lib/utils";

const EMPTY_CART: CartItem[] = [];

export default function CartPage() {
  const { t } = useLanguage();
  // Заявка и WhatsApp — по-русски для менеджера, на экране — на языке сайта
  const [products] = useProducts();
  const [siteProducts] = useSiteProducts();
  const displayNameOf = (id: string, fallback: string) =>
    siteProducts.find((p) => p.id === id)?.name ?? fallback;
  const [cart] = useStoreData(getCart, EMPTY_CART);
  const [about] = useAbout();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const resolvedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        const sizeObj = item.sizeLabel
          ? product.sizes?.find((s) => s.label === item.sizeLabel)
          : undefined;
        const unitPrice = sizeObj ? sizeObj.price : product.price;
        return {
          ...item,
          product,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, products]);

  const totalAmount = resolvedItems.reduce(
    (sum, item) => sum + item.lineTotal,
    0
  );
  const totalQty = resolvedItems.reduce((sum, item) => sum + item.quantity, 0);

  const whatsappSummary = useMemo(() => {
    const lines = resolvedItems.map(
      (i) =>
        `• ${i.product.name}${i.sizeLabel ? ` (${i.sizeLabel})` : ""} × ${i.quantity} = ${formatPrice(i.lineTotal)}`
    );
    return `Здравствуйте! Хочу оформить заказ:\n${lines.join("\n")}\nИтого: ${formatPrice(totalAmount)}`;
  }, [resolvedItems, totalAmount]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      submitting ||
      !customerName.trim() ||
      !phone.trim() ||
      resolvedItems.length === 0
    ) {
      return;
    }

    const combinedNames = resolvedItems
      .map(
        (i) =>
          `${i.product.name}${i.sizeLabel ? ` (${i.sizeLabel})` : ""} ×${i.quantity}`
      )
      .join(", ");

    setSubmitting(true);
    setSubmitError("");
    try {
      await submitOrder({
        productId: resolvedItems[0].product.id,
        productName: combinedNames,
        price: totalAmount,
        customerName: customerName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        comment: comment.trim(),
        items: resolvedItems.map((i) => ({
          name: i.product.name,
          sizeLabel: i.sizeLabel,
          quantity: i.quantity,
          lineTotal: i.lineTotal,
        })),
      });
      clearCart();
      setSubmitted(true);
      setCustomerName("");
      setPhone("");
      setCity("");
      setComment("");
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message !== "NETWORK"
          ? err.message
          : t(
              "Не удалось отправить заявку. Проверьте интернет и попробуйте ещё раз.",
              "Өтінімді жіберу мүмкін болмады. Интернетті тексеріп, қайталап көріңіз."
            )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
      <div className="mb-8 space-y-3 md:mb-10">
        <p className="eyebrow">{t("Заявка на покупку", "Сатып алуға өтінім")}</p>
        <h1 className="h1-editorial">{t("Корзина", "Себет")}</h1>
      </div>

      {submitted ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-4">
          <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
          <h2 className="text-2xl font-semibold text-ink">
            {t("Заявка принята", "Өтінім қабылданды")}
          </h2>
          <p className="mx-auto max-w-md text-sm text-ink-secondary">
            {t(
              "Менеджер DEPRO HOME свяжется с вами, согласует доставку (в том числе в другой город) и выставит счёт.",
              "DEPRO HOME менеджері сізбен байланысып, жеткізуді (басқа қалаға да) келісіп, шот жібереді."
            )}
          </p>
          <Link
            href="/catalog"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <span>{t("Вернуться в каталог", "Каталогқа оралу")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : resolvedItems.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-muted text-accent">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-semibold text-ink">
            {t("Ваша корзина пуста", "Себетіңіз бос")}
          </h2>
          <p className="mx-auto max-w-md text-sm text-ink-secondary">
            {t(
              "Выберите ортопедический матрас, кровать или мебель в каталоге и добавьте их в корзину.",
              "Каталогтан ортопедиялық матрас, кереует немесе жиһаз таңдап, себетке қосыңыз."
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
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {resolvedItems.map((item) => (
              <div
                key={item.key}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted p-2"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.product.images[0] || "/brand/logo-black.png"}
                      alt={displayNameOf(item.product.id, item.product.name)}
                      className="h-full w-full object-contain"
                    />
                  </Link>
                  <div className="min-w-0 space-y-1">
                    <Link
                      href={`/product/${item.product.slug}`}
                      className="block truncate text-sm font-semibold text-ink hover:text-accent sm:text-base"
                    >
                      {displayNameOf(item.product.id, item.product.name)}
                    </Link>
                    {item.sizeLabel && (
                      <p className="text-xs text-ink-secondary">
                        {t("Размер", "Өлшемі")}: {item.sizeLabel}
                      </p>
                    )}
                    <p className="text-sm font-bold text-ink tabular-nums">
                      {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-xl border border-border bg-background">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.key, item.quantity - 1)
                      }
                      aria-label={t("Уменьшить количество", "Санын азайту")}
                      className="inline-flex h-9 w-9 items-center justify-center text-ink hover:bg-muted rounded-l-xl"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.key, item.quantity + 1)
                      }
                      aria-label={t("Увеличить количество", "Санын көбейту")}
                      className="inline-flex h-9 w-9 items-center justify-center text-ink hover:bg-muted rounded-r-xl"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-bold text-ink tabular-nums sm:text-base">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    aria-label={t("Удалить из корзины", "Себеттен өшіру")}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-secondary hover:bg-muted hover:text-sale"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleCheckout}
              className="space-y-4 rounded-2xl border border-border bg-surface p-6"
            >
              <div className="flex items-baseline justify-between border-b border-border pb-4">
                <div>
                  <p className="text-xs text-ink-secondary">
                    {t("Товаров в заказе", "Тапсырыстағы тауарлар")}: {totalQty}
                  </p>
                  <p className="text-lg font-semibold text-ink">
                    {t("Итого", "Жиыны")}
                  </p>
                </div>
                <span className="text-2xl font-bold text-ink tabular-nums">
                  {formatPrice(totalAmount)}
                </span>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  {t("Ваше имя *", "Атыңыз *")}
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t("Например, Алия", "Мысалы, Әлия")}
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  {t("Телефон / WhatsApp *", "Телефон / WhatsApp *")}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 (708) 000-00-00"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  {t("Город доставки", "Жеткізу қаласы")}
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={t("Алматы, Астана, Шымкент...", "Алматы, Астана, Шымкент...")}
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  {t("Комментарий к заказу", "Тапсырысқа түсініктеме")}
                </label>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={t(
                    "Адрес доставки, желаемая ткань, удобное время звонка",
                    "Жеткізу мекенжайы, мата түсі, қоңырауға ыңғайлы уақыт"
                  )}
                  className="w-full rounded-xl border border-border bg-background p-3 text-sm text-ink outline-none focus:border-ink"
                />
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-xl border border-sale/30 bg-sale/5 p-3 text-xs font-medium text-sale"
                >
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="h-12 w-full rounded-xl bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? t("Отправка...", "Жіберілуде...")
                  : t("Оформить заявку", "Өтінім беру")}
              </button>
              <p className="text-center text-xs text-ink-secondary">
                {t(
                  "Оплата на сайте не требуется: менеджер свяжется, согласует доставку и выставит счёт.",
                  "Сайтта төлем жасаудың қажеті жоқ: менеджер хабарласып, жеткізуді келісіп, шот жібереді."
                )}
              </p>

              <a
                href={`https://wa.me/${about.whatsapp}?text=${encodeURIComponent(
                  whatsappSummary
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-ink text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t("Отправить заказ в WhatsApp", "WhatsApp арқылы жіберу")}</span>
              </a>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
