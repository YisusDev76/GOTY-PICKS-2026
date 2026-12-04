/**
 * URL pública del sitio, sin "/" al final. Vercel la expone sola en producción; en tu compu es localhost.
 * La usan los metadatos (vista previa de los links compartidos), el canonical, el sitemap y robots.txt.
 */
export const SITIO = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";
