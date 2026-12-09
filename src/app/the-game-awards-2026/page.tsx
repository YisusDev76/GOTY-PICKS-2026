import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { IconoPixel } from "@/components/IconoPixel";
import { CATEGORIAS, CREDITOS_FOTOS, EDICION } from "@/data/nominados";
import { consultarGanadores, puntajeAbierto } from "@/lib/ganadores";
import { SITIO } from "@/lib/sitio";

/*
 * Página para buscadores: nominados antes de la gala, ganadores durante y después.
 * Es HTML armado en el servidor (Google la lee sin JavaScript) y estática: el CDN la sirve aunque lleguen
 * muchas visitas de golpe, y se regenera como mucho cada 60 s para enterarse de los ganadores en vivo.
 * Nada aquí puede leer la petición (cookies, headers, searchParams) o dejaría de ser estática.
 */
export const revalidate = 60;

const RUTA = "/the-game-awards-2026";

// generateMetadata y la página piden lo mismo: una sola consulta por regeneración.
const leer = cache(async () => {
  const ganadores = await consultarGanadores();
  const abierto = puntajeAbierto();
  const momento = ganadores.size === CATEGORIAS.length ? "final" : abierto ? "vivo" : "antes";
  return { ganadores, momento } as const;
});

const TITULOS = {
  antes: "Nominados a The Game Awards 2026: lista completa y hora",
  vivo: "Ganadores de The Game Awards 2026, en vivo",
  final: "Ganadores de The Game Awards 2026: lista completa",
};

const DESCRIPCIONES = {
  antes:
    "Los nominados de las 30 categorías de The Game Awards 2026, en español y con su nombre en inglés, y a qué hora es la gala en tu país. Arma tus predicciones.",
  vivo: "Los ganadores de The Game Awards 2026, categoría por categoría, en cuanto los anuncian.",
  final:
    "Todos los ganadores de The Game Awards 2026: Juego del Año y las 30 categorías, en español y con su nombre en inglés.",
};

export async function generateMetadata(): Promise<Metadata> {
  const { momento } = await leer();
  return {
    title: TITULOS[momento],
    description: DESCRIPCIONES[momento],
    alternates: { canonical: RUTA },
    openGraph: { title: TITULOS[momento], description: DESCRIPCIONES[momento], url: RUTA, type: "article" },
  };
}

/** Dónde se ve la gala, en el orden en que se muestran. La hora se calcula, no se escribe a mano. */
const ZONAS = [
  { lugar: "México (centro)", zona: "America/Mexico_City" },
  { lugar: "Colombia", zona: "America/Bogota" },
  { lugar: "Perú", zona: "America/Lima" },
  { lugar: "Chile", zona: "America/Santiago" },
  { lugar: "Argentina", zona: "America/Argentina/Buenos_Aires" },
  { lugar: "España (península)", zona: "Europe/Madrid" },
  { lugar: "Los Ángeles (oficial)", zona: "America/Los_Angeles" },
];

