import { connection } from "next/server";
import { decodificar } from "./picks";
import type { Participante } from "./puntaje";
import { supabase } from "./supabase";

/** Filas por consulta: el máximo que Supabase devuelve de una vez por defecto. */
const POR_PAGINA = 1000;
/** Tope de seguridad: muy por encima de lo que se espera para un proyecto de fans. */
const MAXIMO = 20_000;

/**
 * Todas las participaciones con su alias, listas para `ranking()`. Vacío si no hay Supabase, si las
 * tablas aún no existen o si la consulta falla: /ranking muestra su estado vacío en vez de tronar.
 * Las que traen un código inválido se descartan.
 */
export async function leerParticipantes(): Promise<Participante[]> {
  await connection();
  const db = supabase();
  if (!db) return [];

  const participantes: Participante[] = [];
  for (let desde = 0; desde < MAXIMO; desde += POR_PAGINA) {
    const { data, error } = await db
      .from("participaciones")
      .select("codigo, actualizada_en, perfiles(alias)")
      .order("usuario_id")
      .range(desde, desde + POR_PAGINA - 1);
    if (error) {
      console.error("Supabase participaciones", error);
      return [];
    }
    for (const fila of data ?? []) {
      // perfiles(alias) llega como objeto (la relación es de uno a uno), pero los tipos lo dan como lista.
      const perfil = (Array.isArray(fila.perfiles) ? fila.perfiles[0] : fila.perfiles) as { alias?: string } | null;
      const picks = decodificar(fila.codigo);
      if (perfil?.alias && picks.length > 0) {
        participantes.push({ alias: perfil.alias, picks, actualizadaEn: fila.actualizada_en });
      }
    }
    if ((data?.length ?? 0) < POR_PAGINA) break;
  }
  return [...participantes, ...(await leerInvitados())];
}

/**
 * Las boletas que el admin registró por gente sin cuenta (/admin/invitados). Son pocas: una sola consulta.
 * Si falla (p. ej. la tabla aún no existe), el ranking sigue con las participaciones normales.
 */
export async function leerInvitados(): Promise<Participante[]> {
  await connection();
  const db = supabase();
  if (!db) return [];
  const { data, error } = await db
    .from("invitados")
    .select("alias, codigo, actualizada_en")
    .order("actualizada_en")
    .limit(POR_PAGINA);
  if (error) {
    console.error("Supabase invitados", error);
    return [];
  }
  return (data ?? []).flatMap((fila) => {
    const picks = decodificar(fila.codigo);
    return fila.alias && picks.length > 0
      ? [{ alias: fila.alias as string, picks, actualizadaEn: fila.actualizada_en as string, invitado: true }]
      : [];
  });
}
