// npm run revisar-guion -- [Plantilla|todos] [AAAA-MM]
// Revisa el "Guion completo" (src/video/Guion.tsx) en los casos difíciles: un cuadro de cada escena, ya con todo
// adentro, con las marcas automáticas. Escribe la hoja en %TEMP%/estados-clinica-guion/index.html.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {Calendario, Formato} from '../src/lib/calendario';
import {Caso, casosRevision} from '../src/lib/revision';
import {DISENOS_PROMO} from '../src/plantillas/disenos';
import {CASOS_SOFTWARE} from '../src/software/casos';
import {CASOS_CLIPS} from '../src/clips/casos';
import {cuadrosDe, escenasDe, PLANTILLAS_SOFTWARE} from '../src/video/escenas';
import {FPS} from '../src/video/Video';
import {espaciosDe, repartirClips, FPS_CLIPS} from '../src/clips/guias'; // clips
import {DATOS, iniciarMotor} from '../panel/motor';
import type {PiezaProps} from '../src/Pieza';

const QUE: Record<string, string> = {
  fuera: 'se sale de la pieza',
  zona: 'queda donde Instagram lo tapa',
  ancho: 'no cabe en su espacio',
  encima: 'se encima con otro texto',
  logo: 'tapa el logo',
};
const FORMATOS: Formato[] = ['estado', 'publicacion'];
const html = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Los casos de la promo más los propios del guion: cuántas promos, la cuenta regresiva y sin "Agenda tu cita"
function casosGuion(datos: Record<string, any>, tema: string): (Caso & {cuenta?: number; guion?: Record<string, string>})[] {
  const base = casosRevision(datos, tema);
  const promos = base[4].datos.promos; // las 8 del mes lleno
  const caso = (nombre: string, detalle: string, cambios: Record<string, any>, cuenta?: number, guion?: Record<string, string>) => ({
    nombre,
    detalle,
    tema,
    datos: {...base[0].datos, ...cambios},
    cuenta,
    guion,
  });
  return [
    ...base.filter((c) => c.nombre !== 'Cuenta regresiva'),
    caso('Sin promos', 'Solo el encabezado: gancho y cierre (10 s).', {promos: []}),
    caso('Dos promos', 'La lista más corta.', {encabezado: 'Promos de la semana', promos: promos.slice(0, 2)}),
    caso('Cuatro promos', 'La lista completa, sin "+ más".', {promos: promos.slice(0, 4)}),
    caso('Quedan 2 días', 'Cuenta regresiva: el número, la promo estrella y el cierre (10 s).', {encabezado: 'Quedan 2 días'}, 2),
    caso('¡Último día!', 'El último día de la cuenta regresiva.', {encabezado: '¡Último día!'}, 1),
    caso('Sin "Agenda tu cita"', 'El cierre con la dirección, sin WhatsApp.', {agenda: false, promos: promos.slice(0, 1)}),
    // Lo que puede escribir el usuario en el editor de textos del panel: largos, y uno vacío (no sale)
    caso('Textos escritos a mano (varias promos)', 'Textos largos en el editor y la etiqueta del gancho vacía.', {}, undefined, {
      'gancho.etiqueta': '',
      'gancho.titulo': '¡Las mejores promociones del año solo aquí!',
      'gancho.frase': 'Tu sonrisa merece lo mejor y te lo damos al mejor precio',
      'lista.etiqueta': 'Aprovecha estas promociones especiales',
      'estrella.etiqueta': 'La más pedida por nuestros pacientes',
      'estrella.nombre': 'Limpieza dental profunda con ultrasonido y pulido',
      'estrella.precio': 'Solo $15.00',
      'cierre.titulo': '¡Escríbenos hoy y reserva tu espacio!',
    }),
    caso('Textos escritos a mano (una promo)', 'Textos largos con una sola promo.', {promos: promos.slice(0, 1)}, undefined, {
      'promo.nombre': 'Limpieza dental profunda con ultrasonido, pulido y flúor',
      'promo.detalle': 'Incluye diagnóstico completo y plan de tratamiento',
      'precio.precio': 'Desde $15.00',
    }),
  ];
}

