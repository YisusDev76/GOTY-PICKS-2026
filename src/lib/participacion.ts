import { cookies } from "next/headers";
import { EDICION } from "@/data/nominados";
import { decodificar, limpiarNombre, type Pick } from "./picks";
import { entraEnLiga, LIGAS } from "./puntaje";
import { clienteSesion } from "./sesion";

/**
 * "Entrar al ranking": una participación por cuenta, editable hasta el cierre.
 *
 * El cierre lo hace cumplir la base (`cierre_participaciones()` en supabase/schema.sql, con la misma hora que
 * `inicioPreshow`). Aquí solo se usa para no ofrecer un botón que la base va a rechazar. A propósito no se
 * mueve con `PUNTAJE_DESDE`: ensayar el puntaje no tiene que cerrar las participaciones.
 */
export function participacionesAbiertas(ahora = new Date()): boolean {
  return ahora < new Date(EDICION.inicioPreshow);
}

/**
 * La boleta que tocó "Entrar al ranking" viaja en esta cookie mientras la persona entra con Google
 * (`redirectTo` no puede llevar query, ver src/app/auth/acciones.ts). /ranking la lee y la guarda.
 */
export const COOKIE_PENDIENTE = "participacion_pendiente";
export const VIGENCIA_PENDIENTE = 30 * 60; // segundos

/** La boleta pendiente de guardar, o null si no hay o no es válida. */
export async function leerPendiente(): Promise<Pick[] | null> {
  const picks = decodificar((await cookies()).get(COOKIE_PENDIENTE)?.value);
  return picks.length > 0 ? picks : null;
}

/** El alias que sale en el ranking: sin emojis ni espacios de más, 2–20 caracteres (igual que la base). */
export function limpiarAlias(texto: unknown): string {
  return limpiarNombre(typeof texto === "string" ? texto : "").slice(0, 20).trim();
}
export const ALIAS_MIN = 2;
export const ALIAS_MAX = 20;

export type MiParticipacion = {
  alias: string | null;
  participacion: { picks: Pick[]; codigo: string; actualizadaEn: string } | null;
};

/** El perfil y la participación de quien entró. Si la consulta falla, como si aún no tuviera nada. */
export async function leerMiParticipacion(usuarioId: string): Promise<MiParticipacion> {
  const db = await clienteSesion();
  if (!db) return { alias: null, participacion: null };
  const [perfil, participacion] = await Promise.all([
    db.from("perfiles").select("alias").eq("id", usuarioId).maybeSingle(),
    db.from("participaciones").select("codigo, actualizada_en").eq("usuario_id", usuarioId).maybeSingle(),
  ]);
  if (perfil.error) console.error("Supabase mi perfil", perfil.error);
  if (participacion.error) console.error("Supabase mi participación", participacion.error);

  const fila = participacion.data;
  const picks = decodificar(fila?.codigo);
  return {
    alias: (perfil.data?.alias as string | undefined) ?? null,
    participacion:
      fila && picks.length > 0
        ? { picks, codigo: fila.codigo as string, actualizadaEn: fila.actualizada_en as string }
        : null,
  };
}

/** Nombres de las ligas en las que compite una boleta ("Las 5", "Las 10"...). Vacío si no entra a ninguna. */
export function ligasDe(picks: Pick[]): string[] {
  return LIGAS.filter((l) => entraEnLiga(picks, l)).map((l) => l.nombre);
}

/** "Las 5 y Las 10", "Las 5, Las 10 y Todas". */
export function listaLigas(nombres: string[]): string {
  return nombres.length <= 1 ? (nombres[0] ?? "") : `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;
}
