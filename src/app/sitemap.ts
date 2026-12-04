import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/sitio";

/** Solo las páginas públicas; las boletas personales (/resultado, /b/<id>) no van. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITIO}/the-game-awards-2026`, changeFrequency: "hourly", priority: 1 },
    { url: SITIO, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITIO}/ranking`, changeFrequency: "hourly", priority: 0.6 },
  ];
}
