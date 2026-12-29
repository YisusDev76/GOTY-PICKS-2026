import { CIERRE_2026 } from "@/data/ediciones/2026-cierre";
import type { FilaRanking, IdLiga, Liga } from "./puntaje";

/** Una boleta guardada, con los mismos campos que la tabla `boletas`. */
export type BoletaGuardada = { codigo: string; nombre: string | null; creada_en: string };

/** Lo que queda de una edición cuando termina: los datos finales, sin base de datos. */
export type Cierre = {
  /** Índice del nominado ganador de cada categoría, en el orden de CATEGORIAS. */
  ganadores: number[];
  /** Participaciones en total, entren o no a una liga. */
  participantes: number;
  /** Tabla final de cada liga, ya ordenada. */
  ranking: Record<IdLiga, { alias: string; bet: number; fav: number; invitado?: boolean }[]>;
  /** Links cortos: id → boleta. */
  boletas: Record<string, BoletaGuardada>;
};

/**
 * El cierre de la edición vigente. Mientras exista, la app no habla con Supabase: el cliente es null
 * (lib/supabase.ts, lib/sesion.ts y proxy.ts), así que tampoco hay login, /admin ni links cortos nuevos.
 * Con `null` todo vuelve a leerse de la base: es el valor para una edición en curso.
 */
export const CIERRE: Cierre | null = CIERRE_2026;

/** Las filas de una liga como las espera la tabla. Con todo anunciado, `anunciadas` y `total` son los de la liga. */
export function filasDelCierre(cierre: Cierre, liga: Liga): FilaRanking[] {
  const total = liga.cats.size;
  return cierre.ranking[liga.id].map(({ alias, bet, fav, invitado = false }, i) => ({
    posicion: i + 1,
    alias,
    invitado,
    puntaje: { bet, fav, anunciadas: total, total },
  }));
}
