// El narrador de "Video con clips" (REGLA DE AISLAMIENTO: todo lo nuevo vive aquí). Genera las voces con Chatterbox
// (herramientas/chatterbox) y pide las frases a DeepSeek por OmniRoute. El panel y el servidor usan estas funciones.
// - asegurarNarracion(texto, voz): genera (si no existe) datos/narraciones/<hash>.wav a velocidad natural y da su duración.
// - narracionesDe(datos): asegura el audio de cada espacio con narración y devuelve una copia de datos con sus rutas.
// - sugerirNarracion(datos, clave?): pide a DeepSeek las frases de todos los espacios (o solo de uno).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import {spawn} from 'node:child_process';
import type {ChildProcess} from 'node:child_process';
import {DATOS, RAIZ} from './motor';
import {DatosVideoClips, guiaDe} from '../src/clips/guias';

// La carpeta de Chatterbox no va fija: cada PC lo instala donde quiere. Se decide UNA vez al cargar, en este orden:
// 1) la variable de entorno CHATTERBOX_DIR; 2) el archivo chatterbox.local.json en la raíz del proyecto ({"carpeta": "…"});
// 3) herramientas/chatterbox del proyecto (lo de siempre). De ahí salen el Python del venv, servidor.py y la carpeta de voces.
function carpetaChatterbox(): string {
  if (process.env.CHATTERBOX_DIR) return process.env.CHATTERBOX_DIR;
  try {
    const local = path.join(RAIZ, 'chatterbox.local.json');
    if (fs.existsSync(local)) {
      const obj = JSON.parse(fs.readFileSync(local, 'utf8'));
      if (typeof obj?.carpeta === 'string' && obj.carpeta.trim()) return obj.carpeta.trim();
    }
  } catch {}
  return path.join(RAIZ, 'herramientas', 'chatterbox');
}
const CHATTERBOX = carpetaChatterbox();
const VOCES_DIR = path.join(CHATTERBOX, 'voces');
const CARPETA = path.join(DATOS, 'narraciones');
const CLINICA = path.join(DATOS, 'clinica', 'clinica.json'); // el nombre de la clínica, para el narrador que le habla a los pacientes

// La voz propia de Chatterbox (sin archivo de referencia): el id que usa el modelo.
export const VOZ_DEFECTO = 'neutra';

// Las voces que puede elegir el usuario: 'neutra' (la del modelo) siempre primero y, después, cada
// herramientas/chatterbox/voces/<id>.wav. El nombre para mostrar sale del <id>.txt de al lado (su primera línea) o,
// si no hay, de los guiones del nombre (se cambian por espacios y se pone en mayúscula la primera letra).
export function vocesDisponibles(): {id: string; nombre: string}[] {
  const lista = [{id: VOZ_DEFECTO, nombre: 'Neutra'}];
  let archivos: string[] = [];
  try { archivos = fs.readdirSync(VOCES_DIR); } catch { archivos = []; }
  for (const f of archivos) {
    if (!/\.wav$/i.test(f)) continue;
    const id = f.replace(/\.wav$/i, '');
    const txt = path.join(VOCES_DIR, `${id}.txt`);
    let nombre = '';
    if (fs.existsSync(txt)) nombre = (fs.readFileSync(txt, 'utf8').split(/\r?\n/)[0] ?? '').trim();
    if (!nombre) nombre = id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
    lista.push({id, nombre});
  }
  return lista;
}

// Compatibilidad: un datos.voz viejo ('cb:mexico-2', 'es_MX-…', 'es_AR-…', o con prefijo 'cb:') se lee así: se quita
// el prefijo 'cb:' y, si la voz no está en la carpeta, se usa 'neutra'. Es EL ÚNICO lugar que decide la voz (el panel,
// en clips.js, tiene su espejo que resuelve contra la lista que le da /api/voces).
export function vozDe(datos: {voz?: string}): string {
  const id = String(datos?.voz ?? '').replace(/^cb:/, '');
  if (!id || id === VOZ_DEFECTO) return VOZ_DEFECTO;
  return vocesDisponibles().some((v) => v.id === id) ? id : VOZ_DEFECTO;
}

const sha1 = (s: string) => crypto.createHash('sha1').update(s).digest('hex');

