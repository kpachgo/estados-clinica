// Dibuja piezas con Remotion. Lo usan el panel (vista previa) y scripts/render-mes.ts.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import type {AddressInfo} from 'node:net';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import type {PiezaProps} from '../src/Pieza';
import type {PortadaProps} from '../src/portadas/Portada';
import type {Problema} from '../src/componentes/Revision';
import type {RevisadoVideo} from '../src/video/RevisionVideo';
import {dentro, servirArchivo} from './archivos';

import {RAIZ, conAliasDatos, datosDe, empresaActiva} from './empresa';
export {RAIZ};
export const EMPRESA = empresaActiva();
export const DATOS = datosDe(EMPRESA); // la carpeta de la empresa con que se trabaja (panel/empresa.ts)
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
// Copias reducidas de las fotos grandes, solo para la vista previa (fuera de datos/: se pueden borrar sin perder nada)
const COPIAS = path.join(os.tmpdir(), 'estados-clinica-vista');
const PESO_GRANDE = 1_500_000; // bytes: una foto así tarda en decodificarse
const LADO_COPIA = 2400; // px del lado mayor: de sobra para 1080 de ancho, aun con zoom

// Corre dentro de Chrome: baja la foto a `lado` px de lado mayor y la devuelve en WebP (base64), o null si ya es chica.
// createImageBitmap respeta la rotación EXIF de las fotos de celular, igual que el <img> de las plantillas.
// Va como texto: tsx le agrega ayudantes a las funciones y el navegador no los tiene.
const REDUCIR = `async (url, lado) => {
  const blob = await (await fetch(url)).blob();
  const bmp = await createImageBitmap(blob);
  const k = lado / Math.max(bmp.width, bmp.height);
  if (k >= 1) return null;
  const w = Math.round(bmp.width * k);
  const h = Math.round(bmp.height * k);
  const chico = await createImageBitmap(bmp, {resizeWidth: w, resizeHeight: h, resizeQuality: 'high'});
  const lienzo = new OffscreenCanvas(w, h);
  lienzo.getContext('2d').drawImage(chico, 0, 0);
  const bytes = new Uint8Array(await (await lienzo.convertToBlob({type: 'image/webp', quality: 0.92})).arrayBuffer());
  let texto = '';
  for (let i = 0; i < bytes.length; i += 0x8000) texto += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(texto);
}`;

// Corre dentro de Chrome: cuántos píxeles de dos PNG (base64) son distintos, o -1 si no miden lo mismo. Una diferencia
// de hasta 16 por canal no cuenta: es el ruido de las fotos grandes entre dos dibujos (ver "Detalles conocidos").
const COMPARAR = `async (a, b) => {
  const leer = async (b64) => {
    const bmp = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob());
    const lienzo = new OffscreenCanvas(bmp.width, bmp.height);
    const x = lienzo.getContext('2d');
    x.drawImage(bmp, 0, 0);
    return x.getImageData(0, 0, bmp.width, bmp.height).data;
  };
  const [p, q] = await Promise.all([leer(a), leer(b)]);
  if (p.length !== q.length) return -1;
  let distintos = 0;
  for (let i = 0; i < p.length; i += 4) {
    if (Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])) > 16) distintos++;
  }
  return distintos;
}`;

// vista: true usa copias reducidas de las fotos grandes (la vista previa del panel). La exportación final no la pasa.
// cuadro: dibuja ese cuadro del video (composición Video) en vez de la imagen.
// `problemas` solo trae algo con props.revisar (la hoja de revisión); `video`, con props.revisar y un cuadro.
export type Pintada = {png: Buffer; problemas: Problema[]; video?: RevisadoVideo};
export type Motor = {
  dibujar: (props: PiezaProps, opciones?: {vista?: boolean; cuadro?: number}) => Promise<Pintada>;
  grabar: (props: PiezaProps, archivo: string, avance: (progreso: number) => void) => Promise<void>;
  comparar: (a: Buffer, b: Buffer) => Promise<number>;
  portada: (props: PortadaProps) => Promise<Buffer>; // src/portadas: la portada o la foto de perfil de una red
  cerrar: () => Promise<void>;
};

