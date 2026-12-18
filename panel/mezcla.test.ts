// npx tsx panel/mezcla.test.ts. No usa la cuenta ni los archivos de ninguna empresa.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

async function prueba(tmp: string) {
  const empresa = require('./empresa');
  require.cache[require.resolve('./empresa')]!.exports = {...empresa, datosDe: () => tmp};
  process.env.ELEVENLABS_API_KEY = 'prueba';
  const llamadas: string[] = [];
  global.fetch = async (url, opciones) => {
    const solicitud = JSON.parse(String(opciones?.body));
    const musica = String(url).includes('/v1/music?');
    llamadas.push(musica ? 'musica' : 'efecto');
    if (musica) {
      assert.equal(solicitud.force_instrumental, true);
      assert.equal(solicitud.music_length_ms, 15000); // 10 s del video + 5 de sobra
    } else assert.equal(solicitud.duration_seconds, 0.8);
    const mp3 = execFileSync('ffmpeg', ['-v','error','-f','lavfi','-i',
      'sine=frequency=300:duration=' + (musica ? 10 : 0.8), '-f','mp3','pipe:1']);
    return new Response(new Uint8Array(mp3));
  };
  const {mezclaVideo, validarBanda, nivelFondo, faltantes, bibliotecaAudio, crearAudio, seleccionAnterior}: typeof import('./mezcla') = require('./mezcla');
  const p = {modo: 'guion', plantilla: 'PromosApertura', datos: {}, formato: 'estado', tema: ''} as const;
  const banda = {estilo: 'expectativa', variante: 1} as const;
  assert.throws(() => validarBanda({...banda, variante: 0}));
  assert.equal(faltantes(p, banda).length, 2);
  await assert.rejects(mezclaVideo(p, banda), /Primero/);
  assert.equal(llamadas.length, 0);
  const voz = {ruta: 'voz.wav', inicio: 30, dur: 60};
  execFileSync('ffmpeg', ['-v','error','-f','lavfi','-i','sine=frequency=600:duration=2',path.join(tmp, voz.ruta)]);
  assert.equal(nivelFondo(0, [voz]), 1);
  assert.equal(nivelFondo(1, [voz]), 0.55);
  assert.ok(nivelFondo(3.3, [voz]) < 0.75);
  assert.equal(nivelFondo(4, [voz]), 1);
  const conVoz = {...p, audioGuion: [voz]};
  const ruta = await mezclaVideo(conVoz, banda, true);
  assert.equal(fs.statSync(path.join(tmp, ruta)).size, 44 + 44100 * 4 * 10);
  assert.equal(await mezclaVideo(conVoz, banda), ruta);
  assert.notEqual(await mezclaVideo(p, banda), ruta);
  assert.notEqual(await mezclaVideo(conVoz), ruta);
  assert.equal(faltantes(p, banda).length, 0);
  await mezclaVideo(p, {...banda, variante: 2}, true);
  assert.deepEqual(llamadas, ['musica', 'efecto', 'musica']);
  const anterior = seleccionAnterior(p, banda);
  assert.deepEqual(validarBanda(anterior), anterior);
  assert.equal(bibliotecaAudio().length, 3);
  const efecto = await crearAudio(p, 'efecto', 'destello');
  assert.deepEqual(llamadas.slice(3), ['efecto']);
  const pista = await crearAudio(p, 'pista', 'alegre');
  const nueva = await crearAudio(p, 'pista', 'alegre');
  assert.notEqual(nueva, pista);
  assert.equal(bibliotecaAudio().length, 6);
  const ajustes = {...anterior, pista, efecto};
  assert.deepEqual(validarBanda(ajustes), ajustes);
  assert.throws(() => validarBanda({...ajustes, pista: '../archivo'}));
  assert.throws(() => validarBanda({...ajustes, efecto: pista}));
  assert.throws(() => validarBanda({...ajustes, efectos: -1}));
  const resaltar = {...p, modo: 'resaltar' as const};
  const mezcla = async (config: typeof ajustes) => fs.readFileSync(path.join(tmp, await mezclaVideo(resaltar, config)));
  const completa = await mezcla(ajustes);
  assert.equal(completa.length, 44 + 44100 * 4 * 12);
  assert.ok(completa.subarray(44 + 44100 * 4 * 11).some(x => x !== 0));
  const sin = await mezcla({...ajustes, efecto: ''});
  assert.notDeepEqual(completa, sin);
  assert.deepEqual(sin, await mezcla({...ajustes, efectos: 0}));
  const silencio = await mezcla({...ajustes, efectos: 0, musica: 0});
  assert.ok(!silencio.subarray(44).some(x => x !== 0));
  const local = {...ajustes, origen: 'local' as const, efecto: '', pista: ''};
  assert.notDeepEqual(await mezcla(local), await mezcla({...local, efectos: 0}));
  assert.notEqual(await mezclaVideo(conVoz, ajustes), await mezclaVideo(conVoz, {...ajustes, voz: 25}));
  assert.deepEqual(llamadas.slice(3), ['efecto', 'musica', 'musica']);
  console.log('OK biblioteca, generación independiente, mezcla, volúmenes, tiempos y reutilización');
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prueba-mezcla-'));
prueba(tmp).finally(() => fs.rmSync(tmp, {recursive: true, force: true}));