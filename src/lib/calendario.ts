import type {AudioGuion, VozGuion} from '../video/voz-guion';

export type Formato = 'estado' | 'publicacion';

export type Entrada = {
  dia?: number; // sin día: elegida en el paso 3 y todavía por acomodar en el calendario (no se renderiza)
  plantilla: string;
  slug: string; // nombre corto del archivo: promos-mes, tip-cepillado…
  tema?: string;
  canales: Formato[];
  datos: Record<string, any>;
  // Variación de la promo del mes (paso 2 del panel): su clave (promo-semana-1, ultimos-dias…) y la firma
  // de la promo de la que salió, para avisar si la promo cambió después
  variacion?: string;
  base?: string;
  // Tip, testimonio, caso… de la biblioteca (datos/biblioteca/contenido.json) del que salió: los datos son una copia
  contenido?: string;
  // Estilo fijo de una pieza de contenido (un diseño de promo); sin él, sigue el diseño del mes
  estilo?: string;
  // Repetición de otra pieza en otro día (calendario del panel). 'promo-del-mes': la promo del mes, con sus datos
  // de ahora (los de la entrada no se usan); true: una copia de otra entrada
  repetida?: 'promo-del-mes' | true;
  // Texto para publicar en el feed (paso 5), si se editó; sin él, el panel lo arma con los datos
  textoFeed?: string;
  // Los textos del "Guion completo" que cambió el usuario (clave "escena.texto", src/video/escenas.ts; "" = no sale)
  guion?: Record<string, string>;
  vozGuion?: VozGuion;
};

// indice: su lugar en cal.entradas (-1: la promo del mes)
type ConDia = Entrada & {dia: number; indice: number};

// La promo global del mes (paso 1 del panel). Sale como estado y publicación el día `dia`.
// `plantilla` es el diseño elegido (src/plantillas/disenos.ts); sin ella, el clásico.
export type Global = {dia: number; plantilla?: string; tema?: string; aprobada?: boolean; textoFeed?: string; datos: Record<string, any>};

// El enfoque del mes (se edita en la página del mes): de qué habla la publicidad, el botón del mes y lo que se evita
// (palabras separadas por coma; el panel marca las piezas que las mencionan y "✨ Llenar el mes" las recibe).
export type Enfoque = {texto?: string; cta?: string; evitar?: string};
export type Calendario = {mes: string; temaBase: string; global?: Global; entradas: Entrada[]; enfoque?: Enfoque};

// La empresa como la ve el mes: el botón del mes reemplaza al de la empresa en todo lo que no trae uno propio
// (imágenes, videos, textos del feed). Todo lo que dibuja o escribe algo de un mes pasa por aquí.
export const clinicaDelMes = <C extends Record<string, any>>(clinica: C, cal?: Pick<Calendario, 'enfoque'>): C =>
  cal?.enfoque?.cta?.trim() ? {...clinica, cta: cal.enfoque.cta.trim()} : clinica;

export type PiezaMes = {
  id: string;
  semana: number;
  carpeta: string; // semana-1_02-08nov/historias (o /publicaciones)
  dia: number;
  entrada: number; // su lugar en cal.entradas (-1: la promo del mes), para su texto del feed
  nombre: string; // 02-lun_promos-mes.png
  formato: Formato;
  props: {plantilla: string; tema: string; formato: Formato; datos: Record<string, any>; estilo?: string};
};

export const MEDIDAS = {
  estado: {width: 1080, height: 1920},
  publicacion: {width: 1080, height: 1350},
};

export const NOMBRES_MES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const DIAS = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const pad = (n: number) => String(n).padStart(2, '0');

// Semanas de lunes a domingo. Días sueltos al inicio o al final del mes se unen a la semana vecina.
export function semanaDe(anio: number, mes: number, dia: number): number {
  const diasMes = new Date(anio, mes, 0).getDate();
  let primerLunes = 1;
  while (new Date(anio, mes - 1, primerLunes).getDay() !== 1) primerLunes++;
  const extra = primerLunes - 1 >= 3 ? 1 : 0;
  const idx = (d: number) => (d < primerLunes ? 1 : Math.floor((d - primerLunes) / 7) + 1 + extra);
  const ultima = idx(diasMes);
  const inicioUltima = primerLunes + (ultima - 1 - extra) * 7;
  const s = idx(dia);
  if (ultima > 1 && diasMes - inicioUltima + 1 <= 2 && s === ultima) return ultima - 1;
  return s;
}

