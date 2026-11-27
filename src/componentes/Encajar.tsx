import React, {useEffect, useRef, useState} from 'react';
import {continueRender, delayRender} from 'remotion';

// Cuando el diseño ya tiene su tamaño final: fuentes cargadas y fotos y logos con sus medidas
export const disenoListo = () =>
  Promise.all([
    document.fonts.ready,
    ...[...document.images]
      .filter((i) => !i.complete)
      .map((i) => new Promise((ok) => (i.addEventListener('load', ok), i.addEventListener('error', ok)))),
  ]);

// Un espacio que crece con flex. Si lo de adentro no cabe, lo achica (zoom, hasta el 60 %) en vez de empujar
// lo que sigue: así un mes con textos largos no manda el pie a la franja que tapa Instagram.
// `style` es el del espacio (flex, padding); `interior`, el de la columna de adentro (justifyContent, alignItems…),
// que llena todo el alto: así un hijo con flex: 1 sigue estirándose. minimo: hasta dónde achica (un dibujo puede más que un texto).
export const Encajar: React.FC<{
  style: React.CSSProperties;
  interior?: React.CSSProperties;
  minimo?: number;
  children: React.ReactNode;
}> = ({style, interior, minimo = 0.6, children}) => {
  const caja = useRef<HTMLDivElement>(null);
  const contenido = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [espera] = useState(() => delayRender('Encajando el contenido'));

  useEffect(() => {
    disenoListo().then(() => {
      const c = caja.current!;
      const estilo = getComputedStyle(c);
      const disponible = c.clientHeight - parseFloat(estilo.paddingTop) - parseFloat(estilo.paddingBottom);
      const necesita = contenido.current!.offsetHeight;
      setZoom(necesita > disponible + 1 ? Math.max(minimo, disponible / necesita) : 1);
    });
  }, [minimo]);

  useEffect(() => {
    if (zoom !== null) continueRender(espera);
  }, [zoom, espera]);

  return (
    <div ref={caja} style={{minHeight: 0, ...style}}>
      <div ref={contenido} style={{display: 'flex', flexDirection: 'column', minHeight: '100%', ...interior, zoom: zoom ?? 1}}>
        {children}
      </div>
    </div>
  );
};
