import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/site";
import { getAboutServer } from "@/lib/supabase/queries";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Контакты и шоурумы DEPRO HOME в Алматы",
  description:
    "Адреса шоурумов DEPRO HOME, телефон, WhatsApp и Instagram. Приходите протестировать матрасы и выбрать ткань для кровати или закажите консультацию.",
  path: "/contacts",
});

export default async function Layout({ children }: { children: React.ReactNode }) {
  const about = await getAboutServer();
  return (
    <>
      <JsonLd data={organizationSchema(about)} />
      {children}
    </>
  );
}
