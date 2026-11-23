import { dibujoPixel, type NombrePixel } from "@/lib/pixel";

/**
 * Icono en pixel art. Mide 1em de alto, así que se ajusta al tamaño del texto que lo rodea.
 * Sin `titulo` es decorativo (aria-hidden).
 */
export function IconoPixel({
  nombre,
  titulo,
  className = "",
}: {
  nombre: NombrePixel;
  titulo?: string;
  className?: string;
}) {
  const { ancho, alto, tramos } = dibujoPixel(nombre);
  return (
    <svg
      viewBox={`0 0 ${ancho} ${alto}`}
      shapeRendering="crispEdges"
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      className={`inline-block shrink-0 ${className}`}
      style={{ height: "1em", width: `${ancho / alto}em` }}
    >
      {titulo && <title>{titulo}</title>}
      {tramos.map((t) => (
        <rect key={`${t.x}-${t.y}`} x={t.x} y={t.y} width={t.largo} height={1} fill={t.color} />
      ))}
    </svg>
  );
}
