import React, {createContext, useContext} from 'react';
import {Tema} from '../marca/temas';
import type {Clinica} from '../lib/clinica';
import type {Formato} from '../lib/calendario';

// El estilo de un diseño de promo: las piezas con que se arma el contenido del mes (tip, testimonio, resultados,
// recordatorio, fecha especial), para que se vea de la misma familia que la promo. Cada plantilla de contenido se
// escribe una vez con estas piezas; cada diseño da las suyas (src/estilos/index.ts).
export type Estilo = {
  // Fondo, foto, decoraciones, logo y pie. El contenido va en una columna que se achica si no cabe (Encajar).
  // cta: el texto del botón de WhatsApp (sin él, el de la clínica); centrado: todo al centro (fechas especiales);
  // lleno: lo de adentro ocupa toda la columna (las escenas del guion, src/video/Guion.tsx)
  Marco: React.FC<{datos: any; cta?: string; centrado?: boolean; lleno?: boolean; children: React.ReactNode}>;
  Etiqueta: React.FC<{children: React.ReactNode}>;
  // tam: el tamaño más grande; baja solo según el largo del texto
  Titulo: React.FC<{children: string; tam: number}>;
  Texto: React.FC<{children: React.ReactNode; tam?: number}>;
  // Lo que se destaca: un subtítulo o el tratamiento (Minimal: pincelada amarilla; Clásico: manuscrita)
  Resalte: React.FC<{children: React.ReactNode}>;
  // Color de los detalles chicos (los puntos del recordatorio, la comilla del testimonio): sobre fondo claro, el intenso
  detalle: (t: Tema) => string;
  // El fondo y el color de la letra del Marco (sin foto). claro: fondo claro, va el logo a color. También lo usan las portadas.
  fondo: (t: Tema, c: Clinica) => {background: string; color: string; claro?: boolean};
  // El botón del WhatsApp del diseño (cta: su texto; sin él, el de la clínica)
  Whatsapp: React.FC<{cta?: string}>;
  // Opcional, lo propio del diseño en las portadas de las redes (src/portadas): Fondo va detrás de todo, a la medida
  // de la portada (decoraciones y la persona en la caja `persona`, si hay foto); Valor, cada valor de la clínica;
  // BajoTitulo, lo que va debajo del título. foto: también entra la de la promo aprobada.
  portada?: {
    Fondo: React.FC<{ancho: number; alto: number; foto?: string; persona: {x: number; y: number; w: number; h: number}}>;
    Valor: React.FC<{icono: string; texto: string}>;
    BajoTitulo?: React.FC;
  };
};

export type Pieza = {tema: Tema; compacto: boolean; formato: Formato; estilo: Estilo};
export const PiezaContexto = createContext<Pieza | null>(null);
export const usePieza = () => useContext(PiezaContexto)!;

// Letra para que la palabra más larga quepa en `ancho` y el texto entero en unas `lineas` líneas.
// em: ancho medio de una letra de esa fuente, en proporción a su tamaño.
export function tamTexto(texto: string, max: number, ancho: number, em: number, lineas = 3) {
  const t = texto.trim() || ' ';
  const larga = Math.max(1, ...t.split(/\s+/).map((p) => p.length));
  return Math.min(max, ancho / (larga * em), (ancho * lineas) / (t.length * em));
}
