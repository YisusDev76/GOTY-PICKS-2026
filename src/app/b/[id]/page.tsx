import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { EntrarRanking } from "@/components/EntrarRanking";
import { Exportar } from "@/components/Exportar";
import { VistaBoleta } from "@/components/VistaBoleta";
import { leerGanadores, puntajeDesde } from "@/lib/ganadores";
import { decodificar, esClasica, limpiarNombre, urlImagen } from "@/lib/picks";
import { puntuar } from "@/lib/puntaje";
import { vistaPrevia } from "@/lib/veredicto";
import { supabase } from "@/lib/supabase";

type Props = PageProps<"/b/[id]">;

// cache(): generateMetadata y la página piden la misma boleta, así solo consultamos una vez.
const buscarBoleta = cache(async (id: string) => {
  const db = supabase();
  if (!db || !/^[a-z0-9]{8}$/.test(id)) return null;
  const { data } = await db.from("boletas").select("codigo, nombre, creada_en").eq("id", id).maybeSingle();
  if (!data) return null;
  return {
    picks: decodificar(data.codigo),
    codigo: data.codigo as string,
    nombre: limpiarNombre(data.nombre),
    creadaEn: new Date(data.creada_en as string),
  };
});

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const clasica = esClasica((await searchParams).t);
  const boleta = await buscarBoleta(id);
  // Boleta personal: que los buscadores no la indexen (la página pública es /the-game-awards-2026).
  if (!boleta) return { robots: { index: false } };
  const titulo = boleta.nombre ? `Los picks de ${boleta.nombre} · GOTY 2026` : "Picks · GOTY 2026";
  // Con la gala en curso o terminada, la vista previa (título e imagen) dice cuántas atinó; solo si la boleta
  // se guardó antes del pre-show, como la imagen.
  const ganadores = await leerGanadores();
  const aTiempo = boleta.creadaEn < puntajeDesde();
  const puntaje = aTiempo && ganadores.size > 0 ? puntuar(boleta.picks, ganadores) : null;
  const imagen = urlImagen(boleta.codigo, boleta.nombre, "post", id, clasica, aTiempo ? ganadores.size : 0);
  return {
    title: titulo,
    robots: { index: false },
    openGraph: { ...vistaPrevia(titulo, boleta.picks, puntaje), images: [imagen] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function BoletaCompartida({ params, searchParams }: Props) {
  const { id } = await params;
  // `?t=clasica`: la misma boleta guardada con los colores de siempre (es solo cómo se muestra).
  const clasica = esClasica((await searchParams).t);
  const boleta = await buscarBoleta(id);
  if (!boleta || boleta.picks.length === 0) notFound();
  const ganadores = await leerGanadores();
  // Guardada con la gala ya empezada: pudo armarse sabiendo algún ganador.
  const tardia = ganadores.size > 0 && boleta.creadaEn >= puntajeDesde();

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-10">
      <VistaBoleta
        picks={boleta.picks}
        nombre={boleta.nombre}
        folio={id}
        sellada={boleta.creadaEn}
        ganadores={ganadores}
        tardia={tardia}
        clasica={clasica}
      />
      <Link href="/" className="boton-oro chaflan mt-6 block px-6 py-4 text-center [--corte:10px]">
        Arma tu propia boleta
      </Link>
      <EntrarRanking codigo={boleta.codigo} ajena />
      <Exportar
        codigo={boleta.codigo}
        nombre={boleta.nombre}
        backend
        idGuardado={id}
        clasica={clasica}
        anunciados={tardia ? 0 : ganadores.size}
      />
    </main>
  );
}
