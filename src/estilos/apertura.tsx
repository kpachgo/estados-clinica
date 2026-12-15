import {useCapa} from '../video/capas';
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, Sequence, staticFile} from 'remotion';
import {Estilo, tamTexto, usePieza} from './estilo';
import {BotonApertura, Brackets, EM, Ola, claroDe, etiquetaApertura, fondoApertura, oscuro} from '../plantillas/PromosApertura';
import {cajaFoto} from '../plantillas/disenos';
import {useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';
import {Decoraciones, FotoEncuadrada} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Icono} from '../componentes/Iconos';
import {AdornosNavidad} from '../componentes/AdornosNavidad';

// El ancho de la columna del Marco: con foto es más angosta (la persona va a la derecha; en la historia es más grande)
// y el título y el texto se ajustan a ella
const AnchoColumna = createContext(940);

// Estilo de PromosApertura: fondo claro, logo a color, etiqueta en pastilla, títulos en Quicksand del color del tema,
// la persona a la derecha (si hay foto), el logo a la derecha y la ola de la marca abajo con el botón del WhatsApp.
export const apertura: Estilo = {
  detalle: (t) => t.intenso,
  fondo: (t, c) => ({background: fondoApertura(t), color: oscuro(c), claro: true}),

  Whatsapp: ({cta}) => {
    const {tema, compacto} = usePieza();
    const c = useClinica();
    return <BotonApertura tema={tema} compacto={compacto} cta={cta || c.cta} whatsapp={c.whatsapp} />;
  },

  // Las portadas: la ola abajo a todo lo ancho, la persona grande a la derecha cortada por la ola (sin foto, el
  // círculo claro), los valores en tarjetas blancas y el bracket debajo del título, como la promo
  portada: {
    Fondo: ({ancho, alto, foto, persona}) => {
      const {tema} = usePieza();
      return (
        <>
          {foto ? (
            // Centrada en su caja y a su ancho natural: no se corta en línea recta a los lados (es un recorte)
            <div style={{position: 'absolute', left: persona.x, top: persona.y, width: persona.w, height: persona.h, display: 'flex', justifyContent: 'center'}}>
              <Img src={staticFile(foto)} style={{height: '115%', flexShrink: 0}} />
            </div>
          ) : (
            <div
              style={{
                position: 'absolute',
                borderRadius: '50%',
                background: claroDe(tema, 16),
                width: alto * 1.3,
                height: alto * 1.3,
                left: persona.x,
                top: alto * 0.15,
              }}
            />
          )}
          <Ola compacto ancho={ancho} alto={alto * 0.16} />
        </>
      );
    },
    Valor: ({icono, texto}) => {
      const {tema} = usePieza();
      const c = useClinica();
      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: '#ffffff',
            color: oscuro(c),
            borderRadius: 20,
            padding: '10px 22px 10px 10px',
            boxShadow: '0 12px 28px rgba(15,27,38,0.12)',
            fontWeight: 700,
            fontSize: 26,
            whiteSpace: 'nowrap',
          }}
        >
          <div style={{width: 50, height: 50, borderRadius: 14, background: claroDe(tema, 12), display: 'grid', placeItems: 'center'}}>
            <Icono nombre={icono} tam={30} color={tema.intenso} />
          </div>
          {texto}
        </div>
      );
    },
    BajoTitulo: () => <Brackets ancho={220} color={usePieza().tema.intenso} style={{marginTop: -8}} />,
  },

  // datos.adorno = 'navidad': esferas, copos y luces en la ola. Con foto, nada va al centro (la persona va a la derecha).
  Marco: ({datos, cta, centrado: alCentro, children}) => {
    const {tema, compacto, formato} = usePieza();
    const c = useClinica();
    const logo = useCapa('Logo');
    const contacto = useCapa('Contacto');
    const centrado = alCentro && !datos.foto;
    const navidad = datos.adorno === 'navidad';
    return (
      <AbsoluteFill showInTimeline={false} style={apertura.fondo(tema, c)}>
        {navidad ? <AdornosNavidad compacto={compacto} color={tema.intenso} /> : null}
        {/* Encuadre desde arriba por defecto: una foto vertical (de cuerpo entero) no pierde la cabeza en la orilla de la caja */}
        <FotoEncuadrada caja={cajaFoto('PromosApertura', formato)} {...datos} fotoPosicion={datos.fotoPosicion ?? 0} />
        <Decoraciones lista={datos.decoraciones} />
        <Ola compacto={compacto} luces={navidad} />
        <AbsoluteFill showInTimeline={false}
          style={{display: 'flex', flexDirection: 'column', padding: compacto ? '56px 64px 140px' : '250px 64px 250px'}}
        >
          <Img
            name="Marco · Logo"
            {...logo.atributos}
            src={staticFile('clinica/logo-color.png')}
            style={{
              ...(configurarRubro(c).logosAnchos ? {width: compacto ? 300 : 380} : {height: compacto ? 120 : 160}),
              ...logo.style,
              alignSelf: centrado ? 'center' : 'flex-end',
            }}
          />
          {/* Con foto, el texto va arriba a la izquierda (la persona está a la derecha) */}
          <Encajar
            style={{flex: 1, paddingTop: 30}}
            interior={{
              justifyContent: datos.foto ? 'flex-start' : 'center',
              alignItems: centrado ? 'center' : 'flex-start',
              textAlign: centrado ? 'center' : 'left',
              gap: compacto ? 22 : 30,
              ...(datos.foto ? {maxWidth: compacto ? 560 : 500} : {}),
            }}
          >
            <AnchoColumna.Provider value={datos.foto ? (compacto ? 560 : 500) : compacto ? 900 : 940}>{children}</AnchoColumna.Provider>
          </Encajar>
          {contacto.atributos['data-capa'] && <Sequence name="Marco · Contacto" layout="none" />}
          <div {...contacto.atributos} style={{...contacto.style, display: 'flex', alignItems: 'flex-end', gap: 24, marginTop: compacto ? 22 : 32}}>
            <apertura.Whatsapp cta={cta} />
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
    const ancho = useContext(AnchoColumna);
    return (
      <div
        style={{
          fontWeight: 700,
          // 0.62: Quicksand Bold con mayúsculas y palabras largas (EM, 0.5, sirve para el título corto de la promo)
          fontSize: tamTexto(children, tam * (compacto ? 0.8 : 0.95), ancho, 0.62, 4),
          maxWidth: ancho,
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
      <div style={{fontSize: tam ?? (compacto ? 40 : 50), fontWeight: 600, lineHeight: 1.35, maxWidth: Math.min(900, useContext(AnchoColumna)), color: oscuro(c)}}>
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
