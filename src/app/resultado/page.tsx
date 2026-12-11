import type { Metadata } from "next";
import Link from "next/link";
import { EntrarRanking } from "@/components/EntrarRanking";
import { Exportar } from "@/components/Exportar";
import { VistaBoleta } from "@/components/VistaBoleta";
import { leerGanadores } from "@/lib/ganadores";
import { codificar, decodificar, esClasica, limpiarNombre, urlImagen } from "@/lib/picks";
import { vistaPrevia } from "@/lib/veredicto";
import { backendActivo } from "@/lib/supabase";

type Props = PageProps<"/resultado">;

async function leer(searchParams: Props["searchParams"]) {
  const { p, n, t } = await searchParams;
  const picks = decodificar(typeof p === "string" ? p : null);
  return {
    picks,
    codigo: codificar(picks),
    nombre: limpiarNombre(typeof n === "string" ? n : ""),
    clasica: esClasica(t),
  };
}

// Vista previa al pegar el link en WhatsApp / X / Discord.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { picks, codigo, nombre, clasica } = await leer(searchParams);
  // Boleta personal: que los buscadores no la indexen (la página pública es /the-game-awards-2026).
  if (picks.length === 0) return { robots: { index: false } };
  const titulo = nombre ? `Los picks de ${nombre} · GOTY 2026` : "Mis picks · GOTY 2026";
  return {
    title: titulo,
    robots: { index: false },
    openGraph: { ...vistaPrevia(titulo, picks), images: [urlImagen(codigo, nombre, "post", null, clasica)] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function Resultado({ searchParams }: Props) {
  const { picks, codigo, nombre, clasica } = await leer(searchParams);

  if (picks.length === 0) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 pt-16">
        <h1 className="font-display text-5xl leading-none">Esta boleta llegó vacía</h1>
        <p className="mt-4 text-tenue">El link no trae picks válidos. Puede que se haya cortado al copiarlo.</p>
        <Link href="/" className="boton-oro chaflan mt-8 inline-block px-6 py-4 [--corte:10px]">
          Armar mi boleta
        </Link>
      </main>
    );
  }

  // Desde el pre-show, la boleta marca sus aciertos. Este link se puede armar a mano después de la gala,
  // así que es solo para verse: el ranking cuenta participaciones guardadas antes del cierre.
  const ganadores = await leerGanadores();

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-10">
      <VistaBoleta picks={picks} nombre={nombre} ganadores={ganadores} clasica={clasica} />
      {backendActivo() && <EntrarRanking codigo={codigo} />}
      {/* Sin folio la imagen no marca aciertos; con el link corto (si es de antes de la gala), sí. */}
      <Exportar codigo={codigo} nombre={nombre} backend={backendActivo()} clasica={clasica} anunciados={ganadores.size} />
    </main>
  );
}
