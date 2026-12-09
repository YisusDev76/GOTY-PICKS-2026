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
import type { Categoria, CreditoFoto } from "./tipos";
import { validarEdicion } from "./validar";

export type { Categoria, CreditoFoto, Edicion, Juego, Nominado } from "./tipos";

const VIGENTE = EDICION_2026;

// Si los datos tienen un error (principal repetido, id duplicado...), que truene al compilar
// y no en la boleta de alguien. Los datos son fijos: si pasa el build, pasa en producción.
const problemas = validarEdicion(VIGENTE);
if (problemas.length > 0) {
  throw new Error(
    `Datos de ${VIGENTE.nombre} con errores (src/data/ediciones/):\n- ${problemas.join("\n- ")}`,
  );
}

export const EDICION = {
  anio: VIGENTE.anio,
  nombre: VIGENTE.nombre,
  fechaCeremonia: VIGENTE.fechaCeremonia,
  inicioPreshow: VIGENTE.inicioPreshow,
  inicioTransmision: VIGENTE.inicioTransmision,
};

export const CATEGORIAS: Categoria[] = VIGENTE.categorias;

export const CREDITOS_FOTOS: CreditoFoto[] = VIGENTE.creditosFotos ?? [];

/**
 * Las `cuantas` categorías más importantes ("Las 5", "Las 10"), en el orden de la lista (el de la gala).
 * Como entran las de `principal <= cuantas`, Las 5 siempre son parte de Las 10.
 */
export function categoriasPrincipales(cuantas: number): Categoria[] {
  return CATEGORIAS.filter((c) => c.principal !== undefined && c.principal <= cuantas);
}
