import React from 'react';
import {Img, staticFile} from 'remotion';
import {Parte} from '../video/animacion';
import {useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';

// Logo blanco de datos/clinica: los fondos del Lienzo son oscuros.
export const Header: React.FC<{compacto: boolean}> = ({compacto}) => {
  const ancho = configurarRubro(useClinica()).logosAnchos;
  return (
    <Parte papel="logo">
      <Img
        src={staticFile('clinica/logo-blanco.png')}
        style={{...(ancho ? {width: compacto ? 400 : 440} : {height: compacto ? 170 : 190}), filter: 'drop-shadow(0 4px 14px rgba(0,0,0,0.45))'}}
      />
    </Parte>
  );
};
