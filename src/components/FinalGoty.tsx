"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IconoPixel } from "./IconoPixel";

const RECORD = "goty404-record";
const REPO = "https://github.com/YisusDev76/GOTY-PICKS-2026";

const CREDITOS: [string, string][] = [
  ["Idea, código y píxeles", "YisusDev76"],
  ["Hecho con", "Next.js · Supabase · Vercel"],
  ["Tipografías", "Instrument Serif · Inter · Silkscreen"],
  ["Sonido", "Sintetizado nota por nota"],
  ["Nominados", "The Game Awards 2026"],
  ["Gracias por jugar", "Ahora sí: arma tu boleta"],
];

/** 2:13 */
function reloj(ms: number) {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function leerRecord(): number | null {
  try {
    const v = Number(localStorage.getItem(RECORD));
    return v > 0 ? v : null;
  } catch {
    return null;
  }
}

/**
 * Premio del minijuego de la 404 (se carga solo al llegar al nivel 9): baja el trofeo,
 * llueven monedas y corazones, y suben los créditos. Solo se monta en el navegador
 * después de jugar, así que puede leer localStorage y sortear al montar.
 */
export function FinalGoty({ ms, corto, alReiniciar }: { ms: number; corto: boolean; alReiniciar: () => void }) {
  const [anterior] = useState(leerRecord);
  // El modo de prueba (?corto) no cuenta para el récord.
  const nuevo = !corto && (anterior === null || ms < anterior);
  const record = nuevo ? ms : anterior;

  const [lluvia] = useState(() =>
    Array.from({ length: 24 }, (_, i) => ({
      icono: i % 2 ? ("corazon" as const) : ("moneda" as const),
      x: Math.random() * 100,
      tam: Math.random() < 0.3 ? 24 : 16,
      dur: 3 + Math.random() * 3,
      retraso: Math.random() * 3,
    })),
  );

  const inicio = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (nuevo) {
      try {
        localStorage.setItem(RECORD, String(Math.round(ms)));
      } catch {
        // Sin almacenamiento (modo privado, etc.): el récord solo dura esta vez.
      }
    }
  }, [nuevo, ms]);

  useEffect(() => {
    inicio.current?.focus();
    const scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && alReiniciar();
    window.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = scroll;
      window.removeEventListener("keydown", tecla);
    };
  }, [alReiniciar]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-goty"
      className="fixed inset-0 z-50 overflow-y-auto bg-fondo bg-[radial-gradient(ellipse_80%_45%_at_50%_0%,rgb(251_227_161/0.2),transparent_70%)]"
    >
      {/* Lluvia de monedas y corazones */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        {lluvia.map((g, i) => (
          <span
            key={i}
            className="caer absolute top-0"
            style={{
              left: `${g.x}%`,
              fontSize: g.tam,
              animationDuration: `${g.dur}s`,
              animationDelay: `${g.retraso}s`,
            }}
          >
            <IconoPixel nombre={g.icono} />
          </span>
        ))}
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-xl flex-col items-center px-4 py-12 text-center">
        <IconoPixel nombre="trofeo" className="bajar-trofeo text-[128px]" />
        <p className="mt-6 font-pixel text-base text-oro">Credit 10 · Game clear</p>
        <h2 id="titulo-goty" className="mt-3 font-display text-4xl leading-[0.95] tracking-tight text-balance sm:text-5xl">
          ¡Ganaste el <span className="texto-oro italic">GOTY del 404</span>!
        </h2>

        <p className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1 font-pixel text-base text-marfil">
          <span>Tiempo {reloj(ms)}</span>
          {record !== null && <span className="text-oro">Hi-score {reloj(record)}</span>}
        </p>
        {nuevo && <p className="parpadeo mt-2 font-pixel text-base text-amor">¡Nuevo récord!</p>}
        {corto && <p className="mt-2 text-sm text-tenue">Modo corto: no cuenta para el récord.</p>}

        <div className="creditos mt-8 w-full">
          <dl className="space-y-6">
            {CREDITOS.map(([rol, quien]) => (
              <div key={rol}>
                <dt className="font-pixel text-base text-oro">{rol}</dt>
                <dd className="mt-1 font-display text-2xl italic">{quien}</dd>
              </div>
            ))}
          </dl>
        </div>

        <Link
          ref={inicio}
          href="/"
          className="boton-oro chaflan mt-8 flex w-full items-center justify-center gap-3 px-6 py-4 font-pixel text-base [--corte:10px]"
        >
          Press start
        </Link>
        <div className="mt-5 flex gap-6 text-sm text-tenue">
          <button type="button" onClick={alReiniciar} className="cursor-pointer underline-offset-4 hover:text-marfil hover:underline">
            Jugar otra vez
          </button>
          <a href={REPO} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-marfil hover:underline">
            Código en GitHub
          </a>
        </div>
      </div>
    </div>
  );
}
