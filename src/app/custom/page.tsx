import type { Metadata } from "next";
import { CustomFurnitureView } from "@/components/custom/CustomFurnitureView";

export const metadata: Metadata = {
  title: "Мебель на заказ — DEPRO HOME",
  description:
    "Кровати, матрасы, диваны и кресла по индивидуальным размерам. Собственное производство в Алматы, заводская гарантия, доставка по Казахстану.",
};

export default function CustomFurniturePage() {
  return <CustomFurnitureView />;
}
