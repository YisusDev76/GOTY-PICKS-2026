import Link from "next/link";
import { entrarConGoogle, guardarParticipacion, salir, type AvisoParticipacion } from "@/app/auth/acciones";
import { ALIAS_MAX, ligasDe, listaLigas, type MiParticipacion } from "@/lib/participacion";
import type { Pick } from "@/lib/picks";
import type { Usuario } from "@/lib/sesion";
import { CopiarLink } from "./CopiarLink";

/** Qué dice /ranking después de "Guardar" (`?participacion=...`). */
const AVISOS: Record<AvisoParticipacion, { texto: string; error: boolean }> = {
  guardada: { texto: "Listo: tu boleta está en el ranking.", error: false },
  alias: { texto: "Ese alias ya lo tiene alguien. Prueba con otro.", error: true },
  "alias-corto": { texto: `Tu alias necesita de 2 a ${ALIAS_MAX} caracteres.`, error: true },
  cerrada: { texto: "Las participaciones ya cerraron: empezó el pre-show.", error: true },
  "sin-boleta": {
    texto: "No encontramos la boleta que ibas a guardar. Ábrela otra vez y toca «Entrar al ranking».",
    error: true,
  },
  sesion: { texto: "Tu sesión se cerró. Entra otra vez con Google.", error: true },
  error: { texto: "No se pudo guardar. Intenta otra vez en un momento.", error: true },
};

const fecha = (iso: string) =>
  new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", timeZone: "America/Mexico_City" }).format(
    new Date(iso),
  );

/**
 * La cuenta en /ranking: entrar con Google, guardar la participación (alias + boleta) y salir. Armar la boleta
 * no la necesita; solo sirve para competir (una participación por cuenta). Server Component: todo va por <form>.
 */
export function Cuenta({
  usuario,
  enApp,
  fallo,
  mia,
  pendiente,
  abiertas,
  aviso,
}: {
  usuario: Usuario | null;
  enApp: boolean;
  fallo: boolean;
  mia: MiParticipacion;
  /** La boleta que tocó "Entrar al ranking" y falta guardar. */
  pendiente: Pick[] | null;
  abiertas: boolean;
  aviso: AvisoParticipacion | null;
}) {
  if (usuario) {
    const mensaje = aviso ? AVISOS[aviso] : null;
    return (
      <section aria-labelledby="titulo-participacion" className="mt-6 border-y border-oro/25 py-5">
        <div className="flex items-center justify-between gap-4">
          <p className="min-w-0">
            <span className="font-pixel text-base text-oro">P1</span>{" "}
            <span className="text-tenue">Entraste como</span> <span className="font-semibold">{usuario.nombre}</span>
          </p>
          <form action={salir}>
            <button
              type="submit"
              className="text-sm text-tenue underline decoration-borde underline-offset-4 hover:text-marfil"
            >
              Salir
            </button>
          </form>
        </div>

        {mensaje && (
          <p role={mensaje.error ? "alert" : "status"} className={`mt-4 text-sm ${mensaje.error ? "text-marfil" : "text-oro"}`}>
            {mensaje.texto}
          </p>
        )}

        <Participacion mia={mia} pendiente={abiertas ? pendiente : null} abiertas={abiertas} sugerencia={usuario.nombre} />
      </section>
    );
  }

  return (
    <section aria-labelledby="titulo-cuenta" className="mt-6 border-y border-oro/25 py-5">
      <h2 id="titulo-cuenta" className="font-display text-2xl leading-tight">
        Compite por el <span className="italic text-oro">primer lugar</span>
      </h2>
      <p className="mt-2 text-sm leading-snug text-tenue text-pretty">
        {abiertas
          ? "Armar tu boleta no necesita cuenta. La cuenta solo sirve para entrar al ranking: una boleta por persona."
          : "Las participaciones cerraron cuando empezó el pre-show. Si guardaste tu boleta, entra para verla."}
      </p>

      {fallo && (
        <p role="alert" className="mt-3 text-sm text-marfil">
          No se pudo entrar con Google. Intenta otra vez.
        </p>
      )}
      {aviso && aviso !== "guardada" && (
        <p role="alert" className="mt-3 text-sm text-marfil">
          {AVISOS[aviso].texto}
        </p>
      )}

      {enApp ? (
        <>
          <p className="mt-4 text-sm leading-snug text-marfil text-pretty">
            Desde el navegador de esta app Google no deja entrar. Abre la página en Chrome o Safari: en el menú
            <span className="font-semibold"> ··· </span>
            elige «Abrir en el navegador», o copia el link.
          </p>
          <CopiarLink />
        </>
      ) : (
        <form action={entrarConGoogle}>
          <button type="submit" className="boton-oro chaflan mt-4 block w-full px-6 py-4 text-center [--corte:10px]">
            Entrar con Google
          </button>
        </form>
      )}
    </section>
  );
}

