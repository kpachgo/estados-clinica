import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Estilo, tamTexto, usePieza} from './estilo';
import {letras3d} from '../plantillas/PromosImpacto';
import {cajaFoto} from '../plantillas/disenos';
import {Tema} from '../marca/temas';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';
import {Decoraciones, FotoEncuadrada, circulo} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Icono} from '../componentes/Iconos';

const claro = (t: Tema, p: number) => `color-mix(in srgb, ${t.intenso} ${p}%, #fff)`;
const hondo = (t: Tema) => `color-mix(in srgb, ${t.intenso} 65%, #000)`;
const gruesa = (peso: number, tam: number, cursiva = false): React.CSSProperties => ({
  fontFamily: FUENTE_GRUESA,
  fontWeight: peso,
  fontSize: tam,
  fontStyle: cursiva ? 'italic' : 'normal',
});

// Estilo de PromosImpacto: fondo claro con burbujas del color del tema, títulos 3D, etiquetas inclinadas y,
// abajo, la tarjeta blanca con el botón inclinado del WhatsApp y el logo a color. Con foto, va arriba y se funde.
export const impacto: Estilo = {
  detalle: (t) => t.intenso,
  fondo: (t, c) => ({
    background: `linear-gradient(165deg, #ffffff 0%, ${claro(t, 10)} 45%, ${claro(t, 30)} 100%)`,
    color: c.colores.oscuro,
    claro: true,
  }),

  Whatsapp: ({cta}) => {
    const {tema, compacto} = usePieza();
    const c = useClinica();
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 16,
          background: tema.intenso,
          color: '#ffffff',
          padding: '12px 30px 12px 22px',
          borderRadius: 16,
          transform: 'skewX(-10deg)',
          boxShadow: '0 12px 30px rgba(0,0,0,0.2)',
        }}
      >
        <Icono nombre="whatsapp" tam={compacto ? 50 : 58} color="#ffffff" />
        <div style={{width: 2, alignSelf: 'stretch', background: 'rgba(255,255,255,0.6)'}} />
        <div>
          <div style={gruesa(700, compacto ? 26 : 30, true)}>{cta || c.cta}</div>
          <div style={gruesa(900, compacto ? 38 : 44, true)}>{c.whatsapp}</div>
        </div>
      </div>
    );
  },

  Marco: ({datos, cta, centrado, children}) => {
    const {tema, compacto, formato} = usePieza();
    const c = useClinica();
    const burbuja = (tam: number, p: number, desenfoque: number, pos: React.CSSProperties) => (
      <div style={{...circulo(tam, claro(tema, p)), filter: `blur(${desenfoque}px)`, ...pos}} />
    );
    return (
      <AbsoluteFill
        style={{background: impacto.fondo(tema, c).background, color: impacto.fondo(tema, c).color}}
      >
        {burbuja(260, 40, 10, {top: compacto ? 120 : 330, right: -70})}
        {burbuja(150, 55, 2, {top: compacto ? 560 : 900, left: -50})}
        {burbuja(300, 35, 16, {top: compacto ? 820 : 1180, right: -110})}
        {/* La foto, arriba y fundida con el fondo, como en el Clásico */}
        <FotoEncuadrada caja={cajaFoto('Promos', formato)} {...datos} />
        <Decoraciones lista={datos.decoraciones} />

        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', padding: compacto ? '56px 0 36px' : '250px 0 0'}}>
          <Encajar
            style={{flex: 1, padding: compacto ? '0 64px 30px' : '0 64px 40px'}}
            interior={{
              justifyContent: datos.foto ? 'flex-end' : 'center',
              alignItems: centrado ? 'center' : 'flex-start',
              textAlign: centrado ? 'center' : 'left',
              gap: compacto ? 24 : 32,
            }}
          >
            {children}
          </Encajar>

          {/* La tarjeta blanca: en el estado baja hasta el borde y su texto termina antes de lo que tapa Instagram */}
          <div
            style={{
              margin: compacto ? '0 36px' : 0,
              background: '#ffffff',
              borderRadius: compacto ? 40 : '48px 48px 0 0',
              padding: compacto ? '24px 36px' : '36px 64px 270px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.12)',
              display: 'flex',
              gap: 30,
              alignItems: 'center',
            }}
          >
            <div style={{flex: 1, minWidth: 0}}>
              <impacto.Whatsapp cta={cta} />
              <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, fontSize: compacto ? 20 : 24, fontWeight: 600}}>
                <Icono nombre="pin" tam={compacto ? 30 : 34} color={tema.intenso} />
                {c.direccion}
              </div>
            </div>
            <Img src={staticFile('clinica/logo-color.png')} style={{...(configurarRubro(c).logosAnchos ? {width: compacto ? 230 : 260} : {height: compacto ? 110 : 130}), flexShrink: 0}} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  },

  // Inclinada y del color del tema, como el botón del WhatsApp
  Etiqueta: ({children}) => {
    const {tema, compacto} = usePieza();
    return (
      <span
        style={{
          ...gruesa(800, compacto ? 28 : 34, true),
          display: 'inline-block',
          background: tema.intenso,
          color: '#ffffff',
          textTransform: 'uppercase',
          letterSpacing: 1,
          padding: '8px 24px',
          borderRadius: 12,
          transform: 'skewX(-10deg)',
          boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
        }}
      >
        {children}
      </span>
    );
  },

  // Letras 3D: blancas, con contorno y relieve del color del tema
  Titulo: ({children, tam}) => {
    const {tema, compacto} = usePieza();
    const texto = children.toUpperCase();
    // ~0.78 em por letra en Montserrat Black, con el contorno; no baja de ~56 px para que el 3D se lea
    const tamano = Math.max(56, tamTexto(texto, tam * (compacto ? 0.85 : 1), 920, 0.78, 4));
    const grande = tamano > 90;
    return (
      <div
        style={{
          ...gruesa(900, tamano),
          lineHeight: 1.08,
          color: '#ffffff',
          textShadow: letras3d(tema.intenso, grande ? 3 : 2, hondo(tema), grande ? 9 : 6),
          paddingBottom: grande ? 12 : 8,
        }}
      >
        {texto}
      </div>
    );
  },

  Texto: ({children, tam}) => {
    const {compacto} = usePieza();
    return <div style={{fontSize: tam ?? (compacto ? 38 : 46), fontWeight: 600, lineHeight: 1.35, maxWidth: 920}}>{children}</div>;
  },

  // Como el mes en la promo: Montserrat Black cursiva, del color del tema, con un relieve suave
  Resalte: ({children}) => {
    const {tema, compacto} = usePieza();
    return (
      <div
        style={{
          ...gruesa(900, compacto ? 44 : 52, true),
          color: tema.intenso,
          textTransform: 'uppercase',
          letterSpacing: 2,
          lineHeight: 1.1,
          textShadow: `0 4px 0 ${claro(tema, 35)}, 0 10px 20px rgba(0,0,0,0.12)`,
        }}
      >
        {children}
      </div>
    );
  },
};
