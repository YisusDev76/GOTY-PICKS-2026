import { ImageResponse } from "next/og";
import { C, caratula, dominio, fondoDe, fuentes, Icono, Marco, oroFoil } from "@/lib/imagen";
import {
  contenidaEn,
  decodificar,
  esClasica,
  FORMATOS,
  iniciales,
  legible,
  limpiarNombre,
  type Formato,
  type Pick,
  type PickLegible,
} from "@/lib/picks";
import { supabase } from "@/lib/supabase";
import { imagenTrama, rgba, temaDe, type Tema } from "@/lib/temas";
import { lineaGoty, veredicto, type Veredicto } from "@/lib/veredicto";

/**
 * GET /api/imagen?p=<codigo>&n=<nombre>&f=post|historia[&b=<folio>]
 *
 * Genera la imagen "instagrameable" en el servidor con next/og (Satori):
 * escribes JSX con estilos inline y sale un PNG. Ojo: Satori solo entiende
 * flexbox (nada de grid) y cada <div> con varios hijos necesita display:flex.
 * Colores, fuentes, iconos y marco: src/lib/imagen.tsx (compartidos con opengraph-image). El terciopelo, los
 * filetes y la trama salen del tema de la boleta (src/lib/temas.ts): los del Juego del Año que marcaste.
 * Con `b`, el pie lleva el link de esa boleta guardada (ver `folioDe`).
 */

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const picks = decodificar(searchParams.get("p"));
  const todos = legible(picks);
  const nombre = limpiarNombre(searchParams.get("n"));
  const formato: Formato = searchParams.get("f") === "historia" ? "historia" : "post";
  const { ancho, alto } = FORMATOS[formato];

  if (todos.length === 0) {
    return new Response("Boleta inválida", { status: 400 });
  }

  // El Juego del Año (la categoría principal 1) va primero y en su propio cartel; las demás, en su orden.
  const goty = todos.find((p) => p.categoria.principal === 1) ?? null;
  const resto = todos.filter((p) => p !== goty);
  const portadas = goty ? await caratulasDe(goty) : { fav: null, bet: null };
  const tema = temaDe(todos, esClasica(searchParams.get("t")));
  // Sobre lo que sale en la imagen (que puede ser un recorte de "Las 5" o "Las 10"), no sobre la boleta entera.
  const juicio = veredicto(todos);
  const corazonVsCartera = lineaGoty(todos);
  const folio = await folioDe(searchParams.get("b"), picks);

  return new ImageResponse(
    <Boleta
      goty={goty}
      portadas={portadas}
      picks={resto}
      nombre={nombre}
      ancho={ancho}
      alto={alto}
      sitio={dominio(request)}
      tema={tema}
      juicio={juicio}
      corazonVsCartera={corazonVsCartera}
      folio={folio}
    />,
    {
      width: ancho,
      height: alto,
      fonts: await fuentes(),
      headers: {
        // La imagen de un código dado nunca cambia: que la CDN la guarde mucho tiempo.
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    },
  );
}

/**
 * El folio de la boleta guardada /b/<folio>, solo si existe y contiene los picks de la imagen (la imagen puede
 * ser su recorte de "Las 5"). Así nadie imprime un folio ajeno. Si no, null: la imagen sale sin él.
 */
async function folioDe(folio: string | null, picks: Pick[]): Promise<string | null> {
  const db = supabase();
  if (!db || !folio || !/^[a-z0-9]{8}$/.test(folio)) return null;
  const { data, error } = await db.from("boletas").select("codigo").eq("id", folio).maybeSingle();
  if (error) console.error("Supabase folio de la imagen", error);
  if (!data || !contenidaEn(picks, decodificar(data.codigo))) return null;
  return folio;
}

type Voto = "corazon" | "moneda";
type Portadas = { fav: string | null; bet: string | null };

const mismoJuego = (p: PickLegible) =>
  p.fav != null && p.bet != null && p.fav.titulo === p.bet.titulo && p.fav.detalle === p.bet.detalle;

