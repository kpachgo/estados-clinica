import React from 'react';
import {PlantillaProps} from './tipos';
import {usePieza} from '../estilos/estilo';

// Para fechas especiales, Black Friday, "conoce la clínica", mito vs realidad, adelantos del mes
// datos: { etiqueta?, titulo, subtitulo?, texto?, cta? }. Se ve con el estilo del diseño del mes (src/estilos).
export const Anuncio: React.FC<PlantillaProps> = ({datos}) => {
  const {estilo: E} = usePieza();
  return (
    <E.Marco datos={datos} cta={datos.cta} centrado>
      {datos.etiqueta ? <E.Etiqueta>{datos.etiqueta}</E.Etiqueta> : null}
      <E.Titulo tam={160}>{datos.titulo ?? ''}</E.Titulo>
      {datos.subtitulo ? <E.Resalte>{datos.subtitulo}</E.Resalte> : null}
      {datos.texto ? <E.Texto>{datos.texto}</E.Texto> : null}
    </E.Marco>
  );
};
