import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Asegura que las fuentes de la imagen se suban junto con la función en Vercel.
  outputFileTracingIncludes: {
    "/api/imagen": ["./src/assets/fonts/**", "./src/assets/portadas/**"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Carátulas (scripts/portadas.mjs): por defecto Vercel sirve public/ con max-age=0 y el navegador pregunta en cada
  // visita. Un día de caché, y una semana más sirviendo la guardada mientras revisa en segundo plano. No es
  // "immutable" a propósito: si se reemplaza una carátula con el mismo nombre, llega a todos en un día.
  headers() {
    return [
      {
        source: "/portadas/:archivo*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  // Permite abrir el servidor de dev desde otros dispositivos de la red local (p. ej. el iPhone).
  allowedDevOrigins: ['192.168.100.*'],
};

export default nextConfig;
