import type { PickLegible } from "@/lib/picks";
import { svgTrama } from "@/lib/pixel";

/*
 * Temas de la boleta: el "terciopelo" toma la paleta del Juego del Año que marcaste con ❤️ (o con 💰 si no hay ❤️).
 * La boleta es la misma: el membrete, el nombre en oro foil, el ❤️ rojo y la 💰 de oro no cambian nunca.
 * Cambian fondo, panel, filetes, títulos de categoría, perforado, la luz y una trama de píxel propia.
 * Sin logos de los juegos: el motivo de cada tema es un dibujo nuestro.
 *
 * Lo leen la boleta de la app (VistaBoleta, como variables CSS) y la imagen de next/og (api/imagen):
 * por eso todo va en hex y rgba, que Satori entiende igual que el navegador.
 */

export type Trama = {
  /** "#" = píxel del color de la trama, "+" = el mismo a media opacidad, "." = vacío. */
  filas: string[];
  color: string;
  opacidad: number;
};

export type Tema = {
  id: string;
  /** Va en la boleta: "EDICIÓN BOSQUE". Vacío en la gala (la de siempre no se anuncia). */
  nombre: string;
  fondo: string;
  panel: string;
  borde: string;
  tenue: string;
  /** Filetes del marco, títulos de categoría y líneas: el "oro" del tema. */
  acento: string;
  acentoClaro: string;
  acentoOscuro: string;
  /**
   * Reflector y piso: degradados `radial-gradient(ellipse at X Y, …)` (la forma que entiende Satori). Solo
   * radiales: VistaBoleta cuenta las capas buscando "radial-gradient(" para darle a cada una su tamaño.
   */
  luces: string;
  trama: Trama | null;
};

const piso = (rgb: string) => `radial-gradient(ellipse at 50% 100%, rgba(${rgb},0.85) 0%, rgba(${rgb},0) 60%)`;

/** La de siempre: terciopelo índigo y oro. Mismos valores que los tokens de globals.css. */
export const TEMA_GALA: Tema = {
  id: "gala",
  nombre: "",
  fondo: "#120e2a",
  panel: "#1c1740",
  borde: "#322b5c",
  tenue: "#a49dc7",
  acento: "#eab84a",
  acentoClaro: "#fbe3a1",
  acentoOscuro: "#a8741f",
  luces: `radial-gradient(ellipse at 50% 0%, rgba(206,196,255,0.20) 0%, rgba(206,196,255,0) 55%), ${piso("6,4,18")}`,
  trama: null,
};

