// "Video con clips" (plantilla VideoClips): las guías de cuánto dura cada espacio y qué hay que grabar.
// El usuario graba clips verticales del personal con el celular; el sistema los une con textos animados encima
// y un cierre de marca. Sin React: lo usan src/clips/VideoClips.tsx y las revisiones.
// Los segundos de cada espacio YA incluyen la transición (TRANSICION), así el total de la guía es exacto.

export type ClaveEspacio = 'gancho' | 'paso1' | 'paso2' | 'paso3' | 'paso4' | 'cierre';
export type Espacio = {clave: ClaveEspacio; nombre: string; segundos: number; queGrabar: string};
export type ClaveGuia = 'corta' | 'normal' | 'larga';
export type Guia = {clave: ClaveGuia; nombre: string; espacios: Espacio[]};
export type EspacioEnCuadros = Espacio & {inicio: number; dur: number};

export const TRANSICION = 0.4; // s que dura el fundido entre espacios (ya incluida en los segundos)
export const FPS_CLIPS = 30; // el mismo FPS de los videos (src/video/escenas.ts)

const CIERRE: Espacio = {
  clave: 'cierre',
  nombre: 'Cierre',
  segundos: 4,
  queGrabar: 'No se graba: es el cierre de la marca (logo, titular, botón y contacto)',
};

export const GUIAS: Guia[] = [
  {
    clave: 'corta',
    nombre: 'Corta',
    espacios: [
      {clave: 'gancho', nombre: 'Gancho', segundos: 3, queGrabar: 'La recepción llena, alguien buscando en un cuaderno o al teléfono'},
      {clave: 'paso1', nombre: 'Paso 1', segundos: 6.5, queGrabar: 'La recepcionista atendiendo con calma'},
      {clave: 'paso2', nombre: 'Paso 2', segundos: 6.5, queGrabar: 'El doctor o la asistente trabajando en el consultorio'},
      CIERRE,
    ],
  },
  {
    clave: 'normal',
    nombre: 'Normal',
    espacios: [
      {clave: 'gancho', nombre: 'Gancho', segundos: 3, queGrabar: 'La recepción llena, alguien buscando en un cuaderno o al teléfono'},
      {clave: 'paso1', nombre: 'Paso 1', segundos: 6.5, queGrabar: 'La recepcionista atendiendo con calma'},
      {clave: 'paso2', nombre: 'Paso 2', segundos: 6.5, queGrabar: 'El doctor o la asistente trabajando en el consultorio'},
      {clave: 'paso3', nombre: 'Paso 3', segundos: 6.5, queGrabar: 'El paciente saliendo contento o el equipo saludando'},
      CIERRE,
    ],
  },
  {
    clave: 'larga',
    nombre: 'Larga',
    espacios: [
      {clave: 'gancho', nombre: 'Gancho', segundos: 3, queGrabar: 'La recepción llena, alguien buscando en un cuaderno o al teléfono'},
      {clave: 'paso1', nombre: 'Paso 1', segundos: 7, queGrabar: 'La recepcionista atendiendo con calma'},
      {clave: 'paso2', nombre: 'Paso 2', segundos: 7, queGrabar: 'El doctor llenando el expediente en la computadora'},
      {clave: 'paso3', nombre: 'Paso 3', segundos: 7, queGrabar: 'La asistente acompañando al paciente o tomando una foto'},
      {clave: 'paso4', nombre: 'Paso 4', segundos: 7, queGrabar: 'El equipo junto, saludando a la cámara'},
      CIERRE,
    ],
  },
];

