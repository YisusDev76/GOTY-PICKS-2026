"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIAS, categoriasPrincipales, EDICION, type Nominado } from "@/data/nominados";
import { CLAVE_COLORES, CLAVE_ULTIMA_BOLETA, esClasica, limpiarNombre, urlResultado, type Pick } from "@/lib/picks";
import { AnioPixel } from "./AnioPixel";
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

/**
 * El atrás del celular dentro del flujo: cada paso es una entrada del historial (misma URL) con `goty`:
 * dónde estás (`en`: la posición de la categoría o "elegir") y de dónde llegaste (`desde`, null si no se sabe).
 * Se copia el estado que ya tiene la entrada: Next guarda ahí lo suyo y, sin eso, recarga la página al volver.
 */
type Lugar = number | "elegir";
type EntradaPaso = { en: Lugar; desde: Lugar | null };

function anotarPaso(en: Lugar, desde: Lugar | null, modo: "push" | "replace") {
  const datos = { ...window.history.state, goty: { en, desde } satisfies EntradaPaso };
  if (modo === "push") window.history.pushState(datos, "");
  else window.history.replaceState(datos, "");
}

function entradaActual(): EntradaPaso | undefined {
  return (window.history.state as { goty?: EntradaPaso } | null)?.goty;
}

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
}: {
  inicial?: { picks: Pick[]; nombre: string };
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

  // El historial: al quedar cargado, si la entrada ya trae un paso (volviste de /resultado con el atrás, o
  // recargaste), se muestra ese; si no (primera visita o «Editar»), se anota el paso en el que estás.
  const pasoInicial = useRef(false);
  useEffect(() => {
    if (!cargado || pasoInicial.current) return;
    pasoInicial.current = true;
    const entrada = entradaActual();
    if (entrada) mostrarPaso(entrada.en);
    else anotarPaso(estado.paso === "elegir" ? "elegir" : pos, null, "replace");
  });

  // Cada atrás/adelante del navegador pinta el paso de su entrada. El manejador vive en una ref para usar
  // siempre la versión más reciente de mostrarPaso sin volver a registrar el listener.
  const alVolver = useRef<(llegada: EntradaPaso) => void>(() => {});
  useEffect(() => {
    alVolver.current = (llegada) => {
      cancelarAvance();
      mostrarPaso(llegada.en);
    };
  });
  useEffect(() => {
    const escuchar = (e: PopStateEvent) => {
      const llegada = (e.state as { goty?: EntradaPaso } | null)?.goty;
      if (llegada) alVolver.current(llegada);
    };
    window.addEventListener("popstate", escuchar);
    return () => window.removeEventListener("popstate", escuchar);
  }, []);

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
  const posActual = useRef(pos);
  useEffect(() => {
    posActual.current = pos;
  }, [pos]);

  /** Con al menos un pick. Basta con 💰 (o solo ❤️): quien no conoce los juegos puede apostar igual. */
  const tieneAlguno = (cat: number) => estado.picks[cat]?.fav != null || estado.picks[cat]?.bet != null;
  const tieneAmbos = (cat: number) => estado.picks[cat]?.fav != null && estado.picks[cat]?.bet != null;
  /** Respondida: con algún pick o con "Me da igual". Es lo que deja avanzar. */
  const estaCompleta = (cat: number) => igual.has(cat) || tieneAlguno(cat);
  const completas = indices.filter(estaCompleta).length;
  /** Las que salen en la boleta: con algún pick y sin "Me da igual". */
  const listas = indices.filter((i) => !igual.has(i) && tieneAlguno(i));

  // Precarga de portadas: mientras ves una categoría, el navegador ya baja las de la anterior y las dos
  // siguientes, así al avanzar ya están. Antes de empezar, las de la primera categoría.
  useEffect(() => {
    const vecinas = estado.paso === "elegir" ? [pos] : [pos - 1, pos + 1, pos + 2];
    for (const p of vecinas) {
      for (const nominado of CATEGORIAS[indices[p]]?.nominados ?? []) {
        if (nominado.portada) new Image().src = nominado.portada;
      }
    }
  }, [estado.paso, pos, indices]);

  const actualizar = (cambio: Partial<Estado>) => setEstado((e) => ({ ...e, ...cambio }));

  function cancelarAvance() {
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = null;
  }

  /** Hacia adelante: la categoría nueva deja su entrada en el historial (el atrás del celular regresa a esta). */
  const irA = (nueva: number) => {
    cancelarAvance();
    if (nueva < 0 || nueva > ultima || nueva === pos) return;
    setDireccion(nueva > pos ? "der" : "izq");
    actualizar({ actual: nueva });
    window.scrollTo({ top: 0 });
    if (nueva > pos) anotarPaso(nueva, pos, "push");
  };

  /**
   * Atrás (botones y deslizar a la derecha): la categoría anterior y, desde la primera, la pantalla de elegir.
   * Si la entrada actual del historial vino justo de ahí, se regresa con history.back() para que la pantalla y el
   * historial no se desfasen (el popstate pinta el paso). Si no (llegaste por «Editar» o recargaste), se
   * reemplaza la entrada.
   */
  const atras = () => {
    cancelarAvance();
    const destino: Lugar = pos === 0 ? "elegir" : pos - 1;
    const entrada = entradaActual();
    if (entrada?.en === pos && entrada.desde === destino) {
      window.history.back();
      return;
    }
    mostrarPaso(destino);
    anotarPaso(destino, null, "replace");
  };

  /** Pinta un paso que viene del historial o de «Atrás»: la animación entra desde la izquierda al regresar. */
  function mostrarPaso(lugar: Lugar) {
    if (lugar === "elegir") {
      actualizar({ paso: "elegir" });
    } else {
      setDireccion(lugar < posActual.current ? "izq" : "der");
      actualizar({ paso: "boleta", actual: lugar });
    }
    window.scrollTo({ top: 0 });
  }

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
    // Si la última vez eligió los colores «Clásica», la boleta vuelve con ellos.
    let clasica = false;
    try {
      clasica = esClasica(localStorage.getItem(CLAVE_COLORES));
    } catch {
      /* sin almacenamiento: los colores de su Juego del Año */
    }
    const url = urlResultado({ nombre: estado.nombre, picks }, clasica);
    try {
      localStorage.setItem(CLAVE_ULTIMA_BOLETA, url);
    } catch {
      /* sin almacenamiento: el menú no tendrá «Mi boleta» */
    }
    router.push(url);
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
    if (dx > 0) atras();
    else if (estaCompleta(indices[pos])) irA(pos + 1);
  };

  if (estado.paso === "elegir") {
    return (
      <>
        <main className="mx-auto w-full max-w-xl px-4 pt-8 sm:pt-14">
          <Encabezado />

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
                const destino = pendiente === -1 ? ultima : pendiente;
                setDireccion("der");
                actualizar({ paso: "boleta", actual: destino });
                window.scrollTo({ top: 0 });
                anotarPaso(destino, "elegir", "push");
              }}
              className="boton-oro chaflan w-full px-6 py-4 [--corte:10px]"
            >
              {indices.length === 0
                ? "Elige al menos una categoría"
                : `Armar mi boleta (${indices.length} ${indices.length === 1 ? "categoría" : "categorías"})`}
            </button>
          </BarraInferior>
        </main>
      </>
    );
  }

  const cat = indices[pos];
  const categoria = CATEGORIAS[cat];
  const sel = estado.picks[cat] ?? { fav: null, bet: null };
  const esIgual = igual.has(cat);
  const lista = estaCompleta(cat);
  // Los iconos de píxel van a un múltiplo exacto de su dibujo (src/lib/pixel.ts) o se ven borrosos:
  // corazón de 8 filas a 16/24 px, moneda de 10 filas a 20/30 px.
  const falta = (
    <span className="inline-flex items-center gap-1.5">
      <IconoPixel nombre="corazon" titulo="corazón" className="text-[16px]" />,
      <IconoPixel nombre="moneda" titulo="moneda" className="text-[20px]" /> o ambos
    </span>
  );

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={atras}
          className="rounded-full border border-marfil/40 px-4 py-2 text-sm font-semibold text-marfil"
        >
          ← Atrás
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
          <span className="flex shrink-0 items-center gap-2">
            <IconoPixel
              nombre="corazon"
              titulo={sel.fav != null ? "Ya elegiste tu corazón" : "Falta tu corazón"}
              className={`text-[16px] ${sel.fav != null ? "" : "opacity-25"}`}
            />
            <IconoPixel
              nombre="moneda"
              titulo={sel.bet != null ? "Ya elegiste tu moneda" : "Falta tu moneda"}
              className={`text-[20px] ${sel.bet != null ? "" : "opacity-25"}`}
            />
          </span>
        </div>
        <p className="mt-2 text-sm text-tenue">
          Toca <IconoPixel nombre="corazon" titulo="corazón" className="mx-0.5 align-[-0.15em] text-[16px]" /> si
          quieres que gane y <IconoPixel nombre="moneda" titulo="moneda" className="mx-0.5 align-[-0.25em] text-[20px]" /> si
          apostarías por él. Toca la portada para marcar los dos. ¿No los conoces? Con tu{" "}
          <IconoPixel nombre="moneda" titulo="moneda" className="mx-0.5 align-[-0.25em] text-[20px]" /> basta.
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
          {/* Nunca desactivado: en la primera categoría regresa a elegir categorías. */}
          <button
            type="button"
            onClick={atras}
            aria-label="Atrás"
            className="shrink-0 rounded-full border border-marfil/40 px-4 py-4 font-bold leading-6"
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
          className={`flex h-11 items-center justify-center rounded-full border transition ${
            esFav ? "border-amor bg-amor/20" : "border-borde bg-panel opacity-70"
          }`}
        >
          <IconoPixel nombre="corazon" className="text-[24px]" />
        </button>
        <button
          type="button"
          onClick={onBet}
          aria-pressed={esBet}
          aria-label={`Apostaría por ${nominado.titulo}`}
          className={`flex h-11 items-center justify-center rounded-full border transition ${
            esBet ? "border-oro bg-oro/20" : "border-borde bg-panel opacity-70"
          }`}
        >
          <IconoPixel nombre="moneda" className="text-[30px]" />
        </button>
      </div>
    </li>
  );
}

