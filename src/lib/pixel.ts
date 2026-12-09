/**
 * Iconos en pixel art dibujados a mano: cada letra de `filas` es un píxel
 * ("." = vacío) y su color sale de `colores`. Los usa la app (IconoPixel)
 * y la imagen para Instagram (como SVG), así ambos se ven idénticos.
 */
const ICONOS = {
  // ❤️ Quiero que gane
  corazon: {
    colores: { r: "#e8173f", h: "#ff8aa0", d: "#a10e2c" },
    filas: [
      ".rr...rr.",
      "rhhr.rrrr",
      "rhrrrrrrr",
      "rrrrrrrrr",
      ".rrrrrrd.",
      "..rrrrd..",
      "...rrd...",
      "....d....",
    ],
  },
  // 💰 Apostaría
  moneda: {
    colores: { o: "#a8741f", f: "#eab84a", s: "#fff0b8", d: "#c48f2c" },
    filas: [
      "...oooo...",
      ".ooffffoo.",
      ".osffdffo.",
      "osfffdfffo",
      "osfffdfffo",
      "offffdfffo",
      "offffdfffo",
      ".offfdffo.",
      ".ooffffoo.",
      "...oooo...",
    ],
  },
  // Cuadros del giro de la moneda (página 404). Misma rejilla 10×10 que `moneda` para que no salten.
  moneda2: {
    colores: { o: "#a8741f", f: "#eab84a", s: "#fff0b8", d: "#c48f2c" },
    filas: [
      "...oooo...",
      "..offffo..",
      ".osffdffo.",
      ".osffdffo.",
      ".osffdffo.",
      ".offfdffo.",
      ".offfdffo.",
      ".offfdffo.",
      "..offffo..",
      "...oooo...",
    ],
  },
  moneda3: {
    colores: { o: "#a8741f", f: "#eab84a", s: "#fff0b8" },
    filas: [
      "....oo....",
      "...osfo...",
      "...osfo...",
      "...osfo...",
      "...osfo...",
      "...offo...",
      "...offo...",
      "...offo...",
      "...offo...",
      "....oo....",
    ],
  },
  // De canto
  moneda4: {
    colores: { o: "#a8741f", f: "#eab84a" },
    filas: [
      "....oo....",
      "....fo....",
      "....fo....",
      "....fo....",
      "....fo....",
      "....fo....",
      "....fo....",
      "....fo....",
      "....fo....",
      "....oo....",
    ],
  },
  // Trofeo del minijuego de la 404 (14×16: a 8 px por píxel mide 128 px de alto).
  trofeo: {
    colores: { o: "#a8741f", f: "#eab84a", s: "#fff0b8", d: "#c48f2c", m: "#6e4c17" },
    filas: [
      "..oooooooooo..",
      "ooossfffffdooo",
      "o.osffffffdo.o",
      "o.osffffffdo.o",
      ".oosffffffdoo.",
      "...osffffdo...",
      "...osffffdo...",
      "....offfdo....",
      ".....offo.....",
      "......fd......",
      "......fd......",
      ".....offo.....",
      "...oooooooo...",
      "...mmmmmmmm...",
      "..mmmmmmmmmm..",
      "..mmmmmmmmmm..",
    ],
  },
  // Logo: estatuilla abrazando un corazón (10×15: usarla a 30, 45 o 60 px de alto para que cada píxel caiga exacto).
  // El favicon (src/app/icon.svg, favicon.ico, apple-icon.png) es este mismo dibujo sobre el fondo índigo.
  estatuilla: {
    colores: { f: "#eab84a", s: "#fff0b8", c: "#c48f2c", o: "#a8741f", g: "#6e4c17", r: "#e8173f", h: "#ff8aa0", d: "#a10e2c" },
    filas: [
      "...sfff...",
      "...sffc...",
      "...fccc...",
      "....fc....",
      ".ffffffff.",
      ".frrffrrf.",
      ".frhrrrrf.",
      ".srrrrrdc.",
      "..frrrdf..",
      "...frdc...",
      "...sffc...",
      "...f..c...",
      ".oooooooo.",
      "gggggggggg",
      "gggggggggg",
    ],
  },
  // Acierto en la boleta (8×8, como el corazón de alto: a 16 px cada píxel mide 2).
  palomita: {
    colores: { s: "#fff0b8", f: "#eab84a", o: "#a8741f" },
    filas: [
      ".......s",
      "......sf",
      ".....sfo",
      "s...sfo.",
      "fs.sfo..",
      "ofsfo...",
      ".ofo....",
      "..o.....",
    ],
  },
  // Fallo en la boleta: tenue, para que no compita con el oro de los aciertos.
  tache: {
    colores: { t: "#a49dc7", d: "#6e6896" },
    filas: [
      "tt....tt",
      "ttt..ttt",
      ".tttttt.",
      "..tttt..",
      "..dddd..",
      ".dddddd.",
      "ddd..ddd",
      "dd....dd",
    ],
  },
  // Cursor de menú
  cursor: {
    colores: { x: "#eab84a" },
    filas: ["x...", "xx..", "xxx.", "xxxx", "xxx.", "xx..", "x..."],
  },
  // Botón del menú de pausa (8×8: a 16 px cada píxel mide 2).
  menu: {
    colores: { x: "#eab84a" },
    filas: ["xxxxxxxx", "xxxxxxxx", "........", "xxxxxxxx", "xxxxxxxx", "........", "xxxxxxxx", "xxxxxxxx"],
  },
} satisfies Record<string, { colores: Record<string, string>; filas: string[] }>;

