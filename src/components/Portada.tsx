import type { Nominado } from "@/data/nominados";
import { iniciales, tono } from "@/lib/picks";

/*
 * Sombreado 8 bits: tramas de 2×2 píxeles cada vez más densas hacia abajo
 * (25 %, 50 %, 75 %), como el "dithering" de las consolas viejas.
 */
const trama = (pixeles: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='2' height='2' shape-rendering='crispEdges'>${pixeles}</svg>`,
  )}")`;
const p = (x: number, y: number) => `<rect x='${x}' y='${y}' width='1' height='1' fill='#07051a'/>`;
const TRAMAS = [trama(p(0, 0)), trama(p(0, 0) + p(1, 1)), trama(p(0, 0) + p(1, 1) + p(1, 0))];

/**
 * Portada grande del nominado: la carátula de /public/portadas (servida desde la propia app) sobre un monograma
 * de oro sobre terciopelo (cada juego conserva siempre su tono). El monograma va siempre debajo: mientras la
 * imagen llega se ve él, nunca un cuadro vacío; y si no hay carátula (personas, equipos, series), se queda.
 * Sin fundido al aparecer: el movimiento de la app es en seco.
 * El nombre del juego nunca va encima: lo pone quien usa este componente, debajo.
 */
export function Portada({ nominado, className = "" }: { nominado: Nominado; className?: string }) {
  // Solo tonos de la familia del terciopelo (índigo → violeta → magenta) para no romper la paleta.
  const h = 230 + (tono(nominado.titulo + (nominado.detalle ?? "")) % 110);
  return (
    <div
      className={`relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-xl ${className}`}
      style={{ background: `linear-gradient(170deg, hsl(${h} 42% 27%), hsl(${h} 48% 12%) 75%)` }}
    >
      {/* Reflector sobre el monograma */}
      <span
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_80%_45%_at_50%_0%,rgb(251_227_161/0.18),transparent_70%)]"
      />
      {/* Tres bandas de trama: el sombreado se hace "a píxeles" hacia el piso */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 flex h-1/2 flex-col [image-rendering:pixelated]">
        {TRAMAS.map((t) => (
          <span key={t} className="flex-1 opacity-45" style={{ backgroundImage: t, backgroundSize: "6px 6px" }} />
        ))}
      </span>
      <span
        aria-hidden
        className="texto-oro relative font-display text-5xl italic leading-none tracking-tight drop-shadow-[0_2px_6px_rgb(0_0_0/0.4)] sm:text-6xl"
      >
        {iniciales(nominado.titulo)}
      </span>
      {nominado.portada && (
        // <img> normal a propósito: las carátulas ya vienen al tamaño justo en WebP (scripts/portadas.mjs) y
        // next/image no aportaría más que otra vuelta por su optimizador. alt vacío: el nombre va debajo.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={nominado.portada}
          alt=""
          width={480}
          height={640}
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      )}
      {/* Hilo de oro interior: el mismo marco para la portada real y para el monograma. */}
      <span aria-hidden className="pointer-events-none absolute inset-1.5 rounded-lg border border-oro/25" />
    </div>
  );
}
