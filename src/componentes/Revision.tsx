import React, {useEffect, useRef, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {Formato, MEDIDAS} from '../lib/calendario';
import {disenoListo} from './Encajar';

// Zona segura del estado: WhatsApp e Instagram tapan ~250 px arriba y abajo
export const ZONA_SEGURA = {arriba: 250, abajo: 1670};

export type Problema = {
  tipo: 'fuera' | 'zona' | 'ancho' | 'encima' | 'logo';
  texto: string;
  x: number;
  y: number;
  w: number;
  h: number;
};
type Caja = {x: number; y: number; w: number; h: number};

const unir = (cajas: Caja[]): Caja => {
  const x = Math.min(...cajas.map((c) => c.x));
  const y = Math.min(...cajas.map((c) => c.y));
  return {x, y, w: Math.max(...cajas.map((c) => c.x + c.w)) - x, h: Math.max(...cajas.map((c) => c.y + c.h)) - y};
};

// La caja de un texto incluye el espacio de acentos y colas; la tinta queda más o menos en el 60 % del medio.
// Así dos líneas pegadas (interlineado ajustado) no cuentan como encimadas.
const tinta = (c: Caja): Caja => ({x: c.x, y: c.y + c.h * 0.25, w: c.w, h: c.h * 0.6});
const cruce = (a: Caja, b: Caja) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

// Busca los problemas de la pieza ya dibujada. `capa` es la capa de revisión, que cubre la pieza entera.
const medir = (capa: HTMLElement, formato: Formato): Problema[] => {
  const {width: W, height: H} = MEDIDAS[formato];
  const base = capa.getBoundingClientRect();
  const k = W / base.width; // por si la pieza se ve escalada (en el estudio)
  const caja = (r: DOMRect): Caja => ({x: (r.left - base.left) * k, y: (r.top - base.top) * k, w: r.width * k, h: r.height * k});

  // Las cajas de texto de cada elemento (una por línea)
  const textos = new Map<HTMLElement, Caja[]>();
  const recorrido = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = recorrido.nextNode(); n; n = recorrido.nextNode()) {
    const el = n.parentElement;
    // data-adorno: un texto que es solo adorno (la comilla grande del testimonio) puede ir detrás de otro
    if (!el || !n.textContent?.trim() || capa.contains(el) || el.closest('[data-adorno]') || getComputedStyle(el).visibility === 'hidden') continue;
    const rango = document.createRange();
    rango.selectNodeContents(n);
    const cajas = [...rango.getClientRects()].filter((r) => r.width > 0 && r.height > 0).map(caja);
    if (cajas.length) textos.set(el, [...(textos.get(el) ?? []), ...cajas]);
  }

  const problemas: Problema[] = [];
  const marcar = (tipo: Problema['tipo'], el: HTMLElement, c: Caja) =>
    problemas.push({
      tipo,
      texto: (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40),
      x: Math.round(c.x),
      y: Math.round(c.y),
      w: Math.round(c.w),
      h: Math.round(c.h),
    });

  for (const [el, cajas] of textos) {
    const todo = unir(cajas);
    // Con la tinta: el espacio de acentos de una letra grande puede asomar sin que se vea nada
    const tintas = cajas.map(tinta);
    if (tintas.some((c) => c.x < -2 || c.y < -2 || c.x + c.w > W + 2 || c.y + c.h > H + 2)) marcar('fuera', el, todo);
    else if (formato === 'estado' && tintas.some((c) => c.y < ZONA_SEGURA.arriba || c.y + c.h > ZONA_SEGURA.abajo)) {
      marcar('zona', el, todo);
    }
    // Más ancho que su espacio (un elemento en línea no tiene ancho propio)
    if (getComputedStyle(el).display !== 'inline' && el.scrollWidth > el.clientWidth + 2) marcar('ancho', el, todo);
  }

  // Un texto encima del logo de la clínica (la caja del logo incluye su aire transparente: se recorta un 15 % por lado)
  const logos = [...document.images]
    .filter((i) => i.src.includes('/clinica/logo') && !capa.contains(i))
    .map((i) => caja(i.getBoundingClientRect()))
    .map((c) => ({x: c.x + c.w * 0.15, y: c.y + c.h * 0.15, w: c.w * 0.7, h: c.h * 0.7}));
  for (const [el, cajas] of textos) {
    const tapa = cajas.some((c) => logos.some((l) => cruce(tinta(c), l) > 0.1 * Math.min(tinta(c).w * tinta(c).h, l.w * l.h)));
    if (tapa) marcar('logo', el, unir(cajas));
  }

  // Dos textos distintos que se tapan (no cuenta un texto dentro de otro, como el precio dentro de su línea)
  const lista = [...textos];
  for (let i = 0; i < lista.length; i++) {
    for (let j = i + 1; j < lista.length; j++) {
      const [a, cajasA] = lista[i];
      const [b, cajasB] = lista[j];
      if (a.contains(b) || b.contains(a)) continue;
      const tapa = cajasA.some((ca) =>
        cajasB.some((cb) => {
          const [ta, tb] = [tinta(ca), tinta(cb)];
          return cruce(ta, tb) > 0.1 * Math.min(ta.w * ta.h, tb.w * tb.h);
        }),
      );
      if (tapa) marcar('encima', b, unir([...cajasA, ...cajasB]));
    }
  }
  return problemas.slice(0, 20);
};

const FRANJA = 'repeating-linear-gradient(45deg, rgba(255,23,68,0.28) 0 16px, rgba(255,23,68,0.1) 16px 32px)';

// Solo en la revisión (props.revisar): sombrea lo que tapa Instagram y marca en rojo los textos con problemas.
// Escribe la lista en la consola; el motor la lee (onBrowserLog) y el panel la muestra. Nunca sale en lo que se publica.
export const Revision: React.FC<{formato: Formato}> = ({formato}) => {
  const capa = useRef<HTMLDivElement>(null);
  const [espera] = useState(() => delayRender('Revisando la pieza'));
  const [problemas, setProblemas] = useState<Problema[] | null>(null);

  useEffect(() => {
    // Se mide con el diseño final: fuentes, fotos y logos listos, y el zoom de Encajar ya aplicado (dos cuadros después)
    disenoListo().then(() =>
      requestAnimationFrame(() => requestAnimationFrame(() => setProblemas(medir(capa.current!, formato)))),
    );
  }, [formato]);

  useEffect(() => {
    if (!problemas) return;
    console.log('REVISION ' + JSON.stringify(problemas));
    continueRender(espera);
  }, [problemas, espera]);

  return (
    <div ref={capa} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {formato === 'estado' ? (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: ZONA_SEGURA.arriba, background: FRANJA}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: ZONA_SEGURA.abajo, bottom: 0, background: FRANJA}} />
        </>
      ) : null}
      {(problemas ?? []).map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: p.x - 8,
            top: p.y - 8,
            width: p.w + 16,
            height: p.h + 16,
            border: '6px solid #ff1744',
            borderRadius: 10,
            background: 'rgba(255,23,68,0.15)',
          }}
        />
      ))}
    </div>
  );
};
