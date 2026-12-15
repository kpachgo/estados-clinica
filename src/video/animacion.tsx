import {useCapa} from './capas';
import React, {createContext, useContext} from 'react';
import {Easing, Internals, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Las piezas de las imágenes, animadas en los videos. En una imagen (<Still>) nada de esto hace algo: el PNG sale idéntico.
// Ritmo y movimientos de CONTEXTO_VIDEOS.md.
const SUBIDA = 0.8; // s que tarda en subir (resorte)
const FUNDIDO = 0.7; // s que tarda en aparecer
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// true dentro de un video (src/video/Video.tsx)
export const EnVideo = createContext(false);
// true donde las partes no se animan aunque sea un video: el marco del guion (src/video/Guion.tsx) queda fijo
export const SinPartes = createContext(false);
// Los nombres de las partes que se dibujaron (para la revisión del video, src/video/RevisionVideo.tsx)
export const RegistroPartes = createContext<Set<string> | null>(null);

// sube: 70 px con resorte · aparece: solo fundido · rebote: crece del 70 % · pinta: se descubre de izquierda a derecha
export type Como = 'sube' | 'aparece' | 'rebote' | 'pinta';
type Animacion = {nombre: string; en: number; como: Como; saltos?: number[]; latidos?: number[]};

// Las partes de una pieza, iguales para todos los diseños: así todos se mueven con el mismo ritmo y un diseño nuevo
// solo dice qué es cada cosa (<Parte papel="precio">). Un diseño puede no tener alguna, o tener otras (con nombre y en).
// La lista de promos va fila por fila (<Parte papel="lista" fila={i}>), una cada 0.25 s.
export const PAPELES = {
  logo: {nombre: 'Logo', en: 0.3, como: 'aparece'},
  encabezado: {nombre: 'Encabezado', en: 0.7, como: 'rebote', saltos: [5, 9]}, // "Promo de la semana", "Quedan 2 días"…
  mes: {nombre: 'Mes', en: 1, como: 'aparece'},
  promo: {nombre: 'Promo principal', en: 1.3, como: 'sube'}, // el nombre de la promo que se destaca
  detalle: {nombre: 'Detalle', en: 1.8, como: 'sube'},
  fondoPrecio: {nombre: 'Fondo del precio', en: 2.3, como: 'pinta', latidos: [6, 10]}, // la pincelada, la etiqueta…
  precio: {nombre: 'Precio', en: 2.6, como: 'rebote'},
  lista: {nombre: 'Promo', en: 3, como: 'sube'}, // las demás promos
  pie: {nombre: 'Letra pequeña', en: 3.2, como: 'aparece'}, // restricciones, pagos, dirección
  boton: {nombre: 'Botón', en: 3.6, como: 'sube', saltos: [7.5, 11]},
} satisfies Record<string, Animacion>;
export type Papel = keyof typeof PAPELES;
const ENTRE_FILAS = 0.25; // s entre una fila de la lista y la siguiente

// Salto para llamar la atención: sube 16 px (9 cuadros) y rebota 5 px (6 cuadros). x = cuadros desde que empieza
const salto = (x: number) =>
  x < 0 ? 0 : x < 9 ? 16 * Math.sin((Math.PI * x) / 9) : x < 15 ? 5 * Math.sin((Math.PI * (x - 9)) / 6) : 0;
// Latido: crece 8 % y vuelve (12 cuadros)
const latido = (x: number) => (x < 0 || x > 12 ? 0 : 0.08 * Math.sin((Math.PI * x) / 12));

type ParteProps = {
  papel?: Papel; // una de las partes de siempre; nombre, en, como, saltos y latidos la cambian para este diseño
  fila?: number; // en la lista de promos: 0, 1, 2…
  nombre?: string; // como sale en la línea de tiempo del estudio
  en?: number; // segundo en que entra
  como?: Como;
  saltos?: number[]; // segundos en que salta
  latidos?: number[]; // segundos en que late
  // Un solo elemento de HTML (o <Img>): recibe el estilo animado sin envolverlo, así no cambia el diseño.
  // Un componente propio solo sirve si pasa `style` y `data-parte` a su elemento (la revisión del video lo avisa).
  children: React.ReactElement;
  _remotionInternalStack?: string; // dónde se escribió la parte (lo pone Remotion en el estudio)
};

// Una parte del diseño que entra animada y luego salta o late. Fuera de un video devuelve el elemento tal cual.
export const Parte: React.FC<ParteProps> = (props) =>
  useContext(EnVideo) && !useContext(SinPartes) ? <ParteAnimada {...props} /> : props.children;
// En el estudio, Remotion le pasa a cada <Parte> la línea donde se escribió: así cada una sale en su fila de la línea de
// tiempo (si no, las junta en una sola, "Logo +8") y un clic lleva a esa línea de la plantilla.
// ponytail: API interna de Remotion; si cambia al actualizar, tsc lo avisa y solo se pierde el orden de la línea de tiempo.
Internals.addSequenceStackTraces(Parte);

const animacionDe = ({papel, fila, ...propia}: ParteProps): Animacion => {
  const base: Partial<Animacion> = papel ? PAPELES[papel] : {};
  const nombre = propia.nombre ?? (base.nombre && (fila === undefined ? base.nombre : `${base.nombre} ${fila + 1}`));
  const en = propia.en ?? (base.en === undefined ? undefined : base.en + (fila ?? 0) * ENTRE_FILAS);
  if (!nombre || en === undefined) throw new Error('Cada <Parte> necesita un papel, o un nombre y un segundo (en)');
  return {nombre, en, como: propia.como ?? base.como ?? 'sube', saltos: propia.saltos ?? base.saltos, latidos: propia.latidos ?? base.latidos};
};

const ParteAnimada: React.FC<ParteProps> = (props) => {
  const {nombre, en, como, saltos = [], latidos = []} = animacionDe(props);
  const {children, _remotionInternalStack} = props;
  useContext(RegistroPartes)?.add(nombre);
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const inicio = Math.round(en * fps);
  const t: string[] = [];
  let opacity = interpolate(f, [inicio, inicio + FUNDIDO * fps], [0, 1], clamp);
  let clipPath: string | undefined;

  // Al terminar de entrar queda exactamente en su lugar (sin décimas de píxel): el último cuadro es igual a la imagen
  if (como === 'sube') {
    const y = (1 - spring({frame: f, fps, delay: inicio, durationInFrames: SUBIDA * fps, config: {damping: 9}})) * 70;
    if (Math.abs(y) > 0.01) t.push(`translateY(${y}px)`);
  } else if (como === 'rebote') {
    const k = 0.7 + 0.3 * spring({frame: f, fps, delay: inicio, config: {damping: 6, stiffness: 140}});
    if (Math.abs(k - 1) > 0.0005) t.push(`scale(${k})`);
    opacity = interpolate(f, [inicio, inicio + 0.25 * fps], [0, 1], clamp);
  } else if (como === 'pinta') {
    const p = interpolate(f, [inicio, inicio + 0.5 * fps], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
    opacity = f < inicio ? 0 : 1;
    if (p < 1) clipPath = `inset(-20% ${(1 - p) * 100}% -20% 0)`;
  }
  const arriba = saltos.reduce((a, s) => a + salto(f - s * fps), 0);
  if (arriba) t.push(`translateY(${-arriba}px)`);
  const crece = latidos.reduce((a, s) => a + latido(f - s * fps), 0);
  if (crece) t.push(`scale(${1 + crece})`);

  const capa = useCapa(nombre);
  const base: React.CSSProperties = children.props.style ?? {};
  const style: React.CSSProperties = {
    ...base,
    ...capa.style,
    opacity: (base.opacity === undefined ? 1 : Number(base.opacity)) * opacity,
    transform: [...t, base.transform].filter(Boolean).join(' ') || undefined,
    clipPath: clipPath ?? base.clipPath,
  };
  return (
    <>
      {/* Las repeticiones en un mismo punto del JSX necesitan una identidad por capa en la línea de tiempo. */}
      <Sequence
        name={capa.atributos['data-capa'] || nombre}
        from={inicio}
        durationInFrames={durationInFrames - inicio}
        layout="none"
        _remotionInternalStack={_remotionInternalStack && capa.atributos['data-capa']
          ? `${_remotionInternalStack}\n${capa.atributos['data-capa']}` : _remotionInternalStack}
      />
      {/* data-parte: así la revisión sabe que el estilo llegó al elemento */}
      {React.cloneElement(children, {style, ...capa.atributos, 'data-parte': nombre} as Record<string, unknown>)}
    </>
  );
};

// La foto de fondo: aparece y se aleja despacio (112 % → 100 %) hasta quedar como en la imagen. Fuera de un video, nada.
export const useFotoVideo = (): {opacity?: number; zoom: number} => {
  const video = useContext(EnVideo);
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  if (!video) return {zoom: 1};
  return {
    opacity: interpolate(f, [0, 0.6 * fps], [0, 1], clamp),
    zoom: interpolate(f, [0, durationInFrames - 1], [1.12, 1], {...clamp, easing: Easing.out(Easing.quad)}),
  };
};
