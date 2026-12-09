import type { SupabaseClient } from "@supabase/supabase-js";
import { clienteSesion, usuarioActual } from "./sesion";

/**
 * El cliente con sesión de quien entró, solo si es admin (`es_admin()` en supabase/schema.sql); null si no.
 * Es para no enseñar /admin ni intentar escribir de balde: el candado de verdad es la RLS de `ganadores`.
 */
export async function sesionAdmin(): Promise<SupabaseClient | null> {
  const usuario = await usuarioActual();
  if (!usuario) return null;
  const db = await clienteSesion();
  if (!db) return null;
  const { data, error } = await db.rpc("es_admin");
  if (error) {
    console.error("Supabase es_admin", error);
    return null;
  }
  return data === true ? db : null;
}
