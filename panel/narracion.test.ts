// npx tsx panel/narracion.test.ts — sin credenciales, red ni motor de video.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {duracionWav, elegirVoz, mensajeErrorVoz} from './voz';

const voces = [{id: 'a', nombre: 'Ana'}, {id: 'b', nombre: 'Bea'}];
assert.equal(elegirVoz('a', voces, 'b'), 'a');
for (const vieja of ['neutra', 'cb:mexico-2', 'mexico-2', undefined]) {
  assert.equal(elegirVoz(vieja, voces, 'b'), 'b');
  assert.equal(elegirVoz(vieja, voces), 'a');
}
assert.equal(elegirVoz(undefined, voces, 'ausente'), 'a');
assert.throws(() => elegirVoz('a', []), /No hay voces/);

assert.equal(mensajeErrorVoz(401), 'La clave de ElevenLabs no es válida.');
for (const [permiso, esperado] of [['user_read', 'Usuario → Lectura'], ['voices_read', 'Voces → Lectura'], ['text_to_speech', 'Texto a voz → Acceso']]) {
  const detail = {status: 'missing_permissions', code: 'unauthorized', message: `Missing permission ${permiso}`};
  assert.ok(mensajeErrorVoz(401, {detail}).includes(esperado));
}
assert.equal(mensajeErrorVoz(402), 'Ya no quedan créditos en ElevenLabs este mes.');
assert.equal(mensajeErrorVoz(429), 'ElevenLabs está ocupado: inténtalo en un momento.');
assert.equal(mensajeErrorVoz(404), 'Esa voz ya no está en tu cuenta de ElevenLabs.');
for (const status of [400, 422]) {
  assert.equal(mensajeErrorVoz(status, {detail: {message: 'Texto largo'}}), 'ElevenLabs no aceptó el texto: Texto largo');
}
assert.equal(mensajeErrorVoz(500), 'ElevenLabs falló (código 500).');

const archivo = path.join(os.tmpdir(), `narracion-${randomUUID()}.wav`);
const wav = Buffer.alloc(44 + 48000);
wav.write('RIFF');
wav.writeUInt32LE(wav.length - 8, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(24000, 24);
wav.writeUInt32LE(48000, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
try {
  for (const tam of [48000, 0xffffffff, 0, 48001]) {
    wav.writeUInt32LE(tam, 40);
    fs.writeFileSync(archivo, wav);
    assert.equal(duracionWav(archivo), 1);
  }
} finally {
  fs.rmSync(archivo, {force: true});
}
console.log('✓ Narrador: selección de voz, errores y duración WAV');