// La duración en segundos, leída del encabezado del WAV (mono 16 bits; Chatterbox a 24 000 Hz).
function duracionWav(archivo: string): number {
  const b = fs.readFileSync(archivo);
  if (b.length < 44) return 0;
  const canales = b.readUInt16LE(22);
  const sr = b.readUInt32LE(24);
  const bits = b.readUInt16LE(34);
  const data = b.indexOf('data', 12);
  if (data < 0) return 0;
  const tam = b.readUInt32LE(data + 4);
  return tam / (sr * canales * (bits / 8));
}

// ---- Chatterbox: un proceso `servidor.py` que carga el modelo UNA vez y atiende pedidos por la
// entrada estándar, uno por línea en JSON. Los pedidos van en fila (uno a la vez) y cada promesa se resuelve por su `id`.
// Si el proceso se cae, el siguiente pedido lo vuelve a arrancar. Al cerrar el panel se cierra, y si no se usa en 10 min
// se apaga solo (la próxima voz lo vuelve a arrancar).
const PYTHON = path.join(CHATTERBOX, 'venv', 'Scripts', 'python.exe');
const SERVIDOR_CB = path.join(CHATTERBOX, 'servidor.py');

// ¿Está instalado Chatterbox en esta PC? ok si existen el Python del venv y servidor.py (en la carpeta decidida arriba).
export function chatterboxDisponible(): {ok: true} | {ok: false; motivo: string} {
  if (fs.existsSync(PYTHON) && fs.existsSync(SERVIDOR_CB)) return {ok: true};
  return {ok: false, motivo: `El narrador no está instalado en esta PC (no se encontró ${CHATTERBOX}). Ver herramientas/chatterbox/INSTALAR.md.`};
}

// Tras este tiempo sin usarse, se apaga para liberar la memoria de la tarjeta de video (la próxima voz lo arranca de nuevo).
const APAGAR_TRAS_MS = 10 * 60 * 1000;

let procCB: ChildProcess | null = null;
let listoCB = false;
let arranqueCB: Promise<void> | null = null;
let colaCB: Promise<unknown> = Promise.resolve();
let idCB = 1;
const esperaCB = new Map<number, {ok: (r: {segundos: number}) => void; mal: (e: Error) => void}>();
let apagarCB: NodeJS.Timeout | null = null;

function arrancarChatterbox(): Promise<void> {
  if (procCB && listoCB) return Promise.resolve();
  if (arranqueCB) return arranqueCB;
  arranqueCB = new Promise<void>((ok, mal) => {
    let listoVisto = false;
    let errorInicial = '';
    const p = spawn(PYTHON, [SERVIDOR_CB], {
      cwd: RAIZ,
      windowsHide: true,
      env: {...process.env, PYTHONIOENCODING: 'utf-8'},
    });
    procCB = p;
    listoCB = false;
    const rl = readline.createInterface({input: p.stdout});
    rl.on('line', (linea) => {
      let obj: any;
      try { obj = JSON.parse(linea); } catch { return; } // los avisos de las librerías (no JSON) se ignoran
      if ('listo' in obj) {
        if (obj.listo === true) { listoCB = true; listoVisto = true; ok(); }
        else errorInicial = obj.error || 'Chatterbox no arrancó';
        return;
      }
      const pend = esperaCB.get(obj.id);
      if (!pend) return;
      esperaCB.delete(obj.id);
      if (obj.ok) pend.ok({segundos: obj.segundos ?? 0});
      else pend.mal(new Error(obj.error || 'Chatterbox falló al generar la voz'));
    });
    p.stderr.on('data', () => {}); // los avisos de las librerías van a stderr
    p.on('error', (e) => { errorInicial = e.message; });
    p.on('exit', () => {
      procCB = null;
      listoCB = false;
      for (const [, pend] of esperaCB) pend.mal(new Error('Chatterbox se cerró antes de terminar la voz'));
      esperaCB.clear();
      if (!listoVisto) mal(new Error(errorInicial || 'No se pudo arrancar Chatterbox'));
    });
  });
  arranqueCB.finally(() => { arranqueCB = null; });
  return arranqueCB;
}

