// Los casos difíciles de la plantilla "Video con clips" (VideoClips), para `npm run revisar -- VideoClips` y
// `npm run revisar-guion -- VideoClips`. Textos de clínica dental (OrthoPlace), sin cosas de software.
export type CasoClip = {nombre: string; detalle: string; datos: Record<string, any>};

const CLIP_VIDEO = 'biblioteca/clips/prueba-vertical.mp4';

export const CASOS_CLIPS: Record<string, CasoClip[]> = {
  VideoClips: [
    {
      nombre: 'Un clip largo',
      detalle: 'un solo clip que alcanza para todo el video (textos en gancho y paso 1)',
      datos: {
        guia: 'normal',
        videoClips: [{clip: CLIP_VIDEO, seg: 40}],
        clips: {
          gancho: {texto: '¿Tu sonrisa no te *convence*?', posicion: 'abajo'},
          paso1: {texto: 'Recepción que te atiende *sin esperar*', posicion: 'arriba'},
        },
      },
    },
    {
      nombre: 'Dos clips con cortes',
      detalle: 'dos clips del mismo video, seg 12 y desde distintos: reparto proporcional y cortes',
      datos: {
        guia: 'normal',
        videoClips: [
          {clip: CLIP_VIDEO, seg: 12, desde: 0},
          {clip: CLIP_VIDEO, seg: 12, desde: 3},
        ],
        clips: {
          gancho: {texto: '¿Cuándo fue tu última *limpieza*?', posicion: 'abajo'},
          paso1: {texto: 'Recepción que te atiende *sin esperar*', posicion: 'arriba'},
          paso2: {texto: 'Tu doctor, con tu sonrisa *en mente*', posicion: 'abajo'},
        },
      },
    },
    {
      nombre: 'Clips que no alcanzan',
      detalle: 'dos clips cortos: el resto (y el cierre) se rellenan con el fondo de la marca',
      datos: {
        guia: 'normal',
        videoClips: [
          {clip: CLIP_VIDEO, seg: 5},
          {clip: CLIP_VIDEO, seg: 5},
        ],
        clips: {gancho: {texto: 'Así cuidamos tu *sonrisa*'}},
      },
    },
    {
      nombre: 'Textos largos',
      detalle: 'textos de 7 palabras en la guía larga, posiciones arriba y abajo',
      datos: {
        guia: 'larga',
        videoClips: [
          {clip: CLIP_VIDEO, seg: 12},
          {clip: CLIP_VIDEO, seg: 12},
          {clip: CLIP_VIDEO, seg: 12},
        ],
        clips: {
          gancho: {texto: '¿Todavía *postergas* tu limpieza dental?', posicion: 'abajo'},
          paso1: {texto: 'Así te atendemos con *calma*', posicion: 'arriba'},
          paso2: {texto: 'Tu doctor, con tu sonrisa *en mente*', posicion: 'abajo'},
          paso3: {texto: 'Tu equipo, listo para *tu sonrisa*', posicion: 'arriba'},
          paso4: {texto: 'Todo el equipo, *contigo y tu sonrisa*', posicion: 'abajo'},
        },
      },
    },
    {
      nombre: 'Fondo claro',
      detalle: 'el cierre y los huecos sobre el fondo claro',
      datos: {
        guia: 'normal',
        fondo: 'claro',
        videoClips: [{clip: CLIP_VIDEO, seg: 8}, {clip: CLIP_VIDEO, seg: 8}],
        clips: {
          gancho: {texto: 'Así cuidamos tu *sonrisa*'},
          paso1: {texto: 'Recepción que *te espera*', posicion: 'arriba'},
        },
        cierreTitulo: 'Te esperamos en *OrthoPlace*',
        cta: 'Agenda tu cita',
      },
    },
    {
      nombre: 'Formato viejo',
      detalle: 'clips[clave].clip sin videoClips: compatibilidad (listaDeClips lo arma en el orden de la guía)',
      datos: {
        guia: 'corta',
        clips: {
          gancho: {clip: CLIP_VIDEO, desde: 0, texto: '¿Tu sonrisa no te *convence*?', posicion: 'abajo'},
          paso1: {clip: CLIP_VIDEO, desde: 2, texto: 'Recepción que te atiende *sin esperar*', posicion: 'arriba'},
        },
      },
    },
    {
      nombre: 'Corta sin clips',
      detalle: 'ningún clip: el fondo de la marca en todo el video',
      datos: {guia: 'corta'},
    },
  ],
};
