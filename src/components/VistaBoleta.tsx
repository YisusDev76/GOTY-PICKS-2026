import type { Nominado } from "@/data/nominados";
import { legible, type Pick } from "@/lib/picks";
import { IconoPixel } from "./IconoPixel";

const mismoJuego = (a: Nominado | null, b: Nominado | null) =>
  a != null && b != null && a.titulo === b.titulo && a.detalle === b.detalle;

/** Resumen al pie del boleto: en cuántas categorías corazón y apuesta van con el mismo juego. */
function resumen(coinciden: number, total: number): string {
  if (total === 1) return coinciden ? "Tu corazón y tu apuesta van con el mismo juego." : "Tu corazón dice una cosa y tu apuesta otra.";
  if (coinciden === total) return `Corazón y apuesta de acuerdo en las ${total}.`;
  if (coinciden === 0) return "Tu corazón y tu apuesta no coinciden en ninguna.";
  return `En ${coinciden} de ${total} tu corazón y tu apuesta van con el mismo juego.`;
}

/**
 * La boleta "en la app": un boleto con marco de oro. Arriba quién la armó,
 * en medio los picks por categoría y, tras la línea de corte, el resumen.
 */
export function VistaBoleta({ picks, nombre, folio }: { picks: Pick[]; nombre: string; folio?: string }) {
  const filas = legible(picks);
  // El resumen solo compara donde hay ❤️ y 💰: con uno solo (p. ej. "solo apuesto") no hay acuerdo ni desacuerdo.
  const conAmbos = filas.filter((f) => f.fav != null && f.bet != null).length;
  const coinciden = filas.filter((f) => mismoJuego(f.fav, f.bet)).length;

  return (
    <section className="marco chaflan [--corte:16px]">
      <div className="marco-dentro chaflan px-5 pb-5 pt-6 [--corte:15.6px] sm:px-8">
        {/* Membrete: el logo (el mismo del favicon) a 2 px por píxel. */}
        <p className="flex items-center gap-3 font-pixel text-base text-oro">
          <IconoPixel nombre="estatuilla" className="text-[30px]" />
          GOTY Picks 2026
        </p>
        {/* El nombre en oro foil: es el "homenajeado" de la boleta. */}
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-balance sm:text-5xl">
          {nombre && <span className="block text-xl italic text-tenue sm:text-2xl">Los picks de</span>}
          <span className="texto-oro block pb-1">{nombre || "Mis picks"}</span>
        </h1>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-tenue">
          <span className="flex items-center gap-2">
            <IconoPixel nombre="corazon" /> quiero que gane
          </span>
          <span className="flex items-center gap-2">
            <IconoPixel nombre="moneda" /> apostaría
          </span>
        </p>

        <ul className="mt-6 border-t border-oro/25">
          {filas.map(({ categoria, fav, bet }) => (
            <li key={categoria.id} className="border-b border-borde py-4 last:border-b-0">
              <h2 className="font-display text-xl italic leading-tight text-oro">{categoria.nombre}</h2>
              {mismoJuego(fav, bet) ? (
                <p className="mt-1.5 flex items-center gap-2 text-lg font-semibold leading-snug">
                  <span className="flex gap-1">
                    <IconoPixel nombre="corazon" titulo="Quiero que gane" />
                    <IconoPixel nombre="moneda" titulo="Apostaría" />
                  </span>
                  {fav!.titulo}
                </p>
              ) : (
                <>
                  {/* Un pick vacío no se muestra: basta con uno de los dos. */}
                  {fav && <Linea icono="corazon" titulo="Quiero que gane" nominado={fav} />}
                  {bet && <Linea icono="moneda" titulo="Apostaría" nominado={bet} />}
                </>
              )}
            </li>
          ))}
        </ul>

        <div aria-hidden className="perforado -mx-5 mt-2 sm:-mx-8" />
        <div className="mt-4 flex items-end justify-between gap-4">
          <p className="max-w-[30ch] text-sm leading-snug text-tenue">
            {conAmbos > 0 && resumen(coinciden, conAmbos)}
          </p>
          {folio && <p className="shrink-0 font-pixel text-base text-oro/80">#{folio}</p>}
        </div>
      </div>
    </section>
  );
}

function Linea({
  icono,
  titulo,
  nominado,
}: {
  icono: "corazon" | "moneda";
  titulo: string;
  nominado: Nominado;
}) {
  return (
    <p className="mt-1.5 flex items-center gap-2 text-lg leading-snug">
      <IconoPixel nombre={icono} titulo={titulo} />
      <span className="font-semibold">{nominado.titulo}</span>
    </p>
  );
}
