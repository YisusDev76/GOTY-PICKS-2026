@AGENTS.md

## Dirección visual: "Etiqueta y píxel"

Gala gamer: la elegancia de una noche de premios fusionada con lo geek. No es una gala genérica
de cine ni de los Óscar, y tampoco algo rígido o formal. Evitar el look "dark mode de startup"
(manchas de degradado, tarjetas redondeadas idénticas, botones-pastilla, morado de acento).

- **Color**: los tokens de `src/app/globals.css` (terciopelo índigo, oro con brillo y sombra, marfil, rojo ❤️).
  `src/lib/imagen.tsx` (imágenes de next/og: boleta de Instagram y vista previa de la portada) repite los valores
  a mano porque Satori no lee CSS: cambiar ambos a la vez.
- **Temas de la boleta** (`src/lib/temas.ts`): el terciopelo de la boleta toma la paleta del Juego del Año marcado
  con ❤️ (o 💰): fondo, panel, borde, tenue, acento (filetes, categorías, perforado), luz y una trama de píxel
  propia. Nunca logos de los juegos. El membrete, el nombre en oro foil, el ❤️ y la 💰 no se tiñen. La app lo
  aplica con variables CSS en `VistaBoleta` (`--color-acento*`, `--fondo-tema`); la imagen lo lee directo. Si
  cambia el diseño de la imagen, subir `v` en `urlImagen` (la CDN la guarda como inmutable).
- **Tipografía**: `font-display` (Instrument Serif) para títulos, Inter para leer, `font-pixel`
  (Silkscreen) solo para la "voz de videojuego" (cursor, P1, el HUD, contadores, y el folio y el sello «Edición …»
  de la boleta, que son de colección), en múltiplos de 8 px.
  Sin mayúsculas con letter-spacing en etiquetas.
- **Lo memorable son los píxeles** (`src/lib/pixel.ts` + `IconoPixel`/`AnioPixel`): corazón, moneda, cursor,
  la estatuilla del logo, los dígitos del año y el sombreado a tramas. Gastar la audacia ahí y mantener el
  resto sobrio. Dibujar cada uno a un múltiplo exacto de su tamaño (estatuilla y año a 3 px por píxel) o se ve borroso.
- **Utilidades propias** antes que estilos nuevos: `boton-oro`, `chaflan` (`--corte`), `marco` +
  `marco-dentro`, `perforado`, `texto-oro`. El foco de `chaflan` va por dentro (clip-path recorta el outline).
- **Movimiento**: poco y en seco (`steps()`, sin fundidos). La portada ya tiene tres: el cursor que parpadea,
  el último segmento del HUD que late y el año que se arma cada 12 s. No sumar más sin preguntar. Toda
  animación nueva va en la lista de `prefers-reduced-motion` de `globals.css`.
- La lista priorizada de pantallas pendientes está en el README ("Pendientes de diseño").
