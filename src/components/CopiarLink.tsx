"use client";

import { useState } from "react";

/**
 * Copia la URL de esta página, para pegarla en Chrome o Safari cuando el navegador de una app no deja entrar.
 * `completo`: con su query (en /resultado la boleta va en `?p=`); si no, sin ella (en /ranking no hace falta).
 */
export function CopiarLink({ completo = false }: { completo?: boolean }) {
  const [aviso, setAviso] = useState<string | null>(null);

  async function copiar() {
    const url = completo ? window.location.href : window.location.href.split("?")[0];
    try {
      await navigator.clipboard.writeText(url);
      setAviso("Link copiado ✔ Pégalo en Chrome o Safari.");
    } catch {
      setAviso(url);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copiar}
        className="group marco chaflan mt-4 block w-full [--corte:10px] focus-visible:outline-none"
      >
        <span className="marco-dentro chaflan flex items-center justify-center px-4 py-4 font-semibold [--corte:9.6px] group-focus-visible:shadow-[inset_0_0_0_2px_var(--color-marfil)]">
          Copiar link
        </span>
      </button>
      <p role="status" className="mt-2 break-all text-sm text-tenue empty:hidden">
        {aviso}
      </p>
    </>
  );
}
