"use client";

import { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { saveOrder } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

interface OrderModalProps {
  open: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  sizeLabel?: string;
  price: number;
}

export function OrderModal({
  open,
  onClose,
  productId,
  productName,
  sizeLabel,
  price,
}: OrderModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) return;

    saveOrder({
      id: `ord-${Date.now()}`,
      productId,
      productName,
      sizeLabel,
      price,
      customerName: customerName.trim(),
      phone: phone.trim(),
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
      status: "new",
    });

    setSubmitted(true);
    setCustomerName("");
    setPhone("");
    setComment("");
  };

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Оформление заявки"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Закрыть окно"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-secondary hover:bg-muted hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="space-y-4 py-4 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
            <h3 className="text-xl font-semibold text-ink">Заявка отправлена</h3>
            <p className="text-sm text-ink-secondary">
              Менеджер DEPRO HOME свяжется с вами в ближайшее время и подтвердит
              детали заказа. Заявка также сохранена в админ-панели.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="h-12 w-full rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Закрыть
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1 pr-8">
              <p className="eyebrow">Оформление заказа</p>
              <h3 className="text-xl font-semibold text-ink">{productName}</h3>
              <p className="text-sm text-ink-secondary tabular-nums">
                {sizeLabel ? `Размер: ${sizeLabel} · ` : ""}
                {formatPrice(price)}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Ваше имя *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Например, Алия"
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-ink outline-none focus:border-ink"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Телефон / WhatsApp *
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
                Комментарий
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Город доставки, нужная ткань или нестандартный размер"
                className="w-full rounded-xl border border-border bg-background p-3 text-sm text-ink outline-none focus:border-ink"
              />
            </div>

            <button
              type="submit"
              className="h-12 w-full rounded-xl bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Отправить заявку
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
