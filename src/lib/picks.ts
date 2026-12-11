import { CATEGORIAS, categoriasPrincipales, EDICION, type Categoria, type Nominado } from "@/data/nominados";

/**
 * Una boleta = lista de categorías elegidas, y en cada una dos picks:
 *  - fav (❤): el que quieres que gane
 *  - bet (💰): por el que apostarías
 * Guardamos índices (posición en src/data/nominados.ts), no textos.
 */
export type Pick = {
  cat: number; // índice en CATEGORIAS
  fav: number | null; // índice del nominado
  bet: number | null;
};

export type Boleta = {
  nombre: string;
  picks: Pick[];
};

/**
 * Codificación compacta para URLs: 3 caracteres por categoría.
 *   [categoría en base36][fav][bet]   ("_" = sin elegir)
 * Ejemplo: "02_" = categoría 0, ❤ nominado 2, 💰 sin elegir.
 * 30 categorías caben en 90 caracteres: ideal para links y para la imagen.
 */
const VACIO = "_";

export function codificar(picks: Pick[]): string {
  return picks
    .map(
      (p) =>
        p.cat.toString(36) +
        (p.fav === null ? VACIO : p.fav.toString(36)) +
        (p.bet === null ? VACIO : p.bet.toString(36)),
    )
    .join("");
}

export function decodificar(codigo: string | null | undefined): Pick[] {
  if (!codigo || codigo.length % 3 !== 0 || codigo.length > 3 * CATEGORIAS.length) {
    return [];
  }
  const picks: Pick[] = [];
  const vistas = new Set<number>();
  for (let i = 0; i < codigo.length; i += 3) {
    const cat = parseInt(codigo[i], 36);
    const categoria = CATEGORIAS[cat];
    if (!categoria || vistas.has(cat)) return []; // código inválido: mejor nada que basura
    vistas.add(cat);
    const leer = (c: string) => {
      if (c === VACIO) return null;
      const idx = parseInt(c, 36);
      return Number.isInteger(idx) && idx < categoria.nominados.length ? idx : NaN;
    };
    const fav = leer(codigo[i + 1]);
    const bet = leer(codigo[i + 2]);
    if (Number.isNaN(fav) || Number.isNaN(bet)) return [];
    // Basta con uno de los dos; una categoría sin ninguno no aporta nada a la boleta.
    if (fav !== null || bet !== null) picks.push({ cat, fav, bet });
  }
  return picks;
}

/**
 * Limpia el nombre que el usuario escribe (se muestra en la imagen).
 * Quitamos emojis porque la fuente de la imagen no los trae.
 */
export function limpiarNombre(nombre: string | null | undefined): string {
  return (nombre ?? "")
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 30);
}

export type PickLegible = {
  categoria: Categoria;
  fav: Nominado | null;
  bet: Nominado | null;
};

export function legible(picks: Pick[]): PickLegible[] {
  return picks.map((p) => {
    const categoria = CATEGORIAS[p.cat];
    return {
      categoria,
      fav: p.fav === null ? null : categoria.nominados[p.fav],
      bet: p.bet === null ? null : categoria.nominados[p.bet],
    };
  });
}

/**
 * Solo los picks de las `cuantas` categorías principales, en el orden de la boleta.
 * Sirve para sacar una imagen más limpia sin tocar la boleta completa.
 */
export function recortarPrincipales(picks: Pick[], cuantas: number): Pick[] {
  const principales = new Set(categoriasPrincipales(cuantas).map((c) => CATEGORIAS.indexOf(c)));
  return picks.filter((p) => principales.has(p.cat));
}

/**
 * Colores «Clásica»: la boleta con el terciopelo de siempre en vez de los colores de su Juego del Año. Viaja en la
 * URL como `t=clasica` (/resultado, /b/<id>, /api/imagen): sin él, todo se ve como antes. La última elección se
 * recuerda en este navegador para volver a /resultado con ella al editar.
 */
export const CLAVE_COLORES = "goty-colores";

/** La última boleta que armaste en este navegador (su URL de /resultado): «Mi boleta» del menú. */
export const CLAVE_ULTIMA_BOLETA = "goty-ultima-boleta";
export const esClasica = (t: unknown) => t === "clasica";

