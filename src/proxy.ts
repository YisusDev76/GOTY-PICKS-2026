import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { CIERRE } from "@/lib/cierre";

/**
 * Refresca la sesión de Supabase (el token dura una hora) y reescribe sus cookies, antes de que la página la lea.
 * Solo en las rutas que usan la sesión: la portada y /the-game-awards-2026 siguen estáticas y no pasan por aquí.
 * No decide permisos: eso lo hacen las páginas y, sobre todo, Row Level Security en la base.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (CIERRE || !url || !key) return NextResponse.next();

  let respuesta = NextResponse.next({ request });
  const db = createServerClient(url, key, {
    cookieOptions: { httpOnly: true }, // igual que en src/lib/sesion.ts
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(lista, encabezados) {
        // En la petición, para que la página vea la sesión nueva; en la respuesta, para que el navegador la guarde.
        for (const { name, value } of lista) request.cookies.set(name, value);
        respuesta = NextResponse.next({ request });
        for (const { name, value, options } of lista) respuesta.cookies.set(name, value, options);
        // Encabezados anti-caché que pide @supabase/ssr al escribir la sesión.
        for (const [nombre, valor] of Object.entries(encabezados ?? {})) respuesta.headers.set(nombre, valor);
      },
    },
  });

  // Sin nada entre crear el cliente y esta llamada: es la que refresca el token si hace falta.
  await db.auth.getClaims();
  return respuesta;
}

export const config = {
  matcher: ["/ranking", "/admin/:path*"],
};
