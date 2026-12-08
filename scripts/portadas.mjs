// Descarga las carátulas de los juegos desde IGDB (la base de datos de juegos de Twitch) y las guarda en
// public/portadas/<slug>.webp, listas para servirse desde la propia app (mismo dominio, CDN de Vercel), y una
// copia JPG en src/assets/portadas/<slug>.jpg para la imagen de Instagram (Satori no entiende WebP).
// Se corre a mano, una vez por edición; la app nunca habla con IGDB.
//
//   node scripts/portadas.mjs                       → todos los juegos de src/data/juegos.ts sin portada
//   node scripts/portadas.mjs --todos               → también los que ya tienen archivo (los reemplaza)
//   node scripts/portadas.mjs cairn big-walk        → solo esos slugs
//   node scripts/portadas.mjs big-walk=123456       → fuerza el id de IGDB cuando la búsqueda trae otro juego
//
// Necesita TWITCH_CLIENT_ID y TWITCH_CLIENT_SECRET en .env.local (app de https://dev.twitch.tv/console).
// Usa `sharp`, que ya viene con Next. Imprime un reporte JSON (slug, título, juego de IGDB elegido) para revisar.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const ANCHO = 480; // 3:4. Tarjeta de ~173 px en celular a 3x y ~237 px en compu a 2x.
const ALTO = 640;
const CALIDAD = 78;
const DESTINO = "public/portadas";
const DESTINO_JPG = "src/assets/portadas";

process.loadEnvFile(".env.local");
const { TWITCH_CLIENT_ID: id, TWITCH_CLIENT_SECRET: secreto } = process.env;
if (!id || !secreto) throw new Error("Faltan TWITCH_CLIENT_ID y TWITCH_CLIENT_SECRET en .env.local");

// Catálogo: `slug: { titulo: "..." }` en src/data/juegos.ts.
const fuente = readFileSync("src/data/juegos.ts", "utf8");
const juegos = [...fuente.matchAll(/^\s*"?([a-z0-9-]+)"?:\s*\{\s*titulo:\s*"([^"]+)"/gm)].map(([, slug, titulo]) => ({
  slug,
  titulo,
}));

const args = process.argv.slice(2);
const todos = args.includes("--todos");
const forzados = Object.fromEntries(args.filter((a) => a.includes("=")).map((a) => a.split("=")));
const pedidos = args.filter((a) => !a.startsWith("--")).map((a) => a.split("=")[0]);
const lista = juegos.filter((j) =>
  pedidos.length ? pedidos.includes(j.slug) : todos || !existsSync(`${DESTINO}/${j.slug}.webp`),
);

const { access_token: token } = await (
  await fetch(
    `https://id.twitch.tv/oauth2/token?client_id=${id}&client_secret=${secreto}&grant_type=client_credentials`,
    { method: "POST" },
  )
).json();
if (!token) throw new Error("Twitch no dio token: revisa el Client ID y el secret");

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
async function igdb(consulta) {
  const res = await fetch("https://api.igdb.com/v4/games", {
    method: "POST",
    headers: { "Client-ID": id, Authorization: `Bearer ${token}`, "Content-Type": "text/plain" },
    body: consulta,
  });
  await esperar(300); // IGDB permite 4 peticiones por segundo
  if (!res.ok) throw new Error(`IGDB ${res.status}: ${await res.text()}`);
  return res.json();
}

const normal = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const CAMPOS = "fields name, cover.image_id, first_release_date;";

/** El juego de IGDB que corresponde al título: nombre idéntico primero, luego el primero con carátula. */
async function buscar(juego) {
  if (forzados[juego.slug]) {
    const [r] = await igdb(`${CAMPOS} where id = ${Number(forzados[juego.slug])};`);
    return r;
  }
  const resultados = await igdb(`search "${juego.titulo.replace(/"/g, "")}"; ${CAMPOS} limit 10;`);
  const conCaratula = resultados.filter((r) => r.cover?.image_id);
  return conCaratula.find((r) => normal(r.name) === normal(juego.titulo)) ?? conCaratula[0] ?? null;
}

mkdirSync(DESTINO, { recursive: true });
mkdirSync(DESTINO_JPG, { recursive: true });
const reporte = [];
for (const juego of lista) {
  try {
    const r = await buscar(juego);
    if (!r?.cover?.image_id) {
      reporte.push({ ...juego, estado: "sin carátula" });
      continue;
    }
    const url = `https://images.igdb.com/igdb/image/upload/t_cover_big_2x/${r.cover.image_id}.jpg`;
    const original = Buffer.from(await (await fetch(url)).arrayBuffer());
    const recorte = sharp(original).resize(ANCHO, ALTO, { fit: "cover", position: "attention" });
    const webp = await recorte.clone().webp({ quality: CALIDAD }).toBuffer();
    writeFileSync(`${DESTINO}/${juego.slug}.webp`, webp);
    writeFileSync(`${DESTINO_JPG}/${juego.slug}.jpg`, await recorte.clone().jpeg({ quality: 84, mozjpeg: true }).toBuffer());
    reporte.push({
      ...juego,
      estado: normal(r.name) === normal(juego.titulo) ? "ok" : "REVISAR",
      igdb: { id: r.id, nombre: r.name, anio: r.first_release_date ? new Date(r.first_release_date * 1000).getUTCFullYear() : null },
      kb: Math.round(webp.length / 1024),
    });
  } catch (e) {
    reporte.push({ ...juego, estado: "error", error: String(e) });
  }
}
console.log(JSON.stringify(reporte, null, 1));
