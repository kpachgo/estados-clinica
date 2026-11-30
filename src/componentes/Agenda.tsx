import React from 'react';
import {Tema} from '../marca/temas';
import {useClinica} from '../lib/clinica';
import {FUENTE_SCRIPT} from '../marca/fuentes';
import {Icono} from './Iconos';
import {Parte} from '../video/animacion';

// "Agenda tu cita", los valores de la clínica y el WhatsApp.
// Columna al lado de las promos en publicaciones; franja debajo en estados.
// En un video entra al final: el título, los valores y el botón (fuera de un video, <Parte> no cambia nada).
export const Agenda: React.FC<{tema: Tema; horizontal: boolean}> = ({tema, horizontal}) => {
  const c = useClinica();
  const [primera, ...resto] = c.cta.split(' ');

  const titulo = (
    <Parte nombre="Agenda tu cita" en={3.3} como="aparece">
      <div style={{textAlign: 'center'}}>
        <div style={{fontFamily: FUENTE_SCRIPT, fontSize: horizontal ? 100 : 104, color: tema.primario, lineHeight: 1}}>
          {primera}
        </div>
        <div style={{fontSize: 40, fontWeight: 600, marginTop: -6}}>{resto.join(' ')}</div>
        <svg width={200} height="22" viewBox="0 0 200 22" style={{marginTop: 4}}>
          <path d="M4 16 Q100 0 196 10" fill="none" stroke={tema.primario} strokeWidth="5" strokeLinecap="round" />
        </svg>
      </div>
    </Parte>
  );

  const boton = (
    <Parte papel="boton">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          border: `3px solid ${tema.barra}`,
          borderRadius: 999,
          padding: horizontal ? '16px 34px' : '12px 24px',
          fontSize: horizontal ? 34 : 28,
          fontWeight: 700,
          letterSpacing: 1,
        }}
      >
        <Icono nombre="whatsapp" tam={horizontal ? 42 : 34} color={tema.barra} />
        ESCRÍBENOS
      </div>
    </Parte>
  );

  const valores = c.valores.map((v, i) => (
    <div
      key={i}
      style={{
        display: 'flex',
        flexDirection: horizontal ? 'column' : 'row',
        alignItems: 'center',
        gap: horizontal ? 12 : 16,
        flex: horizontal ? 1 : undefined,
      }}
    >
      <div
        style={{
          width: horizontal ? 84 : 72,
          height: horizontal ? 84 : 72,
          borderRadius: '50%',
          border: `3px solid ${tema.barra}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icono nombre={v.icono} tam={horizontal ? 40 : 34} color={tema.texto} />
      </div>
      <div
        style={{
          fontSize: horizontal ? 22 : 20,
          fontWeight: 600,
          letterSpacing: 1,
          textTransform: 'uppercase',
          textAlign: horizontal ? 'center' : 'left',
          lineHeight: 1.3,
        }}
      >
        {v.texto}
      </div>
    </div>
  ));

  // En el estado no caben los valores: solo el título y el botón
  if (horizontal) {
    return (
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-around'}}>
        {titulo}
        {boton}
      </div>
    );
  }
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
      {titulo}
      <Parte papel="pie" nombre="Valores">
        <div style={{display: 'flex', flexDirection: 'column', gap: 22, alignSelf: 'stretch'}}>{valores}</div>
      </Parte>
      {boton}
    </div>
  );
};