async function caratulasDe(p: PickLegible): Promise<Portadas> {
  const [fav, bet] = await Promise.all([caratula(p.fav?.juego), caratula(p.bet?.juego)]);
  return { fav, bet };
}

/**
 * Tamaño del cartel del Juego del Año según cuánto más trae la boleta: con pocas categorías sobra espacio
 * para carátulas grandes; con todas, va sin carátulas para que la lista no se apriete.
 */
function alturaCartel(historia: boolean, resto: number): { alto: number; caratulas: boolean } {
  if (resto <= 5) return { alto: historia ? 700 : 430, caratulas: true };
  if (resto <= 11) return { alto: historia ? 600 : 360, caratulas: true };
  return { alto: historia ? 150 : 112, caratulas: false };
}

/**
 * Un boleto de gala: doble filete de oro con esquinas de píxel, el nombre en serif grande, el Juego del Año
 * como cartel estelar, las demás categorías en una o dos columnas y la línea de corte antes del pie.
 */
function Boleta({
  goty,
  portadas,
  picks,
  nombre,
  ancho,
  alto,
  sitio,
  tema,
  juicio,
  corazonVsCartera,
  folio,
}: {
  goty: PickLegible | null;
  portadas: Portadas;
  picks: PickLegible[];
  nombre: string;
  ancho: number;
  alto: number;
  sitio: string;
  tema: Tema;
  juicio: Veredicto | null;
  corazonVsCartera: string | null;
  folio: string | null;
}) {
  const historia = alto > 1500;
  const margenMarco = 30;
  const lado = 78;
  // En la historia, WhatsApp e Instagram tapan arriba (nombre y barra de progreso) y abajo ("Responder"):
  // el texto va más adentro; el marco sí llega a la orilla.
  const arriba = historia ? 150 : 78;
  const abajo = historia ? 160 : 78;
  const anchoUtil = ancho - lado * 2;
  const alturaEncabezado = (historia ? 300 : 270) - (nombre ? 0 : 60);
  const separacion = 24;
  const base = goty ? alturaCartel(historia, picks.length) : null;
  // Sin carátulas (boleta casi completa, o sin Juego del Año) no hay cartel que ceda espacio: el pie crece lo
  // menos posible. El veredicto va más chico y la línea del GOTY se omite, porque la franja ya pone ❤️ y 💰 juntos.
  const holgado = base?.caratulas === true;
  const mostrarGoty = holgado ? corazonVsCartera : null;
  const letraVeredicto = holgado ? 46 : 36;
  // La línea del veredicto ("…como todo debe ser.") explica el título: va siempre, en un renglón.
  const letraLinea = holgado ? 26 : 22;
  // El pie crece con el veredicto (título en serif y su línea) y con la línea del Juego del Año.
  const alturaVeredicto = Math.round(letraVeredicto * 1.1) + 7 + Math.round(letraLinea * 1.3) + 4;
  const alturaGoty = 38;
  const alturaPie = 96 + (juicio ? alturaVeredicto : 0) + (mostrarGoty ? alturaGoty : 0);
  // El cartel cede al pie lo que este creció (hasta una cuarta parte), para que las filas no se achiquen.
  const cartel =
    base && holgado ? { ...base, alto: Math.max(Math.round(base.alto * 0.75), base.alto - (alturaPie - 96)) } : base;
  const alturaCartelTotal = cartel ? cartel.alto + separacion : 0;
  // Con casi todas las categorías, el post (poco alto) va en tres columnas para que cada fila tenga aire.
  const columnas = !historia && picks.length > 20 ? 3 : picks.length > 8 ? 2 : 1;
  const filas = Math.max(1, Math.ceil(picks.length / columnas));
  const espacioColumnas = columnas === 3 ? 28 : 36;
  const alturaCuerpo = alto - arriba - abajo - alturaEncabezado - alturaPie - separacion - alturaCartelTotal;
  const alturaFila = alturaCuerpo / filas;
  const anchoColumna = (anchoUtil - espacioColumnas * (columnas - 1)) / columnas;

  // Escala de letra según cuánto espacio tiene cada fila. La categoría (1,1 de interlínea) y dos juegos (1,3)
  // tienen que caber en la fila: si no, la categoría se achica antes que encimarse.
  const letraPick = Math.round(Math.min(alturaFila * 0.24, columnas === 1 ? 40 : columnas === 2 ? 28 : 22));
  const letraCategoria = Math.round(Math.min(Math.max(20, letraPick * 0.9), (alturaFila * 0.95 - letraPick * 2.6 - 4) / 1.1));

  // El nombre va en una sola línea: se achica si es largo (la serif mide ~0,45 em por letra).
  const tamNombre = Math.min(historia ? 112 : 96, Math.floor(anchoUtil / (Math.max(nombre.length, 6) * 0.45)));
  // La trama a 6 px por píxel: en el teléfono la imagen se ve a un tercio, y aun así se distingue el dibujo.
  const trama = tema.trama && imagenTrama(tema.trama, 6);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        ...fondoDe(tema),
        color: C.marfil,
        fontFamily: "Inter",
      }}
    >
      {trama && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: ancho,
            height: alto,
            display: "flex",
            backgroundImage: trama.url,
            backgroundSize: `${trama.ancho}px ${trama.alto}px`,
            backgroundRepeat: "repeat",
          }}
        />
      )}
      <Marco margen={margenMarco} ancho={ancho} alto={alto} color={tema.acento} />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          paddingTop: arriba,
          paddingBottom: abajo,
          paddingLeft: lado,
          paddingRight: lado,
        }}
      >
        {/* Encabezado */}
        <div style={{ display: "flex", flexDirection: "column", height: alturaEncabezado }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <Icono nombre="estatuilla" tam={45} />
              <span style={{ fontFamily: "Silkscreen", fontSize: 32, color: C.oro }}>GOTY Picks 2026</span>
            </div>
            <span style={{ fontSize: 24, color: tema.tenue }}>{sitio}</span>
          </div>
          {nombre ? (
            <div style={{ display: "flex", flexDirection: "column", marginTop: 18 }}>
              <div style={{ display: "flex", fontFamily: "Instrument Serif", fontStyle: "italic", fontSize: 50, color: tema.tenue, lineHeight: 1 }}>
                Los picks de
              </div>
              <div style={{ display: "flex", fontFamily: "Instrument Serif", fontSize: tamNombre, lineHeight: 1.1, letterSpacing: -2, ...oroFoil }}>
                {nombre}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", fontFamily: "Instrument Serif", fontSize: historia ? 112 : 96, lineHeight: 1.1, marginTop: 18, letterSpacing: -2, ...oroFoil }}>
              Mis picks
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: "auto", fontSize: 26, color: tema.tenue }}>
            <Icono nombre="corazon" tam={24} />
            <span style={{ marginRight: 28 }}>quiero que gane</span>
            <Icono nombre="moneda" tam={30} />
            <span>apostaría</span>
            {/* La edición dice de dónde salen los colores: los de tu Juego del Año. */}
            {tema.nombre && (
              <span style={{ marginLeft: "auto", fontFamily: "Silkscreen", fontSize: 24, color: tema.acento }}>
                Edición {tema.nombre}
              </span>
            )}
          </div>
        </div>

        {goty && cartel && (
          <Cartel
            pick={goty}
            portadas={portadas}
            ancho={anchoUtil}
            alto={cartel.alto}
            conCaratulas={cartel.caratulas}
            historia={historia}
            tema={tema}
          />
        )}

        {/* Las demás categorías: repartidas en 1 o 2 columnas */}
        {picks.length > 0 && (
          <div style={{ display: "flex", gap: espacioColumnas, marginTop: separacion }}>
            {Array.from({ length: columnas }, (_, c) => (
              <div
                key={c}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  width: anchoColumna,
                  borderTop: goty ? "none" : `2px solid ${rgba(tema.acento, 0.45)}`,
                }}
              >
                {picks.slice(c * filas, (c + 1) * filas).map((p, i) => (
                  <Fila
                    key={p.categoria.id}
                    pick={p}
                    alto={alturaFila}
                    primera={i === 0}
                    letraPick={letraPick}
                    letraCategoria={letraCategoria}
                    tema={tema}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Línea de corte y pie */}
        <div style={{ display: "flex", flexDirection: "column", height: alturaPie - 24, marginTop: "auto" }}>
          <Perforado ancho={anchoUtil} color={tema.acentoOscuro} />
          {juicio && (
            <div
              style={{
                display: "flex",
                marginTop: "auto",
                fontFamily: "Instrument Serif",
                fontStyle: "italic",
                fontSize: letraVeredicto,
                lineHeight: 1.1,
                color: tema.acento,
              }}
            >
              {juicio.titulo}
            </div>
          )}
          {juicio && (
            <div style={{ display: "flex", marginTop: 4, fontSize: letraLinea, lineHeight: 1.3, color: tema.tenue }}>
              {juicio.linea}
            </div>
          )}
          {mostrarGoty && (
            <div style={{ display: "flex", marginTop: juicio ? 6 : "auto", fontSize: 26, fontWeight: 800, color: C.marfil }}>
              {mostrarGoty}
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: juicio || mostrarGoty ? 10 : "auto",
              fontSize: 26,
              color: tema.tenue,
            }}
          >
            {/* Con folio: dónde ver la boleta completa. */}
            {folio ? (
              <span>{`Completa en ${sitio}/b/${folio}`}</span>
            ) : (
              <span>¿Y los tuyos? Arma tu boleta</span>
            )}
            <span style={{ fontFamily: "Silkscreen", fontSize: 24, color: tema.acento }}>
              10 dic 2026
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * El Juego del Año como cartel estelar: panel con filete de oro, la estatuilla y, si hay espacio, las carátulas
 * de tu corazón y tu apuesta (una sola, más grande, si van con el mismo juego). Sin espacio, una franja dorada.
 */
function Cartel({
  pick,
  portadas,
  ancho,
  alto,
  conCaratulas,
  historia,
  tema,
}: {
  pick: PickLegible;
  portadas: Portadas;
  ancho: number;
  alto: number;
  conCaratulas: boolean;
  historia: boolean;
  tema: Tema;
}) {
  const relleno = conCaratulas ? (historia ? 32 : 24) : historia ? 22 : 16;
  const dentro = { ancho: ancho - relleno * 2, alto: alto - relleno * 2 };
  const tamTitulo = conCaratulas ? (historia ? 64 : 50) : historia ? 46 : 36;
  const alturaTitulo = Math.round(tamTitulo * 1.25);
  const unoSolo = mismoJuego(pick) || pick.fav == null || pick.bet == null;
  const votos: { iconos: Voto[]; nominado: NonNullable<PickLegible["fav"]>; src: string | null; color: string }[] =
    mismoJuego(pick)
      ? [{ iconos: ["corazon", "moneda"], nominado: pick.fav!, src: portadas.fav, color: C.oro }]
      : [
          ...(pick.fav ? [{ iconos: ["corazon"] as Voto[], nominado: pick.fav, src: portadas.fav, color: C.amor }] : []),
          ...(pick.bet ? [{ iconos: ["moneda"] as Voto[], nominado: pick.bet, src: portadas.bet, color: C.oro }] : []),
        ];

  const encabezado = (
    <div style={{ display: "flex", alignItems: "center", gap: historia ? 18 : 14, height: alturaTitulo }}>
      <Icono nombre="estatuilla" tam={conCaratulas ? (historia ? 60 : 45) : historia ? 45 : 30} />
      <span style={{ display: "flex", fontFamily: "Instrument Serif", fontSize: tamTitulo, lineHeight: 1, letterSpacing: -1, ...oroFoil }}>
        Juego del Año
      </span>
    </div>
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        position: "relative",
        width: ancho,
        height: alto,
        padding: relleno,
        marginTop: 24,
        border: `2px solid ${rgba(tema.acento, 0.75)}`,
        backgroundImage: `radial-gradient(ellipse at 50% 0%, ${rgba(tema.acentoClaro, 0.16)} 0%, ${rgba(tema.acentoClaro, 0)} 65%), linear-gradient(180deg, ${rgba(tema.panel, 0.9)}, ${rgba(tema.fondo, 0.6)})`,
      }}
    >
      {/* Esquinas de píxel, como el marco de la boleta. */}
      {[
        { top: -7, left: -7 },
        { top: -7, left: ancho - 7 },
        { top: alto - 7, left: -7 },
        { top: alto - 7, left: ancho - 7 },
      ].map((pos, i) => (
        <div key={i} style={{ position: "absolute", width: 12, height: 12, backgroundColor: tema.acento, display: "flex", ...pos }} />
      ))}

      {!conCaratulas ? (
        // Franja: título a la izquierda, picks a la derecha.
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: dentro.alto, gap: 24 }}>
          {encabezado}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: dentro.ancho * 0.55 }}>
            {votos.map((v) => (
              <LineaVoto key={v.iconos.join()} iconos={v.iconos} texto={v.nominado.titulo} letra={historia ? 30 : 24} />
            ))}
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", width: dentro.ancho, height: dentro.alto }}>
          {encabezado}
          <Caratulas
            votos={votos}
            unoSolo={unoSolo}
            ancho={dentro.ancho}
            alto={dentro.alto - alturaTitulo - (historia ? 24 : 16)}
            historia={historia}
            tenue={tema.tenue}
          />
        </div>
      )}
    </div>
  );
}

