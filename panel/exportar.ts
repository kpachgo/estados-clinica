// Saca las imágenes finales de un mes a datos/meses/AAAA-MM/salida/ (paso 5 del panel y npm run render), con las
// fotos originales: no pasa `vista` al motor. Lo que no cambió desde la última vez no se vuelve a dibujar: cada imagen
// tiene su firma en salida/.firmas.json (sus datos, la clínica, las fechas de sus archivos y la versión de las plantillas).
import {validarCapas, type Capas} from '../src/video/capas';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {BandaEleven, Calendario, PiezaMes, VideoGuardado, idVideo, piezaDeVideo, piezasDelMes} from '../src/lib/calendario';
import {DATOS, RAIZ, Motor} from './motor';
import {textoAuto, textoFeed} from './textos';

export const carpetaSalida = (mes: string) => path.join(DATOS, 'meses', mes, 'salida');
const rutaFirmas = (mes: string) => path.join(carpetaSalida(mes), '.firmas.json');
const fecha = (p: string) => (fs.existsSync(p) ? fs.statSync(p).mtimeMs : 0);

// La versión de las plantillas: la fecha del archivo más nuevo de src/. Si cambia un diseño, todo se vuelve a dibujar.
function versionPlantillas(dir = path.join(RAIZ, 'src')): number {
  return Math.max(0, ...fs.readdirSync(dir, {withFileTypes: true}).map((d) =>
    d.isDirectory() ? versionPlantillas(path.join(dir, d.name)) : fecha(path.join(dir, d.name))));
}

// Los archivos que dibuja una pieza: si se reemplaza uno (la misma ruta), cambia su fecha y la firma
const archivosDe = (datos: Record<string, any>) =>
  [
    datos.foto,
    datos.antes,
    datos.despues,
    ...(datos.decoraciones ?? []).map((d: any) => d.img),
    ...Object.values(datos.clips ?? {}).map((c: any) => c && c.clip), // clips: los videos de cada espacio (formato viejo)
    ...(datos.videoClips ?? []).map((c: any) => c && c.clip), // clips: la pista de video (lista ordenada)
  ].filter((r): r is string => typeof r === 'string' && r !== '');

export function firmaDe(p: Pick<PiezaMes, 'props'>, clinica: Record<string, any>, version: number) {
  const {calendario, ...dibujo} = clinica; // los días de publicación no cambian cómo se ve una pieza
  const logos = ['logo-blanco.png', 'logo-color.png', 'logo-negro.png'].map((n) => fecha(path.join(DATOS, 'clinica', n)));
  const archivos = archivosDe(p.props.datos).map((r) => [r, fecha(path.join(DATOS, r))]);
  return crypto.createHash('sha1').update(JSON.stringify([p.props, dibujo, logos, archivos, version])).digest('hex');
}

// ---------- Videos (paso 2 del panel) ----------
// Se guardan en salida/videos/<slug>_<modo>_<formato>.mp4 con su firma en videos.json. La firma no lleva la versión de
// las plantillas: un video solo queda viejo si cambian los datos de su pieza, la clínica o sus archivos.
export const MODOS_VIDEO = ['resaltar', 'guion'];
export const carpetaVideos = (mes: string) => path.join(carpetaSalida(mes), 'videos');
export const archivoVideo = (slug: string, modo: string, formato: string) => `${slug}_${modo}_${formato}.mp4`;
export const rutaCapas = (mes: string, archivo: string) =>
  path.join(DATOS, 'meses', mes, 'ajustes-video', archivo.replace(/\.mp4$/, '.json'));

export function leerCapas(mes: string, archivo: string): Capas {
  const ruta = rutaCapas(mes, archivo);
  return fs.existsSync(ruta) ? validarCapas(JSON.parse(fs.readFileSync(ruta, 'utf8'))) : {};
}

// En el guion, la firma lleva también sus textos: cambiarlos deja viejo ese video y no el de Resaltar.
// Sin textos cambiados es la misma de antes, así los videos ya hechos siguen al día.
// Con `musica` true lleva `musica: true` (música); sin ella, idéntica a la de hoy para no dejar viejos los ya hechos.
export const firmaVideo = (cal: Calendario, p: PiezaMes, clinica: Record<string, any>, modo: string, musica?: boolean, banda?: BandaEleven) => {
  const guion = modo === 'guion' ? cal.entradas[p.entrada]?.guion : undefined;
  const conGuion = guion && Object.keys(guion).length;
  const vozGuion = modo === 'guion' && p.props.plantilla !== 'VideoClips' ? cal.entradas[p.entrada]?.vozGuion : undefined;
  const entrada = cal.entradas[p.entrada];
  const capas = entrada ? leerCapas(cal.mes, archivoVideo(entrada.slug, modo, p.formato)) : {};
  const props = {...p.props, ...(Object.keys(capas).length ? {capas} : {}), ...(conGuion ? {guion} : {}), ...(musica ? {musica: true} : {}),
    ...(musica && banda ? {banda} : {}), ...(vozGuion?.activa ? {vozGuion} : {})};
  return firmaDe({props}, clinica, 0);
};
const rutaVideos = (mes: string) => path.join(carpetaVideos(mes), 'videos.json');
const leerVideos = (mes: string): Record<string, VideoGuardado> =>
  fs.existsSync(rutaVideos(mes)) ? JSON.parse(fs.readFileSync(rutaVideos(mes), 'utf8')) : {};

