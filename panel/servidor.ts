// Panel de la clínica: npm run dev → http://localhost:3000 (o el siguiente puerto libre)
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import {exec, execFile, spawn} from 'node:child_process';
import {pipeline} from 'node:stream/promises';
import {DATOS, EMPRESA, RAIZ, iniciarMotor, Motor} from './motor';
import {EMPRESAS, crearEmpresa, elegirEmpresa, listarEmpresas} from './empresa';
import {CAMBIO_DE_EMPRESA} from './iniciar';
import {servirArchivo} from './archivos';
import {
  MODOS_VIDEO, leerCapas, rutaCapas,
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
import {Calendario, NOMBRES_MES, clinicaDelMes, piezaDeVideo, propsDeVideo} from '../src/lib/calendario';
import {bibliotecaAudio, crearAudio, mezclaVideo, plan as planAudio, seleccionAnterior, validarBanda, faltantes} from './mezcla';
import {asegurarMusica} from './musica'; // clips: la música de fondo sintetizada · música: la de Resaltar y Guion
import {
  asegurarNarracion, estadoVoz, guardarClaveVoz, narracionesDe, narradorDisponible, narrarGuion, RequiereGeneracion, sugerirGuion,
  probarVoz, sugerirNarracion, vocesDisponibles,
} from './narracion';
import {revisarNarracion} from '../src/clips/guias'; // clips: alarga el cierre o detiene si la voz no cabe
import {validarCapas} from '../src/video/capas';
import {fraseInicial} from '../src/video/voz-guion';
import {FPS, camposDe, cuadrosDe, escenasDe} from '../src/video/escenas';
import {temas} from '../src/marca/temas';
import {DISENOS_PROMO} from '../src/plantillas/disenos';
import {ESTILOS} from '../src/estilos';
import {casosRevision} from '../src/lib/revision';
import {ICONOS} from '../src/componentes/Iconos';
import {configurarRubro} from '../src/lib/rubros';
import {NOMBRES_REDES, REDES} from '../src/portadas/Portada';
import {armarPrompt, preguntarAClaude, validarPropuesta} from './llenar';
import {guardarMeta, leerMeta, paraElPanel, probarMeta, unirMeta} from './meta';

const CLINICA = path.join(DATOS, 'clinica', 'clinica.json');
// Tips, testimonios, casos, recordatorios y fechas especiales que se reutilizan cada mes (paso 3 del panel)
const CONTENIDO = path.join(DATOS, 'biblioteca', 'contenido.json');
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

const cadenasEn = (valor: unknown, lista: string[] = []): string[] => {
  if (typeof valor === 'string') lista.push(valor);
  else if (Array.isArray(valor)) valor.forEach((x) => cadenasEn(x, lista));
  else if (valor && typeof valor === 'object') Object.values(valor).forEach((x) => cadenasEn(x, lista));
  return lista;
};

// Copia únicamente imágenes referenciadas del mes anterior. Las rutas llegan relativas a DATOS y se validan antes de
// crear el mes, para que nunca puedan salir de meses/<desde>/imagenes.
const archivosParaNuevoMes = (desde: string, mes: string, solicitados?: unknown) => {
  const prefijo = `meses/${desde}/imagenes/`;
  const rutas = solicitados === undefined ? cadenasEn(leerJson(rutaMes(desde))).filter((ruta) => ruta.startsWith(prefijo)) : solicitados;
  if (!Array.isArray(rutas) || !rutas.every((x) => typeof x === 'string')) throw new Error('La lista de archivos no es válida');
  return [...new Set(rutas)].map((ruta) => {
    if (!ruta.startsWith(prefijo) || !/\.(png|jpe?g|webp)$/i.test(ruta)) throw new Error(`Ruta de imagen no permitida: ${ruta}`);
    const relativa = ruta.slice(prefijo.length);
    if (!relativa || relativa.split('/').some((parte) => !parte || parte === '.' || parte === '..')) throw new Error(`Ruta de imagen no permitida: ${ruta}`);
    const origen = path.resolve(DATOS, ...ruta.split('/'));
    const base = path.resolve(DATOS, 'meses', desde, 'imagenes');
    if (!origen.startsWith(base + path.sep) || !fs.existsSync(origen) || !fs.statSync(origen).isFile()) throw new Error(`No existe la imagen referenciada: ${ruta}`);
    return {origen, destino: path.join(DATOS, 'meses', mes, 'imagenes', ...relativa.split('/'))};
  });
};

// En qué meses se usó cada elemento de la biblioteca de contenido
function usosDeContenido() {
  const usos: Record<string, string[]> = {};
  for (const mes of fs.readdirSync(path.join(DATOS, 'meses')).filter((n) => MES.test(n) && fs.existsSync(rutaMes(n))).sort()) {
    for (const e of (leerJson(rutaMes(mes)) as Calendario).entradas) {
      if (e.contenido) (usos[e.contenido] ??= []).push(mes);
    }
  }
  return usos;
}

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

// La empresa con el botón del mes (src/lib/calendario.ts → clinicaDelMes). La vista previa lo recibe del panel
// (ctaMes), que ya tiene el mes abierto; lo demás lo lee del calendario guardado.
const conCta = (clinica: any, cta: unknown) => clinicaDelMes(clinica, {enfoque: {cta: typeof cta === 'string' ? cta : ''}});
const clinicaMes = (mes: string) => clinicaDelMes(leerJson(CLINICA), leerJson(rutaMes(mes)));

// Lo publicado de cada mes (vista Hoy, panel/hoy.js): meses/AAAA-MM/publicadas.json → {id de la pieza: fecha}. Aparte
// del calendario: guardar el calendario desde otra pestaña no borra las marcas.
const rutaPublicadas = (mes: string) => path.join(DATOS, 'meses', mes, 'publicadas.json');

async function api(req: http.IncomingMessage, res: http.ServerResponse, url: URL) {
  const r = url.pathname;
  const m = req.method;

  if (r === '/api/estado') return responder(res, 200, {motor: motor ? 'listo' : errorMotor ? 'error' : 'preparando', error: errorMotor, empresa: EMPRESA});

  // Multiempresa (panel/empresa.ts): la lista, crear una, y cambiar de empresa (reinicia el servidor, panel/iniciar.ts)
  if (r === '/api/empresas' && m === 'GET') return responder(res, 200, {activa: EMPRESA, empresas: listarEmpresas()});
  if (r === '/api/empresas' && m === 'POST') {
    const {id, nombre, rubro, desde} = await leerCuerpo(req);
    if (typeof nombre !== 'string' || !nombre.trim()) return responder(res, 400, {error: 'Falta el nombre'});
    if (!['clinica', 'software'].includes(rubro)) return responder(res, 400, {error: 'Tipo de empresa desconocido'});
    const base = listarEmpresas().some((e) => e.id === desde) ? desde : EMPRESA;
    try {
      crearEmpresa(String(id ?? ''), nombre.trim(), rubro, base);
    } catch (e: any) {
      return responder(res, 400, {error: e.message});
    }
    return responder(res, 200, {ok: true});
  }
  if (r === '/api/empresa-logo') {
    const e = listarEmpresas().find((x) => x.id === url.searchParams.get('id'));
    if (!e?.logo) return responder(res, 404, {error: 'Sin logo'});
    return servirArchivo(res, path.join(EMPRESAS, e.id), e.logo);
  }
  if (r === '/api/empresa' && m === 'POST') {
    const {id} = await leerCuerpo(req);
    if (grabacion?.corriendo) return responder(res, 409, {error: 'Se está haciendo un video: espera a que termine'});
    if ([...trabajos.values()].some((t) => t.corriendo)) return responder(res, 409, {error: 'Se está generando un mes: espera a que termine'});
    try {
      elegirEmpresa(String(id ?? ''));
    } catch (e: any) {
      return responder(res, 400, {error: e.message});
    }
    responder(res, 200, {ok: true});
    // El estudio que abrió este panel muestra la empresa vieja: se cierra (se vuelve a abrir con "Abrir en el estudio")
    if (estudio?.pid) execFile('taskkill', ['/PID', String(estudio.pid), '/T', '/F'], () => {});
    // Cerrar el Edge del motor antes de salir: si sigue vivo, puede quedarse con el puerto
    setTimeout(async () => {
      await motor?.cerrar().catch(() => {});
      process.exit(CAMBIO_DE_EMPRESA);
    }, 300);
    return;
  }

  if (r === '/api/opciones') {
    const clinica = leerJson(CLINICA);
    const rubro = configurarRubro(clinica);
    return responder(res, 200, {
      temas: Object.keys(temas(clinica)),
      iconos: ICONOS,
      meses: NOMBRES_MES,
      rubro,
      // con estilo: si el contenido del mes tiene el estilo de ese diseño (si no, usa el del Clásico)
      disenos: DISENOS_PROMO.filter((d) => rubro.disenosOfrecidos.includes(d.plantilla)).map((d) => ({...d, estilo: d.plantilla in ESTILOS})),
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

  // Una clave de ElevenLabs para todas las empresas de esta PC.
  if (r === '/api/elevenlabs' || r === '/api/elevenlabs/probar') {
    if (!deEstaPC(req)) return responder(res, 403, {error: 'Solo desde la computadora'});
    if (r === '/api/elevenlabs/probar' && m === 'POST') return responder(res, 200, await probarVoz());
    if (r === '/api/elevenlabs' && (m === 'GET' || m === 'PUT')) {
      try {
        if (m === 'PUT') guardarClaveVoz(await leerCuerpo(req));
        return responder(res, 200, await estadoVoz());
      } catch (e: any) {
        return responder(res, 400, {error: e.message});
      }
    }
  }

  // Conexión con Meta de la empresa activa (panel/meta.ts). Solo desde esta PC: lleva claves, ni siquiera se lee desde el wifi
  if (r === '/api/meta' || r === '/api/meta/probar') {
    if (!deEstaPC(req)) return responder(res, 403, {error: 'La conexión con Meta solo se ve y se cambia desde la computadora'});
    if (r === '/api/meta/probar' && m === 'POST') return responder(res, 200, {resultados: await probarMeta(leerMeta(DATOS))});
    if (r === '/api/meta' && m === 'GET') return responder(res, 200, paraElPanel(leerMeta(DATOS)));
    if (r === '/api/meta' && m === 'PUT') {
      let nueva;
      try {
        nueva = unirMeta(leerMeta(DATOS), await leerCuerpo(req));
      } catch (e: any) {
        return responder(res, 400, {error: e.message});
      }
      guardarMeta(DATOS, nueva);
      return responder(res, 200, paraElPanel(nueva));
    }
  }

  // Portadas y foto de perfil de las redes (src/portadas): GET la lista (con las que ya están hechas); POST las dibuja
  // todas de nuevo con lo que hay en clinica.json y las deja en <empresa>/portadas/<red>.png
  if (r === '/api/portadas') {
    const dir = path.join(DATOS, 'portadas');
    if (m === 'POST') {
      await motorListo;
      if (!motor) return responder(res, 503, {error: `El motor no arrancó: ${errorMotor}`});
      fs.mkdirSync(dir, {recursive: true});
      const clinica = leerJson(CLINICA);
      // El diseño de la promo aprobada más reciente de la empresa: la portada sigue su patrón
      const mes = fs
        .readdirSync(path.join(DATOS, 'meses'))
        .filter((n) => MES.test(n) && fs.existsSync(rutaMes(n)))
        .sort()
        .reverse()
        .map((n) => (leerJson(rutaMes(n)) as Calendario).global)
        .find((g) => g?.aprobada);
      const diseno = mes ? mes.plantilla ?? 'Promos' : undefined;
      for (const red of NOMBRES_REDES) {
        const png = await motor.portada({red, clinica, diseno, foto: mes?.datos?.foto});
        fs.writeFileSync(path.join(dir, `${red}.tmp`), png);
        fs.renameSync(path.join(dir, `${red}.tmp`), path.join(dir, `${red}.png`));
      }
    }
    return responder(
      res,
      200,
      NOMBRES_REDES.map((red) => {
        const archivo = path.join(dir, `${red}.png`);
        const hecha = fs.existsSync(archivo);
        return {red, nombre: REDES[red].nombre, ancho: REDES[red].width, alto: REDES[red].height, ruta: hecha ? `portadas/${red}.png?v=${fs.statSync(archivo).mtimeMs}` : null};
      }),
    );
  }

  if (r === '/api/publicadas') {
    const mes = url.searchParams.get('mes') ?? '';
    if (!MES.test(mes) || !fs.existsSync(rutaMes(mes))) return responder(res, 404, {error: 'Ese mes no existe'});
    const marcas: Record<string, string> = fs.existsSync(rutaPublicadas(mes)) ? leerJson(rutaPublicadas(mes)) : {};
    if (m === 'PUT') {
      const {id, publicada} = await leerCuerpo(req);
      if (typeof id !== 'string' || !/^[\w-]+$/.test(id)) return responder(res, 400, {error: 'Falta la pieza'});
      if (publicada) marcas[id] = new Date().toISOString();
      else delete marcas[id];
      escribirJson(rutaPublicadas(mes), marcas);
    }
    return responder(res, 200, marcas);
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
      const {mes, desde, archivos} = await leerCuerpo(req);
      if (!MES.test(mes ?? '')) return responder(res, 400, {error: 'El mes debe ser AAAA-MM'});
      if (fs.existsSync(rutaMes(mes))) return responder(res, 409, {error: 'Ese mes ya existe'});
      if (desde != null && (!MES.test(desde) || desde === mes || !fs.existsSync(rutaMes(desde)))) {
        return responder(res, 400, {error: 'El mes que se quiere copiar no existe'});
      }
      let copias: {origen: string; destino: string}[] = [];
      try {
        if (desde) copias = archivosParaNuevoMes(desde, mes, archivos);
      } catch (e: any) {
        return responder(res, 400, {error: e.message});
      }
      for (const sub of ['imagenes', 'videos']) fs.mkdirSync(path.join(DATOS, 'meses', mes, sub), {recursive: true});
      for (const copia of copias) {
        fs.mkdirSync(path.dirname(copia.destino), {recursive: true});
        fs.copyFileSync(copia.origen, copia.destino);
      }
      const rubro = configurarRubro(leerJson(CLINICA));
      const inicio = structuredClone(rubro.mesNuevo);
      if (inicio.datos?.titulo === '{mes}') inicio.datos.titulo = NOMBRES_MES[Number(mes.slice(5)) - 1];
      const nuevo: Calendario = {
        mes,
        temaBase: 'marca',
        global: {dia: 1, aprobada: false, ...inicio},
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
    const rubro = configurarRubro(leerJson(CLINICA));
    const tiposContenido = [...new Set([...rubro.tiposContenido.map((t) => t.clave), 'videosClips'])]; // clips
    if (m === 'GET') {
      const biblioteca = fs.existsSync(CONTENIDO) ? leerJson(CONTENIDO) : {};
      for (const t of tiposContenido) biblioteca[t] = biblioteca[t] ?? [];
      return responder(res, 200, {biblioteca, usos: usosDeContenido()});
    }
    if (m === 'PUT') {
      const d = await leerCuerpo(req);
      if (!tiposContenido.every((t) => Array.isArray(d?.[t]))) return responder(res, 400, {error: 'Biblioteca inválida'});
      escribirJson(CONTENIDO, d);
      return responder(res, 200, {ok: true});
    }
  }

  // "✨ Llenar el mes" (panel/llenar.ts): Claude propone qué agregar; el panel lo muestra y el usuario elige
  if (r === '/api/llenar' && m === 'POST') {
    const p = await leerCuerpo(req);
    if (!MES.test(p?.mes ?? '') || !Array.isArray(p.faltan)) return responder(res, 400, {error: 'Faltan el mes o lo que falta'});
    const pedido = {mes: p.mes, faltan: p.faltan, enElMes: Array.isArray(p.enElMes) ? p.enElMes : [], fechasDelMes: Array.isArray(p.fechasDelMes) ? p.fechasDelMes : []};
    const clinica = leerJson(CLINICA);
    const rubro = configurarRubro(clinica);
    const biblioteca = fs.existsSync(CONTENIDO) ? leerJson(CONTENIDO) : {};
    const usos = usosDeContenido();
    const enfoque = fs.existsSync(rutaMes(p.mes)) ? (leerJson(rutaMes(p.mes)) as Calendario).enfoque : undefined;
    try {
      const texto = await preguntarAClaude(armarPrompt(pedido, rubro, clinica, biblioteca, usos, enfoque));
      return responder(res, 200, validarPropuesta(texto, pedido, rubro, biblioteca, usos));
    } catch (e: any) {
      return responder(res, 502, {error: e.message});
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
      {plantilla: p.plantilla, tema: p.tema, formato: p.formato, datos: p.datos, estilo: p.estilo, clinica: conCta(leerJson(CLINICA), p.ctaMes), revisar: Boolean(p.revisar), ...video},
      {vista: true, cuadro}, // fotos grandes reducidas: la vista previa sale en ~0.3 s
    );
    // Con revisar, los problemas que encontró la pieza van en un encabezado (la imagen lleva las marcas)
    res.writeHead(200, {'Content-Type': 'image/png', 'Cache-Control': 'no-store', 'X-Revision': encodeURIComponent(JSON.stringify(problemas))});
    return res.end(png);
  }

  // Las escenas del guion con sus textos (los campos del editor del panel) y el cuadro de cada una para su miniatura
  if ((r === '/api/guion' || r === '/api/guion/sugerir') && m === 'POST') {
    const {datos, cuenta, plantilla, ctaMes, guion} = await leerCuerpo(req);
    const campos = camposDe(datos ?? {}, conCta(leerJson(CLINICA), ctaMes), Number(cuenta) || undefined, plantilla);
    const escenas = cuadrosDe(escenasDe(datos ?? {}, Number(cuenta) || undefined, plantilla), FPS).map((x) => ({
      ...x,
      cuadro: x.desde + x.dur - 12, // ya con todo adentro, antes de que empiece a irse
      campos: campos[x.clave] ?? [],
      frase: fraseInicial(x.clave, campos[x.clave] ?? [], guion),
    }));
    if (r === '/api/guion/sugerir') {
      try {
        const frases = await sugerirGuion(escenas.map((e) => ({
          clave: e.clave, segundos: e.segundos,
          texto: e.campos.map((c) => guion?.[c.clave] ?? c.auto).filter(Boolean).join(' · '),
        })));
        return responder(res, 200, {frases});
      } catch (e: any) {
        return responder(res, 400, {error: 'No se pudo pedir la narración a Claude: ' + e.message});
      }
    }
    return responder(res, 200, {escenas});
  }

  // Paso 5: las piezas del mes con su ruta en salida/ y si ya están generadas; POST las genera
  if (r === '/api/salida') {
    const mes = url.searchParams.get('mes') ?? '';
    if (!MES.test(mes) || !fs.existsSync(rutaMes(mes))) return responder(res, 404, {error: 'Ese mes no existe'});
    const trabajo = trabajos.get(mes) ?? {corriendo: false, hechas: 0, total: 0};
    if (m === 'GET') return responder(res, 200, {trabajo, piezas: piezasDeSalida(mes, leerJson(rutaMes(mes)), clinicaMes(mes))});
    if (m === 'POST') {
      if (trabajo.corriendo) return responder(res, 409, {error: 'Ya se está generando'});
      await motorListo;
      if (!motor) return responder(res, 503, {error: `El motor no arrancó: ${errorMotor}`});
      const nuevo = {corriendo: true, hechas: 0, total: 0};
      trabajos.set(mes, nuevo);
      exportar(mes, leerJson(rutaMes(mes)), clinicaMes(mes), motor, (hechas, total) => Object.assign(nuevo, {hechas, total})).then(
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
    const clinica = clinicaDelMes(leerJson(CLINICA), cal);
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

  // La primera consulta solo usa archivos existentes. Las rutas se resuelven en el servidor.
  if ((r === '/api/audio-video' || r === '/api/biblioteca-audio') && m === 'POST') {
    if (!req.headers['content-type']?.startsWith('application/json') ||
        (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)) {
      return responder(res, 403, {error: 'Abre el panel local para preparar audio.'});
    }
    const {modo, datos, plantilla, cuenta, vozGuion, banda: seleccion, autorizar, tipo, estilo} = await leerCuerpo(req);
    if (!MODOS_VIDEO.includes(modo) || !datos || !plantilla || plantilla === 'VideoClips') {
      return responder(res, 400, {error: 'Elige una variación para escuchar la mezcla.'});
    }
    try {
      const banda = validarBanda(seleccion);
      const props: ReturnType<typeof propsDeVideo> = {modo, datos, plantilla, cuenta: Number(cuenta) || undefined, formato: 'estado', tema: ''};
      if (r === '/api/biblioteca-audio') {
        if (tipo && autorizar !== true) return responder(res, 400, {error: 'Confirma el consumo de créditos.'});
        const id = tipo ? await crearAudio(props, tipo, estilo) : undefined;
        return responder(res, 200, {id, lista: bibliotecaAudio(), segundos: planAudio(props).duracion});
      }
      const faltan = faltantes(props, banda);
      if (modo === 'guion' && vozGuion?.activa && !(banda && 'origen' in banda && banda.voz === 0)) {
        try {
          props.audioGuion = await narrarGuion(props, vozGuion, () => {}, autorizar === true);
        } catch (e) {
          if (!(e instanceof RequiereGeneracion)) throw e;
          faltan.push('frases de voz nuevas');
        }
      }
      if (faltan.length && autorizar !== true) return responder(res, 200, {faltan});
      return responder(res, 200, {ruta: await mezclaVideo(props, banda, autorizar === true)});
    } catch (e: any) {
      return responder(res, 400, {error: e.message});
    }
  }

  // Videos (paso 2): GET los hechos del mes y cómo va el que se está haciendo; POST hace uno con el calendario guardado
  if (r === '/api/videos') {
    const mes = url.searchParams.get('mes') ?? '';
    if (!MES.test(mes) || !fs.existsSync(rutaMes(mes))) return responder(res, 404, {error: 'Ese mes no existe'});
    const cal: Calendario = leerJson(rutaMes(mes));
    const clinica = clinicaDelMes(leerJson(CLINICA), cal);
    if (m === 'GET') {
      const videos = videosDelMes(mes, cal, clinica).map(v => {
        if (!v.banda || 'origen' in v.banda) return v;
        const pieza = piezaDeVideo(cal, v.slug, v.formato);
        return pieza ? {...v, banda: seleccionAnterior(propsDeVideo(cal, pieza, v.modo), v.banda)} : v;
      });
      return responder(res, 200, {mezclaDisponible: true, bibliotecaDisponible: true, trabajo: grabacion?.mes === mes ? grabacion : null, videos});
    }
    if (m === 'POST') {
      const {slug, formato, modo, musica, banda: seleccion} = await leerCuerpo(req); // música: la casilla "🎵 Con música y efectos"
      if (typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug) || !MODOS_VIDEO.includes(modo) || !['estado', 'publicacion'].includes(formato)) {
        return responder(res, 400, {error: 'Faltan la pieza, el tamaño o el tipo de video'});
      }
      if (grabacion?.corriendo) return responder(res, 409, {error: 'Ya se está haciendo otro video: espera a que termine'});
      const p = piezaDeVideo(cal, slug, formato);
      if (!p) return responder(res, 404, {error: 'Esa pieza no está en el calendario guardado con un día y en ese formato'});
      await motorListo;
      if (!motor) return responder(res, 503, {error: `El motor no arrancó: ${errorMotor}`});
      const archivo = archivoVideo(slug, modo, formato);
      let banda;
      try {
        banda = musica === true && p.props.plantilla !== 'VideoClips' ? validarBanda(seleccion) : undefined;
      } catch (e: any) {
        return responder(res, 400, {error: e.message});
      }
      const firma = firmaVideo(cal, p, clinica, modo, musica === true, banda);
      const props = {...propsDeVideo(cal, p, modo), capas: leerCapas(mes, archivo)};
      if (faltantes(props, banda).length) return responder(res, 400, {error: 'Primero prepara la mezcla de ElevenLabs.'});
      const esVideoClips = props.plantilla === 'VideoClips'; // clips
      const muda = banda && 'origen' in banda && banda.voz === 0;
      const comercial = modo === 'guion' && !esVideoClips && !muda ? cal.entradas[p.entrada]?.vozGuion : undefined;
      // clips: se responde 202 enseguida y la voz + el video se hacen después,
      // sin esperar: el panel pregunta el avance y puede decir "frase 2 de 5" en vez de quedarse en 0 %.
      const g: Grabacion = (grabacion = {mes, slug, formato, modo, corriendo: true, progreso: 0, paso: esVideoClips || comercial?.activa ? 'voz' : 'video'}); // clips
      fs.mkdirSync(carpetaVideos(mes), {recursive: true});
      (async () => {
        if (comercial?.activa) {
          props.audioGuion = await narrarGuion(props, comercial, (frase, frases) => Object.assign(g, {frase, frases}), !banda || ('origen' in banda && banda.origen === 'local'));
          g.paso = 'video';
        }
        if (esVideoClips) { // clips: las voces del narrador (ElevenLabs) y la música de fondo sintetizada
          const falta = narradorDisponible(); // clips
          const tieneFrases = Object.values(props.datos.clips ?? {}).some((c: any) => c?.narracion) || Boolean(props.datos.cierreNarracion); // clips
          if (!falta.ok && tieneFrases) { // clips: sin clave y con frases, el video se hace sin voz (no falla)
            g.aviso = 'Se hizo sin voz: falta la clave de ElevenLabs en esta PC.'; // clips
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
        } else if (musica === true) {
          g.paso = 'musica'; // música
          props.musicaAudio = await mezclaVideo(props, banda);
          props.audioGuion = undefined; // La voz ya está en la mezcla.
          g.paso = 'video'; // música
        }
        await motor.grabar({...props, clinica}, path.join(carpetaVideos(mes), archivo), (x) => (g.progreso = x));
      })().then(
        () => {
          guardarVideo(mes, archivo, {slug, modo, formato, firma, fecha: new Date().toISOString(), ...(musica === true ? {musica: true, banda} : {})}); // música: solo true se guarda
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

  // Narrador de Video con clips
  if (r === '/api/narracion' && m === 'POST') {
    const {texto, voz} = await leerCuerpo(req);
    if (typeof texto !== 'string' || !texto.trim()) return responder(res, 400, {error: 'Falta el texto de la narración'});
    try {
      return responder(res, 200, await asegurarNarracion(texto.trim(), typeof voz === 'string' ? voz : undefined));
    } catch (e: any) {
      return responder(res, 400, {error: e.message});
    }
  }

  if (r === '/api/voces' && m === 'GET') {
    try {
      const estado = narradorDisponible();
      if (!estado.ok) return responder(res, 200, {voces: [], disponible: false, motivo: estado.motivo});
      const voces = await vocesDisponibles();
      if (!voces.length) throw new Error('No hay voces en tu cuenta de ElevenLabs.');
      return responder(res, 200, {voces, disponible: true});
    } catch (e: any) {
      return responder(res, 200, {voces: [], disponible: false, motivo: e.message});
    }
  }

  if (r === '/api/sugerir-narracion' && m === 'POST') {
    const {datos, clave} = await leerCuerpo(req);
    if (typeof datos !== 'object') return responder(res, 400, {error: 'Faltan los datos de la pieza'});
    return responder(res, 200, await sugerirNarracion(datos, typeof clave === 'string' ? clave : undefined));
  }

  // Studio edita un archivo por video y formato, separado del borrador del calendario.
  if (r === '/api/capas-video') {
    const origen = req.headers.origin;
    if (!deEstaPC(req) || !origen || !['http://localhost:3100', 'http://127.0.0.1:3100'].includes(origen)) {
      return responder(res, 403, {error: 'Solo desde el estudio local.'});
    }
    res.setHeader('Access-Control-Allow-Origin', origen);
    res.setHeader('Access-Control-Allow-Methods', 'PUT');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (m === 'OPTIONS') return responder(res, 200, {});
    if (m !== 'PUT') return responder(res, 405, {error: 'Método no permitido.'});
    const {empresa, mes, slug, modo, formato, capas, base} = await leerCuerpo(req);
    if (empresa !== EMPRESA) return responder(res, 409, {error: 'Abre el panel de la misma empresa que el estudio.'});
    if (!MES.test(mes) || !/^[a-z0-9-]+$/.test(slug) || !MODOS_VIDEO.includes(modo) ||
        !['estado', 'publicacion'].includes(formato) || !fs.existsSync(rutaMes(mes)) ||
        !piezaDeVideo(leerJson(rutaMes(mes)), slug, formato)) {
      return responder(res, 400, {error: 'No se encontró la pieza.'});
    }
    const archivo = archivoVideo(slug, modo, formato);
    if (JSON.stringify(leerCapas(mes, archivo)) !== JSON.stringify(base)) {
      return responder(res, 409, {error: 'Otra ventana cambió este video. Recarga antes de editar.'});
    }
    let ajustes;
    try { ajustes = validarCapas(capas); }
    catch (e: any) { return responder(res, 400, {error: e.message}); }
    const ruta = rutaCapas(mes, archivo);
    fs.mkdirSync(path.dirname(ruta), {recursive: true});
    escribirJson(ruta, ajustes);
    return responder(res, 200, {ok: true});
  }

  if (r === '/api/estudio' && m === 'POST') {
    const url = 'http://localhost:' + PUERTO_ESTUDIO;
    const listo = async () => {
      try {
        const pagina = await fetch(url, {signal: AbortSignal.timeout(1500)});
        return pagina.ok && (await pagina.text()).includes('__remotion_favicon');
      } catch { return false; }
    };
    if (!(await listo())) {
      if (!estudio || estudio.exitCode !== null) {
        estudio = spawn('npm', ['run', 'estudio', '--', '--no-open'], {
          cwd: RAIZ, shell: true, stdio: 'ignore', windowsHide: true,
          env: {...process.env, EMPRESA, REMOTION_PUERTO_PANEL: String(req.socket.localPort)},
        });
        estudio.on('error', () => { estudio = null; });
      }
      for (let i = 0; i < 60 && estudio?.exitCode === null; i++) {
        await new Promise((ok) => setTimeout(ok, 500));
        if (await listo()) return responder(res, 200, {url});
      }
      return responder(res, 503, {error: 'Studio no arrancó en el puerto 3100. Revisa npm run estudio.'});
    }
    return responder(res, 200, {url});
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

let estudio: ReturnType<typeof spawn> | null = null;

// npm run telefono (--telefono): el panel también escucha en la red de la casa, para abrir la vista Hoy en el teléfono.
// Lo que llega de otro aparato solo puede leer y marcar lo publicado: nada se cambia ni se borra desde el wifi.
const TELEFONO = process.argv.includes('--telefono');
const deEstaPC = (req: http.IncomingMessage) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '');
const ipDeLaCasa = () =>
  Object.values(os.networkInterfaces()).flat().find((x) => x && x.family === 'IPv4' && !x.internal && /^(192\.168|10\.|172\.(1[6-9]|2\d|3[01]))/.test(x.address))?.address;

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (!deEstaPC(req) && req.method !== 'GET' && !(url.pathname === '/api/publicadas' && req.method === 'PUT')) {
    return responder(res, 403, {error: 'Desde el teléfono solo se puede ver y marcar lo publicado'});
  }
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (url.pathname.startsWith('/datos/')) {
      return servirArchivo(res, DATOS, decodeURIComponent(url.pathname.slice('/datos/'.length)), undefined, req.headers.range);
    }
    if (url.pathname === '/') return servirArchivo(res, path.join(RAIZ, 'panel'), 'index.html');
    if (url.pathname === '/nuevo-mes.js') return servirArchivo(res, path.join(RAIZ, 'panel'), 'nuevo-mes.js');
    if (url.pathname === '/clips.js') return servirArchivo(res, path.join(RAIZ, 'panel'), 'clips.js'); // clips
    if (url.pathname === '/hoy.js') return servirArchivo(res, path.join(RAIZ, 'panel'), 'hoy.js');
    if (url.pathname === '/portadas.js') return servirArchivo(res, path.join(RAIZ, 'panel'), 'portadas.js');
    if (url.pathname === '/biblioteca-audio.js') return servirArchivo(res, path.join(RAIZ, 'panel'), 'biblioteca-audio.js');
    if (url.pathname === '/voz-guion.js') return servirArchivo(res, path.join(RAIZ, 'panel'), 'voz-guion.js');
    if (url.pathname === '/elevenlabs.js') return servirArchivo(res, path.join(RAIZ, 'panel'), 'elevenlabs.js');
    if (url.pathname === '/meta.js') return servirArchivo(res, path.join(RAIZ, 'panel'), 'meta.js');
    if (url.pathname === '/empresas.js') return servirArchivo(res, path.join(RAIZ, 'panel'), 'empresas.js');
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
  // Al cambiar de empresa, panel/iniciar.ts vuelve a arrancar en el mismo puerto (el navegador ya está ahí)
  const fijo = Number(process.argv.find((a) => a.startsWith('--puerto='))?.slice('--puerto='.length));
  let puerto = fijo || 3000;
  while (!fijo && (await ocupado(puerto))) puerto++;
  // Al volver a arrancar en el mismo puerto, el anterior puede tardar unos segundos en soltarlo
  let intentos = 0;
  servidor.on('error', (e: any) => {
    if (e.code !== 'EADDRINUSE' || !fijo || ++intentos > 30) throw e;
    setTimeout(() => servidor.listen(puerto, TELEFONO ? '0.0.0.0' : '127.0.0.1'), 500);
  });
  servidor.listen(puerto, TELEFONO ? '0.0.0.0' : '127.0.0.1', () => { // clips: en IPv4, así el servidor de OffthreadVideo de Remotion no toma este mismo puerto
    const url = `http://localhost:${puerto}`;
    console.log(`Panel de ${leerJson(CLINICA).nombre} (empresa "${EMPRESA}"): ${url}`);
    if (TELEFONO) console.log(`En el teléfono (mismo wifi): http://${ipDeLaCasa() ?? 'IP-de-esta-PC'}:${puerto}/#/hoy`);
    process.send?.({puerto});
    console.log('Preparando el motor de imágenes (la primera vez tarda un poco)…');
    motorListo.then(() => motor && console.log('Motor listo.'));
    // Con más de una empresa se empieza eligiendo con cuál trabajar
    if (!process.argv.includes('--sin-abrir')) exec(`start "" "${url}${listarEmpresas().length > 1 ? '/#/empresas' : ''}"`);
  });
})();
