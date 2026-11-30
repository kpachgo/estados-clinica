// Pruebas de repartirClips y listaDeClips (src/clips/guias.ts). Se corren con: npx tsx src/clips/repartir.test.ts
import assert from 'node:assert/strict';
import {DatosVideoClips, duracionClips, espaciosDe, listaDeClips, programarNarracion, revisarNarracion, repartirClips} from './guias';

// La guía normal (3 + 6.5 + 6.5 + 6.5 + 4) dura 26.5 s = 795 cuadros a 30 fps.
const TOTAL_C = 795;
const T = 12; // TRANSICION_CUADROS (0.4 s · 30 fps)
const datos = (parcial: Partial<DatosVideoClips>): DatosVideoClips => ({guia: 'normal', ...parcial});

// 1. Un solo clip largo: cubre todo el video y se usa el total exacto, desde el segundo 0.
{
  const r = repartirClips(datos({videoClips: [{clip: 'a.mp4', seg: 100}]}));
  assert.equal(r.clips.length, 1);
  assert.equal(r.faltanC, 0);
  assert.equal(r.clips[0].inicioC, 0);
  assert.equal(r.clips[0].durC, TOTAL_C);
  assert.equal(r.clips[0].desde, 0);
  assert.equal(r.avisos.length, 0);
}

// 2. Dos clips: reparto proporcional y exacto en cuadros (24.4 s y 12 s → 541 y 266).
{
  const r = repartirClips(datos({videoClips: [{clip: 'a.mp4', seg: 24.4}, {clip: 'b.mp4', seg: 12}]}));
  assert.equal(r.clips.length, 2);
  assert.equal(r.faltanC, 0);
  assert.deepEqual(r.clips.map((c) => c.usaC), [541, 266]);
  assert.deepEqual(r.clips.map((c) => c.usaC).reduce((a, b) => a + b, 0), TOTAL_C + T); // 807
  // El segundo entra pisando T cuadros al primero y el último termina justo al final.
  assert.equal(r.clips[1].inicioC, r.clips[0].inicioC + r.clips[0].durC - T);
  assert.equal(r.clips[1].inicioC + r.clips[1].durC, TOTAL_C);
}

// 3. Clips con `desde`: lo que queda (seg − desde) es lo que pesa en el reparto y cada uno se corta desde su `desde`.
{
  const r = repartirClips(datos({videoClips: [{clip: 'a.mp4', seg: 24, desde: 2}, {clip: 'b.mp4', seg: 24, desde: 0}]}));
  assert.equal(r.clips.length, 2);
  assert.equal(r.faltanC, 0);
  assert.equal(r.clips[0].desde, 2);
  assert.equal(r.clips[0].desdeC, 60);
  // a queda con 22 s y b con 24 s: el peso de a es 22/46 del total necesario (807).
  const esperadoA = Math.round((807 * 660) / (660 + 720));
  assert.equal(r.clips[0].usaC, esperadoA);
  assert.equal(r.clips[1].inicioC + r.clips[1].durC, TOTAL_C);
}

// 4. Clips que no alcanzan: se usan enteros y falta el resto (que se rellena con el fondo de la marca).
{
  const r = repartirClips(datos({videoClips: [{clip: 'a.mp4', seg: 5}, {clip: 'b.mp4', seg: 5}]}));
  assert.equal(r.clips.length, 2);
  assert.deepEqual(r.clips.map((c) => c.usaC), [150, 150]); // 5 s · 30 = 150 cuadros cada uno
  assert.equal(r.faltanC, TOTAL_C + T - 300); // 807 − 300
  assert.ok(r.faltan > 0);
  // El fondo rellena desde el final del último clip hasta el final del video.
  assert.equal(r.clips[1].inicioC + r.clips[1].durC + r.faltanC, TOTAL_C);
}

// 5. Un clip que empieza pasada su duración no cuenta y se avisa; todo queda como fondo.
{
  const r = repartirClips(datos({videoClips: [{clip: 'a.mp4', seg: 4, desde: 5}]}));
  assert.equal(r.clips.length, 0);
  assert.equal(r.faltanC, TOTAL_C);
  assert.equal(r.avisos.length, 1);
}

// 6. Un clip sin `seg` (duración desconocida) se asume que alcanza y recibe su parte proporcional.
{
  const r = repartirClips(datos({videoClips: [{clip: 'a.mp4'}, {clip: 'b.mp4', seg: 12}]}));
  assert.equal(r.clips.length, 2);
  assert.equal(r.faltanC, 0);
  assert.equal(r.clips[1].inicioC + r.clips[1].durC, TOTAL_C);
}

// 7. Compatibilidad: formato viejo (clips[clave].clip) sin videoClips, en el orden de la guía (sin el cierre).
{
  const viejo = {
    guia: 'normal',
    clips: {
      gancho: {clip: 'g.mp4', desde: 1, texto: 'x'},
      paso1: {clip: 'p1.mp4', texto: 'y'},
      paso3: {clip: 'p3.mp4'},
    },
  } as unknown as DatosVideoClips;
  assert.deepEqual(listaDeClips(viejo), [{clip: 'g.mp4', desde: 1}, {clip: 'p1.mp4', desde: undefined}, {clip: 'p3.mp4', desde: undefined}]);
  // Y repartirClips lo corta bien (los tres sin `seg` se reparten a partes iguales sobre el total).
  const r = repartirClips(viejo);
  assert.equal(r.clips.length, 3);
  assert.equal(r.faltanC, 0);
  assert.equal(r.clips[2].inicioC + r.clips[2].durC, TOTAL_C);
}

