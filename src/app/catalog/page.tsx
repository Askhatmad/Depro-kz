import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog/CatalogView";

export const metadata: Metadata = {
  title: "Каталог матрасов, кроватей и мебели — DEPRO HOME",
  description:
    "Ортопедические матрасы, интерьерные кровати, диваны, кресла и домашний текстиль DEPRO в Казахстане.",
};

export default function CatalogPage() {
  return <CatalogView initialCategory="all" />;
}
