-- Chuleta de ganadores · The Game Awards 2026
-- Generada desde src/data/ediciones/2026.ts (orden congelado desde la v1.0).
--
-- Respaldo de /admin: en Supabase > SQL Editor, quita el "-- " de la línea del ganador, selecciónala
-- y dale Run (Ctrl+Enter corre solo lo seleccionado). Cada línea es un upsert: si te equivocas, corre la
-- del ganador correcto y la reemplaza. Los números son posiciones (categoría, nominado), contando desde 0.
--
-- El sitio solo muestra ganadores desde el inicio del pre-show (2026-12-10T16:00:00-08:00).

-- 0 · Mejor Actuación (Best Performance)
-- insert into public.ganadores (categoria, nominado) values (0, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Angela Sant'Albano (Resident Evil Requiem)
-- insert into public.ganadores (categoria, nominado) values (0, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Liam McIntyre (Marvel's Wolverine)
-- insert into public.ganadores (categoria, nominado) values (0, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Manni L. Perez (Grand Theft Auto VI)
-- insert into public.ganadores (categoria, nominado) values (0, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Patrick Gibson (007 First Light)
-- insert into public.ganadores (categoria, nominado) values (0, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Rahul Kohli (Saros)

-- 1 · Mejor Juego Continuo (Best Ongoing Game)
-- insert into public.ganadores (categoria, nominado) values (1, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- ARC Raiders
-- insert into public.ganadores (categoria, nominado) values (1, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Final Fantasy XIV
-- insert into public.ganadores (categoria, nominado) values (1, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Fortnite
-- insert into public.ganadores (categoria, nominado) values (1, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- No Man's Sky
-- insert into public.ganadores (categoria, nominado) values (1, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- The Witcher 3: Wild Hunt

-- 2 · Mejor Juego Móvil (Best Mobile Game)
-- insert into public.ganadores (categoria, nominado) values (2, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Arknights: Endfield
-- insert into public.ganadores (categoria, nominado) values (2, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Monster Hunter Outlanders
-- insert into public.ganadores (categoria, nominado) values (2, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Neverness to Everness
-- insert into public.ganadores (categoria, nominado) values (2, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Pokémon Champions
-- insert into public.ganadores (categoria, nominado) values (2, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Where Winds Meet

-- 3 · Mejor Dirección de Arte (Best Art Direction)
-- insert into public.ganadores (categoria, nominado) values (3, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Control Resonant
-- insert into public.ganadores (categoria, nominado) values (3, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Grand Theft Auto VI
-- insert into public.ganadores (categoria, nominado) values (3, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Mouse: P.I. for Hire
-- insert into public.ganadores (categoria, nominado) values (3, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Phantom Blade Zero
-- insert into public.ganadores (categoria, nominado) values (3, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- The Legend of Zelda: Ocarina of Time

-- 4 · Mejor Banda Sonora (Best Score and Music)
-- insert into public.ganadores (categoria, nominado) values (4, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Ace Combat 8: Wings of Theve
-- insert into public.ganadores (categoria, nominado) values (4, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Grand Theft Auto VI
-- insert into public.ganadores (categoria, nominado) values (4, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Mixtape
-- insert into public.ganadores (categoria, nominado) values (4, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Phantom Blade Zero
-- insert into public.ganadores (categoria, nominado) values (4, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- The Legend of Zelda: Ocarina of Time

-- 5 · Mejor Diseño de Audio (Best Audio Design)
-- insert into public.ganadores (categoria, nominado) values (5, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Ace Combat 8: Wings of Theve
-- insert into public.ganadores (categoria, nominado) values (5, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Control Resonant
-- insert into public.ganadores (categoria, nominado) values (5, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Grand Theft Auto VI
-- insert into public.ganadores (categoria, nominado) values (5, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Resident Evil Requiem
-- insert into public.ganadores (categoria, nominado) values (5, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Star Wars: Galactic Racer

-- 6 · Mejor Adaptación (Best Adaptation)
-- insert into public.ganadores (categoria, nominado) values (6, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Cyberpunk: Edgerunners 2
-- insert into public.ganadores (categoria, nominado) values (6, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Fallout (Temporada 2)
-- insert into public.ganadores (categoria, nominado) values (6, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Mortal Kombat II
-- insert into public.ganadores (categoria, nominado) values (6, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Resident Evil
-- insert into public.ganadores (categoria, nominado) values (6, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- The Super Mario Galaxy Movie

-- 7 · Mejor Apoyo a la Comunidad (Best Community Support)
-- insert into public.ganadores (categoria, nominado) values (7, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Crimson Desert
-- insert into public.ganadores (categoria, nominado) values (7, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Helldivers 2
-- insert into public.ganadores (categoria, nominado) values (7, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- No Man's Sky
-- insert into public.ganadores (categoria, nominado) values (7, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- The Witcher 3: Wild Hunt
-- insert into public.ganadores (categoria, nominado) values (7, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Warframe

-- 8 · Mejor Narrativa (Best Narrative)
-- insert into public.ganadores (categoria, nominado) values (8, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- 007 First Light
-- insert into public.ganadores (categoria, nominado) values (8, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Control Resonant
-- insert into public.ganadores (categoria, nominado) values (8, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Grand Theft Auto VI
-- insert into public.ganadores (categoria, nominado) values (8, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Resident Evil Requiem
-- insert into public.ganadores (categoria, nominado) values (8, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- The Blood of Dawnwalker

-- 9 · Juego de Impacto (Games for Impact)
-- insert into public.ganadores (categoria, nominado) values (9, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Big Walk
-- insert into public.ganadores (categoria, nominado) values (9, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Cairn
-- insert into public.ganadores (categoria, nominado) values (9, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Forever Ago
-- insert into public.ganadores (categoria, nominado) values (9, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Life Is Strange: Reunion
-- insert into public.ganadores (categoria, nominado) values (9, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Lily's World XD
-- insert into public.ganadores (categoria, nominado) values (9, 5) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Mixtape

-- 10 · Mejor Multijugador (Best Multiplayer)
-- insert into public.ganadores (categoria, nominado) values (10, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Big Walk
-- insert into public.ganadores (categoria, nominado) values (10, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Call of Duty: Modern Warfare 4
-- insert into public.ganadores (categoria, nominado) values (10, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Gears of War: E-Day
-- insert into public.ganadores (categoria, nominado) values (10, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Marathon
-- insert into public.ganadores (categoria, nominado) values (10, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Meccha Chameleon
-- insert into public.ganadores (categoria, nominado) values (10, 5) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Orbitals

-- 11 · Mejor Creación de Usuarios (Best User Creation)
-- insert into public.ganadores (categoria, nominado) values (11, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- A Dream of Silence: Revamped (Baldur's Gate 3)
-- insert into public.ganadores (categoria, nominado) values (11, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Create Aeronautics (Minecraft)
-- insert into public.ganadores (categoria, nominado) values (11, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Nopixel V (Grand Theft Auto Online)
-- insert into public.ganadores (categoria, nominado) values (11, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Star Wars Droid Tycoon (Fortnite)
-- insert into public.ganadores (categoria, nominado) values (11, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- TTK (Roblox)

-- 12 · Mejor Debut Indie (Best Debut Indie Game)
-- insert into public.ganadores (categoria, nominado) values (12, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Dressmaker
-- insert into public.ganadores (categoria, nominado) values (12, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Esoteric Ebb
-- insert into public.ganadores (categoria, nominado) values (12, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Orbitals
-- insert into public.ganadores (categoria, nominado) values (12, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Replaced
-- insert into public.ganadores (categoria, nominado) values (12, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Silver Pines

-- 13 · Mejor Juego Independiente (Best Independent Game)
-- insert into public.ganadores (categoria, nominado) values (13, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Big Walk
-- insert into public.ganadores (categoria, nominado) values (13, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Cairn
-- insert into public.ganadores (categoria, nominado) values (13, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Denshattack!
-- insert into public.ganadores (categoria, nominado) values (13, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Mewgenics
-- insert into public.ganadores (categoria, nominado) values (13, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Mina the Hollower

-- 14 · Mejor Juego VR / AR (Best VR / AR)
-- insert into public.ganadores (categoria, nominado) values (14, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Forefront
-- insert into public.ganadores (categoria, nominado) values (14, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Into the Radius 2
-- insert into public.ganadores (categoria, nominado) values (14, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Little Nightmares VR: Altered Echoes
-- insert into public.ganadores (categoria, nominado) values (14, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Teenage Mutant Ninja Turtles: Empire City
-- insert into public.ganadores (categoria, nominado) values (14, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Thief VR: Legacy of Shadow

-- 15 · Creador de Contenido del Año (Content Creator of the Year)
-- insert into public.ganadores (categoria, nominado) values (15, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- CDawg
-- insert into public.ganadores (categoria, nominado) values (15, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Cellbit
-- insert into public.ganadores (categoria, nominado) values (15, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- IShowSpeed
-- insert into public.ganadores (categoria, nominado) values (15, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- LilSimsie
-- insert into public.ganadores (categoria, nominado) values (15, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- OhnePixel

-- 16 · Juego Más Esperado (Most Anticipated Game)
-- insert into public.ganadores (categoria, nominado) values (16, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Fable
-- insert into public.ganadores (categoria, nominado) values (16, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Final Fantasy VII Revelation
-- insert into public.ganadores (categoria, nominado) values (16, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- God of War Laufey
-- insert into public.ganadores (categoria, nominado) values (16, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Resident Evil Veronica
-- insert into public.ganadores (categoria, nominado) values (16, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- The Witcher 4

-- 17 · Mejor Acción / Aventura (Best Action / Adventure)
-- insert into public.ganadores (categoria, nominado) values (17, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- 007 First Light
-- insert into public.ganadores (categoria, nominado) values (17, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Control Resonant
-- insert into public.ganadores (categoria, nominado) values (17, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Grand Theft Auto VI
-- insert into public.ganadores (categoria, nominado) values (17, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Pragmata
-- insert into public.ganadores (categoria, nominado) values (17, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Resident Evil Requiem
-- insert into public.ganadores (categoria, nominado) values (17, 5) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- The Legend of Zelda: Ocarina of Time

-- 18 · Mejor RPG (Best Role Playing)
-- insert into public.ganadores (categoria, nominado) values (18, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Final Fantasy Resonance
-- insert into public.ganadores (categoria, nominado) values (18, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Fire Emblem: Fortune's Weave
-- insert into public.ganadores (categoria, nominado) values (18, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Monster Hunter Stories 3: Twisted Reflection
-- insert into public.ganadores (categoria, nominado) values (18, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- The Blood of Dawnwalker
-- insert into public.ganadores (categoria, nominado) values (18, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Trails in the Sky 2nd Chapter

-- 19 · Mejor Juego de Pelea (Best Fighting)
-- insert into public.ganadores (categoria, nominado) values (19, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- 2XKO
-- insert into public.ganadores (categoria, nominado) values (19, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Avatar Legends: The Fighting Game
-- insert into public.ganadores (categoria, nominado) values (19, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Invincible VS
-- insert into public.ganadores (categoria, nominado) values (19, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Marvel Tōkon: Fighting Souls
-- insert into public.ganadores (categoria, nominado) values (19, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- My Hero Academia: All's Justice

-- 20 · Mejor Juego de Acción (Best Action Game)
-- insert into public.ganadores (categoria, nominado) values (20, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Ace Combat 8: Wings of Theve
-- insert into public.ganadores (categoria, nominado) values (20, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Gears of War: E-Day
-- insert into public.ganadores (categoria, nominado) values (20, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Onimusha: Way of the Sword
-- insert into public.ganadores (categoria, nominado) values (20, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Phantom Blade Zero
-- insert into public.ganadores (categoria, nominado) values (20, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Saros

-- 21 · Innovación en Accesibilidad (Innovation in Accessibility)
-- insert into public.ganadores (categoria, nominado) values (21, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Assassin's Creed Black Flag Resynced
-- insert into public.ganadores (categoria, nominado) values (21, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Forza Horizon 6
-- insert into public.ganadores (categoria, nominado) values (21, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Gears of War: E-Day
-- insert into public.ganadores (categoria, nominado) values (21, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Marvel's Wolverine
-- insert into public.ganadores (categoria, nominado) values (21, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Rhythm Heaven Groove

-- 22 · Mejor Juego Familiar (Best Family)
-- insert into public.ganadores (categoria, nominado) values (22, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Big Walk
-- insert into public.ganadores (categoria, nominado) values (22, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- LEGO Batman: Legacy of the Dark Knight
-- insert into public.ganadores (categoria, nominado) values (22, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Nintendo Switch Sports Resort
-- insert into public.ganadores (categoria, nominado) values (22, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Pokémon Pokopia
-- insert into public.ganadores (categoria, nominado) values (22, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Yoshi and the Mysterious Book

-- 23 · Mejor Simulación / Estrategia (Best Sim / Strategy)
-- insert into public.ganadores (categoria, nominado) values (23, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Mewgenics
-- insert into public.ganadores (categoria, nominado) values (23, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Planet Zoo 2
-- insert into public.ganadores (categoria, nominado) values (23, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Pokémon Pokopia
-- insert into public.ganadores (categoria, nominado) values (23, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Slay the Spire 2
-- insert into public.ganadores (categoria, nominado) values (23, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Star Wars Zero Company

-- 24 · Mejor Deportes / Carreras (Best Sports / Racing)
-- insert into public.ganadores (categoria, nominado) values (24, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- EA Sports FC 27
-- insert into public.ganadores (categoria, nominado) values (24, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Forza Horizon 6
-- insert into public.ganadores (categoria, nominado) values (24, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Nintendo Switch Sports Resort
-- insert into public.ganadores (categoria, nominado) values (24, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Screamer
-- insert into public.ganadores (categoria, nominado) values (24, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Star Wars: Galactic Racer

-- 25 · Mejor Juego de Esports (Best Esports Game)
-- insert into public.ganadores (categoria, nominado) values (25, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Counter-Strike 2
-- insert into public.ganadores (categoria, nominado) values (25, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Dota 2
-- insert into public.ganadores (categoria, nominado) values (25, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- League of Legends
-- insert into public.ganadores (categoria, nominado) values (25, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Mobile Legends: Bang Bang
-- insert into public.ganadores (categoria, nominado) values (25, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Valorant

-- 26 · Mejor Atleta de Esports (Best Esports Athlete)
-- insert into public.ganadores (categoria, nominado) values (26, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Chovy (Gen.G)
-- insert into public.ganadores (categoria, nominado) values (26, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Donk (Team Spirit)
-- insert into public.ganadores (categoria, nominado) values (26, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Erde (LOUD)
-- insert into public.ganadores (categoria, nominado) values (26, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Yatoro (Team Spirit)
-- insert into public.ganadores (categoria, nominado) values (26, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- ZywOo (Team Vitality)

-- 27 · Mejor Equipo de Esports (Best Esports Team)
-- insert into public.ganadores (categoria, nominado) values (27, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Gen.G (League of Legends)
-- insert into public.ganadores (categoria, nominado) values (27, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- LOUD (Valorant)
-- insert into public.ganadores (categoria, nominado) values (27, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Team Falcons (Counter-Strike 2)
-- insert into public.ganadores (categoria, nominado) values (27, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Team Falcons (Rocket League)
-- insert into public.ganadores (categoria, nominado) values (27, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Team Spirit (Dota 2)
-- insert into public.ganadores (categoria, nominado) values (27, 5) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Team Vitality (Counter-Strike 2)

-- 28 · Mejor Dirección (Best Game Direction)
-- insert into public.ganadores (categoria, nominado) values (28, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Control Resonant
-- insert into public.ganadores (categoria, nominado) values (28, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Grand Theft Auto VI
-- insert into public.ganadores (categoria, nominado) values (28, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Phantom Blade Zero
-- insert into public.ganadores (categoria, nominado) values (28, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Pragmata
-- insert into public.ganadores (categoria, nominado) values (28, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Resident Evil Requiem

-- 29 · Juego del Año (Game of the Year)
-- insert into public.ganadores (categoria, nominado) values (29, 0) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- 007 First Light
-- insert into public.ganadores (categoria, nominado) values (29, 1) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Control Resonant
-- insert into public.ganadores (categoria, nominado) values (29, 2) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Grand Theft Auto VI
-- insert into public.ganadores (categoria, nominado) values (29, 3) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Phantom Blade Zero
-- insert into public.ganadores (categoria, nominado) values (29, 4) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- Resident Evil Requiem
-- insert into public.ganadores (categoria, nominado) values (29, 5) on conflict (categoria) do update set nominado = excluded.nominado, anunciado_en = now(); -- The Legend of Zelda: Ocarina of Time

-- Ver lo cargado:
-- select categoria, nominado, anunciado_en from public.ganadores order by anunciado_en;

-- Al terminar el ensayo (8–9 dic), borrar los ganadores falsos:
-- delete from public.ganadores;
