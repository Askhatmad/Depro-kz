import { OrderStatus } from "@/lib/types";

/** Статусы заявок в админке: порядок — как в выпадающем списке и фильтре */
export const ORDER_STATUSES: { id: OrderStatus; label: string; badge: string }[] = [
  { id: "new", label: "Новая", badge: "border-sky-300 bg-sky-50 text-sky-800" },
  { id: "in_progress", label: "В работе", badge: "border-amber-300 bg-amber-50 text-amber-800" },
  {
    id: "completed",
    label: "Выполнена успешно",
    badge: "border-emerald-300 bg-emerald-50 text-emerald-800",
  },
  {
    id: "price_rejected",
    label: "Отказ: не устроила цена",
    badge: "border-rose-300 bg-rose-50 text-rose-800",
  },
  {
    id: "declined",
    label: "Закрыта: отказ клиента",
    badge: "border-zinc-300 bg-zinc-100 text-zinc-700",
  },
];

const IDS = new Set<string>(ORDER_STATUSES.map((s) => s.id));

export function isOrderStatus(v: unknown): v is OrderStatus {
  return typeof v === "string" && IDS.has(v);
}