// Los casos de una plantilla de software: los suyos (src/software/casos.ts) más dos del guion (textos largos y vacíos
// del editor), sobre un ejemplo con foto y oferta para que salgan todas las escenas (dolor → beneficio → oferta → cierre).
function casosSoftware(plantilla: string): (Caso & {cuenta?: number; guion?: Record<string, string>})[] {
  const base: Record<string, any> = {
    etiqueta: 'Demo gratis',
    titulo: 'Aumenta la *rentabilidad* de tu [clínica]',
    texto: 'Agenda, expediente y cuentas en un solo lugar.',
    oferta: 'Capacitación y asesoría sin costo extra',
    hasta: 'Hasta el 31 de octubre',
    cta: 'Solicita tu demo gratis',
    pantalla: 'agenda',
    foto: 'biblioteca/fotos/smiling-doctor-using-desktop-pc.jpg',
    fotoPosicionX: 30,
  };
  const caso = (nombre: string, detalle: string, cambios: Record<string, any>, guion?: Record<string, string>) => ({
    nombre,
    detalle,
    tema: 'marca',
    datos: {...base, ...cambios},
    guion,
  });
  return [
    ...(CASOS_SOFTWARE[plantilla] ?? []).map((c) => ({...c, tema: 'marca' as const})),
    caso('Textos largos escritos a mano', 'Textos muy largos en el editor del guion: se achican solos.', {}, {
      'dolor.titulo': '¿Todavía confirmas cada cita por teléfono y tu recepción no alcanza a atender a los pacientes que están esperando?',
      'dolor.texto': 'Cada llamada quita tiempo, cada cuaderno se pierde y al final del día no sabes cuánto cobraste ni a quién le debes cobrar.',
      'beneficio.etiqueta': 'Así trabaja una clínica con InciSoft',
      'beneficio.titulo': 'Controla tu agenda, tus pacientes, tus cuentas y tu inventario desde cualquier *computadora* de tu clínica',
      'beneficio.texto': 'Todo lo que hoy llevas en cuadernos, hojas de Excel y mensajes sueltos queda en un solo lugar, ordenado y respaldado.',
      'oferta.titulo': 'Capacitación para todo tu equipo y asesoría personalizada sin costo extra',
      'oferta.hasta': 'Solo para las clínicas que se registren antes del 31 de octubre',
      'cierre.titulo': '¡Escríbenos hoy y solicita tu demo en vivo sin ningún compromiso!',
    }),
    caso('Textos vacíos', 'Textos del guion que el usuario dejó vacíos: no salen (ni su espacio).', {}, {
      'dolor.titulo': '',
      'dolor.texto': '',
      'beneficio.texto': '',
      'oferta.hasta': '',
      'cierre.titulo': '',
    }),
  ];
}

