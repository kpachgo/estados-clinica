import React from 'react';
import {PlantillaProps} from './tipos';
import {usePieza} from '../estilos/estilo';

// datos: { etiqueta?, titulo, texto }. Se ve con el estilo del diseño del mes (src/estilos).
export const Tip: React.FC<PlantillaProps> = ({datos}) => {
  const {estilo: E} = usePieza();
  return (
    <E.Marco datos={datos}>
      <E.Etiqueta>{datos.etiqueta || 'Tip de salud dental'}</E.Etiqueta>
      <E.Titulo tam={130}>{datos.titulo ?? ''}</E.Titulo>
      {datos.texto ? <E.Texto>{datos.texto}</E.Texto> : null}
    </E.Marco>
  );
};
