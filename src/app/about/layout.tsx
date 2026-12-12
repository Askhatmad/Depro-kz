import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "О компании — фабрика DEPRO HOME в Алматы",
  description:
    "DEPRO HOME — фабрика полного цикла в Алматы: ортопедические матрасы, интерьерные кровати и мебель на заказ. Материалы, гарантия до 10 лет, производство по стандартам СТ-KZ.",
  path: "/about",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
