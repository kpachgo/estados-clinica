// npx tsx src/video/voz-guion.test.ts
import assert from 'node:assert/strict';
import {firmaVideo} from '../../panel/exportar';
import {piezaDeVideo, type Calendario} from '../lib/calendario';
import {fraseInicial, prepararVozGuion, volumenGuion} from './voz-guion';

async function probar() {
  const cal: Calendario = {mes: '2026-12', temaBase: 'marca', entradas: [
    {dia: 12, slug: 'semana-1', plantilla: 'PromosApertura', canales: ['publicacion'], datos: {}},
  ]};
  const pieza = piezaDeVideo(cal, 'semana-1', 'publicacion')!;
  const firma = (modo: string) => firmaVideo(cal, pieza, {}, modo, true);
  const antes = firma('guion');
  const resaltar = firma('resaltar');
  const voz = {activa: true, frases: {gancho: '¡Sonsonate!', cierre: 'Reserva tu espacio'}};
  cal.entradas[0].vozGuion = voz;
  assert.notEqual(firma('guion'), antes);
  assert.equal(firma('resaltar'), resaltar);
  voz.activa = false;
  assert.equal(firma('guion'), antes);
  voz.activa = true;
  assert.equal(fraseInicial('gancho', [
    {clave: 'gancho.etiqueta', etiqueta: '', auto: 'Enero'},
    {clave: 'gancho.titulo', etiqueta: '', auto: 'Sonsonate'},
    {clave: 'gancho.frase', etiqueta: '', auto: 'Muy pronto'},
  ], {'gancho.titulo': '¡Sonsonate!'}), '¡Sonsonate! Muy pronto');
  const preparar = (segundos: number) => prepararVozGuion(pieza.props, voz,
    async (texto) => ({ruta: texto, segundos}), () => {});
  const pistas = await preparar(3);
  assert.deepEqual(pistas.map((p) => [p.inicio, p.dur]), [[6, 90], [156, 90]]);
  assert.equal(volumenGuion(20, pistas), 0.24);
  assert.equal(volumenGuion(130, pistas), 0.9);
  assert.equal(volumenGuion(156, pistas), 0.24);
  assert.equal(volumenGuion(20, []), 0.9);
  await assert.rejects(preparar(5.01), /Gancho/);
  voz.frases.gancho = '';
  assert.equal((await preparar(5))[0].inicio, 150);
  voz.frases.cierre = '';
  await assert.rejects(preparar(2), /al menos una frase/);
  console.log('✓ Voz comercial, duración, música y firma de los videos');
}

probar().catch((e) => { console.error(e); process.exitCode = 1; });
