import { jsonLd } from "@/lib/site";

/** Структурированные данные schema.org для поисковиков */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd(data) }}
    />
  );
}