// Los datos de una pieza con plantilla 'VideoClips' (entrada.datos)
// La voz del narrador: el id de una voz de herramientas/chatterbox/voces/<id>.wav, o 'neutra' (la voz propia de
// Chatterbox). Ya no es una lista fija: el usuario agrega voces poniendo el WAV en esa carpeta (panel/narracion.ts).
export type Voz = string;
export type DatosClip = {
  texto?: string; // máx ~7 palabras, admite *x* en el color de la marca
  posicion?: 'arriba' | 'abajo'; // por defecto 'abajo'
  narracion?: string; // lo que dice el narrador en este espacio (amplía el texto en pantalla); lo sugiere DeepSeek
  audio?: string; // ruta del WAV generado (narraciones/<hash>.wav); la pone el servidor al grabar el video
  audioSeg?: number; // la duración del audio en segundos
};
// Un clip de la pista de video (la lista ordenada): la ruta, el segundo en que empieza y cuánto dura el archivo
// (lo pone el panel al cargar su metadato; si falta, se asume que alcanza para lo que le toque).
export type VideoClip = {clip: string; desde?: number; seg?: number};
export type DatosVideoClips = {
  guia?: ClaveGuia; // por defecto 'normal'
  clips?: Record<string, DatosClip>; // por espacio: solo el texto, la posición y la narración
  videoClips?: VideoClip[]; // la pista de video: los clips en orden, para llenar TODO el video (incluido el cierre)
  cierreTitulo?: string; // por defecto: src/lib/rubros.ts → videoClipsTitulo
  cta?: string; // por defecto: src/lib/rubros.ts → videoClipsCta
  fondo?: 'claro' | 'noche'; // el cierre y los huecos sin clip; por defecto 'noche'
  voz?: Voz; // la voz del narrador (una voz de la carpeta de Chatterbox); por defecto 'neutra'
  sonidoClip?: 'normal' | 'bajo' | 'mudo'; // el volumen del clip mientras habla el narrador; por defecto 'bajo'
  musica?: 'normal' | 'baja' | 'no'; // la música de fondo sintetizada; por defecto 'baja'
  musicaAudio?: string; // ruta del WAV de la música (musica/<hash>.wav); la pone el servidor al grabar el video
  cierreNarracion?: string; // lo que dice el narrador en el cierre
  cierreAudio?: string; // ruta del WAV del cierre (narraciones/<hash>.wav); la pone el servidor
  cierreAudioSeg?: number;
  extraCierre?: number; // s que el servidor le agrega al cierre cuando la voz no cabe (no lo escribe el usuario)
};

export const guiaDe = (datos: DatosVideoClips): Guia => GUIAS.find((g) => g.clave === datos.guia) ?? GUIAS[1];

// Cuántos cuadros dura el fundido entre espacios: el que entra se pisa 0.4 s con el que sale.
export const TRANSICION_CUADROS = Math.round(TRANSICION * FPS_CLIPS);

// Cada espacio con su inicio y duración en cuadros (FPS_CLIPS), ya con el fundido cruzado: el que entra empieza
// TRANSICION antes del final del anterior y dura TRANSICION más, así los dos se pisan y en ningún cuadro se ve negro.
// El que sale se queda al 100 % y el que entra aparece encima de 0 a 1. El total de la guía sigue siendo exacto.
export const espaciosDe = (datos: DatosVideoClips): EspacioEnCuadros[] => {
  const t = TRANSICION_CUADROS;
  let fin = 0; // el final sin solapar del espacio anterior (acumulado)
  return guiaDe(datos).espacios.map((e, i) => {
    const seg = e.clave === 'cierre' ? e.segundos + (datos.extraCierre ?? 0) : e.segundos; // clips: el cierre se alarga solo
    const dur = Math.round(seg * FPS_CLIPS);
    const inicio = i === 0 ? 0 : fin - t; // el que entra pisa t cuadros al anterior
    fin += dur;
    return {...e, inicio, dur: i === 0 ? dur : dur + t};
  });
};

export const duracionClips = (datos: DatosVideoClips): number =>
  guiaDe(datos).espacios.reduce(
    (a, e) => a + Math.round((e.clave === 'cierre' ? e.segundos + (datos.extraCierre ?? 0) : e.segundos) * FPS_CLIPS),
    0,
  );

// Los clips de la pista de video, en orden. Si ya está `videoClips`, se usa tal cual; si no (formato viejo, antes de
// las 3 pistas), se arman del viejo `clips[clave].clip` en el orden de la guía (sin el cierre). Devuelve [{clip, desde, seg}].
export const listaDeClips = (datos: DatosVideoClips): VideoClip[] => {
  if (Array.isArray(datos.videoClips)) return datos.videoClips.filter((c) => c && c.clip);
  const orden = guiaDe(datos).espacios.map((e) => e.clave).filter((c) => c !== 'cierre');
  return orden
    .map((clave) => datos.clips?.[clave] as (DatosClip & {clip?: string; desde?: number}) | undefined)
    .filter((c): c is DatosClip & {clip: string; desde?: number} => Boolean(c?.clip))
    .map((c) => ({clip: c.clip, desde: c.desde}));
};

