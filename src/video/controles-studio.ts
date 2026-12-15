import {useEffect, useRef, useState, type RefObject} from 'react';
import {Internals, useVideoConfig} from 'remotion';

// En el Studio de Remotion 4.0.537, --disable-interactivity deja vacía la regla.
// Solo suplimos el arrastre si falta el control nativo. El rectángulo ya incluye el zoom y el desplazamiento.
export function useReglaStudio() {
  const {durationInFrames} = useVideoConfig();
  const {isPlaying} = Internals.useTimelineContext();
  useEffect(() => {
    let arrastre: {regla: HTMLElement; puntero: number; seguir: boolean} | null = null;
    const mover = (e: PointerEvent) => {
      if (!arrastre || arrastre.puntero !== e.pointerId) return;
      const {left, width} = arrastre.regla.getBoundingClientRect();
      const fraccion = (e.clientX - left - 16) / Math.max(1, width - 32);
      const cuadro = Math.round(fraccion * durationInFrames);
      Internals.timeValueRef.current?.seek(Math.max(0, Math.min(durationInFrames - 1, cuadro)));
    };
    const empezar = (e: PointerEvent) => {
      const regla = e.target;
      if (e.button !== 0 || !(regla instanceof HTMLElement) || !regla.matches('[data-timeline-scrubber]') ||
        regla.childElementCount || arrastre) return;
      e.preventDefault();
      e.stopPropagation();
      const seguir = isPlaying();
      Internals.timeValueRef.current?.pause();
      arrastre = {regla, puntero: e.pointerId, seguir};
      regla.setPointerCapture(e.pointerId);
      mover(e);
    };
    const terminar = (e: PointerEvent) => {
      if (!arrastre || arrastre.puntero !== e.pointerId) return;
      if (arrastre.seguir) Internals.timeValueRef.current?.play();
      arrastre = null;
    };
    document.addEventListener('pointerdown', empezar, true);
    document.addEventListener('pointermove', mover, true);
    document.addEventListener('lostpointercapture', terminar, true);
    return () => {
      document.removeEventListener('pointerdown', empezar, true);
      document.removeEventListener('pointermove', mover, true);
      document.removeEventListener('lostpointercapture', terminar, true);
    };
  }, [durationInFrames, isPlaying]);
}

// Integrar los controles en la columna del inspector. Si se oculta, usar el panel de composiciones.
export function usePanelStudio() {
  const [panel, fijar] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const buscar = () => {
      const paneles = Array.from(document.querySelectorAll<HTMLElement>('.css-reset'));
      const inspector = paneles.find((e) => e.style.position === 'absolute' && e.querySelector('.__remotion-hoverable') && e.clientWidth);
      const lista = paneles.find((e) => e.querySelector('input[placeholder="Search..."]') && e.clientWidth);
      fijar(inspector || lista || null);
    };
    buscar();
    const intervalo = window.setInterval(buscar, 750);
    return () => clearInterval(intervalo);
  }, []);
  return panel;
}

// Studio muestra tanto el nombre como la barra con el mismo aria-label.
// Solo interceptar las filas que tienen una capa real en esta composición.
export function useSeleccionStudio(
  lienzo: RefObject<HTMLDivElement>,
  seleccionar: (id: string, sumar: boolean, escena?: string[]) => void,
) {
  const {durationInFrames} = useVideoConfig();
  const accion = useRef(seleccionar);
  accion.current = seleccionar;
  useEffect(() => {
    const pulsar = (e: MouseEvent) => {
      if (e.button !== 0 || !(e.target instanceof Element) || !lienzo.current) return;
      const linea = e.target.closest('.css-reset.__remotion-vertical-scrollbar');
      if (!linea || e.target.closest('button,input,a,[role=button],[data-timeline-scrubber]')) return;
      const regla = linea.querySelector('[data-timeline-scrubber]')?.getBoundingClientRect();
      if (!regla || e.clientY < regla.bottom) return;
      const barras = Array.from(linea.querySelectorAll<HTMLElement>('[data-timeline-marquee-item]'));
      const barra = barras.find((el) => {
        const b = el.getBoundingClientRect();
        return e.clientY >= b.top && e.clientY <= b.bottom;
      });
      const nombre = barra?.getAttribute('aria-label');
      if (!barra || !nombre) return;
      const nodos = Array.from(lienzo.current.querySelectorAll<HTMLElement>('[data-capa]'));
      const capa = nodos.find((n) => n.dataset.capa === nombre);
      const escena = /^\d+ · (.+)$/.exec(nombre)?.[1];
      const grupo = escena ? nodos.map((n) => n.dataset.capa!).filter((id) => id.startsWith(escena + ' · ')) : [];
      if (!capa && !grupo.length) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.type !== 'pointerdown') return;
      const tiempo = Internals.timeValueRef.current;
      tiempo?.pause();
      const b = barra.getBoundingClientRect();
      const cuadro = (x: number) => Math.round((x - regla.left - 16) * durationInFrames / Math.max(1, regla.width - 32));
      // La franja rayada posterior a cada escena mantiene sus filas montadas,
      // pero no pertenece a su duración. Termina donde comienza la escena siguiente.
      const siguiente = escena && barras.find((n) =>
        n.getAttribute('aria-label')?.startsWith((Number(nombre.split(' ')[0]) + 1) + ' · '));
      const fin = siguiente ? siguiente.getBoundingClientRect().left : b.right;
      const enBarra = e.clientX >= b.left && e.clientX < fin;
      const oculta = capa && !capa.checkVisibility({checkOpacity: true, checkVisibilityCSS: true});
      if (enBarra || oculta || escena) {
        const x = enBarra ? e.clientX : (b.left + fin) / 2;
        const ultimo = Math.min(durationInFrames, cuadro(fin)) - 1;
        tiempo?.seek(Math.max(0, Math.min(ultimo, cuadro(x))));
      }
      accion.current(nombre, e.ctrlKey || e.metaKey || e.shiftKey, escena ? grupo : undefined);
    };
    const eventos = ['pointerdown', 'click', 'dblclick'] as const;
    for (const tipo of eventos) document.addEventListener(tipo, pulsar, true);
    return () => {
      for (const tipo of eventos) document.removeEventListener(tipo, pulsar, true);
    };
  }, [durationInFrames]);
}
