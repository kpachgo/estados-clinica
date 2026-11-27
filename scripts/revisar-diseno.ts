// Revisa diseños de promos en los casos difíciles (src/lib/revision.ts), con las marcas automáticas.
// Uso: npm run revisar -- [Plantilla|todos] [AAAA-MM]   (por defecto: todos los diseños y el último mes)
// Una plantilla de software (Beneficio…) se revisa con sus propios casos (src/software/casos.ts), sin mes.
// Escribe una hoja en %TEMP%/estados-clinica-revision/ y lista los problemas. Sale con código 1 si encuentra alguno.
// Lo usa Claude antes de entregar un diseño nuevo (ver "Reglas para un diseño nuevo" en CLAUDE.md).
// También revisa su video (Resaltar, src/video): el último cuadro tiene que ser igual a la imagen, en el primero no se
// ve ningún texto (todo entra animado) y cada <Parte> recibe su estilo. Un diseño sin partes solo da un aviso.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {Calendario, Formato} from '../src/lib/calendario';
import {casosRevision} from '../src/lib/revision';
import {DISENOS_PROMO} from '../src/plantillas/disenos';
import {CASOS_SOFTWARE} from '../src/software/casos';
import {CASOS_CLIPS} from '../src/clips/casos';
import type {Problema} from '../src/componentes/Revision';
import {DURACION_RESALTAR} from '../src/video/Video';
import {DATOS, Motor, iniciarMotor} from '../panel/motor';
import type {PiezaProps} from '../src/Pieza';

const QUE: Record<Problema['tipo'], string> = {
  fuera: 'se sale de la pieza',
  zona: 'queda en la franja que tapa Instagram',
  ancho: 'no cabe en su espacio',
  encima: 'queda encima de otro texto',
  logo: 'queda encima del logo',
};
const FORMATOS: Formato[] = ['publicacion', 'estado'];
const html = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// El video de una pieza: devuelve sus problemas, sus partes y los dos cuadros (el primero y el último) para la hoja
async function revisarVideo(motor: Motor, props: PiezaProps) {
  if (props.plantilla === 'VideoClips') { // clips: su video no es la imagen animada, no se compara el último cuadro
    const imagen = await motor.dibujar({...props, revisar: false}, {vista: true});
    return {problemas: [], partes: [], inicio: imagen.png, final: imagen.png};
  }
  const imagen = await motor.dibujar({...props, revisar: false}, {vista: true});
  const final = await motor.dibujar({...props, revisar: false}, {vista: true, cuadro: DURACION_RESALTAR - 1});
  const inicio = await motor.dibujar({...props, revisar: true}, {vista: true, cuadro: 0});
  const distintos = await motor.comparar(imagen.png, final.png);
  const {partes = [], sinEstilo = [], visibles = []} = inicio.video ?? {};
  const problemas = [
    ...(distintos ? [distintos < 0 ? 'el video no mide lo mismo que la imagen' : `el último cuadro no queda igual a la imagen (${distintos} px distintos)`] : []),
    ...sinEstilo.map((p) => `la parte "${p}" no recibe su estilo: envuelve un componente que no pasa style y data-parte`),
    // Sin partes, todo se ve desde el principio: eso ya lo dice el aviso del diseño
    ...(partes.length ? visibles.map((t) => `"${t}" se ve desde el primer cuadro: le falta su <Parte>`) : []),
  ];
  return {problemas, partes, inicio: inicio.png, final: final.png};
}

