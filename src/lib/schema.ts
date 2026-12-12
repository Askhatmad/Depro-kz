import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";
import type { AboutContent, BlogPost, Product } from "@/lib/types";
import { getShowroomMapUrl, getShowrooms } from "@/lib/utils";

/**
 * Разметка schema.org (JSON-LD): по ней Google и Яндекс показывают в выдаче
 * цену, наличие, адрес, часы работы и «хлебные крошки».
 */

const ORG_ID = `${SITE_URL}/#organization`;

/** «Ежедневно с 10:00 до 19:00» → «Mo-Su 10:00-19:00»; непонятный текст пропускаем */
function openingHours(text?: string): string | undefined {
  if (!text) return undefined;
  const m = text.match(/(\d{1,2})[:.](\d{2})\s*(?:до|-|–|—)\s*(\d{1,2})[:.](\d{2})/i);
  if (!m || !/ежедневно|без выходных|каждый день/i.test(text)) return undefined;
  const hh = (h: string) => h.padStart(2, "0");
  return `Mo-Su ${hh(m[1])}:${m[2]}-${hh(m[3])}:${m[4]}`;
}

export function organizationSchema(about: AboutContent) {
  const phone = about.phone?.trim();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE_NAME,
        url: SITE_URL,
        logo: absoluteUrl("/brand/logo-black.png"),
        ...(phone ? { telephone: phone } : {}),
        ...(about.instagram ? { sameAs: [about.instagram] } : {}),
      },
      ...getShowrooms(about).map((room) => {
        const hours = openingHours(room.workHours || about.workHours);
        const tel = room.phone?.trim() || phone;
        return {
          "@type": "FurnitureStore",
          "@id": `${SITE_URL}/#${room.id}`,
          name: room.title || SITE_NAME,
          url: absoluteUrl("/contacts"),
          image: absoluteUrl("/hero/slide-1.jpg"),
          parentOrganization: { "@id": ORG_ID },
          address: {
            "@type": "PostalAddress",
            streetAddress: room.address,
            addressLocality: room.city,
            addressCountry: "KZ",
          },
          ...(tel ? { telephone: tel } : {}),
          ...(hours ? { openingHours: hours } : {}),
          hasMap: getShowroomMapUrl(room),
        };
      }),
    ],
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productSchema(product: Product) {
  const url = absoluteUrl(`/product/${encodeURIComponent(product.slug)}`);
  const availability = `https://schema.org/${product.inStock ? "InStock" : "OutOfStock"}`;
  const prices = (product.sizes ?? []).map((s) => s.price).filter((p) => p > 0);
  const offers =
    prices.length > 1
      ? {
          "@type": "AggregateOffer",
          priceCurrency: "KZT",
          lowPrice: Math.min(...prices),
          highPrice: Math.max(...prices),
          offerCount: prices.length,
          availability,
          url,
        }
      : {
          "@type": "Offer",
          priceCurrency: "KZT",
          price: prices[0] ?? product.price,
          availability,
          url,
          seller: { "@id": ORG_ID },
        };
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.slug,
    url,
    image: product.images.slice(0, 5).map((img) => absoluteUrl(img)),
    brand: { "@type": "Brand", name: "DEPRO" },
    ...(product.price > 0 || prices.length > 0 ? { offers } : {}),
  };
}

export function blogPostingSchema(post: BlogPost) {
  const url = absoluteUrl(`/blog/${encodeURIComponent(post.slug)}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription || post.excerpt,
    url,
    mainEntityOfPage: url,
    ...(post.image ? { image: [absoluteUrl(post.image)] } : {}),
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    author: { "@id": ORG_ID, "@type": "Organization", name: SITE_NAME },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: absoluteUrl("/brand/logo-black.png") },
    },
  };
}
