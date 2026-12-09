"use client";

import { useFormStatus } from "react-dom";
import { IconoPixel } from "@/components/IconoPixel";

/**
 * Un nominado en /admin. Mientras se guarda el toque, todos los de la categoría se apagan (no hay doble toque)
 * y el tocado dice «Guardando…».
 */
export function BotonGanador({
  indice,
  titulo,
  detalle,
  gano,
}: {
  indice: number;
  titulo: string;
  detalle?: string;
  gano: boolean;
}) {
  const { pending, data } = useFormStatus();
  const este = pending && data?.get("nominado") === String(indice);
  return (
    <button
      type="submit"
      name="nominado"
      value={indice}
      disabled={pending}
      aria-pressed={gano}
      className={`chaflan flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left [--corte:8px] disabled:opacity-60 ${
        gano ? "bg-oro/15 shadow-[inset_0_0_0_1px_var(--color-oro)]" : "bg-panel"
      }`}
    >
      <span className="flex w-6 shrink-0 justify-center text-[30px]">
        {gano && <IconoPixel nombre="estatuilla" titulo="Ganador" />}
      </span>
      <span className="min-w-0">
        <span className={`block font-semibold leading-snug ${gano ? "texto-oro" : ""}`}>
          {este ? "Guardando…" : titulo}
        </span>
        {detalle && <span className="block text-sm text-tenue">{detalle}</span>}
      </span>
    </button>
  );
}

export function BotonQuitar() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="text-sm text-tenue underline underline-offset-4 disabled:opacity-60">
      {pending ? "Quitando…" : "Quitar ganador"}
    </button>
  );
}
