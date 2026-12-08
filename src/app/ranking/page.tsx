import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import type { AvisoParticipacion } from "@/app/auth/acciones";
import { Cuenta } from "@/components/Cuenta";
import { IconoPixel } from "@/components/IconoPixel";
import { leerGanadores, puntajeAbierto } from "@/lib/ganadores";
import { entraEnLiga, LIGAS, ranking, type IdLiga, type Liga } from "@/lib/puntaje";
import { leerMiParticipacion, leerPendiente, participacionesAbiertas } from "@/lib/participacion";
import { leerParticipantes } from "@/lib/ranking";
import { navegadorEnApp, usuarioActual } from "@/lib/sesion";
import { backendActivo } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Ranking · GOTY Picks 2026",
  description: "Quién atinó más predicciones de The Game Awards 2026.",
};

/** Cuántas filas se muestran por liga; el resto se resume en una línea. */
const VISIBLES = 100;

const LIGA_DEFAULT: IdLiga = "10";

const AVISOS_VALIDOS: AvisoParticipacion[] = ["guardada", "alias", "alias-corto", "cerrada", "sin-boleta", "sesion", "error"];

/** "1ST", "2ND", "3RD", "4TH"...: la voz de las tablas de récords de arcade. */
function ordinal(n: number): string {
  const resto = n % 100;
  if (resto >= 11 && resto <= 13) return `${n}TH`;
  return `${n}${["TH", "ST", "ND", "RD"][n % 10] ?? "TH"}`;
}

const dosCifras = (n: number) => String(n).padStart(2, "0");

/*
 * Ranking público. Se arma en cada visita (leerGanadores y leerParticipantes llaman a connection()):
 * la noche de la gala los ganadores se cargan en vivo y el ranking tiene que estar al día.
 * Un ranking por liga (Las 5, Las 10, Todas): cada quien compite en las que cubre su boleta.
 * La cuenta (login con Google) se pide solo aquí; src/proxy.ts refresca su sesión antes de esta página.
 */
