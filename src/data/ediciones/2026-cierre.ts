/**
 * Resultados finales de 2026, congelados el 29 de diciembre de 2026 desde Supabase.
 *
 * Con este archivo el sitio no necesita la base de datos: ganadores, ranking y links cortos salen de aquí
 * (ver src/lib/cierre.ts). Solo lleva lo que ya se veía en el sitio: del ranking, el alias y sus aciertos;
 * los picks de cada participante se quedan en Supabase.
 */
import type { Cierre } from "@/lib/cierre";

export const CIERRE_2026: Cierre = {
  // Un ganador por categoría, en el orden de CATEGORIAS: el número es la posición del nominado (desde 0).
  ganadores: [
    2, // Mejor Actuación: Manni L. Perez
    4, // Mejor Juego Continuo: The Witcher 3: Wild Hunt
    4, // Mejor Juego Móvil: Where Winds Meet
    4, // Mejor Dirección de Arte: The Legend of Zelda: Ocarina of Time
    1, // Mejor Banda Sonora: Grand Theft Auto VI
    2, // Mejor Diseño de Audio: Grand Theft Auto VI
    3, // Mejor Adaptación: Resident Evil
    0, // Mejor Apoyo a la Comunidad: Crimson Desert
    2, // Mejor Narrativa: Grand Theft Auto VI
    0, // Juego de Impacto: Big Walk
    0, // Mejor Multijugador: Big Walk
    0, // Mejor Creación de Usuarios: A Dream of Silence: Revamped
    2, // Mejor Debut Indie: Orbitals
    4, // Mejor Juego Independiente: Mina the Hollower
    2, // Mejor Juego VR / AR: Little Nightmares VR: Altered Echoes
    2, // Creador de Contenido del Año: IShowSpeed
    4, // Juego Más Esperado: The Witcher 4
    2, // Mejor Acción / Aventura: Grand Theft Auto VI
    3, // Mejor RPG: The Blood of Dawnwalker
    3, // Mejor Juego de Pelea: Marvel Tōkon: Fighting Souls
    3, // Mejor Juego de Acción: Phantom Blade Zero
    3, // Innovación en Accesibilidad: Marvel's Wolverine
    3, // Mejor Juego Familiar: Pokémon Pokopia
    2, // Mejor Simulación / Estrategia: Pokémon Pokopia
    4, // Mejor Deportes / Carreras: Star Wars: Galactic Racer
    2, // Mejor Juego de Esports: League of Legends
    3, // Mejor Atleta de Esports: Yatoro
    5, // Mejor Equipo de Esports: Team Vitality
    1, // Mejor Dirección: Grand Theft Auto VI
    2, // Juego del Año: Grand Theft Auto VI
  ],
  participantes: 17,
  // Ya ordenado (💰, luego ❤️, luego quien guardó antes): la posición es el lugar en la lista.
  ranking: {
    "5": [
      { alias: "Claude · Research", bet: 5, fav: 4, invitado: true },
      { alias: "DeepSeek · Steam", bet: 5, fav: 1, invitado: true },
      { alias: "ChatGPT PS", bet: 5, fav: 0, invitado: true },
      { alias: "Baity", bet: 4, fav: 3, invitado: true },
      { alias: "Claude Nintendo", bet: 4, fav: 0, invitado: true },
      { alias: "Gemini Xbox", bet: 4, fav: 0, invitado: true },
      { alias: "Vilan Santiago", bet: 3, fav: 3 },
      { alias: "Joseph Venteño", bet: 3, fav: 3, invitado: true },
      { alias: "Sasha H", bet: 3, fav: 3, invitado: true },
      { alias: "Alex el leon", bet: 3, fav: 3, invitado: true },
      { alias: "yisusDev76", bet: 3, fav: 1 },
      { alias: "Alan davila", bet: 2, fav: 2, invitado: true },
      { alias: "Mar Cobain", bet: 2, fav: 2, invitado: true },
      { alias: "Isa Gs", bet: 2, fav: 2, invitado: true },
      { alias: "Juan", bet: 2, fav: 0 },
      { alias: "Ian", bet: 1, fav: 1 },
      { alias: "Jorge VazLop", bet: 0, fav: 1 },
    ],
    "10": [
      { alias: "Claude · Research", bet: 10, fav: 6, invitado: true },
      { alias: "ChatGPT PS", bet: 9, fav: 1, invitado: true },
      { alias: "yisusDev76", bet: 7, fav: 4 },
      { alias: "Baity", bet: 7, fav: 3, invitado: true },
      { alias: "Claude Nintendo", bet: 7, fav: 2, invitado: true },
      { alias: "DeepSeek · Steam", bet: 6, fav: 3, invitado: true },
      { alias: "Gemini Xbox", bet: 6, fav: 1, invitado: true },
      { alias: "Alex el leon", bet: 5, fav: 5, invitado: true },
      { alias: "Juan", bet: 3, fav: 1 },
      { alias: "Mar Cobain", bet: 2, fav: 3, invitado: true },
    ],
    todas: [
      { alias: "Claude · Research", bet: 21, fav: 10, invitado: true },
      { alias: "yisusDev76", bet: 17, fav: 11 },
      { alias: "ChatGPT PS", bet: 16, fav: 7, invitado: true },
      { alias: "Claude Nintendo", bet: 15, fav: 4, invitado: true },
      { alias: "Baity", bet: 13, fav: 9, invitado: true },
      { alias: "DeepSeek · Steam", bet: 12, fav: 6, invitado: true },
      { alias: "Gemini Xbox", bet: 11, fav: 4, invitado: true },
      { alias: "Juan", bet: 6, fav: 5 },
      { alias: "Alex el leon", bet: 5, fav: 5, invitado: true },
      { alias: "Mar Cobain", bet: 2, fav: 3, invitado: true },
    ],
  },
  // Los links cortos /b/<id> que se crearon. Las que no son del autor van sin nombre: este repo es público.
  boletas: {
    d71sjn96: {
      codigo: "022103222301444542633722842900a20b11c00d44e22f22g44h55i33j23k13l31m13n00o11p00q33r00s11t52",
      nombre: "YisusDev76",
      creada_en: "2026-12-08T08:03:03.667Z",
    },
    m02rzf0r: {
      codigo: "002133324444522630733822910a00c00d11g44h42i11j33k22l00m33n22o11s31t22",
      nombre: null,
      creada_en: "2026-12-10T21:27:18.432Z",
    },
    "0s0a3aiv": {
      codigo: "400811g11h00t22",
      nombre: null,
      creada_en: "2026-12-11T00:52:31.550Z",
    },
  },
};