function Encabezado() {
  return (
    <header>
      {/*
        Una sola fila, como logotipo: la estatuilla a 3 px por píxel (10×15 → 30×45) mide lo mismo que
        las mayúsculas del título, y la base de "Picks" queda a ras del pedestal. El -mb compensa el
        hueco que la serif deja bajo la línea base para los descendentes. El año va a la derecha, sobre
        la misma base y con el mismo píxel de 3 px (2 px debajo de 375 de ancho, donde no cabe).
      */}
      <div className="flex items-end gap-3">
        <IconoPixel nombre="estatuilla" className="text-[45px]" />
        <h1 className="-mb-[9px] font-display text-[56px] leading-none tracking-tight text-marfil max-[359px]:text-[48px]">
          GOTY Picks<span className="sr-only"> {EDICION.anio}</span>
        </h1>
        <AnioPixel anio={EDICION.anio} className="ml-auto text-[33px] max-[374px]:text-[22px]" />
      </div>
      <p className="mt-6 text-lg leading-relaxed text-marfil/85">
        Marca <IconoPixel nombre="corazon" titulo="corazón" className="mx-0.5 align-[-0.1em]" /> el que quieres
        que gane y <IconoPixel nombre="moneda" titulo="moneda" className="mx-0.5 align-[-0.1em]" /> el que crees
        que va a ganar.
      </p>
      <Link
        href="/the-game-awards-2026"
        className="mt-3 inline-block text-sm text-tenue underline decoration-borde underline-offset-4 hover:text-marfil"
      >
        Todos los nominados y a qué hora es la gala
      </Link>
    </header>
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
