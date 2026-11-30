// npx tsx panel/meta.test.ts — la conexión con Meta sin salir a internet (respuestas falsas)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {guardarMeta, leerMeta, paraElPanel, probarMeta, unirMeta} from './meta';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'meta-'));
const vacia = leerMeta(dir);
assert.equal(vacia.activada, false);
assert.equal(vacia.version, 'v23.0');

// Guardar: los secretos se guardan; al panel solo van los 4 últimos
let c = unirMeta(vacia, {activada: true, appId: ' 123 ', appSecret: 'secreto-abcd', paginaId: '456', tokenPagina: 'EAAtoken9999'});
guardarMeta(dir, c);
c = leerMeta(dir);
assert.equal(c.appId, '123');
const panel = paraElPanel(c);
assert.deepEqual(panel.appSecret, {puesto: true, final: 'abcd'});
assert.deepEqual(panel.tokenWhatsapp, {puesto: false, final: ''});
assert.ok(!JSON.stringify(panel).includes('secreto'));

// Un secreto que no viene se queda; "" lo borra; activada sin true se apaga
c = unirMeta(c, {paginaId: '789'});
assert.equal(c.appSecret, 'secreto-abcd');
assert.equal(c.activada, false);
assert.equal(unirMeta(c, {appSecret: ''}).appSecret, '');
assert.throws(() => unirMeta(c, {version: '23'}));

// Probar: lo que falta no se prueba; los errores de Meta salen con su mensaje
const urls: string[] = [];
const falso = (async (url: string) => {
  urls.push(url);
  const cuerpo = url.includes('/789?') ? {name: 'InciSoft'}
    : url.includes('debug_token') ? {data: {is_valid: true, expires_at: 0}}
    : {error: {message: 'Invalid OAuth access token'}};
  return new Response(JSON.stringify(cuerpo), {status: cuerpo.error ? 400 : 200});
}) as typeof fetch;
probarMeta({...c, instagramId: '111'}, falso).then((r) => {
const de = (que: string) => r.find((x) => x.que === que)!;
assert.deepEqual(de('Página de Facebook'), {que: 'Página de Facebook', ok: true, detalle: 'InciSoft'});
assert.equal(de('Instagram').ok, false);
assert.equal(de('Instagram').detalle, 'Invalid OAuth access token');
assert.equal(de('Token de la página').detalle, 'Válido; no vence');
assert.equal(de('WhatsApp Business').ok, null);
assert.ok(urls.every((u) => u.startsWith('https://graph.facebook.com/v23.0/')));
assert.ok(urls.some((u) => u.includes('access_token=123%7Csecreto-abcd')));

fs.rmSync(dir, {recursive: true});
console.log('✓ meta: guardar, ocultar secretos y probar');
});
