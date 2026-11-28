/**
 * Sonidos del minijuego de la 404, sintetizados con Web Audio (cero archivos).
 * El AudioContext lo crea y lo desbloquea Minijuego dentro del toque, como exige iOS;
 * aquí solo se programan las notas. Este módulo se carga con import() al primer toque.
 */

type Nota = {
  tipo: OscillatorType;
  freq: number;
  /** Segundos desde ahora. */
  en: number;
  dur: number;
  vol: number;
  /** Si se da, la frecuencia se desliza hasta aquí. */
  hasta?: number;
};

function nota(c: AudioContext, { tipo, freq, en, dur, vol, hasta }: Nota) {
  const t = c.currentTime + en;
  const osc = c.createOscillator();
  const gan = c.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, t);
  if (hasta) osc.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  gan.gain.setValueAtTime(vol, t);
  gan.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gan).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** "Tic" de cada toque: corto y bajito para que 100 seguidos no cansen. */
export function tic(c: AudioContext) {
  nota(c, { tipo: "triangle", freq: 1800, en: 0, dur: 0.035, vol: 0.06 });
}

/** El "coin" clásico de 8 bits: dos notas cuadradas, si → mi. */
export function moneda(c: AudioContext) {
  nota(c, { tipo: "square", freq: 988, en: 0, dur: 0.09, vol: 0.07 });
  nota(c, { tipo: "square", freq: 1319, en: 0.08, dur: 0.4, vol: 0.07 });
}

/** Fanfarria del trofeo: arpegio do-mi-sol-do y acorde final con bajo. */
export function fanfarria(c: AudioContext) {
  [523, 659, 784, 1047].forEach((freq, i) =>
    nota(c, { tipo: "square", freq, en: i * 0.11, dur: 0.14, vol: 0.06 }),
  );
  [1047, 1319, 1568].forEach((freq) => nota(c, { tipo: "square", freq, en: 0.46, dur: 0.9, vol: 0.045 }));
  nota(c, { tipo: "triangle", freq: 262, en: 0.46, dur: 0.9, vol: 0.12 });
}
