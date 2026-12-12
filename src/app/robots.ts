import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Служебные и личные страницы в поиске не нужны
      disallow: ["/admin", "/api/", "/cart", "/favorites"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
