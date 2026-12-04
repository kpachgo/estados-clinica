import React from 'react';
import {Estilo, tamTexto, usePieza} from './estilo';
import {Lienzo} from '../componentes/Lienzo';
import {Boton, Etiqueta} from '../componentes/Etiqueta';
import {FUENTE_SCRIPT} from '../marca/fuentes';
import {useClinica} from '../lib/clinica';
import {Icono} from '../componentes/Iconos';

// Estilo del Clásico (Promos): el Lienzo de siempre, con fondo oscuro, logo grande y el pie con la banda de pagos.
// También es el de los diseños que todavía no tienen estilo propio.
export const clasico: Estilo = {
  detalle: (t) => t.acento,
  fondo: (t) => ({background: t.fondo, color: t.texto}),
  Whatsapp: ({cta}) => {
    const c = useClinica();
    return (
      <Boton tema={usePieza().tema}>
        <span style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <Icono nombre="whatsapp" tam={52} color="#1a1a1a" />
          {cta || c.cta} · {c.whatsapp}
        </span>
      </Boton>
    );
  },

  Marco: ({datos, cta, centrado, lleno, children}) => {
    const {tema, compacto} = usePieza();
    const c = useClinica();
    return (
      <Lienzo
        tema={tema}
        compacto={compacto}
        fuente={c.fuente}
        foto={datos.foto}
        fotoEstilo={datos.fotoEstilo}
        fotoPosicion={datos.fotoPosicion}
        fotoPosicionX={datos.fotoPosicionX}
        fotoZoom={datos.fotoZoom}
        decoraciones={datos.decoraciones}
      >
        <div
          style={{
            ...(lleno ? {flex: 1, alignSelf: 'stretch'} : {}),
            display: 'flex',
            flexDirection: 'column',
            alignItems: centrado ? 'center' : 'flex-start',
            textAlign: centrado ? 'center' : 'left',
            gap: compacto ? 26 : 34,
          }}
        >
          {children}
          {cta ? <Boton tema={tema}>{cta}</Boton> : null}
        </div>
      </Lienzo>
    );
  },

  Etiqueta: ({children}) => <Etiqueta tema={usePieza().tema}>{children}</Etiqueta>,

  Titulo: ({children, tam}) => {
    const {compacto} = usePieza();
    return (
      <div style={{fontSize: tamTexto(children, tam * (compacto ? 0.8 : 1), 940, 0.6, 4), fontWeight: 800, lineHeight: 1.08}}>
        {children}
      </div>
    );
  },

  Texto: ({children, tam}) => {
    const {compacto} = usePieza();
    return <div style={{fontSize: tam ?? (compacto ? 40 : 50), lineHeight: 1.4, maxWidth: 920}}>{children}</div>;
  },

  Resalte: ({children}) => {
    const {tema, compacto} = usePieza();
    return (
      <div style={{fontFamily: FUENTE_SCRIPT, fontSize: compacto ? 70 : 90, color: tema.primario, lineHeight: 1.2}}>
        {children}
      </div>
    );
  },
};