// 8. El parámetro duraciones suple un `seg` que falte (y se corta desde su `desde`).
{
  const r = repartirClips(datos({videoClips: [{clip: 'a.mp4', desde: 2}]}), {'a.mp4': 100});
  assert.equal(r.clips.length, 1);
  assert.equal(r.faltanC, 0);
  assert.equal(r.clips[0].desde, 2);
  assert.equal(r.clips[0].desdeC, 60);
  assert.equal(r.clips[0].durC, TOTAL_C);
}

// 9. programarNarracion: frases que caben, cada una en su espacio (0.25 s después del inicio) y sin empujarse.
{
  const r = programarNarracion(datos({
    clips: {gancho: {audio: 'g.wav', audioSeg: 2}, paso1: {audio: 'p1.wav', audioSeg: 2}},
    cierreAudio: 'c.wav', cierreAudioSeg: 2,
  }));
  assert.equal(r.frases.length, 3);
  // gancho entra a 0 + 0.25 s = 8 cuadros; paso1 a 78 + 8 = 86; cierre a 663 + 8 = 671 (no se empujan).
  assert.deepEqual(r.frases.map((f) => f.clave), ['gancho', 'paso1', 'cierre']);
  assert.deepEqual(r.frases.map((f) => f.inicioC), [8, 86, 671]);
  assert.deepEqual(r.frases.map((f) => f.durC), [60, 60, 60]); // 2 s cada una, enteras
  assert.equal(r.sobraC, 0);
}

// 10. programarNarracion: una frase larga empuja a la siguiente (nunca se corta).
{
  // El gancho dura 4 s (más que sus 3 s de espacio): termina en 8 + 120 = 128, y el paso1 (que entraría en 86)
  // se empuja a 128 + 0.2 s = 134.
  const r = programarNarracion(datos({
    clips: {gancho: {audio: 'g.wav', audioSeg: 4}, paso1: {audio: 'p1.wav', audioSeg: 2}},
  }));
  assert.equal(r.frases.length, 2);
  assert.deepEqual(r.frases.map((f) => f.inicioC), [8, 134]);
  assert.deepEqual(r.frases.map((f) => f.durC), [120, 60]);
  assert.equal(r.sobraC, 0);
}

// 11. programarNarracion: la narración total no cabe → sobraC > 0 (la última frase pasa del final del video).
{
  const r = programarNarracion(datos({
    clips: {
      gancho: {audio: 'g.wav', audioSeg: 3},
      paso1: {audio: 'p1.wav', audioSeg: 6.5},
      paso2: {audio: 'p2.wav', audioSeg: 6.5},
      paso3: {audio: 'p3.wav', audioSeg: 6.5},
    },
    cierreAudio: 'c.wav', cierreAudioSeg: 5, // el cierre dura 4 s: esta frase de 5 s se pasa
  }));
  // Cierre empieza en 701 + 6 = 707 y dura 150 cuadros → termina en 857, 62 cuadros más que el total (795).
  assert.equal(r.frases[r.frases.length - 1].clave, 'cierre');
  assert.equal(r.frases[r.frases.length - 1].inicioC, 707);
  assert.equal(r.sobraC, 62);
  assert.ok(r.sobraC > 0);
}

// 12. extraCierre alarga el cierre (y la duración total) sin tocar los demás espacios.
{
  const sin = espaciosDe(datos({}));
  const con = espaciosDe(datos({extraCierre: 2}));
  assert.equal(con[con.length - 1].clave, 'cierre');
  assert.equal(con[con.length - 1].dur - sin[sin.length - 1].dur, 60); // 2 s · 30 fps
  assert.equal(duracionClips(datos({extraCierre: 2})) - duracionClips(datos({})), 60);
}

// 13. revisarNarracion: cabe → {extra: 0}.
{
  const r = revisarNarracion(datos({
    clips: {gancho: {audio: 'g.wav', audioSeg: 2}, paso1: {audio: 'p1.wav', audioSeg: 2}},
    cierreAudio: 'c.wav', cierreAudioSeg: 2,
  }));
  assert.deepEqual(r, {extra: 0});
}

// 14. revisarNarracion: se pasa ~2 s → alarga el cierre (extra ≤ 3.4, con 0.4 s de aire).
{
  const r = revisarNarracion(datos({cierreAudio: 'c.wav', cierreAudioSeg: 6.5})); // el cierre de 4 s con 6.5 s de voz
  assert.ok(!('error' in r) && 'extra' in r && r.extra > 0 && r.extra <= 3.4);
}

// 15. revisarNarracion: se pasa ~5 s → {error} con el nombre del espacio de la frase más larga.
{
  const r = revisarNarracion(datos({cierreAudio: 'c.wav', cierreAudioSeg: 10})); // 10 s para un cierre de 4 s
  assert.ok('error' in r && r.error.includes('Cierre'));
}

console.log('✓ repartir.test.ts: todo bien');
