import type { Nominado } from "@/data/nominados";
import { fechaSello, legible, type Pick } from "@/lib/picks";
import { puntuar, type Ganadores } from "@/lib/puntaje";
import { imagenTrama, temaDe, type Tema } from "@/lib/temas";
import { lineaGoty, mismoJuego, veredicto } from "@/lib/veredicto";
import type { CSSProperties } from "react";
import { IconoPixel } from "./IconoPixel";
import { Portada } from "./Portada";

/** Resumen al pie del boleto: en cuántas categorías corazón y apuesta van con el mismo juego. */
function resumen(coinciden: number, total: number): string {
  if (total === 1) return coinciden ? "Tu corazón y tu apuesta van con el mismo juego." : "Tu corazón dice una cosa y tu apuesta otra.";
  if (coinciden === total) return `Corazón y apuesta de acuerdo en las ${total}.`;
  if (coinciden === 0) return "Tu corazón y tu apuesta no coinciden en ninguna.";
  return `En ${coinciden} de ${total} tu corazón y tu apuesta van con el mismo juego.`;
}

/** Resumen del puntaje: cuántas 💰 atinó de las ya anunciadas y cuántas faltan. */
function resumenPuntaje(bet: number, anunciadas: number, total: number): string {
  const atino = bet === 1 ? "Atinaste 1 apuesta" : `Atinaste ${bet} apuestas`;
  const faltan = total - anunciadas;
  const pendiente = faltan === 0 ? "" : faltan === 1 ? " Falta 1 categoría por anunciar." : ` Faltan ${faltan} por anunciar.`;
  return `${atino} de ${anunciadas} ${anunciadas === 1 ? "anunciada" : "anunciadas"}.${pendiente}`;
}

const dosCifras = (n: number) => String(n).padStart(2, "0");

/**
 * El tema como variables CSS: las utilidades de Tailwind (bg-panel, text-tenue, text-acento…) y `marco`,
 * `marco-dentro` y `perforado` leen estas variables, así que todo lo de adentro de la boleta se tiñe solo.
 * La gala no pone nada: se queda con los valores de globals.css.
 */
function variablesTema(tema: Tema): CSSProperties | undefined {
  if (tema.id === "gala") return undefined;
  // La trama a 3 px por píxel (múltiplo exacto, para que se vea nítida), encima de la luz.
  const trama = tema.trama && imagenTrama(tema.trama, 3);
  return {
    "--color-panel": tema.panel,
    "--color-borde": tema.borde,
    "--color-tenue": tema.tenue,
    "--color-acento": tema.acento,
    "--color-acento-claro": tema.acentoClaro,
    "--color-acento-oscuro": tema.acentoOscuro,
    "--fondo-tema": trama ? `${trama.url}, ${tema.luces}` : tema.luces,
    // Un tamaño por capa: la trama a su medida y los degradados a todo el panel. Las capas de luz se cuentan por
    // "radial-gradient(": un tema con otro tipo de degradado en `luces` necesita contarlas de otra forma.
    "--tamano-tema": [
      ...(trama ? [`${trama.ancho}px ${trama.alto}px`] : []),
      ...tema.luces.split("radial-gradient(").slice(1).map(() => "auto"),
    ].join(", "),
  } as CSSProperties;
}

/**
 * La boleta "en la app": un boleto con marco de oro. Arriba quién la armó,
 * en medio los picks por categoría y, tras la línea de corte, el resumen.
 *
 * Con `ganadores` (desde el pre-show), cada categoría ya anunciada lleva palomita o tache y el pie
 * muestra el marcador. `tardia` avisa que la boleta se guardó cuando ya había premios entregados.
 * `sellada` (solo en /b/<id>): cuándo se creó el link. Ese link ya no cambia, pero no toca el ranking.
 */
