import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Estilo, tamTexto, usePieza} from './estilo';
import {PINCELADA, SOMBRA} from '../plantillas/PromosMinimal';
import {cajaFoto} from '../plantillas/disenos';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';
import {Decoraciones, FotoEncuadrada, circulo} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Icono} from '../componentes/Iconos';

// Estilo de PromosMinimal: fondo del color intenso del tema (con foto, la foto llena la pieza y se funde abajo),
// logo pequeño arriba, etiqueta amarilla, títulos en Montserrat ExtraBold y el botón blanco del WhatsApp abajo.
export const minimal: Estilo = {
  detalle: (t) => t.acento,
  fondo: (t) => ({background: `linear-gradient(to bottom, ${t.intenso}, color-mix(in srgb, ${t.intenso} 55%, #000))`, color: '#ffffff'}),

  Whatsapp: ({cta}) => {
    const {tema, compacto} = usePieza();
    const c = useClinica();
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          flexShrink: 0,
          background: '#ffffff',
          color: tema.intenso,
          borderRadius: 999,
          padding: compacto ? '12px 34px 12px 22px' : '14px 40px 14px 26px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
        }}
      >
        <Icono nombre="whatsapp" tam={compacto ? 46 : 54} color={tema.intenso} />
        <div style={{fontFamily: FUENTE_GRUESA, lineHeight: 1.1}}>
          <div style={{fontWeight: 700, fontSize: compacto ? 22 : 26}}>{cta || c.cta}</div>
          <div style={{fontWeight: 800, fontSize: compacto ? 34 : 40}}>{c.whatsapp}</div>
        </div>
      </div>
    );
  },

  Marco: ({datos, cta, centrado, children}) => {
    const {tema, compacto, formato} = usePieza();
    const c = useClinica();
    const letra = compacto ? 21 : 25;
    return (
      <AbsoluteFill
        style={minimal.fondo(tema, c)}
      >
        {datos.foto ? null : (
          <>
            <div style={{...circulo(900, 'rgba(255,255,255,0.06)'), top: -380, right: -380}} />
            <div style={{...circulo(560, 'rgba(255,255,255,0.05)'), bottom: compacto ? 120 : 380, left: -300}} />
          </>
        )}
        <FotoEncuadrada caja={cajaFoto('PromosMinimal', formato)} {...datos} />
        <Decoraciones lista={datos.decoraciones} />
        <AbsoluteFill
          style={{display: 'flex', flexDirection: 'column', padding: compacto ? '56px 64px 52px' : '250px 64px 250px'}}
        >
          <Img
            src={staticFile('clinica/logo-blanco.png')}
            style={{
              ...(configurarRubro(c).logosAnchos ? {width: compacto ? 300 : 360} : {height: compacto ? 96 : 120}),
              alignSelf: centrado ? 'center' : 'flex-start',
              filter: 'drop-shadow(0 4px 14px rgba(0,0,0,0.4))',
            }}
          />
          {/* Con foto, el texto va abajo, donde la foto ya se fundió; sin foto, al centro */}
          <Encajar
            style={{flex: 1, paddingTop: 30}}
            interior={{
              justifyContent: datos.foto ? 'flex-end' : 'center',
              alignItems: centrado ? 'center' : 'flex-start',
              textAlign: centrado ? 'center' : 'left',
              gap: compacto ? 22 : 30,
            }}
          >
            {children}
          </Encajar>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 30, marginTop: compacto ? 22 : 36}}>
            <div style={{flex: 1, fontSize: letra, lineHeight: 1.4, textShadow: SOMBRA}}>
              <div style={{fontWeight: 700}}>{c.direccion}</div>
              {c.redes.instagram ? <div style={{opacity: 0.85}}>{c.redes.instagram}</div> : null}
            </div>
            <minimal.Whatsapp cta={cta} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  },

  Etiqueta: ({children}) => {
    const {tema, compacto} = usePieza();
    return (
      <span
        style={{
          background: tema.acento,
          color: '#1a1a1a',
          fontFamily: FUENTE_GRUESA,
          fontWeight: 800,
          fontSize: compacto ? 30 : 36,
          textTransform: 'uppercase',
          letterSpacing: 1,
          padding: '6px 20px',
          borderRadius: 10,
          boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
        }}
      >
        {children}
      </span>
    );
  },

  Titulo: ({children, tam}) => {
    const {compacto} = usePieza();
    const texto = children.toUpperCase();
    return (
      <div
        style={{
          fontFamily: FUENTE_GRUESA,
          fontWeight: 800,
          // ~0.72 em por letra en Montserrat ExtraBold, en el ancho de la pieza menos sus márgenes
          fontSize: tamTexto(texto, tam * (compacto ? 0.85 : 1), 940, 0.72, 4),
          lineHeight: 1.04,
          letterSpacing: 1,
          textShadow: SOMBRA,
        }}
      >
        {texto}
      </div>
    );
  },

  Texto: ({children, tam}) => {
    const {compacto} = usePieza();
    return (
      <div
        style={{fontSize: tam ?? (compacto ? 40 : 50), fontWeight: 600, lineHeight: 1.35, maxWidth: 900, textShadow: SOMBRA}}
      >
        {children}
      </div>
    );
  },

  // El texto sobre la pincelada amarilla, que se estira a su largo
  Resalte: ({children}) => {
    const {tema, compacto} = usePieza();
    return (
      <div style={{position: 'relative', padding: compacto ? '18px 48px' : '22px 56px', maxWidth: 950}}>
        <svg
          viewBox="0 0 460 130"
          preserveAspectRatio="none"
          style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
        >
          <path d={PINCELADA} fill={tema.acento} />
        </svg>
        <div
          style={{
            position: 'relative',
            fontFamily: FUENTE_GRUESA,
            fontWeight: 800,
            fontSize: compacto ? 34 : 40,
            lineHeight: 1.15,
            color: '#1a1a1a',
          }}
        >
          {children}
        </div>
      </div>
    );
  },
};
