import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/catalog/CatalogView";
import { pageMeta } from "@/lib/site";
import { getCategoryByIdServer } from "@/lib/supabase/queries";
import { CATEGORIES } from "@/lib/utils";

// Названия и описания категорий меняются в админке — обновляем метаданные раз в минуту
export const revalidate = 60;

type Props = {
  params: Promise<{ category: string }>;
};

// Стартовые категории собираются заранее; новые, созданные в админке,
// рендерятся при первом запросе (dynamicParams = true по умолчанию).
export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const meta = await getCategoryByIdServer(decodeURIComponent(category));
  if (!meta) {
    return { title: "Категория не найдена — DEPRO HOME" };
  }
  return pageMeta({
    title: `${meta.name} — каталог DEPRO HOME`,
    description: meta.description,
    path: `/catalog/${encodeURIComponent(meta.id)}`,
    image: meta.image || undefined,
  });
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const meta = await getCategoryByIdServer(decodeURIComponent(category));
  if (!meta) notFound();

  return <CatalogView initialCategory={meta.id} />;
}
