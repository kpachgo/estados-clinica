import React from 'react';
import {Img, staticFile} from 'remotion';
import {PlantillaProps} from './tipos';
import {usePieza} from '../estilos/estilo';

// Ajuste de una foto dentro de su cuadro: x, y en % del cuadro (0 = centrada); tam en % (100 = lo cubre justo);
// giro en grados. Lo que la foto deje libre se ve con la misma foto desenfocada detrás.
type Ajuste = {x?: number; y?: number; tam?: number; giro?: number};
// vertical: lado a lado, altos; cuadrada: lado a lado; horizontal: una arriba de la otra, anchos
type Forma = 'vertical' | 'cuadrada' | 'horizontal';

const CUBRE: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};

const Panel: React.FC<{foto?: string; ajuste?: Ajuste; label: string; forma: Forma}> = ({foto, ajuste = {}, label, forma}) => {
  const {estilo: E, compacto} = usePieza();
  const {x = 0, y = 0, tam = 100, giro = 0} = ajuste;
  // Altos fijos, no aspect-ratio: con un ancho en %, el zoom de Encajar no los achicaría y empujarían el pie
  // (el ancho útil es 952 px; cuadrada: dos de 464)
  const medida: React.CSSProperties =
    forma === 'vertical'
      ? {flex: 1, height: compacto ? 560 : 800}
      : forma === 'cuadrada'
        ? {flex: 1, height: 464}
        : {width: '100%', height: compacto ? 400 : 520};
  return (
    <div
      style={{
        ...medida,
        position: 'relative',
        borderRadius: 30,
        overflow: 'hidden',
        background: 'rgba(255,255,255,0.14)',
        boxShadow: '0 12px 34px rgba(0,0,0,0.3)',
      }}
    >
      {foto ? (
        <>
          <Img src={staticFile(foto)} style={{...CUBRE, filter: 'blur(32px) brightness(0.75)', transform: 'scale(1.2)'}} />
          <Img
            src={staticFile(foto)}
            style={{
              ...CUBRE,
              transform: `translate(${x}%, ${y}%) rotate(${giro}deg) scale(${tam / 100})`,
              // Con la foto movida, achicada o girada, sus esquinas se ven: redondas como las del cuadro.
              // El radio va dividido entre la escala, para que se vea de 24 px con cualquier tamaño.
              ...(x || y || giro || tam !== 100 ? {borderRadius: 2400 / tam} : {}),
            }}
          />
        </>
      ) : (
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, opacity: 0.6}}>
          Foto pendiente
        </div>
      )}
      <div style={{position: 'absolute', left: 20, bottom: 20}}>
        <E.Etiqueta>{label}</E.Etiqueta>
      </div>
    </div>
  );
};

// datos: { titulo, antes?, despues?, tratamiento, forma?, ajusteAntes?, ajusteDespues? } (rutas dentro de datos/).
// Se ve con el estilo del diseño del mes. Las fotos del caso van en sus cuadros: la pieza no lleva foto de fondo.
export const AntesDespues: React.FC<PlantillaProps> = ({datos}) => {
  const {estilo: E} = usePieza();
  const forma: Forma = datos.forma ?? 'vertical';
  return (
    <E.Marco datos={{...datos, foto: undefined}}>
      <E.Titulo tam={90}>{datos.titulo || 'Resultados reales'}</E.Titulo>
      <div style={{display: 'flex', flexDirection: forma === 'horizontal' ? 'column' : 'row', gap: 24, alignSelf: 'stretch'}}>
        <Panel foto={datos.antes} ajuste={datos.ajusteAntes} label="Antes" forma={forma} />
        <Panel foto={datos.despues} ajuste={datos.ajusteDespues} label="Después" forma={forma} />
      </div>
      {datos.tratamiento ? <E.Resalte>{datos.tratamiento}</E.Resalte> : null}
    </E.Marco>
  );
};