export type NombrePixel = keyof typeof ICONOS;

export type DibujoPixel = {
  ancho: number;
  alto: number;
  /** Tramos horizontales del mismo color (menos elementos que un rect por píxel). */
  tramos: { x: number; y: number; largo: number; color: string }[];
};

/** Tramos horizontales de la misma letra en una rejilla de `filas` ("." = vacío). */
function tramosDe(filas: string[]) {
  const tramos: { x: number; y: number; largo: number; letra: string }[] = [];
  filas.forEach((fila, y) => {
    let x = 0;
    while (x < fila.length) {
      const letra = fila[x];
      let fin = x + 1;
      while (fin < fila.length && fila[fin] === letra) fin++;
      if (letra !== ".") tramos.push({ x, y, largo: fin - x, letra });
      x = fin;
    }
  });
  return tramos;
}

export function dibujoPixel(nombre: NombrePixel): DibujoPixel {
  const { colores, filas } = ICONOS[nombre];
  const paleta: Record<string, string> = colores;
  const tramos = tramosDe(filas).map(({ letra, ...t }) => ({ ...t, color: paleta[letra] }));
  return { ancho: filas[0].length, alto: filas.length, tramos };
}

export function svgPixel(nombre: NombrePixel): string {
  const { ancho, alto, tramos } = dibujoPixel(nombre);
  const rects = tramos
    .map((t) => `<rect x="${t.x}" y="${t.y}" width="${t.largo}" height="1" fill="${t.color}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" shape-rendering="crispEdges">${rects}</svg>`;
}

/**
 * Baldosa de una trama de fondo (los temas de la boleta, src/lib/temas.ts): "#" = píxel del color, "+" = el mismo
 * a media opacidad. Se repite como fondo; mide un píxel del dibujo por unidad, así que se escala a múltiplos exactos.
 */
export function svgTrama(filas: string[], color: string, opacidad: number): string {
  const rects = tramosDe(filas)
    .map(
      (t) =>
        `<rect x="${t.x}" y="${t.y}" width="${t.largo}" height="1"${t.letra === "+" ? ' fill-opacity="0.5"' : ""}/>`,
    )
    .join("");
  const ancho = filas[0].length;
  const alto = filas.length;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" shape-rendering="crispEdges"><g fill="${color}" opacity="${opacidad}">${rects}</g></svg>`;
}

/*
 * Dígitos gruesos de 6×11 (trazos de 2 píxeles) para escribir números en pixel art: el año de
 * la edición en la portada. "#" = píxel encendido; el color lo pone quien los dibuja.
 */
const DIGITOS: Record<string, string[]> = {
  "0": [".####.", "######", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", "######", ".####."],
  "1": ["..##..", ".###..", "####..", "..##..", "..##..", "..##..", "..##..", "..##..", "..##..", "######", "######"],
  "2": [".####.", "######", "##..##", "....##", "...###", "..###.", ".###..", "###...", "##....", "######", "######"],
  "3": ["#####.", "######", "....##", "....##", "..####", "..####", "....##", "....##", "....##", "######", "#####."],
  "4": ["...###", "..####", ".##.##", "##..##", "##..##", "######", "######", "....##", "....##", "....##", "....##"],
  "5": ["######", "######", "##....", "##....", "#####.", "######", "....##", "....##", "##..##", "######", ".####."],
  "6": [".####.", "#####.", "##....", "##....", "#####.", "######", "##..##", "##..##", "##..##", "######", ".####."],
  "7": ["######", "######", "....##", "....##", "...##.", "...##.", "..##..", "..##..", "..##..", "..##..", "..##.."],
  "8": [".####.", "######", "##..##", "##..##", ".####.", ".####.", "##..##", "##..##", "##..##", "######", ".####."],
  "9": [".####.", "######", "##..##", "##..##", "##..##", "######", ".#####", "....##", "....##", ".#####", ".####."],
};
const ANCHO_DIGITO = 6;
export const ALTO_DIGITO = 11;

/** Píxeles de un número escrito con DIGITOS (1 píxel de separación entre cifras). */
export function celdasNumero(texto: string) {
  const paso = ANCHO_DIGITO + 1;
  const celdas: { x: number; y: number; cifra: number }[] = [];
  [...texto].forEach((c, cifra) => {
    DIGITOS[c]?.forEach((fila, y) => {
      [...fila].forEach((p, x) => {
        if (p === "#") celdas.push({ x: cifra * paso + x, y, cifra });
      });
    });
  });
  return { ancho: texto.length * paso - 1, alto: ALTO_DIGITO, celdas };
}
