import type { Nominado } from "@/data/nominados";
import { legible, type Pick, type PickLegible } from "@/lib/picks";
import { resumenPuntaje, type Puntaje } from "@/lib/puntaje";

/*
 * El veredicto de la boleta: qué tanto van juntos tu ❤️ (quiero que gane) y tu 💰 (apostaría).
 * Pura cuenta, sin nada guardado: lo usan el pie de la boleta (VistaBoleta), la imagen (api/imagen) y la
 * vista previa del link (generateMetadata de /resultado y /b/[id]). Nunca regaña: los dos extremos presumen.
 */

export const mismoJuego = (a: Nominado | null, b: Nominado | null) =>
  a != null && b != null && a.titulo === b.titulo && a.detalle === b.detalle;

/** Con menos categorías con ❤️ y 💰 el porcentaje no dice nada (1 de 2 sería "equilibrado"). */
const MINIMO = 5;

export type Veredicto = { titulo: string; linea: string };

export function veredicto(filas: PickLegible[]): Veredicto | null {
  const conAmbos = filas.filter((f) => f.fav != null && f.bet != null);
  if (conAmbos.length < MINIMO) return null;
  const coinciden = conAmbos.filter((f) => mismoJuego(f.fav, f.bet)).length;
  const difieren = conAmbos.length - coinciden;
  const parte = coinciden / conAmbos.length;

  if (difieren === 0) {
    return { titulo: "Donde está tu dinero, está tu corazón", linea: "Apuestas justo por lo que quieres que gane. Ni una duda." };
  }
  if (coinciden === 0) {
    return { titulo: "Contra toda la industria", linea: "Ni una coincidencia: tu corazón y tu cartera no se hablan." };
  }
  if (parte >= 0.7) {
    const donde = difieren === 1 ? "en 1 categoría" : `en ${difieren} categorías`;
    return { titulo: "Cabeza fría, casi siempre", linea: `Apuestas por lo que quieres, salvo ${donde}.` };
  }
  if (parte >= 0.4) {
    return { titulo: "Perfectamente equilibrado", linea: "…como todo debe ser." };
  }
  return { titulo: "Tu corazón no negocia", linea: "Sabes qué va a ganar, y aun así vas con lo tuyo." };
}

/** Nombres cortos de los nominados a Juego del Año 2026, para que la línea quepa en una fila. */
const CORTO: Record<string, string> = {
  "zelda-ocarina": "Zelda",
  gta6: "GTA VI",
  "re-requiem": "Resident Evil",
  "phantom-blade-zero": "Phantom Blade",
  "007-first-light": "007",
  "control-resonant": "Control",
};

const corto = (n: Nominado) => (n.juego && CORTO[n.juego]) || n.titulo;

/** "Tu corazón dice Zelda; tu cartera, GTA VI.": solo si en Juego del Año tu ❤️ y tu 💰 van con juegos distintos. */
export function lineaGoty(filas: PickLegible[]): string | null {
  const goty = filas.find((f) => f.categoria.principal === 1);
  if (!goty?.fav || !goty.bet || mismoJuego(goty.fav, goty.bet)) return null;
  return `Tu corazón dice ${corto(goty.fav)}; tu cartera, ${corto(goty.bet)}.`;
}

/**
 * Título y descripción de la vista previa del link (WhatsApp, X, Discord): el veredicto va en el título, para que
 * se lea antes de abrir el link, y su línea (más la del GOTY) en la descripción.
 */
export function vistaPrevia(
  titulo: string,
  picks: Pick[],
  puntaje: Puntaje | null = null,
): { title: string; description?: string } {
  const filas = legible(picks);
  const juicio = veredicto(filas);
  // Con ganadores ya anunciados, el título dice cuántas atinó (lo primero que se lee en WhatsApp).
  if (puntaje && puntaje.anunciadas > 0) {
    return {
      title: `${titulo} · ${puntaje.bet}/${puntaje.anunciadas} aciertos`,
      description: resumenPuntaje(puntaje.bet, puntaje.anunciadas, puntaje.total),
    };
  }
  const descripcion = [juicio?.linea, lineaGoty(filas)].filter(Boolean).join(" ");
  return {
    title: juicio ? `${titulo} · ${juicio.titulo}` : titulo,
    ...(descripcion && { description: descripcion }),
  };
}
