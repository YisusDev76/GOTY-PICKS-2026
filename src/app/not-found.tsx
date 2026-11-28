import type { Metadata } from "next";
import Link from "next/link";
import { IconoPixel } from "@/components/IconoPixel";
import { MonedaGira } from "@/components/MonedaGira";
import { MonedaTocable } from "@/components/MonedaTocable";

export const metadata: Metadata = {
  title: "Página no encontrada · GOTY Picks 2026",
};

/*
 * 404 de toda la app: links /b/<id> mal copiados y cualquier URL que no existe.
 * Pantalla de arcade en espera ("INSERT COIN"). Next manda este archivo con todas
 * las rutas, así que se queda como Server Component; lo interactivo es solo MonedaTocable.
 */
export default function NoEncontrada() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center px-4 pt-16 text-center">
      {/* Easter egg: tocar la moneda la acelera. Lo único con JS aquí, y es mínimo. */}
      <MonedaTocable>
        <MonedaGira className="text-[80px]" />
      </MonedaTocable>
      <p className="texto-oro mt-8 font-pixel text-[64px] leading-none">404</p>
      <h1 className="mt-6 font-display text-4xl leading-[0.95] tracking-tight text-balance sm:text-5xl">
        Esta página no está <span className="italic text-oro">nominada</span>
      </h1>
      <p className="mt-4 max-w-sm text-tenue text-pretty">
        Si te pasaron una boleta, el link llegó incompleto. Pide que te lo reenvíen o arma la tuya.
      </p>
      <Link
        href="/"
        className="boton-oro chaflan mt-10 block w-full px-6 py-4 [--corte:10px]"
      >
        Arma tu boleta
      </Link>
      {/* El cursor es de oro: sobre el botón no se vería, por eso señala desde aquí. */}
      <p className="mt-6 flex items-center gap-3 font-pixel text-base text-oro">
        <IconoPixel nombre="cursor" />
        <span className="parpadeo">Insert coin</span>
      </p>
    </main>
  );
}