// ---- El narrador como pista libre (nunca se corta una frase) ----
// Cada frase (los espacios con audio, en orden, incluido el cierre) entra en el tiempo GLOBAL del video: empieza 0.25 s
// después de que empieza su espacio, pero nunca antes de que termine la frase anterior (+0.2 s), y suena entera
// (durC = audioSeg completo). Así una frase larga "empuja" a la siguiente en vez de cortarse al terminar su espacio.
// `sobraC` = cuántos cuadros pasa la última frase del final del video (0 si todo cabe). `fps` tiene que coincidir con
// el de `espaciosDe`/`duracionClips` (FPS_CLIPS, el fps del video).
export type FraseNarracion = {clave: ClaveEspacio; audio: string; inicioC: number; durC: number};
export type ProgramacionNarracion = {frases: FraseNarracion[]; sobraC: number};

export const programarNarracion = (datos: DatosVideoClips, fps = FPS_CLIPS): ProgramacionNarracion => {
  const espacios = espaciosDe(datos);
  const totalC = duracionClips(datos);
  const adelanto = Math.round(0.25 * fps);
  const separacion = Math.round(0.2 * fps);
  let finAnterior = -Infinity;
  const frases: FraseNarracion[] = [];
  for (const esp of espacios) {
    let audio: string | undefined;
    let audioSeg: number | undefined;
    if (esp.clave === 'cierre') {
      if (datos.cierreAudioSeg != null) { audio = datos.cierreAudio; audioSeg = datos.cierreAudioSeg; }
    } else {
      const c = datos.clips?.[esp.clave];
      if (c?.audio && c.audioSeg != null) { audio = c.audio; audioSeg = c.audioSeg; }
    }
    if (!audio || audioSeg == null) continue;
    const inicioC = Math.max(esp.inicio + adelanto, finAnterior + separacion);
    const durC = Math.round(audioSeg * fps);
    frases.push({clave: esp.clave, audio, inicioC, durC});
    finAnterior = inicioC + durC;
  }
  const sobraC = frases.length ? Math.max(0, frases[frases.length - 1].inicioC + frases[frases.length - 1].durC - totalC) : 0;
  return {frases, sobraC};
};

// Hasta cuánto se alarga solo el cierre cuando la voz no cabe (revisarNarracion). Si sobra más, el servidor detiene
// la generación con un mensaje claro en vez de cortar la última frase.
export const MAX_EXTRA_CIERRE = 3;

// Con los audioSeg reales ya puestos (los pone narracionesDe), dice si la narración cabe en el video: {extra: 0} si
// cabe; {extra} (segundos de cierre extra, con 0.4 s de aire) si cabe alargando el cierre hasta MAX_EXTRA_CIERRE; o
// {error} en un solo renglón si ni así, nombrando la frase más larga para su espacio (la de mayor audioSeg − segundos).
export const revisarNarracion = (datos: DatosVideoClips): {extra: number} | {error: string} => {
  const sobra = programarNarracion(datos).sobraC / FPS_CLIPS;
  if (sobra === 0) return {extra: 0};
  if (sobra <= MAX_EXTRA_CIERRE) return {extra: Math.ceil((sobra + 0.4) * 10) / 10};
  let nombre = '';
  let audioSeg = 0;
  let segundos = 1;
  for (const esp of guiaDe(datos).espacios) {
    const a = esp.clave === 'cierre' ? datos.cierreAudioSeg : datos.clips?.[esp.clave]?.audioSeg;
    if (a == null) continue;
    if (!nombre || a - esp.segundos > audioSeg - segundos) {
      nombre = esp.nombre;
      audioSeg = a;
      segundos = esp.segundos;
    }
  }
  return {
    error: `La voz dura ${sobra.toFixed(1)} s más que el video. La frase más larga es la del ${nombre} (${audioSeg.toFixed(1)} s para un espacio de ${segundos.toFixed(1)} s): acórtala o elige una guía más larga.`,
  };
};