export default async function Ranking({ searchParams }: PageProps<"/ranking">) {
  const { liga: pedida, login, participacion } = await searchParams;
  const liga = LIGAS.find((l) => l.id === pedida) ?? LIGAS.find((l) => l.id === LIGA_DEFAULT)!;
  const [ganadores, participantes, usuario, enApp] = await Promise.all([
    leerGanadores(),
    leerParticipantes(),
    usuarioActual(),
    navegadorEnApp(),
  ]);
  const abierto = puntajeAbierto();
  const [mia, pendiente] = usuario
    ? await Promise.all([leerMiParticipacion(usuario.id), leerPendiente()])
    : [{ alias: null, participacion: null }, null];
  const aviso = AVISOS_VALIDOS.find((a) => a === participacion) ?? null;

  const filas = ranking(participantes, liga, ganadores);
  const anunciadas = [...liga.cats].filter((c) => ganadores.has(c)).length;

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-10">
      <Link href="/" className="flex w-fit items-center gap-3 font-pixel text-base text-oro">
        <IconoPixel nombre="estatuilla" className="text-[30px]" />
        GOTY Picks 2026
      </Link>
      <h1 className="mt-3 font-display text-5xl leading-[0.95] tracking-tight">
        Ranking <span className="italic text-oro">de la gala</span>
      </h1>
      <p className="mt-4 text-tenue text-pretty">
        Un punto por cada <IconoPixel nombre="moneda" titulo="apuesta" /> que atinas. Si hay empate, gana quien
        acertó más <IconoPixel nombre="corazon" titulo="favoritos" /> y después quien guardó su boleta primero.
      </p>

      {backendActivo() && (
        <Cuenta
          usuario={usuario}
          enApp={enApp}
          fallo={login === "error"}
          mia={mia}
          pendiente={pendiente}
          abiertas={participacionesAbiertas()}
          aviso={aviso}
        />
      )}

      <nav aria-label="Liga" className="mt-6 grid grid-cols-3 gap-2">
        {LIGAS.map((l) => (
          <PestanaLiga
            key={l.id}
            liga={l}
            activa={l.id === liga.id}
            cuantos={participantes.filter((p) => entraEnLiga(p.picks, l)).length}
          />
        ))}
      </nav>

      <section className="marco chaflan mt-5 [--corte:16px]" aria-labelledby="titulo-tabla">
        <div className="marco-dentro chaflan px-5 pb-5 pt-5 [--corte:15.6px] sm:px-8">
          <div className="flex items-baseline justify-between gap-4 font-pixel text-base">
            <h2 id="titulo-tabla" className="text-oro">
              HI-SCORES
            </h2>
            {abierto && (
              <p className="text-tenue">
                {dosCifras(anunciadas)}/{dosCifras(liga.cats.size)} anunciadas
              </p>
            )}
          </div>

          {participantes.length === 0 ? (
            <Vacio titulo="Aún no hay participaciones">
              Sé la primera persona en la tabla: arma tu boleta y, al final, toca «Entrar al ranking».
            </Vacio>
          ) : !abierto ? (
            <Vacio titulo="El ranking abre en el pre-show">
              El 10 de diciembre, en cuanto se entregue el primer premio. Ya {participantes.length === 1 ? "hay 1 boleta" : `hay ${participantes.length} boletas`}{" "}
              en juego.
            </Vacio>
          ) : filas.length === 0 ? (
            <Vacio titulo={`Nadie juega ${liga.nombre} todavía`}>
              Para entrar a esta liga, tu boleta necesita un pick en cada una de sus {liga.cats.size} categorías.
            </Vacio>
          ) : (
            <ol className="mt-4 border-t border-oro/25">
              {filas.slice(0, VISIBLES).map((f) => (
                <li
                  key={f.alias}
                  className="grid grid-cols-[4rem_1fr_auto] items-center gap-3 border-b border-borde py-3 last:border-b-0"
                >
                  <span className={`font-pixel text-base ${f.posicion <= 3 ? "text-oro" : "text-tenue"}`}>
                    {ordinal(f.posicion)}
                  </span>
                  <span className="min-w-0">
                    <span className={`block truncate font-semibold ${f.posicion === 1 ? "texto-oro text-lg" : ""}`}>
                      {f.alias}
                    </span>
                    <span className="flex items-center gap-1.5 text-sm text-tenue">
                      <IconoPixel nombre="corazon" titulo="Favoritos acertados" className="text-base" />
                      {f.puntaje.fav}
                    </span>
                  </span>
                  <span
                    className="font-pixel text-[24px] leading-none text-oro"
                    aria-label={`${f.puntaje.bet} ${f.puntaje.bet === 1 ? "punto" : "puntos"}`}
                  >
                    {dosCifras(f.puntaje.bet)}
                  </span>
                </li>
              ))}
            </ol>
          )}
          {filas.length > VISIBLES && (
            <p className="mt-3 text-sm text-tenue">Y {filas.length - VISIBLES} más en esta liga.</p>
          )}
        </div>
      </section>

      <Link href="/" className="boton-oro chaflan mt-6 block px-6 py-4 text-center [--corte:10px]">
        Arma tu boleta
      </Link>
    </main>
  );
}

function Vacio({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="mt-4 border-t border-oro/25 pt-5">
      <p className="font-display text-2xl italic leading-tight text-oro">{titulo}</p>
      <p className="mt-2 text-sm leading-snug text-tenue text-pretty">{children}</p>
    </div>
  );
}

/** Pestaña de liga con la misma forma que las placas de Exportar: hilo de oro y cursor en la elegida. */
function PestanaLiga({ liga, activa, cuantos }: { liga: Liga; activa: boolean; cuantos: number }) {
  return (
    <Link
      href={liga.id === LIGA_DEFAULT ? "/ranking" : `/ranking?liga=${liga.id}`}
      aria-current={activa ? "page" : undefined}
      scroll={false}
      className={`group chaflan p-px [--corte:10px] focus-visible:outline-none ${activa ? "marco" : "bg-borde"}`}
    >
      <span
        className={`chaflan grid h-full grid-cols-[1rem_1fr] items-center gap-x-2 px-2 py-3 [--corte:9.6px] group-focus-visible:shadow-[inset_0_0_0_2px_var(--color-marfil)] ${
          activa ? "marco-dentro" : "bg-panel"
        }`}
      >
        <span className="row-span-2 flex justify-center text-base">
          {activa && <IconoPixel nombre="cursor" className="parpadeo" />}
        </span>
        <span className={`whitespace-nowrap font-display text-xl leading-tight ${activa ? "" : "text-marfil/70"}`}>
          {liga.nombre}
        </span>
        <span
          className={`font-pixel text-base ${activa ? "text-oro" : "text-tenue/70"}`}
          aria-label={`${cuantos} ${cuantos === 1 ? "participante" : "participantes"}`}
        >
          {cuantos}
        </span>
      </span>
    </Link>
  );
}
