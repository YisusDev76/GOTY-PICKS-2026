import { NextResponse, type NextRequest } from "next/server";
import { clienteSesion } from "@/lib/sesion";

/**
 * GET /auth/callback?code=...&next=/ranking
 * Google → Supabase → aquí. Canjea el código por la sesión (la guarda en cookies) y vuelve a `next`.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const destino = rutaInterna(url.searchParams.get("next"));

  const db = await clienteSesion();
  if (code && db) {
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(destino, url.origin));
    console.error("Supabase exchangeCodeForSession", error.message);
  }
  // Sin código: canceló en Google o Supabase devolvió ?error=...
  return NextResponse.redirect(new URL("/ranking?login=error", url.origin));
}

/** Solo rutas de este sitio ("/algo", nunca "//otro.com" ni "/\otro.com"): sin open redirect. */
function rutaInterna(ruta: string | null): string {
  return ruta && /^\/(?![/\\])/.test(ruta) ? ruta : "/ranking";
}
