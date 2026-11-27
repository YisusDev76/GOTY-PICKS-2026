/**
 * La edición vigente: lo que usa toda la app (armar, boleta, imagen, links).
 *
 * Los datos viven aparte:
 *  - src/data/ediciones/<año>.ts  → categorías y nominados de cada año (solo datos)
 *  - src/data/juegos.ts           → catálogo de juegos y sus portadas, compartido entre años
 *  - src/data/tipos.ts            → los tipos
 *
 * Para un año nuevo: crea src/data/ediciones/2027.ts y cambia VIGENTE aquí
 * (antes, lee "Varios años" en el README: los links viejos necesitan seguir leyendo 2026).
 */
import { EDICION_2026 } from "./ediciones/2026";
import type { Categoria } from "./tipos";

export type { Categoria, Edicion, Juego, Nominado } from "./tipos";

const VIGENTE = EDICION_2026;

export const EDICION = {
  nombre: VIGENTE.nombre,
  fechaCeremonia: VIGENTE.fechaCeremonia,
};

export const CATEGORIAS: Categoria[] = VIGENTE.categorias;

/** Categorías ordenadas por importancia (las que tienen `principal`). */
export function categoriasPrincipales(cuantas: number): Categoria[] {
  return CATEGORIAS.filter((c) => c.principal !== undefined)
    .sort((a, b) => a.principal! - b.principal!)
    .slice(0, cuantas);
}
