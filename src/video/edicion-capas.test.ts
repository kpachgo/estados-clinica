import assert from 'node:assert/strict';
import {editar, transformar, type Historial} from './edicion-capas';
import {original} from './capas';

const inicial = {titulo: {...original, x: 15}, foto: {...original, y: 5}};
const seleccion = ['titulo', 'frase'];
let h: Historial = {antes: [], actual: inicial, despues: []};
const gesto = {};
for (const x of [1, 10, 30]) {
  const capas = transformar(inicial, seleccion, (a) => ({...a, x: a.x + x}));
  h = editar(h, {tipo: 'editar', gesto, capas});
}
assert.equal(h.antes.length, 1);
assert.equal(h.actual.titulo.x, 45);
assert.equal(h.actual.frase.x, 30);
assert.deepEqual(h.actual.foto, inicial.foto);
const movidas = h.actual;
h = editar(h, {tipo: 'deshacer'});
assert.deepEqual(h.actual, inicial);
h = editar(h, {tipo: 'rehacer'});
assert.deepEqual(h.actual, movidas);
h = editar(h, {tipo: 'deshacer'});
h = editar(h, {tipo: 'editar', capas: transformar(h.actual, seleccion, (a) => ({...a, escala: 140, giro: 15}))});
assert.equal(h.despues.length, 0);
assert.equal(h.actual.frase.giro, 15);
assert.equal(h.actual.titulo.escala, 140);
assert.deepEqual(transformar(h.actual, seleccion, () => original), {foto: inicial.foto});
console.log('✓ Selección de capas, arrastre, deshacer, rehacer y restablecer');
