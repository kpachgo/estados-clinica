// Panel de la clínica: npm run dev → http://localhost:3000 (o el siguiente puerto libre)
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import {exec, execFile, spawn} from 'node:child_process';
import {pipeline} from 'node:stream/promises';
import {DATOS, RAIZ, iniciarMotor, Motor} from './motor';
import {servirArchivo} from './archivos';
import {
  MODOS_VIDEO,
  archivoVideo,
  carpetaSalida,
  carpetaVideos,
  copiarVideos,
  escribirTextos,
  exportar,
  firmaVideo,
  guardarVideo,
  limpiar,
  piezasDeSalida,
  videosDelMes,
} from './exportar';
import {Calendario, NOMBRES_MES, piezaDeVideo, propsDeVideo} from '../src/lib/calendario';
import {asegurarMusica, asegurarMusicaVideo} from './musica'; // clips: la música de fondo sintetizada · música: la de Resaltar y Guion
import {asegurarNarracion, chatterboxDisponible, narracionesDe, sugerirNarracion, vocesDisponibles} from './narracion'; // clips: el narrador con voz (Chatterbox + DeepSeek)
import {revisarNarracion} from '../src/clips/guias'; // clips: alarga el cierre o detiene si la voz no cabe
import {FPS, camposDe, cuadrosDe, escenasDe} from '../src/video/escenas';
import {temas} from '../src/marca/temas';
import {DISENOS_PROMO} from '../src/plantillas/disenos';
import {ESTILOS} from '../src/estilos';
import {casosRevision} from '../src/lib/revision';
import {ICONOS} from '../src/componentes/Iconos';

const CLINICA = path.join(DATOS, 'clinica', 'clinica.json');
// Tips, testimonios, casos, recordatorios y fechas especiales que se reutilizan cada mes (paso 3 del panel)
const CONTENIDO = path.join(DATOS, 'biblioteca', 'contenido.json');
const TIPOS_CONTENIDO = ['resultados', 'tips', 'testimonios', 'recordatorios', 'fechas', 'videosClips']; // clips
const MES = /^\d{4}-(0[1-9]|1[0-2])$/;
const MEDIO = /\.(png|jpe?g|webp|mp4|mov|webm)$/i;
// Únicas carpetas donde el panel sube y borra archivos
const CARPETA = /^(clinica|biblioteca\/(fotos|recortes|decoraciones|casos|clips)|meses\/\d{4}-\d{2}\/(imagenes|videos))$/; // clips: biblioteca/clips

// "Generar el mes" (paso 5): uno a la vez por mes; el panel pregunta cómo va
const trabajos = new Map<string, {corriendo: boolean; hechas: number; total: number; error?: string; resultado?: {total: number; dibujadas: number; quitadas: number}}>();
// El video que se está haciendo (paso 2): uno a la vez, porque cada uno ocupa el procesador ~1 minuto
type Grabacion = {mes: string; slug: string; formato: string; modo: string; corriendo: boolean; progreso: number; error?: string; aviso?: string; paso?: 'voz' | 'musica' | 'video'; frase?: number; frases?: number}; // clips: en qué paso va (voz del narrador, música o armado), qué frase va y un aviso (p. ej. "se hizo sin voz")
let grabacion: Grabacion | null = null;
// El estudio de Remotion (npm run estudio) para ver los videos con su línea de tiempo; el panel lo abre si hace falta
const PUERTO_ESTUDIO = 3100;
// El tar de Windows (bsdtar) sabe hacer ZIP; el de Git no, por eso la ruta completa
const TAR = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe');

let motor: Motor | null = null;
let errorMotor = '';
const motorListo = iniciarMotor().then(
  (m) => (motor = m),
  (e) => {
    errorMotor = String(e?.message ?? e);
    console.error('No se pudo preparar el motor:', e);
  },
);

