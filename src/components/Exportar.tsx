"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CLAVE_COLORES,
  codificar,
  decodificar,
  FORMATOS,
  legible,
  recortarPrincipales,
  urlImagen,
  type Formato,
  type Pick,
} from "@/lib/picks";
import { temaDe } from "@/lib/temas";
import { IconoPixel } from "./IconoPixel";

type Alcance = "top5" | "top10" | "todas";
/** Con más categorías que esto, la imagen completa queda apretada: ofrecemos recortarla. */
const MAX_SIN_RECORTE = 12;

/**
 * Qué puede entrar en la imagen. Solo hay opciones si la boleta es grande; se omiten las
 * vacías y "Las 10" si no suma nada sobre "Las 5" (p. ej. una manual con pocas principales).
 */
function alcances(picks: Pick[]): { id: Alcance; nombre: string; picks: Pick[] }[] {
  if (picks.length <= MAX_SIN_RECORTE) return [];
  const top5 = recortarPrincipales(picks, 5);
  const top10 = recortarPrincipales(picks, 10);
  const opciones = [
    { id: "top5" as const, nombre: "Las 5", picks: top5 },
    { id: "top10" as const, nombre: "Las 10", picks: top10 },
  ].filter((o) => o.picks.length > 0 && !(o.id === "top10" && top10.length === top5.length));
  return opciones.length ? [...opciones, { id: "todas", nombre: "Todas", picks }] : [];
}

/**
 * Vista previa de la imagen + botones para descargarla, compartirla y
 * (si Supabase está configurado) crear un link corto.
 */
