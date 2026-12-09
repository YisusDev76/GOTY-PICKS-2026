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
  "007-first-light": { titulo: "007 First Light", portada: "/portadas/007-first-light.webp" },
  "2xko": { titulo: "2XKO", portada: "/portadas/2xko.webp" },
  "ac-black-flag-resynced": { titulo: "Assassin's Creed Black Flag Resynced", portada: "/portadas/ac-black-flag-resynced.webp" },
  "ace-combat-8": { titulo: "Ace Combat 8: Wings of Theve", portada: "/portadas/ace-combat-8.webp" },
  "arc-raiders": { titulo: "ARC Raiders", portada: "/portadas/arc-raiders.webp" },
  "arknights-endfield": { titulo: "Arknights: Endfield", portada: "/portadas/arknights-endfield.webp" },
  "avatar-legends": { titulo: "Avatar Legends: The Fighting Game", portada: "/portadas/avatar-legends.webp" },
  "big-walk": { titulo: "Big Walk", portada: "/portadas/big-walk.webp" },
  "blood-of-dawnwalker": { titulo: "The Blood of Dawnwalker", portada: "/portadas/blood-of-dawnwalker.webp" },
  cairn: { titulo: "Cairn", portada: "/portadas/cairn.webp" },
  "cod-mw4": { titulo: "Call of Duty: Modern Warfare 4", portada: "/portadas/cod-mw4.webp" },
  "control-resonant": { titulo: "Control Resonant", portada: "/portadas/control-resonant.webp" },
  "crimson-desert": { titulo: "Crimson Desert", portada: "/portadas/crimson-desert.webp" },
  cs2: { titulo: "Counter-Strike 2", portada: "/portadas/cs2.webp" },
  denshattack: { titulo: "Denshattack!", portada: "/portadas/denshattack.webp" },
  "dota-2": { titulo: "Dota 2", portada: "/portadas/dota-2.webp" },
  dressmaker: { titulo: "Dressmaker", portada: "/portadas/dressmaker.webp" },
  "ea-fc-27": { titulo: "EA Sports FC 27", portada: "/portadas/ea-fc-27.webp" },
  "esoteric-ebb": { titulo: "Esoteric Ebb", portada: "/portadas/esoteric-ebb.webp" },
  fable: { titulo: "Fable", portada: "/portadas/fable.webp" },
  "ff-resonance": { titulo: "Final Fantasy Resonance", portada: "/portadas/ff-resonance.webp" },
  "ff7-revelation": { titulo: "Final Fantasy VII Revelation", portada: "/portadas/ff7-revelation.webp" },
  ff14: { titulo: "Final Fantasy XIV", portada: "/portadas/ff14.webp" },
  "fire-emblem-fortunes-weave": { titulo: "Fire Emblem: Fortune's Weave", portada: "/portadas/fire-emblem-fortunes-weave.webp" },
  forefront: { titulo: "Forefront", portada: "/portadas/forefront.webp" },
  "forever-ago": { titulo: "Forever Ago", portada: "/portadas/forever-ago.webp" },
  fortnite: { titulo: "Fortnite", portada: "/portadas/fortnite.webp" },
  "forza-horizon-6": { titulo: "Forza Horizon 6", portada: "/portadas/forza-horizon-6.webp" },
  "gears-e-day": { titulo: "Gears of War: E-Day", portada: "/portadas/gears-e-day.webp" },
  "god-of-war-laufey": { titulo: "God of War Laufey", portada: "/portadas/god-of-war-laufey.webp" },
  gta6: { titulo: "Grand Theft Auto VI", portada: "/portadas/gta6.webp" },
  "helldivers-2": { titulo: "Helldivers 2", portada: "/portadas/helldivers-2.webp" },
  "into-the-radius-2": { titulo: "Into the Radius 2", portada: "/portadas/into-the-radius-2.webp" },
  "invincible-vs": { titulo: "Invincible VS", portada: "/portadas/invincible-vs.webp" },
  lol: { titulo: "League of Legends", portada: "/portadas/lol.webp" },
  "lego-batman-legacy": { titulo: "LEGO Batman: Legacy of the Dark Knight", portada: "/portadas/lego-batman-legacy.webp" },
  "life-is-strange-reunion": { titulo: "Life Is Strange: Reunion", portada: "/portadas/life-is-strange-reunion.webp" },
  "lilys-world-xd": { titulo: "Lily's World XD", portada: "/portadas/lilys-world-xd.webp" },
  "little-nightmares-vr": { titulo: "Little Nightmares VR: Altered Echoes", portada: "/portadas/little-nightmares-vr.webp" },
  marathon: { titulo: "Marathon", portada: "/portadas/marathon.webp" },
  "marvel-tokon": { titulo: "Marvel Tōkon: Fighting Souls", portada: "/portadas/marvel-tokon.webp" },
  "marvels-wolverine": { titulo: "Marvel's Wolverine", portada: "/portadas/marvels-wolverine.webp" },
  "meccha-chameleon": { titulo: "Meccha Chameleon", portada: "/portadas/meccha-chameleon.webp" },
  mewgenics: { titulo: "Mewgenics", portada: "/portadas/mewgenics.webp" },
  "mh-outlanders": { titulo: "Monster Hunter Outlanders", portada: "/portadas/mh-outlanders.webp" },
  "mh-stories-3": { titulo: "Monster Hunter Stories 3: Twisted Reflection", portada: "/portadas/mh-stories-3.webp" },
  "mha-alls-justice": { titulo: "My Hero Academia: All's Justice", portada: "/portadas/mha-alls-justice.webp" },
  "mina-the-hollower": { titulo: "Mina the Hollower", portada: "/portadas/mina-the-hollower.webp" },
  mixtape: { titulo: "Mixtape", portada: "/portadas/mixtape.webp" },
  mlbb: { titulo: "Mobile Legends: Bang Bang", portada: "/portadas/mlbb.webp" },
  "mouse-pi-for-hire": { titulo: "Mouse: P.I. for Hire", portada: "/portadas/mouse-pi-for-hire.webp" },
  "neverness-to-everness": { titulo: "Neverness to Everness", portada: "/portadas/neverness-to-everness.webp" },
  "no-mans-sky": { titulo: "No Man's Sky", portada: "/portadas/no-mans-sky.webp" },
  onimusha: { titulo: "Onimusha: Way of the Sword", portada: "/portadas/onimusha.webp" },
  orbitals: { titulo: "Orbitals", portada: "/portadas/orbitals.webp" },
  "phantom-blade-zero": { titulo: "Phantom Blade Zero", portada: "/portadas/phantom-blade-zero.webp" },
  "planet-zoo-2": { titulo: "Planet Zoo 2", portada: "/portadas/planet-zoo-2.webp" },
  "pokemon-champions": { titulo: "Pokémon Champions", portada: "/portadas/pokemon-champions.webp" },
  "pokemon-pokopia": { titulo: "Pokémon Pokopia", portada: "/portadas/pokemon-pokopia.webp" },
  pragmata: { titulo: "Pragmata", portada: "/portadas/pragmata.webp" },
  "re-requiem": { titulo: "Resident Evil Requiem", portada: "/portadas/re-requiem.webp" },
  "re-veronica": { titulo: "Resident Evil Veronica", portada: "/portadas/re-veronica.webp" },
  replaced: { titulo: "Replaced", portada: "/portadas/replaced.webp" },
  "rhythm-heaven-groove": { titulo: "Rhythm Heaven Groove", portada: "/portadas/rhythm-heaven-groove.webp" },
  saros: { titulo: "Saros", portada: "/portadas/saros.webp" },
  screamer: { titulo: "Screamer", portada: "/portadas/screamer.webp" },
  "silver-pines": { titulo: "Silver Pines", portada: "/portadas/silver-pines.webp" },
  "slay-the-spire-2": { titulo: "Slay the Spire 2", portada: "/portadas/slay-the-spire-2.webp" },
  "star-wars-galactic-racer": { titulo: "Star Wars: Galactic Racer", portada: "/portadas/star-wars-galactic-racer.webp" },
  "star-wars-zero-company": { titulo: "Star Wars Zero Company", portada: "/portadas/star-wars-zero-company.webp" },
  "switch-sports-resort": { titulo: "Nintendo Switch Sports Resort", portada: "/portadas/switch-sports-resort.webp" },
  "thief-vr": { titulo: "Thief VR: Legacy of Shadow", portada: "/portadas/thief-vr.webp" },
  "tmnt-empire-city": { titulo: "Teenage Mutant Ninja Turtles: Empire City", portada: "/portadas/tmnt-empire-city.webp" },
  "trails-in-the-sky-2": { titulo: "Trails in the Sky 2nd Chapter", portada: "/portadas/trails-in-the-sky-2.webp" },
  valorant: { titulo: "Valorant", portada: "/portadas/valorant.webp" },
  warframe: { titulo: "Warframe", portada: "/portadas/warframe.webp" },
  "where-winds-meet": { titulo: "Where Winds Meet", portada: "/portadas/where-winds-meet.webp" },
  "witcher-3": { titulo: "The Witcher 3: Wild Hunt", portada: "/portadas/witcher-3.webp" },
  "witcher-4": { titulo: "The Witcher 4", portada: "/portadas/witcher-4.webp" },
  "yoshi-mysterious-book": { titulo: "Yoshi and the Mysterious Book", portada: "/portadas/yoshi-mysterious-book.webp" },
  "zelda-ocarina": { titulo: "The Legend of Zelda: Ocarina of Time", portada: "/portadas/zelda-ocarina.webp" },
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

/**
 * Nominación que no es un juego del catálogo: `n("Manni L. Perez", "Grand Theft Auto VI")`.
 * La foto es opcional (ruta en /public, 480×640): si lleva una, su crédito va en `CREDITOS_FOTOS` de la edición.
 */
export function n(titulo: string, detalle?: string, portada?: string): Nominado {
  return { titulo, ...(detalle && { detalle }), ...(portada && { portada }) };
}
