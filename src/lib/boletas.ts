import { CIERRE, type BoletaGuardada } from "./cierre";
import { supabase } from "./supabase";

/** La boleta de un link corto (/b/<id>): del cierre si la edición ya terminó; si no, de Supabase. */
export async function leerBoleta(id: string): Promise<BoletaGuardada | null> {
  if (!/^[a-z0-9]{8}$/.test(id)) return null;
  if (CIERRE) return Object.hasOwn(CIERRE.boletas, id) ? CIERRE.boletas[id] : null;

  const db = supabase();
  if (!db) return null;
  const { data, error } = await db.from("boletas").select("codigo, nombre, creada_en").eq("id", id).maybeSingle();
  if (error) console.error("Supabase boleta", error);
  return data;
}