/** Por slug del catálogo (src/data/juegos.ts): los nominados a Juego del Año 2026. */
const TEMAS: Record<string, Tema> = {
  // Bosque al amanecer: verde profundo, oro y luciérnagas.
  "zelda-ocarina": {
    id: "bosque",
    nombre: "Bosque",
    fondo: "#0b2116",
    panel: "#11301f",
    borde: "#25503a",
    tenue: "#a3c4ab",
    acento: "#eab84a",
    acentoClaro: "#fbe3a1",
    acentoOscuro: "#a8741f",
    luces: `radial-gradient(ellipse at 50% 0%, rgba(214,240,140,0.22) 0%, rgba(214,240,140,0) 55%), ${piso("3,12,7")}`,
    trama: {
      color: "#d6f08a",
      opacidad: 0.17,
      filas: [
        "........................",
        "........................",
        "....+...................",
        "...+#+..................",
        "....+...................",
        "........................",
        "...............#........",
        "........................",
        "........................",
        "........................",
        "......................#.",
        "........................",
        "........................",
        "..#.....................",
        "........................",
        "...................+....",
        "..................+#+...",
        "...................+....",
        "........................",
        "..........#.............",
        "........................",
        "........................",
        "........................",
        "........................",
      ],
    },
  },
  // Atardecer en la playa: morado, rosa y naranja, con líneas de pantalla.
  gta6: {
    id: "atardecer",
    nombre: "Atardecer",
    fondo: "#1c0a2c",
    panel: "#2a0f3c",
    borde: "#552670",
    tenue: "#d2acd9",
    acento: "#ff7ab8",
    acentoClaro: "#ffb98a",
    acentoOscuro: "#b3407f",
    luces:
      "radial-gradient(ellipse at 50% 100%, rgba(255,128,80,0.34) 0%, rgba(255,128,80,0) 60%), radial-gradient(ellipse at 50% 0%, rgba(255,111,181,0.16) 0%, rgba(255,111,181,0) 50%)",
    trama: { color: "#ffb98a", opacidad: 0.08, filas: ["##", "..", "..", "..", "..", ".."] },
  },
  // Lluvia de noche: carbón, rojo sangre en una esquina y plata fría.
  "re-requiem": {
    id: "lluvia",
    nombre: "Lluvia",
    fondo: "#140a0c",
    panel: "#1e1113",
    borde: "#46262b",
    tenue: "#bcadb0",
    acento: "#dfe3e8",
    acentoClaro: "#ffffff",
    acentoOscuro: "#8e959e",
    luces:
      "radial-gradient(ellipse at 0% 100%, rgba(200,16,46,0.38) 0%, rgba(200,16,46,0) 60%), radial-gradient(ellipse at 70% 0%, rgba(220,228,240,0.10) 0%, rgba(220,228,240,0) 50%)",
    trama: {
      color: "#c9d4e0",
      opacidad: 0.12,
      filas: [
        "................",
        "...#............",
        "...#............",
        "...+............",
        "................",
        "................",
        "...........#....",
        "...........#....",
        "...........+....",
        "................",
        "................",
        ".......#........",
        ".......#........",
        ".......+........",
        "..............#.",
        "..............+.",
      ],
    },
  },
  // Tinta y bronce: verdinegro de piedra con trazos de pincel en diagonal.
  "phantom-blade-zero": {
    id: "tinta",
    nombre: "Tinta",
    fondo: "#131a17",
    panel: "#1b2420",
    borde: "#36443d",
    tenue: "#a9b5ae",
    acento: "#cf9a5a",
    acentoClaro: "#efcd9a",
    acentoOscuro: "#80592b",
    luces: `radial-gradient(ellipse at 15% 0%, rgba(176,196,184,0.20) 0%, rgba(176,196,184,0) 60%), ${piso("3,6,4")}`,
    trama: {
      color: "#c4d0c8",
      opacidad: 0.12,
      filas: [
        "...........#",
        "..........#.",
        ".........+..",
        "............",
        ".......#....",
        "......#.....",
        ".....#......",
        "....+.......",
        "............",
        "..+.........",
        ".#..........",
        "#...........",
      ],
    },
  },
  // Smoking: negro cálido, champán y una celosía art déco.
  "007-first-light": {
    id: "smoking",
    nombre: "Smoking",
    fondo: "#0e0c09",
    panel: "#18150f",
    borde: "#3d3526",
    tenue: "#b9af96",
    acento: "#dcbc7c",
    acentoClaro: "#f6e3b4",
    acentoOscuro: "#8f7442",
    luces: `radial-gradient(ellipse at 50% 0%, rgba(246,227,180,0.17) 0%, rgba(246,227,180,0) 55%), ${piso("0,0,0")}`,
    trama: {
      color: "#dcbc7c",
      opacidad: 0.08,
      filas: [
        "#..............#",
        ".#............#.",
        "..#..........#..",
        "...#........#...",
        "....#......#....",
        ".....#....#.....",
        "......#..#......",
        ".......##.......",
        ".......##.......",
        "......#..#......",
        ".....#....#.....",
        "....#......#....",
        "...#........#...",
        "..#..........#..",
        ".#............#.",
        "#..............#",
      ],
    },
  },
  // Concreto: gris cálido, rojo-naranja y paneles de cimbra con sus agujeros.
  "control-resonant": {
    id: "concreto",
    nombre: "Concreto",
    fondo: "#1b1615",
    panel: "#251e1c",
    borde: "#4d3d38",
    tenue: "#bfb1ab",
    acento: "#ff6a45",
    acentoClaro: "#ffb08f",
    acentoOscuro: "#b33a1f",
    luces: `radial-gradient(ellipse at 50% 0%, rgba(255,110,60,0.20) 0%, rgba(255,110,60,0) 55%), ${piso("8,5,4")}`,
    trama: {
      color: "#e8d8d2",
      opacidad: 0.05,
      filas: [
        "########################",
        "#.......................",
        "#.......................",
        "#.......................",
        "#.......................",
        "#.....+...........+.....",
        "#.......................",
        "#.......................",
        "#.......................",
        "#.......................",
        "#.......................",
        "#.......................",
      ],
    },
  },
};

/**
 * El tema de una boleta: el del ❤️ en Juego del Año (la categoría principal 1); si no hay ❤️, el de la 💰;
 * si la boleta no trae Juego del Año o el juego no tiene tema, la gala de siempre.
 * `clasica`: quien eligió «Clásica» en la boleta (`t=clasica` en la URL) se queda con la gala.
 */
export function temaDe(filas: PickLegible[], clasica = false): Tema {
  if (clasica) return TEMA_GALA;
  const goty = filas.find((f) => f.categoria.principal === 1);
  const juego = (goty?.fav ?? goty?.bet)?.juego;
  return (juego && TEMAS[juego]) || TEMA_GALA;
}

/** La trama como imagen: data URI del SVG y su tamaño a `escala` px por píxel. */
export function imagenTrama(trama: Trama, escala: number) {
  const svg = svgTrama(trama.filas, trama.color, trama.opacidad);
  return {
    // El SVG es ASCII puro: btoa sirve igual en el servidor y en el navegador.
    url: `url("data:image/svg+xml;base64,${btoa(svg)}")`,
    ancho: trama.filas[0].length * escala,
    alto: trama.filas.length * escala,
  };
}

/** "#rrggbb" con transparencia, para filetes y velos. */
export function rgba(hex: string, alfa: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${alfa})`;
}
