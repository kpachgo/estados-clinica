import React from 'react';
import {PlantillaProps} from './tipos';
import {tamTexto, usePieza} from '../estilos/estilo';
import {FUENTE_SCRIPT} from '../marca/fuentes';
import {useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';

// datos: { texto, nombre, estrellas?, etiqueta? }. Se ve con el estilo del diseño del mes (src/estilos).
export const Testimonio: React.FC<PlantillaProps> = ({datos}) => {
  const {estilo: E, tema, compacto} = usePieza();
  const rubro = configurarRubro(useClinica());
  const texto: string = datos.texto ?? '';
  return (
    <E.Marco datos={datos}>
      <E.Etiqueta>{datos.etiqueta || rubro.testimonioEtiqueta}</E.Etiqueta>
      <div style={{fontSize: compacto ? 50 : 60, color: tema.acento, letterSpacing: 8, lineHeight: 1}}>
        {'★'.repeat(datos.estrellas ?? 5)}
      </div>
      <div style={{position: 'relative'}}>
        <div
          data-adorno
          style={{
            position: 'absolute',
            left: -20,
            top: compacto ? -70 : -90,
            fontFamily: FUENTE_SCRIPT,
            fontSize: compacto ? 200 : 260,
            lineHeight: 1,
            color: E.detalle(tema),
            opacity: 0.35,
          }}
        >
          “
        </div>
        {/* Un comentario largo baja de tamaño para quedar en unas 7 líneas */}
        <E.Texto tam={tamTexto(texto, compacto ? 54 : 68, 900, 0.5, 7)}>{texto}</E.Texto>
      </div>
      {datos.nombre ? <E.Resalte>{datos.nombre}</E.Resalte> : null}
    </E.Marco>
  );
};
