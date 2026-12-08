"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ALIAS_MIN,
  COOKIE_PENDIENTE,
  leerPendiente,
  limpiarAlias,
  participacionesAbiertas,
  VIGENCIA_PENDIENTE,
} from "@/lib/participacion";
import { codificar, decodificar } from "@/lib/picks";
import { clienteSesion, origenPeticion, usuarioActual } from "@/lib/sesion";

/**
 * Server Actions del login y de "Entrar al ranking". Van en un <form> (POST), no en un link: el prefetch de
 * Next nunca dispara un login. El flujo es PKCE desde el servidor: aquí se guarda el verificador en una cookie
 * y /auth/callback lo canjea.
 */

/** Resultado de guardar, para el aviso de /ranking (`?participacion=...`, ver src/components/Cuenta.tsx). */
export type AvisoParticipacion = "guardada" | "alias" | "alias-corto" | "cerrada" | "sin-boleta" | "sesion" | "error";

function volver(aviso: AvisoParticipacion): never {
  redirect(`/ranking?participacion=${aviso}`);
}

async function iniciarLoginGoogle(): Promise<never> {
  const db = await clienteSesion();
  if (!db) redirect("/ranking?login=error");

  const { data, error } = await db.auth.signInWithOAuth({
    provider: "google",
    // Sin query string: Supabase compara redirectTo con su lista (URL Configuration) y en sus comodines `*` no
    // cruza "/". Con "?next=/ranking" no coincidía y Supabase regresaba a la Site URL (producción) sin sesión.
    // /auth/callback ya vuelve a /ranking por defecto. La boleta por guardar viaja en una cookie.
    options: { redirectTo: `${await origenPeticion()}/auth/callback` },
  });
  if (error || !data.url) {
    console.error("Supabase signInWithOAuth", error);
    redirect("/ranking?login=error");
  }
  redirect(data.url);
}

export async function entrarConGoogle() {
  await iniciarLoginGoogle();
}

export async function salir() {
  const db = await clienteSesion();
  // scope "local": cierra esta sesión, no las de los otros dispositivos de la misma persona.
  await db?.auth.signOut({ scope: "local" });
  redirect("/ranking");
}

/**
 * El botón "Entrar al ranking" de la boleta: deja la boleta en una cookie y manda a /ranking, pasando antes
 * por Google si no hay sesión. Todavía no guarda nada: el alias y la confirmación se piden en /ranking.
 */
export async function prepararParticipacion(formulario: FormData) {
  const picks = decodificar(String(formulario.get("codigo") ?? ""));
  if (picks.length === 0) volver("sin-boleta");
  if (!participacionesAbiertas()) volver("cerrada");

  (await cookies()).set(COOKIE_PENDIENTE, codificar(picks), {
    httpOnly: true,
    // lax: viaja de regreso de Google a /auth/callback y /ranking (navegación normal), no en peticiones ajenas.
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: VIGENCIA_PENDIENTE,
    path: "/",
  });
  if (await usuarioActual()) redirect("/ranking");
  await iniciarLoginGoogle();
}

/**
 * Guarda el alias y/o la boleta pendiente como LA participación de esta cuenta (una por cuenta).
 * La base rechaza lo que no sea la fila propia o llegue después del cierre; aquí solo se traduce a un aviso.
 * Ojo: un UPDATE que la RLS no deja pasar no da error, afecta 0 filas. Por eso se pide la fila de vuelta.
 */
export async function guardarParticipacion(formulario: FormData) {
  const db = await clienteSesion();
  const usuario = await usuarioActual();
  if (!db || !usuario) volver("sesion");
  if (!participacionesAbiertas()) volver("cerrada");

  const [{ data: perfil, error: errorPerfil }, { data: previa, error: errorPrevia }] = await Promise.all([
    db.from("perfiles").select("alias").eq("id", usuario.id).maybeSingle(),
    db.from("participaciones").select("usuario_id").eq("usuario_id", usuario.id).maybeSingle(),
  ]);
  if (errorPerfil || errorPrevia) {
    console.error("Supabase leer participación", errorPerfil ?? errorPrevia);
    volver("error");
  }

  // 1) El alias: obligatorio la primera vez; después, solo si lo cambió.
  const alias = limpiarAlias(formulario.get("alias"));
  if (!perfil || (alias && alias !== perfil.alias)) {
    if (alias.length < ALIAS_MIN) volver("alias-corto");
    const consulta = perfil
      ? db.from("perfiles").update({ alias }).eq("id", usuario.id)
      : db.from("perfiles").insert({ id: usuario.id, alias });
    const { data, error } = await consulta.select("id");
    if (error?.code === "23505") volver("alias"); // índice único de lower(alias)
    if (error?.code === "42501" || (!error && !data?.length)) volver("cerrada");
    if (error) {
      console.error("Supabase guardar perfil", error);
      volver("error");
    }
  }

  // 2) La boleta: la de la cookie (la que tocó "Entrar al ranking"), nunca una que mande el formulario.
  const picks = await leerPendiente();
  if (!picks && !previa) volver("sin-boleta");
  if (picks) {
    const codigo = codificar(picks);
    const consulta = previa
      ? db.from("participaciones").update({ codigo }).eq("usuario_id", usuario.id)
      : db.from("participaciones").insert({ usuario_id: usuario.id, codigo });
    const { data, error } = await consulta.select("usuario_id");
    if (error?.code === "42501" || (!error && !data?.length)) volver("cerrada");
    if (error) {
      console.error("Supabase guardar participación", error);
      volver("error");
    }
    (await cookies()).delete(COOKIE_PENDIENTE);
  }

  revalidatePath("/ranking");
  volver("guardada");
}
