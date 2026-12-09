"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CLAVE_ULTIMA_BOLETA, diasParaLaGala } from "@/lib/picks";
import { IconoPixel } from "./IconoPixel";

const SEGMENTOS = 14;

function estado(dias: number) {
  if (dias > 1) return `Faltan ${dias} días`;
  if (dias === 1) return "Mañana es la gala";
  if (dias === 0) return "Hoy es la gala";
  return "Ya hay ganadores";
}

/**
 * Barra de HUD fija arriba, en todas las pantallas (layout): la cuenta regresiva a la gala como barra de vida de
 * videojuego y el botón del menú de pausa.
 * Los días se calculan en el navegador (calendario local de quien mira). En el servidor y en el
 * primer render salen los segmentos apagados y sin texto, para que la hidratación coincida.
 */
export function HudBar() {
  const [dias, setDias] = useState<number | null>(null);

  useEffect(() => {
    const calcular = () => setDias(diasParaLaGala());
    calcular();
    // Cada minuto, para que a medianoche cambie sola.
    const id = setInterval(calcular, 60_000);
    return () => clearInterval(id);
  }, []);

  // Hoy es la gala: queda un solo segmento, parpadeando. Después de la gala, barra vacía.
  const encendidos = dias === null ? 0 : dias > 0 ? Math.min(dias, SEGMENTOS) : dias === 0 ? 1 : 0;

  return (
    <div className="sticky top-0 z-30 w-full border-b border-borde bg-fondo pt-[env(safe-area-inset-top)]">
      <div className="relative mx-auto flex h-10 max-w-xl items-center justify-between gap-3 pl-4 pr-1 font-pixel text-[8px] leading-none">
        <span className="text-oro">TGA 2026</span>
        <div className="ml-auto flex items-center gap-2">
          <p className="text-tenue">{dias !== null && estado(dias)}</p>
          {(dias === null || dias >= 0) && (
            <div aria-hidden="true" className="flex gap-[2px]">
              {Array.from({ length: SEGMENTOS }, (_, i) => (
                <span
                  key={i}
                  className={`h-3 w-[5px] ${i < encendidos ? "bg-oro" : "bg-[#3a2f63]"} ${
                    i === encendidos - 1 ? "latido" : ""
                  }`}
                />
              ))}
            </div>
          )}
        </div>
        <MenuPausa />
      </div>
    </div>
  );
}

const OPCIONES = [
  { href: "/", texto: "Inicio" },
  { href: "/resultado", texto: "Mi boleta" },
  { href: "/ranking", texto: "Ranking" },
  { href: "/the-game-awards-2026", texto: "Nominados y hora" },
  { href: "/minijuego", texto: "Minijuego" },
];

/**
 * Menú de pausa: un botón «MENÚ» que despliega la navegación (patrón disclosure: <nav> con links, no role=menu).
 * Abre y cierra en seco. Se cierra con Esc, tocando fuera o al elegir. «Mi boleta» es la última que armaste en
 * este navegador (la guarda ArmarBoleta al ver la boleta); si no hay, no aparece.
 */
function MenuPausa() {
  const [abierto, setAbierto] = useState(false);
  const [miBoleta, setMiBoleta] = useState<string | null>(null);
  const ruta = usePathname();
  const id = useId();
  const boton = useRef<HTMLButtonElement>(null);
  const primera = useRef<HTMLAnchorElement>(null);

  const cerrar = () => setAbierto(false);

  function alternar() {
    if (abierto) return cerrar();
    try {
      setMiBoleta(localStorage.getItem(CLAVE_ULTIMA_BOLETA));
    } catch {
      setMiBoleta(null);
    }
    setAbierto(true);
  }

  useEffect(() => {
    if (!abierto) return;
    primera.current?.focus();
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAbierto(false);
      boton.current?.focus();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierto]);

  const opciones = OPCIONES.flatMap((o) =>
    o.href === "/resultado" ? (miBoleta ? [{ ...o, href: miBoleta }] : []) : [o],
  );

  return (
    <>
      <button
        ref={boton}
        type="button"
        onClick={alternar}
        aria-expanded={abierto}
        aria-controls={id}
        className="flex h-10 shrink-0 items-center gap-2 px-3 text-oro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-marfil"
      >
        MENÚ
        <IconoPixel nombre="menu" className="text-[16px]" />
      </button>
      {abierto && (
        <>
          {/* Tocar fuera cierra: una capa que oscurece lo de atrás, sin fundido. */}
          <div aria-hidden className="fixed inset-0 top-10 bg-[#07051a]/60" onClick={() => cerrar()} />
          <nav
            id={id}
            aria-label="Menú"
            className="marco chaflan absolute inset-x-3 top-full mt-2 [--corte:16px] sm:left-auto sm:w-72"
          >
            <div className="marco-dentro chaflan px-5 py-4 [--corte:15.6px]">
              <p aria-hidden className="text-[8px] text-tenue">
                PAUSA
              </p>
              <ul className="mt-2">
                {opciones.map((o, i) => {
                  const actual = new URL(o.href, "https://x").pathname === ruta;
                  return (
                    // Grupo con nombre: el <body> ya es `group` (layout) y un group-hover suelto se activaría con él.
                    <li key={o.texto}>
                      <Link
                        ref={i === 0 ? primera : undefined}
                        href={o.href}
                        onClick={() => cerrar()}
                        aria-current={actual ? "page" : undefined}
                        className="group/opcion grid min-h-12 grid-cols-[1rem_1fr] items-center gap-x-3 focus-visible:outline-none"
                      >
                        <span className="flex justify-center text-base">
                          <IconoPixel
                            nombre="cursor"
                            className={actual ? "parpadeo" : "invisible group-hover/opcion:visible group-focus-visible/opcion:visible"}
                          />
                        </span>
                        <span
                          className={`font-display text-2xl leading-tight ${
                            actual ? "text-oro" : "text-marfil/80 group-hover/opcion:text-marfil group-focus-visible/opcion:text-marfil"
                          }`}
                        >
                          {o.texto}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
