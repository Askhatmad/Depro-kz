import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog/CatalogView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Каталог матрасов, кроватей и мебели — DEPRO HOME",
  description:
    "Ортопедические матрасы, интерьерные кровати, диваны, кресла и домашний текстиль DEPRO в Казахстане.",
  path: "/catalog",
});

export default function CatalogPage() {
  return <CatalogView initialCategory="all" />;
}
