import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Отзывы покупателей — DEPRO HOME",
  description:
    "Отзывы покупателей о матрасах, кроватях и мебели DEPRO HOME: качество, доставка и сборка по Алматы и Казахстану.",
  path: "/reviews",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
