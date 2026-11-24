"use client";

import { useState } from "react";
import Link from "next/link";
import { FORMATOS, urlImagen, type Formato } from "@/lib/picks";
import { IconoPixel } from "./IconoPixel";

/**
 * Vista previa de la imagen + botones para descargarla, compartirla y
 * (si Supabase está configurado) crear un link corto.
 */
export function Exportar({
  codigo,
  nombre,
  backend,
  idGuardado,
}: {
  codigo: string;
  nombre: string;
  backend: boolean;
  /** Si ya viene de /b/<id>, no hace falta volver a guardar. */
  idGuardado?: string;
}) {
  const [formato, setFormato] = useState<Formato>("historia");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [idCorto, setIdCorto] = useState<string | null>(idGuardado ?? null);
  const linkCorto = (id: string) => `${window.location.origin}/b/${id}`;

  const src = urlImagen(codigo, nombre, formato);
  const archivo = `goty-picks-2026-${formato}.png`;

  async function obtenerArchivo(): Promise<File> {
    const res = await fetch(src);
    if (!res.ok) throw new Error("No se pudo generar la imagen");
    return new File([await res.blob()], archivo, { type: "image/png" });
  }

  async function descargar() {
    setOcupado(true);
    try {
      const file = await obtenerArchivo();
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = archivo;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setAviso("Ups, no se pudo descargar. Intenta otra vez.");
    } finally {
      setOcupado(false);
    }
  }

  // En el celular, "Compartir" abre el menú nativo (Instagram, WhatsApp...) con la imagen.
  async function compartir() {
    setOcupado(true);
    try {
      const file = await obtenerArchivo();
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Mis GOTY Picks 2026" });
      } else {
        await descargar();
        setAviso("Tu navegador no comparte imágenes directo; la descargamos para que la subas.");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setAviso("No se pudo compartir.");
    } finally {
      setOcupado(false);
    }
  }

  async function crearLink() {
    setOcupado(true);
    setAviso(null);
    try {
      const res = await fetch("/api/boletas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, nombre }),
      });
      if (!res.ok) throw new Error();
      const { id } = (await res.json()) as { id: string };
      setIdCorto(id);
      await copiar(linkCorto(id));
    } catch {
      setAviso("No se pudo guardar la boleta. Intenta más tarde.");
    } finally {
      setOcupado(false);
    }
  }

  async function copiar(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setAviso("Link copiado ✔");
    } catch {
      setAviso(texto);
    }
  }

  const { ancho, alto } = FORMATOS[formato];

  return (
    <section className="mt-10" aria-labelledby="titulo-exportar">
      <h2 id="titulo-exportar" className="font-display text-3xl">
        Llévatela a Instagram
      </h2>

      {/* Dos placas de formato: la elegida lleva el hilo de oro y el cursor de menú. */}
      <div role="group" aria-label="Formato de la imagen" className="mt-4 grid grid-cols-2 gap-3">
        {(Object.keys(FORMATOS) as Formato[]).map((f) => {
          const activo = formato === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={activo}
              onClick={() => setFormato(f)}
              className={`group chaflan p-px text-left [--corte:10px] focus-visible:outline-none ${
                activo ? "marco" : "bg-borde"
              }`}
            >
              <span
                className={`chaflan grid grid-cols-[1rem_1fr] items-center gap-x-2 px-3 py-3 [--corte:9.6px] group-focus-visible:shadow-[inset_0_0_0_2px_var(--color-marfil)] ${
                  activo ? "marco-dentro" : "bg-panel"
                }`}
              >
                <span className="row-span-2 flex justify-center text-base">
                  {activo && <IconoPixel nombre="cursor" className="parpadeo" />}
                </span>
                <span className={`font-display text-2xl leading-tight ${activo ? "" : "text-marfil/70"}`}>
                  {FORMATOS[f].nombre}
                </span>
                <span className={`font-pixel text-base ${activo ? "text-oro" : "text-tenue/70"}`}>
                  {FORMATOS[f].proporcion}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* La protagonista: la imagen tal cual saldrá, en el mismo marco que la boleta. */}
      <div className="marco chaflan mx-auto mt-5 w-full max-w-md [--corte:16px]">
        <div className="marco-dentro chaflan relative [--corte:15.6px]">
          <p aria-hidden className="absolute inset-0 flex items-center justify-center font-pixel text-base text-tenue">
            Cargando...
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- la imagen la genera nuestra propia API */}
          <img
            key={src}
            src={src}
            width={ancho}
            height={alto}
            alt={`Vista previa de tu boleta (${FORMATOS[formato].nombre} ${FORMATOS[formato].proporcion})`}
            className="relative block h-auto w-full"
          />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={compartir}
          disabled={ocupado}
          className="boton-oro chaflan col-span-2 px-6 py-4 [--corte:10px]"
        >
          Compartir imagen
        </button>
        <BotonMarco onClick={descargar} disabled={ocupado} className={backend ? "" : "col-span-2"}>
          Descargar PNG
        </BotonMarco>
        {backend &&
          (idCorto ? (
            <BotonMarco onClick={() => copiar(linkCorto(idCorto))}>Copiar link</BotonMarco>
          ) : (
            <BotonMarco onClick={crearLink} disabled={ocupado}>
              Crear link
            </BotonMarco>
          ))}
      </div>

      {backend && (
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <p className="text-sm leading-snug text-tenue">Cualquiera con el link puede ver tu boleta.</p>
          {idCorto && <p className="shrink-0 font-pixel text-base text-oro/80">/b/{idCorto}</p>}
        </div>
      )}

      {aviso && (
        <p role="status" className="mt-3 break-all text-center text-sm text-tenue">
          {aviso}
        </p>
      )}

      <Link
        href={`/?${new URLSearchParams(nombre ? { p: codigo, n: nombre } : { p: codigo })}`}
        className="mt-4 block py-2 text-center text-sm text-tenue underline underline-offset-4"
      >
        Editar mis picks
      </Link>
    </section>
  );
}

/** Botón secundario: hilo de oro con chaflán. El foco va por dentro porque clip-path recorta el outline. */
function BotonMarco({
  className = "",
  children,
  ...props
}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type">) {
  return (
    <button
      type="button"
      {...props}
      className={`group marco chaflan [--corte:10px] focus-visible:outline-none disabled:opacity-50 ${className}`}
    >
      <span className="marco-dentro chaflan flex h-full items-center justify-center px-4 py-4 font-semibold [--corte:9.6px] group-focus-visible:shadow-[inset_0_0_0_2px_var(--color-marfil)]">
        {children}
      </span>
    </button>
  );
}
