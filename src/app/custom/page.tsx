import type { Metadata } from "next";
import { CustomFurnitureView } from "@/components/custom/CustomFurnitureView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Мебель на заказ в Алматы — кухни, шкафы, гардеробные | DEPRO HOME",
  description:
    "Кухни, шкафы, гардеробные и кровати по индивидуальным размерам. Ответьте на несколько вопросов — рассчитаем стоимость бесплатно. Собственное производство в Алматы.",
  path: "/custom",
});

export default function CustomFurniturePage() {
  return <CustomFurnitureView />;
}