const leerJson = (p: string) => JSON.parse(fs.readFileSync(p, 'utf8'));
// Se escribe aparte y se renombra: si algo se corta a medias, el archivo anterior queda entero
const escribirJson = (p: string, d: unknown) => {
  fs.writeFileSync(p + '.tmp', JSON.stringify(d, null, 2) + '\n');
  fs.renameSync(p + '.tmp', p);
};
const rutaMes = (mes: string) => path.join(DATOS, 'meses', mes, 'calendario.json');

const responder = (res: http.ServerResponse, codigo: number, cuerpo: unknown) => {
  res.writeHead(codigo, {'Content-Type': 'application/json; charset=utf-8'});
  res.end(JSON.stringify(cuerpo));
};

const leerCuerpo = (req: http.IncomingMessage): Promise<any> =>
  new Promise((ok, mal) => {
    let texto = '';
    req.on('data', (c) => {
      texto += c;
      if (texto.length > 2_000_000) req.destroy(new Error('El cuerpo es demasiado grande'));
    });
    req.on('error', mal);
    req.on('end', () => {
      try {
        ok(JSON.parse(texto));
      } catch {
        mal(new Error('JSON inválido'));
      }
    });
  });

// foto.jpg → foto-2.jpg si ya existe: subir nunca pisa otro archivo
const nombreLibre = (p: string) => {
  if (!fs.existsSync(p)) return p;
  const {dir, name, ext} = path.parse(p);
  for (let i = 2; ; i++) {
    const q = path.join(dir, `${name}-${i}${ext}`);
    if (!fs.existsSync(q)) return q;
  }
};

