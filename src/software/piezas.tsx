import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {useClinica} from '../lib/clinica';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {Icono} from '../componentes/Iconos';
import {Como, Parte, useFotoVideo} from '../video/animacion';
import {tamTexto} from '../estilos/estilo';
import {FotoProps} from '../componentes/Lienzo';

// Piezas del sistema visual de InciSoft para las plantillas de software (Beneficio, Comparativo, Función…).
// No siguen el estilo de las promos: usan los colores de la marca (clinica.json) en dos fondos.
// claro: blanco a celeste, logo a color. noche: el azul oscuro de la marca, logo blanco (sobre azul medio la parte
// "Soft" del logo, que también es azul, no se ve: por eso no hay fondo azul).
export type Modo = 'claro' | 'noche';

// El guion de software (src/video/GuionSoftware.tsx) da a cada pieza su segundo de entrada en la escena
type Animado = {en?: number; como?: Como};

export const useColores = (modo: Modo) => {
  const {colores: c} = useClinica();
  const noche = modo === 'noche';
  return {
    principal: c.principal,
    oscuro: c.oscuro,
    acento: c.acento,
    titulo: noche ? '#ffffff' : c.oscuro,
    resalte: noche ? c.acento : c.principal,
    texto: noche ? 'rgba(255,255,255,0.78)' : '#4b5b74',
    tarjeta: '#ffffff',
    sombra: noche ? '0 24px 60px rgba(0,0,0,0.45)' : '0 24px 60px rgba(11,30,64,0.16)',
  };
};

