import { connection } from "next/server";
import { CATEGORIAS, EDICION } from "@/data/nominados";
import { CIERRE } from "./cierre";
import type { Ganadores } from "./puntaje";
import { supabase } from "./supabase";

/**
 * Desde cuándo se muestra el puntaje: el inicio del pre-show, cuando se entregan los primeros premios.
 * Antes de esa hora la app no enseña ganadores aunque haya filas en la tabla. Así el ensayo con
 * ganadores falsos (8–9 dic, en la base de producción) no se ve en el sitio público.
 *
 * `PUNTAJE_DESDE` (una hora ISO) adelanta ese momento para ensayar: en `.env.local` o en el entorno
 * Preview de Vercel, nunca en Production.
 */
export function puntajeDesde(): Date {
  const prueba = process.env.PUNTAJE_DESDE;
  const desde = prueba && !Number.isNaN(Date.parse(prueba)) ? prueba : EDICION.inicioPreshow;
  return new Date(desde);
}

export function puntajeAbierto(ahora = new Date()): boolean {
  return ahora >= puntajeDesde();
}

/**
 * Para las páginas que se arman en cada visita (boletas y /ranking).
 *
 * `connection()` saca la página del prerender: sin esto, Next podría guardar la primera respuesta (o la
 * de antes del pre-show) y no enterarse de los ganadores que se cargan en vivo.
 */
export async function leerGanadores(): Promise<Ganadores> {
  await connection();
  return consultarGanadores();
}

/**
 * Con la edición cerrada, los ganadores finales (src/lib/cierre.ts). Si no, los ya anunciados, validados
 * contra los datos de la edición (una fila con un índice que no existe se ignora). Vacío si el puntaje aún
 * no abre, si no hay Supabase o si la consulta falla: la boleta se ve como siempre.
 *
 * Sin `connection()`: la usa directo la página de ganadores, que es estática y se regenera cada minuto
 * (ISR). Las demás páginas van por `leerGanadores()`.
 */
export async function consultarGanadores(): Promise<Ganadores> {
  if (CIERRE) return new Map(CIERRE.ganadores.entries());

  const ganadores = new Map<number, number>();
  const db = supabase();
  if (!db || !puntajeAbierto()) return ganadores;

  const { data, error } = await db.from("ganadores").select("categoria, nominado");
  if (error) {
    console.error("Supabase ganadores", error);
    return ganadores;
  }
  for (const { categoria, nominado } of data ?? []) {
    if (Number.isInteger(nominado) && nominado >= 0 && nominado < (CATEGORIAS[categoria]?.nominados.length ?? 0)) {
      ganadores.set(categoria, nominado);
    }
  }
  return ganadores;
}
