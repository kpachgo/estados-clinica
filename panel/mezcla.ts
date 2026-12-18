// Variaciones: mezclar una vez y usar el mismo WAV en la escucha previa y en la exportación.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {DATOS, RAIZ} from './motor';
import {pedirSonido, RequiereGeneracion} from './narracion';
import {asegurarMusicaVideo} from './musica';
import {cuadrosDe, escenasDe, FPS} from '../src/video/escenas';
import type {AudioGuion} from '../src/video/voz-guion';
import type {BandaEleven, Mezcla, propsDeVideo} from '../src/lib/calendario';

type Video = ReturnType<typeof propsDeVideo>;
type Anterior = Exclude<BandaEleven, Mezcla>;
const estilos = {
  calida: 'Warm reassuring modern acoustic pop, felt piano and soft muted guitar',
  expectativa: 'Elegant anticipation, airy synth pulses, bright plucked notes, gentle uplifting reveal',
  elegante: 'Elegant minimal piano and strings, refined and spacious with a subtle pulse',
  alegre: 'Sunny commercial pop, playful muted guitar, gentle hand claps and a catchy beat',
  dinamica: 'Confident upbeat contemporary pop, light percussion, crisp bass and optimistic chords',
};
const SR = 44100;
const hash = (datos: unknown) => crypto.createHash('sha1').update(JSON.stringify(datos)).digest('hex');
const ffmpegLocal = path.join(RAIZ, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const ejecutar = promisify(execFile);

export function validarBanda(banda: BandaEleven | undefined): BandaEleven | undefined {
  if (banda == null) return;
  if (typeof banda !== 'object') throw new Error('Revisa el audio seleccionado.');
  if ('origen' in banda) {
    const {origen, pista, efecto, musica, efectos, voz} = banda;
    if (!['local', 'eleven'].includes(origen) || ![musica, efectos, voz].every(n => Number.isInteger(n) && n >= 0 && n <= 100)) {
      throw new Error('Revisa el origen y los volúmenes del audio.');
    }
    if (origen === 'eleven') {
      const lista = bibliotecaAudio();
      if (!lista.some(x => x.id === pista && x.tipo === 'pista')) throw new Error('Elige una pista de la biblioteca.');
      if (efecto !== '' && !lista.some(x => x.id === efecto && x.tipo === 'efecto')) throw new Error('Elige un efecto disponible.');
    }
    return {origen, pista: origen === 'local' ? '' : pista, efecto: origen === 'local' ? '' : efecto, musica, efectos, voz};
  }
  if (!Object.prototype.hasOwnProperty.call(estilos, banda.estilo) || !Number.isInteger(banda.variante) || banda.variante < 1 || banda.variante > 99) {
    throw new Error('Elige el estilo y la versión de la música.');
  }
  return {estilo: banda.estilo, variante: banda.variante};
}

export function plan(p: Video) {
  if (p.modo === 'resaltar') return {duracion: 12, cambios: [2.6, 9]};
  const escenas = cuadrosDe(escenasDe(p.datos, p.cuenta, p.plantilla), FPS);
  return {
    duracion: escenas.reduce((s, e) => s + e.dur, 0) / FPS,
    cambios: escenas.slice(1).map((e) => e.desde / FPS),
  };
}

function pedidos(p: Video, banda: {estilo: keyof typeof estilos; variante: number}) {
  const {duracion, cambios} = plan(p);
  const musica = {
    model_id: 'music_v1', force_instrumental: true, music_length_ms: Math.round(duracion * 1000),
    prompt: estilos[banda.estilo] + '. Short instrumental commercial underscore for spoken narration. ' +
      'Start immediately, soft steady pulse, restrained melody, no vocals, no sudden volume changes. ' +
      'Subtle accents at ' + cambios.join(', ') + ' seconds. Resolve gently in the last second.',
  };
  const efecto = {model_id: 'eleven_text_to_sound_v2', duration_seconds: 0.8,
    text: efectos.suave};
  // ElevenLabs cierra la pista ~3 s antes y deja silencio: se piden 5 s de sobra que la mezcla corta.
  // El nombre sale del pedido sin la sobra, para que las pistas ya generadas se sigan encontrando.
  const conSobra = {...musica, music_length_ms: musica.music_length_ms + 5000};
  return [
    {tipo: 'music' as const, cuerpo: conSobra, ruta: 'musica/el-' + hash([musica, banda.variante]) + '.mp3'},
    // Reutilizar un único efecto en las transiciones y entre versiones.
    {tipo: 'sound-generation' as const, cuerpo: efecto, ruta: 'musica/el-' + hash(efecto) + '.mp3'},
  ] as const;
}

export function faltantes(p: Video, banda?: BandaEleven) {
  if (!banda || 'origen' in banda) return [];
  return pedidos(p, banda).filter((x) => !fs.existsSync(path.join(DATOS, x.ruta)))
    .map((x) => x.tipo === 'music' ? 'música instrumental de ' + plan(p).duracion + ' s' : 'un efecto de 0,8 s');
}

const efectos = {
  suave: 'One soft airy transition whoosh with a delicate bright shimmer, clean commercial sound design, no voice or music.',
  destello: 'Single elegant sparkling chime, short glassy twinkle with a gentle tail, no voice or music.',
  impacto: 'Short modern rounded bass impact with a clean soft click, polished commercial, no voice or music.',
  burbuja: 'One light cheerful bubble pop, bright and crisp, no voice or music.',
};
const carpeta = path.join(DATOS, 'musica');
const efectoAnterior = 'el-' + hash({model_id: 'eleven_text_to_sound_v2', duration_seconds: 0.8, text: efectos.suave}) + '.mp3';

export function bibliotecaAudio() {
  if (!fs.existsSync(carpeta)) return [];
  return fs.readdirSync(carpeta).flatMap(id => {
    const partes = /^el-(pista|efecto)-([a-z]+)-(\d+)-(\d+)-[a-f0-9]{8}\.mp3$/.exec(id);
    if (!partes && !/^el-[a-f0-9]{40}\.mp3$/.test(id)) return [];
    const tipo = partes?.[1] ?? (id === efectoAnterior ? 'efecto' : 'pista');
    const estilo = partes?.[2] ?? (tipo === 'efecto' ? 'suave' : 'guardada');
    const segundos = partes ? Number(partes[3]) / 1000 : undefined;
    const fecha = partes ? Number(partes[4]) : fs.statSync(path.join(carpeta, id)).mtimeMs;
    return [{id, tipo, estilo, segundos, fecha}];
  }).sort((a, b) => b.fecha - a.fecha);
}

export function seleccionAnterior(p: Video, banda: Anterior): Mezcla {
  const [fondo, fx] = pedidos(p, banda);
  return {origen: 'eleven', pista: path.basename(fondo.ruta), efecto: path.basename(fx.ruta), musica: 75, efectos: 50, voz: 85};
}

export async function crearAudio(p: Video, tipo: 'pista' | 'efecto', estilo: string) {
  if (!['pista', 'efecto'].includes(tipo) || typeof estilo !== 'string' ||
      !Object.prototype.hasOwnProperty.call(tipo === 'pista' ? estilos : efectos, estilo)) {
    throw new Error('Elige un estilo disponible.');
  }
  const [musica, sonido] = pedidos(p, {estilo: tipo === 'pista' ? estilo as keyof typeof estilos : 'expectativa', variante: 1});
  const pedido = tipo === 'pista' ? musica : {...sonido, cuerpo: {...sonido.cuerpo, text: efectos[estilo as keyof typeof efectos]}};
  const ms = tipo === 'pista' ? Math.round(plan(p).duracion * 1000) : 800;
  const id = ['el', tipo, estilo, ms, Date.now(), crypto.randomBytes(4).toString('hex')].join('-') + '.mp3';
  fs.mkdirSync(carpeta, {recursive: true});
  await obtener({...pedido, ruta: 'musica/' + id}, true);
  return id;
}

const pendientes = new Map<string, Promise<void>>();
async function obtener(pedido: ReturnType<typeof pedidos>[number], autorizar: boolean) {
  const {ruta, tipo, cuerpo} = pedido;
  const archivo = path.join(DATOS, ruta);
  if (fs.existsSync(archivo)) return;
  if (!autorizar) throw new RequiereGeneracion('Primero genera y escucha la mezcla de ElevenLabs.');
  const guardar = async () => {
    const audio = await pedirSonido(tipo, cuerpo);
    if (audio.length < 512 || !(audio.toString('ascii', 0, 3) === 'ID3' || (audio[0] === 255 && (audio[1] & 224) === 224))) {
      throw new Error('ElevenLabs no devolvió un MP3 válido.');
    }
    fs.writeFileSync(archivo + '.tmp', audio);
    fs.renameSync(archivo + '.tmp', archivo);
  };
  if (!pendientes.has(ruta)) pendientes.set(ruta, guardar().finally(() => pendientes.delete(ruta)));
  return pendientes.get(ruta);
}

// Decodificar localmente con el FFmpeg de Remotion. Todas las fuentes quedan a 44,1 kHz estéreo.
async function leer(ruta: string, duracion: number) {
  const {stdout} = await ejecutar(fs.existsSync(ffmpegLocal) ? ffmpegLocal : 'ffmpeg', [
    '-v', 'error', '-i', path.join(DATOS, ruta), '-t', String(duracion),
    '-ar', String(SR), '-ac', '2', '-c:a', 'pcm_s16le', '-f', 'wav', 'pipe:1',
  ], {encoding: 'buffer', maxBuffer: 12_000_000, windowsHide: true, timeout: 30000})
    .catch(() => { throw new Error('No se pudo leer el audio. Revisa la instalación de FFmpeg de Remotion.'); });
  const data = stdout.indexOf('data', 12);
  if (data < 0 || stdout.length <= data + 8) throw new Error('El audio está vacío.');
  const muestras = new Float32Array(Math.floor((stdout.length - data - 8) / 2));
  for (let i = 0; i < muestras.length; i++) muestras[i] = stdout.readInt16LE(data + 8 + 2 * i) / 32768;
  return muestras;
}

// Nivel de los tramos activos de 100 ms. Los silencios al inicio y al final no inflan la ganancia.
function ganancia(audio: Float32Array, objetivo: number) {
  const niveles: number[] = [];
  const bloque = SR / 5;
  for (let i = 0; i < audio.length; i += bloque) {
    let suma = 0;
    const fin = Math.min(i + bloque, audio.length);
    for (let n = i; n < fin; n++) suma += audio[n] ** 2;
    const rms = Math.sqrt(suma / (fin - i));
    if (rms > 0.001) niveles.push(rms);
  }
  niveles.sort((a, b) => a - b);
  if (!niveles.length) throw new Error('Una de las pistas no contiene sonido.');
  return Math.min(6, objetivo / niveles[Math.floor(niveles.length * 0.75)]);
}

function sumar(salida: Float32Array, audio: Float32Array, inicio: number, nivel: number) {
  const offset = Math.round(inicio * SR) * 2;
  const g = ganancia(audio, nivel);
  for (let i = 0; i < audio.length && i + offset < salida.length; i++) salida[i + offset] += audio[i] * g;
}

export function nivelFondo(t: number, voces: AudioGuion[]) {
  let volumen = 1;
  for (const pista of voces) {
    const inicio = pista.inicio / FPS;
    const fin = inicio + pista.dur / FPS;
    const x = Math.min(1, Math.max(0, (inicio - t) / 0.45, (t - fin) / 0.85));
    volumen = Math.min(volumen, 0.55 + 0.45 * x * x * (3 - 2 * x));
  }
  return volumen;
}

// Filtro de Robert Bristow-Johnson (Audio EQ Cookbook) sobre audio estéreo intercalado.
function filtro(audio: Float32Array, tipo: 'graves' | 'campana', f: number, q: number, db = 0) {
  const w = 2 * Math.PI * f / SR, cos = Math.cos(w), alfa = Math.sin(w) / (2 * q), A = 10 ** (db / 40);
  const [b0, b1, b2, a0, a1, a2] = tipo === 'graves'
    ? [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2, 1 + alfa, -2 * cos, 1 - alfa]
    : [1 + alfa * A, -2 * cos, 1 - alfa * A, 1 + alfa / A, -2 * cos, 1 - alfa / A];
  for (let c = 0; c < 2; c++) {
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = c; i < audio.length; i += 2) {
      const x = audio[i], y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1; x1 = x; y2 = y1; y1 = y; audio[i] = y;
    }
  }
}

