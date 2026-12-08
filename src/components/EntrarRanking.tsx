import Link from "next/link";
import { prepararParticipacion } from "@/app/auth/acciones";
import { ligasDe, listaLigas, participacionesAbiertas } from "@/lib/participacion";
import { decodificar } from "@/lib/picks";
import { navegadorEnApp } from "@/lib/sesion";
import { CopiarLink } from "./CopiarLink";

/**
 * "Entrar al ranking" en la boleta (/resultado y /b/<id>). Server Component: el botón es un <form> con una
 * Server Action que guarda la boleta en una cookie y pasa por Google si hace falta (src/app/auth/acciones.ts).
 * `ajena`: en /b/<id> la puede estar viendo un amigo, no quien la armó.
 */
export async function EntrarRanking({ codigo, ajena = false }: { codigo: string; ajena?: boolean }) {
  const abiertas = participacionesAbiertas();
  const enApp = abiertas && (await navegadorEnApp());
  const ligas = ligasDe(decodificar(codigo));

  return (
    <section aria-labelledby="titulo-entrar" className="mt-8 border-y border-oro/25 py-5">
      <h2 id="titulo-entrar" className="font-display text-3xl leading-tight">
        {ajena ? (
          <>
            ¿Es tu boleta? <span className="italic text-oro">Compite</span> con ella
          </>
        ) : (
          <>
            Compite con <span className="italic text-oro">esta boleta</span>
          </>
        )}
      </h2>

      {!abiertas ? (
        <>
          <p className="mt-2 text-sm leading-snug text-tenue text-pretty">
            Las participaciones cerraron cuando empezó el pre-show. El ranking cuenta las que se guardaron antes.
          </p>
          <Link href="/ranking" className="mt-3 inline-block text-sm text-marfil underline underline-offset-4">
            Ver el ranking
          </Link>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm leading-snug text-tenue text-pretty">
            Entra con Google, elige un alias y tu boleta queda en el ranking. Una por cuenta; puedes cambiarla hasta
            que empiece el pre-show el 10 de diciembre.
          </p>
          <p className="mt-3 text-sm leading-snug text-pretty">
            {ligas.length > 0 ? (
              <>
                <span className="font-pixel text-base text-oro">LIGA</span>{" "}
                <span className="text-marfil">Compites en {listaLigas(ligas)}.</span>
              </>
            ) : (
              <span className="text-marfil">
                Ojo: así no entras a ninguna liga. Necesitas un pick en cada una de Las 5 principales.
              </span>
            )}
          </p>

          {enApp ? (
            <>
              <p className="mt-4 text-sm leading-snug text-marfil text-pretty">
                Desde el navegador de esta app Google no deja entrar. Abre la página en Chrome o Safari: en el menú
                <span className="font-semibold"> ··· </span>
                elige «Abrir en el navegador», o copia el link (lleva tu boleta).
              </p>
              <CopiarLink completo />
            </>
          ) : (
            <form action={prepararParticipacion}>
              <input type="hidden" name="codigo" value={codigo} />
              <button type="submit" className="boton-oro chaflan mt-4 block w-full px-6 py-4 text-center [--corte:10px]">
                Entrar al ranking
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}