async function main() {
  const [cual = 'todos', mesPedido] = process.argv.slice(2);
  const casosEspeciales = {...CASOS_SOFTWARE, ...CASOS_CLIPS};
  const software = casosEspeciales[cual];
  const disenos = software
    ? [{plantilla: cual, nombre: cual}]
    : cual === 'todos'
      ? DISENOS_PROMO
      : DISENOS_PROMO.filter((d) => d.plantilla === cual);
  if (!disenos.length) {
    const nombres = [...DISENOS_PROMO.map((d) => d.plantilla), ...Object.keys(casosEspeciales)];
    console.error(`No existe el diseño "${cual}". Diseños: ${nombres.join(', ')} o todos.`);
    process.exit(1);
  }
  const clinica = JSON.parse(fs.readFileSync(path.join(DATOS, 'clinica', 'clinica.json'), 'utf8'));
  let mes = 'prueba';
  let casos: {nombre: string; detalle: string; datos: any; tema: string}[];
  if (software) casos = software.map((c) => ({...c, tema: 'marca'}));
  else {
    const meses = fs.readdirSync(path.join(DATOS, 'meses')).filter((m) => /^\d{4}-\d{2}$/.test(m)).sort();
    mes = mesPedido ?? meses[meses.length - 1];
    const cal: Calendario = JSON.parse(fs.readFileSync(path.join(DATOS, 'meses', mes, 'calendario.json'), 'utf8'));
    const g = cal.global ?? {dia: 1, datos: {}};
    casos = casosRevision(g.datos, g.tema ?? cal.temaBase);
  }
  const salida = path.join(os.tmpdir(), 'estados-clinica-revision');
  fs.rmSync(salida, {recursive: true, force: true});

  console.log(`Revisando ${disenos.length} diseño(s) con ${software ? 'sus casos de prueba' : `los datos de ${mes}`}…`);
  const motor = await iniciarMotor();
  let total = 0;
  const secciones: string[] = [];
  for (const d of disenos) {
    const filas: string[] = [];
    let delDiseno = 0;
    const partes = new Set<string>();
    for (const [i, caso] of casos.entries()) {
      const celdas: string[] = [];
      for (const formato of FORMATOS) {
        const archivo = `${d.plantilla}/${i + 1}-${formato}.png`;
        const props: PiezaProps = {plantilla: d.plantilla, tema: caso.tema, formato, datos: caso.datos, clinica};
        const {png, problemas} = await motor.dibujar({...props, revisar: true}, {vista: true});
        fs.mkdirSync(path.join(salida, d.plantilla), {recursive: true});
        fs.writeFileSync(path.join(salida, archivo), png);
        const video = await revisarVideo(motor, props);
        video.partes.forEach((p) => partes.add(p));
        const [inicio, final] = [archivo.replace('.png', '-video-inicio.png'), archivo.replace('.png', '-video-final.png')];
        fs.writeFileSync(path.join(salida, inicio), video.inicio);
        fs.writeFileSync(path.join(salida, final), video.final);
        delDiseno += problemas.length + video.problemas.length;
        for (const p of problemas) console.log(`  ✗ ${d.nombre} · ${caso.nombre} · ${formato}: "${p.texto}" ${QUE[p.tipo]}`);
        for (const p of video.problemas) console.log(`  ✗ ${d.nombre} · ${caso.nombre} · ${formato} · video: ${p}`);
        const lista = [
          ...problemas.map((p) => `<li>"${html(p.texto)}" ${QUE[p.tipo]}</li>`),
          ...video.problemas.map((p) => `<li>Video: ${html(p)}</li>`),
        ];
        celdas.push(`<figure class="${formato}"><a href="${archivo}"><img src="${archivo}"></a>
<small>Video: <a href="${inicio}">primer cuadro</a> · <a href="${final}">último cuadro</a></small>
<ul>${lista.join('') || '<li class="ok">✓ Sin problemas</li>'}</ul></figure>`);
      }
      filas.push(`<div class="caso"><b>${html(caso.nombre)}</b><small>${html(caso.detalle)}</small><div>${celdas.join('')}</div></div>`);
    }
    total += delDiseno;
    // Sin partes, el video solo mueve la foto: es un aviso (no un error) mientras el diseño no tenga su guía
    const aviso = partes.size || d.plantilla === 'VideoClips' ? '' : ' · ⚠ el video no tiene partes animadas (solo se mueve la foto)'; // clips
    console.log(`${delDiseno ? '✗' : '✓'} ${d.nombre}: ${delDiseno ? `${delDiseno} problema(s)` : 'sin problemas'}${aviso}`);
    if (partes.size) console.log(`    partes del video: ${[...partes].join(', ')}`);
    secciones.push(`<h2>${html(d.nombre)} · ${delDiseno ? `${delDiseno} problema(s)` : '✓ sin problemas'}${html(aviso)}</h2>
<p class="partes">${partes.size ? `Partes del video: ${html([...partes].join(', '))}` : 'El video no tiene partes animadas.'}</p>
<div class="g">${filas.join('')}</div>`);
  }
  await motor.cerrar();

  const indice = path.join(salida, 'index.html');
  fs.writeFileSync(
    indice,
    `<!doctype html><html lang="es"><meta charset="utf-8"><title>Revisión de diseños</title>
<style>body{font-family:system-ui,sans-serif;background:#14161c;color:#eee;margin:24px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:14px}
.caso{background:#1d2028;border-radius:12px;padding:12px}.caso small{display:block;opacity:.6;margin:2px 0 8px}
.caso>div{display:flex;gap:10px;align-items:flex-start}figure{margin:0;min-width:0}
figure.publicacion{flex:.8}figure.estado{flex:.5625}img{width:100%;border-radius:6px;display:block}
ul{margin:6px 0 0;padding-left:16px;font-size:12px;color:#ff6b81}li.ok{color:#5fd68a;list-style:none;margin-left:-16px}
figure small{display:block;font-size:12px;opacity:.7;margin-top:4px}a{color:#8cc8ff}.partes{opacity:.7;margin-top:-6px}</style>
<h1>Revisión de diseños · datos de ${mes}</h1>${secciones.join('')}</html>`,
  );
  console.log(`\n${total ? `✗ ${total} problema(s)` : '✓ Todo bien'}. Hoja: ${indice}`);
  process.exit(total ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
