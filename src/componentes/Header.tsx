import React from 'react';
import {Img, staticFile} from 'remotion';
import {Parte} from '../video/animacion';

// Logo blanco de datos/clinica: los fondos del Lienzo son oscuros.
export const Header: React.FC<{compacto: boolean}> = ({compacto}) => (
  <Parte papel="logo">
    <Img
      src={staticFile('clinica/logo-blanco.png')}
      style={{height: compacto ? 170 : 190, filter: 'drop-shadow(0 4px 14px rgba(0,0,0,0.45))'}}
    />
  </Parte>
);
