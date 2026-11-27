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
const DERECHA = 'radial-gradient(ellipse 70% 65% at 70% 35%, #000 55%, transparent 100%)';
const CENTRO = 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)';
// La foto de fondo queda a media luz: el color del tema se ve a través
const FONDO = 'linear-gradient(to bottom, rgba(0,0,0,.6) 0%, rgba(0,0,0,.4) 45%, transparent 85%)';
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
    plantilla: 'PromosLateral',
    nombre: 'Lateral',
    descripcion: 'Foto a la derecha, letras gruesas y un ícono por promo.',
    foto: {
      publicacion: {izq: 400, arriba: 0, ancho: 680, alto: 1350, mascara: DERECHA},
      estado: {izq: 300, arriba: 0, ancho: 780, alto: 1250, mascara: DERECHA},
    },
  },
  {
    plantilla: 'PromosImpacto',
    nombre: 'Impacto',
    descripcion: 'Fondo claro, título 3D y la primera promo en grande.',
    nota: 'La primera promo de la lista sale en grande. Usa ↑ ↓ en Promociones para elegir cuál.',
    foto: {
      publicacion: {izq: -60, arriba: 250, ancho: 720, alto: 720, mascara: CENTRO},
      estado: {izq: -80, arriba: 470, ancho: 800, alto: 800, mascara: CENTRO},
    },
  },
  {
    plantilla: 'PromosTarjetas',
    nombre: 'Tarjetas',
    descripcion: 'Foto de fondo a media luz y cada promo en su tarjeta.',
    foto: {
      publicacion: {izq: 0, arriba: 0, ancho: 1080, alto: 1350, mascara: FONDO},
      estado: {izq: 0, arriba: 0, ancho: 1080, alto: 1920, mascara: FONDO},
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
  {
    plantilla: 'PromosProtagonista',
    nombre: 'Protagonista',
    descripcion: 'Foto grande, cinta curva y una promo protagonista con su precio enorme.',
    nota: 'La primera promo de la lista es la protagonista. Usa ↑ ↓ en Promociones para elegir cuál. La píldora lleva el mes y la frase.',
    // La parte de abajo (con su curva) tapa la foto desde ~760 px (publicación) y ~1000 px (estado)
    foto: {
      publicacion: {izq: 0, arriba: 0, ancho: 1080, alto: 860, mascara: 'none'},
      estado: {izq: 0, arriba: 0, ancho: 1080, alto: 1100, mascara: 'none'},
    },
  },
];

export const cajaFoto = (plantilla: string, formato: Formato): CajaFoto =>
  (DISENOS_PROMO.find((d) => d.plantilla === plantilla) ?? DISENOS_PROMO[0]).foto[formato];
