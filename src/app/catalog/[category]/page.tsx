import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/catalog/CatalogView";
import { CategoryId } from "@/lib/types";
import { CATEGORIES, getCategoryMeta } from "@/lib/utils";

type Props = {
  params: Promise<{ category: string }>;
};

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const meta = getCategoryMeta(category);
  if (!meta) {
    return { title: "Категория не найдена — DEPRO HOME" };
  }
  return {
    title: `${meta.name} — каталог DEPRO HOME`,
    description: meta.description,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const meta = getCategoryMeta(category);
  if (!meta) notFound();

  return <CatalogView initialCategory={meta.id as CategoryId} />;
}
