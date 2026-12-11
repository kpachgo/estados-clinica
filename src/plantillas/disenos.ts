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
// El arco de Apertura ("la puerta" del nuevo lugar): lo dibuja la plantilla y con él se recorta la foto
export const ARCO: Record<Formato, {izq: number; arriba: number; ancho: number}> = {
  publicacion: {izq: 620, arriba: 330, ancho: 520},
  estado: {izq: 380, arriba: 1000, ancho: 640},
};
// Máscara con la forma del arco dentro de la caja (la foto normal se ve solo dentro; un recorte se sale por arriba)
const mascaraArco = (c: Omit<CajaFoto, 'mascara'>, a: {izq: number; arriba: number; ancho: number}): CajaFoto => {
  const [x, y, r] = [a.izq - c.izq, a.arriba - c.arriba, a.ancho / 2];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${c.ancho}' height='${c.alto}'><path d='M${x} ${y + r} A${r} ${r} 0 0 1 ${x + 2 * r} ${y + r} V${c.alto} H${x}Z'/></svg>`;
  return {...c, mascara: `url("data:image/svg+xml;utf8,${svg}")`};
};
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
    descripcion: 'Fondo claro, la foto en un arco, la lista en tarjetas blancas y la ola de la marca.',
    nota: 'La primera promo se destaca en color. Sin promos, salen los valores de la clínica. Va mejor con una foto sin fondo (recorte). La frase va arriba del título, en oscuro.',
    foto: {
      publicacion: mascaraArco({izq: 440, arriba: 180, ancho: 760, alto: 1170}, ARCO.publicacion),
      estado: mascaraArco({izq: 260, arriba: 760, ancho: 900, alto: 1160}, ARCO.estado),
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
