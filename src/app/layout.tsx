import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, Silkscreen } from "next/font/google";
import Link from "next/link";
import { Analitica } from "@/components/Analitica";
import { HudBar } from "@/components/HudBar";
import { SITIO } from "@/lib/sitio";
import "./globals.css";

// Serif de gala para títulos, Silkscreen para la "voz de videojuego" e Inter para leer.
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const silkscreen = Silkscreen({ variable: "--font-silkscreen", subsets: ["latin"], weight: "400" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  // Para que los links compartidos (WhatsApp, X, etc.) muestren la imagen de vista previa.
  metadataBase: new URL(SITIO),
  title: "GOTY Picks 2026",
  description:
    "Arma tus predicciones de The Game Awards 2026: ❤️ quién quieres que gane y 💰 por quién apostarías. Exporta tu boleta para Instagram.",
  // Google Search Console (propiedad de prefijo de URL). Es público por diseño: solo prueba que el sitio es nuestro.
  verification: { google: "nnxDE030EoEXRs6iDPdiZKg8wlc4DkLGPaZEUfl5xys" },
};

export const viewport: Viewport = {
  themeColor: "#120e2a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${instrument.variable} ${silkscreen.variable} ${inter.variable} h-full antialiased`}>
      {/* suppressHydrationWarning: extensiones como ColorZilla le agregan atributos al <body> y React avisa. */}
      <body suppressHydrationWarning className="group min-h-full flex flex-col">
        {/* La HUD (cuenta regresiva y menú de pausa) va en todas las pantallas. */}
        <HudBar />
        {children}
        {/* El hueco para la barra fija solo hace falta en las pantallas que la tienen. */}
        <footer className="mt-auto px-4 pb-8 pt-10 text-center text-xs text-tenue group-has-[[data-barra-inferior]]:pb-28">
          Proyecto de fans, sin relación oficial con The Game Awards. Los nombres y las carátulas de los juegos
          pertenecen a sus dueños; carátulas vía IGDB y pósters de sus productoras.{" "}
          <Link
            href="/the-game-awards-2026#creditos"
            className="underline decoration-borde underline-offset-4 hover:text-marfil"
          >
            Créditos de las fotos
          </Link>
          .
          <Link
            href="/the-game-awards-2026"
            className="mt-2 block underline decoration-borde underline-offset-4 hover:text-marfil"
          >
            Nominados y ganadores de The Game Awards 2026
          </Link>
        </footer>
        <Analitica />
      </body>
    </html>
  );
}
