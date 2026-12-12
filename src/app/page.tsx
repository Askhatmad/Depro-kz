import type { Metadata } from "next";
import { HomeView } from "@/components/home/HomeView";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationSchema } from "@/lib/schema";
import { DEFAULT_DESCRIPTION, pageMeta } from "@/lib/site";
import { getAboutServer } from "@/lib/supabase/queries";

// Контакты в разметке меняются в админке — обновляем раз в час
export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "DEPRO HOME — матрасы, кровати и мебель на заказ в Алматы и Казахстане",
  description: DEFAULT_DESCRIPTION,
  path: "/",
});

export default async function HomePage() {
  const about = await getAboutServer();
  return (
    <>
      <JsonLd data={organizationSchema(about)} />
      <HomeView />
    </>
  );
}
