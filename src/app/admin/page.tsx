import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIAS } from "@/data/nominados";
import { sesionAdmin } from "@/lib/admin";
import { puntajeAbierto, puntajeDesde } from "@/lib/ganadores";
import { marcarGanador, quitarGanador } from "./acciones";
import { BotonGanador, BotonQuitar } from "./BotonGanador";

export const metadata: Metadata = {
  title: "Admin · GOTY Picks 2026",
  robots: { index: false },
};

const dosCifras = (n: number) => String(n).padStart(2, "0");

/*
 * Cargar ganadores la noche de la gala, desde el celular. Solo la ve quien esté en `admins`: a los demás
 * (y sin sesión) les da 404. Para entrar: /ranking → «Entrar con Google» y luego /admin.
 * Lee los ganadores con la sesión y sin el candado del pre-show: el admin ve todo lo cargado.
 * Respaldo si esto falla: supabase/chuleta-ganadores.sql en el SQL Editor.
 */
export default async function Admin({ searchParams }: PageProps<"/admin">) {
  const db = await sesionAdmin();
  if (!db) notFound();
  const { fallo } = await searchParams;

  const { data, error } = await db.from("ganadores").select("categoria, nominado");
  if (error) console.error("Supabase ganadores (admin)", error);
  const ganadores = new Map<number, number>();
  for (const { categoria, nominado } of data ?? []) ganadores.set(categoria, nominado);

  const abierto = puntajeAbierto();
  const hora = puntajeDesde().toLocaleString("es-MX", {
    timeZone: "America/Mexico_City",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-8 pb-16">
      <Link href="/admin/invitados" className="text-sm text-tenue underline underline-offset-4">
        Boletas de invitados →
      </Link>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h1 className="font-display text-5xl leading-none tracking-tight">Ganadores</h1>
        <p className="font-pixel text-base text-oro">
          {dosCifras(ganadores.size)}/{dosCifras(CATEGORIAS.length)}
          <span className="sr-only"> categorías con ganador</span>
        </p>
      </div>
      <p className="mt-3 text-sm text-tenue text-pretty">
        {abierto
          ? "El sitio ya los muestra: cada toque sale en la boleta, el ranking y la página de nominados."
          : `El sitio los muestra desde el pre-show (${hora}, hora del centro de México). Antes de eso, lo que marques aquí solo lo ves tú.`}{" "}
        Para corregir, toca a otro nominado.
      </p>
      {(fallo || error) && (
        <p role="alert" className="mt-4 border border-amor/60 bg-amor/10 px-4 py-3 text-sm text-marfil">
          {error
            ? "No se pudieron leer los ganadores. Recarga la página."
            : fallo === "datos"
              ? "Esa categoría o ese nominado no existen."
              : `No se pudo guardar ${CATEGORIAS[Number(fallo)]?.nombre ?? "el ganador"}. Intenta otra vez o usa la chuleta SQL.`}
        </p>
      )}

      <div className="mt-8 space-y-8">
        {CATEGORIAS.map((categoria, i) => {
          const ganador = ganadores.get(i);
          return (
            <section key={categoria.id} aria-labelledby={`cat-${categoria.id}`}>
              <div className="flex items-baseline justify-between gap-3 border-b border-oro/25 pb-2">
                <h2 id={`cat-${categoria.id}`} className="font-display text-2xl leading-tight">
                  {categoria.nombre}
                </h2>
                <span className="shrink-0 font-pixel text-base text-tenue">{dosCifras(i + 1)}</span>
              </div>
              <form action={marcarGanador} className="mt-3 space-y-2">
                <input type="hidden" name="categoria" value={i} />
                {categoria.nominados.map((nominado, j) => (
                  <BotonGanador
                    key={`${nominado.titulo}|${nominado.detalle ?? ""}`}
                    indice={j}
                    titulo={nominado.titulo}
                    detalle={nominado.detalle}
                    gano={ganador === j}
                  />
                ))}
              </form>
              {ganador !== undefined && (
                <form action={quitarGanador} className="mt-2 text-right">
                  <input type="hidden" name="categoria" value={i} />
                  <BotonQuitar />
                </form>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}