export function Exportar({
  codigo,
  nombre,
  backend,
  idGuardado,
  clasica: clasicaInicial = false,
  anunciados = 0,
}: {
  codigo: string;
  nombre: string;
  backend: boolean;
  /** Si ya viene de /b/<id>, no hace falta volver a guardar. */
  idGuardado?: string;
  /** Si la página llegó con `t=clasica`. */
  clasica?: boolean;
  /** Ganadores ya anunciados: con link guardado antes de la gala, la imagen marca los aciertos. */
  anunciados?: number;
}) {
  const router = useRouter();
  const [formato, setFormato] = useState<Formato>("historia");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [idCorto, setIdCorto] = useState<string | null>(idGuardado ?? null);
  const [clasica, setClasica] = useState(clasicaInicial);
  const linkCorto = (id: string) => `${window.location.origin}/b/${id}${clasica ? "?t=clasica" : ""}`;

  // La imagen puede llevar solo las principales; la boleta, el link y "Editar" siguen completos.
  const picks = decodificar(codigo);
  // Los colores del Juego del Año: si la boleta no tiene tema (sin GOTY o sin tema propio), no hay qué elegir.
  const temaPropio = temaDe(legible(picks));

  /**
   * «Clásica» o los colores del Juego del Año. La imagen cambia al momento; la URL se reemplaza (sin sumar al
   * historial ni mover el scroll) para que la boleta de arriba, el link y su vista previa digan lo mismo.
   */
  function elegirColores(nueva: boolean) {
    if (nueva === clasica) return;
    setClasica(nueva);
    try {
      if (nueva) localStorage.setItem(CLAVE_COLORES, "clasica");
      else localStorage.removeItem(CLAVE_COLORES);
    } catch {
      /* sin almacenamiento: solo no se recuerda para la próxima */
    }
    const url = new URL(window.location.href);
    if (nueva) url.searchParams.set("t", "clasica");
    else url.searchParams.delete("t");
    router.replace(`${url.pathname}${url.search}`, { scroll: false });
  }
  const opciones = alcances(picks);
  // Por defecto "Las 10" (o la mayor que exista): se lee mejor en Instagram.
  const [alcance, setAlcance] = useState<Alcance>(
    opciones.find((o) => o.id === "top10")?.id ?? opciones.findLast((o) => o.id !== "todas")?.id ?? "todas",
  );
  const elegido = opciones.find((o) => o.id === alcance);
  const recorte = elegido && elegido.id !== "todas" ? elegido.picks : null;

  // Con link corto, la imagen lleva su folio: la historia de "Las 5" apunta a la boleta completa guardada.
  const src = urlImagen(recorte ? codificar(recorte) : codigo, nombre, formato, idCorto, clasica, anunciados);
  const archivo = `goty-picks-2026-${formato}${recorte ? `-${alcance}` : ""}.png`;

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
      if (res.status === 429) {
        // El fusible de la base (o el límite por IP de Vercel) está frenando: decirlo tal cual.
        const { error } = (await res.json().catch(() => ({}))) as { error?: string };
        setAviso(error ?? "Hay muchas boletas guardándose ahora; intenta en un minuto.");
        return;
      }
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

      {/* Placas de formato: la elegida lleva el hilo de oro y el cursor de menú. */}
      <div role="group" aria-label="Formato de la imagen" className="mt-4 grid grid-cols-2 gap-3">
        {(Object.keys(FORMATOS) as Formato[]).map((f) => (
          <Placa
            key={f}
            activo={formato === f}
            onClick={() => setFormato(f)}
            nombre={FORMATOS[f].nombre}
            dato={FORMATOS[f].proporcion}
          />
        ))}
      </div>

      {opciones.length > 0 && (
        <>
          <p id="titulo-alcance" className="mt-5 text-sm text-tenue">
            ¿Qué entra en la imagen?
          </p>
          <div role="group" aria-labelledby="titulo-alcance" className="mt-2 grid grid-cols-3 gap-2">
            {opciones.map((o) => (
              <Placa
                key={o.id}
                activo={alcance === o.id}
                onClick={() => setAlcance(o.id)}
                nombre={o.nombre}
                dato={String(o.picks.length)}
                chica
              />
            ))}
          </div>
        </>
      )}

      {temaPropio.nombre && (
        <>
          <p id="titulo-colores" className="mt-5 text-sm text-tenue">
            Colores de la boleta
          </p>
          <div role="group" aria-labelledby="titulo-colores" className="mt-2 grid grid-cols-2 gap-3">
            <Placa activo={!clasica} onClick={() => elegirColores(false)} nombre={temaPropio.nombre} dato="Tu GOTY" />
            <Placa activo={clasica} onClick={() => elegirColores(true)} nombre="Clásica" dato="Oro" />
          </div>
        </>
      )}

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
      {recorte && (
        <p className="mt-2 text-center text-sm text-tenue">
          {idCorto
            ? `Tu boleta completa (${picks.length}) queda en /b/${idCorto}.`
            : `Tu boleta completa (${picks.length}) sigue en el link y aquí arriba.`}
        </p>
      )}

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

/** Opción elegible en forma de placa: hilo de oro, cursor de menú y un dato en letra de píxel. */
function Placa({
  activo,
  onClick,
  nombre,
  dato,
  chica = false,
}: {
  activo: boolean;
  onClick: () => void;
  nombre: string;
  dato: string;
  chica?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={`group chaflan p-px text-left [--corte:10px] focus-visible:outline-none ${activo ? "marco" : "bg-borde"}`}
    >
      <span
        className={`chaflan grid h-full grid-cols-[1rem_1fr] items-center gap-x-2 py-3 [--corte:9.6px] group-focus-visible:shadow-[inset_0_0_0_2px_var(--color-marfil)] ${
          chica ? "px-2" : "px-3"
        } ${activo ? "marco-dentro" : "bg-panel"}`}
      >
        <span className="row-span-2 flex justify-center text-base">
          {activo && <IconoPixel nombre="cursor" className="parpadeo" />}
        </span>
        <span
          className={`whitespace-nowrap font-display leading-tight ${chica ? "text-xl" : "text-2xl"} ${
            activo ? "" : "text-marfil/70"
          }`}
        >
          {nombre}
        </span>
        <span className={`font-pixel text-base ${activo ? "text-oro" : "text-tenue/70"}`}>{dato}</span>
      </span>
    </button>
  );
}