/** Lo que toca hacer con la participación según lo que ya hay: guardar, reemplazar, ver o ir a armarla. */
function Participacion({
  mia,
  pendiente,
  abiertas,
  sugerencia,
}: {
  mia: MiParticipacion;
  pendiente: Pick[] | null;
  abiertas: boolean;
  sugerencia: string;
}) {
  const { alias, participacion } = mia;

  if (pendiente) {
    const ligas = ligasDe(pendiente);
    return (
      <div className="mt-5">
        <h2 id="titulo-participacion" className="font-display text-2xl leading-tight">
          {participacion ? (
            <>
              ¿Cambias tu boleta <span className="italic text-oro">por esta</span>?
            </>
          ) : (
            <>
              Guarda tu boleta <span className="italic text-oro">para competir</span>
            </>
          )}
        </h2>
        <p className="mt-2 text-sm leading-snug text-tenue text-pretty">
          {pendiente.length} {pendiente.length === 1 ? "categoría" : "categorías"}.{" "}
          {ligas.length > 0
            ? `Compites en ${listaLigas(ligas)}.`
            : "Así no entras a ninguna liga: necesitas un pick en cada una de Las 5 principales."}
          {participacion &&
            ` Reemplaza la que guardaste el ${fecha(participacion.actualizadaEn)}. En un empate gana quien guardó primero, y cuenta tu último guardado.`}
        </p>
        <FormularioAlias
          alias={alias}
          sugerencia={sugerencia}
          boton={participacion ? "Cambiar mi boleta" : "Guardar mi boleta"}
        />
      </div>
    );
  }

  if (participacion) {
    const ligas = ligasDe(participacion.picks);
    // Ver va siempre: después del cierre es donde se ven los aciertos. Lleva el alias como nombre.
    const verBoleta = `/resultado?${new URLSearchParams(
      alias ? { p: participacion.codigo, n: alias } : { p: participacion.codigo },
    )}`;
    return (
      <div className="mt-5">
        <h2 id="titulo-participacion" className="font-display text-2xl leading-tight">
          Ya estás en el ranking como <span className="italic text-oro">{alias}</span>
        </h2>
        <p className="mt-2 text-sm leading-snug text-tenue text-pretty">
          Guardada el {fecha(participacion.actualizadaEn)} · {participacion.picks.length}{" "}
          {participacion.picks.length === 1 ? "categoría" : "categorías"}.{" "}
          {ligas.length > 0 ? `Compites en ${listaLigas(ligas)}.` : "No entra a ninguna liga: le faltan principales."}
        </p>
        {abiertas && (
          <p className="mt-2 text-sm leading-snug text-tenue text-pretty">
            ¿Quieres cambiarla? Edítala y vuelve a tocar «Entrar al ranking», hasta que empiece el pre-show.
          </p>
        )}
        <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href={verBoleta} className="text-marfil underline underline-offset-4">
            Ver mi boleta
          </Link>
          {abiertas && (
            <Link href={`/?p=${participacion.codigo}`} className="text-marfil underline underline-offset-4">
              Editar mi boleta
            </Link>
          )}
        </p>
        {abiertas && (
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-tenue underline decoration-borde underline-offset-4 hover:text-marfil">
              Cambiar mi alias
            </summary>
            <FormularioAlias alias={alias} sugerencia={sugerencia} boton="Guardar alias" />
          </details>
        )}
      </div>
    );
  }

  return (
    <div className="mt-5">
      <h2 id="titulo-participacion" className="font-display text-2xl leading-tight">
        {abiertas ? (
          <>
            Aún no guardas <span className="italic text-oro">tu boleta</span>
          </>
        ) : (
          "No alcanzaste a guardar una boleta"
        )}
      </h2>
      <p className="mt-2 text-sm leading-snug text-tenue text-pretty">
        {abiertas
          ? "Ármala (o abre la que ya tienes) y, al final, toca «Entrar al ranking»."
          : "Las participaciones cerraron cuando empezó el pre-show. Igual puedes seguir la gala aquí."}
      </p>
    </div>
  );
}

/** Alias + botón. La primera vez el alias es obligatorio; el nombre de Google solo se sugiere (sale público). */
function FormularioAlias({ alias, sugerencia, boton }: { alias: string | null; sugerencia: string; boton: string }) {
  return (
    <form action={guardarParticipacion} className="mt-4">
      <label className="block text-sm text-tenue" htmlFor="alias">
        Tu alias en el ranking <span className="text-tenue/70">(público, 2 a {ALIAS_MAX} caracteres)</span>
      </label>
      {/* Como capturar tu nombre en la tabla de récords: P1 y una línea (igual que en el armado). */}
      <span className="mt-2 flex items-baseline gap-3 border-b-2 border-borde pb-1 transition-colors focus-within:border-oro">
        <span className="font-pixel text-base text-oro">P1</span>
        <input
          id="alias"
          name="alias"
          type="text"
          required={!alias}
          minLength={2}
          maxLength={ALIAS_MAX}
          defaultValue={alias ?? ""}
          placeholder={sugerencia === "jugador" ? "Tu alias" : `Por ejemplo, ${sugerencia}`}
          autoComplete="nickname"
          className="min-w-0 flex-1 bg-transparent font-display text-3xl placeholder:text-tenue/50 focus:outline-none"
        />
      </span>
      <button type="submit" className="boton-oro chaflan mt-4 block w-full px-6 py-4 text-center [--corte:10px]">
        {boton}
      </button>
    </form>
  );
}