// ponytail: reverb Schroeder (4 peines + 2 pasa-todo) para que voz y música suenen en la misma sala;
// una respuesta al impulso real si se queda corta.
function reverb(audio: Float32Array, cuanto: number) {
  for (let c = 0; c < 2; c++) {
    const n = audio.length / 2, desfase = c * 23, sala = new Float32Array(n);
    for (const d of [1116, 1188, 1277, 1356]) {
      const buf = new Float32Array(d + desfase);
      let filtrado = 0;
      for (let i = 0; i < n; i++) {
        const j = i % buf.length, y = buf[j];
        filtrado = y * 0.7 + filtrado * 0.3; // la cola pierde agudos, como en una sala real
        buf[j] = audio[2 * i + c] + filtrado * 0.72;
        sala[i] += y / 4;
      }
    }
    for (const d of [556, 441]) {
      const buf = new Float32Array(d + desfase);
      for (let i = 0; i < n; i++) {
        const j = i % buf.length, b = buf[j], x = sala[i];
        buf[j] = x + b * 0.5;
        sala[i] = b - x;
      }
    }
    for (let i = 0; i < n; i++) audio[2 * i + c] += sala[i] * cuanto;
  }
}

function wav(audio: Float32Array) {
  const b = Buffer.alloc(44 + audio.length * 2);
  b.write('RIFF');
  b.writeUInt32LE(b.length - 8, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 4, 28);
  b.writeUInt16LE(4, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(b.length - 44, 40);
  let pico = 0;
  for (const valor of audio) pico = Math.max(pico, Math.abs(valor));
  const g = Math.min(1, 0.92 / pico);
  for (let i = 0; i < audio.length; i++) b.writeInt16LE(Math.round(audio[i] * g * 32767), 44 + i * 2);
  return b;
}

export async function mezclaVideo(p: Video, banda?: BandaEleven, autorizar = false) {
  const {duracion, cambios} = plan(p);
  const voces = banda && 'origen' in banda && banda.voz === 0 ? [] : p.audioGuion || [];
  fs.mkdirSync(path.join(DATOS, 'musica'), {recursive: true});
  const ajuste = banda && 'origen' in banda ? banda : undefined;
  const local = !banda || ajuste?.origen === 'local';
  const fuentes = banda && !('origen' in banda) ? pedidos(p, banda) : [];
  for (const pedido of fuentes) await obtener(pedido, autorizar);
  const fondo = ajuste?.pista ? 'musica/' + ajuste.pista : fuentes[0]?.ruta || asegurarMusicaVideo(p, local ? 'musica' : undefined).ruta;
  const efecto = local ? asegurarMusicaVideo(p, 'efectos').ruta : ajuste?.efecto ? 'musica/' + ajuste.efecto : fuentes[1]?.ruta;
  const ruta = 'musica/mezcla-' + hash([3, fondo, efecto, duracion, cambios, voces, ajuste]) + '.wav';
  const archivo = path.join(DATOS, ruta);
  if (fs.existsSync(archivo)) return ruta;
  const musica = await leer(fondo, duracion);
  filtro(musica, 'campana', 2500, 0.7, -5); // deja libre la zona de 1–4 kHz donde se entiende la voz
  const salida = new Float32Array(Math.round(duracion * SR) * 2);
  const g = ganancia(musica, voces.length ? 0.075 : 0.14) * ((ajuste?.musica ?? 75) / 75);
  // Repetir las pistas cortas con un fundido cruzado de 250 ms. El MP3 original se conserva.
  const cruce = musica.length < salida.length ? Math.min(SR / 2, Math.floor(musica.length / 4) * 2) : 0;
  for (let i = 0, j = 0; i < salida.length; i += 2, j += 2) {
    if (j >= musica.length) j = cruce;
    const t = i / (2 * SR);
    const nivel = g * nivelFondo(t, voces) * Math.min(1, t / 0.08, (duracion - t) / 0.45);
    const k = j - (musica.length - cruce);
    for (let c = 0; c < 2; c++) {
      const muestra = k < 0 ? musica[j + c] : musica[j + c] * (1 - k / cruce) + musica[k + c] * k / cruce;
      salida[i + c] = muestra * nivel;
    }
  }
  if (efecto) {
    const sonido = await leer(efecto, local ? duracion : 0.8);
    const nivel = (local ? (voces.length ? 0.022 : 0.042) : (voces.length ? 0.045 : 0.085)) * ((ajuste?.efectos ?? 50) / 50);
    if (local) sumar(salida, sonido, 0, nivel);
    else for (const t of cambios) sumar(salida, sonido, t - 0.65, nivel);
  }
  for (const voz of voces) {
    const audio = await leer(voz.ruta, duracion);
    filtro(audio, 'graves', 80, 0.707); // sin golpes ni retumbe de menos de 80 Hz
    sumar(salida, audio, voz.inicio / FPS, 0.17 * ((ajuste?.voz ?? 85) / 85));
  }
  reverb(salida, 0.1);
  fs.writeFileSync(archivo + '.tmp', wav(salida));
  fs.renameSync(archivo + '.tmp', archivo);
  return ruta;
}
