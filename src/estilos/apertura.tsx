import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Estilo, tamTexto, usePieza} from './estilo';
import {Arco, BotonApertura, EM, Ola, claroDe, etiquetaApertura, fondoApertura, oscuro} from '../plantillas/PromosApertura';
import {cajaFoto} from '../plantillas/disenos';
import {useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';
import {Decoraciones, FotoEncuadrada} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';

// Estilo de PromosApertura: fondo claro, logo a color, etiqueta en pastilla, títulos en Quicksand del color del tema,
// la foto en el arco (solo si hay) y la ola de la marca abajo con el botón del WhatsApp.
export const apertura: Estilo = {
  detalle: (t) => t.intenso,
  fondo: (t, c) => ({background: fondoApertura(t), color: oscuro(c), claro: true}),

  Whatsapp: ({cta}) => {
    const {tema, compacto} = usePieza();
    const c = useClinica();
    return <BotonApertura tema={tema} compacto={compacto} cta={cta || c.cta} whatsapp={c.whatsapp} />;
  },

  Marco: ({datos, cta, centrado, children}) => {
    const {tema, compacto, formato} = usePieza();
    const c = useClinica();
    return (
      <AbsoluteFill style={apertura.fondo(tema, c)}>
        {datos.foto ? (
          <>
            <Arco tema={tema} formato={formato} conLogo={false} />
            <FotoEncuadrada caja={cajaFoto('PromosApertura', formato)} {...datos} />
          </>
        ) : null}
        <Decoraciones lista={datos.decoraciones} />
        <Ola tema={tema} compacto={compacto} />
        <AbsoluteFill
          style={{display: 'flex', flexDirection: 'column', padding: compacto ? '56px 64px 140px' : '250px 64px 250px'}}
        >
          <Img
            src={staticFile('clinica/logo-color.png')}
            style={{
              ...(configurarRubro(c).logosAnchos ? {width: compacto ? 300 : 380} : {height: compacto ? 120 : 160}),
              alignSelf: centrado ? 'center' : 'flex-start',
            }}
          />
          {/* Con foto, el texto va arriba (el arco está abajo; en la publicación, a la derecha) */}
          <Encajar
            style={{flex: 1, paddingTop: 30}}
            interior={{
              justifyContent: datos.foto ? 'flex-start' : 'center',
              alignItems: centrado ? 'center' : 'flex-start',
              textAlign: centrado ? 'center' : 'left',
              gap: compacto ? 22 : 30,
              ...(datos.foto && compacto ? {maxWidth: 560} : {}),
            }}
          >
            {children}
          </Encajar>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 24, marginTop: compacto ? 22 : 32}}>
            <apertura.Whatsapp cta={cta} />
            <div
              style={{
                padding: '6px 16px',
                borderRadius: 14,
                background: 'rgba(255,255,255,0.88)',
                fontSize: compacto ? 19 : 23,
                fontWeight: 600,
                lineHeight: 1.3,
              }}
            >
              <div>{c.direccion}</div>
              {c.redes.instagram ? <div style={{color: tema.intenso}}>{c.redes.instagram}</div> : null}
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  },

  Etiqueta: ({children}) => {
    const {tema, compacto} = usePieza();
    const texto = typeof children === 'string' ? children : '';
    return <span style={{...etiquetaApertura(tema, texto, compacto ? 26 : 32, 900), alignSelf: 'auto'}}>{children}</span>;
  },

  Titulo: ({children, tam}) => {
    const {tema, compacto} = usePieza();
    return (
      <div
        style={{
          fontWeight: 700,
          fontSize: tamTexto(children, tam * (compacto ? 0.8 : 0.95), compacto ? 900 : 940, EM, 4),
          lineHeight: 1.05,
          letterSpacing: '-0.015em',
          color: tema.intenso,
        }}
      >
        {children}
      </div>
    );
  },

  Texto: ({children, tam}) => {
    const {compacto} = usePieza();
    const c = useClinica();
    return (
      <div style={{fontSize: tam ?? (compacto ? 40 : 50), fontWeight: 600, lineHeight: 1.35, maxWidth: 900, color: oscuro(c)}}>
        {children}
      </div>
    );
  },

  // Lo que se destaca: en una pastilla clara, con letra oscura
  Resalte: ({children}) => {
    const {tema, compacto} = usePieza();
    const c = useClinica();
    return (
      <div
        style={{
          background: claroDe(tema, 14),
          color: oscuro(c),
          borderRadius: 22,
          padding: compacto ? '14px 30px' : '18px 36px',
          fontWeight: 700,
          fontSize: compacto ? 34 : 40,
          lineHeight: 1.2,
          maxWidth: 950,
        }}
      >
        {children}
      </div>
    );
  },
};