// Con `v` null lo borra: el MP4 y su fila (las copias junto a las imágenes las quita limpiar() al generar el mes)
export function guardarVideo(mes: string, archivo: string, v: VideoGuardado | null) {
  const lista = {...leerVideos(mes), [archivo]: v};
  if (!v) {
    delete lista[archivo];
    fs.rmSync(path.join(carpetaVideos(mes), archivo), {force: true});
  }
  fs.writeFileSync(rutaVideos(mes) + '.tmp', JSON.stringify(lista, null, 2) + '\n');
  fs.renameSync(rutaVideos(mes) + '.tmp', rutaVideos(mes));
}

// Los videos hechos, si están al día con el calendario guardado y su nombre en el estudio
export function videosDelMes(mes: string, cal: Calendario, clinica: Record<string, any>) {
  return Object.entries(leerVideos(mes))
    .filter(([archivo]) => fs.existsSync(path.join(carpetaVideos(mes), archivo)))
    .map(([archivo, v]) => {
      const p = piezaDeVideo(cal, v.slug, v.formato);
      return {...v, archivo, musica: v.musica === true, alDia: Boolean(p) && v.firma === firmaVideo(cal, p!, clinica, v.modo, v.musica, v.banda), estudio: p ? idVideo(mes, p, v.slug, v.modo) : null};
    });
}

// texto y textoAuto: el texto para publicar (solo en el feed) y el que se arma solo.
// videos: los que están al día, con su archivo en salida/videos y su ruta junto a la imagen (09-lun_promo-semana-1_resaltar.mp4)
export type PiezaSalida = PiezaMes & {ruta: string; lista: boolean; texto?: string; textoAuto?: string; videos: {modo: string; archivo: string; ruta: string}[]};

// Las piezas del mes, cada una con su ruta en salida/ y si ya está generada con sus datos de ahora
export function piezasDeSalida(mes: string, cal: Calendario, clinica: Record<string, any>): PiezaSalida[] {
  const firmas: Record<string, string> = fs.existsSync(rutaFirmas(mes)) ? JSON.parse(fs.readFileSync(rutaFirmas(mes), 'utf8')) : {};
  const version = versionPlantillas();
  const hechos = leerVideos(mes);
  return piezasDelMes(cal).map((p) => {
    const ruta = `${p.carpeta}/${p.nombre}`;
    const lista = firmas[ruta] === firmaDe(p, clinica, version) && fs.existsSync(path.join(carpetaSalida(mes), ruta));
    const textos = p.formato === 'publicacion' ? {texto: textoFeed(cal, p.entrada, clinica), textoAuto: textoAuto(cal, p.entrada, clinica)} : {};
    const slug = cal.entradas[p.entrada]?.slug; // la promo del mes (-1) no tiene videos
    const videos = MODOS_VIDEO.flatMap((modo) => {
      const archivo = slug && archivoVideo(slug, modo, p.formato);
      const v = archivo && hechos[archivo];
      return v && v.firma === firmaVideo(cal, p, clinica, modo, v.musica, v.banda) && fs.existsSync(path.join(carpetaVideos(mes), archivo))
        ? [{modo, archivo: `videos/${archivo}`, ruta: ruta.replace(/\.png$/, `_${modo}.mp4`)}]
        : [];
    });
    return {...p, ruta, lista, ...textos, videos};
  });
}

// Copia los videos al día junto a su imagen (para el ZIP y la carpeta). Devuelve sus rutas.
export function copiarVideos(mes: string, piezas: PiezaSalida[]) {
  const salida = carpetaSalida(mes);
  const rutas = new Set<string>();
  for (const v of piezas.flatMap((p) => p.videos)) {
    const desde = path.join(salida, v.archivo);
    const hacia = path.join(salida, v.ruta);
    if (fecha(hacia) < fecha(desde)) {
      fs.mkdirSync(path.dirname(hacia), {recursive: true});
      fs.copyFileSync(desde, hacia);
    }
    rutas.add(v.ruta);
  }
  return rutas;
}

