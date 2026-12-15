import {getRemotionEnvironment} from 'remotion';
import {createContext, useContext, type CSSProperties} from 'react';

export type Ajuste = {x: number; y: number; escala: number; giro: number};
export type Capas = Record<string, Ajuste>;
export const original: Ajuste = {x: 0, y: 0, escala: 100, giro: 0};
export const AjustesVideo = createContext<Capas | null>(null);
export const EscenaVideo = createContext('Marco');

// CSS aplica estas propiedades antes del transform animado, sin sustituirlo.
export function useCapa(nombre: string) {
  const ajustes = useContext(AjustesVideo);
  const clave = useContext(EscenaVideo) + ' · ' + nombre;
  const a = ajustes?.[clave];
  const style: CSSProperties = a ? {
    translate: `${a.x}px ${a.y}px`, rotate: `${a.giro}deg`, scale: String(a.escala / 100),
  } : {};
  return {atributos: {'data-capa': ajustes ? clave : undefined}, style};
}

export function validarCapas(valor: unknown): Capas {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) throw new Error('Ajustes de video inválidos.');
  const capas: Capas = {};
  for (const [clave, a] of Object.entries(valor)) {
    if (!clave.includes(' · ') || clave.length > 160 || !a ||
      ![a.x, a.y, a.escala, a.giro].every(Number.isFinite) ||
      Math.abs(a.x) > 4000 || Math.abs(a.y) > 4000 || a.escala < 5 || a.escala > 500 || Math.abs(a.giro) > 180) {
      throw new Error('Revisa la posición, el tamaño y el giro de las capas.');
    }
    capas[clave] = {x: a.x, y: a.y, escala: a.escala, giro: a.giro};
  }
  return capas;
}

// Mantener también las filas de las otras escenas mientras se recorre el video en Studio.
export function filaEscena(nombre: string, desde: number, dur: number, cuadros: number) {
  const {isStudio, isRendering} = getRemotionEnvironment();
  if (!isStudio || isRendering) return {layout: 'none' as const};
  const oculta = {visibility: 'hidden' as const};
  return {
    premountFor: desde, postmountFor: cuadros - desde - dur,
    styleWhilePremounted: oculta, styleWhilePostmounted: oculta,
    _remotionInternalStack: nombre,
  };
}
