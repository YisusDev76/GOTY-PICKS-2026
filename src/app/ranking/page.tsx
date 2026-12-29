import type { Metadata } from "next";
import Link from "next/link";
import type { AvisoParticipacion } from "@/app/auth/acciones";
import { Cuenta } from "@/components/Cuenta";
import { IconoPixel } from "@/components/IconoPixel";
import { TablaRanking, type DatosLiga } from "@/components/TablaRanking";
import { CIERRE, filasDelCierre } from "@/lib/cierre";
import { leerGanadores, puntajeAbierto } from "@/lib/ganadores";
import { leerMiParticipacion, leerPendiente, participacionesAbiertas, type MiParticipacion } from "@/lib/participacion";
import { entraEnLiga, LIGAS, ranking, type IdLiga } from "@/lib/puntaje";
import { leerParticipantes } from "@/lib/ranking";
import { navegadorEnApp, usuarioActual } from "@/lib/sesion";
import { backendActivo } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Ranking · GOTY Picks 2026",
  description: "Quién atinó más predicciones de The Game Awards 2026.",
};

/** Cuántas filas se muestran por liga; el resto se resume en una línea. */
const VISIBLES = 100;

const LIGA_DEFAULT: IdLiga = "10";

const AVISOS_VALIDOS: AvisoParticipacion[] = ["guardada", "alias", "alias-corto", "cerrada", "sin-boleta", "sesion", "error"];

const SIN_PARTICIPACION: MiParticipacion = { alias: null, participacion: null };

/*
 * Ranking público. Se arma en cada visita (leerGanadores y leerParticipantes llaman a connection()):
 * la noche de la gala los ganadores se cargan en vivo y el ranking tiene que estar al día.
 * Un ranking por liga (Las 5, Las 10, Todas): cada quien compite en las que cubre su boleta. Se calculan las
 * tres de una vez y TablaRanking cambia de liga en el navegador, sin volver aquí.
 * Con la edición cerrada, la tabla sale de src/lib/cierre.ts y no hay cuenta.
 * La cuenta (login con Google) se pide solo aquí; src/proxy.ts refresca su sesión antes de esta página.
 */
export default async function Ranking({ searchParams }: PageProps<"/ranking">) {
  const { liga: pedida, login, participacion } = await searchParams;
  const inicial = LIGAS.find((l) => l.id === pedida)?.id ?? LIGA_DEFAULT;
  // Todo en paralelo; lo de la cuenta encadena sesión → perfil sin esperar a las participaciones.
  const cuenta = usuarioActual().then(async (usuario) => ({
    usuario,
    mia: usuario ? await leerMiParticipacion(usuario.id) : SIN_PARTICIPACION,
  }));
  const [ganadores, participantes, { usuario, mia }, enApp, pendiente] = await Promise.all([
    leerGanadores(),
    leerParticipantes(),
    cuenta,
    navegadorEnApp(),
    leerPendiente(),
  ]);
  const abierto = puntajeAbierto();
  const aviso = AVISOS_VALIDOS.find((a) => a === participacion) ?? null;

  // Antes del pre-show la tabla no se enseña: tampoco se mandan sus filas al navegador.
  const ligas: DatosLiga[] = LIGAS.map((l) => {
    const filas = CIERRE ? filasDelCierre(CIERRE, l) : abierto ? ranking(participantes, l, ganadores) : [];
    return {
      id: l.id,
      nombre: l.nombre,
      categorias: l.cats.size,
      anunciadas: [...l.cats].filter((c) => ganadores.has(c)).length,
      cuantos: CIERRE ? filas.length : participantes.filter((p) => entraEnLiga(p.picks, l)).length,
      filas: filas.slice(0, VISIBLES),
      resto: Math.max(0, filas.length - VISIBLES),
    };
  });

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-10">
      <Link href="/" className="flex w-fit items-center gap-3 font-pixel text-base text-oro">
        <IconoPixel nombre="estatuilla" className="text-[30px]" />
        GOTY Picks 2026
      </Link>
      <h1 className="mt-3 font-display text-5xl leading-[0.95] tracking-tight">
        Ranking <span className="italic text-oro">de la gala</span>
      </h1>
      <p className="mt-4 text-tenue text-pretty">
        Un punto por cada <IconoPixel nombre="moneda" titulo="apuesta" /> que atinas. Si hay empate, gana quien
        acertó más <IconoPixel nombre="corazon" titulo="favoritos" /> y después quien guardó su boleta primero.
      </p>

      {backendActivo() && (
        <Cuenta
          usuario={usuario}
          enApp={enApp}
          fallo={login === "error"}
          mia={mia}
          pendiente={usuario ? pendiente : null}
          abiertas={participacionesAbiertas()}
          aviso={aviso}
        />
      )}

      <TablaRanking
        ligas={ligas}
        inicial={inicial}
        porDefecto={LIGA_DEFAULT}
        abierto={abierto}
        participantes={CIERRE?.participantes ?? participantes.length}
      />

      <Link href="/" className="boton-oro chaflan mt-6 block px-6 py-4 text-center [--corte:10px]">
        Arma tu boleta
      </Link>
    </main>
  );
}
