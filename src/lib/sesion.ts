import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { CIERRE } from "./cierre";

/**
 * httpOnly: el JavaScript de la página no puede leer el token (un XSS no se lo lleva). Se puede porque solo el
 * servidor usa la sesión. `src/proxy.ts` repite este valor: tienen que coincidir.
 */
const OPCIONES_COOKIE = { httpOnly: true } as const;

/**
 * Sesión del usuario (login con Google), SOLO para el servidor. La sesión vive en cookies que lee y escribe
 * el servidor: el navegador nunca habla con Supabase. `lib/supabase.ts` sigue siendo el cliente sin sesión
 * para boletas, ganadores y el ranking público.
 *
 * Quién refresca la sesión: `src/proxy.ts` en /ranking y /admin. En un Server Component no se pueden escribir
 * cookies (por eso el try/catch de setAll); en una Server Action o un Route Handler sí.
 */
export async function clienteSesion(): Promise<SupabaseClient | null> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (CIERRE || !url || !key) return null;

  const almacen = await cookies();
  return createServerClient(url, key, {
    cookieOptions: OPCIONES_COOKIE,
    cookies: {
      getAll: () => almacen.getAll(),
      setAll(lista) {
        try {
          for (const { name, value, options } of lista) almacen.set(name, value, options);
        } catch {
          // Server Component: no puede escribir cookies. El proxy ya refrescó la sesión de esta petición.
        }
      },
    },
  });
}

export type Usuario = { id: string; nombre: string };

/**
 * Quién entró, o null. Usa getClaims(): verifica la firma del token, no se fía de lo que diga la cookie.
 * `nombre` es el nombre de pila de Google (solo para saludar; en el ranking sale el alias de `perfiles`).
 */
export async function usuarioActual(): Promise<Usuario | null> {
  const db = await clienteSesion();
  if (!db) return null;
  const { data, error } = await db.auth.getClaims();
  if (error || !data?.claims?.sub) return null;

  const meta = (data.claims.user_metadata ?? {}) as Record<string, unknown>;
  const completo = [meta.full_name, meta.name].find((v): v is string => typeof v === "string" && v.trim() !== "");
  const nombre = completo?.trim().split(/\s+/)[0] ?? "jugador";
  return { id: data.claims.sub, nombre };
}

/**
 * Origen de esta petición ("https://dominio"), para que Google regrese al mismo sitio: localhost, un Preview o
 * producción. Aunque alguien falsee el Host, Supabase solo redirige a las URLs de su lista (URL Configuration).
 */
export async function origenPeticion(): Promise<string> {
  const h = await headers();
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000").split(",")[0].trim();
  const protocolo = (h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")).split(",")[0].trim();
  return `${protocolo}://${host}`;
}

/** Navegadores dentro de apps donde Google no deja iniciar sesión (403 disallowed_useragent). */
const NAVEGADOR_EN_APP = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|musical_ly|BytedanceWebview|TikTok|Snapchat|Line\/|; wv\)/i;

export async function navegadorEnApp(): Promise<boolean> {
  const ua = (await headers()).get("user-agent") ?? "";
  return NAVEGADOR_EN_APP.test(ua);
}
