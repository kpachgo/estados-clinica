import {Clinica} from '../lib/clinica';

export type Tema = {
  fondo: string;
  primario: string; // títulos con fuente manuscrita
  acento: string; // precios y botones
  barra: string; // barra junto a cada promo, íconos
  texto: string;
  suave: string; // círculos decorativos cuando no hay foto
  banda: string; // franja inferior
  textoBanda: string;
  intenso: string; // color fuerte del tema, para los diseños de fondo claro (Apertura)
};

// "marca" sale de los colores de la clínica; los demás son de temporada.
export const temas = (c: Clinica): Record<string, Tema> => ({
  marca: {
    fondo: `linear-gradient(180deg, ${c.colores.oscuro} 0%, #12304d 55%, ${c.colores.oscuro} 100%)`,
    primario: c.colores.principal,
    acento: c.colores.acento,
    barra: c.colores.principal,
    texto: '#ffffff',
    suave: 'rgba(255,255,255,0.05)',
    banda: c.colores.principal,
    textoBanda: '#ffffff',
    intenso: c.colores.principal,
  },
  rojo: {
    fondo: 'linear-gradient(160deg, #a8102a 0%, #e0284a 50%, #8a0c22 100%)',
    primario: '#ffffff',
    acento: '#ffd23f',
    barra: '#ffd23f',
    texto: '#ffffff',
    suave: 'rgba(255,255,255,0.10)',
    banda: '#2a1a3d',
    textoBanda: '#ffd23f',
    intenso: '#d61f3f',
  },
  verano: {
    fondo: 'linear-gradient(175deg, #0aa5c9 0%, #0b4f8a 50%, #081f3d 100%)',
    primario: '#ffe066',
    acento: '#ffd23f',
    barra: '#ffe066',
    texto: '#ffffff',
    suave: 'rgba(255,255,255,0.08)',
    banda: '#081f3d',
    textoBanda: '#ffe066',
    intenso: '#0b86c4',
  },
  navidad: {
    fondo: 'linear-gradient(160deg, #0d4d2b 0%, #14703f 55%, #082c18 100%)',
    primario: '#ffffff',
    acento: '#ffcc33',
    barra: '#ffcc33',
    texto: '#ffffff',
    suave: 'rgba(255,255,255,0.07)',
    banda: '#7a0f1c',
    textoBanda: '#ffffff',
    intenso: '#157a43',
  },
  blackfriday: {
    fondo: 'linear-gradient(160deg, #000000 0%, #1c1c1c 60%, #000000 100%)',
    primario: '#ffd400',
    acento: '#ffd400',
    barra: '#ffd400',
    texto: '#ffffff',
    suave: 'rgba(255,212,0,0.07)',
    banda: '#ffd400',
    textoBanda: '#000000',
    intenso: '#151515',
  },
});
