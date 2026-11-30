@AGENTS.md

## Dirección visual: "Etiqueta y píxel"

Gala gamer: la elegancia de una noche de premios fusionada con lo geek de 8 bits. No es una gala genérica
de cine ni de los Óscar, y tampoco algo rígido o formal. Evitar el look "dark mode de startup"
(manchas de degradado, tarjetas redondeadas idénticas, botones-pastilla, morado de acento).

- **Color**: los tokens de `src/app/globals.css` (terciopelo índigo, oro con brillo y sombra, marfil, rojo ❤️).
  `src/lib/imagen.tsx` (imágenes de next/og: boleta de Instagram y vista previa de la portada) repite los valores
  a mano porque Satori no lee CSS: cambiar ambos a la vez.
- **Tipografía**: `font-display` (Instrument Serif) para títulos, Inter para leer, `font-pixel`
  (Silkscreen) solo para la "voz de videojuego" (cursor, P1, contadores, "2026"), en múltiplos de 8 px.
- **Lo memorable son los píxeles** (`src/lib/pixel.ts` + `IconoPixel`): iconos de corazón, moneda y cursor,
  y el sombreado a tramas. Gastar la audacia ahí y mantener el resto sobrio.
- **Utilidades propias** antes que estilos nuevos: `boton-oro`, `chaflan` (`--corte`), `marco` +
  `marco-dentro`, `perforado`, `texto-oro`. El foco de `chaflan` va por dentro (clip-path recorta el outline).
- **Movimiento**: un solo gesto (el cursor que parpadea); respetar `prefers-reduced-motion`.
- La lista priorizada de pantallas pendientes está en el README ("Pendientes de diseño").
