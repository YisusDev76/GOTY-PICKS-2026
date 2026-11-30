"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIAS, categoriasPrincipales, type Nominado } from "@/data/nominados";
import { limpiarNombre, urlResultado, type Pick } from "@/lib/picks";
import { IconoPixel } from "./IconoPixel";
import { Portada } from "./Portada";

type Modo = "todas" | "top5" | "top10" | "manual";
type Paso = "elegir" | "boleta";
type Seleccion = Record<number, { fav: number | null; bet: number | null }>;

/** Se presentan como el menú de dificultad de un juego: `cuantas` va a la derecha en letra de píxel. */
const MODOS: { id: Modo; titulo: string; detalle: string; cuantas: string }[] = [
  { id: "top5", titulo: "Las 5 principales", detalle: "Juego del Año y las grandes", cuantas: "5" },
  { id: "top10", titulo: "Las 10 principales", detalle: "Un poco más a fondo", cuantas: "10" },
  { id: "todas", titulo: "Todas", detalle: "Modo experto", cuantas: String(CATEGORIAS.length) },
  { id: "manual", titulo: "Manual", detalle: "Tú eliges cuáles", cuantas: "?" },
];

const CLAVE_LOCAL = "goty-picks-2026";
/**
 * En `npm run dev` cada recarga empieza de cero para poder probar el flujo completo.
 * Para probar el guardado en dev, pon NEXT_PUBLIC_DEV_PERSISTIR=1 en .env.local.
 * Next reemplaza estas variables al compilar, así que en producción esto siempre es `true`.
 */
const PERSISTIR =
  process.env.NODE_ENV !== "development" || process.env.NEXT_PUBLIC_DEV_PERSISTIR === "1";
/** Pausa antes de pasar sola a la siguiente categoría, para que se vea lo que marcaste. */
const PAUSA_AVANCE = 1500;
const PAUSA_IGUAL = 250;

type Estado = {
  modo: Modo;
  manual: number[];
  picks: Seleccion;
  nombre: string;
  paso: Paso;
  /** Posición (dentro de las categorías elegidas) que se está viendo en el carrusel. */
  actual: number;
  /** Categorías marcadas como "Me da igual": no salen en la boleta. */
  igual: number[];
};

function indicesDeModo(modo: Modo, manual: number[]): number[] {
  if (modo === "todas") return CATEGORIAS.map((_, i) => i);
  if (modo === "manual") return [...manual].sort((a, b) => a - b);
  return categoriasPrincipales(modo === "top5" ? 5 : 10).map((c) => CATEGORIAS.indexOf(c));
}