export function entradasDelMes(cal: Calendario): ConDia[] {
  const g = cal.global;
  const global: ConDia[] = g
    ? [{dia: g.dia, plantilla: g.plantilla ?? 'Promos', slug: 'promos-del-mes', tema: g.tema, canales: ['estado', 'publicacion'], datos: g.datos, indice: -1}]
    : [];
  const entradas = cal.entradas
    .map((e, indice) => ({...e, indice}))
    .filter((e): e is ConDia => e.dia != null)
    .map((e) => (e.repetida === 'promo-del-mes' && g ? {...e, plantilla: g.plantilla ?? 'Promos', tema: g.tema, datos: g.datos} : e));
  return [...global, ...entradas];
}

export function piezasDelMes(cal: Calendario): PiezaMes[] {
  const [anio, mes] = cal.mes.split('-').map(Number);
  const entradas = entradasDelMes(cal);
  const diasPorSemana = new Map<number, number[]>();
  for (const e of entradas) {
    const s = semanaDe(anio, mes, e.dia);
    diasPorSemana.set(s, [...(diasPorSemana.get(s) ?? []), e.dia]);
  }
  const nombreSemana = (s: number) => {
    const d = diasPorSemana.get(s)!;
    return `semana-${s}_${pad(Math.min(...d))}-${pad(Math.max(...d))}${MESES[mes - 1]}`;
  };

  const piezas: PiezaMes[] = [];
  const usados = new Set<string>();
  for (const e of [...entradas].sort((a, b) => a.dia - b.dia)) {
    const s = semanaDe(anio, mes, e.dia);
    const dow = DIAS[new Date(anio, mes - 1, e.dia).getDay()];
    const base = e.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    // Dos piezas con el mismo nombre el mismo día (una repetición, por ejemplo): la segunda lleva -2
    let slug = base;
    for (let n = 2; usados.has(`${e.dia}/${slug}`); n++) slug = `${base}-${n}`;
    usados.add(`${e.dia}/${slug}`);
    for (const f of e.canales) {
      piezas.push({
        id: `d${pad(e.dia)}-${slug}-${f}`,
        semana: s,
        carpeta: `${nombreSemana(s)}/${f === 'estado' ? 'historias' : 'publicaciones'}`,
        dia: e.dia,
        entrada: e.indice,
        nombre: `${pad(e.dia)}-${dow}_${slug}.png`,
        formato: f,
        props: {plantilla: e.plantilla, tema: e.tema ?? cal.temaBase, formato: f, datos: e.datos, estilo: e.estilo ?? cal.global?.plantilla},
      });
    }
  }
  return piezas;
}

// ---------- Videos (paso 2 del panel) ----------
// Cada video creado en el panel queda en salida/videos/videos.json con la firma de los datos con que se hizo
export type Mezcla = {origen: 'local' | 'eleven'; pista: string; efecto: string; musica: number; efectos: number; voz: number};
export type BandaEleven = Mezcla | {estilo: 'calida' | 'expectativa' | 'dinamica'; variante: number};
export type VideoGuardado = {slug: string; modo: string; formato: Formato; firma: string; fecha: string; musica?: boolean; banda?: BandaEleven}; // música: si se hizo con "🎵 Con música y efectos"

// La pieza de la que sale un video: la del mes con ese slug y formato que no es una repetición
export const piezaDeVideo = (cal: Calendario, slug: string, formato: Formato) =>
  piezasDelMes(cal).find((p) => p.formato === formato && cal.entradas[p.entrada]?.slug === slug && !cal.entradas[p.entrada].repetida);

// Las props de un video: las de su pieza, el tipo, en la cuenta regresiva (variación quedan-N) los días que quedan
// y, en el guion, los textos que cambió el usuario. `musicaAudio` la pone el servidor al grabar (música).
export const propsDeVideo = (cal: Calendario, p: PiezaMes, modo: string): PiezaMes['props'] & {modo: 'resaltar' | 'guion'; cuenta?: number; guion?: Record<string, string>; musicaAudio?: string; audioGuion?: AudioGuion[]} => {
  const dias = /^quedan-(\d+)$/.exec(cal.entradas[p.entrada]?.variacion ?? '')?.[1];
  const guion = modo === 'guion' ? cal.entradas[p.entrada]?.guion : undefined;
  return {...p.props, modo: modo as 'resaltar' | 'guion', cuenta: dias ? Number(dias) : undefined, guion};
};

// Su nombre en el estudio: 2026-11-09-promo-semana-1-resaltar-estado (Remotion solo acepta letras sin tilde, números y guiones)
export const idVideo = (mes: string, p: PiezaMes, slug: string, modo: string) =>
  `${mes}-${pad(p.dia)}-${slug}-${modo}-${p.formato}`.toLowerCase().replace(/[^a-z0-9-]/g, '-');