function Caratulas({
  votos,
  unoSolo,
  ancho,
  alto,
  historia,
  tenue,
}: {
  votos: { iconos: Voto[]; nominado: NonNullable<PickLegible["fav"]>; src: string | null; color: string }[];
  unoSolo: boolean;
  ancho: number;
  alto: number;
  historia: boolean;
  tenue: string;
}) {
  const letra = historia ? 32 : 26;
  if (unoSolo) {
    // Una carátula grande y, a su lado, el juego con sus iconos.
    const v = votos[0];
    const altoCaratula = alto;
    return (
      <div style={{ display: "flex", alignItems: "center", gap: historia ? 36 : 28, marginTop: historia ? 24 : 16, height: alto }}>
        <Caratula src={v.src} titulo={v.nominado.titulo} alto={altoCaratula} color={v.color} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
          <div style={{ display: "flex", gap: 10 }}>
            {v.iconos.map((n) => (
              <Icono key={n} nombre={n} tam={n === "corazon" ? 40 : 50} />
            ))}
          </div>
          <div style={{ display: "flex", fontSize: historia ? 52 : 40, fontWeight: 800, lineHeight: 1.1 }}>{v.nominado.titulo}</div>
          <div style={{ display: "flex", fontSize: historia ? 26 : 22, color: tenue }}>
            {v.iconos.length === 2 ? "Mi corazón y mi apuesta" : v.iconos[0] === "corazon" ? "Quiero que gane" : "Apostaría"}
          </div>
        </div>
      </div>
    );
  }
  const anchoCelda = (ancho - 32) / 2;
  if (!historia) {
    // Post (4:5), poco alto: cada carátula con su juego a un lado, para que la carátula use todo el alto.
    return (
      <div style={{ display: "flex", gap: 32, marginTop: 16, height: alto }}>
        {votos.map((v) => {
          const anchoCaratula = Math.round((alto * 3) / 4);
          return (
            <div key={v.iconos.join()} style={{ display: "flex", alignItems: "center", gap: 18, width: anchoCelda }}>
              <Caratula src={v.src} titulo={v.nominado.titulo} alto={alto} color={v.color} />
              <div style={{ display: "flex", flexDirection: "column", gap: 10, width: anchoCelda - anchoCaratula - 18 }}>
                <Icono nombre={v.iconos[0]} tam={v.iconos[0] === "corazon" ? 32 : 40} />
                <span style={{ fontSize: letra, fontWeight: 800, lineHeight: 1.25 }}>{v.nominado.titulo}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  // Historia (9:16): corazón y apuesta lado a lado, cada una con su juego debajo. Se reserva el alto de las
  // líneas que de verdad ocupa el nombre más largo (Inter 800 mide ~0,56 em por letra).
  const lineas = Math.max(
    ...votos.map((v) => Math.min(2, Math.ceil((v.nominado.titulo.length * letra * 0.56) / (anchoCelda - 44)))),
  );
  const alturaPie = Math.round(letra * 1.3 * lineas) + 14;
  const altoCaratula = alto - alturaPie;
  return (
    <div style={{ display: "flex", gap: 32, marginTop: 24, height: alto }}>
      {votos.map((v) => (
        <div key={v.iconos.join()} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: anchoCelda }}>
          <Caratula src={v.src} titulo={v.nominado.titulo} alto={altoCaratula} color={v.color} />
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginTop: 14, maxWidth: anchoCelda }}>
            <div style={{ display: "flex", marginTop: 4 }}>
              <Icono nombre={v.iconos[0]} tam={v.iconos[0] === "corazon" ? 24 : 30} />
            </div>
            <span style={{ fontSize: letra, fontWeight: 800, lineHeight: 1.3, textAlign: "left" }}>{v.nominado.titulo}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Carátula 3:4 con filete del color del voto. Sin imagen, un monograma de oro sobre terciopelo. */
function Caratula({ src, titulo, alto, color }: { src: string | null; titulo: string; alto: number; color: string }) {
  const ancho = Math.round((alto * 3) / 4);
  return (
    <div style={{ display: "flex", width: ancho, height: alto, padding: 4, backgroundColor: color, flexShrink: 0 }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- Satori solo entiende <img>
        <img src={src} width={ancho - 8} height={alto - 8} style={{ objectFit: "cover" }} />
      ) : (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: ancho - 8,
            height: alto - 8,
            backgroundImage: "linear-gradient(170deg, #3a2a6b, #140f30 75%)",
          }}
        >
          <span style={{ display: "flex", fontFamily: "Instrument Serif", fontStyle: "italic", fontSize: Math.round(alto * 0.22), ...oroFoil }}>
            {iniciales(titulo)}
          </span>
        </div>
      )}
    </div>
  );
}

function LineaVoto({ iconos, texto, letra }: { iconos: Voto[]; texto: string; letra: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: letra, fontWeight: 800, lineHeight: 1.3 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
        {iconos.map((n) => (
          <Icono key={n} nombre={n} tam={n === "corazon" ? 24 : 30} />
        ))}
      </div>
      <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{texto}</span>
    </div>
  );
}

/** Línea de corte hecha de píxeles. */
function Perforado({ ancho, color }: { ancho: number; color: string }) {
  const paso = 16;
  return (
    <div style={{ display: "flex", justifyContent: "space-between", width: ancho }}>
      {Array.from({ length: Math.floor(ancho / paso) }, (_, i) => (
        <div key={i} style={{ width: paso / 2, height: 6, backgroundColor: color, display: "flex" }} />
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
  tema,
}: {
  pick: PickLegible;
  alto: number;
  primera: boolean;
  letraPick: number;
  letraCategoria: number;
  tema: Tema;
}) {
  const lineas: { iconos: Voto[]; texto: string }[] = mismoJuego(pick)
    ? [{ iconos: ["corazon", "moneda"], texto: pick.fav!.titulo }]
    : // Un pick vacío no se pinta: basta con uno de los dos (la fila centra en vertical).
      [
        ...(pick.fav ? [{ iconos: ["corazon"] as Voto[], texto: pick.fav.titulo }] : []),
        ...(pick.bet ? [{ iconos: ["moneda"] as Voto[], texto: pick.bet.titulo }] : []),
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
        borderTop: primera ? "none" : `1px solid ${rgba(tema.tenue, 0.22)}`,
      }}
    >
      <div
        style={{
          display: "flex",
          fontFamily: "Instrument Serif",
          fontStyle: "italic",
          fontSize: letraCategoria,
          color: tema.acento,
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
