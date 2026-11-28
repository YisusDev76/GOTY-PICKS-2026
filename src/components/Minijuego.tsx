"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";

/*
 * Easter egg de la 404: un clicker de 10 niveles escondido en la moneda.
 * Cada nivel sortea cuántos toques pide; al pasarlo suena la moneda y sube el
 * "CREDIT". En el 10 se abre FinalGoty (trofeo y créditos).
 *
 * Next manda la 404 con todas las rutas, así que aquí va solo lo mínimo:
 * los sonidos (lib/sonido) se cargan al primer toque y el final al llegar al 9.
 */

// React.lazy y no next/dynamic: pesa menos y el final solo existe tras jugar (nunca en el servidor).
const cargarFinal = () => import("./FinalGoty");
const FinalGoty = lazy(() => cargarFinal().then((m) => ({ default: m.FinalGoty })));

const NIVELES = 10;
const MAXIMA = 6; // velocidad tope del giro (veces la normal)
const FRENADO_MS = 1500;

type Sonido = typeof import("@/lib/sonido");

/** Toques del nivel n (1–10): crece con el nivel. N1: 1–10, N5: 25–50, N10: 55–100. */
function sortear(n: number, corto: boolean) {
  if (corto) return 1 + Math.floor(Math.random() * 3);
  const min = 1 + 6 * (n - 1);
  const max = 10 * n;
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** nivel = créditos ganados; toques = en el nivel actual; meta 0 = aún sin sortear. */
const INICIO = { nivel: 0, toques: 0, meta: 0 };

let pistaDada = false;

/** `moneda` y `cursor` llegan dibujados desde el servidor: así pixel.ts no viaja en este chunk. */
export function Minijuego({ moneda, cursor, children }: { moneda: ReactNode; cursor: ReactNode; children: ReactNode }) {
  // La partida vive en una ref (los toques muy seguidos no se pisan) y `vista` es su copia para pintar.
  const juego = useRef({ ...INICIO });
  const [vista, setVista] = useState(INICIO);
  const [final, setFinal] = useState<{ ms: number; corto: boolean } | null>(null);

  const boton = useRef<HTMLButtonElement>(null);
  const velocidad = useRef(1);
  const base = useRef(1);
  const cuadro = useRef(0);
  const inicio = useRef(0);
  const corto = useRef(false);
  const audio = useRef<AudioContext | null>(null);
  const sonido = useRef<Promise<Sonido> | null>(null);

  useEffect(() => {
    // Para los curiosos que abren la consola (una vez, aunque React monte dos veces en desarrollo).
    if (!pistaDada) {
      pistaDada = true;
      console.log(
        "%c▶ INSERT COIN%c\npsst… toca la moneda.",
        "font: bold 16px monospace; color: #eab84a; background: #120e2a; padding: 4px 8px",
        "color: #a49dc7",
      );
    }
    return () => cancelAnimationFrame(cuadro.current);
  }, []);

  // --- Giro: cada toque acelera; sin toques frena hasta la velocidad base del nivel.
  const aplicar = (v: number) => {
    boton.current?.getAnimations({ subtree: true }).forEach((a) => (a.playbackRate = v));
  };
  function frenar(antes: number) {
    cuadro.current = requestAnimationFrame((ahora) => {
      const b = base.current;
      velocidad.current = b + (velocidad.current - b) * Math.exp(-(ahora - antes) / FRENADO_MS);
      if (velocidad.current - b < 0.02) {
        velocidad.current = b;
        cuadro.current = 0;
      } else {
        frenar(ahora);
      }
      aplicar(velocidad.current);
    });
  }
  function acelerar() {
    velocidad.current = Math.min(velocidad.current + 1, MAXIMA);
    aplicar(velocidad.current);
    if (!cuadro.current) frenar(performance.now());
  }

  // --- Sonido: iOS solo deja arrancar el audio dentro del toque, por eso se desbloquea aquí mismo.
  function desbloquearAudio() {
    if (!audio.current) {
      const Contexto =
        window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Contexto) return;
      audio.current = new Contexto();
    }
    const c = audio.current;
    if (c.state !== "running") {
      void c.resume();
      // iOS termina de desbloquear el audio solo si algo suena dentro del toque: un instante de silencio.
      const silencio = c.createBufferSource();
      silencio.buffer = c.createBuffer(1, 1, 22050);
      silencio.connect(c.destination);
      silencio.start(0);
    }
  }
  function sonar(tocar: (s: Sonido, c: AudioContext) => void) {
    const c = audio.current;
    if (!c) return;
    sonido.current ??= import("@/lib/sonido");
    void sonido.current.then((s) => tocar(s, c));
  }

  function tocar() {
    const j = juego.current;
    if (j.nivel >= NIVELES) return;
    desbloquearAudio();
    acelerar();

    if (!inicio.current) {
      inicio.current = performance.now();
      // Para probar: ?corto deja los niveles en 1–3 toques (y no cuenta para el récord).
      corto.current = new URLSearchParams(window.location.search).has("corto");
    }
    j.meta ||= sortear(j.nivel + 1, corto.current);
    j.toques++;

    if (j.toques < j.meta) {
      setVista({ ...j });
      sonar((s, c) => s.tic(c));
      return;
    }

    // Subió de nivel.
    const nuevo = ++j.nivel;
    j.toques = 0;
    base.current = 1 + nuevo * 0.15;
    if (nuevo < NIVELES) {
      j.meta = sortear(nuevo + 1, corto.current);
      setVista({ ...j });
      sonar((s, c) => s.moneda(c));
      navigator.vibrate?.(40);
      if (nuevo === NIVELES - 1) void cargarFinal(); // precarga el premio
    } else {
      j.meta = 0;
      setVista({ ...j });
      setFinal({ ms: performance.now() - inicio.current, corto: corto.current });
      sonar((s, c) => s.fanfarria(c));
      navigator.vibrate?.([60, 40, 120]);
    }
  }

  function reiniciar() {
    juego.current = { ...INICIO };
    setVista(INICIO);
    setFinal(null);
    inicio.current = 0;
    base.current = 1;
  }

  const { nivel, toques, meta } = vista;
  const empezado = nivel > 0 || toques > 0;
  const lleno = meta ? Math.floor((toques / meta) * 10) : 0;

  return (
    <>
      <button
        ref={boton}
        type="button"
        onClick={tocar}
        aria-label="Girar la moneda"
        className="cursor-pointer touch-manipulation select-none active:translate-y-px"
      >
        {moneda}
      </button>

      {/* Barra del nivel: reserva su lugar desde el inicio para que nada salte al aparecer. */}
      <div aria-hidden className={`mt-4 flex gap-1 ${empezado ? "" : "invisible"}`}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`size-2 ${i < lleno ? "bg-oro" : "bg-borde"}`} />
        ))}
      </div>

      {children}

      <p className="mt-6 flex h-6 items-center gap-3 font-pixel text-base text-oro">
        {nivel === 0 ? (
          <>
            {/* El cursor es de oro: sobre el botón no se vería, por eso señala desde aquí. */}
            {cursor}
            <span className="parpadeo">Insert coin</span>
          </>
        ) : (
          <span key={nivel} className="destello">
            Credit {String(nivel).padStart(2, "0")}
          </span>
        )}
      </p>
      <p className="sr-only" aria-live="polite">
        {nivel > 0 ? `Crédito ${nivel} de ${NIVELES}` : ""}
      </p>

      {final && (
        <Suspense>
          <FinalGoty ms={final.ms} corto={final.corto} alReiniciar={reiniciar} />
        </Suspense>
      )}
    </>
  );
}
