import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { dibujoPixel, svgPixel } from "@/lib/pixel";
import { rgba, TEMA_GALA, type Tema } from "@/lib/temas";

/*
 * Piezas compartidas por las imágenes que genera next/og (Satori): la boleta de
 * Instagram (api/imagen) y la vista previa de la portada (opengraph-image).
 * Satori no lee CSS, así que los colores se repiten aquí a mano.
 */

// Mismos valores que los tokens de globals.css.
export const C = {
  fondo: "#120e2a",
  amor: "#e8173f",
  oro: "#eab84a",
  oroClaro: "#fbe3a1",
  oroOscuro: "#a8741f",
  marfil: "#f4ead6",
  tenue: "#a49dc7",
};

/** Terciopelo con su luz (reflector y piso) según el tema de la boleta (src/lib/temas.ts). */
export function fondoDe(tema: Tema) {
  return { backgroundColor: tema.fondo, backgroundImage: tema.luces } as const;
}

/** El de siempre: terciopelo índigo con reflector arriba y sombra al piso. */
export const fondoTerciopelo = fondoDe(TEMA_GALA);

/** Oro foil (mismo degradado que `texto-oro` en globals.css). */
export const oroFoil = {
  backgroundImage: `linear-gradient(175deg, ${C.oroClaro} 10%, ${C.oro} 45%, ${C.oroOscuro} 80%, #e9c26a 100%)`,
  backgroundClip: "text",
  color: "transparent",
} as const;

// Las fuentes no dependen de la petición: se leen una sola vez al cargar el módulo.
const carpeta = join(process.cwd(), "src/assets/fonts");
const archivos = Promise.all(
  ["InstrumentSerif-Regular.ttf", "InstrumentSerif-Italic.ttf", "Silkscreen-Regular.ttf", "Inter-Medium.ttf", "Inter-ExtraBold.ttf"].map(
    (f) => readFile(join(carpeta, f)),
  ),
);

/** Las fuentes de la app en el formato que pide ImageResponse. */
export async function fuentes() {
  const [serif, serifItalica, pixel, interMedium, interBold] = await archivos;
  return [
    { name: "Instrument Serif", data: serif, weight: 400 as const, style: "normal" as const },
    { name: "Instrument Serif", data: serifItalica, weight: 400 as const, style: "italic" as const },
    { name: "Silkscreen", data: pixel, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: interMedium, weight: 500 as const, style: "normal" as const },
    { name: "Inter", data: interBold, weight: 800 as const, style: "normal" as const },
  ];
}

/** Iconos de píxel como imagen: los mismos que dibuja la app. */
const ICONO = Object.fromEntries(
  (["corazon", "moneda", "cursor", "estatuilla", "palomita", "tache"] as const).map((n) => {
    const { ancho, alto } = dibujoPixel(n);
    return [n, { src: `data:image/svg+xml;base64,${Buffer.from(svgPixel(n)).toString("base64")}`, proporcion: ancho / alto }];
  }),
) as Record<"corazon" | "moneda" | "cursor" | "estatuilla" | "palomita" | "tache", { src: string; proporcion: number }>;

export function Icono({ nombre, tam }: { nombre: keyof typeof ICONO; tam: number }) {
  const { src, proporcion } = ICONO[nombre];
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- Satori solo entiende <img>
  return <img src={src} width={Math.round(tam * proporcion)} height={tam} />;
}

/**
 * Doble filete con un píxel en cada esquina, del acento del tema (oro en la gala).
 * Satori no estira con right/bottom: medidas explícitas.
 */
export function Marco({ margen, ancho, alto, color = C.oro }: { margen: number; ancho: number; alto: number; color?: string }) {
  const px = 12;
  const a = margen - px / 2;
  const esquinas = [
    { top: a, left: a },
    { top: a, left: ancho - a - px },
    { top: alto - a - px, left: a },
    { top: alto - a - px, left: ancho - a - px },
  ];
  const filete = (m: number, borde: string) => (
    <div
      style={{ position: "absolute", top: m, left: m, width: ancho - 2 * m, height: alto - 2 * m, border: borde, display: "flex" }}
    />
  );
  return (
    <>
      {filete(margen, `2px solid ${rgba(color, 0.7)}`)}
      {filete(margen + 10, `1px solid ${rgba(color, 0.28)}`)}
      {esquinas.map((pos, i) => (
        <div key={i} style={{ position: "absolute", width: px, height: px, backgroundColor: color, display: "flex", ...pos }} />
      ))}
    </>
  );
}

/** Dominio público del sitio (sin https://) para escribirlo en las imágenes. */
export function dominio(request?: Request): string {
  return process.env.VERCEL_PROJECT_PRODUCTION_URL ?? (request ? new URL(request.url).host : "localhost:3000");
}

/**
 * Carátula de un juego como data URI, para Satori (que no entiende WebP: por eso hay copias JPG en
 * src/assets/portadas, hechas por scripts/portadas.mjs). null si el juego no tiene. Se lee una vez por slug.
 */
const caratulas = new Map<string, Promise<string | null>>();
export function caratula(slug: string | undefined): Promise<string | null> {
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) return Promise.resolve(null);
  if (!caratulas.has(slug)) {
    caratulas.set(
      slug,
      readFile(join(process.cwd(), "src/assets/portadas", `${slug}.jpg`))
        .then((b) => `data:image/jpeg;base64,${b.toString("base64")}`)
        .catch(() => null),
    );
  }
  return caratulas.get(slug)!;
}
