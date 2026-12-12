import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Блог о мебели и комфорте — DEPRO HOME",
  description:
    "Полезные статьи, обзоры решений для дома и практические советы по выбору и эксплуатации товаров DEPRO.",
  path: "/blog",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
