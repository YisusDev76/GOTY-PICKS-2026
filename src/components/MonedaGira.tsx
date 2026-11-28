import type { NombrePixel } from "@/lib/pixel";
import { IconoPixel } from "./IconoPixel";

// Una vuelta: de frente, se angosta hasta el canto y regresa con la cara espejeada.
const CUADROS: { nombre: NombrePixel; espejo?: boolean }[] = [
  { nombre: "moneda" },
  { nombre: "moneda2" },
  { nombre: "moneda3" },
  { nombre: "moneda4" },
  { nombre: "moneda3", espejo: true },
  { nombre: "moneda2", espejo: true },
];

/**
 * La 💰 de píxel girando como sprite de arcade: los cuadros van apilados y el CSS
 * (`.giro` en globals.css) enciende uno a la vez. Sin JS. Mide 1em: dale el tamaño
 * con font-size (múltiplos de 10 px para que cada píxel quede entero).
 */
export function MonedaGira({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`giro relative inline-block size-[1em] ${className}`}>
      {CUADROS.map(({ nombre, espejo }, i) => (
        <IconoPixel
          key={i}
          nombre={nombre}
          className={`absolute inset-0 ${espejo ? "-scale-x-100" : ""}`}
        />
      ))}
    </span>
  );
}
