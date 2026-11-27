import type { Juego, Nominado } from "./tipos";

/**
 * Catálogo de juegos, compartido por todas las ediciones.
 *
 * - La clave es el slug: minúsculas y guiones, corto y reconocible. **No se cambia nunca**
 *   (es lo que conecta un juego entre categorías y entre años).
 * - Portadas: guarda la imagen en /public/portadas/ (vertical 3:4 de preferencia) y escribe la ruta
 *   aquí, una sola vez: { titulo: "Grand Theft Auto VI", portada: "/portadas/gta6.jpg" }.
 * - Solo van juegos. Actores, creadores, equipos, películas o mods se escriben directo en la
 *   edición con `n(...)`.
 */
export const JUEGOS = {
  "007-first-light": { titulo: "007 First Light" },
  "2xko": { titulo: "2XKO" },
  "ac-black-flag-resynced": { titulo: "Assassin's Creed Black Flag Resynced" },
  "ace-combat-8": { titulo: "Ace Combat 8: Wings of Theve" },
  "arc-raiders": { titulo: "ARC Raiders" },
  "arknights-endfield": { titulo: "Arknights: Endfield" },
  "avatar-legends": { titulo: "Avatar Legends: The Fighting Game" },
  "big-walk": { titulo: "Big Walk" },
  "blood-of-dawnwalker": { titulo: "The Blood of Dawnwalker" },
  cairn: { titulo: "Cairn" },
  "cod-mw4": { titulo: "Call of Duty: Modern Warfare 4" },
  "control-resonant": { titulo: "Control Resonant" },
  "crimson-desert": { titulo: "Crimson Desert" },
  cs2: { titulo: "Counter-Strike 2" },
  denshattack: { titulo: "Denshattack!" },
  "dota-2": { titulo: "Dota 2" },
  dressmaker: { titulo: "Dressmaker" },
  "ea-fc-27": { titulo: "EA Sports FC 27" },
  "esoteric-ebb": { titulo: "Esoteric Ebb" },
  fable: { titulo: "Fable" },
  "ff-resonance": { titulo: "Final Fantasy Resonance" },
  "ff7-revelation": { titulo: "Final Fantasy VII Revelation" },
  ff14: { titulo: "Final Fantasy XIV" },
  "fire-emblem-fortunes-weave": { titulo: "Fire Emblem: Fortune's Weave" },
  forefront: { titulo: "Forefront" },
  "forever-ago": { titulo: "Forever Ago" },
  fortnite: { titulo: "Fortnite" },
  "forza-horizon-6": { titulo: "Forza Horizon 6" },
  "gears-e-day": { titulo: "Gears of War: E-Day" },
  "god-of-war-laufey": { titulo: "God of War Laufey" },
  gta6: { titulo: "Grand Theft Auto VI" },
  "helldivers-2": { titulo: "Helldivers 2" },
  "into-the-radius-2": { titulo: "Into the Radius 2" },
  "invincible-vs": { titulo: "Invincible VS" },
  lol: { titulo: "League of Legends" },
  "lego-batman-legacy": { titulo: "LEGO Batman: Legacy of the Dark Knight" },
  "life-is-strange-reunion": { titulo: "Life Is Strange: Reunion" },
  "lilys-world-xd": { titulo: "Lily's World XD" },
  "little-nightmares-vr": { titulo: "Little Nightmares VR: Altered Echoes" },
  marathon: { titulo: "Marathon" },
  "marvel-tokon": { titulo: "Marvel Tōkon: Fighting Souls" },
  "marvels-wolverine": { titulo: "Marvel's Wolverine" },
  "meccha-chameleon": { titulo: "Meccha Chameleon" },
  mewgenics: { titulo: "Mewgenics" },
  "mh-outlanders": { titulo: "Monster Hunter Outlanders" },
  "mh-stories-3": { titulo: "Monster Hunter Stories 3: Twisted Reflection" },
  "mha-alls-justice": { titulo: "My Hero Academia: All's Justice" },
  "mina-the-hollower": { titulo: "Mina the Hollower" },
  mixtape: { titulo: "Mixtape" },
  mlbb: { titulo: "Mobile Legends: Bang Bang" },
  "mouse-pi-for-hire": { titulo: "Mouse: P.I. for Hire" },
  "neverness-to-everness": { titulo: "Neverness to Everness" },
  "no-mans-sky": { titulo: "No Man's Sky" },
  onimusha: { titulo: "Onimusha: Way of the Sword" },
  orbitals: { titulo: "Orbitals" },
  "phantom-blade-zero": { titulo: "Phantom Blade Zero" },
  "planet-zoo-2": { titulo: "Planet Zoo 2" },
  "pokemon-champions": { titulo: "Pokémon Champions" },
  "pokemon-pokopia": { titulo: "Pokémon Pokopia" },
  pragmata: { titulo: "Pragmata" },
  "re-requiem": { titulo: "Resident Evil Requiem" },
  "re-veronica": { titulo: "Resident Evil Veronica" },
  replaced: { titulo: "Replaced" },
  "rhythm-heaven-groove": { titulo: "Rhythm Heaven Groove" },
  saros: { titulo: "Saros" },
  screamer: { titulo: "Screamer" },
  "silver-pines": { titulo: "Silver Pines" },
  "slay-the-spire-2": { titulo: "Slay the Spire 2" },
  "star-wars-galactic-racer": { titulo: "Star Wars: Galactic Racer" },
  "star-wars-zero-company": { titulo: "Star Wars Zero Company" },
  "switch-sports-resort": { titulo: "Nintendo Switch Sports Resort" },
  "thief-vr": { titulo: "Thief VR: Legacy of Shadow" },
  "tmnt-empire-city": { titulo: "Teenage Mutant Ninja Turtles: Empire City" },
  "trails-in-the-sky-2": { titulo: "Trails in the Sky 2nd Chapter" },
  valorant: { titulo: "Valorant" },
  warframe: { titulo: "Warframe" },
  "where-winds-meet": { titulo: "Where Winds Meet" },
  "witcher-3": { titulo: "The Witcher 3: Wild Hunt" },
  "witcher-4": { titulo: "The Witcher 4" },
  "yoshi-mysterious-book": { titulo: "Yoshi and the Mysterious Book" },
  "zelda-ocarina": { titulo: "The Legend of Zelda: Ocarina of Time" },
} satisfies Record<string, Juego>;

/** Un slug que existe en el catálogo: si lo escribes mal, `npm run build` falla. */
export type SlugJuego = keyof typeof JUEGOS;

/** Nominación de un juego del catálogo: `j("gta6")`. */
export function j(slug: SlugJuego): Nominado {
  const juego: Juego = JUEGOS[slug];
  return juego.portada
    ? { titulo: juego.titulo, portada: juego.portada, juego: slug }
    : { titulo: juego.titulo, juego: slug };
}

/** Nominación que no es un juego del catálogo: `n("Manni L. Perez", "Grand Theft Auto VI")`. */
export function n(titulo: string, detalle?: string): Nominado {
  return detalle ? { titulo, detalle } : { titulo };
}
