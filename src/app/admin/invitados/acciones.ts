"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sesionAdmin } from "@/lib/admin";
import { codigoDeLink, faltanParaLas5, picksDeSelectores } from "@/lib/invitados";
import { ALIAS_MIN, limpiarAlias, participacionesAbiertas } from "@/lib/participacion";
import { codificar, decodificar } from "@/lib/picks";

/**
 * Registrar la boleta de alguien que no entró con Google (tabla `invitados`). La RLS hace cumplir lo mismo que
 * aquí: solo admin y solo antes del cierre. Si algo falla, se vuelve con lo capturado (`a` y `p`) para no
 * tener que elegir todo otra vez.
 */

const RUTA = "/admin/invitados";

function volver(params: Record<string, string>): never {
  redirect(`${RUTA}?${new URLSearchParams(params)}`);
}

export async function registrarInvitado(formulario: FormData) {
  const db = await sesionAdmin();
  if (!db) redirect("/admin");
  if (!participacionesAbiertas()) volver({ fallo: "cerrado" });

  const alias = limpiarAlias(formulario.get("alias"));
  const link = formulario.get("link");
  const desdeLink = typeof link === "string" && link.trim() !== "";
  const codigo = desdeLink ? codigoDeLink(link) : codificar(picksDeSelectores(formulario));
  const conservar = { a: alias, ...(codigo ? { p: codigo } : {}) };

  if (desdeLink && !codigo) volver({ fallo: "link", ...conservar });
  if (alias.length < ALIAS_MIN) volver({ fallo: "alias", ...conservar });
  const picks = decodificar(codigo);
  if (picks.length === 0) volver({ fallo: "vacia", ...conservar });
  const faltan = faltanParaLas5(picks);
  if (faltan.length > 0) volver({ fallo: "faltan", faltan: faltan.join(","), ...conservar });

  // El alias no puede ser el de una cuenta: en el ranking serían dos personas con el mismo nombre.
  const { data: cuenta, error: errorCuenta } = await db
    .from("perfiles")
    .select("id")
    .ilike("alias", alias.replace(/[\\%_]/g, "\\$&"))
    .limit(1);
  if (errorCuenta) console.error("Supabase alias de cuentas", errorCuenta);
  if (cuenta && cuenta.length > 0) volver({ fallo: "ocupado", ...conservar });

  const { error } = await db.from("invitados").insert({ alias, codigo });
  if (error) {
    console.error("Supabase registrar invitado", error);
    volver({ fallo: error.code === "23505" ? "ocupado" : "guardar", ...conservar });
  }
  revalidatePath(RUTA);
  revalidatePath("/ranking");
  volver({ ok: alias });
}

export async function quitarInvitado(formulario: FormData) {
  const db = await sesionAdmin();
  if (!db) redirect("/admin");
  const id = formulario.get("id");
  if (typeof id !== "string" || !id) volver({ fallo: "quitar" });

  // Sin `.select()` un delete que la RLS bloquea (p. ej. después del cierre) no da error: devuelve 0 filas.
  const { data, error } = await db.from("invitados").delete().eq("id", id).select("alias");
  if (error || !data?.length) {
    if (error) console.error("Supabase quitar invitado", error);
    volver({ fallo: participacionesAbiertas() ? "quitar" : "cerrado" });
  }
  revalidatePath(RUTA);
  revalidatePath("/ranking");
  volver({ quitado: data[0].alias as string });
}
