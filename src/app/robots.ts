import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/sitio";

/*
 * Todo abierto: no bloqueamos /api/ porque ahí sale la imagen de vista previa de las boletas
 * (/api/imagen) y X respeta robots.txt. Las boletas personales piden no indexarse con su propia
 * etiqueta (robots: noindex en /resultado y /b/<id>).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITIO}/sitemap.xml`,
  };
}
