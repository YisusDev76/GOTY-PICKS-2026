import type { Edicion } from "./tipos";

/** El link usa 1 carácter en base 36 por categoría y por nominado: 0-9 y a-z. */
const MAX_BASE36 = 36;
/** "Las 10 principales" necesita al menos 10 categorías con `principal`. */
const MIN_PRINCIPALES = 10;
/** Hora ISO con zona: "2026-12-10T16:00:00-08:00". */
const HORA_ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/;

/**
 * Revisa que una edición se pueda usar sin romper la app ni los links.
 * Devuelve la lista de problemas (vacía = todo bien).
 */
export function validarEdicion(edicion: Edicion): string[] {
  const problemas: string[] = [];
  const { categorias } = edicion;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(edicion.fechaCeremonia)) {
    problemas.push(`fechaCeremonia "${edicion.fechaCeremonia}" no es AAAA-MM-DD`);
  }
  for (const campo of ["inicioPreshow", "inicioTransmision"] as const) {
    const hora = edicion[campo];
    if (!HORA_ISO.test(hora)) {
      problemas.push(`${campo} "${hora}" no es una hora ISO con zona (AAAA-MM-DDTHH:MM-08:00)`);
    } else if (!hora.startsWith(edicion.fechaCeremonia)) {
      problemas.push(`${campo} "${hora}" no cae el día de la gala (${edicion.fechaCeremonia})`);
    }
  }
  if (Date.parse(edicion.inicioTransmision) < Date.parse(edicion.inicioPreshow)) {
    problemas.push("inicioTransmision es antes que inicioPreshow (el cierre tiene que ser antes o a la misma hora)");
  }
  if (categorias.length > MAX_BASE36) {
    problemas.push(`hay ${categorias.length} categorías; el link admite ${MAX_BASE36} como máximo`);
  }

  const ids = new Set<string>();
  for (const c of categorias) {
    const donde = `categoría "${c.id}"`;
    if (!/^[a-z0-9-]+$/.test(c.id)) problemas.push(`${donde}: el id solo admite minúsculas, números y guiones`);
    if (ids.has(c.id)) problemas.push(`${donde}: id repetido`);
    ids.add(c.id);
    if (!c.nombre.trim() || !c.nombreOriginal.trim()) problemas.push(`${donde}: falta nombre o nombreOriginal`);

    if (c.nominados.length < 2) problemas.push(`${donde}: tiene ${c.nominados.length} nominados (mínimo 2)`);
    if (c.nominados.length > MAX_BASE36) {
      problemas.push(`${donde}: tiene ${c.nominados.length} nominados; el link admite ${MAX_BASE36}`);
    }
    const vistos = new Set<string>();
    for (const nom of c.nominados) {
      const clave = `${nom.titulo}|${nom.detalle ?? ""}`;
      if (!nom.titulo.trim()) problemas.push(`${donde}: hay un nominado sin título`);
      if (vistos.has(clave)) problemas.push(`${donde}: "${nom.titulo}" está repetido`);
      vistos.add(clave);
    }
  }

  // `principal` tiene que ser exactamente 1, 2, 3... sin huecos ni repetidos.
  const principales = categorias.filter((c) => c.principal !== undefined);
  const porNumero = new Map<number, string[]>();
  for (const c of principales) porNumero.set(c.principal!, [...(porNumero.get(c.principal!) ?? []), c.id]);
  for (const [p, cats] of porNumero) {
    if (!Number.isInteger(p) || p < 1) problemas.push(`principal ${p} en "${cats.join('", "')}": usa 1, 2, 3...`);
    if (cats.length > 1) problemas.push(`principal ${p} está repetido en "${cats.join('", "')}"`);
  }
  const faltan: number[] = [];
  for (let p = 1; p <= Math.max(0, ...porNumero.keys()); p++) if (!porNumero.has(p)) faltan.push(p);
  if (faltan.length > 0) problemas.push(`principal: falta el ${faltan.join(", ")} (no puede haber huecos)`);
  if (principales.length < MIN_PRINCIPALES) {
    problemas.push(`hay ${principales.length} categorías con principal; "Las 10" necesita ${MIN_PRINCIPALES}`);
  }

  return [...new Set(problemas)];
}
