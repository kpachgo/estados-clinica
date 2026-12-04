import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Estilo, tamTexto, usePieza} from './estilo';
import {ARCO, BotonWhatsapp, CajaLogo, Cinta, FondoCurvo, claroP, conMas, gruesa, noche} from '../plantillas/PromosProtagonista';
import {cajaFoto} from '../plantillas/disenos';
import {useClinica} from '../lib/clinica';
import {Decoraciones, FotoEncuadrada, circulo} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';

// Sin foto, el contenido es casi todo texto: la parte de abajo empieza justo bajo la caja del logo
const SIN_FOTO = {publicacion: 300, estado: 520};

// Estilo de PromosProtagonista: foto arriba (o el color del tema), la caja del logo colgada, el azul noche con su
// curva, todo centrado en letras blancas gruesas, píldoras azul claro, la cinta curva como resalte y el WhatsApp abajo.
export const protagonista: Estilo = {
  detalle: (t) => claroP(t),
  fondo: (t) => ({background: `linear-gradient(to bottom, ${t.intenso}, ${noche(t)})`, color: '#ffffff'}),
  Whatsapp: ({cta}) => {
    const {tema, compacto} = usePieza();
    return <BotonWhatsapp tema={tema} compacto={compacto} cta={cta} />;
  },

  Marco: ({datos, cta, children}) => {
    const {tema, compacto, formato} = usePieza();
    const c = useClinica();
    const arco = (datos.foto ? ARCO : SIN_FOTO)[formato];
    return (
      <AbsoluteFill style={protagonista.fondo(tema, c)}>
        {datos.foto ? null : <div style={{...circulo(600, 'rgba(255,255,255,0.08)'), top: -260, left: -220}} />}
        <FotoEncuadrada caja={cajaFoto('PromosProtagonista', formato)} {...datos} />
        <FondoCurvo tema={tema} arriba={arco} />
        <Decoraciones lista={datos.decoraciones} />
        <CajaLogo tema={tema} compacto={compacto} />
        <AbsoluteFill
          style={{
            // AbsoluteFill trae height: 100 %: sin quitarlo, empezar más abajo saca el pie de la pieza
            top: arco + (compacto ? 50 : 60),
            height: 'auto',
            display: 'flex',
            flexDirection: 'column',
            padding: compacto ? '0 56px 36px' : '0 56px 250px',
          }}
        >
          <Encajar
            style={{flex: 1}}
            interior={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: compacto ? 20 : 28}}
          >
            {children}
          </Encajar>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, marginTop: compacto ? 16 : 24}}>
            <protagonista.Whatsapp cta={cta} />
            <div style={{fontSize: compacto ? 19 : 22, opacity: 0.85, lineHeight: 1.35, textAlign: 'right'}}>
              {c.direccion}
              {c.redes.instagram ? (
                <>
                  <br />
                  {c.redes.instagram}
                </>
              ) : null}
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  },

  // Píldora azul claro, como la del mes en la promo
  Etiqueta: ({children}) => {
    const {tema, compacto} = usePieza();
    return (
      <span
        style={{
          ...gruesa(800, compacto ? 28 : 32),
          background: claroP(tema),
          textTransform: 'uppercase',
          padding: '6px 24px',
          borderRadius: 999,
          lineHeight: 1.15,
        }}
      >
        {children}
      </span>
    );
  },

  Titulo: ({children, tam}) => {
    const {tema, compacto} = usePieza();
    const texto = children.toUpperCase();
    return (
      <div style={{...gruesa(800, tamTexto(texto, tam * (compacto ? 0.8 : 0.9), 940, 0.72, 4)), lineHeight: 1.08, letterSpacing: 1}}>
        {conMas(texto, claroP(tema))}
      </div>
    );
  },

  Texto: ({children, tam}) => {
    const {compacto} = usePieza();
    return <div style={{fontSize: tam ?? (compacto ? 38 : 46), fontWeight: 600, lineHeight: 1.35, maxWidth: 920}}>{children}</div>;
  },

  // La cinta curva de la promo, con el texto que se destaca
  Resalte: ({children}) => {
    const {tema} = usePieza();
    return <Cinta texto={String(children)} tema={tema} ancho={720} />;
  },
};
