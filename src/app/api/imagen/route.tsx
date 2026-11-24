import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { decodificar, FORMATOS, legible, limpiarNombre, type Formato, type PickLegible } from "@/lib/picks";
import { dibujoPixel, svgPixel, type NombrePixel } from "@/lib/pixel";

/**
 * GET /api/imagen?p=<codigo>&n=<nombre>&f=post|historia
 *
 * Genera la imagen "instagrameable" en el servidor con next/og (Satori):
 * escribes JSX con estilos inline y sale un PNG. Ojo: Satori solo entiende
 * flexbox (nada de grid) y cada <div> con varios hijos necesita display:flex.
 */

// Las fuentes no dependen de la petición: se leen una sola vez al cargar el módulo.
const carpeta = join(process.cwd(), "src/assets/fonts");
const fuentes = Promise.all(
  ["InstrumentSerif-Regular.ttf", "InstrumentSerif-Italic.ttf", "Silkscreen-Regular.ttf", "Inter-Medium.ttf", "Inter-ExtraBold.ttf"].map(
    (f) => readFile(join(carpeta, f)),
  ),
);

// Mismos valores que los tokens de globals.css.
const C = {
  fondo: "#120e2a",
  oro: "#eab84a",
  oroClaro: "#fbe3a1",
  oroOscuro: "#a8741f",
  marfil: "#f4ead6",
  tenue: "#a49dc7",
};

/** Iconos de píxel como imagen: los mismos que dibuja la app. */
const ICONO: Record<NombrePixel, { src: string; proporcion: number }> = Object.fromEntries(
  (["corazon", "moneda", "cursor"] as const).map((n) => {
    const { ancho, alto } = dibujoPixel(n);
    return [n, { src: `data:image/svg+xml;base64,${Buffer.from(svgPixel(n)).toString("base64")}`, proporcion: ancho / alto }];
  }),
) as Record<NombrePixel, { src: string; proporcion: number }>;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const picks = legible(decodificar(searchParams.get("p")));
  const nombre = limpiarNombre(searchParams.get("n"));
  const formato: Formato = searchParams.get("f") === "historia" ? "historia" : "post";
  const { ancho, alto } = FORMATOS[formato];

  if (picks.length === 0) {
    return new Response("Boleta inválida", { status: 400 });
  }

  const [serif, serifItalica, pixel, interMedium, interBold] = await fuentes;

  return new ImageResponse(<Boleta picks={picks} nombre={nombre} ancho={ancho} alto={alto} />, {
    width: ancho,
    height: alto,
    fonts: [
      { name: "Instrument Serif", data: serif, weight: 400, style: "normal" },
      { name: "Instrument Serif", data: serifItalica, weight: 400, style: "italic" },
      { name: "Silkscreen", data: pixel, weight: 400, style: "normal" },
      { name: "Inter", data: interMedium, weight: 500, style: "normal" },
      { name: "Inter", data: interBold, weight: 800, style: "normal" },
    ],
    headers: {
      // La imagen de un código dado nunca cambia: que la CDN la guarde mucho tiempo.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

const mismoJuego = (p: PickLegible) =>
  p.fav != null && p.bet != null && p.fav.titulo === p.bet.titulo && p.fav.detalle === p.bet.detalle;

/**
 * Un boleto de gala: doble filete de oro con esquinas de píxel, el nombre en
 * serif grande, los picks en una o dos columnas y la línea de corte antes del pie.
 */
function Boleta({
  picks,
  nombre,
  ancho,
  alto,
}: {
  picks: PickLegible[];
  nombre: string;
  ancho: number;
  alto: number;
}) {
  const historia = alto > 1500;
  const margenMarco = 30;
  const padding = 78;
  const anchoUtil = ancho - padding * 2;
  const alturaEncabezado = (historia ? 335 : 295) - (nombre ? 0 : 60);
  const alturaPie = 96;
  const columnas = picks.length > 8 ? 2 : 1;
  const filas = Math.ceil(picks.length / columnas);
  const espacioColumnas = 36;
  const alturaCuerpo = alto - padding * 2 - alturaEncabezado - alturaPie;
  const alturaFila = alturaCuerpo / filas;
  const anchoColumna = (anchoUtil - espacioColumnas * (columnas - 1)) / columnas;

  // Escala de letra según cuánto espacio tiene cada fila.
  const letraPick = Math.round(Math.min(alturaFila * 0.24, columnas === 1 ? 40 : 28));
  const letraCategoria = Math.round(Math.max(20, letraPick * 0.9));

  // El nombre va en una sola línea: se achica si es largo (la serif mide ~0,45 em por letra).
  const tamNombre = Math.min(historia ? 120 : 100, Math.floor(anchoUtil / (Math.max(nombre.length, 6) * 0.45)));
  // Oro foil (mismo degradado que `texto-oro` en globals.css).
  const oroFoil = {
    backgroundImage: `linear-gradient(175deg, ${C.oroClaro} 10%, ${C.oro} 45%, ${C.oroOscuro} 80%, #e9c26a 100%)`,
    backgroundClip: "text",
    color: "transparent",
  } as const;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: C.fondo,
        backgroundImage: `radial-gradient(ellipse at 50% 0%, rgba(206,196,255,0.20) 0%, rgba(206,196,255,0) 55%), radial-gradient(ellipse at 50% 100%, rgba(6,4,18,0.85) 0%, rgba(6,4,18,0) 60%)`,
        color: C.marfil,
        fontFamily: "Inter",
      }}
    >
      <Marco margen={margenMarco} ancho={ancho} alto={alto} />

      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", padding }}>
        {/* Encabezado */}
        <div style={{ display: "flex", flexDirection: "column", height: alturaEncabezado }}>
          <div style={{ display: "flex", fontFamily: "Silkscreen", fontSize: 32, color: C.oro }}>GOTY Picks 2026</div>
          {nombre ? (
            <div style={{ display: "flex", flexDirection: "column", marginTop: 22 }}>
              <div style={{ display: "flex", fontFamily: "Instrument Serif", fontStyle: "italic", fontSize: 54, color: C.tenue, lineHeight: 1 }}>
                Los picks de
              </div>
              <div style={{ display: "flex", fontFamily: "Instrument Serif", fontSize: tamNombre, lineHeight: 1.1, letterSpacing: -2, ...oroFoil }}>
                {nombre}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", fontFamily: "Instrument Serif", fontSize: historia ? 120 : 100, lineHeight: 1.1, marginTop: 22, letterSpacing: -2, ...oroFoil }}>
              Mis picks
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: "auto", fontSize: 26, color: C.tenue }}>
            <Icono nombre="corazon" tam={26} />
            <span style={{ marginRight: 28 }}>quiero que gane</span>
            <Icono nombre="moneda" tam={26} />
            <span>apostaría</span>
          </div>
        </div>

        {/* Picks: repartidos en 1 o 2 columnas */}
        <div style={{ display: "flex", gap: espacioColumnas, height: alturaCuerpo, marginTop: 24 }}>
          {Array.from({ length: columnas }, (_, c) => (
            <div
              key={c}
              style={{
                display: "flex",
                flexDirection: "column",
                width: anchoColumna,
                borderTop: `2px solid rgba(234,184,74,0.45)`,
              }}
            >
              {picks.slice(c * filas, (c + 1) * filas).map((p, i) => (
                <Fila key={p.categoria.id} pick={p} alto={alturaFila} primera={i === 0} letraPick={letraPick} letraCategoria={letraCategoria} />
              ))}
            </div>
          ))}
        </div>

        {/* Línea de corte y pie */}
        <div style={{ display: "flex", flexDirection: "column", height: alturaPie - 24, marginTop: "auto" }}>
          <Perforado ancho={anchoUtil} />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "auto",
              fontSize: 26,
              color: C.tenue,
            }}
          >
            <span>¿Y los tuyos? Arma tu boleta</span>
            <span style={{ fontFamily: "Silkscreen", fontSize: 24, color: C.oro }}>10 dic 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Doble filete de oro con un píxel en cada esquina. Satori no estira con right/bottom: medidas explícitas. */
