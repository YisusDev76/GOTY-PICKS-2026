"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/next";

/**
 * Vercel Web Analytics (visitas por página). Solo mide en Vercel, no en `npm run dev`.
 *
 * Quita la query antes de mandar la visita: `/resultado?p=...&n=...` lleva los picks y el
 * nombre de la persona, y para contar visitas basta con la ruta. Así además todas las
 * boletas cuentan juntas como "/resultado" en el panel.
 * Va en un Client Component porque `beforeSend` es una función y el layout es de servidor.
 */
const sinQuery: BeforeSend = (evento) => {
  const url = new URL(evento.url);
  url.search = "";
  return { ...evento, url: url.toString() };
};

export function Analitica() {
  return <Analytics beforeSend={sinQuery} />;
}
