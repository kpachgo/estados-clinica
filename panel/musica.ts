// Música de fondo sintetizada para "Video con clips": una copia del sonido de encargos/sound-modelo.js (sound.js),
// con la armonía A–E–F#m–D a 120 bpm, la misma semilla y los mismos instrumentos, pero con los tiempos sacados de la
// pieza (guias.ts) en vez de edl.js, dos buses (música y efectos) para bajar la música con el narrador, y los efectos
// que salen de los clips y los textos en vez de rec/events.json. Guarda el WAV en datos/musica/<sha1>.wav (caché).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {DATOS} from './motor';
import {DatosVideoClips, FPS_CLIPS, duracionClips, espaciosDe, programarNarracion, repartirClips} from '../src/clips/guias';
import type {PiezaProps} from '../src/Pieza'; // música: el tipo de las props de un video
import {FPS, cuadrosDe, duracionGuion, escenasDe} from '../src/video/escenas'; // música: los tiempos del guion

const CARPETA = path.join(DATOS, 'musica');
const SR = 44100; // Hz del WAV (estéreo 16 bits)
const VERSION = 1; // súbelo si cambia el algoritmo: así la caché se regenera sola
const BAJA_NARRADOR = 0.8; // 1 = no baja (se probaron 0.3, 0.45 y 1; el usuario pidió 0.8) // cuánto baja la música mientras habla el narrador (el usuario la va a ajustar probando)
const ESCALA = [69, 71, 73, 76, 78, 81, 83, 85]; // las notas de los efectos (igual que `view` en sound.js)

// Todo lo que determina el sonido, ya en segundos: sirve para la caché (sha1) y para la síntesis.
type Plan = {
  canal?: 'musica' | 'efectos';
  DUR: number;
  GANCHO: number;
  OUTRO: number;
  clipsInicios: number[]; // el segundo en que entra cada clip a partir del 2.º (el whoosh termina ahí)
  textos: number[]; // los segundos de las notas al entrar cada texto
  cierre: number[]; // los segundos de las notas del cierre (titular y botón)
  ventanas: {inicio: number; fin: number}[]; // cuándo habla el narrador (para bajar la música)
  golpes?: number[]; // música: segundos de notas suaves (los saltos del botón en Resaltar)
};

const planDe = (datos: DatosVideoClips): Plan => {
  const DUR = duracionClips(datos) / FPS_CLIPS;
  const espacios = espaciosDe(datos);
  const gancho = espacios.find((e) => e.clave === 'gancho');
  const espCierre = espacios.find((e) => e.clave === 'cierre');
  const GANCHO = gancho ? (gancho.inicio + gancho.dur) / FPS_CLIPS : 3.7;
  const OUTRO = espCierre ? espCierre.inicio / FPS_CLIPS : DUR - 3;

  // Los efectos salen de la pista de video y de los textos (no hay rec/events.json aquí).
  const clipsInicios = repartirClips(datos).clips.slice(1).map((c) => c.inicio);
  const textos: number[] = [];
  for (const esp of espacios) {
    if (esp.clave === 'cierre') continue;
    if (datos.clips?.[esp.clave]?.texto) textos.push(esp.inicio / FPS_CLIPS + 0.2); // el en={0.2} de EspacioTexto
  }
  const cierre = [OUTRO + 0.5, OUTRO + 0.9]; // el titular entra a los 0.5 y el botón a los 0.9 del cierre

  // Las ventanas del narrador (la pista libre de programarNarracion), en segundos.
  const ventanas = programarNarracion(datos).frases.map((f) => ({inicio: f.inicioC / FPS_CLIPS, fin: (f.inicioC + f.durC) / FPS_CLIPS}));

  return {DUR, GANCHO, OUTRO, clipsInicios, textos, cierre, ventanas};
};

