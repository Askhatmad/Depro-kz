import type { Metadata } from "next";
import { CustomFurnitureView } from "@/components/custom/CustomFurnitureView";

export const metadata: Metadata = {
  title: "Мебель на заказ — DEPRO HOME",
  description:
    "Кухни, шкафы, гардеробные и кровати по индивидуальным размерам. Ответьте на несколько вопросов — рассчитаем стоимость бесплатно. Собственное производство в Алматы.",
};

export default function CustomFurniturePage() {
  return <CustomFurnitureView />;
}
