import React from 'react';
import {PlantillaProps} from './tipos';
import {usePieza} from '../estilos/estilo';

// datos: { etiqueta?, titulo, lineas: [], cta? }. Se ve con el estilo del diseño del mes (src/estilos).
export const Recordatorio: React.FC<PlantillaProps> = ({datos}) => {
  const {estilo: E, tema, compacto} = usePieza();
  const punto = compacto ? 20 : 24;
  return (
    <E.Marco datos={datos} cta={datos.cta}>
      {datos.etiqueta ? <E.Etiqueta>{datos.etiqueta}</E.Etiqueta> : null}
      <E.Titulo tam={130}>{datos.titulo ?? ''}</E.Titulo>
      <div style={{display: 'flex', flexDirection: 'column', gap: compacto ? 14 : 20}}>
        {(datos.lineas ?? []).map((l: string, i: number) => (
          <div key={i} style={{display: 'flex', gap: 22, alignItems: 'center'}}>
            <div style={{width: punto, height: punto, borderRadius: '50%', background: E.detalle(tema), flexShrink: 0}} />
            <E.Texto>{l}</E.Texto>
          </div>
        ))}
      </div>
    </E.Marco>
  );
};
