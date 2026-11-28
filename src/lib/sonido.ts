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

/** Ráfaga de ruido agudo: el "chas" del metal al chocar. */
function ruido(c: AudioContext, en: number, dur: number, vol: number) {
  const t = c.currentTime + en;
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const datos = buffer.getChannelData(0);
  for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
  const fuente = c.createBufferSource();
  fuente.buffer = buffer;
  const filtro = c.createBiquadFilter();
  filtro.type = "highpass";
  filtro.frequency.value = 3500;
  const gan = c.createGain();
  gan.gain.setValueAtTime(vol, t);
  gan.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  fuente.connect(filtro).connect(gan).connect(c.destination);
  fuente.start(t);
}

/** "Tic" de cada toque: corto y bajito para que 100 seguidos no cansen. */
export function tic(c: AudioContext) {
  nota(c, { tipo: "triangle", freq: 1800, en: 0, dur: 0.035, vol: 0.06 });
}

/** Un golpe de moneda contra metal: parciales inarmónicos que se apagan rápido. */
function clink(c: AudioContext, en: number, fuerza: number) {
  ruido(c, en, 0.025, 0.12 * fuerza);
  [
    [2380, 0.11, 0.28],
    [3910, 0.07, 0.2],
    [5640, 0.05, 0.14],
    [7270, 0.03, 0.09],
  ].forEach(([freq, vol, dur]) => nota(c, { tipo: "sine", freq, en, dur, vol: vol * fuerza }));
}

/** Moneda cayendo en una máquina arcade: choca, rebota dos veces y suena el "bip" de crédito. */
export function monedaArcade(c: AudioContext) {
  clink(c, 0, 1);
  clink(c, 0.12, 0.55);
  clink(c, 0.19, 0.3);
  nota(c, { tipo: "square", freq: 1047, en: 0.34, dur: 0.08, vol: 0.05 });
  nota(c, { tipo: "square", freq: 1568, en: 0.42, dur: 0.16, vol: 0.05 });
}

/** El "coin" clásico de 8 bits: dos notas cuadradas, si → mi. */
export function moneda8bit(c: AudioContext) {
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
