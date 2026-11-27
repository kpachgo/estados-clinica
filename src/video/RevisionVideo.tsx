import React, {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {disenoListo} from '../componentes/Encajar';

// Lo que encontró la revisión en un cuadro del video
export type RevisadoVideo = {
  partes: string[]; // las <Parte> que se dibujaron
  sinEstilo: string[]; // partes cuyo elemento no recibió el estilo (envuelven un componente que no pasa `style`)
  visibles: string[]; // textos que se ven en este cuadro
};

// Solo en `npm run revisar` (props.revisar en un video): no dibuja nada. Escribe en la consola "VIDEO {...}" y el motor
// lo lee. En el primer cuadro no se tiene que ver ningún texto: todo entra animado.
export const RevisionVideo: React.FC<{partes: Set<string>}> = ({partes}) => {
  const [espera] = useState(() => delayRender('Revisando el video'));

  useEffect(() => {
    // Con el diseño final (fuentes, fotos y el zoom de Encajar), como la revisión de las imágenes
    disenoListo().then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const conEstilo = new Set([...document.querySelectorAll<HTMLElement>('[data-parte]')].map((e) => e.dataset.parte));
          const visibles = new Set<string>();
          const recorrido = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          for (let n = recorrido.nextNode(); n; n = recorrido.nextNode()) {
            const el = n.parentElement;
            if (!el || !n.textContent?.trim() || getComputedStyle(el).visibility === 'hidden') continue;
            // Solo lo que se dibuja (no el texto de los <script> de la página)
            const rango = document.createRange();
            rango.selectNodeContents(n);
            if (![...rango.getClientRects()].some((r) => r.width > 0 && r.height > 0)) continue;
            let opacidad = 1;
            for (let x: HTMLElement | null = el; x; x = x.parentElement) opacidad *= Number(getComputedStyle(x).opacity);
            if (opacidad > 0.05) visibles.add(n.textContent.trim().replace(/\s+/g, ' ').slice(0, 40));
          }
          const revisado: RevisadoVideo = {
            partes: [...partes],
            sinEstilo: [...partes].filter((p) => !conEstilo.has(p)),
            visibles: [...visibles],
          };
          console.log('VIDEO ' + JSON.stringify(revisado));
          continueRender(espera);
        }),
      ),
    );
  }, [partes, espera]);

  return null;
};