// Arma el apagado por inactividad: al vencer, si no hay pedidos en espera, cierra el proceso para liberar la memoria de
// la tarjeta de video. Se rearma al terminar cada pedido y se cancela al empezar uno.
function armarApagado() {
  if (apagarCB) clearTimeout(apagarCB);
  apagarCB = setTimeout(() => {
    apagarCB = null;
    if (esperaCB.size === 0) {
      console.log('Chatterbox: apagado tras 10 min sin usarse (se vuelve a cargar con la próxima voz).');
      cerrarChatterbox();
    }
  }, APAGAR_TRAS_MS);
  apagarCB.unref(); // no mantiene vivo el proceso de node
}

const cancelarApagado = () => {
  if (apagarCB) { clearTimeout(apagarCB); apagarCB = null; }
};

// Genera una frase con Chatterbox y devuelve su duración. Si el proceso no está, lo arranca (espera {"listo": true}).
function pedirChatterbox(texto: string, voz: string, archivo: string): Promise<{segundos: number}> {
  const id = idCB++;
  const tarea = async (): Promise<{segundos: number}> => {
    cancelarApagado(); // hay un pedido en curso: no apagar
    await arrancarChatterbox();
    if (!procCB || !listoCB) throw new Error('Chatterbox no está corriendo');
    return new Promise<{segundos: number}>((ok, mal) => {
      esperaCB.set(id, {ok, mal});
      procCB!.stdin!.write(JSON.stringify({id, texto, voz, salida: archivo}) + '\n', 'utf8');
    });
  };
  const resultado = colaCB.then(tarea, tarea);
  colaCB = resultado.catch(() => {}); // la fila sigue aunque un pedido falle
  resultado.then(armarApagado, armarApagado); // rearma el apagado al terminar (éxito o error)
  return resultado;
}

const cerrarChatterbox = () => { try { procCB?.kill(); } catch {} };
process.on('exit', cerrarChatterbox);

export type Narracion = {ruta: string; segundos: number; cabe: boolean};

// Siempre a velocidad natural (1.0): la voz ya no se acelera para caber en su espacio (el narrador es una pista libre,
// así que una frase larga empuja a la siguiente en vez de acortarse). `cabe` queda siempre true. La caché
// (datos/narraciones/<sha1(voz|texto|1)>.wav) funciona con el id de la voz ya resuelto por vozDe.
export async function asegurarNarracion(texto: string, voz: string, _maxSegundos?: number): Promise<Narracion> {
  const falta = chatterboxDisponible();
  if (!falta.ok) throw new Error(falta.motivo); // sin Chatterbox instalado, no se intenta arrancar
  const id = vozDe({voz}); // un voz viejo (cb:…, es_MX…) cae a 'neutra' si ya no está en la carpeta
  fs.mkdirSync(CARPETA, {recursive: true});
  const ruta = `narraciones/${sha1(`${id}|${texto}|1`)}.wav`;
  const archivo = path.join(DATOS, ruta);
  if (!fs.existsSync(archivo)) {
    try {
      await pedirChatterbox(texto, id, archivo);
    } catch (e) {
      throw new Error(`No se pudo generar la voz con Chatterbox: ${(e as Error).message}`);
    }
  }
  return {ruta, segundos: duracionWav(archivo), cabe: true};
}

// Asegura el audio de cada espacio con narración (y del cierre) y devuelve una copia de datos con las rutas.
// `avance(hecha, total)` se llama antes de cada frase (hecha empieza en 1): así el panel puede decir "frase 2 de 5".
export async function narracionesDe(datos: DatosVideoClips, avance?: (hecha: number, total: number) => void): Promise<DatosVideoClips> {
  const voz = vozDe(datos);
  const clips = {...(datos.clips ?? {})};
  const salida: DatosVideoClips = {...datos, clips};
  const total = Object.keys(clips).filter((clave) => clips[clave]?.narracion).length + (datos.cierreNarracion ? 1 : 0);
  let hecha = 0;
  for (const clave of Object.keys(clips)) {
    const c = clips[clave];
    if (c?.narracion) {
      avance?.(++hecha, total);
      const n = await asegurarNarracion(c.narracion, voz);
      clips[clave] = {...c, audio: n.ruta, audioSeg: n.segundos};
    }
  }
  if (datos.cierreNarracion) {
    avance?.(++hecha, total);
    const n = await asegurarNarracion(datos.cierreNarracion, voz);
    salida.cierreAudio = n.ruta;
    salida.cierreAudioSeg = n.segundos;
  }
  return salida;
}

