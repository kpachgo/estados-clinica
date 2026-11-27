// El archivo también se carga directamente en el navegador; CommonJS permite probar exactamente la misma lógica.
const assert = require('node:assert/strict');
const NuevoMes = require('./nuevo-mes.js');

const archivos = new Set<string>();
const datos = NuevoMes.cambiarDatos({
  titulo: 'NOVIEMBRE',
  frase: 'Solo en noviembre',
  encabezado: 'Noviembre de sonrisas',
  foto: 'meses/2026-11/imagenes/promo.jpg',
  decoraciones: [{img: 'biblioteca/decoraciones/estrella.png'}],
}, 'Noviembre', 'Diciembre', '2026-11', '2026-12', archivos);
assert.equal(datos.titulo, 'DICIEMBRE');
assert.equal(datos.frase, 'Solo en diciembre');
assert.equal(datos.encabezado, 'Diciembre de sonrisas');
assert.equal(datos.foto, 'meses/2026-12/imagenes/promo.jpg');
assert.equal(datos.decoraciones[0].img, 'biblioteca/decoraciones/estrella.png');
assert.deepEqual([...archivos], ['meses/2026-11/imagenes/promo.jpg']);

const publicar = (_cal: unknown, dia: number, clave: string) => clave === 'estados' || [2, 5, 9].includes(dia);
assert.equal(NuevoMes.diaSiguiente({mes: '2026-12'}, 5, ['estado', 'publicacion'], publicar), 5);
assert.equal(NuevoMes.diaSiguiente({mes: '2026-12'}, 6, ['estado', 'publicacion'], publicar), 9);
assert.equal(NuevoMes.diaSiguiente({mes: '2026-04'}, 31, ['estado', 'publicacion'], publicar), 2);

const origen = {
  mes: '2026-11',
  temaBase: 'marca',
  global: {dia: 6, plantilla: 'PromosMinimal', tema: 'marca', aprobada: true, textoFeed: 'Viejo', datos},
  dias: {'1': {estados: false}},
  entradas: [
    {dia: 4, plantilla: 'PromosMinimal', slug: 'quedan-2', canales: ['estado'], variacion: 'quedan-2', base: 'vieja', guion: {'cierre.titulo': 'Reserva'}, datos: {encabezado: 'Quedan 2 días'}},
    {dia: 7, plantilla: 'PromosMinimal', slug: 'vieja', canales: ['estado'], variacion: 'vieja', base: 'vieja', datos: {}},
    {dia: 5, plantilla: 'PromosMinimal', slug: 'promos-del-mes', canales: ['estado', 'publicacion'], repetida: 'promo-del-mes', datos: {}},
    {dia: 8, plantilla: 'Tip', slug: 'tip', canales: ['estado'], contenido: 'tip-1', datos: {titulo: 'Tip de noviembre'}},
    {dia: 20, plantilla: 'Anuncio', slug: 'fecha', canales: ['estado'], contenido: 'fecha-1', datos: {titulo: 'Fecha'}},
  ],
};
const copia = NuevoMes.copiarCalendario({
  origen,
  mes: '2026-12',
  nombresMes: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  sePublica: publicar,
  proponerVariaciones: () => [{clave: 'quedan-2', entrada: {dia: 9, plantilla: 'PromosMinimal', slug: 'quedan-2', canales: ['estado'], variacion: 'quedan-2', base: 'nueva', datos: {encabezado: 'Quedan 2 días'}}}],
  rehacerDatosVariacion: () => ({titulo: 'Diciembre', encabezado: 'Rehecha'}),
  firma: () => 'nueva',
  incluirContenido: true,
  esContenido: (e: any) => ['Tip', 'Anuncio'].includes(e.plantilla),
  fechasEspeciales: new Set(['fecha-1']),
});
assert.equal(copia.calendario.global.dia, 9);
assert.equal(copia.calendario.global.aprobada, false);
assert.equal(copia.calendario.global.textoFeed, undefined);
assert.equal(copia.calendario.dias, undefined);
assert.equal(copia.variaciones, 2);
assert.equal(copia.calendario.entradas[0].dia, 9);
assert.equal(copia.calendario.entradas[0].guion['cierre.titulo'], 'Reserva');
assert.equal(copia.calendario.entradas[1].dia, undefined);
assert.equal(copia.calendario.entradas[1].datos.encabezado, 'Rehecha');
assert.equal(copia.calendario.entradas[2].dia, 5);
assert.equal(copia.calendario.entradas[3].dia, undefined);
assert.equal(copia.calendario.entradas[3].datos.titulo, 'Tip de diciembre');
assert.equal(copia.calendario.entradas.some((x: any) => x.contenido === 'fecha-1'), false);

console.log('✓ Nuevo mes: nombres, días, variaciones, repeticiones y contenido');
