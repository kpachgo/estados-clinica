import type {Formato} from '../lib/calendario';

// Espacio de la foto en el lienzo (px). El panel dibuja con esto el recuadro de encuadre, al instante.
export type CajaFoto = {izq: number; arriba: number; ancho: number; alto: number; mascara: string};

export type Diseno = {
  plantilla: string; // nombre en el registro de src/Pieza.tsx
  nombre: string;
  descripcion: string;
  nota?: string; // se muestra en el panel al elegirlo
  foto: Record<Formato, CajaFoto>;
};

const ABAJO = 'linear-gradient(to bottom, #000 0%, #000 45%, transparent 95%)';
// Apertura: la foto normal se funde por la izquierda; un recorte (PNG sin fondo) se ve entero, apoyado abajo
const IZQUIERDA = 'linear-gradient(to right, transparent 0%, #000 30%)';
const DERECHA = 'radial-gradient(ellipse 70% 65% at 70% 35%, #000 55%, transparent 100%)';
// La foto llena la pieza y abajo se funde con el color del tema, sin desaparecer del todo
const COMPLETA = 'linear-gradient(to bottom, #000 0%, #000 30%, rgba(0,0,0,.12) 85%)';

// Diseños de la promo del mes. Todos leen los mismos datos, así se cambia de diseño sin perder nada.
// Para agregar uno: crea la plantilla, regístrala en src/Pieza.tsx y súmala aquí.
export const DISENOS_PROMO: Diseno[] = [
  {
    plantilla: 'Promos',
    nombre: 'Clásico',
    descripcion: 'Foto arriba, lista de precios y "Agenda tu cita".',
    foto: {
      publicacion: {izq: 0, arriba: 0, ancho: 1080, alto: 640, mascara: ABAJO},
      estado: {izq: 0, arriba: 0, ancho: 1080, alto: 1000, mascara: ABAJO},
    },
  },
  {
    plantilla: 'PromosApertura',
    nombre: 'Apertura',
    descripcion: 'Fondo claro, logo a la derecha, el encabezado enorme, la lista en tarjetas y la persona grande a la derecha.',
    nota: 'Va mejor con una foto sin fondo (recorte). La frase va pequeña arriba del título; el encabezado es el texto grande. La primera promo se destaca; sin promos, salen los valores de la clínica.',
    // La caja se sale por la derecha y por abajo: la persona queda grande y se corta en la ola
    foto: {
      publicacion: {izq: 260, arriba: 300, ancho: 1100, alto: 1150, mascara: IZQUIERDA},
      estado: {izq: 180, arriba: 1000, ancho: 1240, alto: 1250, mascara: IZQUIERDA},
    },
  },
  {
    plantilla: 'PromosLateral',
    nombre: 'Lateral',
    descripcion: 'Foto a la derecha, letras gruesas y un ícono por promo.',
    foto: {
      publicacion: {izq: 400, arriba: 0, ancho: 680, alto: 1350, mascara: DERECHA},
      estado: {izq: 300, arriba: 0, ancho: 780, alto: 1250, mascara: DERECHA},
    },
  },


  {
    plantilla: 'PromosMinimal',
    nombre: 'Minimal',
    descripcion: 'Foto completa, una promo en grande y las demás en letra pequeña.',
    nota: 'La primera promo de la lista sale en grande. Usa ↑ ↓ en Promociones para elegir cuál.',
    foto: {
      publicacion: {izq: 0, arriba: 0, ancho: 1080, alto: 1350, mascara: COMPLETA},
      estado: {izq: 0, arriba: 0, ancho: 1080, alto: 1920, mascara: COMPLETA},
    },
  },

];

export const cajaFoto = (plantilla: string, formato: Formato): CajaFoto =>
  (DISENOS_PROMO.find((d) => d.plantilla === plantilla) ?? DISENOS_PROMO[0]).foto[formato];
