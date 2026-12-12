import type { Metadata } from "next";
import { getProductBySlugServer } from "@/lib/supabase/queries";
import { ProductDetailView } from "@/components/catalog/ProductDetailView";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, productSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/site";
import { getCategoryByIdServer } from "@/lib/supabase/queries";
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
  return pageMeta({
    title: `${product.name} — от ${formatPrice(product.price)} | DEPRO HOME`,
    description: product.description,
    path: `/product/${encodeURIComponent(product.slug)}`,
    image: product.images[0],
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlugServer(slug);
  const category = product ? await getCategoryByIdServer(product.category) : undefined;
  return (
    <>
      {product && (
        <>
          <JsonLd data={productSchema(product)} />
          <JsonLd
            data={breadcrumbSchema([
              { name: "Главная", path: "/" },
              { name: "Каталог", path: "/catalog" },
              ...(category
                ? [{ name: category.name, path: `/catalog/${encodeURIComponent(category.id)}` }]
                : []),
              { name: product.name, path: `/product/${encodeURIComponent(product.slug)}` },
            ])}
          />
        </>
      )}
      <ProductDetailView key={slug} slug={slug} />
    </>
  );
}
