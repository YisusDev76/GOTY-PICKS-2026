import { codificar, decodificar, limpiarNombre } from "@/lib/picks";
import { supabase } from "@/lib/supabase";

/**
 * POST /api/boletas  { codigo: string, nombre?: string }  ->  { id: string }
 *
 * Guarda una boleta en Supabase y devuelve un id corto para compartir (/b/<id>).
 * Validamos aquí (en el servidor) porque cualquiera puede llamar a esta URL.
 *
 * Defensas, de afuera hacia adentro (ver "Protecciones" en el README):
 * 1. Vercel Firewall: límite de peticiones por IP sobre /api/* (se configura en el panel).
 * 2. Esta ruta: solo acepta peticiones de la propia app, en JSON y pequeñas, y no repite boletas.
 *    Un script puede inventar el header Origin: esto frena lo casual, no es el candado.
 * 3. La base: el trigger `fusible_boletas` rechaza inserts si entraron demasiadas en el último minuto.
 */

/** Una boleta real mide ~150 bytes; 1 KB deja margen de sobra. */
const MAX_BYTES = 1024;

/** SQLSTATE que lanza el trigger `fusible_boletas` (supabase/schema.sql). */
const FUSIBLE = "GP429";

const error = (mensaje: string, status: number) => Response.json({ error: mensaje }, { status });

export async function POST(request: Request) {
  if (!mismoOrigen(request)) {
    // Para diagnosticar en los logs de Vercel si alguna vez se rechaza a la propia app.
    console.warn("Origen rechazado", {
      origin: request.headers.get("origin"),
      host: request.headers.get("host"),
      forwardedHost: request.headers.get("x-forwarded-host"),
      url: new URL(request.url).host,
    });
    return error("Origen no permitido.", 403);
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return error("Se espera JSON.", 415);
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) {
    return error("Boleta demasiado grande.", 413);
  }

  const db = supabase();
  if (!db) return error("El backend no está configurado.", 503);

  // El content-length puede faltar o mentir: medimos también lo que de verdad llegó.
  const texto = await request.text();
  if (texto.length > MAX_BYTES) return error("Boleta demasiado grande.", 413);

  let cuerpo: { codigo?: unknown; nombre?: unknown };
  try {
    cuerpo = JSON.parse(texto);
  } catch {
    return error("JSON inválido.", 400);
  }
  if (typeof cuerpo !== "object" || cuerpo === null) return error("JSON inválido.", 400);

  const picks = decodificar(typeof cuerpo.codigo === "string" ? cuerpo.codigo : null);
  if (picks.length === 0) return error("Boleta inválida.", 400);

  const codigo = codificar(picks); // re-codificado: solo guardamos datos normalizados
  const nombre = limpiarNombre(typeof cuerpo.nombre === "string" ? cuerpo.nombre : "") || null;

  // La misma boleta (mismos picks y mismo nombre) ya guardada: devolvemos su link en vez de otra fila.
  // Así un doble toque o el mismo spam repetido no llenan la base.
  const consulta = db.from("boletas").select("id").eq("codigo", codigo);
  const { data: existente } = await (nombre ? consulta.eq("nombre", nombre) : consulta.is("nombre", null))
    .limit(1)
    .maybeSingle();
  if (existente) return Response.json({ id: existente.id }, { status: 200 });

  const fila = { id: idCorto(), codigo, nombre };
  const { error: fallo } = await db.from("boletas").insert(fila);
  if (fallo) {
    if (fallo.code === FUSIBLE) {
      return error("Hay muchas boletas guardándose ahora; intenta en un minuto.", 429);
    }
    console.error("Supabase insert", fallo);
    return error("No se pudo guardar.", 500);
  }
  return Response.json({ id: fila.id }, { status: 201 });
}

/**
 * ¿La petición viene de una página de la propia app? El host del header Origin tiene que ser uno de
 * los hosts de esta app: el de la petición (local y red local en `npm run dev`) o los que Vercel
 * expone en sus variables de sistema (dominio de producción, del deploy y de la rama, para previews).
 * En Vercel el header Host no siempre es el dominio público, por eso no basta con compararlo a él.
 */
function mismoOrigen(request: Request): boolean {
  const sitio = request.headers.get("sec-fetch-site");
  if (sitio && sitio !== "same-origin") return false;

  const origen = request.headers.get("origin");
  if (!origen) return false;
  let host: string;
  try {
    host = new URL(origen).host;
  } catch {
    return false;
  }

  const propios = [
    request.headers.get("x-forwarded-host"),
    request.headers.get("host"),
    new URL(request.url).host,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
  ];
  return propios.some((p) => p != null && p.split(",").some((h) => h.trim() === host));
}

/** 8 caracteres de [a-z0-9]: ~2.8 billones de combinaciones, suficiente para no chocar. */
function idCorto(): string {
  const alfabeto = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => alfabeto[b % alfabeto.length]).join("");
}
