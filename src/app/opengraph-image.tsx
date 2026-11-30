import { ImageResponse } from "next/og";
import { C, dominio, fondoTerciopelo, fuentes, Icono, Marco, oroFoil } from "@/lib/imagen";

/*
 * Vista previa de la portada al pegar el link en WhatsApp, X, Discord, etc.
 * Las boletas (/b/<id>, /resultado) traen la suya en generateMetadata.
 */

export const alt = "GOTY Picks 2026: arma tus predicciones para The Game Awards";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const { width: ancho, height: alto } = size;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", ...fondoTerciopelo, color: C.marfil, fontFamily: "Inter" }}>
        <Marco margen={28} ancho={ancho} alto={alto} />
        <div style={{ display: "flex", alignItems: "center", width: "100%", height: "100%", padding: "0 110px", gap: 84 }}>
          {/* La estatuilla del favicon a 24 px por píxel (15 filas × 24 = 360) */}
          <Icono nombre="estatuilla" tam={360} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: "Silkscreen", fontSize: 24, color: C.oro }}>Predicciones · 10 dic 2026</div>
            <div style={{ display: "flex", fontFamily: "Instrument Serif", fontSize: 150, lineHeight: 0.9, letterSpacing: -4, marginTop: 26 }}>
              GOTY Picks
            </div>
            <div style={{ display: "flex", fontFamily: "Silkscreen", fontSize: 72, lineHeight: 1, marginTop: 14, ...oroFoil }}>2026</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 40, fontSize: 30, color: C.tenue }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Icono nombre="corazon" tam={28} />
                <span>quién quieres que gane</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Icono nombre="moneda" tam={28} />
                <span>por quién apostarías</span>
              </div>
            </div>
            <div style={{ display: "flex", marginTop: 40, fontSize: 24, color: C.tenue }}>{dominio()}</div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await fuentes() },
  );
}