export function ArmarBoleta({
  inicial,
  dias,
}: {
  inicial?: { picks: Pick[]; nombre: string };
  /** Días para la ceremonia; lo calcula el servidor para no desfasar la hidratación. */
  dias: number;
}) {
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>(() =>
    inicial && inicial.picks.length > 0
      ? {
          modo: "manual",
          manual: inicial.picks.map((p) => p.cat),
          picks: Object.fromEntries(inicial.picks.map((p) => [p.cat, { fav: p.fav, bet: p.bet }])),
          nombre: inicial.nombre,
          paso: "boleta",
          actual: 0,
          igual: [],
        }
      : { modo: "top5", manual: [], picks: {}, nombre: "", paso: "elegir", actual: 0, igual: [] },
  );
  const [cargado, setCargado] = useState(false);
  const [direccion, setDireccion] = useState<"izq" | "der">("der");
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toque = useRef<{ x: number; y: number } | null>(null);

  // Recupera lo que el usuario llevaba (solo en el navegador, después de montar
  // para no romper la "hidratación" de React). Si vienes de "Editar", manda la URL.
  useEffect(() => {
    if (!inicial?.picks.length) {
      try {
        if (!PERSISTIR) {
          localStorage.removeItem(CLAVE_LOCAL);
        } else {
          const guardado = localStorage.getItem(CLAVE_LOCAL);
          // eslint-disable-next-line react-hooks/set-state-in-effect -- leer localStorage solo es posible tras montar
          if (guardado) setEstado((e) => ({ ...e, ...JSON.parse(guardado) }));
        }
      } catch {
        /* modo incógnito o datos corruptos: empezamos de cero */
      }
    }
    setCargado(true);
  }, [inicial]);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem(CLAVE_LOCAL, JSON.stringify(estado));
    } catch {
      /* sin almacenamiento disponible: no pasa nada */
    }
  }, [estado, cargado]);

  // Si el componente se desmonta con un avance pendiente, lo cancelamos.
  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );

  const indices = useMemo(() => indicesDeModo(estado.modo, estado.manual), [estado.modo, estado.manual]);
  const igual = useMemo(() => new Set(estado.igual), [estado.igual]);
  const ultima = indices.length - 1;
  // La posición se acota aquí: si cambiaste de modo, puede haber quedado fuera de rango.
  const pos = Math.max(0, Math.min(estado.actual, ultima));

  /** Con al menos un pick. Basta con 💰 (o solo ❤️): quien no conoce los juegos puede apostar igual. */
  const tieneAlguno = (cat: number) => estado.picks[cat]?.fav != null || estado.picks[cat]?.bet != null;
  const tieneAmbos = (cat: number) => estado.picks[cat]?.fav != null && estado.picks[cat]?.bet != null;
  /** Respondida: con algún pick o con "Me da igual". Es lo que deja avanzar. */
  const estaCompleta = (cat: number) => igual.has(cat) || tieneAlguno(cat);
  const completas = indices.filter(estaCompleta).length;
  /** Las que salen en la boleta: con algún pick y sin "Me da igual". */
  const listas = indices.filter((i) => !igual.has(i) && tieneAlguno(i));

  const actualizar = (cambio: Partial<Estado>) => setEstado((e) => ({ ...e, ...cambio }));

  function cancelarAvance() {
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = null;
  }

  const irA = (nueva: number) => {
    cancelarAvance();
    if (nueva < 0 || nueva > ultima || nueva === pos) return;
    setDireccion(nueva > pos ? "der" : "izq");
    actualizar({ actual: nueva });
    window.scrollTo({ top: 0 });
  };

  const avanzarLuego = (pausa: number) => {
    cancelarAvance();
    if (pos >= ultima) return;
    temporizador.current = setTimeout(() => irA(pos + 1), pausa);
  };

  const marcar = (cat: number, tipo: "fav" | "bet", nominado: number) => {
    const previo = estado.picks[cat] ?? { fav: null, bet: null };
    const nuevo = { ...previo, [tipo]: previo[tipo] === nominado ? null : nominado };
    setEstado((e) => ({
      ...e,
      picks: { ...e.picks, [cat]: nuevo },
      igual: e.igual.filter((x) => x !== cat),
    }));
    // Solo avanza sola con los dos: con uno, avanzar es decisión tuya (y no se te olvida el otro).
    if (nuevo.fav != null && nuevo.bet != null) avanzarLuego(PAUSA_AVANCE);
    else cancelarAvance();
  };

  /** Tocar la portada: ❤️ y 💰 al mismo juego. Si ya lo estaban, otro toque los quita. */
  const marcarAmbos = (cat: number, nominado: number) => {
    const previo = estado.picks[cat];
    const yaAmbos = previo?.fav === nominado && previo?.bet === nominado;
    const nuevo = yaAmbos ? { fav: null, bet: null } : { fav: nominado, bet: nominado };
    setEstado((e) => ({
      ...e,
      picks: { ...e.picks, [cat]: nuevo },
      igual: e.igual.filter((x) => x !== cat),
    }));
    if (yaAmbos) cancelarAvance();
    else avanzarLuego(PAUSA_AVANCE);
  };

  const marcarIgual = (cat: number) => {
    if (igual.has(cat)) {
      cancelarAvance();
      setEstado((e) => ({ ...e, igual: e.igual.filter((x) => x !== cat) }));
      return;
    }
    // No borramos los picks: si lo tocó sin querer, al desmarcarlo vuelven.
    // Mientras esté en "Me da igual" no salen en la boleta (ver `listas`).
    setEstado((e) => ({ ...e, igual: [...e.igual, cat] }));
    avanzarLuego(PAUSA_IGUAL);
  };

  const verBoleta = () => {
    cancelarAvance();
    const picks: Pick[] = listas.map((cat) => ({
      cat,
      fav: estado.picks[cat]?.fav ?? null,
      bet: estado.picks[cat]?.bet ?? null,
    }));
    router.push(urlResultado({ nombre: estado.nombre, picks }));
  };

  // Deslizar a los lados cambia de categoría; el scroll vertical sigue siendo del navegador.
  const alTocar = (e: React.TouchEvent) => {
    const t = e.touches[0];
    toque.current = { x: t.clientX, y: t.clientY };
  };
  const alSoltar = (e: React.TouchEvent) => {
    if (!toque.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - toque.current.x;
    const dy = t.clientY - toque.current.y;
    toque.current = null;
    if (Math.abs(dx) <= 60 || Math.abs(dx) <= 1.5 * Math.abs(dy)) return;
    // Hacia atrás siempre; hacia adelante solo con la categoría terminada.
    if (dx > 0) irA(pos - 1);
    else if (estaCompleta(indices[pos])) irA(pos + 1);
  };

  if (estado.paso === "elegir") {
    return (
      <main className="mx-auto w-full max-w-xl px-4 pt-8 sm:pt-14">
        <Encabezado dias={dias} />

        <section className="mt-12" aria-labelledby="titulo-modo">
          <h2 id="titulo-modo" className="font-display text-3xl">
            ¿Cuántas categorías?
          </h2>
          {/* Menú de "dificultad": el cursor de píxel marca la opción elegida. */}
          <ul className="mt-4 border-t border-borde">
            {MODOS.map((m) => {
              const activo = estado.modo === m.id;
              return (
                <li key={m.id} className="border-b border-borde">
                  <button
                    type="button"
                    onClick={() => actualizar({ modo: m.id })}
                    aria-pressed={activo}
                    className={`grid min-h-16 w-full grid-cols-[1.25rem_1fr_auto] items-center gap-x-3 py-3 pr-1 text-left transition-colors focus-visible:bg-oro/10 focus-visible:outline-none ${
                      activo ? "bg-[linear-gradient(90deg,rgb(234_184_74/0.14),transparent_80%)]" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <span className="flex justify-center text-base">
                      {activo && <IconoPixel nombre="cursor" className="parpadeo" />}
                    </span>
                    <span>
                      <span className={`block font-display text-2xl leading-tight ${activo ? "" : "text-marfil/75"}`}>
                        {m.titulo}
                      </span>
                      <span className="block text-sm text-tenue">{m.detalle}</span>
                    </span>
                    <span className={`font-pixel text-2xl ${activo ? "text-oro" : "text-tenue/60"}`}>
                      {m.cuantas}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {estado.modo === "manual" && (
            <ul className="mt-4 divide-y divide-borde border-y border-borde">
              {CATEGORIAS.map((c, i) => {
                const marcada = estado.manual.includes(i);
                return (
                  <li key={c.id}>
                    <label className="flex min-h-12 cursor-pointer items-center gap-3 px-1 py-2">
                      <input
                        type="checkbox"
                        className="size-5 accent-[var(--color-oro)]"
                        checked={marcada}
                        onChange={() =>
                          actualizar({
                            manual: marcada ? estado.manual.filter((x) => x !== i) : [...estado.manual, i],
                          })
                        }
                      />
                      <span>{c.nombre}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="mt-12" aria-labelledby="titulo-nombre">
          <h2 id="titulo-nombre" className="font-display text-3xl">
            ¿Cómo te llamas?
          </h2>
          <p className="mt-1 text-sm text-tenue">Opcional. Sale en tu imagen como “Los picks de …”.</p>
          {/* Como capturar tu nombre en la tabla de récords: P1 y una línea. */}
          <label className="mt-4 flex items-baseline gap-3 border-b-2 border-borde pb-1 transition-colors focus-within:border-oro">
            <span className="font-pixel text-base text-oro">P1</span>
            <input
              type="text"
              value={estado.nombre}
              maxLength={30}
              onChange={(e) => actualizar({ nombre: e.target.value })}
              onBlur={() => actualizar({ nombre: limpiarNombre(estado.nombre) })}
              placeholder="Tu nombre"
              aria-label="Tu nombre (opcional)"
              className="min-w-0 flex-1 bg-transparent font-display text-3xl placeholder:text-tenue/50 focus:outline-none"
            />
          </label>
        </section>

        <BarraInferior>
          <button
            type="button"
            disabled={indices.length === 0}
            onClick={() => {
              // Retoma en la primera categoría sin terminar (o en la última si ya están todas).
              const pendiente = indices.findIndex((i) => !estaCompleta(i));
              setDireccion("der");
              actualizar({ paso: "boleta", actual: pendiente === -1 ? ultima : pendiente });
              window.scrollTo({ top: 0 });
            }}
            className="boton-oro chaflan w-full px-6 py-4 [--corte:10px]"
          >
            {indices.length === 0
              ? "Elige al menos una categoría"
              : `Armar mi boleta (${indices.length} ${indices.length === 1 ? "categoría" : "categorías"})`}
          </button>
        </BarraInferior>
      </main>
    );
  }

  const cat = indices[pos];
  const categoria = CATEGORIAS[cat];
  const sel = estado.picks[cat] ?? { fav: null, bet: null };
  const esIgual = igual.has(cat);
  const lista = estaCompleta(cat);
  const falta = "❤️, 💰 o ambos";

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            cancelarAvance();
            actualizar({ paso: "elegir" });
          }}
          className="rounded-full border border-borde px-4 py-2 text-sm text-tenue"
        >
          ← Categorías
        </button>
        <button
          type="button"
          disabled={listas.length === 0}
          onClick={verBoleta}
          className="rounded-full border border-oro/60 px-4 py-2 text-sm font-semibold text-oro disabled:opacity-30"
        >
          Ver boleta
        </button>
      </div>

      {/* Progreso: un segmento por categoría. */}
      <div className="mt-5 flex items-center justify-between text-xs text-tenue">
        <span>
          Categoría <span className="font-bold text-white">{pos + 1}</span>/{indices.length}
        </span>
        <span>
          <span className="font-bold text-white">{completas}</span>/{indices.length} completas
        </span>
      </div>
      <div className="mt-2 flex gap-0.5" aria-hidden>
        {indices.map((i, n) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${
              igual.has(i) ? "bg-igual" : tieneAmbos(i) ? "bg-oro" : tieneAlguno(i) ? "bg-oro/50" : "bg-borde"
            } ${n === pos ? "outline outline-1 outline-offset-1 outline-white/70" : ""}`}
          />
        ))}
      </div>

      <section
        key={categoria.id}
        aria-labelledby={`cat-${categoria.id}`}
        onTouchStart={alTocar}
        onTouchEnd={alSoltar}
        className={`mt-5 touch-pan-y ${direccion === "der" ? "entrar-der" : "entrar-izq"}`}
      >
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 id={`cat-${categoria.id}`} className="font-display text-2xl uppercase leading-tight">
              {categoria.nombre}
            </h2>
            <p className="text-xs text-tenue">{categoria.nombreOriginal}</p>
          </div>
          <span className="shrink-0 text-sm">
            <span className={sel.fav != null ? "" : "opacity-25"}>❤️</span>{" "}
            <span className={sel.bet != null ? "" : "opacity-25"}>💰</span>
          </span>
        </div>
        <p className="mt-2 text-sm text-tenue">
          Toca <span className="text-amor">❤️</span> si quieres que gane y <span className="text-oro">💰</span> si
          apostarías por él. Toca la portada para marcar los dos. ¿No los conoces? Con tu{" "}
          <span className="text-oro">💰</span> basta.
        </p>

        {esIgual && (
          <p className="mt-3 rounded-2xl border border-igual/40 bg-igual/10 px-4 py-2 text-sm text-igual">
            🤷 Me da igual: no sale en tu boleta. Toca un juego si cambias de idea.
          </p>
        )}

        <ul
          className={`mt-4 grid grid-cols-2 gap-x-3 gap-y-5 transition sm:grid-cols-3 ${esIgual ? "opacity-35" : ""}`}
        >
          {categoria.nominados.map((nom, i) => (
            <TarjetaNominado
              key={`${nom.titulo}-${i}`}
              nominado={nom}
              esFav={sel.fav === i}
              esBet={sel.bet === i}
              onFav={() => marcar(cat, "fav", i)}
              onBet={() => marcar(cat, "bet", i)}
              onAmbos={() => marcarAmbos(cat, i)}
            />
          ))}
        </ul>
      </section>

      <BarraInferior>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pos === 0}
            onClick={() => irA(pos - 1)}
            aria-label="Categoría anterior"
            className="shrink-0 rounded-full border border-borde px-4 py-4 font-bold leading-6 disabled:opacity-30"
          >
            ←
          </button>
          {/* Siempre a la vista junto a Siguiente: es la salida si no quieres elegir. */}
          <button
            type="button"
            onClick={() => marcarIgual(cat)}
            aria-pressed={esIgual}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-4 text-sm font-semibold leading-6 transition ${
              esIgual ? "border-igual bg-igual/15 text-igual" : "border-dashed border-borde text-tenue"
            }`}
          >
            🤷 Me da igual{esIgual ? " ✓" : ""}
          </button>
          {/* Sin ningún pick no se avanza (para saltarla está "Me da igual"); con uno basta. */}
          {pos < ultima ? (
            <button
              type="button"
              disabled={!lista}
              onClick={() => irA(pos + 1)}
              className="min-w-0 flex-1 whitespace-nowrap rounded-full bg-oro px-3 py-4 font-bold leading-6 text-black disabled:bg-panel disabled:text-sm disabled:text-tenue"
            >
              {lista ? "Siguiente →" : falta}
            </button>
          ) : (
            <button
              type="button"
              disabled={!lista || listas.length === 0}
              onClick={verBoleta}
              className="min-w-0 flex-1 whitespace-nowrap rounded-full bg-oro px-3 py-4 font-bold leading-6 text-black disabled:bg-panel disabled:text-sm disabled:text-tenue"
            >
              {!lista ? falta : listas.length === 0 ? "Elige al menos una" : "Ver mi boleta →"}
            </button>
          )}
        </div>
      </BarraInferior>
    </main>
  );
}

function TarjetaNominado({
  nominado,
  esFav,
  esBet,
  onFav,
  onBet,
  onAmbos,
}: {
  nominado: Nominado;
  esFav: boolean;
  esBet: boolean;
  onFav: () => void;
  onBet: () => void;
  onAmbos: () => void;
}) {
  const ambos = esFav && esBet;
  return (
    <li className="flex flex-col">
      <button
        type="button"
        onClick={onAmbos}
        aria-pressed={ambos}
        aria-label={`Quiero que gane y apostaría por ${nominado.titulo}`}
        className="relative block w-full rounded-xl transition active:scale-[0.98]"
      >
        {/* ❤️ y 💰 al mismo juego: borde con degradado cónico amor → oro → amor
            (rojo arriba-izquierda, dorado abajo-derecha, sin costura donde cierra el círculo).
            Dos capas detrás de la portada (borde de 4 px + hueco de 2 px), como el ring, sin mover nada. */}
        {ambos && (
          <>
            <span
              aria-hidden
              className="absolute -inset-1.5 rounded-[18px] bg-[conic-gradient(from_315deg,var(--color-amor),var(--color-oro),var(--color-amor))]"
            />
            <span aria-hidden className="absolute -inset-0.5 rounded-[14px] bg-fondo" />
          </>
        )}
        <Portada
          nominado={nominado}
          className={`relative ring-offset-2 ring-offset-fondo transition ${
            ambos ? "" : esFav ? "ring-4 ring-amor" : esBet ? "ring-4 ring-oro" : ""
          }`}
        />
      </button>
      {/* El nombre SIEMPRE va debajo de la portada, nunca encima. */}
      <p className="mt-2 text-sm font-semibold leading-snug">{nominado.titulo}</p>
      {nominado.detalle && <p className="text-xs text-tenue">{nominado.detalle}</p>}
      <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
        <button
          type="button"
          onClick={onFav}
          aria-pressed={esFav}
          aria-label={`Quiero que gane ${nominado.titulo}`}
          className={`h-11 rounded-full border text-lg transition ${
            esFav ? "border-amor bg-amor/20" : "border-borde bg-panel opacity-70"
          }`}
        >
          ❤️
        </button>
        <button
          type="button"
          onClick={onBet}
          aria-pressed={esBet}
          aria-label={`Apostaría por ${nominado.titulo}`}
          className={`h-11 rounded-full border text-lg transition ${
            esBet ? "border-oro bg-oro/20" : "border-borde bg-panel opacity-70"
          }`}
        >
          💰
        </button>
      </div>
    </li>
  );
}

function Encabezado({ dias }: { dias: number }) {
  return (
    <header>
      {/*
        Logo + título del mismo alto: la estatuilla (15 píxeles de alto, a 8 px por píxel en móvil
        y 10 px en escritorio) y al lado GOTY / Picks / 2026. Si cambia un tamaño, recalcular el otro:
        2 líneas × 0,85 × letra + 8 px + "2026" ≈ alto de la estatuilla.
      */}
      {/* Medido con las fuentes: logo + título + contador caben desde 320 px de ancho (gap de 12 px ahí). */}
      <div className="flex items-center gap-4 max-[359px]:gap-3 sm:gap-6">
        <IconoPixel nombre="estatuilla" className="shrink-0 text-[120px] sm:text-[150px]" />
        {/* La fusión en el propio título: serif de gala + año en píxel. */}
        <h1 className="font-display text-[3.25rem] leading-[0.85] tracking-tight sm:text-[4rem]">
          <span className="block">GOTY</span> <span className="block">Picks</span>{" "}
          <span className="texto-oro mt-2 block font-pixel text-2xl leading-none tracking-normal sm:text-[2rem]">
            2026
          </span>
        </h1>
        <CuentaRegresiva dias={dias} />
      </div>
      <p className="mt-6 max-w-[34ch] text-lg leading-relaxed text-marfil/85">
        En cada categoría marca <IconoPixel nombre="corazon" titulo="corazón" className="mx-0.5 align-[-0.1em]" /> al
        que quieres que gane y <IconoPixel nombre="moneda" titulo="moneda" className="mx-0.5 align-[-0.1em]" /> al que
        crees que va a ganar. Al final te llevas tu boleta como imagen para Instagram.
      </p>
    </header>
  );
}

/**
 * Contador de arcade a la derecha del logo: se lee de arriba abajo ("Gala en / 11 / días").
 * Después de la gala desaparece.
 */
function CuentaRegresiva({ dias }: { dias: number }) {
  if (dias < 0) return null;
  const [arriba, numero, abajo] = dias === 0 ? ["La gala", "Hoy", "10 dic"] : ["Gala en", String(dias), dias === 1 ? "día" : "días"];
  const frase =
    dias === 0 ? "La gala es hoy, 10 de diciembre." : `Faltan ${dias} ${abajo} para la gala del 10 de diciembre.`;
  return (
    <p className="ml-auto flex flex-col items-end text-right font-pixel leading-none">
      <span className="sr-only">{frase}</span>
      <span aria-hidden className="text-base text-tenue">{arriba}</span>
      {/* "HOY" es más ancho que dos cifras: va más chico para no desbordar en móvil. */}
      <span aria-hidden className={`texto-oro mt-2 ${dias === 0 ? "text-[2rem] sm:text-5xl" : "text-5xl sm:text-[4rem]"}`}>
        {numero}
      </span>
      <span aria-hidden className="mt-2 text-base text-oro">{abajo}</span>
    </p>
  );
}

/** Barra fija abajo: en móvil el botón principal queda siempre al alcance del pulgar. */
function BarraInferior({ children }: { children: React.ReactNode }) {
  return (
    <div data-barra-inferior className="fixed inset-x-0 bottom-0 z-20 border-t border-borde bg-fondo/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
      <div className="mx-auto max-w-3xl">{children}</div>
    </div>
  );
}
