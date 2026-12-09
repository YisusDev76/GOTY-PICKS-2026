import type { Metadata } from "next";
import Link from "next/link";
import { IconoPixel } from "@/components/IconoPixel";
import { Minijuego } from "@/components/Minijuego";
import { MonedaGira } from "@/components/MonedaGira";

export const metadata: Metadata = {
  title: "Minijuego · GOTY Picks 2026",
  description: "Inserta una moneda: 10 niveles escondidos en la moneda de GOTY Picks.",
};

/*
 * El minijuego de la 404 (el clicker de la moneda), con su propia página para el menú de pausa.
 * Igual que la 404: Server Component y lo único interactivo es Minijuego.
 */
export default function PaginaMinijuego() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center px-4 pt-16 text-center">
      <Minijuego moneda={<MonedaGira className="text-[80px]" />} cursor={<IconoPixel nombre="cursor" />}>
        <h1 className="mt-6 font-display text-4xl leading-[0.95] tracking-tight text-balance sm:text-5xl">
          Inserta una <span className="italic text-oro">moneda</span>
        </h1>
        <p className="mt-4 max-w-sm text-tenue text-pretty">Toca la moneda. Son 10 niveles.</p>
        <Link href="/" className="boton-oro chaflan mt-10 block w-full px-6 py-4 [--corte:10px]">
          Arma tu boleta
        </Link>
      </Minijuego>
    </main>
  );
}
