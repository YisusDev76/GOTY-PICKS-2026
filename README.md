# GOTY Picks 2026 🏆

**En línea: https://goty-picks-2026.vercel.app**

App web (mobile first) para armar tus predicciones de **The Game Awards 2026** (10 de diciembre de 2026).
En cada categoría eliges dos cosas:

- ❤️ **Quiero que gane**: tu favorito personal.
- 💰 **Apostaría por**: el que crees que de verdad se lleva el premio.

Al final ves tu boleta en la app y la exportas como imagen lista para Instagram (post 4:5 o historia 9:16).

> Proyecto de fans, sin relación oficial con The Game Awards.

## Cómo funciona

1. **Eliges cuántas categorías**: las 5 principales, las 10 principales, todas (30) o manual.
   Arriba, una barra de HUD cuenta los días que faltan para la gala como una barra de vida.
   - **Las 5**: Banda Sonora, Narrativa, Más Esperado, Acción/Aventura y Juego del Año.
   - **Las 10**: esas 5 más Actuación, Dirección de Arte, Indie, Acción y Dirección.
   Siempre salen en el orden de la gala, con Juego del Año al final. Cuáles entran lo decide `principal` en
   `src/data/ediciones/2026.ts` (1–5 = Las 5, 1–10 = Las 10). Cambiarlo no rompe links: el link guarda la
   posición de la categoría en la lista, no su `principal`.
2. **Armas la boleta**: portadas grandes con el nombre debajo y dos botones por nominado (❤️ y 💰).
   Si tu favorito y tu apuesta son el mismo, toca la portada y marca los dos de una vez (borde rojo y dorado).
   **Basta con uno de los dos**: si no conoces los juegos, puedes marcar solo 💰 (o solo ❤️) y avanzar con
   "Siguiente". No obligamos a marcar ❤️ para no recoger favoritos inventados. Para saltar la categoría
   completa está "Me da igual".
   Cuando marcas los dos, pasa sola a la siguiente en 1,5 s; si te equivocaste, alcanzas a corregir.
   Con uno solo no avanza sola, para que no se te pase el otro sin querer.
   Lo que llevas se guarda solo en tu navegador (`localStorage`), así que puedes cerrar y volver.
   En `npm run dev` cada recarga empieza de cero para probar el flujo; pon `NEXT_PUBLIC_DEV_PERSISTIR=1`
   en `.env.local` si quieres probar el guardado.
3. **Ves tu resultado** en `/resultado?p=...`. Ese link ya contiene tus picks, así que funciona
   aunque no haya base de datos.
4. **Exportas la imagen**: "Compartir imagen" abre el menú nativo del celular (Instagram, WhatsApp...)
   y "Descargar PNG" la baja. Si tu boleta tiene más de 12 categorías, puedes sacar la imagen solo con
   **las 5 o las 10 principales** (viene en 10, que se lee mejor en Instagram) o completa. Es solo un recorte
   de la imagen: la boleta, el link y "Editar mis picks" siguen con todas.
5. **Link corto (opcional, usa Supabase)**: guarda tu boleta y te da un link `/b/abc123xy`.
   Al pegarlo en WhatsApp o X sale la imagen como vista previa.
