import type { MetadataRoute } from "next";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.url) return [];

  return [
    { url: site.url },
    ...services.map((service) => ({ url: `${site.url}/services/${service.slug}` })),
  ];
}