const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// Un bus de audio: estéreo seco + un envío mono al reverb. La música y los efectos van por buses separados, así la
// curva del narrador solo se aplica a la música (su envío al reverb también, antes de mezclarlos).
type Bus = {l: Float32Array; r: Float32Array; wet: Float32Array};

function add(b: Bus, t0: number, len: number, fn: (t: number) => number, gain: number, pan = 0, send = 0) {
  const N = b.l.length; // el largo del bus (Float32Array del tamaño del video)
  const s0 = Math.floor(t0 * SR), n = Math.floor(len * SR);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4), gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < n && s0 + i < N; i++) {
    if (s0 + i < 0) continue;
    const v = fn(i / SR);
    b.l[s0 + i] += v * gl;
    b.r[s0 + i] += v * gr;
    b.wet[s0 + i] += v * gain * send;
  }
}

const env = (t: number, a: number, d: number) => Math.min(1, t / a) * Math.exp(-t / d);

// pad: sierras suaves desafinadas, con ataque lento.
function pad(b: Bus, t0: number, len: number, notes: number[], g: number) {
  notes.forEach((m, k) => {
    const f = midi(m);
    add(b, t0, len + 1.2, (t) => {
      const a = Math.min(1, t / 0.6) * (t > len ? Math.exp(-(t - len) / 0.4) : 1);
      let v = 0;
      for (const d of [-0.12, 0.12]) {
        const ff = f * Math.pow(2, d / 12);
        v += Math.sin(2 * Math.PI * ff * t) + 0.25 * Math.sin(4 * Math.PI * ff * t) + 0.08 * Math.sin(6 * Math.PI * ff * t);
      }
      return v * a * 0.5;
    }, g, (k - 1.5) * 0.35, 0.6);
  });
}
const pluck = (f: number, d = 0.35) => (t: number) =>
  env(t, 0.004, d) * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t / 0.08));
const kick = (t: number) =>
  Math.sin(2 * Math.PI * (48 * t + 60 * 0.03 * (1 - Math.exp(-t / 0.03)))) * Math.exp(-t / 0.22);
function hat() {
  let x1 = 0;
  return (t: number) => {
    const x = rnd();
    const v = x - x1;
    x1 = x;
    return v * Math.exp(-t / 0.03);
  };
}
function whoosh(len: number, up = true) {
  let lp = 0, bp = 0;
  return (t: number) => {
    const p = t / len, fc = up ? 300 + 3200 * p * p : 3500 - 3200 * p;
    const f = 2 * Math.sin((Math.PI * fc) / SR), x = rnd();
    lp += f * bp;
    const hp = x - lp - 0.7 * bp;
    bp += f * hp;
    return bp * Math.sin(Math.PI * Math.min(1, p)) ** 2;
  };
}

// ---- armonía: A mayor, un acorde por compás (2 s a 120 bpm): A E F#m D ----
const CH: Record<string, number[]> = {A: [57, 61, 64, 69], E: [56, 59, 64, 68], Fm: [54, 57, 61, 66], D: [50, 57, 62, 66]};
const BASS: Record<string, number> = {A: 45, E: 40, Fm: 42, D: 38};
const prog = ['A', 'E', 'Fm', 'D'];
const chordAt = (t: number) => prog[Math.floor(t / 2) % 4];

// Schroeder (4 peines + 2 paso-todo), un solo espacio compartido.
function reverb(x: Float32Array, N: number): Float32Array {
  const combs = [1116, 1188, 1277, 1356].map((d) => ({d, b: new Float32Array(d), i: 0, lp: 0}));
  const aps = [556, 441].map((d) => ({d, b: new Float32Array(d), i: 0}));
  const out = new Float32Array(N);
  for (let n = 0; n < N; n++) {
    let s = 0;
    for (const c of combs) { const y = c.b[c.i]; c.lp = y * 0.6 + c.lp * 0.4; c.b[c.i] = x[n] + c.lp * 0.82; c.i = (c.i + 1) % c.d; s += y; }
    s *= 0.25;
    for (const a of aps) { const y = a.b[a.i]; const v = -0.5 * s + y; a.b[a.i] = s + 0.5 * y; a.i = (a.i + 1) % a.d; s = v; }
    out[n] = s;
  }
  return out;
}