6. **La noche de la gala**: desde el inicio del pre-show, cada boleta (`/resultado` y `/b/<id>`) marca sus
   aciertos con palomita o tache y lleva un marcador (`SCORE 05/08`). En `/ranking` está la tabla de récords
   por liga. Ver [Puntaje y ranking](#puntaje-y-ranking).
7. **Página para buscadores** (`/the-game-awards-2026`): los 30 nominados en español y con su nombre en inglés,
   a qué hora es la gala en varios países y, desde el pre-show, el ganador de cada categoría con la estatuilla.
   Ver [Página de nominados y ganadores](#página-de-nominados-y-ganadores).

## Stack y por qué

| Pieza | Qué es | Por qué |
| --- | --- | --- |
| [Next.js 16](https://nextjs.org) (App Router) | Framework de React con frontend y backend en el mismo proyecto | Las páginas y la API viven juntas; Vercel lo despliega sin configuración |
| TypeScript | JavaScript con tipos | Atrapa errores antes de correr (parecido a tener un esquema en Spark) |
| Tailwind CSS | Clases de utilidad para estilos (`px-4`, `rounded-full`...) | Se escribe mobile first por defecto: lo base es celular y `sm:` agranda para pantallas más anchas |
| `next/og` | Genera PNG en el servidor a partir de JSX | La imagen sale igual en cualquier celular, sin depender del navegador |
| [Supabase](https://supabase.com) | Postgres administrado con API, y login (Auth) | Plan gratis; links cortos, ranking y el login con Google |
| [Vercel](https://vercel.com) | Hosting | Plan Hobby gratis, despliega cada push de GitHub |
| Vercel Web Analytics | Cuenta visitas por página (`components/Analitica.tsx`) | Incluido en Hobby; no usa cookies y no mide en `npm run dev`. Se le quita la query a cada URL para no mandar picks ni nombres |

### Costo: $0

- **Vercel Hobby**: gratis para proyectos personales. Cubre de sobra un proyecto de portafolio.
- **Vercel Web Analytics**: el plan Hobby trae una cuota mensual de eventos (visitas) y no tiene forma de
  pago, así que pasarse no genera factura: en el peor caso se deja de contar.
- **Google OAuth** (el login): gratis, sin tarjeta.
- **Supabase Free**: 500 MB de base de datos y hasta 50,000 usuarios activos al mes en Auth. Cada boleta pesa ~150 bytes, o sea, millones de boletas.
  Ojo: un proyecto gratis se **pausa tras 1 semana sin actividad**; se reactiva desde el panel (hasta 1 año después).
  Desde la v1.13.0 el sitio ya no la necesita: ver [Edición cerrada](#edición-cerrada).
- La app **funciona sin Supabase**: si no configuras las variables, simplemente no aparece el botón de link corto.

## Estructura

```
src/
  data/
    ediciones/2026.ts      ← Categorías y nominados de 2026, solo datos (edítalos aquí)
    ediciones/2026-cierre.ts ← Resultados finales de 2026: ganadores, ranking y links cortos
    juegos.ts              ← Catálogo de juegos y sus portadas, compartido entre años
    tipos.ts               ← Tipos: Juego, Nominado, Categoria, Edicion
    nominados.ts           ← La edición vigente: lo que importa el resto de la app
  lib/picks.ts             ← Tipos, codificación de la boleta en la URL y días para la gala
  lib/supabase.ts          ← Cliente de Supabase sin sesión (solo servidor)
  lib/cierre.ts            ← Si la edición terminó, sirve sus resultados finales sin Supabase
  lib/boletas.ts           ← Lee la boleta de un link corto (del cierre o de Supabase, solo servidor)
  lib/sesion.ts            ← Cliente con la sesión del login en cookies y `usuarioActual()` (solo servidor)
  proxy.ts                 ← Refresca la sesión antes de /ranking y /admin (el antiguo middleware)
  lib/puntaje.ts           ← Puntaje, ligas y orden del ranking (funciones puras)
  lib/ganadores.ts         ← Lee los ganadores y aplica el candado de hora (solo servidor)
  lib/sitio.ts             ← URL pública del sitio (metadatos, canonical, sitemap y robots)
  lib/ranking.ts           ← Lee las participaciones con su alias, más las de invitados (solo servidor)
  lib/invitados.ts         ← Boletas de invitados: del formulario o del link a picks (funciones puras)
  lib/participacion.ts     ← Tu participación, la boleta pendiente (cookie) y el cierre
  lib/pixel.ts             ← Pixel art a mano: corazón, moneda, cursor, la estatuilla y los dígitos 0–9
  lib/imagen.tsx           ← Piezas de next/og compartidas por la imagen de Instagram y la vista previa
  components/
    ArmarBoleta.tsx        ← Pasos 1 y 2: elegir categorías y marcar ❤️/💰 (Client Component)
    HudBar.tsx             ← Barra fija de arriba con la cuenta regresiva a la gala
    AnioPixel.tsx          ← El año de la edición en dígitos de píxel que se arman bloque a bloque
    IconoPixel.tsx         ← Dibuja un icono de lib/pixel.ts como SVG
    Portada.tsx            ← Portada del juego, o monograma de oro si no hay imagen
    VistaBoleta.tsx        ← La boleta en la app
    Exportar.tsx           ← Vista previa de la imagen + compartir / descargar / link corto
    Cuenta.tsx             ← Entrar con Google, alias, guardar tu participación y salir, en /ranking
    EntrarRanking.tsx      ← Botón "Entrar al ranking" en /resultado y /b/<id>
  app/
    page.tsx               ← "/"
    opengraph-image.tsx    ← Vista previa del sitio al compartir el link (WhatsApp, X...)
    icon.svg, apple-icon.png, favicon.ico ← La estatuilla sobre el terciopelo
    resultado/page.tsx     ← "/resultado?p=...&n=..."
    b/[id]/page.tsx        ← "/b/<id>" boleta guardada en Supabase
    ranking/page.tsx       ← "/ranking?liga=5|10|todas" la tabla de récords
    auth/acciones.ts       ← Server Actions: entrar con Google, salir y guardar la participación
    auth/callback/route.ts ← GET → Google regresa aquí y se guarda la sesión
    the-game-awards-2026/page.tsx ← Nominados → ganadores, para buscadores (estática, se regenera cada minuto)
    sitemap.ts, robots.ts  ← "/sitemap.xml" y "/robots.txt"
    api/imagen/route.tsx   ← GET  → PNG para Instagram
    api/boletas/route.ts   ← POST → guarda la boleta y devuelve el id corto
supabase/schema.sql        ← Tablas y permisos (Row Level Security)
supabase/chuleta-ganadores.sql ← Una línea por nominado para cargar ganadores desde el SQL Editor
```

**Cómo se guarda una boleta en la URL**: 3 caracteres por categoría → `[categoría][❤️][💰]` usando la
posición en `ediciones/2026.ts` (en base 36, `_` = sin elegir; se cuenta desde 0). Ejemplo: `p=t23` = Juego del
Año (posición 29 = `t`), ❤️ el nominado 2 y 💰 el nominado 3. Desde la **v1.0** el orden de categorías y nominados
de 2026 está **congelado**: no lo cambies, agrega siempre al final. (La v0.6 tenía otro orden de categorías;
sus links no se publicaron y no se leen igual.)

**Server vs Client Components** (repaso rápido): en Next.js los componentes corren en el servidor por
defecto. Solo los que llevan `"use client"` (como `ArmarBoleta` y `Exportar`) se mandan al navegador,
porque usan estado (`useState`) o APIs del navegador (`localStorage`, `navigator.share`).

## Correr en tu compu

Necesitas Node.js 20 o más.

```bash
npm install
npm run dev
# abre http://localhost:3000 (en el celular: http://<IP-de-tu-compu>:3000 en la misma red)
```

Otros comandos: `npm run build` (compila como en producción) y `npm run lint` (revisa el código).

## Configurar Supabase (opcional, para links cortos)

1. Crea una cuenta en [supabase.com](https://supabase.com) y un proyecto nuevo (plan Free).
   Elige la región más cercana a tus usuarios.
2. En el proyecto ve a **SQL Editor**, pega el contenido de [`supabase/schema.sql`](supabase/schema.sql) y dale **Run**.
3. Ve a **Project Settings → API** y copia:
   - **Project URL** → `SUPABASE_URL`
   - La llave **anon / public** → `SUPABASE_ANON_KEY`
4. Para desarrollo local, copia `.env.example` como `.env.local` y pega los valores.
   `.env.local` no se sube a git.

La llave *anon* es pública por diseño; lo que protege los datos son las políticas de
Row Level Security del `schema.sql`: cualquiera puede crear y leer boletas, nadie puede editarlas ni borrarlas.

## Configurar el login con Google

El login solo se pide en `/ranking` para competir (una participación por cuenta); armar y exportar la boleta
no lo necesita. No usa variables nuevas: el servidor reusa `SUPABASE_URL` y `SUPABASE_ANON_KEY`.

1. En [Google Cloud Console](https://console.cloud.google.com) crea un proyecto.
2. **Google Auth Platform → Branding**: nombre de la app, correo de soporte y, en *Authorized domains*,
   `<ref>.supabase.co` (el de tu Project URL). Sin logo: con logo Google pide verificar la app.
3. **Audience**: *External* y **Publish app** (*In production*). En *Testing* solo entran los correos que
   agregues a mano. Con los permisos básicos (correo y perfil) no hace falta verificación.
4. **Clients → Create client → Web application**:
   - *Authorized JavaScript origins*: la URL de producción y `http://localhost:3000`.
   - *Authorized redirect URIs*: `https://<ref>.supabase.co/auth/v1/callback`.
5. En Supabase, **Authentication → Sign In / Providers → Google**: actívalo y pega el Client ID y el
   Client Secret. El secret solo vive ahí: nunca en el repo ni en Vercel.
6. **Authentication → URL Configuration**: *Site URL* = la URL de producción. En *Redirect URLs*:
   `https://<producción>/auth/callback`, `http://localhost:3000/auth/callback` y
   `https://*-<tu-equipo>.vercel.app/auth/callback` (los Preview).

Cómo funciona: el botón es un `<form>` con una Server Action que pide a Supabase la URL de Google (flujo PKCE,
el verificador queda en una cookie). Google regresa a Supabase y Supabase a `/auth/callback`, que canjea el
código por la sesión y la guarda en cookies `httpOnly`. `src/proxy.ts` la refresca (el token dura una hora)
solo en `/ranking` y `/admin`, así que la portada y la página de nominados no cambian.

A tener en cuenta:
- **Instagram, Facebook y TikTok** abren los links en su propio navegador y ahí Google no deja entrar
  (`403 disallowed_useragent`). `/ranking` lo detecta por el User-Agent y, en vez del botón, pide abrir la
  página en Chrome o Safari con un botón para copiar el link.
- La pantalla de Google dice "continuar a `<ref>.supabase.co`" y no el nombre de la app. Quitarlo pide un
  dominio propio en Supabase (de pago). Es cosmético.
- Supabase guarda el correo y el nombre de Google en `auth.users`. En el ranking solo sale el alias de `perfiles`.

### "Entrar al ranking" (v1.6.0)

1. En la boleta (`/resultado` y `/b/<id>`), "Entrar al ranking" es un `<form>` con la Server Action
   `prepararParticipacion`: guarda la boleta en la cookie `httpOnly` `participacion_pendiente` (30 min) y manda a
   `/ranking`, pasando por Google si no hay sesión. La cookie es lo que sobrevive al viaje a Google, porque
   `redirectTo` no puede llevar query.
2. En `/ranking`, `guardarParticipacion` pide el alias (la primera vez) y guarda la boleta de la cookie como
   **la** participación de la cuenta: crea o reemplaza, nunca suma otra.
3. Las reglas las pone la base (sección "Escribir perfiles y participaciones" de `schema.sql`): cada quien
   escribe solo su fila y solo antes de `cierre_participaciones()`, que tiene que coincidir con `inicioPreshow`.
   `actualizada_en` (el desempate) la sella un trigger. Para comprobar el cierre: `supabase/prueba-cierre.sql`.

## Publicar en Vercel

1. Entra a [vercel.com](https://vercel.com) con tu cuenta de GitHub (plan Hobby).
2. **Add New → Project** → importa `GOTY-PICKS-2026`. Detecta Next.js solo; no cambies nada.
3. En **Environment Variables** agrega `SUPABASE_URL` y `SUPABASE_ANON_KEY` (si configuraste Supabase).
4. **Deploy**. Cada push a la rama principal publica una nueva versión, y cada PR tiene su propio link de vista previa.

## Seguridad

Cualquiera puede llamar a la API sin pasar por la app, así que la app no confía en el navegador. Hay tres
capas, pensadas para seguir funcionando aunque alguien lea este código:

1. **En el borde (Vercel Firewall)**: un límite de peticiones por IP sobre `/api/*`. Un script que intente
   saturar el guardado o la generación de imágenes recibe `429` antes de llegar a las funciones.
2. **En la ruta** ([`api/boletas/route.ts`](src/app/api/boletas/route.ts)): solo acepta peticiones de
   la propia página (`Origin` igual al host), en JSON y pequeñas. Además vuelve a validar y normalizar la
   boleta, y si la misma boleta ya existe devuelve su link en vez de crear otra fila.
3. **En la base** ([`schema.sql`](supabase/schema.sql)): Row Level Security (crear y leer, nunca editar
   ni borrar) y un **fusible**, un trigger que rechaza inserts cuando entran demasiadas boletas por minuto.
   Frena incluso a quien hable directo con Supabase. Si salta, solo se pausa un momento el guardado de links
   cortos: armar la boleta y exportar la imagen siguen funcionando.

Además:
- El navegador nunca habla con Supabase; solo el servidor tiene la llave, y la `service_role` no se usa.
  Tampoco para el login: la sesión va en cookies `httpOnly` que solo lee el servidor, verificada con
  `getClaims()` (revisa la firma del token, no se fía de la cookie). `/auth/callback` solo redirige a rutas
  del propio sitio, y Supabase solo regresa a las URLs de su lista.
- Vercel Hobby y Supabase Free no cobran por exceso: en el peor caso se frenan, no llega factura.
- El ranking no cuenta boletas sueltas sino **una participación por cuenta** (con login), así que crear
  muchas boletas no sirve para subir. Cada cuenta escribe solo su fila y nada después del cierre (RLS).

## Puntaje y ranking

- **1 punto por cada 💰 acertada.** ❤️ no suma ni resta, y una 💰 vacía vale 0.
- **Desempates**: más ❤️ acertados y después quien guardó su boleta final primero.
- **Ligas**: Las 5, Las 10 y Todas. Entras a Las 5 o a Las 10 si tu boleta tiene un pick (❤️ o 💰) en cada
  una de sus categorías; a Todas, con Las 10 completas (las categorías que dejaste vacías valen 0). En cada liga
  solo cuentan sus categorías. Así quien marcó Las 5 no compite contra quien marcó las 30, y quien marcó Las 10
  o más juega en las tres.
- **Candado de hora**: la app no muestra ningún ganador antes de `inicioPreshow` (en `ediciones/2026.ts`),
  aunque haya filas en la tabla. Por eso el ensayo con ganadores falsos no se ve en el sitio. Para ensayar,
  `PUNTAJE_DESDE=2026-12-08T00:00:00Z` adelanta esa hora (en `.env.local` o en el entorno *Preview* de
  Vercel, nunca en *Production*).
- **Se calcula en TypeScript**, no en una vista SQL: el `codigo` ya se lee con `decodificar()` y las ligas
  salen de `principal`. Copiar las dos cosas en SQL las desincronizaría. Con unos miles de participaciones,
  puntuarlas en cada visita a `/ranking` toma milisegundos.
- **Boletas armadas tarde**: un `/b/<id>` guardado después del inicio del pre-show lo dice debajo del
  marcador. `/resultado` se puede armar a mano, así que el puntaje ahí es solo para verse: el ranking cuenta
  únicamente participaciones.
- **Invitados**: boletas de gente que no entró con Google (te mandó captura o link). El admin las registra en
  `/admin/invitados` (alias, y ❤️/💰 de las 10 principales o el link) y se guardan en la tabla `invitados`, sin
  cuenta en `auth.users`. Compiten igual y en la tabla llevan la marca «invitado». Mismo cierre que todos; para
  corregir una, «Quitar» y registrarla otra vez.
- **Cargar ganadores**: en `supabase/chuleta-ganadores.sql` hay una línea comentada por nominado. Se
  descomenta la del ganador, se selecciona y se corre en el SQL Editor. Es un upsert: correr otra corrige.

## Edición cerrada

La gala ya pasó, así que los resultados de 2026 viven en el código (`src/data/ediciones/2026-cierre.ts`) y el
sitio sigue completo aunque Supabase pause el proyecto.

- **Sale del archivo**: los 30 ganadores, la tabla final de cada liga y los links cortos que ya existían.
- **Se apaga**: el login con Google, `/admin` y crear links cortos nuevos. Armar una boleta, `/resultado` y la
  imagen siguen igual, porque nunca necesitaron la base.
- **Datos personales**: del ranking solo se guardan el alias y los aciertos, que ya eran públicos. Los picks de
  cada participante se quedan en Supabase. Los links cortos que no son del autor van sin nombre.
- **Volver a la base** (o abrir otra edición): `CIERRE = null` en `src/lib/cierre.ts`.

## Página de nominados y ganadores

`/the-game-awards-2026` es la página que tiene que encontrar quien busque los nominados, la hora o los
ganadores, y la que se comparte la noche de la gala.

- **HTML desde el servidor**: es un Server Component sin `"use client"`, así que los buscadores leen los
  nominados sin ejecutar JavaScript (`curl` los muestra). Los datos salen de `src/data/nominados.ts`, la misma
  fuente que el resto de la app.
- **Estática y al día (ISR)**: `export const revalidate = 60`. El CDN de Vercel la sirve aunque lleguen muchas
  visitas de golpe, sin consultar Supabase en cada una, y se regenera como mucho cada minuto. Por eso lee los
  ganadores con `consultarGanadores()` y no con `leerGanadores()`, que llama a `connection()` y la volvería
  dinámica. En `npm run build` tiene que salir como `○` con `1m` de revalidación.
- **Tres momentos**: antes del pre-show, "Nominados" con la sección "¿A qué hora es?" (la hora por país se
  calcula con `Intl` desde `inicioTransmision`); desde el pre-show, "Ganadores… en vivo" con el contador
  `04/30`; con las 30 categorías, "lista completa". El título, la descripción y el JSON-LD (`WebPage` sobre
  un `Event`, sin `organizer`) cambian con el momento.
- **Buscadores**: `sitemap.xml` (la página, la portada y `/ranking`) y `robots.txt` sin bloqueos (X respeta
  robots.txt y necesita `/api/imagen` para la vista previa). Las boletas (`/resultado` y `/b/<id>`) llevan
  `noindex`. Links a la página desde la portada y el footer.

## Agregar portadas

Las carátulas de los juegos salen de [IGDB](https://www.igdb.com) (la base de datos de juegos de Twitch, gratis para
uso no comercial) y se guardan en `public/portadas/<slug>.webp`. La app las sirve ella misma: mismo dominio, CDN de
Vercel y caché de un día (`next.config.ts`). Nunca habla con IGDB, así que no depende de nadie la noche de la gala.

1. Crea una app en https://dev.twitch.tv/console (OAuth Redirect `http://localhost`, tipo *Confidential*) y pon
   `TWITCH_CLIENT_ID` y `TWITCH_CLIENT_SECRET` en `.env.local`. Solo los usa el script, nunca la app ni Vercel.
2. `node scripts/portadas.mjs` baja las que falten (480×640, WebP, ~40 KB, más una copia JPG en
   `src/assets/portadas/` para la imagen de Instagram, porque Satori no entiende WebP) e imprime un reporte. Revisa las que
   digan `REVISAR` y, a ojo, que no haya traído un juego viejo con el mismo nombre (pasó con Marathon, Screamer y
   Mixtape). Para corregir una: `node scripts/portadas.mjs marathon=250630` (el id de IGDB correcto).
3. En `src/data/juegos.ts`, la ruta va una sola vez por juego: `portada: "/portadas/<slug>.webp"`.

**Juego del Año, primero y en cartel**: en la boleta de la app (`VistaBoleta`) y en la imagen (`api/imagen`) la
categoría principal 1 va antes que las demás, en un panel con filete de oro, la estatuilla y las carátulas de tu
corazón y tu apuesta (una sola, más grande, si coinciden). En la imagen el cartel se adapta: carátulas grandes
con Las 5, medianas con Las 10 y una franja sin carátulas con todas. En la historia (9:16) el texto deja libres
arriba y abajo las zonas que tapan WhatsApp e Instagram.

Los nominados que no son juegos (personas, equipos, series) se quedan con el monograma de oro, que además va
siempre debajo de la carátula: si una imagen tarda, se ve el monograma y nunca un cuadro vacío. Mientras ves una
categoría, el navegador precarga las portadas de la anterior y de las dos siguientes.

## Por qué los datos están en TypeScript (y no en JSON, CSV o YAML)

Los archivos de `src/data/` son casi solo datos, pero en `.ts`:

- Si escribes mal un campo o un slug (`j("gta-6")`), `npm run build` falla antes de publicar.
- Admite comentarios, como el aviso de Forefront.
- No hay que leer ni parsear nada al cargar la página.

JSON no admite comentarios, YAML necesita una librería y CSV queda incómodo con listas dentro de categorías.
Los juegos están en un **catálogo** (`juegos.ts`) y cada edición los nombra por slug con `j("slug")`.
Así un juego se define una vez aunque esté en 7 categorías o vuelva otro año. Lo que no es juego (actores,
creadores, equipos, películas, mods) se escribe directo con `n("texto", "detalle")`.

Las portadas son material con derechos de sus editoras; para un proyecto de fans usa imágenes de prensa oficiales.

## Fuente de los nominados

Lista anunciada el 17 de noviembre de 2026, cruzada entre
[Game Informer](https://gameinformer.com/2026/11/17/here-are-the-nominees-for-the-game-awards-2026) y
[The Outer Haven](https://www.theouterhaven.net/the-game-awards-2026-nominees-full-list/).
*Forefront* (VR/AR) aparece en una fuente y en la otra no: conviene confirmarlo en thegameawards.com.

## Dirección visual: "Etiqueta y píxel"

Una gala gamer: la elegancia de una noche de premios con alma de 8 bits, sin ponerse solemne.

- **Color** (tokens en `src/app/globals.css`): terciopelo índigo `#120e2a`, oro `#eab84a` (con brillo
  `#fbe3a1` y sombra `#a8741f`), marfil `#f4ead6` para el texto y rojo `#e8173f` para ❤️.
  Las imágenes de next/og (`src/lib/imagen.tsx`: la de Instagram y la vista previa del sitio) repiten estos
  valores a mano porque Satori no lee CSS: si cambias uno, cambia ambos.
- **Tipografía**: Instrument Serif para títulos, Inter para leer y Silkscreen **solo** para la "voz de
  videojuego" (cursor, P1, el HUD, contadores). Silkscreen se ve nítida en múltiplos de 8 px.
- **Lo memorable son los píxeles**: iconos de corazón y moneda dibujados a mano (`lib/pixel.ts`), la
  estatuilla del logo, los dígitos del año, el cursor del menú y el sombreado a tramas de las portadas.
  Todo lo demás se queda sobrio. Cada dibujo se usa a un múltiplo exacto de su tamaño para que no se vea
  borroso: la estatuilla y el año van a 3 px por píxel.
- **Movimiento**: poco y en seco (`steps()`, nada de fundidos), y todo se apaga con `prefers-reduced-motion`.
  En la portada hay tres cosas animadas: el cursor que parpadea, el último segmento del HUD que late y el
  año que se arma cada 12 s.
- **Utilidades propias**: `boton-oro`, `chaflan` (esquinas en diagonal, tamaño con `--corte`),
  `marco` + `marco-dentro` (filete de oro), `perforado` (línea de corte) y `texto-oro`.

Ya tienen este estilo: la portada de respaldo, la pantalla de inicio (HUD + encabezado en una fila), la boleta en `/resultado` y `/b/<id>`,
el bloque de exportar (vista previa en marco de oro, placas de formato con cursor), la imagen para Instagram,
la vista previa del sitio y el favicon.

### Pendientes de diseño (en orden de prioridad)

1. **Botones ❤️/💰 de cada nominado** (`ArmarBoleta.tsx`, `TarjetaNominado`): ✅ los emoji ya son `IconoPixel`
   (botones, pista de arriba, indicador junto al título y "te falta…"), a tamaños exactos de su dibujo. Falta
   darles estados con más carácter. Conservar el borde cónico rojo→oro de "los dos al mismo juego".
2. **Encabezado del carrusel y barra de progreso**: las pastillas "← Categorías" / "Ver boleta", los
   segmentos de progreso y el botón "Siguiente" (pasar a `boton-oro chaflan`). El título de la categoría
   hereda la serif en mayúsculas: decidir si se queda así o pasa a minúsculas.
3. ✅ **Estados de error**: `src/app/not-found.tsx` atiende los `/b/<id>` que no existen y cualquier URL
   desconocida: pantalla de arcade "INSERT COIN" con la moneda de píxel girando (`MonedaGira`, solo CSS).
4. **Modo manual**: la lista de categorías usa checkboxes nativos.
5. **Contenedor de `BarraInferior` y footer** (lo de adentro de la barra es el punto 2):
   - La barra usa `bg-fondo/95 backdrop-blur`, el efecto vidrio que queremos evitar. Pasarla a terciopelo
     sólido con `perforado` arriba en vez del `border-t`, para que se lea como el talón de la boleta.
   - Footer: agregar un link discreto a GitHub en la misma línea del aviso ("hecho por YisusDev76 · código").
   - ✅ Imagen exportada (`api/imagen/route.tsx`): el logo y el dominio del sitio van junto a "GOTY Picks 2026".

## Versiones

Cada versión tiene su etiqueta en git (`git show v1.3.0`).

- **v1.13.0** (29 dic 2026): edición cerrada. Ganadores, ranking y links cortos quedan fijos en el código y el sitio
  deja de depender de Supabase. Ver [Edición cerrada](#edición-cerrada).
- **v1.12.0** (10 dic 2026): la imagen marca los aciertos. Con folio (`b`) de una boleta guardada antes del
  pre-show y `r` (cuántos ganadores había al armar la URL), cada voto lleva palomita o tache de píxel, el juego
  que no ganó se apaga y el pie trae el marcador `SCORE` con los ❤️ acertados, como la boleta de la app. La vista
  previa de `/b/<id>` dice «17/30 aciertos». Sin folio (un `/resultado` armado a mano) o con una boleta armada
  tarde, la imagen no presume nada. `urlImagen` sube a `v=5`.
- **v1.11.1** (10 dic 2026): a la liga Todas se entra con Las 10 completas; las demás categorías vacías valen 0
  (antes pedía las 30). `Liga` separa `cats` (lo que puntúa) de `requisito` (lo que hay que tener para entrar).
  Corrección de datos: la boleta de Baity, armada a las 3:27 p.m. pero nunca registrada, entró a `invitados`
  con la hora de su link `/b/m02rzf0r`.
- **v1.11.0** (10 dic 2026): boletas de invitados. `/admin/invitados` registra la boleta de alguien que no entró
  con Google: alias más ❤️/💰 de las 10 principales (la 💰 va igual que el ❤️ salvo que elijas otra) o su link.
  Tabla nueva `invitados` en `schema.sql` (solo admin escribe, solo antes del cierre). El ranking la suma a las
  participaciones y marca esas filas con «invitado».
- **v1.10.2** (9 dic 2026): pósters en Mejor Adaptación. Los cinco nominados ya no salen con monograma: llevan su
  póster oficial recortado a 480×640 en `public/portadas/adaptaciones/`. No cambia el orden ni los links.
- **v1.10.1** (9 dic 2026): pulido de la boleta. En `/ranking`, «Ver mi boleta» abre la boleta con la que compites
  (también después del cierre, para ver tus aciertos). La imagen ya lleva la línea del veredicto debajo del título
  («Perfectamente equilibrado / …como todo debe ser.»), y la de «Cabeza fría» se acortó a un renglón. Fuera
  «Sellada»: la imagen pone siempre «10 dic 2026» y `/b/<id>` dice «Link creado el …», porque esa fecha es la del
  link corto y no toca la participación del ranking. La imagen sube a `v=4`.
- **v1.10.0** (9 dic 2026): `/admin` para cargar ganadores desde el celular. Solo la ve quien esté en
  `admins` (a los demás les da 404): se entra con Google en `/ranking` y luego se abre `/admin`. Cada toque es un
  upsert en `ganadores` (corregir = tocar a otro; «Quitar ganador» lo borra) y regenera `/the-game-awards-2026` y
  `/ranking`. El sitio sigue sin enseñar ganadores antes del pre-show. La chuleta SQL queda de respaldo. El
  fusible de `boletas` sube de 30 a 120 por minuto.
- **v1.9.0** (8 dic 2026): menú y «Atrás». La barra HUD sale en todas las pantallas con un «MENÚ» que abre
  un menú de pausa (Inicio, Mi boleta, Ranking, Nominados y hora, Minijuego); «Mi boleta» es la última que
  armaste en ese navegador (`goty-ultima-boleta`). Al armar, «← Categorías» pasa a «← Atrás» y la flecha de
  abajo ya no se desactiva en la primera categoría. Cada categoría deja su entrada en el historial, así que el
  atrás del celular regresa paso a paso en vez de salir de la app. El minijuego de la 404 tiene su página,
  `/minijuego`.
- **v1.8.0** (8 dic 2026): colores «Clásica». En «Llévatela a Instagram», si la boleta tiene tema, se elige
  entre los colores de tu Juego del Año (por defecto) y el terciopelo de siempre. Viaja en la URL como
  `t=clasica` (`/resultado`, `/b/<id>`, `/api/imagen`) y el navegador lo recuerda (`goty-colores`) para volver
  con él al editar. Sin el parámetro todo se ve como antes.
- **v1.7.3** (8 dic 2026): la foto de Angela Sant'Albano ahora es de su Instagram (la de Commons era un cuadro
  de video, borroso). Si piden quitar la suya o la de Manni L. Perez, el plan B (la carátula del juego) está
  anotado en la categoría `actuacion` de `src/data/ediciones/2026.ts`.
- **v1.7.2** (8 dic 2026): fotos de los 5 nominados a Mejor Actuación (la única categoría de Las 10 sin
  juegos), en `public/portadas/actores` a 480×640, con `n(titulo, detalle, portada)`. Cuatro son de Wikimedia
  Commons con licencia CC y la de Manni L. Perez es de su Instagram. Los créditos van en
  `/the-game-awards-2026#creditos` (enlazados desde el pie) y salen de `creditosFotos` de la edición.
- **v1.7.1** (8 dic 2026): boleta sellada. `/b/<id>` muestra cuándo se guardó ("Sellada 07 dic · 22:51", hora
  de CDMX) y avisa que ya no se puede editar: la base no deja cambiarla y un cambio sale con otro folio. La
  imagen hecha desde un link corto lleva en el pie el link de la boleta completa y la fecha del sello, aunque sea
  el recorte de Las 5. La API solo los imprime si el folio existe y contiene esos picks.
- **v1.7.0** (8 dic 2026): la boleta toma los colores del Juego del Año que marcaste (6 temas con su trama
  de píxel, "Edición Bosque", etc.) y da un veredicto según cuánto coinciden tu ❤️ y tu 💰, en la app, la
  imagen y la vista previa del link. El Juego del Año va primero y en cartel con sus carátulas: las de los 81
  juegos son reales (IGDB). Íconos de píxel en el armado, y en el ranking se cambia de liga al instante.
- **v1.6.0** (7 dic 2026): login con Google y "Entrar al ranking": desde la boleta, Google → alias → una
  participación por cuenta, que se puede cambiar hasta el inicio del pre-show. La base rechaza escrituras
  ajenas o después del cierre.
- **v1.5.0** (3 dic 2026): página `/the-game-awards-2026` para buscadores (nominados → ganadores, estática y
  regenerada cada minuto, hora por país y JSON-LD), `sitemap.xml`, `robots.txt`, `noindex` en las boletas y
  links desde la portada y el footer. Campo `inicioTransmision` en la edición (16:30 PT).
- **v1.4.0** (30 nov 2026): puntaje de la gala. Cada boleta marca sus aciertos desde el pre-show
  (palomita y tache de píxel, marcador `SCORE`), página `/ranking` con ligas Las 5 / Las 10 / Todas,
  tablas `perfiles` y `participaciones` en `schema.sql` y chuleta SQL para cargar ganadores. Compatible
  con todos los links anteriores: el formato del código no cambia.
- **v1.3.0** (30 nov 2026): barra de HUD con la cuenta regresiva ("Faltan N días" y 14 segmentos de
  barra de vida); encabezado en una fila con la estatuilla, "GOTY Picks" y el año en pixel art que se arma
  bloque a bloque cada 12 s (sale de la edición vigente: en 2027 dirá 2027 solo). Favicon, apple-icon y
  vista previa del sitio con la estatuilla. Esquema de `ganadores` y `admins` en `schema.sql` (aún sin usar).
- **v1.2.0** (28 nov 2026): página 404 con el minijuego "INSERT COIN".
- **v1.1.0** (27 nov 2026): protecciones contra spam y Web Analytics.
- **v1.0.0** (26 nov 2026): primera versión pública, con el orden de categorías de 2026 congelado.

## Créditos

- Fuentes: Instrument Serif, Silkscreen e Inter (SIL Open Font License), incluidas en `src/assets/fonts`
  para la imagen; la app las carga con `next/font`.
- Iconos de píxel: dibujados para este proyecto (`src/lib/pixel.ts`).
- Carátulas: [IGDB](https://www.igdb.com). Son de sus editoras; se usan solo para identificar a cada nominado.
- Sonidos: sintetizados nota por nota con Web Audio (`src/lib/sonido.ts`), sin archivos de audio.
- La página 404 esconde algo. Si llegas a verla, no te vayas tan rápido.

## Backend: hoja de ruta (ranking)

El backend vive en este mismo proyecto: las rutas de `src/app/api/` y los Server Components corren en el
servidor (en Vercel, como funciones). Next.js no guarda datos: para eso está Supabase (Postgres + login).

Meta: que cada quien guarde su boleta **antes de la gala** y, cuando salgan los ganadores, ver un ranking
de quién atinó más. Hay **fecha límite real**: el registro tiene que estar publicado bastante antes del
10 de diciembre, porque una boleta que no se guardó en la base no puede entrar al ranking.

1. ✅ **Supabase y Vercel funcionando** (26 nov 2026): publicada en https://goty-picks-2026.vercel.app con
   `SUPABASE_URL` y `SUPABASE_ANON_KEY` en Vercel; los links cortos y la imagen funcionan en producción.
   La integración de Supabase del Marketplace de Vercel **no** se conectó a propósito: crearía otro proyecto
   y metería la llave `service_role`.
2. **Login con Supabase Auth** (Google y/o link mágico por correo; nada de contraseñas propias).
   Armar la boleta sigue sin cuenta; el login se pide solo al tocar "Entrar al ranking".
   Usar `@supabase/ssr` (sesión en cookies) y `src/proxy.ts` para refrescarla: en Next 16 el
   `middleware` se llama `proxy` (ver `node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md`).
3. **Tablas nuevas** (con Row Level Security, igual que `boletas`):
   - `perfiles`: `id` = usuario de Auth, `alias` único (el nombre que sale en el ranking).
   - `participaciones`: una por usuario (`usuario_id`, `codigo`, `actualizada_en`). Se puede editar
     **solo hasta la hora de cierre**, y eso lo hace cumplir una política de RLS con `now() < cierre`,
     no la app. Hay que confirmar la hora de inicio de la gala.
   - ✅ `ganadores` y `admins` (esquema en `schema.sql`): una fila por categoría (`categoria` = la posición
     en `CATEGORIAS`, el mismo índice del `codigo`) con su `nominado`. Cualquiera la lee, y solo escribe
     quien esté en `admins` (`es_admin()` en la RLS). `boletas` no cambia: es solo para links cortos y el
     ranking lee `participaciones`.
   - ✅ **Cómo se cargan** (v1.10.0): en `/admin`, una página que solo ve el admin (a los demás les da 404). La noche de
     la gala tocas el ganador de cada categoría desde el celular y el ranking se actualiza solo. Si falla,
     de respaldo queda una chuleta SQL (una línea por nominado) para el SQL Editor. Nada de scraping: las
     páginas cambian justo esa noche. Tampoco en código: serían ~30 deploys y los ganadores quedarían en el
     repo antes de revisarlos. Al terminar la gala sí se pueden congelar en `ediciones/2026.ts` como historial.
   - **Cierre**: al inicio del **pre-show**, porque ahí ya se entregan premios (falta confirmar la hora).
   - **Ensayo** el 8–9 dic en producción con ganadores falsos; después, `delete from public.ganadores`.
4. ✅ **Puntaje y ranking** (v1.4.0, 30 nov 2026): aciertos marcados en cada boleta y `/ranking` por
   ligas. Al final se calcula en TypeScript y no en una vista SQL (ver [Puntaje y ranking](#puntaje-y-ranking)).
   `perfiles` y `participaciones` ya existen con lectura pública.
   ✅ Login y "Entrar al ranking" (puntos 2 y 3, v1.6.0, 7 dic 2026): crear y editar hasta el cierre.
5. **Protecciones contra spam y bots**: ✅ las tres capas de [Seguridad](#seguridad) (27 nov 2026).
   Falta el **detector de bots** invisible (Vercel BotID o Cloudflare Turnstile) en "Entrar al ranking",
   junto con el login.

## Varios años (para 2027)

No se hace ahora; todo esto se puede agregar después sin romper los links de 2026.

- **Cada edición es un archivo** en `src/data/ediciones/` y se **congela** al publicarse. Un año nuevo es
  un archivo nuevo, nunca una edición del anterior (como una partición que solo se agrega).
- **El link lleva el año**: por ejemplo `p=27.005104...`. Un código sin año se lee como 2026, así los
  links que ya existen siguen funcionando. `decodificar` en `lib/picks.ts` elige la edición según el año.
- **Base de datos**: `boletas` y `participaciones` reciben una columna `edicion int not null default 2026`.
  El ranking y los ganadores van por edición.
- **Rutas por año** (`/2027`, `/2027/ranking`); la raíz `/` lleva a la edición vigente.
- **Estadísticas en SQL**: los nominados viven en el repo. Si se quieren cruzar con las boletas, un script
  los copia a tablas de Supabase (`juegos`, `nominaciones`). El slug del catálogo permite preguntas como
  "¿cuántas veces ha estado nominado No Man's Sky?".

## Ideas para después

- Estadísticas de la comunidad ("el 62% apuesta por GTA VI") con una vista SQL sobre `participaciones`.
- **Mejor Actuación con carátula**: cada actor está nominado por un juego (va en `detalle`). Podría mostrar la
  carátula de ese juego en vez del monograma; dos actores del mismo juego compartirían imagen.
- Ranking del minijuego de la 404 para quienes tengan cuenta: guardar el mejor tiempo (y quizá los toques)
  en Supabase y mostrar el top. Hoy el HI-SCORE vive solo en el `localStorage` de cada navegador.
- Dominio propio (~USD 10–15 al año) si la app circula fuera de los grupos propios. `*.vercel.app` sigue
  funcionando y se puede redirigir, así que no se rompen los links ya compartidos.
