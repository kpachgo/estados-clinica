import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {editar, transformar} from './edicion-capas';
import {usePanelStudio, useReglaStudio, useSeleccionStudio} from './controles-studio';
import {Internals, useCurrentFrame, useVideoConfig} from 'remotion';
import type {PiezaProps} from '../Pieza';
import {AjustesVideo, original, type Ajuste, type Capas} from './capas';

declare const __EMPRESA_ESTUDIO__: string;
declare const __PUERTO_PANEL__: string;
const portal: (nodo: React.ReactNode, destino: Element) => React.ReactPortal = require('react-dom').createPortal;
const limitar = (n: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, n)));
const boton: React.CSSProperties = {border: '1px solid #424959', background: '#252b36', color: 'white', borderRadius: 6, padding: '7px 10px', cursor: 'pointer', font: 'inherit'};
const principal = {...boton, background: '#0967c7', borderColor: '#2484ec', fontWeight: 600};
type Video = NonNullable<PiezaProps['edicion']>;
type Props = {video: Video; inicial: Capas; children: React.ReactNode};

// Solo se monta en Studio. El panel de controles vive fuera del lienzo y no aparece en los renders.
export function EditorCapas({video, inicial, children}: Props) {
  const panel = usePanelStudio();
  useReglaStudio();
  const [abierto, abrir] = useState(false);
  const [base, guardarBase] = useState(inicial);
  const [historial, enviar] = React.useReducer(editar, {antes: [], actual: inicial, despues: []});
  const capas = historial.actual;
  const [seleccion, elegir] = useState<string[]>([]);
  const [nombres, listar] = useState<string[]>([]);
  const [mensaje, avisar] = useState('');
  const [guardando, esperar] = useState(false);
  const lienzo = useRef<HTMLDivElement>(null);
  const marcos = useRef<HTMLDivElement>(null);
  const f = useCurrentFrame();
  const {width, fps, durationInFrames} = useVideoConfig();
  const pendiente = JSON.stringify(capas) !== JSON.stringify(base);
  const ids = seleccion.filter((id) => nombres.includes(id));
  const a = capas[ids[0]] || original;
  const grupo = ids.length > 1;
  const elementos = () => Array.from(lienzo.current?.querySelectorAll<HTMLElement>('[data-capa]') || [])
    .filter((el) => getComputedStyle(el).visibility !== 'hidden');
  const arrastre = useRef<{x: number; y: number; factor: number; ids: string[]; inicio: Capas; id: string; sumar: boolean; movido: boolean} | null>(null);
  const deslizador = useRef<{inicio: Capas; referencia: Ajuste} | null>(null);

  function aplicar(nuevas: Capas, gesto?: object) {
    avisar('');
    enviar({tipo: 'editar', capas: nuevas, gesto});
  }
  function volver(tipo: 'deshacer' | 'rehacer') {
    arrastre.current = null;
    deslizador.current = null;
    avisar('');
    enviar({tipo});
  }
  function seleccionar(id: string, sumar: boolean) {
    const nueva = !sumar ? [id] : ids.includes(id) ? ids.filter((n) => n !== id) : [...ids, id];
    elegir(nueva);
    return nueva;
  }

  useSeleccionStudio(lienzo, (clave, sumar, escena) => {
    if (guardando) return;
    abrir(true);
    if (escena) elegir(escena);
    else seleccionar(clave, sumar);
  });

  useEffect(() => {
    if (!abierto && !pendiente) return;
    const tecla = (e: KeyboardEvent) => {
      if (guardando || e.altKey || e.isComposing) return;
      const destino = e.target as HTMLElement;
      if (destino.isContentEditable || destino.closest('textarea,input:not([type=range]):not([type=checkbox])')) return;
      const k = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && (k === 'z' || k === 'y')) {
        volver(k === 'y' || e.shiftKey ? 'rehacer' : 'deshacer');
      } else if (abierto && k === 'escape' && ids.length) {
        elegir([]);
      } else if (abierto && ctrl && k === 'a') {
        elegir(nombres);
      } else if (abierto && k === ' ' && destino.closest('[data-editor-capas]')) {
        Internals.timeValueRef.current?.toggle();
      } else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  }, [abierto, pendiente, guardando, ids.length, nombres]);

  useEffect(() => {
    if (!pendiente) return;
    const salir = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = true; };
    window.addEventListener('beforeunload', salir);
    const cambiarVideo = (e: MouseEvent) => {
      const enlace = (e.target as Element)?.closest?.('a[href]');
      if (!enlace || enlace.getAttribute('target') === '_blank') return;
      if (!confirm('Hay cambios sin guardar. ¿Salir y descartar los cambios?')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.addEventListener('click', cambiarVideo, true);
    return () => {
      window.removeEventListener('beforeunload', salir);
      document.removeEventListener('click', cambiarVideo, true);
    };
  }, [pendiente]);

  useLayoutEffect(() => {
    const raiz = lienzo.current;
    const caja = marcos.current;
    if (!raiz || !caja) return;
    const el = elementos();
    const lista = [...new Set(el.map((n) => n.dataset.capa!))];
    if (nombres.join('|') !== lista.join('|')) listar(lista);
    const r = raiz.getBoundingClientRect();
    const s = width / r.width;
    const elegidos = el.filter((n) => seleccion.includes(n.dataset.capa!));
    const cajas = elegidos.map((n) => n.getBoundingClientRect());
    while (caja.children.length > cajas.length) caja.lastElementChild?.remove();
    cajas.forEach((b, i) => {
      const borde = caja.children[i] as HTMLElement || caja.appendChild(document.createElement('div'));
      Object.assign(borde.style, {position: 'absolute', left: (b.left - r.left) * s + 'px', top: (b.top - r.top) * s + 'px',
        width: b.width * s + 'px', height: b.height * s + 'px', outline: 2 * s + 'px solid #29bfff'});
    });
  }, [abierto, f, seleccion, capas, width, nombres]);

  function iniciar(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || guardando) return;
    const candidatos = elementos().reverse().filter((el) => {
      if (!el.checkVisibility({checkOpacity: true})) return false;
      const b = el.getBoundingClientRect();
      return b.left <= e.clientX && b.right >= e.clientX && b.top <= e.clientY && b.bottom >= e.clientY;
    });
    const id = candidatos[0]?.dataset.capa;
    const sumar = e.ctrlKey || e.metaKey || e.shiftKey;
    e.preventDefault();
    e.stopPropagation();
    Internals.timeValueRef.current?.pause();
    if (!id) { if (!sumar) elegir([]); return; }
    abrir(true);
    const seleccionadas = !sumar && ids.includes(id) ? ids : seleccionar(id, sumar);
    if (!seleccionadas.includes(id)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const factor = width / e.currentTarget.getBoundingClientRect().width;
    arrastre.current = {x: e.clientX, y: e.clientY, ids: seleccionadas, inicio: capas, factor, id, sumar, movido: false};
  }

  async function guardar() {
    esperar(true);
    const origen = new URLSearchParams(location.search).get('panel') || '';
    const puerto = /^30\d{2}$/.test(origen) ? origen : __PUERTO_PANEL__;
    try {
      const respuesta = await fetch('http://127.0.0.1:' + puerto + '/api/capas-video', {
        method: 'PUT', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...video, empresa: __EMPRESA_ESTUDIO__, base, capas}),
      });
      if (!respuesta.ok) throw new Error((await respuesta.json()).error);
      guardarBase(capas);
      avisar('Guardado. Genera de nuevo el MP4 en el panel.');
    } catch (e) {
      avisar(e instanceof TypeError ? 'Reinicia el panel y vuelve a abrir Studio desde el video.' : (e as Error).message);
    } finally { esperar(false); }
  }

  function ajustar(campo: keyof Ajuste, valor: number) {
    const gesto = deslizador.current;
    const referencia = gesto?.referencia || a;
    const delta = valor - referencia[campo];
    aplicar(transformar(gesto?.inicio || capas, ids, (v) => ({...v, [campo]: v[campo] + delta})), gesto || undefined);
  }
  const control = (campo: keyof Ajuste, titulo: string, min: number, max: number) => (
    <label style={{display: 'grid', gridTemplateColumns: '68px minmax(36px, 1fr) 62px', gap: 8, alignItems: 'center'}}>
      {titulo}
      <input style={{minWidth: 0, width: '100%', accentColor: '#51baff'}} type="range" min={min} max={max}
        value={a[campo]} onPointerDown={() => { deslizador.current = {inicio: capas, referencia: a}; }}
        onPointerUp={(e) => { deslizador.current = null; e.currentTarget.blur(); }}
        onLostPointerCapture={() => { deslizador.current = null; }}
        onChange={(e) => ajustar(campo, Number(e.target.value))} />
      <input aria-label={titulo} type="number" min={min} max={max} style={{...boton, width: 62, padding: 4}}
        key={ids.join('|') + campo + a[campo]} defaultValue={a[campo]} onBlur={(e) => {
          const valor = e.target.valueAsNumber;
          if (Number.isFinite(valor) && valor !== a[campo]) ajustar(campo, limitar(valor, min, max));
          else e.target.value = String(a[campo]);
        }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
    </label>
  );
  const ir = (cuadro: number) => {
    Internals.timeValueRef.current?.pause();
    Internals.timeValueRef.current?.seek(limitar(cuadro, 0, durationInFrames - 1));
  };
  const fila: React.CSSProperties = {display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap'};

  return <AjustesVideo.Provider value={capas}>
    <div ref={lienzo} style={{position: 'absolute', inset: 0, userSelect: 'none', WebkitUserSelect: 'none'}}>
      {children}
      <div data-seleccion-capas="" style={{position: 'absolute', inset: 0, zIndex: 9999, cursor: 'default', touchAction: 'none', pointerEvents: 'auto'}}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
        onDoubleClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
        onPointerUp={() => {
          const d = arrastre.current;
          if (d && !d.movido && !d.sumar) elegir([d.id]);
          arrastre.current = null;
        }}
        onPointerDown={iniciar} onLostPointerCapture={() => { arrastre.current = null; }}
        onPointerMove={(e) => {
          const d = arrastre.current;
          if (!d || !e.buttons) return;
          if (!d.movido && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
          d.movido = true;
          aplicar(transformar(d.inicio, d.ids, (v) => ({
            ...v, x: v.x + (e.clientX - d.x) * d.factor, y: v.y + (e.clientY - d.y) * d.factor,
          })), d);
        }}>
        <div ref={marcos} style={{pointerEvents: 'none'}} />
      </div>
      {ids.length > 0 && <style>{ids.map((id) =>
        `.css-reset.__remotion-vertical-scrollbar [role="group"][aria-label="${CSS.escape(id)}"] {
          outline: 2px solid #51baff; outline-offset: -2px; background-color: #17446c !important;
        }`).join('\n')}</style>}
    </div>
    {panel && portal(<aside data-editor-capas="" style={{order: -1, flex: abierto ? '1 1 100%' : '0 0 auto',
      minHeight: 0, overflowY: 'auto', color: '#ecf2fa', font: '13px/1.4 system-ui', background: '#171b23', padding: 10}}>
      <style>{`
        .css-reset [data-editor-capas], .css-reset [data-editor-capas] * {
          font-family: system-ui, sans-serif !important; font-size: 13px !important; line-height: 1.35 !important;
          box-sizing: border-box;
        }
        [data-editor-capas] button:disabled {opacity:.48;cursor:default!important}
        [data-editor-capas] label {user-select:none}
        [data-editor-capas] input[type=checkbox] {accent-color:#51baff}
        .css-reset.__remotion-vertical-scrollbar [role="group"][aria-label*=" · "] {user-select:none; cursor:pointer}
        [data-timeline-scrubber]:empty {cursor:ew-resize;touch-action:none}
        ${abierto ? '.css-reset:has(> [data-editor-capas]) > :not([data-editor-capas]) {display:none!important}' : ''}
      `}</style>
      <div style={{...fila, justifyContent: 'space-between'}}>
        {abierto && <b>Capas · {video.formato === 'estado' ? 'Historia' : 'Publicación'}</b>}
        <button style={abierto ? boton : principal} onClick={() => { if (abierto) elegir([]); abrir(!abierto); }}>
          {abierto ? 'Volver al inspector' : 'Editar capas'}{pendiente ? ' •' : ''}
        </button>
      </div>
      {abierto && <fieldset disabled={guardando} style={{display: 'grid', gap: 9, border: 0, padding: 0, margin: '10px 0 0', minWidth: 0}}>
        <div style={fila}>
          <button title="Cuadro anterior" style={boton} onClick={() => ir(f - 1)}>◀</button>
          <button title="Cuadro siguiente" style={boton} onClick={() => ir(f + 1)}>▶</button>
          <span style={{fontVariantNumeric: 'tabular-nums'}}>{(f / fps).toFixed(2)} s · cuadro {f}</span>
        </div>
        <input aria-label="Tiempo del video" type="range" style={{width: '100%', margin: 0, accentColor: '#51baff'}}
          min={0} max={durationInFrames - 1} value={f} onChange={(e) => ir(e.target.valueAsNumber)} onPointerUp={(e) => e.currentTarget.blur()} />
        <div style={{...fila, position: 'sticky', top: -10, zIndex: 1, background: '#171b23', padding: '5px 0'}}>
          <button disabled={!historial.antes.length} style={boton} title="Ctrl+Z" onClick={() => volver('deshacer')}>↶ Deshacer</button>
          <button disabled={!historial.despues.length} style={boton} title="Ctrl+Y" onClick={() => volver('rehacer')}>↷ Rehacer</button>
          <button disabled={!pendiente} style={{...principal, marginLeft: 'auto'}} onClick={guardar}>Guardar</button>
        </div>
        {mensaje && <span role="status">{mensaje}</span>}
        <div style={{color: '#b4c2d6'}}>Selecciona en el video o en la línea de tiempo. Mayús + clic agrega otra capa.</div>
        <div style={{maxHeight: 180, overflowY: 'auto'}}>
          {nombres.map((id) => <label key={id} style={{...fila, background: ids.includes(id) ? '#17446c' : '#252b36',
            padding: '2px 8px', cursor: 'pointer', marginBottom: 2, borderRadius: 4}}>
            <input type="checkbox" checked={ids.includes(id)} onChange={() => seleccionar(id, true)} />{id}
          </label>)}
        </div>
        <div style={fila}>
          <b>{ids.length} {ids.length === 1 ? 'capa' : 'capas'}</b>
          {ids.length > 0 && <button style={boton} onClick={() => {
            panel.querySelector('[data-editor-capas] input[type=number]')?.scrollIntoView({block: 'center'});
          }}>Ajustar ↓</button>}
          <button style={boton} onClick={() => elegir(nombres)}>Todas</button>
          <button style={boton} onClick={() => elegir([])}>Ninguna</button>
        </div>
        {ids.length > 0 && <>
          {grupo && <small>Valores de la primera capa. El cambio se aplica a todas las seleccionadas.</small>}
          {control('x', 'X', -1080, 1080)}
          {control('y', 'Y', -1920, 1920)}
          {control('escala', 'Tamaño %', 5, 500)}
          {control('giro', 'Giro °', -180, 180)}
          <button style={boton} onClick={() => aplicar(transformar(capas, ids, () => original))}>Restablecer selección</button>
        </>}
        <button disabled={!pendiente} style={boton} onClick={() => aplicar(base)}>Descartar cambios</button>
      </fieldset>}
    </aside>, panel)}
  </AjustesVideo.Provider>;
}