export async function iniciarMotor(): Promise<Motor> {
  // Sin public dir: las imágenes se sirven en vivo desde la carpeta de la empresa, así una foto recién subida ya sale
  const carpeta = await bundle({
    entryPoint: path.join(RAIZ, 'src', 'index.ts'),
    publicDir: path.join(os.tmpdir(), 'estados-clinica-sin-public'),
    webpackOverride: conAliasDatos(DATOS),
  });
  const servidor = http.createServer((req, res) => {
    const ruta = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    if (ruta.startsWith('/public/.vista/')) return servirArchivo(res, COPIAS, ruta.slice('/public/.vista/'.length), 'max-age=86400');
    if (ruta.startsWith('/public/')) return servirArchivo(res, DATOS, ruta.slice('/public/'.length));
    // El bundle no cambia mientras el motor vive: el navegador lo guarda y cada pieza tarda ~40 ms menos
    servirArchivo(res, carpeta, ruta.slice(1) || 'index.html', 'max-age=86400');
  });
  await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
  const serveUrl = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  // Edge si está (como en bragvideos); si no, Remotion descarga su Chrome
  const navegador = await openBrowser('chrome', {browserExecutable: fs.existsSync(EDGE) ? EDGE : null});

  // Chrome decodifica la foto entera en cada pieza: una de 60 MP suma ~0.5 s. Para la vista previa se usa una copia
  // de 2400 px, hecha una vez por archivo (cambia si la foto cambia). Si algo falla, se usa la original.
  // ponytail: solo `foto`; si AntesDespues llega a usar fotos enormes, reducir también `antes` y `despues`.
  // Una pestaña aparte para el trabajo que se hace dentro de Chrome (reducir fotos, comparar imágenes)
  let pagina: ReturnType<typeof navegador.newPage> | null = null;
  const paginaAux = () =>
    (pagina ??= navegador
      .newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => undefined})
      .then(async (p) => {
        await p.goto({url: `${serveUrl}/public/clinica/clinica.json`, timeout: 30000}); // mismo origen que las fotos
        return p;
      }));
  const copias = new Map<string, Promise<string>>();
  const copiaVista = (ruta: string): Promise<string> => {
    const original = dentro(DATOS, ruta);
    const st = original && fs.existsSync(original) ? fs.statSync(original) : null;
    if (!st || st.size < PESO_GRANDE) return Promise.resolve(ruta);
    const nombre = createHash('sha1').update(`${ruta}|${st.size}|${st.mtimeMs}`).digest('hex').slice(0, 16) + '.webp';
    if (!copias.has(nombre)) {
      const hecha = (async () => {
        if (!fs.existsSync(path.join(COPIAS, nombre))) {
          const url = `${serveUrl}/public/${ruta.split('/').map(encodeURIComponent).join('/')}`;
          const b64 = (await (await paginaAux()).evaluate(`(${REDUCIR})(${JSON.stringify(url)}, ${LADO_COPIA})`)) as string | null;
          if (!b64) return ruta; // muchos bytes pero pocos píxeles: se queda la original
          fs.mkdirSync(COPIAS, {recursive: true});
          fs.writeFileSync(path.join(COPIAS, nombre), Buffer.from(b64, 'base64'));
        }
        return `.vista/${nombre}`;
      })().catch((e) => {
        console.error(`No se pudo reducir ${ruta} para la vista previa (se usa la original):`, e);
        return ruta;
      });
      copias.set(nombre, hecha);
    }
    return copias.get(nombre)!;
  };

  // Estado y Publicacion tienen medidas fijas: se eligen una vez y luego solo cambian las props (~200 ms menos por pieza)
  const bases: Record<string, Awaited<ReturnType<typeof selectComposition>>> = {};

  // Una pieza a la vez: varios clics seguidos no saturan el navegador
  let cola: Promise<unknown> = Promise.resolve();
  const dibujar = (pieza: PiezaProps, opciones: {vista?: boolean; cuadro?: number} = {}): Promise<Pintada> => {
    const trabajo = cola.then(async () => {
      const foto = pieza.datos.foto;
      const props = opciones.vista && typeof foto === 'string' && foto ? {...pieza, datos: {...pieza.datos, foto: await copiaVista(foto)}} : pieza;
      const enVideo = opciones.cuadro !== undefined;
      const id = enVideo ? 'Video' : props.formato === 'estado' ? 'Estado' : 'Publicacion';
      // Video saca sus medidas y su duración de las props (calculateMetadata): se elige en cada cuadro
      const composition = enVideo
        ? await selectComposition({serveUrl, id, inputProps: props, puppeteerInstance: navegador})
        : {...(bases[id] ??= await selectComposition({serveUrl, id, inputProps: props, puppeteerInstance: navegador})), props};
      let problemas: Problema[] = [];
      let video: RevisadoVideo | undefined;
      const {buffer} = await renderStill({
        composition,
        serveUrl,
        inputProps: props,
        puppeteerInstance: navegador,
        imageFormat: 'png',
        frame: opciones.cuadro ?? 0,
        // Las capas de revisión (src/componentes/Revision.tsx y src/video/RevisionVideo.tsx) escriben aquí lo que encontraron
        onBrowserLog: (log) => {
          if (log.text.startsWith('REVISION ')) problemas = JSON.parse(log.text.slice('REVISION '.length));
          if (log.text.startsWith('VIDEO ')) video = JSON.parse(log.text.slice('VIDEO '.length));
        },
      });
      return {png: buffer as Buffer, problemas, video};
    });
    cola = trabajo.catch(() => undefined);
    return trabajo;
  };

  // Una portada de las redes, en la misma cola que las piezas (con la foto original: es la final)
  const portada = (props: PortadaProps): Promise<Buffer> => {
    const trabajo = cola.then(async () => {
      const composition = await selectComposition({serveUrl, id: 'Portada', inputProps: props, puppeteerInstance: navegador});
      const {buffer} = await renderStill({composition, serveUrl, inputProps: props, puppeteerInstance: navegador, imageFormat: 'png'});
      return buffer as Buffer;
    });
    cola = trabajo.catch(() => undefined);
    return trabajo;
  };

  // Un video (composición Video, src/video): aparte de la cola de las imágenes, así la vista previa sigue respondiendo.
  // Con la foto original, como la exportación final. Se escribe aparte y se renombra: uno a medias no pisa al anterior.
  const grabar = async (props: PiezaProps, archivo: string, avance: (progreso: number) => void) => {
    // Video usa calculateMetadata (las medidas salen del formato): se elige en cada video
    const composition = await selectComposition({serveUrl, id: 'Video', inputProps: props, puppeteerInstance: navegador});
    const parcial = archivo.replace(/\.mp4$/, '.parcial.mp4');
    await renderMedia({
      composition,
      serveUrl,
      inputProps: props,
      puppeteerInstance: navegador,
      codec: 'h264',
      crf: 18, // 1080 para Instagram y WhatsApp (como render:instagram en CONTEXTO_VIDEOS.md)
      colorSpace: 'bt709',
      jpegQuality: 100, // los cuadros salen en JPG (80 por defecto): letras más nítidas antes de que Instagram comprima
      outputLocation: parcial,
      onProgress: ({progress}) => avance(progress),
    });
    fs.renameSync(parcial, archivo);
  };

  const comparar = async (a: Buffer, b: Buffer) =>
    (await (await paginaAux()).evaluate(`(${COMPARAR})(${JSON.stringify(a.toString('base64'))}, ${JSON.stringify(b.toString('base64'))})`)) as number;

  return {
    dibujar,
    grabar,
    comparar,
    portada,
    cerrar: async () => {
      await navegador.close({silent: true});
      servidor.close();
    },
  };
}