// Junto a cada imagen del feed ya generada, un .txt con el mismo nombre y su texto para publicar (así no se pierde
// cuál va con cuál), y en salida/ todos juntos en textos-del-mes.txt. Devuelve las rutas de los .txt.
export function escribirTextos(mes: string, cal: Calendario, clinica: Record<string, any>, piezas = piezasDeSalida(mes, cal, clinica)) {
  const salida = carpetaSalida(mes);
  const conTexto = piezas.filter((p) => p.texto && fs.existsSync(path.join(salida, p.ruta)));
  const bloque = (p: PiezaSalida) => `Imagen: ${p.ruta}\n\n${p.texto}\n`;
  for (const p of conTexto) fs.writeFileSync(path.join(salida, p.ruta.replace(/\.png$/, '.txt')), bloque(p));
  if (fs.existsSync(salida)) {
    fs.writeFileSync(path.join(salida, 'textos-del-mes.txt'),
      `Textos de las publicaciones · ${mes}\n\n` + conTexto.map(bloque).join('\n────────────────────\n\n'));
  }
  return new Set(conTexto.map((p) => p.ruta.replace(/\.png$/, '.txt')));
}

// Quita de las carpetas semana-* los PNG, .txt y copias de videos que ya no son del calendario (o quedaron viejos), y
// las carpetas vacías. Nada más se toca: los videos de salida/videos se quedan.
export function limpiar(mes: string, quedan: Set<string>) {
  const salida = carpetaSalida(mes);
  let quitadas = 0;
  if (!fs.existsSync(salida)) return quitadas;
  for (const semana of fs.readdirSync(salida).filter((n) => /^semana-/.test(n))) {
    const dirSemana = path.join(salida, semana);
    if (!fs.statSync(dirSemana).isDirectory()) continue;
    for (const sub of fs.readdirSync(dirSemana)) {
      const dir = path.join(dirSemana, sub);
      if (!fs.statSync(dir).isDirectory()) continue;
      for (const n of fs.readdirSync(dir).filter((x) => /\.(png|txt|mp4)$/.test(x))) {
        if (!quedan.has(`${semana}/${sub}/${n}`)) {
          fs.rmSync(path.join(dir, n));
          if (n.endsWith('.png')) quitadas++;
        }
      }
      if (!fs.readdirSync(dir).length) fs.rmdirSync(dir);
    }
    if (!fs.readdirSync(dirSemana).length) fs.rmdirSync(dirSemana);
  }
  return quitadas;
}

// Dibuja las que falten o cambiaron y quita de las carpetas de semana los PNG que ya no son del calendario
export async function exportar(
  mes: string,
  cal: Calendario,
  clinica: Record<string, any>,
  motor: Motor,
  avance: (hechas: number, total: number) => void = () => {},
) {
  const salida = carpetaSalida(mes);
  const version = versionPlantillas();
  const piezas = piezasDeSalida(mes, cal, clinica);
  const firmas: Record<string, string> = {};
  let dibujadas = 0;
  for (const [i, p] of piezas.entries()) {
    if (!p.lista) {
      const destino = path.join(salida, p.ruta);
      fs.mkdirSync(path.dirname(destino), {recursive: true});
      fs.writeFileSync(destino, (await motor.dibujar({...p.props, clinica: clinica as any})).png);
      dibujadas++;
    }
    firmas[p.ruta] = firmaDe(p, clinica, version);
    avance(i + 1, piezas.length);
  }
  fs.mkdirSync(salida, {recursive: true});
  fs.writeFileSync(rutaFirmas(mes), JSON.stringify(firmas, null, 2) + '\n');

  const textos = escribirTextos(mes, cal, clinica);
  const quitadas = limpiar(mes, new Set([...Object.keys(firmas), ...textos, ...copiarVideos(mes, piezas)]));
  fs.writeFileSync(path.join(salida, `resumen-${mes}.html`), resumen(mes, piezas));
  return {total: piezas.length, dibujadas, quitadas};
}

// Una página para mirar todo el mes de una vez (se abre desde la carpeta)
function resumen(mes: string, piezas: PiezaSalida[]): string {
  const semanas = [...new Set(piezas.map((p) => p.carpeta.split('/')[0]))];
  const fila = (s: string, tipo: string) =>
    piezas
      .filter((p) => p.carpeta === `${s}/${tipo}`)
      .map((p) => `<figure><img src="${p.ruta}"><figcaption>${p.nombre}</figcaption></figure>`)
      .join('');
  const bloques = semanas
    .map((s) => `<h2>${s}</h2><h3>Historias</h3><div class="g">${fila(s, 'historias')}</div>
<h3>Publicaciones</h3><div class="g p">${fila(s, 'publicaciones')}</div>`)
    .join('');
  return `<!doctype html><html lang="es"><meta charset="utf-8"><title>Resumen ${mes}</title>
<style>body{font-family:system-ui,sans-serif;background:#14161c;color:#eee;margin:24px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.p{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}
img{width:100%;border-radius:8px;display:block}figure{margin:0}figcaption{font-size:12px;opacity:.7;margin-top:4px}
h2{margin-top:40px}h3{font-weight:500;opacity:.7}</style>
<h1>Contenido de ${mes}</h1>${bloques}</html>`;
}