// Un clip ya repartido sobre la línea de tiempo del video (todo en cuadros y en segundos; `usa` = cuánto se usa del
// clip, `inicio` = en qué segundo del video entra, `dur` = cuánto dura su <Sequence>, que es `usa`: el que entra pisa
// TRANSICION cuadros al anterior y así el último termina justo en la duración total del video).
export type ClipRepartido = {
  clip: string;
  desde: number; // s del clip fuente en que empieza
  desdeC: number; // lo mismo, en cuadros
  usa: number; // s del clip que se usan
  usaC: number; // lo mismo, en cuadros
  inicio: number; // s del video en que entra
  inicioC: number; // lo mismo, en cuadros
  dur: number; // s que dura su <Sequence> (== usa)
  durC: number; // lo mismo, en cuadros
};
export type Reparto = {clips: ClipRepartido[]; faltan: number; faltanC: number; avisos: string[]};

// Reparte los clips para llenar TODO el video (la duración de la guía, incluido el cierre). Con n clips hay n−1 fundidos
// de TRANSICION s, así que en total hay que cubrir T + TRANSICION·(n−1). Si alcanza, reparte proporcional a lo que queda
// de cada clip (seg − desde) y cada uno se corta desde su `desde`; si no, se usa cada clip entero y `faltan` son los
// segundos que se rellenan con el fondo de la marca. `duraciones` (ruta → segundos) sirve para suplir un `seg` que falte.
export const repartirClips = (datos: DatosVideoClips, duraciones?: Record<string, number>): Reparto => {
  const fps = FPS_CLIPS;
  const t = TRANSICION_CUADROS;
  const totalC = duracionClips(datos); // la duración total del video en cuadros

  // Lo que queda de cada clip: seg − desde; ∞ si no se sabe la duración (se asume que alcanza).
  const todos = listaDeClips(datos).map((c) => {
    const seg = c.seg ?? (c.clip ? duraciones?.[c.clip] : undefined);
    const desde = c.desde ?? 0;
    return {clip: c.clip, desde, seg, disp: seg == null ? Infinity : Math.max(0, seg - desde)};
  });

  // Los clips que no alcanzan (empiezan pasada su duración) no cuentan y se avisan.
  const avisos: string[] = [];
  const clips = todos.filter((c) => {
    if (c.disp <= 0) {
      avisos.push(`El clip "${c.clip}" empieza en el segundo ${c.desde} y no le queda video.`);
      return false;
    }
    return true;
  });

  const n = clips.length;
  if (n === 0) return {clips: [], faltan: totalC / fps, faltanC: totalC, avisos};

  const necesarioC = totalC + t * (n - 1);
  const infinito = clips.some((c) => c.disp === Infinity);
  const sumaC = clips.reduce((a, c) => a + (c.disp === Infinity ? 0 : Math.round(c.disp * fps)), 0);
  const alcanza = infinito || sumaC >= necesarioC;

  // Cuántos cuadros se usan de cada clip, con redondeo acumulado para que el total sea exacto (sin sobrar ni faltar).
  const usaC = new Array<number>(n).fill(0);
  if (alcanza) {
    const pesos = clips.map((c) => (c.disp === Infinity ? necesarioC : Math.round(c.disp * fps)));
    const totalPesos = pesos.reduce((a, b) => a + b, 0);
    let acum = 0;
    const lim = new Array<number>(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      acum += pesos[i - 1];
      lim[i] = Math.round((necesarioC * acum) / totalPesos);
    }
    for (let i = 0; i < n; i++) usaC[i] = lim[i + 1] - lim[i];
  } else {
    for (let i = 0; i < n; i++) usaC[i] = Math.round(clips[i].disp * fps);
  }

  const faltanC = necesarioC - usaC.reduce((a, b) => a + b, 0);

  let inicioC = 0;
  const repartidos: ClipRepartido[] = clips.map((c, i) => {
    const desdeC = Math.round(c.desde * fps);
    const r = {
      clip: c.clip,
      desde: c.desde,
      desdeC,
      usa: usaC[i] / fps,
      usaC: usaC[i],
      inicio: inicioC / fps,
      inicioC,
      dur: usaC[i] / fps,
      durC: usaC[i],
    };
    inicioC += usaC[i] - t; // el siguiente pisa t cuadros a este
    return r;
  });
  return {clips: repartidos, faltan: faltanC / fps, faltanC, avisos};
};