async function main() {
  const [cual = 'PromosApertura', mesPedido] = process.argv.slice(2);
  const esSoftware = (p: string) => PLANTILLAS_SOFTWARE.includes(p);
  const esClips = (p: string) => p === 'VideoClips'; // clips
  // software = las 8 plantillas; una de ellas, o las promos (todos / una promo)
  const disenos =
    cual === 'software'
      ? PLANTILLAS_SOFTWARE.map((p) => ({plantilla: p, nombre: p}))
      : esSoftware(cual) || esClips(cual)
        ? [{plantilla: cual, nombre: cual}]
        : cual === 'todos'
          ? DISENOS_PROMO
          : DISENOS_PROMO.filter((d) => d.plantilla === cual);
  if (!disenos.length) {
    console.error(`No existe el diseño "${cual}". Diseños: ${DISENOS_PROMO.map((d) => d.plantilla).join(', ')}, ${PLANTILLAS_SOFTWARE.join(', ')}, VideoClips, software o todos.`); // clips
    process.exit(1);
  }
  const clinica = JSON.parse(fs.readFileSync(path.join(DATOS, 'clinica', 'clinica.json'), 'utf8'));
  // Los casos de software no leen el mes (cada plantilla trae los suyos); los de promos, sí
  const soloSoftware = disenos.every((d) => esSoftware(d.plantilla) || esClips(d.plantilla)); // clips
  let mes = 'prueba';
  let promoDatos: Record<string, any> = {};
  let promoTema = 'marca';
  if (!soloSoftware) {
    const meses = fs.readdirSync(path.join(DATOS, 'meses')).filter((m) => /^\d{4}-\d{2}$/.test(m)).sort();
    mes = mesPedido ?? meses[meses.length - 1];
    const cal: Calendario = JSON.parse(fs.readFileSync(path.join(DATOS, 'meses', mes, 'calendario.json'), 'utf8'));
    const g = cal.global ?? {dia: 1, datos: {}};
    promoDatos = g.datos;
    promoTema = g.tema ?? cal.temaBase;
  }
  const salida = path.join(os.tmpdir(), 'estados-clinica-guion');
  fs.rmSync(salida, {recursive: true, force: true});

  const fuente = soloSoftware ? 'casos de prueba' : `datos de ${mes}`;
  console.log(`Revisando el guion de ${disenos.length} diseño(s) con ${fuente}…`);
  const motor = await iniciarMotor();
  let total = 0;
  const secciones: string[] = [];
  for (const d of disenos) {
    const casos = esClips(d.plantilla) // clips: sus casos de prueba, sin los dos del editor de guion (no aplican)
      ? (CASOS_CLIPS[d.plantilla] ?? []).map((c) => ({...c, tema: 'marca' as const, cuenta: undefined, guion: undefined}))
      : esSoftware(d.plantilla)
        ? casosSoftware(d.plantilla)
        : casosGuion(promoDatos, promoTema);
    let delDiseno = 0;
    const filas: string[] = [];
    for (const [i, caso] of casos.entries()) {
      const bloques: string[] = [];
      for (const formato of FORMATOS) {
        const props: PiezaProps = {plantilla: d.plantilla, tema: caso.tema, formato, datos: caso.datos, clinica, modo: 'guion', cuenta: caso.cuenta, guion: caso.guion};
        const escenas = esClips(d.plantilla) // clips: un cuadro a la mitad de cada espacio y otro justo en cada corte de clip
          ? (() => {
              const espacios = espaciosDe(caso.datos);
              const mitad = espacios.map((e) => ({clave: e.clave, nombre: e.nombre, segundos: e.segundos, desde: e.inicio, dur: e.dur, corte: false}));
              const cortes = repartirClips(caso.datos).clips.slice(1).map((rc, j) => ({
                clave: `corte${j + 1}`,
                nombre: `Corte ${j + 1} (${Math.round((rc.inicioC / FPS_CLIPS) * 10) / 10} s)`,
                segundos: 0,
                desde: rc.inicioC,
                dur: 1,
                corte: true,
              }));
              return [...mitad, ...cortes].sort((a, b) => a.desde - b.desde);
            })()
          : cuadrosDe(escenasDe(caso.datos, caso.cuenta, d.plantilla), FPS);
        const figuras: string[] = [];
        for (const x of escenas) {
          // Ya con todo adentro, antes de que la escena empiece a irse; en un corte, justo en el cuadro del cambio
          const cuadro = esClips(d.plantilla) ? ('corte' in x && x.corte ? x.desde : x.desde + Math.round(x.dur / 2)) : x.desde + x.dur - 12; // clips
          const {png, problemas} = await motor.dibujar({...props, revisar: true}, {vista: true, cuadro});
          const archivo = `${d.plantilla}/${i + 1}-${formato}-${x.clave}.png`;
          fs.mkdirSync(path.join(salida, d.plantilla), {recursive: true});
          fs.writeFileSync(path.join(salida, archivo), png);
          delDiseno += problemas.length;
          for (const p of problemas) console.log(`  ✗ ${d.nombre} · ${caso.nombre} · ${formato} · ${x.nombre}: "${p.texto}" ${QUE[p.tipo]}`);
          const lista = problemas.map((p) => `<li>"${html(p.texto)}" ${QUE[p.tipo]}</li>`).join('');
          figuras.push(`<figure class="${formato}"><a href="${archivo}"><img src="${archivo}" loading="lazy"></a>
<small>${html(x.nombre)}${x.segundos ? ` · ${x.segundos} s` : ''}</small><ul>${lista || '<li class="ok">✓</li>'}</ul></figure>`);
        }
        const seg = esClips(d.plantilla)
          ? espaciosDe(caso.datos).reduce((a, e) => a + e.segundos, 0)
          : escenas.reduce((a, x) => a + x.segundos, 0);
        bloques.push(`<div class="formato"><b>${formato === 'estado' ? 'Historia 9:16' : 'Publicación 4:5'} · ${seg} s</b><div class="escenas">${figuras.join('')}</div></div>`);
      }
      filas.push(`<div class="caso"><h3>${html(caso.nombre)}</h3><small>${html(caso.detalle)}</small>${bloques.join('')}</div>`);
    }
    total += delDiseno;
    console.log(`${delDiseno ? '✗' : '✓'} ${d.nombre}: ${delDiseno ? `${delDiseno} problema(s)` : 'sin problemas'}`);
    secciones.push(`<h2>${html(d.nombre)} · ${delDiseno ? `${delDiseno} problema(s)` : '✓ sin problemas'}</h2>${filas.join('')}`);
  }
  await motor.cerrar();

  const indice = path.join(salida, 'index.html');
  fs.writeFileSync(
    indice,
    `<!doctype html><html lang="es"><meta charset="utf-8"><title>Revisión del guion</title>
<style>body{font-family:system-ui,sans-serif;background:#14161c;color:#eee;margin:24px}
.caso{background:#1d2028;border-radius:12px;padding:12px 14px;margin-bottom:16px}.caso h3{margin:0}.caso>small{display:block;opacity:.6;margin:2px 0 10px}
.formato{margin-top:8px}.escenas{display:flex;gap:10px;align-items:flex-start;margin-top:6px;flex-wrap:wrap}
figure{margin:0}figure.estado{width:180px}figure.publicacion{width:256px}img{width:100%;border-radius:6px;display:block}
figure small{display:block;font-size:12px;opacity:.75;margin-top:4px}ul{margin:2px 0 0;padding-left:16px;font-size:12px;color:#ff6b81}
li.ok{color:#5fd68a;list-style:none;margin-left:-16px}</style>
<h1>Revisión del guion completo · ${fuente}</h1>
<p>Un cuadro de cada escena, ya con todo adentro. Clic en una imagen para verla en grande.</p>${secciones.join('')}</html>`,
  );
  console.log(`\n${total ? `✗ ${total} problema(s)` : '✓ Todo bien'}. Hoja: ${indice}`);
  process.exit(total ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