function Marco({ margen, ancho, alto }: { margen: number; ancho: number; alto: number }) {
  const px = 12;
  const a = margen - px / 2;
  const esquinas = [
    { top: a, left: a },
    { top: a, left: ancho - a - px },
    { top: alto - a - px, left: a },
    { top: alto - a - px, left: ancho - a - px },
  ];
  const filete = (m: number, borde: string) => (
    <div
      style={{ position: "absolute", top: m, left: m, width: ancho - 2 * m, height: alto - 2 * m, border: borde, display: "flex" }}
    />
  );
  return (
    <>
      {filete(margen, "2px solid rgba(234,184,74,0.7)")}
      {filete(margen + 10, "1px solid rgba(234,184,74,0.28)")}
      {esquinas.map((pos, i) => (
        <div key={i} style={{ position: "absolute", width: px, height: px, backgroundColor: C.oro, display: "flex", ...pos }} />
      ))}
    </>
  );
}

/** Línea de corte hecha de píxeles. */
function Perforado({ ancho }: { ancho: number }) {
  const paso = 16;
  return (
    <div style={{ display: "flex", justifyContent: "space-between", width: ancho }}>
      {Array.from({ length: Math.floor(ancho / paso) }, (_, i) => (
        <div key={i} style={{ width: paso / 2, height: 6, backgroundColor: C.oroOscuro, display: "flex" }} />
      ))}
    </div>
  );
}

function Fila({
  pick,
  alto,
  primera,
  letraPick,
  letraCategoria,
}: {
  pick: PickLegible;
  alto: number;
  primera: boolean;
  letraPick: number;
  letraCategoria: number;
}) {
  const lineas: { iconos: NombrePixel[]; texto: string }[] = mismoJuego(pick)
    ? [{ iconos: ["corazon", "moneda"], texto: pick.fav!.titulo }]
    : // Un pick vacío no se pinta: basta con uno de los dos (la fila centra en vertical).
      [
        ...(pick.fav ? [{ iconos: ["corazon"] as NombrePixel[], texto: pick.fav.titulo }] : []),
        ...(pick.bet ? [{ iconos: ["moneda"] as NombrePixel[], texto: pick.bet.titulo }] : []),
      ];
  const tamIcono = Math.round(letraPick * 0.8);
  const anchoIconos = Math.round(tamIcono * 2.4) + 20;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        height: alto,
        borderTop: primera ? "none" : "1px solid rgba(164,157,199,0.22)",
      }}
    >
      <div
        style={{
          display: "flex",
          fontFamily: "Instrument Serif",
          fontStyle: "italic",
          fontSize: letraCategoria,
          color: C.oro,
          lineHeight: 1.1,
          marginBottom: 4,
        }}
      >
        {pick.categoria.nombre}
      </div>
      {lineas.map((l, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", fontSize: letraPick, fontWeight: 800, lineHeight: 1.3 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, width: anchoIconos, flexShrink: 0 }}>
            {l.iconos.map((n) => (
              <Icono key={n} nombre={n} tam={tamIcono} />
            ))}
          </div>
          <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{l.texto}</span>
        </div>
      ))}
    </div>
  );
}

function Icono({ nombre, tam }: { nombre: NombrePixel; tam: number }) {
  const { src, proporcion } = ICONO[nombre];
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- Satori solo entiende <img>
  return <img src={src} width={Math.round(tam * proporcion)} height={tam} />;
}
