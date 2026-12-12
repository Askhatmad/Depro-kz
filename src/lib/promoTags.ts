import type { PromoTag } from "@/lib/types";

/** Теги на карточке товара: подписи RU/KZ */
export const PROMO_TAGS: Record<PromoTag, { label: string; labelKz: string }> = {
  promo: { label: "Акция", labelKz: "Акция" },
  sale: { label: "Распродажа", labelKz: "Жеңілдікпен сату" },
};
