"use client";

import { useFormStatus } from "react-dom";

/** «Registrar»: se apaga mientras se guarda (no hay doble registro con dos toques). */
export function BotonRegistrar() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="boton-oro chaflan mt-6 block w-full px-6 py-4 text-center [--corte:10px]"
    >
      {pending ? "Registrando…" : "Registrar en el ranking"}
    </button>
  );
}

export function BotonQuitarInvitado() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="text-sm text-tenue underline underline-offset-4 disabled:opacity-60">
      {pending ? "Quitando…" : "Quitar"}
    </button>
  );
}
