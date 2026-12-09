import type { Metadata } from "next";
import { getProductBySlugServer } from "@/lib/supabase/queries";
import { ProductDetailView } from "@/components/catalog/ProductDetailView";
import { formatPrice } from "@/lib/utils";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugServer(slug);
  if (!product) {
    return {
      title: "Товар — DEPRO HOME",
      description: "Мебель и ортопедические матрасы DEPRO в Казахстане.",
    };
  }
  return {
    title: `${product.name} — от ${formatPrice(product.price)} | DEPRO HOME`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  return <ProductDetailView key={slug} slug={slug} />;
}
