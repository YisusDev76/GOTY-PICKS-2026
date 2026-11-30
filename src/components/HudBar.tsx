"use client";

import { useEffect, useState } from "react";
import { diasParaLaGala } from "@/lib/picks";

const SEGMENTOS = 14;

function estado(dias: number) {
  if (dias > 1) return `Faltan ${dias} días`;
  if (dias === 1) return "Mañana es la gala";
  if (dias === 0) return "Hoy es la gala";
  return "Ya hay ganadores";
}

/**
 * Barra de HUD fija arriba: la cuenta regresiva a la gala como barra de vida de videojuego.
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
    <div className="sticky top-0 z-10 w-full border-b border-borde bg-fondo pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-10 max-w-xl items-center justify-between gap-3 px-4 font-pixel text-[8px] leading-none">
        <span className="text-oro">TGA 2026</span>
        <div className="flex items-center gap-2">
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
      </div>
    </div>
  );
}
