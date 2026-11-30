// npx tsx panel/llenar.test.ts — que la validación de "Llenar el mes" no deje pasar nada inventado ni de más.
import assert from 'node:assert/strict';
import {configurarRubro} from '../src/lib/rubros';
import {validarPropuesta, type PedidoLlenar} from './llenar';

const rubro = configurarRubro({});
const biblioteca = {
  tips: [{id: 't1', datos: {titulo: 'A'}}, {id: 't2', datos: {titulo: 'B'}}, {id: 't3', datos: {titulo: 'C'}}],
  testimonios: [{id: 'x1', datos: {texto: 'real', nombre: 'Ana'}}],
  fechas: [{id: 'f1', cuando: '12-25', datos: {titulo: 'Navidad'}}],
};
const usos = {t3: ['2026-12']};
const pedido: PedidoLlenar = {
  mes: '2026-12',
  faltan: [
    {nombre: 'Tips', claves: ['tips'], faltan: 2},
    {nombre: 'Resultados y testimonios', claves: ['resultados', 'testimonios'], faltan: 1},
    {nombre: 'Recordatorios y fechas', claves: ['recordatorios', 'fechas'], faltan: 1},
  ],
  enElMes: [],
  fechasDelMes: [{id: 'f1', dia: 25}],
};
const respuesta = JSON.stringify({
  elegidos: [
    {clave: 'tips', id: 't1', motivo: 'ok'},
    {clave: 'tips', id: 't1', motivo: 'repetido'}, // repetido: fuera
    {clave: 'tips', id: 't3', motivo: 'ya usado este mes'}, // fuera
    {clave: 'tips', id: 'no-existe', motivo: 'inventado'}, // fuera
    {clave: 'fechas', id: 'f1', motivo: 'navidad'},
  ],
  nuevos: [
    {clave: 'tips', datos: {titulo: 'Nuevo', texto: 'texto', raro: 'campo desconocido'}, motivo: 'faltaba'},
    {clave: 'tips', datos: {titulo: 'De más'}, motivo: 'ya no cabe'}, // el cupo de tips ya está lleno
    {clave: 'testimonios', datos: {texto: 'inventado', nombre: 'X'}, motivo: 'no se permite'}, // nunca
  ],
});

const r = validarPropuesta('Aquí va:\n' + respuesta + '\nlisto', pedido, rubro, biblioteca, usos);
assert.deepEqual(r.elegidos.map((x) => x.id), ['t1', 'f1']);
assert.equal(r.elegidos[1].dia, 25);
assert.deepEqual(r.nuevos.map((x) => x.datos.titulo), ['Nuevo']);
assert.equal(r.nuevos[0].datos.raro, undefined);
console.log('✓ llenar: validación bien');