export const Fondo: React.FC<{modo: Modo}> = ({modo}) => {
  const {colores: c} = useClinica();
  const noche = modo === 'noche';
  return (
    <AbsoluteFill
      style={{
        background: noche
          ? `radial-gradient(circle at 85% 12%, ${c.principal}55 0%, transparent 45%), radial-gradient(circle at 10% 90%, ${c.acento}33 0%, transparent 40%), ${c.oscuro}`
          : `radial-gradient(circle at 90% 8%, ${c.acento}26 0%, transparent 42%), radial-gradient(circle at 0% 100%, ${c.principal}1f 0%, transparent 45%), linear-gradient(180deg, #ffffff 0%, #eaf4fc 100%)`,
      }}
    >
      {/* Puntitos de fondo, muy suaves */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${noche ? 'rgba(255,255,255,0.09)' : `${c.principal}1c`} 2px, transparent 2px)`,
          backgroundSize: '36px 36px',
          maskImage: 'linear-gradient(180deg, black 0%, transparent 55%)',
          WebkitMaskImage: 'linear-gradient(180deg, black 0%, transparent 55%)',
        }}
      />
    </AbsoluteFill>
  );
};

// El logo va por ancho: es 3.5 : 1
export const Logo: React.FC<{modo: Modo; ancho: number}> = ({modo, ancho}) => (
  <Parte papel="logo">
    <Img src={staticFile(`clinica/logo-${modo === 'noche' ? 'blanco' : 'color'}.png`)} style={{width: ancho, display: 'block'}} />
  </Parte>
);

// "Aumenta la *rentabilidad* de tu [clínica]": *x* va en el color de la marca; [x], en una píldora
export const partesResaltadas = (texto: string) =>
  texto
    .split(/(\*[^*]+\*|\[[^\]]+\])/)
    .filter(Boolean)
    .map((p) => ({
      texto: /^[*[]/.test(p) ? p.slice(1, -1) : p,
      tipo: p.startsWith('*') ? 'color' : p.startsWith('[') ? 'pildora' : 'normal',
    }));
export const sinMarcas = (texto: string) => partesResaltadas(texto).map((p) => p.texto).join('');

export const Titulo: React.FC<{texto: string; modo: Modo; max: number; ancho: number; lineas?: number; centrado?: boolean; min?: number} & Animado> = ({
  texto,
  modo,
  max,
  ancho,
  lineas = 3,
  centrado,
  min,
  en,
  como,
}) => {
  const k = useColores(modo);
  const tam = Math.max(min ?? 0, tamTexto(sinMarcas(texto), max, ancho, 0.64, lineas));
  return (
    <Parte papel="promo" en={en} como={como}>
      <div
        style={{
          fontFamily: FUENTE_GRUESA,
          fontWeight: 800,
          fontSize: tam,
          lineHeight: 1.08,
          letterSpacing: '-0.02em',
          color: k.titulo,
          textAlign: centrado ? 'center' : 'left',
        }}
      >
        {partesResaltadas(texto).map((p, i) =>
          p.tipo === 'normal' ? (
            <span key={i}>{p.texto}</span>
          ) : p.tipo === 'color' ? (
            <span key={i} style={{color: k.resalte}}>
              {p.texto}
            </span>
          ) : (
            <span
              key={i}
              style={{
                background: k.principal,
                color: '#ffffff',
                padding: '0 0.22em',
                borderRadius: '0.22em',
                boxDecorationBreak: 'clone',
                WebkitBoxDecorationBreak: 'clone',
              }}
            >
              {p.texto}
            </span>
          ),
        )}
      </div>
    </Parte>
  );
};

export const Etiqueta: React.FC<{texto: string; modo: Modo; tam?: number} & Animado> = ({texto, modo, tam = 26, en, como}) => {
  const k = useColores(modo);
  return (
    <Parte papel="encabezado" en={en} como={como}>
      <div
        style={{
          alignSelf: 'flex-start',
          fontFamily: FUENTE_GRUESA,
          fontWeight: 800,
          fontSize: tam,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#ffffff',
          background: `linear-gradient(90deg, ${k.oscuro}, ${k.principal})`,
          border: modo === 'noche' ? '2px solid rgba(255,255,255,0.25)' : 'none',
          padding: '0.45em 1.1em',
          borderRadius: 999,
          whiteSpace: 'nowrap',
        }}
      >
        {texto}
      </div>
    </Parte>
  );
};

export const Texto: React.FC<{texto: string; modo: Modo; tam: number; centrado?: boolean} & Animado> = ({texto, modo, tam, centrado, en, como}) => (
  <Parte papel="detalle" en={en} como={como}>
    <div style={{fontSize: tam, lineHeight: 1.35, fontWeight: 500, color: useColores(modo).texto, textAlign: centrado ? 'center' : 'left'}}>
      {texto}
    </div>
  </Parte>
);

// El botón grande de la llamada a la acción. El ancho lo pone quien lo usa.
export const Boton: React.FC<{texto: string; modo: Modo; tam: number; style?: React.CSSProperties} & Animado> = ({texto, modo, tam, style, en, como}) => {
  const k = useColores(modo);
  return (
    <Parte papel="boton" en={en} como={como}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: tam * 0.5,
          fontFamily: FUENTE_GRUESA,
          fontWeight: 800,
          fontSize: tam,
          color: '#ffffff',
          background: `linear-gradient(90deg, ${k.principal} 0%, ${k.acento} 100%)`,
          padding: `${tam * 0.62}px ${tam * 1.1}px`,
          borderRadius: 999,
          boxShadow: `0 18px 40px ${k.principal}66`,
          whiteSpace: 'nowrap',
          ...style,
        }}
      >
        {texto}
        <Icono nombre="flecha" tam={tam * 1.05} color="#ffffff" grosor={2.6} />
      </div>
    </Parte>
  );
};

// La oferta de la campaña: "Capacitación y asesoría sin costo extra · Hasta el 31 de octubre". Es lo que se destaca.
export const Oferta: React.FC<{texto: string; hasta?: string; modo: Modo; tam: number} & Animado> = ({texto, hasta, modo, tam, en, como}) => {
  const k = useColores(modo);
  const noche = modo === 'noche';
  return (
    <Parte papel="fondoPrecio" en={en} como={como}>
      <div
        style={{
          alignSelf: 'flex-start',
          display: 'flex',
          alignItems: 'center',
          gap: tam * 0.7,
          padding: `${tam * 0.55}px ${tam * 1.1}px ${tam * 0.55}px ${tam * 0.6}px`,
          borderRadius: tam * 0.7,
          background: noche ? 'rgba(255,255,255,0.08)' : '#ffffff',
          border: `3px dashed ${k.resalte}`,
          maxWidth: '100%',
        }}
      >
        <div
          style={{
            width: tam * 2.1,
            height: tam * 2.1,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${k.principal}, ${k.acento})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icono nombre="brillo" tam={tam * 1.15} color="#ffffff" grosor={2.4} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: tam * 0.12, minWidth: 0}}>
          <div style={{fontFamily: FUENTE_GRUESA, fontWeight: 800, fontSize: tam, lineHeight: 1.15, color: k.titulo}}>{texto}</div>
          {hasta ? <div style={{fontSize: tam * 0.75, fontWeight: 700, color: k.resalte}}>{hasta}</div> : null}
        </div>
      </div>
    </Parte>
  );
};

// El contacto de Marca: WhatsApp y correo (el correo solo si hay)
export const Contacto: React.FC<{modo: Modo; tam: number; centrado?: boolean} & Animado> = ({modo, tam, centrado, en, como}) => {
  const k = useColores(modo);
  const {whatsapp, correo} = useClinica();
  const dato = (icono: string, texto: string) => (
    <span style={{display: 'flex', alignItems: 'center', gap: tam * 0.35}}>
      <Icono nombre={icono} tam={tam * 1.2} color={k.resalte} />
      <b style={{color: k.titulo, fontWeight: 700}}>{texto}</b>
    </span>
  );
  return (
    <Parte papel="pie" en={en} como={como}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: centrado ? 'center' : 'flex-start',
          flexWrap: 'wrap',
          columnGap: tam * 1.1,
          rowGap: tam * 0.3,
          fontSize: tam,
          whiteSpace: 'nowrap',
        }}
      >
        {dato('whatsapp', whatsapp)}
        {correo ? dato('correo', correo) : null}
      </div>
    </Parte>
  );
};

// La línea punteada que une las partes (como en las piezas de referencia)
export const Punteada: React.FC<{modo: Modo; vertical?: boolean; largo: number | string; style?: React.CSSProperties}> = ({
  modo,
  vertical,
  largo,
  style,
}) => (
  <div
    style={{
      [vertical ? 'height' : 'width']: largo,
      [vertical ? 'borderLeft' : 'borderTop']: `4px dashed ${modo === 'noche' ? 'rgba(255,255,255,0.4)' : useColores(modo).principal + '88'}`,
      flexShrink: 0,
      ...style,
    }}
  />
);

// La foto con el encuadre del panel, en una caja redonda. En un video aparece y se aleja.
export const Foto: React.FC<FotoProps & {style: React.CSSProperties}> = ({
  foto,
  fotoPosicion: y = 30,
  fotoPosicionX: x = 50,
  fotoZoom = 100,
  style,
}) => {
  const video = useFotoVideo();
  if (!foto) return null;
  return (
    <div style={{overflow: 'hidden', opacity: video.opacity, ...style}}>
      <Img
        src={staticFile(foto)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: `${x}% ${y}%`,
          transform: `scale(${(fotoZoom / 100) * video.zoom})`,
          transformOrigin: `${x}% ${y}%`,
          display: 'block',
        }}
      />
    </div>
  );
};

// Tarjeta flotante: "Cita confirmada ✓ · por WhatsApp". fila: el orden en que entra en el video.
export type DatosTarjeta = {icono?: string; titulo: string; texto?: string};
export const Tarjeta: React.FC<DatosTarjeta & {modo: Modo; tam: number; fila: number; style?: React.CSSProperties} & Animado> = ({
  icono = 'check',
  titulo,
  texto,
  modo,
  tam,
  fila,
  style,
  en,
  como,
}) => {
  const k = useColores(modo);
  return (
    <Parte papel="lista" fila={fila} en={en} como={como}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: tam * 0.6,
          background: k.tarjeta,
          borderRadius: tam * 0.8,
          padding: `${tam * 0.6}px ${tam * 0.9}px ${tam * 0.6}px ${tam * 0.6}px`,
          boxShadow: k.sombra,
          whiteSpace: 'nowrap',
          ...style,
        }}
      >
        <div
          style={{
            width: tam * 2,
            height: tam * 2,
            borderRadius: '50%',
            background: `${k.principal}1f`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icono nombre={icono} tam={tam * 1.1} color={k.principal} grosor={2.4} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: tam * 0.1}}>
          <div style={{fontFamily: FUENTE_GRUESA, fontWeight: 800, fontSize: tam, color: k.oscuro}}>{titulo}</div>
          {texto ? <div style={{fontSize: tam * 0.78, fontWeight: 600, color: '#6a7a92'}}>{texto}</div> : null}
        </div>
      </div>
    </Parte>
  );
};

// InciSoft dibujada simplificada (barritas en vez de texto) dentro de una laptop o una tablet. No depende de capturas.
export type Vista = 'agenda' | 'odontograma' | 'cuentas' | 'pacientes' | 'expediente';
export const VISTAS: Vista[] = ['agenda', 'odontograma', 'cuentas', 'pacientes', 'expediente'];

// El dispositivo en que sale InciSoft: la laptop de siempre o una tablet horizontal (sin teclado ni base)
export type Dispositivo = 'laptop' | 'tablet';
export const DISPOSITIVOS: Dispositivo[] = ['laptop', 'tablet'];

export const Laptop: React.FC<{vista?: Vista; ancho: number; modo?: Modo; dispositivo?: Dispositivo}> = ({
  vista = 'agenda',
  ancho,
  modo = 'claro',
  dispositivo,
}) => {
  const {colores: c} = useClinica();
  const u = ancho / 100; // todo en proporción al ancho
  const barra = (w: number, color = '#dfe6ef', h = 1.4): React.CSSProperties => ({
    width: `${w}%`,
    height: h * u,
    borderRadius: h * u,
    background: color,
    flexShrink: 0,
  });
  const estados = ['#2ecc71', '#f5b041', c.principal, '#2ecc71', '#e74c3c'];
  const contenido = {
    agenda: (
      <div style={{display: 'flex', flexDirection: 'column', gap: 1.6 * u}}>
        {estados.map((color, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 2 * u, padding: `${1.1 * u}px ${1.6 * u}px`, background: '#f6f9fc', borderRadius: u, borderLeft: `${0.6 * u}px solid ${color}`}}>
            <div style={barra(9, '#c9d4e2')} />
            <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 0.7 * u}}>
              <div style={barra(45 + ((i * 17) % 30), '#9fb0c6')} />
              <div style={barra(25 + ((i * 11) % 20))} />
            </div>
            <div style={{width: 12 * u, height: 2.6 * u, borderRadius: 2 * u, background: color + '33'}} />
          </div>
        ))}
      </div>
    ),
    odontograma: (
      <div style={{display: 'flex', flexDirection: 'column', gap: 2.4 * u}}>
        {[0, 1].map((f) => (
          <div key={f} style={{display: 'flex', gap: 0.8 * u, justifyContent: 'center'}}>
            {Array.from({length: 16}, (_, i) => {
              const marca = (f === 0 && (i === 3 || i === 11)) || (f === 1 && i === 6);
              return (
                <div
                  key={i}
                  style={{
                    width: 3.3 * u,
                    height: 4.6 * u,
                    borderRadius: `${1.4 * u}px ${1.4 * u}px ${f ? 1.4 * u : 0.6 * u}px ${f ? 1.4 * u : 0.6 * u}px`,
                    border: `${0.3 * u}px solid ${marca ? (i === 11 ? '#e74c3c' : c.principal) : '#c9d4e2'}`,
                    background: marca ? (i === 11 ? '#e74c3c33' : c.principal + '33') : '#ffffff',
                  }}
                />
              );
            })}
          </div>
        ))}
        <div style={{display: 'flex', flexDirection: 'column', gap: 1.2 * u, marginTop: u}}>
          {[70, 55, 62, 48, 66].map((w, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 1.5 * u}}>
              <div style={{width: 2.2 * u, height: 2.2 * u, borderRadius: '50%', background: i === 0 ? '#2ecc71' : '#dfe6ef'}} />
              <div style={barra(w, '#c9d4e2')} />
              <div style={{...barra(10), marginLeft: 'auto'}} />
            </div>
          ))}
        </div>
      </div>
    ),
    cuentas: (
      <div style={{display: 'flex', flexDirection: 'column', gap: 2 * u}}>
        <div style={{display: 'flex', gap: 2 * u}}>
          {[c.principal, '#2ecc71'].map((color, i) => (
            <div key={i} style={{flex: 1, padding: 1.6 * u, background: '#f6f9fc', borderRadius: u, display: 'flex', flexDirection: 'column', gap: u}}>
              <div style={barra(40)} />
              <div style={barra(65, color, 2.6)} />
            </div>
          ))}
        </div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 1.4 * u, height: 17 * u, padding: `0 ${u}px`, borderBottom: `${0.3 * u}px solid #dfe6ef`}}>
          {[45, 62, 38, 80, 58, 92, 70, 85].map((h, i) => (
            <div key={i} style={{flex: 1, height: `${h}%`, borderRadius: `${0.6 * u}px ${0.6 * u}px 0 0`, background: i === 5 ? c.principal : c.principal + '55'}} />
          ))}
        </div>
      </div>
    ),
    pacientes: (
      <div style={{display: 'flex', flexDirection: 'column', gap: 1.4 * u}}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 1.8 * u, padding: `${0.9 * u}px ${1.4 * u}px`, background: i === 1 ? c.principal + '14' : '#f6f9fc', borderRadius: u}}>
            <div style={{width: 4 * u, height: 4 * u, borderRadius: '50%', background: [c.principal, c.acento, '#f5b041', '#9fb0c6', '#2ecc71'][i] + '88'}} />
            <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 0.6 * u}}>
              <div style={barra(40 + ((i * 13) % 25), '#9fb0c6')} />
              <div style={barra(28)} />
            </div>
            <div style={barra(12, '#c9d4e2')} />
          </div>
        ))}
      </div>
    ),
    expediente: (
      <div style={{display: 'flex', flexDirection: 'column', gap: 1.6 * u}}>
        {/* El formulario: etiqueta (barrita) + campo, en dos columnas */}
        <div style={{display: 'flex', gap: 1.6 * u}}>
          {[0, 1].map((col) => (
            <div key={col} style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 1.1 * u}}>
              {[0, 1].map((i) => (
                <div key={i} style={{display: 'flex', flexDirection: 'column', gap: 0.5 * u}}>
                  <div style={barra(18, '#9fb0c6')} />
                  <div style={{width: '100%', height: 2.4 * u, borderRadius: 0.6 * u, background: '#f6f9fc', border: `${0.25 * u}px solid #dfe6ef`}} />
                </div>
              ))}
            </div>
          ))}
        </div>
        {/* Casillas marcadas con el color principal (las dos primeras, revisadas; la tercera, por marcar) */}
        <div style={{display: 'flex', gap: u, flexWrap: 'wrap'}}>
          {['Alergias', 'Limpieza', 'Resina'].map((t, i) => (
            <div
              key={t}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.7 * u,
                padding: `${0.7 * u}px ${1.1 * u}px`,
                background: i === 2 ? '#f6f9fc' : c.principal + '14',
                borderRadius: u,
              }}
            >
              <div
                style={{
                  width: 1.8 * u,
                  height: 1.8 * u,
                  borderRadius: 0.5 * u,
                  background: i === 2 ? '#ffffff' : c.principal,
                  border: `${0.25 * u}px solid ${i === 2 ? '#c9d4e2' : c.principal}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {i !== 2 ? (
                  <svg width={1.2 * u} height={1.2 * u} viewBox="0 0 12 12">
                    <path d="M2 6.5 L4.5 9 L10 3" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : null}
              </div>
              <div style={{width: 8 * u}}>
                <div style={barra(100, i === 2 ? '#c9d4e2' : '#9fb0c6')} />
              </div>
            </div>
          ))}
        </div>
        {/* La firma del paciente, con un garabato SVG sencillo sobre la línea */}
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 1.2 * u, paddingTop: 0.4 * u}}>
          <div style={{width: 22 * u, display: 'flex', flexDirection: 'column', gap: 0.4 * u}}>
            <div style={barra(12, '#9fb0c6')} />
            <div style={{position: 'relative', height: 3.4 * u, borderBottom: `${0.3 * u}px solid #c9d4e2`}}>
              <svg width="100%" height="100%" viewBox="0 0 100 24" preserveAspectRatio="none" style={{position: 'absolute', inset: 0}}>
                <path d="M4 14 C 14 4, 22 20, 32 12 S 52 4, 62 13 S 82 8, 94 14" stroke={c.principal} strokeWidth="1.6" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 0.5 * u}}>
            <div style={barra(16, '#9fb0c6')} />
            <div style={{height: 2.4 * u, borderRadius: 0.6 * u, background: '#f6f9fc', border: `${0.25 * u}px solid #dfe6ef`}} />
          </div>
        </div>
      </div>
    ),
  }[vista];

  // La barra de arriba de la pantalla (el "InciSoft" con su puntito), igual en laptop y tablet
  const cabecera = (
    <div style={{height: 4.4 * u, background: c.oscuro, display: 'flex', alignItems: 'center', gap: u, padding: `0 ${2 * u}px`, flexShrink: 0}}>
      <div style={{width: 9 * u, height: 1.4 * u, borderRadius: u, background: c.acento}} />
      <div style={{...barra(26, 'rgba(255,255,255,0.18)', 1.8), marginLeft: 3 * u}} />
      <div style={{width: 2.4 * u, height: 2.4 * u, borderRadius: '50%', background: 'rgba(255,255,255,0.35)', marginLeft: 'auto'}} />
    </div>
  );

  if (dispositivo === 'tablet') {
    // Tablet horizontal: el mismo contenido simplificado, sin teclado ni base, con una cámara chiquita en el bisel.
    // Mismo ancho que la laptop, y su alto (bisel parejo + pantalla 16:9) no pasa el alto de la laptop.
    return (
      <div style={{width: ancho, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div
          style={{
            width: '100%',
            background: '#1b2433',
            borderRadius: 3 * u,
            padding: 2 * u,
            position: 'relative',
            // En el fondo noche la tablet oscura se perdería: lleva un borde y un brillo de la marca
            boxShadow: modo === 'noche' ? `0 0 0 ${0.3 * u}px rgba(255,255,255,0.18), 0 30px 90px ${c.principal}55` : '0 30px 70px rgba(11,30,64,0.28)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0.5 * u,
              left: '50%',
              transform: 'translateX(-50%)',
              width: u,
              height: u,
              borderRadius: '50%',
              background: '#0a1220',
            }}
          />
          <div style={{aspectRatio: '16 / 9', background: '#ffffff', borderRadius: u, overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
            {cabecera}
            <div style={{flex: 1, minHeight: 0, padding: 2 * u, display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden'}}>
              {contenido}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{width: ancho, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {/* La pantalla */}
      <div
        style={{
          width: '88%',
          background: '#1b2433',
          borderRadius: `${2.2 * u}px ${2.2 * u}px 0 0`,
          padding: 1.4 * u,
          // En el fondo noche la laptop oscura se perdería: lleva un borde y un brillo de la marca
          boxShadow: modo === 'noche' ? `0 0 0 ${0.3 * u}px rgba(255,255,255,0.18), 0 30px 90px ${c.principal}55` : '0 30px 70px rgba(11,30,64,0.28)',
        }}
      >
        <div style={{aspectRatio: '16 / 10', background: '#ffffff', borderRadius: 0.6 * u, overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
          {cabecera}
          <div style={{flex: 1, display: 'flex', minHeight: 0}}>
            <div style={{width: '17%', background: '#f1f5fa', padding: `${2 * u}px ${1.4 * u}px`, display: 'flex', flexDirection: 'column', gap: 1.6 * u}}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 0.8 * u}}>
                  <div style={{width: 1.8 * u, height: 1.8 * u, borderRadius: 0.5 * u, background: i === 1 ? c.principal : '#c9d4e2'}} />
                  <div style={barra(55, i === 1 ? c.principal + '88' : '#dfe6ef', 1)} />
                </div>
              ))}
            </div>
            <div style={{flex: 1, padding: 2.4 * u, display: 'flex', flexDirection: 'column', gap: 2 * u, overflow: 'hidden'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 1.5 * u}}>
                <div style={barra(28, c.oscuro + 'cc', 2)} />
                <div style={{marginLeft: 'auto', width: 13 * u, height: 3.4 * u, borderRadius: 2 * u, background: c.principal}} />
              </div>
              {contenido}
            </div>
          </div>
        </div>
      </div>
      {/* La base */}
      <div style={{width: '100%', height: 2.6 * u, background: 'linear-gradient(180deg, #d5dde8 0%, #aab6c6 100%)', borderRadius: `0 0 ${3 * u}px ${3 * u}px`, position: 'relative'}}>
        <div style={{position: 'absolute', left: '42%', width: '16%', top: 0, height: u, background: '#bcc6d4', borderRadius: `0 0 ${u}px ${u}px`}} />
      </div>
    </div>
  );
};
