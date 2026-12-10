import { CATEGORIAS, categoriasPrincipales } from "@/data/nominados";
import { codificar, decodificar, type Pick } from "./picks";
import { LIGAS } from "./puntaje";

/**
 * Boletas de invitados (/admin/invitados): gente que mandó su boleta sin entrar con Google y que el admin
 * registra a mano. Aquí solo lo que no toca red, para probarlo aparte: del formulario o del link a picks.
 */

/** Las categorías del formulario: las 10 principales en el orden de la boleta (primero las de Las 5). */
export function categoriasFormulario() {
  const las5 = new Set(categoriasPrincipales(5));
  const las10 = categoriasPrincipales(10);
  const orden = (cs: typeof las10) => cs.map((c) => CATEGORIAS.indexOf(c)).sort((a, b) => a - b);
  return {
    las5: orden(las10.filter((c) => las5.has(c))),
    resto: orden(las10.filter((c) => !las5.has(c))),
  };
}

/** Valor del selector de 💰 que copia el ❤️ (lo más común: casi todos los ponen iguales). */
export const IGUAL = "=";

/** Un índice de nominado del formulario, o null si viene vacío o no existe en la categoría. */
function nominado(valor: FormDataEntryValue | null, cat: number): number | null {
  if (typeof valor !== "string" || valor === "") return null;
  const i = Number(valor);
  return Number.isInteger(i) && i >= 0 && i < CATEGORIAS[cat].nominados.length ? i : null;
}

/** Picks de los selectores `fav-<cat>` y `bet-<cat>` (en `bet`, IGUAL = el mismo que el ❤️). */
export function picksDeSelectores(formulario: FormData): Pick[] {
  const { las5, resto } = categoriasFormulario();
  const picks: Pick[] = [];
  for (const cat of [...las5, ...resto].sort((a, b) => a - b)) {
    const fav = nominado(formulario.get(`fav-${cat}`), cat);
    const valorBet = formulario.get(`bet-${cat}`);
    const bet = valorBet === IGUAL ? fav : nominado(valorBet, cat);
    if (fav !== null || bet !== null) picks.push({ cat, fav, bet });
  }
  return picks;
}

/**
 * El código de un link de la app (`/resultado?p=…`, `/?p=…`, con o sin dominio) o el código suelto.
 * Null si no trae una boleta válida. Se devuelve re-codificado: limpio y en orden.
 */
export function codigoDeLink(texto: string): string | null {
  const limpio = texto.trim();
  if (!limpio) return null;
  let codigo = limpio;
  if (!/^[0-9a-z_]+$/.test(limpio)) {
    try {
      codigo = new URL(limpio, "https://goty.invalid").searchParams.get("p") ?? "";
    } catch {
      return null;
    }
  }
  const picks = decodificar(codigo);
  return picks.length > 0 ? codificar(picks) : null;
}

/** Las categorías de Las 5 a las que les falta pick (vacío = la boleta entra al ranking). */
export function faltanParaLas5(picks: Pick[]): number[] {
  const tiene = new Set(picks.map((p) => p.cat));
  return [...(LIGAS.find((l) => l.id === "5")?.cats ?? [])].filter((c) => !tiene.has(c)).sort((a, b) => a - b);
}

