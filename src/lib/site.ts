/**
 * Адрес сайта для SEO: карта сайта, canonical-ссылки, превью ссылок, schema.org.
 * Задаётся в NEXT_PUBLIC_SITE_URL (например, https://depro.kz). На Vercel без
 * переменной берётся production-домен проекта.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

export const SITE_NAME = "DEPRO HOME";

export const DEFAULT_DESCRIPTION =
  "Собственное производство ортопедических матрасов, кроватей и мебели DEPRO в Алматы. Мебель на заказ, заявка онлайн, в Telegram или WhatsApp, доставка по всему Казахстану.";

/** Фото для превью ссылок по умолчанию (WhatsApp, Telegram, соцсети) */
export const DEFAULT_OG_IMAGE = "/hero/slide-1.jpg";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** JSON-LD для <script type="application/ld+json">: экранируем «<» против XSS */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

interface PageMetaInput {
  title: string;
  description?: string;
  /** Путь страницы: /about, /product/aura… — для canonical и превью */
  path: string;
  image?: string;
  type?: "website" | "article";
}

/**
 * Metadata страницы с canonical и превью ссылки. openGraph у дочерней страницы
 * целиком заменяет родительский, поэтому собираем его полностью здесь.
 */
export function pageMeta({ title, description, path, image, type = "website" }: PageMetaInput) {
  const images = [{ url: image || DEFAULT_OG_IMAGE, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "ru_RU",
      title,
      description,
      url: path,
      images,
    },
    twitter: { card: "summary_large_image" as const, title, description, images: images.map((i) => i.url) },
  };
}