async function api(req: http.IncomingMessage, res: http.ServerResponse, url: URL) {
  const r = url.pathname;
  const m = req.method;

  if (r === '/api/estado') return responder(res, 200, {motor: motor ? 'listo' : errorMotor ? 'error' : 'preparando', error: errorMotor});

  if (r === '/api/opciones') {
    return responder(res, 200, {
      temas: Object.keys(temas(leerJson(CLINICA))),
      iconos: ICONOS,
      meses: NOMBRES_MES,
      // con estilo: si el contenido del mes tiene el estilo de ese diseño (si no, usa el del Clásico)
      disenos: DISENOS_PROMO.map((d) => ({...d, estilo: d.plantilla in ESTILOS})),
    });
  }

  if (r === '/api/clinica') {
    if (m === 'GET') return responder(res, 200, leerJson(CLINICA));
    if (m === 'PUT') {
      const d = await leerCuerpo(req);
      if (typeof d?.nombre !== 'string' || typeof d?.colores !== 'object') return responder(res, 400, {error: 'Faltan el nombre o los colores'});
      escribirJson(CLINICA, d);
      return responder(res, 200, {ok: true});
    }
  }

  if (r === '/api/archivos') {
    const carpeta = url.searchParams.get('carpeta') ?? '';
    if (!CARPETA.test(carpeta)) return responder(res, 400, {error: 'Carpeta no permitida'});
    const dir = path.join(DATOS, carpeta);
    const lista = fs.existsSync(dir)
      ? fs.readdirSync(dir).filter((n) => MEDIO.test(n)).map((n) => ({nombre: n, ruta: `${carpeta}/${n}`}))
      : [];
    return responder(res, 200, lista);
  }

  if (r === '/api/archivo' && (m === 'PUT' || m === 'DELETE')) {
    const ruta = url.searchParams.get('ruta') ?? '';
    const carpeta = path.posix.dirname(ruta);
    const nombre = path.posix.basename(ruta);
    if (!CARPETA.test(carpeta) || !MEDIO.test(nombre) || !/^[\w .()-]+$/.test(nombre)) {
      return responder(res, 400, {error: 'Ruta no permitida'});
    }
    let destino = path.join(DATOS, carpeta, nombre);
    if (m === 'DELETE') {
      fs.rmSync(destino, {force: true});
      return responder(res, 200, {ok: true});
    }
    fs.mkdirSync(path.dirname(destino), {recursive: true});
    if (url.searchParams.get('reemplazar') !== '1') destino = nombreLibre(destino);
    await pipeline(req, fs.createWriteStream(destino));
    return responder(res, 200, {ruta: `${carpeta}/${path.basename(destino)}`});
  }

  if (r === '/api/meses') {
    if (m === 'GET') {
      const dir = path.join(DATOS, 'meses');
      const meses = fs
        .readdirSync(dir)
        .filter((n) => MES.test(n) && fs.existsSync(rutaMes(n)))
        .sort()
        .reverse()
        .map((mes) => {
          const c: Calendario = leerJson(rutaMes(mes));
          return {mes, aprobada: Boolean(c.global?.aprobada), piezas: c.entradas.length};
        });
      return responder(res, 200, meses);
    }
    if (m === 'POST') {
      const {mes} = await leerCuerpo(req);
      if (!MES.test(mes ?? '')) return responder(res, 400, {error: 'El mes debe ser AAAA-MM'});
      if (fs.existsSync(rutaMes(mes))) return responder(res, 409, {error: 'Ese mes ya existe'});
      for (const sub of ['imagenes', 'videos']) fs.mkdirSync(path.join(DATOS, 'meses', mes, sub), {recursive: true});
      const nuevo: Calendario = {
        mes,
        temaBase: 'marca',
        global: {dia: 1, aprobada: false, datos: {encabezado: 'Promociones', titulo: NOMBRES_MES[Number(mes.slice(5)) - 1], promos: []}},
        entradas: [],
      };
      escribirJson(rutaMes(mes), nuevo);
      return responder(res, 200, {ok: true});
    }
  }

  if (r === '/api/mes') {
    const mes = url.searchParams.get('mes') ?? '';
    if (!MES.test(mes) || !fs.existsSync(rutaMes(mes))) return responder(res, 404, {error: 'Ese mes no existe'});
    if (m === 'GET') return responder(res, 200, leerJson(rutaMes(mes)));
    if (m === 'PUT') {
      const d = await leerCuerpo(req);
      if (d?.mes !== mes || !Array.isArray(d?.entradas)) return responder(res, 400, {error: 'Calendario inválido'});
      escribirJson(rutaMes(mes), d);
      return responder(res, 200, {ok: true});
    }
    if (m === 'DELETE') {
      if (grabacion?.corriendo && grabacion.mes === mes) return responder(res, 409, {error: 'Se está haciendo un video de ese mes: espera a que termine'});
      if (trabajos.get(mes)?.corriendo) return responder(res, 409, {error: 'Se está generando ese mes: espera a que termine'});
      // No se borra de verdad: el mes se mueve a datos/papelera para poder recuperarlo
      const ahora = new Date();
      const sello = `${mes}_${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}_${String(ahora.getHours()).padStart(2, '0')}${String(ahora.getMinutes()).padStart(2, '0')}`;
      const papelera = path.join(DATOS, 'papelera');
      fs.mkdirSync(papelera, {recursive: true});
      fs.renameSync(path.join(DATOS, 'meses', mes), path.join(papelera, sello));
      return responder(res, 200, {ok: true, papelera: `papelera/${sello}`});
    }
  }

  if (r === '/api/contenido') {
    if (m === 'GET') {
      const biblioteca = fs.existsSync(CONTENIDO) ? leerJson(CONTENIDO) : {};
      for (const t of TIPOS_CONTENIDO) biblioteca[t] = biblioteca[t] ?? [];
      // En qué meses se usó cada elemento de la biblioteca
      const usos: Record<string, string[]> = {};
      for (const mes of fs.readdirSync(path.join(DATOS, 'meses')).filter((n) => MES.test(n) && fs.existsSync(rutaMes(n))).sort()) {
        for (const e of (leerJson(rutaMes(mes)) as Calendario).entradas) {
          if (e.contenido) (usos[e.contenido] ??= []).push(mes);
        }
      }
      return responder(res, 200, {biblioteca, usos});
    }
    if (m === 'PUT') {
      const d = await leerCuerpo(req);
      if (!TIPOS_CONTENIDO.every((t) => Array.isArray(d?.[t]))) return responder(res, 400, {error: 'Biblioteca inválida'});
      escribirJson(CONTENIDO, d);
      return responder(res, 200, {ok: true});
    }
  }

  if (r === '/api/vista' && m === 'POST') {
    const p = await leerCuerpo(req);
    await motorListo;
    if (!motor) return responder(res, 503, {error: `El motor no arrancó: ${errorMotor}`});
    // Con `cuadro`, un cuadro del video (las miniaturas de las escenas del guion): modo, cuenta y guion son del video
    const cuadro = Number.isInteger(p.cuadro) && p.cuadro >= 0 ? p.cuadro : undefined;
    const video = cuadro === undefined ? {} : {modo: p.modo === 'guion' ? ('guion' as const) : undefined, cuenta: Number(p.cuenta) || undefined, guion: p.guion};
    const {png, problemas} = await motor.dibujar(
      {plantilla: p.plantilla, tema: p.tema, formato: p.formato, datos: p.datos, estilo: p.estilo, clinica: leerJson(CLINICA), revisar: Boolean(p.revisar), ...video},
      {vista: true, cuadro}, // fotos grandes reducidas: la vista previa sale en ~0.3 s
    );
    // Con revisar, los problemas que encontró la pieza van en un encabezado (la imagen lleva las marcas)
    res.writeHead(200, {'Content-Type': 'image/png', 'Cache-Control': 'no-store', 'X-Revision': encodeURIComponent(JSON.stringify(problemas))});
    return res.end(png);
  }

  // Las escenas del guion con sus textos (los campos del editor del panel) y el cuadro de cada una para su miniatura
  if (r === '/api/guion' && m === 'POST') {
    const {datos, cuenta} = await leerCuerpo(req);
    const campos = camposDe(datos ?? {}, leerJson(CLINICA), Number(cuenta) || undefined);
    const escenas = cuadrosDe(escenasDe(datos ?? {}, Number(cuenta) || undefined), FPS).map((x) => ({
      ...x,
      cuadro: x.desde + x.dur - 12, // ya con todo adentro, antes de que empiece a irse
      campos: campos[x.clave],
    }));
    return responder(res, 200, {escenas});
  }

  // Paso 5: las piezas del mes con su ruta en salida/ y si ya están generadas; POST las genera
  if (r === '/api/salida') {
    const mes = url.searchParams.get('mes') ?? '';
    if (!MES.test(mes) || !fs.existsSync(rutaMes(mes))) return responder(res, 404, {error: 'Ese mes no existe'});
    const trabajo = trabajos.get(mes) ?? {corriendo: false, hechas: 0, total: 0};
    if (m === 'GET') return responder(res, 200, {trabajo, piezas: piezasDeSalida(mes, leerJson(rutaMes(mes)), leerJson(CLINICA))});
    if (m === 'POST') {
      if (trabajo.corriendo) return responder(res, 409, {error: 'Ya se está generando'});
      await motorListo;
      if (!motor) return responder(res, 503, {error: `El motor no arrancó: ${errorMotor}`});
      const nuevo = {corriendo: true, hechas: 0, total: 0};
      trabajos.set(mes, nuevo);
      exportar(mes, leerJson(rutaMes(mes)), leerJson(CLINICA), motor, (hechas, total) => Object.assign(nuevo, {hechas, total})).then(
        (resultado) => Object.assign(nuevo, {corriendo: false, resultado}),
        (e) => Object.assign(nuevo, {corriendo: false, error: String(e?.message ?? e).split('\n')[0]}),
      );
      return responder(res, 202, {ok: true});
    }
  }

  // El mes o una semana en ZIP (solo lo que ya está generado)
  if (r === '/api/zip') {
    const mes = url.searchParams.get('mes') ?? '';
    const semana = url.searchParams.get('semana');
    const salida = carpetaSalida(mes);
    if (!MES.test(mes) || !fs.existsSync(salida)) return responder(res, 404, {error: 'Todavía no hay nada generado'});
    const semanas = fs.readdirSync(salida).filter((n) => /^semana-[\w-]+$/.test(n) && (!semana || n === semana));
    if (!semanas.length) return responder(res, 404, {error: 'Esa semana no está generada'});
    // Los textos del feed al día con el calendario guardado (pueden haber cambiado sin volver a generar)
    const cal = leerJson(rutaMes(mes));
    const clinica = leerJson(CLINICA);
    const piezas = piezasDeSalida(mes, cal, clinica);
    const textos = escribirTextos(mes, cal, clinica, piezas);
    const videos = copiarVideos(mes, piezas);
    limpiar(mes, new Set([...piezas.filter((p) => fs.existsSync(path.join(salida, p.ruta))).map((p) => p.ruta), ...textos, ...videos]));
    const zip = path.join(os.tmpdir(), `estados-clinica-${Date.now()}.zip`);
    const extra = !semana && fs.existsSync(path.join(salida, 'textos-del-mes.txt')) ? ['textos-del-mes.txt'] : [];
    await new Promise<void>((ok, mal) => execFile(TAR, ['-a', '-c', '-f', zip, '-C', salida, ...semanas, ...extra], (e) => (e ? mal(e) : ok())));
    const nombre = `${leerJson(CLINICA).nombre}-${mes}${semana ? '-' + semana.split('_')[0] : ''}.zip`.replace(/[^\w.-]+/g, '-');
    res.writeHead(200, {'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${nombre}"`, 'Content-Length': fs.statSync(zip).size});
    await pipeline(fs.createReadStream(zip), res);
    fs.rmSync(zip, {force: true});
    return;
  }

  // Videos (paso 2): GET los hechos del mes y cómo va el que se está haciendo; POST hace uno con el calendario guardado
  if (r === '/api/videos') {
    const mes = url.searchParams.get('mes') ?? '';
    if (!MES.test(mes) || !fs.existsSync(rutaMes(mes))) return responder(res, 404, {error: 'Ese mes no existe'});
    const cal: Calendario = leerJson(rutaMes(mes));
    const clinica = leerJson(CLINICA);
    if (m === 'GET') return responder(res, 200, {trabajo: grabacion?.mes === mes ? grabacion : null, videos: videosDelMes(mes, cal, clinica)});
    if (m === 'POST') {
      const {slug, formato, modo, musica} = await leerCuerpo(req); // música: la casilla "🎵 Con música y efectos"
      if (typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug) || !MODOS_VIDEO.includes(modo) || !['estado', 'publicacion'].includes(formato)) {
        return responder(res, 400, {error: 'Faltan la pieza, el tamaño o el tipo de video'});
      }
      if (grabacion?.corriendo) return responder(res, 409, {error: 'Ya se está haciendo otro video: espera a que termine'});
      const p = piezaDeVideo(cal, slug, formato);
      if (!p) return responder(res, 404, {error: 'Esa pieza no está en el calendario guardado con un día y en ese formato'});
      await motorListo;
      if (!motor) return responder(res, 503, {error: `El motor no arrancó: ${errorMotor}`});
      const archivo = archivoVideo(slug, modo, formato);
      const firma = firmaVideo(cal, p, clinica, modo, musica === true ? true : undefined); // música: la firma lleva musica:true si se pidió
      const props = propsDeVideo(cal, p, modo);
      const esVideoClips = props.plantilla === 'VideoClips'; // clips
      // clips: se responde 202 enseguida (la voz puede tardar ~20 s en cargar el modelo) y la voz + el video se hacen después,
      // sin esperar: el panel pregunta el avance y puede decir "frase 2 de 5" en vez de quedarse en 0 %.
      const g: Grabacion = (grabacion = {mes, slug, formato, modo, corriendo: true, progreso: 0, paso: esVideoClips ? 'voz' : 'video'}); // clips
      fs.mkdirSync(carpetaVideos(mes), {recursive: true});
      (async () => {
        if (esVideoClips) { // clips: las voces del narrador (Chatterbox) y la música de fondo sintetizada
          const falta = chatterboxDisponible(); // clips
          const tieneFrases = Object.values(props.datos.clips ?? {}).some((c: any) => c?.narracion) || Boolean(props.datos.cierreNarracion); // clips
          if (!falta.ok && tieneFrases) { // clips: sin Chatterbox y con frases, el video se hace sin voz (no falla)
            g.aviso = 'Se hizo sin voz: el narrador no está instalado en esta PC.'; // clips
          } else { // clips
            props.datos = await narracionesDe(props.datos, (frase, frases) => Object.assign(g, {frase, frases})); // clips
            const rv = revisarNarracion(props.datos); // clips: si la voz no cabe, alarga el cierre o detiene con un mensaje
            if ('error' in rv) throw new Error(rv.error); // clips
            if (rv.extra) props.datos = {...props.datos, extraCierre: rv.extra}; // clips
          } // clips
          g.paso = 'musica'; // clips
          const m = asegurarMusica(props.datos); // clips
          if (m) props.datos = {...props.datos, musicaAudio: m.ruta}; // clips
          g.paso = 'video'; // clips
        } else if (musica === true) { // música: la misma música sintetizada de los clips, para Resaltar y Guion completo
          g.paso = 'musica'; // música
          const m = asegurarMusicaVideo(props); // música
          if (m) props.musicaAudio = m.ruta; // música
          g.paso = 'video'; // música
        }
        await motor.grabar({...props, clinica}, path.join(carpetaVideos(mes), archivo), (x) => (g.progreso = x));
      })().then(
        () => {
          guardarVideo(mes, archivo, {slug, modo, formato, firma, fecha: new Date().toISOString(), ...(musica === true ? {musica: true} : {})}); // música: solo true se guarda
          g.corriendo = false;
        },
        (e) => {
          console.error(e);
          Object.assign(g, {corriendo: false, error: String(e?.message ?? e).split('\n')[0]});
        },
      );
      return responder(res, 202, {ok: true});
    }
    if (m === 'DELETE') {
      const archivo = url.searchParams.get('archivo') ?? '';
      if (!videosDelMes(mes, cal, clinica).some((v) => v.archivo === archivo)) return responder(res, 404, {error: 'Ese video no existe'});
      if (grabacion?.corriendo && archivoVideo(grabacion.slug, grabacion.modo, grabacion.formato) === archivo) {
        return responder(res, 409, {error: 'Ese video se está haciendo: espera a que termine'});
      }
      guardarVideo(mes, archivo, null);
      return responder(res, 200, {ok: true});
    }
  }

  // Narrador de "Video con clips" (clips): generar una frase con Chatterbox (▶ Escuchar) y pedir frases a DeepSeek
  if (r === '/api/narracion' && m === 'POST') {
    const {texto, voz, maxSegundos} = await leerCuerpo(req);
    if (typeof texto !== 'string' || !texto.trim()) return responder(res, 400, {error: 'Falta el texto de la narración'});
    const n = await asegurarNarracion(texto.trim(), typeof voz === 'string' ? voz : 'neutra', Number(maxSegundos) || undefined);
    return responder(res, 200, n);
  }

  // Las voces del narrador (clips): 'neutra' primero y después cada <chatterbox>/voces/<id>.wav. Trae también si
  // Chatterbox está instalado en esta PC y, si no, el motivo, para que el panel desactive la voz sin romper lo demás.
  if (r === '/api/voces' && m === 'GET') {
    const falta = chatterboxDisponible(); // clips
    return responder(res, 200, falta.ok
      ? {voces: vocesDisponibles(), disponible: true} // clips
      : {voces: vocesDisponibles(), disponible: false, motivo: falta.motivo}); // clips
  }

  if (r === '/api/sugerir-narracion' && m === 'POST') {
    const {datos, clave} = await leerCuerpo(req);
    if (typeof datos !== 'object') return responder(res, 400, {error: 'Faltan los datos de la pieza'});
    return responder(res, 200, await sugerirNarracion(datos, typeof clave === 'string' ? clave : undefined));
  }

  // Abre el estudio de Remotion si no está abierto y dice dónde está (el panel abre la pestaña)
  if (r === '/api/estudio' && m === 'POST') {
    if (!(await ocupado(PUERTO_ESTUDIO))) {
      spawn('npm', ['run', 'estudio', '--', '--no-open'], {cwd: RAIZ, shell: true, stdio: 'ignore', windowsHide: true});
      for (let i = 0; i < 120 && !(await ocupado(PUERTO_ESTUDIO)); i++) await new Promise((ok) => setTimeout(ok, 500));
    }
    return responder(res, 200, {url: `http://localhost:${PUERTO_ESTUDIO}`});
  }

  // Abre la carpeta del mes en el Explorador de Windows
  if (r === '/api/abrir' && m === 'POST') {
    const mes = url.searchParams.get('mes') ?? '';
    if (!MES.test(mes) || !fs.existsSync(rutaMes(mes))) return responder(res, 404, {error: 'Ese mes no existe'});
    fs.mkdirSync(carpetaSalida(mes), {recursive: true});
    execFile('explorer.exe', [carpetaSalida(mes)], () => {}); // explorer sale con código 1 aunque abra bien
    return responder(res, 200, {ok: true});
  }

  // Los casos difíciles para la hoja de revisión de un diseño (src/lib/revision.ts)
  if (r === '/api/revision' && m === 'POST') {
    const p = await leerCuerpo(req);
    if (typeof p?.datos !== 'object' || typeof p?.tema !== 'string') return responder(res, 400, {error: 'Faltan los datos o el tema'});
    return responder(res, 200, {casos: casosRevision(p.datos, p.tema)});
  }

  responder(res, 404, {error: 'No existe'});
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (url.pathname.startsWith('/datos/')) {
      return servirArchivo(res, DATOS, decodeURIComponent(url.pathname.slice('/datos/'.length)), undefined, req.headers.range);
    }
    if (url.pathname === '/') return servirArchivo(res, path.join(RAIZ, 'panel'), 'index.html');
    if (url.pathname === '/clips.js') return servirArchivo(res, path.join(RAIZ, 'panel'), 'clips.js'); // clips
    responder(res, 404, {error: 'No existe'});
  } catch (e: any) {
    console.error(e);
    if (!res.headersSent) responder(res, 500, {error: String(e?.message ?? e).split('\n')[0]});
    else res.end();
  }
});

// Remotion cierra pestañas por su cuenta después de un error; que eso no tumbe el panel
process.on('unhandledRejection', (e) => console.error('Aviso:', e));

// Otro estudio puede escuchar solo en IPv6 y no dar error al ocupar el puerto: se pregunta antes
const ocupado = (p: number) =>
  fetch(`http://localhost:${p}`, {signal: AbortSignal.timeout(800)}).then(
    () => true,
    (e) => e?.name === 'TimeoutError',
  );

(async () => {
  let puerto = 3000;
  while (await ocupado(puerto)) puerto++;
  servidor.listen(puerto, '127.0.0.1', () => { // clips: en IPv4, así el servidor de OffthreadVideo de Remotion no toma este mismo puerto
    const url = `http://localhost:${puerto}`;
    console.log(`Panel de ${leerJson(CLINICA).nombre}: ${url}`);
    console.log('Preparando el motor de imágenes (la primera vez tarda un poco)…');
    motorListo.then(() => motor && console.log('Motor listo.'));
    if (!process.argv.includes('--sin-abrir')) exec(`start "" "${url}"`);
  });
})();