const hora = (iso: string, zona: string) =>
  new Intl.DateTimeFormat("es", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(
    new Date(iso),
  );
const dia = (iso: string, zona: string) =>
  new Intl.DateTimeFormat("es", { timeZone: zona, weekday: "short", day: "numeric" }).format(new Date(iso));
/** "jueves 10 de diciembre" (Intl pone una coma después del día de la semana). */
const fechaLarga = (() => {
  const partes = new Intl.DateTimeFormat("es", {
    timeZone: "America/Mexico_City",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).formatToParts(new Date(EDICION.inicioTransmision));
  const parte = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((p) => p.type === tipo)?.value;
  return `${parte("weekday")} ${parte("day")} de ${parte("month")}`;
})();

const dosCifras = (n: number) => String(n).padStart(2, "0");

export default async function PaginaGala() {
  const { ganadores, momento } = await leer();
  const total = CATEGORIAS.length;

  // Datos estructurados: la página trata sobre la gala; sin `organizer` para no hacernos pasar por TGA.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITULOS[momento],
    description: DESCRIPCIONES[momento],
    url: `${SITIO}${RUTA}`,
    inLanguage: "es",
    about: {
      "@type": "Event",
      name: EDICION.nombre,
      startDate: EDICION.inicioTransmision,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
      location: { "@type": "VirtualLocation", url: "https://thegameawards.com" },
    },
  };

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-10">
      <script
        type="application/ld+json"
        // Escapar "<" evita que un texto cierre la etiqueta <script> (guía de JSON-LD de Next).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Link href="/" className="flex w-fit items-center gap-3 font-pixel text-base text-oro">
        <IconoPixel nombre="estatuilla" className="text-[30px]" />
        GOTY Picks 2026
      </Link>
      <h1 className="mt-3 font-display text-5xl leading-[0.95] tracking-tight text-balance">
        {momento === "antes" ? "Nominados a " : "Ganadores de "}
        <span className="italic text-oro">The Game Awards 2026</span>
      </h1>

      {momento === "antes" ? (
        <p className="mt-4 text-tenue text-pretty">
          Las {total} categorías con sus nominados, en español y con su nombre en inglés. La gala es el{" "}
          {fechaLarga}; esa noche marcamos a cada ganador en cuanto lo anuncian.
        </p>
      ) : (
        <p className="mt-4 flex items-baseline justify-between gap-4 text-tenue">
          <span className="text-pretty">
            {momento === "vivo"
              ? "Marcamos a cada ganador en cuanto lo anuncian. La página se actualiza sola cada minuto."
              : "La lista completa, con Juego del Año al final."}
          </span>
          <span className="shrink-0 font-pixel text-base text-oro">
            {dosCifras(ganadores.size)}/{dosCifras(total)}
            <span className="sr-only"> categorías anunciadas</span>
          </span>
        </p>
      )}

      {momento === "antes" && (
        <section className="marco chaflan mt-6 [--corte:16px]" aria-labelledby="titulo-hora">
          <div className="marco-dentro chaflan px-5 py-5 [--corte:15.6px] sm:px-8">
            <h2 id="titulo-hora" className="font-display text-3xl leading-tight">
              ¿A qué hora es?
            </h2>
            <p className="mt-1 text-sm text-tenue text-pretty">
              La transmisión empieza a la misma hora en todo el mundo. En tu país:
            </p>
            <table className="mt-4 w-full border-t border-oro/25 text-left">
              <tbody>
                {ZONAS.map(({ lugar, zona }) => (
                  <tr key={zona} className="border-b border-borde last:border-b-0">
                    <th scope="row" className="py-2.5 pr-3 font-normal">
                      {lugar}
                    </th>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-right text-sm text-tenue">
                      {dia(EDICION.inicioTransmision, zona)}
                    </td>
                    <td className="py-2.5 text-right font-pixel text-base text-oro">
                      {hora(EDICION.inicioTransmision, zona)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-sm leading-snug text-tenue text-pretty">
              Las predicciones de GOTY Picks se cierran media hora antes:{" "}
              {hora(EDICION.inicioPreshow, "America/Mexico_City")} del centro de México.
            </p>
          </div>
        </section>
      )}

      <Llamado momento={momento} className="mt-6" />

      <div className="mt-10 space-y-8">
        {CATEGORIAS.map((categoria, i) => {
          const ganador = ganadores.get(i);
          return (
            <section key={categoria.id} aria-labelledby={`cat-${categoria.id}`}>
              <div className="border-b border-oro/25 pb-2">
                <h2 id={`cat-${categoria.id}`} className="font-display text-3xl leading-tight">
                  {categoria.nombre}
                </h2>
                <p lang="en" className="text-sm text-tenue">
                  {categoria.nombreOriginal}
                </p>
              </div>
              <ul>
                {categoria.nominados.map((nominado, j) => {
                  const gano = ganador === j;
                  const atenuado = ganador !== undefined && !gano;
                  return (
                    <li
                      key={`${nominado.titulo}|${nominado.detalle ?? ""}`}
                      className="flex items-center gap-3 border-b border-borde py-2.5 last:border-b-0"
                    >
                      {/* La columna de la estatuilla solo aparece cuando la categoría ya tiene ganador. */}
                      {ganador !== undefined && (
                        <span className="flex w-[20px] shrink-0 justify-center text-[30px]">
                          {gano && <IconoPixel nombre="estatuilla" titulo="Ganador" />}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span
                          className={`block font-semibold leading-snug ${gano ? "texto-oro text-lg" : ""} ${
                            atenuado ? "text-marfil/55" : ""
                          }`}
                        >
                          {nominado.titulo}
                        </span>
                        {nominado.detalle && (
                          <span className={`block text-sm ${atenuado ? "text-tenue/60" : "text-tenue"}`}>
                            {nominado.detalle}
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <Llamado momento={momento} className="mt-10" />

      {CREDITOS_FOTOS.length > 0 && (
        <section id="creditos" aria-labelledby="titulo-creditos" className="mt-12 scroll-mt-6 text-sm text-tenue">
          <h2 id="titulo-creditos" className="font-display text-2xl leading-tight text-marfil">
            Créditos de las fotos
          </h2>
          <p className="mt-1 text-pretty">Las de Mejor Actuación, recortadas para la boleta.</p>
          <ul className="mt-3 space-y-1.5">
            {CREDITOS_FOTOS.map(({ persona, autor, fuente, licencia }) => (
              <li key={persona} className="text-pretty">
                <span className="text-marfil">{persona}</span>:{" "}
                {fuente ? (
                  <a href={fuente} className="underline decoration-borde underline-offset-4 hover:text-marfil">
                    {autor}
                  </a>
                ) : (
                  autor
                )}
                {licencia && (
                  <>
                    ,{" "}
                    <a
                      href={licencia.url}
                      rel="license"
                      className="underline decoration-borde underline-offset-4 hover:text-marfil"
                    >
                      {licencia.nombre}
                    </a>
                  </>
                )}
                .
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

/** Antes de la gala lleva a armar la boleta; desde el pre-show, al ranking (la boleta sigue a un lado). */
function Llamado({ momento, className }: { momento: "antes" | "vivo" | "final"; className: string }) {
  const [principal, secundario] =
    momento === "antes"
      ? [{ href: "/", texto: "Arma tus predicciones" }, null]
      : [
          { href: "/ranking", texto: "Ver el ranking de la gala" },
          { href: "/", texto: "Arma tu boleta y compárala" },
        ];
  return (
    <div className={className}>
      <Link href={principal.href} className="boton-oro chaflan block px-6 py-4 text-center [--corte:10px]">
        {principal.texto}
      </Link>
      {secundario && (
        <Link
          href={secundario.href}
          className="mt-3 block text-center text-sm text-tenue underline decoration-borde underline-offset-4 hover:text-marfil"
        >
          {secundario.texto}
        </Link>
      )}
    </div>
  );
}
