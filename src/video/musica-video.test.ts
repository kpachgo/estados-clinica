// Prueba de asegurarMusicaVideo (panel/musica.ts) y de la firma con música (panel/exportar.ts).
// Se corre con: npx tsx src/video/musica-video.test.ts
import {datosDe, empresaActiva} from '../../panel/empresa';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {asegurarMusicaVideo} from '../../panel/musica';
import {firmaDe, firmaVideo} from '../../panel/exportar';
import {FPS, duracionGuion} from './escenas';

// Datos de promo como los del paso 1 (src/lib/revision.ts): con una promo, el guion dura 15 s (gancho, promo, precio, cierre).
const datosPromo = {encabezado: 'Promociones', titulo: 'Noviembre', promos: [{precio: '$25.00', texto: 'Blanqueamiento', detalle: 'Una sesión'}]};

// El WAV es 44.1 kHz estéreo 16 bits: 44 + N·4 bytes con N = 44100·DUR (la misma cuenta de la síntesis).
const tamDe = (DUR: number) => 44 + 4 * Math.round(44100 * DUR);
const archivoDe = (m: {ruta: string}) => path.join(datosDe(empresaActiva()), m.ruta);

// 1. Resaltar: 12 s, con las notas de PAPELES (logo, encabezado, promo, precio y botón) y los golpes del botón.
{
  const m = asegurarMusicaVideo({modo: 'resaltar', datos: {}});
  assert.ok(m, 'asegurarMusicaVideo de Resaltar devuelve una ruta');
  const archivo = archivoDe(m!);
  assert.ok(fs.existsSync(archivo), 'el WAV de Resaltar existe');
  assert.equal(fs.statSync(archivo).size, tamDe(12));
  fs.rmSync(archivo, {force: true});
}

// 2. Guion completo de una promo: su duración sale de las escenas (src/video/escenas.ts), como lo hace duracionVideo.
{
  const DUR = duracionGuion(datosPromo, FPS) / FPS;
  const m = asegurarMusicaVideo({modo: 'guion', datos: datosPromo});
  assert.ok(m, 'asegurarMusicaVideo del guion devuelve una ruta');
  const archivo = archivoDe(m!);
  assert.ok(fs.existsSync(archivo), 'el WAV del guion existe');
  assert.equal(fs.statSync(archivo).size, tamDe(DUR));
  fs.rmSync(archivo, {force: true});
}

// 3. La firma con musica false/undefined es la de antes (firmaDe); con true, cambia.
{
  const cal = {mes: '2026-11', temaBase: 'marca', global: {dia: 1, datos: {}}, entradas: []} as any;
  const p = {
    id: 'x', semana: 1, carpeta: 'c', dia: 1, entrada: -1, nombre: 'n.png', formato: 'estado',
    props: {plantilla: 'Promos', tema: 'marca', formato: 'estado', datos: {titulo: 'Hola'}},
  } as any;
  const clinica = {};
  assert.equal(firmaVideo(cal, p, clinica, 'resaltar', false), firmaDe(p, clinica, 0));
  assert.equal(firmaVideo(cal, p, clinica, 'resaltar', undefined), firmaDe(p, clinica, 0));
  assert.notEqual(firmaVideo(cal, p, clinica, 'resaltar', true), firmaDe(p, clinica, 0));
}

console.log('✓ musica-video.test.ts: todo bien');
