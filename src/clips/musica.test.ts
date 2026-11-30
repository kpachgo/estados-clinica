// Prueba de asegurarMusica (panel/musica.ts). Se corre con: npx tsx src/clips/musica.test.ts
import {datosDe, empresaActiva} from '../../panel/empresa';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {DatosVideoClips} from './guias';
import {asegurarMusica} from '../../panel/musica';

// La guía corta (3 + 6.5 + 6.5 + 4) dura 20 s; el WAV es 44.1 kHz estéreo 16 bits: 44 + N·4 bytes con N = 44100·DUR.
const DUR = 20;
const N = 44100 * DUR;

// Una narración falsa en dos espacios (audioSeg puesto): así programarNarracion arma las ventanas del narrador.
const datosMusica: DatosVideoClips = {
  guia: 'corta',
  clips: {
    gancho: {audio: 'g.wav', audioSeg: 2},
    paso1: {audio: 'p1.wav', audioSeg: 2},
  },
};

// 1. Con música: devuelve una ruta, el WAV existe y mide lo esperado; la segunda llamada no lo reescribe.
{
  const m = asegurarMusica(datosMusica);
  assert.ok(m, 'asegurarMusica devuelve una ruta');
  const archivo = path.join(datosDe(empresaActiva()), m!.ruta);
  assert.ok(fs.existsSync(archivo), 'el WAV existe');
  assert.equal(fs.statSync(archivo).size, 44 + N * 4);
  const antes = fs.statSync(archivo).mtimeMs;
  const m2 = asegurarMusica(datosMusica);
  assert.equal(m2!.ruta, m!.ruta);
  assert.equal(fs.statSync(archivo).mtimeMs, antes);
  fs.rmSync(archivo, {force: true}); // se borra para no dejar basura
}

// 2. Sin música: null.
{
  assert.equal(asegurarMusica({...datosMusica, musica: 'no'}), null);
}

console.log('✓ musica.test.ts: todo bien');