// Sintetiza todo el WAV y devuelve el Buffer listo para escribir. Copia de sound.js, con la música y los efectos en
// buses separados y la curva del narrador aplicada a la música (y a su envío al reverb) antes de sumar.
function sintetizar(p: Plan): Buffer {
  seed = 7; // la misma semilla en cada llamada: la misma pieza suena igual
  const N = Math.round(SR * p.DUR);
  const musica: Bus = {l: new Float32Array(N), r: new Float32Array(N), wet: new Float32Array(N)};
  const efectos: Bus = {l: new Float32Array(N), r: new Float32Array(N), wet: new Float32Array(N)};

  // ---- música ----
  for (let b = 0; b * 2 < p.OUTRO; b++) pad(musica, b * 2, Math.min(2, p.OUTRO - b * 2), CH[chordAt(b * 2)], b < 2 ? 0.05 : 0.042);
  // Gancho: solo el arpegio; el ritmo empieza cuando termina el gancho (GANCHO).
  for (let t = 0.5; t < p.OUTRO - 1e-6; t += 0.25) {
    const c = chordAt(t), step = Math.round((t % 2) / 0.25), notes = CH[c];
    const arp = [0, 2, 1, 3, 2, 1, 3, 2];
    add(musica, t, 0.5, pluck(midi(notes[arp[step]] + 12), 0.22), t < p.GANCHO ? 0.035 : 0.045, step % 2 ? 0.35 : -0.35, 0.35);
    if (t < p.GANCHO + 0.05) continue;
    if (step % 2 === 0) add(musica, t, 0.45, kick, 0.3, 0, 0);
    if (step % 2 === 1) add(musica, t, 0.06, hat(), 0.016, 0.25, 0.05);
    if (step === 0 || step === 3 || step === 6) add(musica, t, 0.42, (tt) => env(tt, 0.01, 0.25) * (Math.sin(2 * Math.PI * midi(BASS[c]) * tt) + 0.2 * Math.sin(4 * Math.PI * midi(BASS[c]) * tt)), 0.12, 0, 0);
  }
  add(p.canal ? efectos : musica, p.GANCHO - 1.3, 1.3, whoosh(1.3, true), 0.05, 0, 0.3); // sube hacia el final del gancho
  // Cierre: el acorde de A add9 que resuena, el bombo, el pad y el whoosh. Si el cierre dura poco, se acorta el acorde.
  const acordeLen = Math.min(3, p.DUR - p.OUTRO);
  [45, 52, 57, 61, 64, 71].forEach((m, k) => add(musica, p.OUTRO, acordeLen, (t) => env(t, 0.01, 1.6) * Math.sin(2 * Math.PI * midi(m) * t) * (t > acordeLen - 0.4 ? 1 - (t - (acordeLen - 0.4)) / 0.4 : 1), 0.06, (k - 2.5) * 0.25, 0.7));
  add(musica, p.OUTRO, 0.6, kick, 0.3);
  pad(musica, p.OUTRO, 2.6, [45, 57, 64, 69], 0.05);
  add(p.canal ? efectos : musica, p.OUTRO - 0.5, 0.6, whoosh(0.6, true), 0.045, 0, 0.3);

  // ---- efectos (no bajan con el narrador) ----
  for (const ini of p.clipsInicios) add(efectos, ini - 0.5, 0.5, whoosh(0.5, true), 0.03, 0, 0.3); // whoosh al cambiar de clip
  let k = 0;
  for (const t of p.textos) add(efectos, t, 0.8, pluck(midi(ESCALA[k++ % ESCALA.length] + 12), 0.3), 0.04, 0, 0.5); // nota al entrar cada texto
  for (const t of p.cierre) add(efectos, t, 0.8, pluck(midi(ESCALA[k++ % ESCALA.length] + 12), 0.3), 0.04, 0, 0.5); // titular y botón
  for (const t of p.golpes ?? []) add(efectos, t, 0.8, pluck(midi(ESCALA[k++ % ESCALA.length] + 12), 0.3), 0.025, 0, 0.5); // música: nota suave en los saltos

  // La curva del narrador: la música baja a BAJA_NARRADOR mientras suena una frase, con rampas suaves.
  const rampaBaja = Math.round(SR * 0.15), rampaSube = Math.round(SR * 0.3);
  const curva = new Float32Array(N).fill(1);
  for (const w of p.ventanas) {
    const a = Math.max(0, Math.floor(w.inicio * SR)), b = Math.min(N, Math.floor(w.fin * SR));
    for (let n = a, m = Math.min(N, a + rampaBaja); n < m; n++) curva[n] = 1 - (1 - BAJA_NARRADOR) * ((n - a) / rampaBaja);
    for (let n = a + rampaBaja; n < b; n++) curva[n] = BAJA_NARRADOR;
    for (let n = b, m = Math.min(N, b + rampaSube); n < m; n++) curva[n] = BAJA_NARRADOR + (1 - BAJA_NARRADOR) * ((n - b) / rampaSube);
  }

  // Para regular cada pista de Variaciones por separado, aislarla antes de la reverberación.
  if (p.canal) {
    const silenciar = p.canal === 'musica' ? efectos : musica;
    for (const canal of [silenciar.l, silenciar.r, silenciar.wet]) canal.fill(0);
  }

  // ---- reverb: la música (ya con su curva) y los efectos comparten el mismo espacio ----
  const wet = new Float32Array(N);
  for (let n = 0; n < N; n++) wet[n] = musica.wet[n] * curva[n] + efectos.wet[n];
  const rv = reverb(wet, N);

  // ---- máster: suma, corte suave de agudos, saturación, normalizar, fundidos ----
  const L = new Float32Array(N), R = new Float32Array(N);
  let peak = 0, hl = 0, hr = 0;
  for (let n = 0; n < N; n++) {
    let l = musica.l[n] * curva[n] + efectos.l[n] + rv[n] * 0.35;
    let r = musica.r[n] * curva[n] + efectos.r[n] + rv[(n + 331) % N] * 0.35;
    hl += 0.35 * (l - hl);
    hr += 0.35 * (r - hr);
    l = 0.6 * hl + 0.4 * l;
    r = 0.6 * hr + 0.4 * r;
    L[n] = Math.tanh(l * 1.4);
    R[n] = Math.tanh(r * 1.4);
    peak = Math.max(peak, Math.abs(L[n]), Math.abs(R[n]));
  }
  const g = 0.89 / peak, buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let n = 0; n < N; n++) {
    const f = Math.min(1, n / (SR * 0.02)) * Math.min(1, (N - n) / (SR * 0.3));
    buf.writeInt16LE(Math.round(L[n] * g * f * 32767), 44 + n * 4);
    buf.writeInt16LE(Math.round(R[n] * g * f * 32767), 46 + n * 4);
  }
  return buf;
}

