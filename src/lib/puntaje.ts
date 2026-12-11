import { CATEGORIAS, categoriasPrincipales } from "@/data/nominados";
import type { Pick } from "./picks";

/**
 * Puntaje de una boleta contra los ganadores ya anunciados. Funciones puras: las usan la boleta
 * (aciertos marcados) y /ranking.
 *
 * Reglas:
 *  - 1 punto por cada 💰 que acierta. ❤️ no suma ni resta; una 💰 vacía vale 0.
 *  - Desempate: más ❤️ acertados y, si siguen empatados, quien guardó su boleta final antes.
 *
 * Se calcula aquí y no en una vista SQL a propósito: el `codigo` ya se lee con `decodificar()` y las
 * ligas salen de `principal`, que puede cambiar. Copiar las dos cosas en SQL las desincronizaría.
 */

/** Ganador de cada categoría ya anunciada: índice de la categoría → índice del nominado. */
export type Ganadores = ReadonlyMap<number, number>;

export type Puntaje = {
  /** 💰 acertadas: los puntos. */
  bet: number;
  /** ❤️ acertados: primer desempate. */
  fav: number;
  /** Categorías de la boleta (o de la liga) que ya tienen ganador. */
  anunciadas: number;
  /** Categorías de la boleta (o de la liga) en total. */
  total: number;
};

/** Puntaje de `picks`, contando solo las categorías de `cats` si se da (una liga). */
export function puntuar(picks: Pick[], ganadores: Ganadores, cats?: ReadonlySet<number>): Puntaje {
  const p: Puntaje = { bet: 0, fav: 0, anunciadas: 0, total: 0 };
  for (const { cat, fav, bet } of picks) {
    if (cats && !cats.has(cat)) continue;
    p.total++;
    const ganador = ganadores.get(cat);
    if (ganador === undefined) continue;
    p.anunciadas++;
    if (bet === ganador) p.bet++;
    if (fav === ganador) p.fav++;
  }
  return p;
}

/** Resumen del puntaje: cuántas 💰 atinó de las ya anunciadas y cuántas faltan. Lo usan la boleta y su imagen. */
export function resumenPuntaje(bet: number, anunciadas: number, total: number): string {
  const atino = bet === 1 ? "Atinaste 1 apuesta" : `Atinaste ${bet} apuestas`;
  const faltan = total - anunciadas;
  const pendiente = faltan === 0 ? "" : faltan === 1 ? " Falta 1 categoría por anunciar." : ` Faltan ${faltan} por anunciar.`;
  return `${atino} de ${anunciadas} ${anunciadas === 1 ? "anunciada" : "anunciadas"}.${pendiente}`;
}

/** El marcador de arcade: 07, 17. */
export const dosCifras = (n: number) => String(n).padStart(2, "0");

export type IdLiga = "5" | "10" | "todas";

export type Liga = {
  id: IdLiga;
  nombre: string;
  /** Índices en CATEGORIAS de las categorías que puntúan en esta liga. */
  cats: ReadonlySet<number>;
  /** Las categorías en las que hay que tener pick para entrar a la liga. */
  requisito: ReadonlySet<number>;
};

const indices = (cats: typeof CATEGORIAS) => new Set(cats.map((c) => CATEGORIAS.indexOf(c)));

const LAS_5 = indices(categoriasPrincipales(5));
const LAS_10 = indices(categoriasPrincipales(10));

/**
 * Las ligas del ranking. Quien marcó Las 5 compite contra quien marcó Las 5, y quien marcó todo compite
 * en las tres, cada una contando solo sus categorías. Las 5 y Las 10 piden pick en todas sus categorías; a
 * Todas se entra con Las 10 completas, porque hay categorías de nicho que mucha gente deja vacías (valen 0).
 */
export const LIGAS: Liga[] = [
  { id: "5", nombre: "Las 5", cats: LAS_5, requisito: LAS_5 },
  { id: "10", nombre: "Las 10", cats: LAS_10, requisito: LAS_10 },
  { id: "todas", nombre: "Todas", cats: indices(CATEGORIAS), requisito: LAS_10 },
];

/** Una boleta entra a una liga si tiene algún pick (❤️ o 💰) en cada categoría de su requisito. */
export function entraEnLiga(picks: Pick[], liga: Liga): boolean {
  const tiene = new Set(picks.map((p) => p.cat));
  for (const c of liga.requisito) if (!tiene.has(c)) return false;
  return true;
}

export type Participante = {
  alias: string;
  picks: Pick[];
  /** Cuándo guardó su boleta final (ISO). Gana el desempate quien lo hizo antes. */
  actualizadaEn: string;
  /** Boleta que registró el admin por alguien sin cuenta (tabla `invitados`). Compite igual; solo se marca. */
  invitado?: boolean;
};

export type FilaRanking = {
  posicion: number;
  alias: string;
  invitado: boolean;
  puntaje: Puntaje;
};

/** Ranking de una liga: solo quienes entran en ella, ordenados por 💰, luego ❤️, luego quien guardó antes. */
export function ranking(participantes: Participante[], liga: Liga, ganadores: Ganadores): FilaRanking[] {
  return participantes
    .filter((p) => entraEnLiga(p.picks, liga))
    .map((p) => ({
      alias: p.alias,
      invitado: p.invitado === true,
      cuando: Date.parse(p.actualizadaEn),
      puntaje: puntuar(p.picks, ganadores, liga.cats),
    }))
    .sort(
      (a, b) =>
        b.puntaje.bet - a.puntaje.bet ||
        b.puntaje.fav - a.puntaje.fav ||
        a.cuando - b.cuando ||
        a.alias.localeCompare(b.alias),
    )
    .map(({ alias, invitado, puntaje }, i) => ({ posicion: i + 1, alias, invitado, puntaje }));
}
