"use client";

import { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { submitOrder } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

interface OrderModalProps {
  open: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  /** Название для заявки менеджеру (по-русски); по умолчанию productName */
  orderName?: string;
  sizeLabel?: string;
  price: number;
}

export function OrderModal({
  open,
  onClose,
  productId,
  productName,
  orderName,
  sizeLabel,
  price,
}: OrderModalProps) {
  const { t } = useLanguage();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !customerName.trim() || !phone.trim()) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      await submitOrder({
        productId,
        productName: orderName ?? productName,
        sizeLabel,
        price,
        customerName: customerName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        comment: comment.trim(),
      });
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

  const handleClose = () => {
    if (submitting) return;
    setSubmitted(false);
    setSubmitError("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t("Оформление заявки", "Өтінімді рәсімдеу")}
    >
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl">
        <button
          type="button"
          onClick={handleClose}
          aria-label={t("Закрыть окно", "Терезені жабу")}
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-secondary hover:bg-muted hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="space-y-4 py-4 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
            <h3 className="text-xl font-semibold text-ink">
              {t("Заявка принята", "Өтінім қабылданды")}
            </h3>
            <p className="text-sm text-ink-secondary">
              {t(
                "Менеджер DEPRO HOME свяжется с вами, согласует доставку и выставит счёт.",
                "DEPRO HOME менеджері сізбен байланысып, жеткізуді келісіп, шот жібереді."
              )}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="h-12 w-full rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              {t("Закрыть", "Жабу")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1 pr-8">
              <p className="eyebrow">{t("Заявка на покупку", "Сатып алуға өтінім")}</p>
              <h3 className="text-xl font-semibold text-ink">{productName}</h3>
              <p className="text-sm text-ink-secondary tabular-nums">
                {sizeLabel ? `${t("Размер", "Өлшемі")}: ${sizeLabel} · ` : ""}
                {formatPrice(price)}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                {t("Ваше имя *", "Атыңыз *")}
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={t("Например, Алия", "Мысалы, Әлия")}
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-ink outline-none focus:border-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                {t("Телефон / WhatsApp *", "Телефон / WhatsApp *")}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+7 (708) 000-00-00"
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-ink outline-none focus:border-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                {t("Город доставки", "Жеткізу қаласы")}
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={t("Алматы, Астана, Шымкент...", "Алматы, Астана, Шымкент...")}
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-ink outline-none focus:border-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                {t("Комментарий", "Түсініктеме")}
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t(
                  "Нужная ткань, нестандартный размер, удобное время звонка",
                  "Қажетті мата, стандарттан тыс өлшем, қоңырауға ыңғайлы уақыт"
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
              className="h-12 w-full rounded-xl bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? t("Отправка...", "Жіберілуде...")
                : t("Отправить заявку", "Өтінім жіберу")}
            </button>
            <p className="text-center text-xs text-ink-secondary">
              {t(
                "Оплата на сайте не требуется: менеджер согласует доставку и выставит счёт.",
                "Сайтта төлем жасаудың қажеті жоқ: менеджер жеткізуді келісіп, шот жібереді."
              )}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