// Asegura la música de fondo (o null si el usuario la quitó). La caché (datos/musica/<sha1>.wav) depende de todo lo que
// cambia el sonido: la duración, el gancho, el cierre, los inicios de los clips, los tiempos de los textos y del
// narrador, y BAJA_NARRADOR. Se escribe en `.tmp` y se renombra, como los demás archivos del proyecto.
export function asegurarMusica(datos: DatosVideoClips): {ruta: string} | null {
  if (datos.musica === 'no') return null;
  return asegurar(planDe(datos));
}

// Escribe (o reusa de la caché) el WAV de un plan: mismo sha1 de siempre (VERSION + el plan completo).
function asegurar(p: Plan): {ruta: string} {
  const sha = crypto.createHash('sha1').update(JSON.stringify({VERSION, ...p})).digest('hex');
  const ruta = `musica/${sha}.wav`;
  const archivo = path.join(DATOS, ruta);
  if (fs.existsSync(archivo)) return {ruta};
  fs.mkdirSync(CARPETA, {recursive: true});
  const tmp = archivo + '.tmp';
  fs.writeFileSync(tmp, sintetizar(p));
  fs.renameSync(tmp, archivo);
  return {ruta};
}

// ---- música de "Resaltar" y "Guion completo" (no VideoClips, que tiene la suya) ----
// La casilla "🎵 Con música y efectos" de la ventana del video: arma el plan con los tiempos de la pieza y llama a la
// misma síntesis. Resaltar usa las partes de siempre (PAPELES); el guion, sus escenas (src/video/escenas.ts).
export function asegurarMusicaVideo(props: Pick<PiezaProps, 'modo' | 'datos' | 'cuenta'> & Partial<Pick<PiezaProps, 'plantilla'>>, canal?: Plan['canal']): {ruta: string} {
  const p = props.modo === 'guion' ? planGuion(props.datos, props.cuenta, props.plantilla) : planResaltar();
  // En comerciales de dos escenas el cierre empieza justo donde terminaría el gancho.
  // Dar entrada al ritmo antes de la transición y reservar el remate para el último tramo.
  if (props.modo === 'guion' && p.GANCHO === p.OUTRO) {
    p.GANCHO = 1.95;
    p.OUTRO = p.DUR - 2;
  }
  return asegurar({...p, canal});
}