const OMNIRUTE = 'http://localhost:20128/v1/chat/completions';

// Saca el JSON de una respuesta de DeepSeek, aunque venga entre comillas o en un bloque de código.
function extraerJson(s: string): any {
  const t = s.trim();
  const m = /```(?:json)?\s*([\s\S]*?)```/i.exec(t) || /\{[\s\S]*\}/.exec(t);
  return JSON.parse((m ? m[1] ?? m[0] : t).trim()); // la 2.ª expresión no tiene grupo: usa todo lo encontrado
}

// Pide a DeepSeek las frases del narrador (de todos los espacios, o solo de `clave`). Devuelve {gancho, paso1…} o {error}.
export async function sugerirNarracion(datos: DatosVideoClips, clave?: string) {
  const espacios = guiaDe(datos).espacios.filter((e) => !clave || e.clave === clave);
  const maxPalabras = (s: number) => Math.floor(s * 2.3);
  const frases = (s: string, max: number) => {
    const p = s.trim().split(/\s+/).filter(Boolean);
    return p.join(' '); // sin recortar: una frase a medias suena peor que una larga (el narrador ya no se corta)
  };

  const lineas = espacios.map((e) => {
    const c = datos.clips?.[e.clave] ?? {};
    const enPantalla = e.clave === 'cierre' ? [datos.cierreTitulo, datos.cta].filter(Boolean).join(' · ') : c.texto;
    return `- ${e.clave} (${e.nombre}, ${e.segundos} s, máximo ${maxPalabras(e.segundos)} palabras). En pantalla: "${enPantalla || '(sin texto)'}". Qué se ve: ${e.queGrabar}.`;
  });

  // El narrador le habla a los pacientes de la clínica (no a otras clínicas): su nombre sale de clinica.json.
  let nombreClinica = '';
  try { nombreClinica = (JSON.parse(fs.readFileSync(CLINICA, 'utf8'))?.nombre ?? '').trim(); } catch {}
  const clinica = nombreClinica || 'tu clínica dental';
  const sistema =
    `Eres el narrador de un video corto de ${clinica}, una clínica dental de El Salvador. Hablas de tú, cálido y ` +
    'cercano, en español neutro. Le hablas a los pacientes, no a otras clínicas: cuentas cómo los atienden, sus ' +
    'tratamientos, sus promociones y por qué agendar la cita. Te apoyas en el texto en pantalla de cada escena y en lo ' +
    'que se ve en ella (qué grabar) y lo amplías, sin repetirlo tal cual. No inventes precios, promociones, teléfonos ni ' +
    'direcciones que no estén en las escenas. El cierre invita a agendar la cita.';
  const usuario =
    `Estas son las escenas del video, con su duración, su texto en pantalla y lo que se ve. Escribe UNA frase por escena, ` +
    `sin pasarte del máximo de palabras de cada una.\n${lineas.join('\n')}\n\nResponde SOLO un JSON con una frase por ` +
    `escena, con estas claves exactas: ${JSON.stringify(espacios.map((e) => e.clave))}.`;

  let contenido: string;
  try {
    const r = await fetch(OMNIRUTE, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', Authorization: 'Bearer local'},
      body: JSON.stringify({model: 'ds/deepseek-v4-flash', stream: false, max_tokens: 1500, messages: [{role: 'system', content: sistema}, {role: 'user', content: usuario}]}),
    });
    if (!r.ok) throw new Error('sin respuesta');
    contenido = (await r.json()).choices?.[0]?.message?.content ?? '';
  } catch {
    return {error: 'Prende OmniRoute (comando omniroute) para sugerir la narración'};
  }

  let obj: any;
  try {
    obj = extraerJson(contenido);
  } catch {
    return {error: 'DeepSeek no respondió un JSON válido: inténtalo de nuevo'};
  }
  const salida: Record<string, string> = {};
  for (const e of espacios) salida[e.clave] = typeof obj[e.clave] === 'string' ? frases(obj[e.clave], maxPalabras(e.segundos)) : '';
  return salida;
}
