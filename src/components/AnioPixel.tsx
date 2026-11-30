"use client";

import { useEffect, useRef } from "react";
import { celdasNumero } from "@/lib/pixel";

/* Oro de foil, como `texto-oro`: brillo arriba, sombra abajo (una fila de color por fila de píxeles). */
const ORO = ["#fff0b8", "#fbe3a1", "#fbe3a1", "#eab84a", "#eab84a", "#eab84a", "#eab84a", "#eab84a", "#c48f2c", "#c48f2c", "#a8741f"];
/** Cada cuánto se vuelve a armar, como el "attract mode" de un arcade. El armado dura ~1,9 s. */
const CICLO = 12_000;

/**
 * El año en dígitos de pixel art que se arman bloque a bloque: cada cifra se apila de abajo
 * hacia arriba y los bloques caen a saltos, como piezas de Tetris. Se arma al cargar y luego
 * cada 12 s (desaparece de golpe y se vuelve a armar). Con movimiento reducido el CSS quita la
 * animación, no hay nada que reiniciar y el año se queda armado.
 * Mide 1em de alto (11 píxeles): a 33 px cada píxel mide 3, igual que la estatuilla.
 * Es decorativo: quien lo usa pone el año en texto para el lector de pantalla.
 */
export function AnioPixel({ anio, className = "" }: { anio: number; className?: string }) {
  const { ancho, alto, celdas } = celdasNumero(String(anio));
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      // cancel() + play() reinicia cada bloque desde cero, con su retraso incluido.
      svg.current?.getAnimations({ subtree: true }).forEach((a) => {
        a.cancel();
        a.play();
      });
    }, CICLO);
    return () => clearInterval(id);
  }, []);

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${ancho} ${alto}`}
      shapeRendering="crispEdges"
      aria-hidden
      className={`armar shrink-0 ${className}`}
      style={{ height: "1em", width: `${ancho / alto}em` }}
    >
      {celdas.map(({ x, y, cifra }) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={1}
          height={1}
          fill={ORO[y]}
          // Una cifra tras otra, y dentro de cada cifra de la fila de abajo hacia arriba.
          style={{ animationDelay: `${0.3 + cifra * 0.28 + (alto - 1 - y) * 0.05}s` }}
        />
      ))}
    </svg>
  );
}