const RESALTAR_DUR = 12; // DURACION_RESALTAR / FPS (src/video/Video.tsx)

// Resaltar: el ritmo entra cuando ya aparecieron el título y el precio (GANCHO 2.6); el acorde final suena en los
// últimos 3 s; una nota al entrar cada parte (PAPELES: logo, encabezado, promo, precio y botón) y una nota suave en los
// saltos del botón (7.5 y 11). El whoosh del final del gancho ya lo pone la síntesis.
function planResaltar(): Plan {
  return {
    DUR: RESALTAR_DUR,
    GANCHO: 2.6,
    OUTRO: RESALTAR_DUR - 3,
    clipsInicios: [],
    textos: [0.3, 0.7, 1.3, 2.6, 3.6], // los `en` de logo, encabezado, promo, precio y botón (PAPELES)
    cierre: [],
    ventanas: [],
    golpes: [7.5, 11], // PAPELES.boton.saltos
  };
}

// Guion completo: el gancho termina con la 1.ª escena y el cierre empieza con la última; un whoosh al entrar cada
// escena desde la 2.ª y una nota 0.3 s después del inicio de cada una; en el cierre, titular y botón a +0.5 y +0.9.
function planGuion(datos: Record<string, any>, cuenta?: number, plantilla?: string): Plan {
  const escenas = cuadrosDe(escenasDe(datos, cuenta, plantilla), FPS);
  const DUR = duracionGuion(datos, FPS, cuenta, plantilla) / FPS;
  const primera = escenas[0];
  const ultima = escenas[escenas.length - 1];
  const OUTRO = ultima ? ultima.desde / FPS : DUR - 3;
  return {
    DUR,
    GANCHO: primera ? (primera.desde + primera.dur) / FPS : 3,
    OUTRO,
    clipsInicios: escenas.slice(1).map((e) => e.desde / FPS), // whoosh al entrar cada escena desde la 2.ª
    textos: escenas.map((e) => e.desde / FPS + 0.3), // la nota de su texto principal
    cierre: [OUTRO + 0.5, OUTRO + 0.9], // titular y botón, como en los clips
    ventanas: [],
  };
}
