/**
 * Nominados oficiales de The Game Awards 2026 (anunciados el 17 de noviembre de 2026).
 *
 * Fuentes cruzadas:
 *  - https://gameinformer.com/2026/11/17/here-are-the-nominees-for-the-game-awards-2026
 *  - https://www.theouterhaven.net/the-game-awards-2026-nominees-full-list/
 *
 * ⚠️ IMPORTANTE: el ORDEN de las categorías y de los nominados se usa para codificar
 * las boletas en la URL (ver src/lib/picks.ts). Una vez publicada la app, no reordenes:
 * el link de quien ya compartió su boleta mostraría otros juegos. Para agregar algo,
 * hazlo siempre AL FINAL de la lista. Pasada la gala, este archivo queda congelado.
 *
 * Orden de las categorías: el del video de nominaciones, con Juego del Año al final
 * (revisado el 26 de noviembre de 2026). Las 5 y Las 10 salen en este mismo orden.
 *
 * `j("slug")` = un juego del catálogo (src/data/juegos.ts, ahí van las portadas).
 * `n("texto", "detalle")` = lo que no es un juego: actores, creadores, equipos, películas, mods.
 */
import { j, n } from "../juegos";
import type { Edicion } from "../tipos";

export const EDICION_2026 = {
  anio: 2026,
  nombre: "The Game Awards 2026",
  fechaCeremonia: "2026-12-10",
  // Hora oficial (thegameawards.com, revisada el 3 dic 2026): 10 dic, 18:30–22:00 CDMX = 16:30 PT, con el
  // pre-show "Opening Act" al inicio. Se deja media hora antes a propósito: cierra las participaciones y abre
  // el puntaje.
  inicioPreshow: "2026-12-10T16:00:00-08:00",
  inicioTransmision: "2026-12-10T16:30:00-08:00",
  categorias: [
    {
      id: "actuacion",
      nombre: "Mejor Actuación",
      nombreOriginal: "Best Performance",
      principal: 8,
      nominados: [
        n("Angela Sant'Albano", "Resident Evil Requiem"),
        n("Liam McIntyre", "Marvel's Wolverine"),
        n("Manni L. Perez", "Grand Theft Auto VI"),
        n("Patrick Gibson", "007 First Light"),
        n("Rahul Kohli", "Saros"),
      ],
    },
    {
      id: "continuo",
      nombre: "Mejor Juego Continuo",
      nombreOriginal: "Best Ongoing Game",
      nominados: [
        j("arc-raiders"),
        j("ff14"),
        j("fortnite"),
        j("no-mans-sky"),
        j("witcher-3"),
      ],
    },
    {
      id: "movil",
      nombre: "Mejor Juego Móvil",
      nombreOriginal: "Best Mobile Game",
      nominados: [
        j("arknights-endfield"),
        j("mh-outlanders"),
        j("neverness-to-everness"),
        j("pokemon-champions"),
        j("where-winds-meet"),
      ],
    },
    {
      id: "arte",
      nombre: "Mejor Dirección de Arte",
      nombreOriginal: "Best Art Direction",
      principal: 7,
      nominados: [
        j("control-resonant"),
        j("gta6"),
        j("mouse-pi-for-hire"),
        j("phantom-blade-zero"),
        j("zelda-ocarina"),
      ],
    },
    {
      id: "musica",
      nombre: "Mejor Banda Sonora",
      nombreOriginal: "Best Score and Music",
      principal: 5,
      nominados: [
        j("ace-combat-8"),
        j("gta6"),
        j("mixtape"),
        j("phantom-blade-zero"),
        j("zelda-ocarina"),
      ],
    },
    {
      id: "audio",
      nombre: "Mejor Diseño de Audio",
      nombreOriginal: "Best Audio Design",
      nominados: [
        j("ace-combat-8"),
        j("control-resonant"),
        j("gta6"),
        j("re-requiem"),
        j("star-wars-galactic-racer"),
      ],
    },
    {
      id: "adaptacion",
      nombre: "Mejor Adaptación",
      nombreOriginal: "Best Adaptation",
      nominados: [
        n("Cyberpunk: Edgerunners 2"),
        n("Fallout (Temporada 2)"),
        n("Mortal Kombat II"),
        n("Resident Evil"),
        n("The Super Mario Galaxy Movie"),
      ],
    },
    {
      id: "comunidad",
      nombre: "Mejor Apoyo a la Comunidad",
      nombreOriginal: "Best Community Support",
      nominados: [
        j("crimson-desert"),
        j("helldivers-2"),
        j("no-mans-sky"),
        j("witcher-3"),
        j("warframe"),
      ],
    },
    {
      id: "narrativa",
      nombre: "Mejor Narrativa",
      nombreOriginal: "Best Narrative",
      principal: 3,
      nominados: [
        j("007-first-light"),
        j("control-resonant"),
        j("gta6"),
        j("re-requiem"),
        j("blood-of-dawnwalker"),
      ],
    },
    {
      id: "impacto",
      nombre: "Juego de Impacto",
      nombreOriginal: "Games for Impact",
      nominados: [
        j("big-walk"),
        j("cairn"),
        j("forever-ago"),
        j("life-is-strange-reunion"),
        j("lilys-world-xd"),
        j("mixtape"),
      ],
    },
    {
      id: "multijugador",
      nombre: "Mejor Multijugador",
      nombreOriginal: "Best Multiplayer",
      nominados: [
        j("big-walk"),
        j("cod-mw4"),
        j("gears-e-day"),
        j("marathon"),
        j("meccha-chameleon"),
        j("orbitals"),
      ],
    },
    {
      id: "creacion",
      nombre: "Mejor Creación de Usuarios",
      nombreOriginal: "Best User Creation",
      nominados: [
        n("A Dream of Silence: Revamped", "Baldur's Gate 3"),
        n("Create Aeronautics", "Minecraft"),
        n("Nopixel V", "Grand Theft Auto Online"),
        n("Star Wars Droid Tycoon", "Fortnite"),
        n("TTK", "Roblox"),
      ],
    },
    {
      id: "indie-debut",
      nombre: "Mejor Debut Indie",
      nombreOriginal: "Best Debut Indie Game",
      nominados: [
        j("dressmaker"),
        j("esoteric-ebb"),
        j("orbitals"),
        j("replaced"),
        j("silver-pines"),
      ],
    },
    {
      id: "indie",
      nombre: "Mejor Juego Independiente",
      nombreOriginal: "Best Independent Game",
      principal: 9,
      nominados: [
        j("big-walk"),
        j("cairn"),
        j("denshattack"),
        j("mewgenics"),
        j("mina-the-hollower"),
      ],
    },
    {
      id: "vr",
      nombre: "Mejor Juego VR / AR",
      nombreOriginal: "Best VR / AR",
      nominados: [
        j("forefront"),
        j("into-the-radius-2"),
        j("little-nightmares-vr"),
        j("tmnt-empire-city"),
        j("thief-vr"),
      ],
    },
    {
      id: "creador",
      nombre: "Creador de Contenido del Año",
      nombreOriginal: "Content Creator of the Year",
      nominados: [
        n("CDawg"),
        n("Cellbit"),
        n("IShowSpeed"),
        n("LilSimsie"),
        n("OhnePixel"),
      ],
    },
    {
      id: "anticipado",
      nombre: "Juego Más Esperado",
      nombreOriginal: "Most Anticipated Game",
      principal: 4,
      nominados: [
        j("fable"),
        j("ff7-revelation"),
        j("god-of-war-laufey"),
        j("re-veronica"),
        j("witcher-4"),
      ],
    },
    {
      id: "accion-aventura",
      nombre: "Mejor Acción / Aventura",
      nombreOriginal: "Best Action / Adventure",
      principal: 2,
      nominados: [
        j("007-first-light"),
        j("control-resonant"),
        j("gta6"),
        j("pragmata"),
        j("re-requiem"),
        j("zelda-ocarina"),
      ],
    },
    {
      id: "rpg",
      nombre: "Mejor RPG",
      nombreOriginal: "Best Role Playing",
      nominados: [
        j("ff-resonance"),
        j("fire-emblem-fortunes-weave"),
        j("mh-stories-3"),
        j("blood-of-dawnwalker"),
        j("trails-in-the-sky-2"),
      ],
    },
    {
      id: "pelea",
      nombre: "Mejor Juego de Pelea",
      nombreOriginal: "Best Fighting",
      nominados: [
        j("2xko"),
        j("avatar-legends"),
        j("invincible-vs"),
        j("marvel-tokon"),
        j("mha-alls-justice"),
      ],
    },
    {
      id: "accion",
      nombre: "Mejor Juego de Acción",
      nombreOriginal: "Best Action Game",
      principal: 10,
      nominados: [
        j("ace-combat-8"),
        j("gears-e-day"),
        j("onimusha"),
        j("phantom-blade-zero"),
        j("saros"),
      ],
    },
    {
      id: "accesibilidad",
      nombre: "Innovación en Accesibilidad",
      nombreOriginal: "Innovation in Accessibility",
      nominados: [
        j("ac-black-flag-resynced"),
        j("forza-horizon-6"),
        j("gears-e-day"),
        j("marvels-wolverine"),
        j("rhythm-heaven-groove"),
      ],
    },
    {
      id: "familiar",
      nombre: "Mejor Juego Familiar",
      nombreOriginal: "Best Family",
      nominados: [
        j("big-walk"),
        j("lego-batman-legacy"),
        j("switch-sports-resort"),
        j("pokemon-pokopia"),
        j("yoshi-mysterious-book"),
      ],
    },
    {
      id: "estrategia",
      nombre: "Mejor Simulación / Estrategia",
      nombreOriginal: "Best Sim / Strategy",
      nominados: [
        j("mewgenics"),
        j("planet-zoo-2"),
        j("pokemon-pokopia"),
        j("slay-the-spire-2"),
        j("star-wars-zero-company"),
      ],
    },
    {
      id: "deportes",
      nombre: "Mejor Deportes / Carreras",
      nombreOriginal: "Best Sports / Racing",
      nominados: [
        j("ea-fc-27"),
        j("forza-horizon-6"),
        j("switch-sports-resort"),
        j("screamer"),
        j("star-wars-galactic-racer"),
      ],
    },
    {
      id: "esports-juego",
      nombre: "Mejor Juego de Esports",
      nombreOriginal: "Best Esports Game",
      nominados: [
        j("cs2"),
        j("dota-2"),
        j("lol"),
        j("mlbb"),
        j("valorant"),
      ],
    },
    {
      id: "esports-atleta",
      nombre: "Mejor Atleta de Esports",
      nombreOriginal: "Best Esports Athlete",
      nominados: [
        n("Chovy", "Gen.G"),
        n("Donk", "Team Spirit"),
        n("Erde", "LOUD"),
        n("Yatoro", "Team Spirit"),
        n("ZywOo", "Team Vitality"),
      ],
    },
    {
      id: "esports-equipo",
      nombre: "Mejor Equipo de Esports",
      nombreOriginal: "Best Esports Team",
      nominados: [
        n("Gen.G", "League of Legends"),
        n("LOUD", "Valorant"),
        n("Team Falcons", "Counter-Strike 2"),
        n("Team Falcons", "Rocket League"),
        n("Team Spirit", "Dota 2"),
        n("Team Vitality", "Counter-Strike 2"),
      ],
    },
    {
      id: "direccion",
      nombre: "Mejor Dirección",
      nombreOriginal: "Best Game Direction",
      principal: 6,
      nominados: [
        j("control-resonant"),
        j("gta6"),
        j("phantom-blade-zero"),
        j("pragmata"),
        j("re-requiem"),
      ],
    },
    {
      id: "goty",
      nombre: "Juego del Año",
      nombreOriginal: "Game of the Year",
      principal: 1,
      nominados: [
        j("007-first-light"),
        j("control-resonant"),
        j("gta6"),
        j("phantom-blade-zero"),
        j("re-requiem"),
        j("zelda-ocarina"),
      ],
    },
  ],
} satisfies Edicion;
