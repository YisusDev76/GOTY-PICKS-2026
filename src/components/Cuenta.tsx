import { entrarConGoogle, salir } from "@/app/auth/acciones";
import type { Usuario } from "@/lib/sesion";
import { CopiarLink } from "./CopiarLink";

/**
 * La cuenta en /ranking: entrar con Google, quién entró y salir. Armar la boleta no la necesita;
 * solo sirve para competir (una participación por cuenta). Server Component: las acciones van por <form>.
 */
export function Cuenta({ usuario, enApp, fallo }: { usuario: Usuario | null; enApp: boolean; fallo: boolean }) {
  if (usuario) {
    return (
      <section aria-label="Tu cuenta" className="mt-6 flex items-center justify-between gap-4 border-y border-oro/25 py-4">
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
      </section>
    );
  }

  return (
    <section aria-labelledby="titulo-cuenta" className="mt-6 border-y border-oro/25 py-5">
      <h2 id="titulo-cuenta" className="font-display text-2xl leading-tight">
        Compite por el <span className="italic text-oro">primer lugar</span>
      </h2>
      <p className="mt-2 text-sm leading-snug text-tenue text-pretty">
        Armar tu boleta no necesita cuenta. La cuenta solo sirve para entrar al ranking: una boleta por persona.
      </p>

      {fallo && (
        <p role="alert" className="mt-3 text-sm text-marfil">
          No se pudo entrar con Google. Intenta otra vez.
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
