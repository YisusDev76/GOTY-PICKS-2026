"use client";

import { useEffect, useRef, type ReactNode } from "react";

const MAXIMA = 6; // veces la velocidad normal
const POR_TOQUE = 1;
const FRENADO_MS = 1500; // cuánto tarda en perder ~2/3 del impulso

/**
 * Easter egg de la 404: cada toque acelera el giro de la moneda (hasta MAXIMA) y,
 * si la dejas, frena poco a poco. Cambia el playbackRate de las animaciones CSS de
 * adentro, así el giro sigue donde iba. Con movimiento reducido no hay animaciones
 * y tocarla no hace nada.
 */
export function MonedaTocable({ children }: { children: ReactNode }) {
  const boton = useRef<HTMLButtonElement>(null);
  const velocidad = useRef(1);
  const cuadro = useRef(0);

  useEffect(() => () => cancelAnimationFrame(cuadro.current), []);

  const aplicar = (v: number) => {
    boton.current?.getAnimations({ subtree: true }).forEach((a) => (a.playbackRate = v));
  };

  function frenar(antes: number) {
    cuadro.current = requestAnimationFrame((ahora) => {
      velocidad.current = 1 + (velocidad.current - 1) * Math.exp(-(ahora - antes) / FRENADO_MS);
      if (velocidad.current < 1.02) {
        velocidad.current = 1;
        cuadro.current = 0;
      } else {
        frenar(ahora);
      }
      aplicar(velocidad.current);
    });
  }

  function tocar() {
    velocidad.current = Math.min(velocidad.current + POR_TOQUE, MAXIMA);
    aplicar(velocidad.current);
    if (!cuadro.current) frenar(performance.now());
  }

  return (
    <button
      ref={boton}
      type="button"
      onClick={tocar}
      aria-label="Girar la moneda"
      className="cursor-pointer touch-manipulation select-none active:translate-y-px"
    >
      {children}
    </button>
  );
}