export function VistaBoleta({
  picks,
  nombre,
  folio,
  sellada,
  ganadores,
  tardia = false,
  clasica = false,
}: {
  picks: Pick[];
  nombre: string;
  folio?: string;
  sellada?: Date;
  ganadores?: Ganadores;
  tardia?: boolean;
  /** «Clásica»: los colores de siempre en vez de los del Juego del Año. */
  clasica?: boolean;
}) {
  const filas = legible(picks);
  // El resumen solo compara donde hay ❤️ y 💰: con uno solo (p. ej. "solo apuesto") no hay acuerdo ni desacuerdo.
  const conAmbos = filas.filter((f) => f.fav != null && f.bet != null).length;
  const coinciden = filas.filter((f) => mismoJuego(f.fav, f.bet)).length;
  const puntaje = ganadores ? puntuar(picks, ganadores) : null;
  // El Juego del Año (la principal 1) va primero, en su cartel; las demás siguen en su orden.
  const iGoty = filas.findIndex((f) => f.categoria.principal === 1);
  const orden = filas.map((_, i) => i).filter((i) => i !== iGoty);
  const hayPuntaje = puntaje != null && puntaje.anunciadas > 0;
  const tema = temaDe(filas, clasica);
  // El veredicto (con 5 o más categorías con ❤️ y 💰) reemplaza al resumen; la línea del GOTY va aparte.
  const juicio = veredicto(filas);
  const corazonVsCartera = lineaGoty(filas);

  return (
    <section className="marco chaflan [--corte:16px]" style={variablesTema(tema)}>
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
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-tenue">
          <span className="flex items-center gap-2">
            <IconoPixel nombre="corazon" /> quiero que gane
          </span>
          <span className="flex items-center gap-2">
            <IconoPixel nombre="moneda" /> apostaría
          </span>
          {/* La edición dice de dónde salen los colores: los de tu Juego del Año. */}
          {tema.nombre && (
            <span className="ml-auto font-pixel text-base leading-none text-acento">Edición {tema.nombre}</span>
          )}
        </div>

        {iGoty >= 0 && <CartelGoty pick={picks[iGoty]} ganador={ganadores?.get(picks[iGoty].cat)} />}

        <ul className={`mt-6 ${iGoty >= 0 ? "" : "border-t border-acento/25"}`}>
          {orden.map((i) => {
            const { categoria, fav, bet } = filas[i];
            const pick = picks[i];
            const ganador = ganadores?.get(pick.cat);
            const anunciada = ganador !== undefined;
            const acerto = (n: number | null) => (anunciada ? n === ganador : undefined);
            const nadie = anunciada && pick.fav !== ganador && pick.bet !== ganador;
            return (
              <li key={categoria.id} className="border-b border-borde py-4 last:border-b-0">
                <h2 className="font-display text-xl italic leading-tight text-acento">{categoria.nombre}</h2>
                {mismoJuego(fav, bet) ? (
                  <p className="mt-1.5 flex items-center gap-2 text-lg font-semibold leading-snug">
                    <span className="flex gap-1">
                      <IconoPixel nombre="corazon" titulo="Quiero que gane" />
                      <IconoPixel nombre="moneda" titulo="Apostaría" />
                    </span>
                    {fav!.titulo}
                    <Marca acerto={acerto(pick.bet)} />
                  </p>
                ) : (
                  <>
                    {/* Un pick vacío no se muestra: basta con uno de los dos. */}
                    {fav && <Linea icono="corazon" titulo="Quiero que gane" nominado={fav} acerto={acerto(pick.fav)} />}
                    {bet && <Linea icono="moneda" titulo="Apostaría" nominado={bet} acerto={acerto(pick.bet)} />}
                  </>
                )}
                {nadie && (
                  <p className="mt-1.5 text-sm text-tenue">
                    Ganó <span className="font-semibold text-marfil/85">{categoria.nominados[ganador].titulo}</span>
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        <div aria-hidden className="perforado -mx-5 mt-2 sm:-mx-8" />
        {hayPuntaje ? (
          <>
            <div className="mt-4 flex items-end justify-between gap-4">
              {/* Marcador de arcade: aciertos de 💰 sobre categorías ya anunciadas. */}
              <p className="font-pixel leading-none text-oro" aria-label={`${puntaje.bet} de ${puntaje.anunciadas}`}>
                <span className="block text-base text-tenue">SCORE</span>
                <span className="mt-2 block text-[32px]">
                  {dosCifras(puntaje.bet)}
                  <span className="text-tenue">/{dosCifras(puntaje.anunciadas)}</span>
                </span>
              </p>
              {folio && <p className="shrink-0 font-pixel text-base text-acento/80">#{folio}</p>}
            </div>
            <p className="mt-3 text-sm leading-snug text-tenue">
              {resumenPuntaje(puntaje.bet, puntaje.anunciadas, puntaje.total)}
            </p>
          </>
        ) : (
          <div className="mt-4 flex items-end justify-between gap-4">
            <div className="max-w-[34ch]">
              {juicio && (
                <p className="font-display text-2xl italic leading-tight text-acento text-balance">{juicio.titulo}</p>
              )}
              <p className={`text-sm leading-snug text-tenue ${juicio ? "mt-1" : ""}`}>
                {juicio ? juicio.linea : conAmbos > 0 && resumen(coinciden, conAmbos)}
              </p>
              {corazonVsCartera && <p className="mt-1 text-sm leading-snug text-marfil/85">{corazonVsCartera}</p>}
            </div>
            {folio && <p className="shrink-0 font-pixel text-base text-acento/80">#{folio}</p>}
          </div>
        )}
        {/* La fecha del link, en su propia línea: junto al folio le quitaría ancho al veredicto en el celular. */}
        {sellada && (
          <p className="mt-4 font-pixel text-base text-acento/80">
            <time dateTime={sellada.toISOString()}>Link creado el {fechaSello(sellada, true)}</time>
          </p>
        )}
        {tardia ? (
          <p className={`text-sm leading-snug text-tenue ${sellada ? "mt-1" : "mt-3"}`}>
            Guardada cuando la gala ya había empezado: no cuenta como predicción.
          </p>
        ) : (
          sellada && (
            <p className="mt-1 text-sm leading-snug text-tenue text-pretty">
              Hora del centro de México. Este link no cambia: si editas tus picks, sale otro. Tu lugar en el ranking va aparte.
            </p>
          )
        )}
      </div>
    </section>
  );
}

/** Palomita o tache junto al pick; nada si la categoría aún no se anuncia. */
function Marca({ acerto }: { acerto: boolean | undefined }) {
  if (acerto === undefined) return null;
  return acerto ? (
    <IconoPixel nombre="palomita" titulo="Acertaste" className="ml-auto text-base" />
  ) : (
    <IconoPixel nombre="tache" titulo="No ganó" className="ml-auto text-base" />
  );
}

function Linea({
  icono,
  titulo,
  nominado,
  acerto,
}: {
  icono: "corazon" | "moneda";
  titulo: string;
  nominado: Nominado;
  acerto: boolean | undefined;
}) {
  return (
    <p className="mt-1.5 flex items-center gap-2 text-lg leading-snug">
      <IconoPixel nombre={icono} titulo={titulo} />
      <span className={`font-semibold ${acerto === false ? "text-marfil/60" : ""}`}>{nominado.titulo}</span>
      <Marca acerto={acerto} />
    </p>
  );
}

/**
 * El Juego del Año como cartel: boleto dentro del boleto, con la estatuilla y las carátulas de tu corazón y tu
 * apuesta (una sola si van con el mismo juego). Es lo mismo que el cartel de la imagen para Instagram.
 */
function CartelGoty({ pick, ganador }: { pick: Pick; ganador: number | undefined }) {
  const [{ categoria, fav, bet }] = legible([pick]);
  const anunciada = ganador !== undefined;
  const acerto = (n: number | null) => (anunciada ? n === ganador : undefined);
  const nadie = anunciada && pick.fav !== ganador && pick.bet !== ganador;
  const votos: { iconos: ("corazon" | "moneda")[]; nominado: Nominado; indice: number | null; anillo: string }[] =
    mismoJuego(fav, bet)
      ? [{ iconos: ["corazon", "moneda"], nominado: fav!, indice: pick.bet, anillo: "ring-oro" }]
      : [
          ...(fav ? [{ iconos: ["corazon" as const], nominado: fav, indice: pick.fav, anillo: "ring-amor" }] : []),
          ...(bet ? [{ iconos: ["moneda" as const], nominado: bet, indice: pick.bet, anillo: "ring-oro" }] : []),
        ];
  const titulo = { corazon: "Quiero que gane", moneda: "Apostaría" } as const;
  // Múltiplos exactos del dibujo (corazón de 8 filas, moneda de 10) para que el píxel salga nítido.
  const tam = { corazon: "text-[16px]", moneda: "text-[20px]" } as const;

  return (
    <section aria-labelledby="titulo-goty" className="marco chaflan mt-6 [--corte:12px]">
      {/* [--tamano-tema:auto]: el cartel tiene su propia luz; sin esto hereda el tamaño de la trama de la boleta y
          su degradado se repite en mosaico. */}
      <div className="marco-dentro chaflan [--tamano-tema:auto] bg-[radial-gradient(ellipse_80%_55%_at_50%_0%,color-mix(in_srgb,var(--color-acento-claro)_12%,transparent),transparent_70%)] px-4 pb-4 pt-4 [--corte:11.6px]">
        <h2 id="titulo-goty" className="flex items-center gap-3 font-display text-3xl leading-tight">
          <IconoPixel nombre="estatuilla" className="text-[30px]" />
          <span className="texto-oro pb-0.5">{categoria.nombre}</span>
        </h2>

        {votos.length === 2 ? (
          <div className="mt-4 grid grid-cols-2 gap-4">
            {votos.map((v) => (
              <div key={v.iconos.join()}>
                <Portada nominado={v.nominado} className={`ring-2 ring-offset-2 ring-offset-panel ${v.anillo}`} />
                <p className="mt-2.5 flex items-start gap-2 font-semibold leading-snug">
                  <IconoPixel nombre={v.iconos[0]} titulo={titulo[v.iconos[0]]} className={`mt-0.5 shrink-0 ${tam[v.iconos[0]]}`} />
                  <span className={acerto(v.indice) === false ? "text-marfil/60" : ""}>{v.nominado.titulo}</span>
                  <Marca acerto={acerto(v.indice)} />
                </p>
              </div>
            ))}
          </div>
        ) : (
          votos.map((v) => (
            <div key={v.iconos.join()} className="mt-4 grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-4">
              <Portada nominado={v.nominado} className={`ring-2 ring-offset-2 ring-offset-panel ${v.anillo}`} />
              <div>
                <p className="flex gap-1.5">
                  {v.iconos.map((n) => (
                    <IconoPixel key={n} nombre={n} titulo={titulo[n]} className={tam[n]} />
                  ))}
                </p>
                <p className="mt-2 flex items-start gap-2 text-lg font-semibold leading-snug">
                  {v.nominado.titulo}
                  <Marca acerto={acerto(v.indice)} />
                </p>
                <p className="mt-1 text-sm text-tenue">
                  {v.iconos.length === 2 ? "Tu corazón y tu apuesta" : titulo[v.iconos[0]]}
                </p>
              </div>
            </div>
          ))
        )}

        {nadie && (
          <p className="mt-3 text-sm text-tenue">
            Ganó <span className="font-semibold text-marfil/85">{categoria.nominados[ganador].titulo}</span>
          </p>
        )}
      </div>
    </section>
  );
}
