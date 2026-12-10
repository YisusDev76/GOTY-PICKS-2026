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

const CC = (ruta: string, nombre: string) => ({ nombre, url: `https://creativecommons.org/licenses/${ruta}/` });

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
      // Plan B si piden quitar una foto de Instagram: en su línea, poner la carátula del juego en vez de la foto
      // ("/portadas/re-requiem.webp" para Angela, "/portadas/gta6.webp" para Manni) y borrar su crédito en
      // `creditosFotos`, al final. Una foto que se reemplaza cambia de nombre (angela-sant-albano-2): las de
      // /portadas se guardan un día en caché.
      nominados: [
        n("Angela Sant'Albano", "Resident Evil Requiem", "/portadas/actores/angela-sant-albano-2.webp"),
        n("Liam McIntyre", "Marvel's Wolverine", "/portadas/actores/liam-mcintyre.webp"),
        n("Manni L. Perez", "Grand Theft Auto VI", "/portadas/actores/manni-l-perez.webp"),
        n("Patrick Gibson", "007 First Light", "/portadas/actores/patrick-gibson.webp"),
        n("Rahul Kohli", "Saros", "/portadas/actores/rahul-kohli.webp"),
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
      // Pósters oficiales recortados a 480×640 (public/portadas/adaptaciones). Mario venía muy alto (780×1753):
      // se tomó la franja de en medio, centrada en Mario.
      nominados: [
        n("Cyberpunk: Edgerunners 2", undefined, "/portadas/adaptaciones/cyberpunk-edgerunners-2.webp"),
        n("Fallout (Temporada 2)", undefined, "/portadas/adaptaciones/fallout-t2.webp"),
        n("Mortal Kombat II", undefined, "/portadas/adaptaciones/mortal-kombat-2.webp"),
        n("Resident Evil", undefined, "/portadas/adaptaciones/resident-evil.webp"),
        n("The Super Mario Galaxy Movie", undefined, "/portadas/adaptaciones/super-mario-galaxy-movie.webp"),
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
  // Fotos de Mejor Actuación (public/portadas/actores, recortadas a 480×640). Las de Wikimedia Commons tienen
  // licencia libre con crédito obligatorio; las de Angela Sant'Albano y Manni L. Perez son de su Instagram, sin
  // licencia (ver el plan B en la categoría "actuacion").
  creditosFotos: [
    {
      persona: "Angela Sant'Albano",
      autor: "su Instagram",
    },
    {
      persona: "Liam McIntyre",
      autor: "Florida Supercon",
      fuente: "https://commons.wikimedia.org/wiki/File:Liam_McIntyre_2014.jpg",
      licencia: CC("by/2.0", "CC BY 2.0"),
    },
    {
      persona: "Manni L. Perez",
      // Sin link: circulan cuentas falsas a su nombre y no hay una verificada que enlazar.
      autor: "su Instagram",
    },
    {
      persona: "Patrick Gibson",
      autor: "JaceMerlyn",
      fuente: "https://commons.wikimedia.org/wiki/File:Patrick_Gibson_at_MCM_Brum_2026_01.jpg",
      licencia: CC("by-sa/4.0", "CC BY-SA 4.0"),
    },
    {
      persona: "Rahul Kohli",
      autor: "Gage Skidmore",
      fuente: "https://commons.wikimedia.org/wiki/File:Rahul_Kohli_April_2015.jpg",
      licencia: CC("by-sa/2.0", "CC BY-SA 2.0"),
    },
  ],
} satisfies Edicion;