/** URL relativa de la página de resultado para una boleta. */
export function urlResultado(boleta: Boleta, clasica = false): string {
  const params = new URLSearchParams({ p: codificar(boleta.picks) });
  const nombre = limpiarNombre(boleta.nombre);
  if (nombre) params.set("n", nombre);
  if (clasica) params.set("t", "clasica");
  return `/resultado?${params.toString()}`;
}

export type Formato = "post" | "historia";

export const FORMATOS: Record<Formato, { ancho: number; alto: number; nombre: string; proporcion: string }> = {
  post: { ancho: 1080, alto: 1350, nombre: "Post", proporcion: "4:5" },
  historia: { ancho: 1080, alto: 1920, nombre: "Historia", proporcion: "9:16" },
};

/**
 * `folio`: el id de la boleta guardada (/b/<id>) de la que sale la imagen. La API lo imprime solo si
 * la boleta existe y contiene estos picks, así la historia de "Las 5" apunta a la boleta completa guardada.
 * `anunciados`: cuántos ganadores había al armar la URL. Con folio guardado antes del pre-show, la imagen marca
 * los aciertos; va en la URL para que cada ganador nuevo dé otra URL y la CDN no sirva la imagen de antes.
 */
export function urlImagen(
  codigo: string,
  nombre: string,
  formato: Formato,
  folio?: string | null,
  clasica = false,
  anunciados = 0,
): string {
  const params = new URLSearchParams({ p: codigo, f: formato });
  if (nombre) params.set("n", nombre);
  if (folio) params.set("b", folio);
  if (clasica) params.set("t", "clasica");
  if (folio && anunciados > 0) params.set("r", String(anunciados));
  // La imagen se guarda en la CDN como inmutable: subir `v` cuando cambie su diseño, para que los links ya
  // compartidos no se queden con la vieja. v=2: los temas por Juego del Año (src/lib/temas.ts). v=3: el folio.
  // v=4: la línea del veredicto y, a la derecha del pie, siempre la fecha de la gala (sin "Sellada").
  // v=5: los aciertos (palomita/tache y SCORE) con `r`.
  params.set("v", "5");
  return `/api/imagen?${params.toString()}`;
}

/** ¿Están todos los `picks` en `boleta`, con el mismo ❤️ y la misma 💰? (un recorte de ella o ella misma) */
export function contenidaEn(picks: Pick[], boleta: Pick[]): boolean {
  return picks.every((p) => boleta.some((b) => b.cat === p.cat && b.fav === p.fav && b.bet === p.bet));
}

/** Fecha en que se guardó una boleta (su link corto), en hora de CDMX: "08 dic" o, con hora, "08 dic · 14:32". */
export function fechaSello(fecha: Date, conHora = false): string {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat("es-MX", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "America/Mexico_City",
    })
      .formatToParts(fecha)
      .map((p) => [p.type, p.value]),
  );
  const dia = `${partes.day} ${partes.month.replace(".", "")}`;
  return conHora ? `${dia} · ${partes.hour}:${partes.minute}` : dia;
}

/** Iniciales para la portada de respaldo: "Grand Theft Auto VI" -> "GTA". */
export function iniciales(titulo: string): string {
  const palabras = titulo
    .replace(/[:()!']/g, " ")
    .split(/\s+/)
    .filter((w) => w && !["the", "of", "and", "a", "for", "in", "to"].includes(w.toLowerCase()));
  return palabras
    .slice(0, 3)
    .map((w) => (/^\d+$/.test(w) || /^[IVX]+$/.test(w) ? w : w[0].toUpperCase()))
    .join("")
    .slice(0, 5);
}

/** Color estable a partir del texto, para que cada juego tenga siempre el mismo tono. */
export function tono(texto: string): number {
  let h = 0;
  for (const ch of texto) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

/**
 * Días que faltan para la ceremonia (0 = es hoy, negativo = ya pasó). Se cuentan días de calendario
 * en la hora local de quien mira, no horas: el 30 nov dice 10 aunque sea de noche.
 * Math.round absorbe la hora de más o de menos de un cambio de horario.
 */
export function diasParaLaGala(ahora = new Date()): number {
  const [a, m, d] = EDICION.fechaCeremonia.split("-").map(Number);
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const gala = new Date(a, m - 1, d);
  return Math.round((gala.getTime() - hoy.getTime()) / 86_400_000);
}
