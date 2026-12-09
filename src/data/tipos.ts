/** Un juego del catálogo (src/data/juegos.ts). Se define una vez y lo usan todas las ediciones. */
export type Juego = {
  titulo: string;
  /** Ruta en /public, ej. "/portadas/gta6.jpg". Sin portada, la app dibuja las iniciales. */
  portada?: string;
};

/** Un nominado ya resuelto, tal como lo usa la app. */
export type Nominado = {
  titulo: string;
  /** Texto secundario: juego del actor, equipo del jugador, etc. */
  detalle?: string;
  portada?: string;
  /** Slug del catálogo si el nominado es un juego (sirve para cruzar categorías y años). */
  juego?: string;
};

export type Categoria = {
  /** Identificador estable, en minúsculas y sin espacios. */
  id: string;
  nombre: string;
  nombreOriginal: string;
  /**
   * Importancia (1 = la más importante). Solo decide si entra: 1–5 en "Las 5" y 1–10 en "Las 10".
   * El orden en pantalla es siempre el de la lista.
   */
  principal?: number;
  nominados: Nominado[];
};

/** Crédito de una foto que no es carátula (las de los actores). Las de licencia libre exigen autor y licencia. */
export type CreditoFoto = {
  /** Quién sale en la foto. */
  persona: string;
  autor: string;
  /** Página de la foto original (en Wikimedia Commons). */
  fuente?: string;
  /** Sin licencia cuando la foto no la tiene (se usa por ser informativa y se quita si la piden). */
  licencia?: { nombre: string; url: string };
};

/** Una entrega de The Game Awards: un archivo en src/data/ediciones/ por año. */
export type Edicion = {
  anio: number;
  nombre: string;
  /** Fecha de la gala, AAAA-MM-DD. */
  fechaCeremonia: string;
  /**
   * Inicio del pre-show, con zona horaria (ej. "2026-12-10T16:00:00-08:00"). Ahí se entregan los primeros
   * premios: desde ese momento se cierran las participaciones y se empieza a mostrar el puntaje.
   */
  inicioPreshow: string;
  /** Inicio de la transmisión, con zona horaria: la hora que se anuncia ("¿a qué hora es?"). */
  inicioTransmision: string;
  categorias: Categoria[];
  /** Créditos de las fotos de `n(..., portada)`: van en la página de nominados (#creditos). */
  creditosFotos?: CreditoFoto[];
};
