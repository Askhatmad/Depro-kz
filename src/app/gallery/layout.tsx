import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Галерея работ — DEPRO HOME",
  description:
    "Фото реализованных проектов DEPRO HOME: кровати, матрасы и мебель на заказ в домах наших клиентов.",
  path: "/gallery",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
