"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import type { FilaRanking, IdLiga } from "@/lib/puntaje";
import { IconoPixel } from "./IconoPixel";

/** Una liga ya calculada en el servidor: el navegador solo elige cuál enseñar. */
export type DatosLiga = {
  id: IdLiga;
  nombre: string;
  /** Categorías de la liga. */
  categorias: number;
  /** Cuántas de ellas ya tienen ganador. */
  anunciadas: number;
  /** Participantes que entran en esta liga. */
  cuantos: number;
  /** Las primeras filas (el servidor ya recortó); `resto` cuenta las que no se mandaron. */
  filas: FilaRanking[];
  resto: number;
};

/** "1ST", "2ND", "3RD", "4TH"...: la voz de las tablas de récords de arcade. */
function ordinal(n: number): string {
  const resto = n % 100;
  if (resto >= 11 && resto <= 13) return `${n}TH`;
  return `${n}${["TH", "ST", "ND", "RD"][n % 10] ?? "TH"}`;
}

const dosCifras = (n: number) => String(n).padStart(2, "0");

/**
 * Pestañas de liga + la tabla HI-SCORES. Las tres ligas llegan calculadas desde /ranking, así que cambiar de
 * pestaña es instantáneo: no vuelve al servidor ni a Supabase. Las pestañas siguen siendo links (`?liga=5`):
 * sin JavaScript, con ctrl+clic o al compartir, abren la liga correcta; con un clic normal solo cambian aquí y
 * reemplazan la URL.
 */
export function TablaRanking({
  ligas,
  inicial,
  porDefecto,
  abierto,
  participantes,
}: {
  ligas: DatosLiga[];
  inicial: IdLiga;
  porDefecto: IdLiga;
  /** ¿Ya empezó el pre-show? Antes no se enseña la tabla. */
  abierto: boolean;
  /** Participaciones en total (en cualquier liga). */
  participantes: number;
}) {
  const [elegida, setElegida] = useState(inicial);
  const liga = ligas.find((l) => l.id === elegida) ?? ligas[0];
  const href = (id: IdLiga) => (id === porDefecto ? "/ranking" : `/ranking?liga=${id}`);

  function elegir(e: MouseEvent<HTMLAnchorElement>, id: IdLiga) {
    // Abrir en otra pestaña o ventana: que el navegador haga lo suyo.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setElegida(id);
    window.history.replaceState(null, "", href(id));
  }

  return (
    <>
      <nav aria-label="Liga" className="mt-6 grid grid-cols-3 gap-2">
        {ligas.map((l) => (
          <PestanaLiga
            key={l.id}
            liga={l}
            activa={l.id === liga.id}
            href={href(l.id)}
            onClick={(e) => elegir(e, l.id)}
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
                {dosCifras(liga.anunciadas)}/{dosCifras(liga.categorias)} anunciadas
              </p>
            )}
          </div>

          {participantes === 0 ? (
            <Vacio titulo="Aún no hay participaciones">
              Sé la primera persona en la tabla: arma tu boleta y, al final, toca «Entrar al ranking».
            </Vacio>
          ) : !abierto ? (
            <Vacio titulo="El ranking abre en el pre-show">
              El 10 de diciembre, en cuanto se entregue el primer premio. Ya{" "}
              {participantes === 1 ? "hay 1 boleta" : `hay ${participantes} boletas`} en juego.
            </Vacio>
          ) : liga.filas.length === 0 ? (
            <Vacio titulo={`Nadie juega ${liga.nombre} todavía`}>
              Para entrar a esta liga, tu boleta necesita un pick en cada una de sus {liga.categorias} categorías.
            </Vacio>
          ) : (
            <ol className="mt-4 border-t border-oro/25">
              {liga.filas.map((f) => (
                <li
                  key={`${f.invitado ? "i" : "p"}:${f.alias}`}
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
                      {/* Boleta que registró el admin por alguien sin cuenta: compite igual, solo se dice. */}
                      {f.invitado && <span className="ml-1.5 border-l border-borde pl-2.5">invitado</span>}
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
          {abierto && liga.resto > 0 && <p className="mt-3 text-sm text-tenue">Y {liga.resto} más en esta liga.</p>}
        </div>
      </section>
    </>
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
function PestanaLiga({
  liga,
  activa,
  href,
  onClick,
}: {
  liga: DatosLiga;
  activa: boolean;
  href: string;
  onClick: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      aria-current={activa ? "page" : undefined}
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
          aria-label={`${liga.cuantos} ${liga.cuantos === 1 ? "participante" : "participantes"}`}
        >
          {liga.cuantos}
        </span>
      </span>
    </a>
  );
}
