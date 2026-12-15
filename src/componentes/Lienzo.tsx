import {useCapa} from '../video/capas';
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile} from 'remotion';
import {Tema} from '../marca/temas';
import {useFotoVideo} from '../video/animacion';
import {Header} from './Header';
import {Footer} from './Footer';
import {Encajar} from './Encajar';
import {CajaFoto, cajaFoto} from '../plantillas/disenos';

// x, y en % del lienzo (esquina superior izquierda); ancho en px; giro en grados; desenfoque en px.
export type Decoracion = {img: string; x: number; y: number; ancho: number; giro?: number; desenfoque?: number};

export type FotoProps = {
  foto?: string; // ruta dentro de datos/, por ejemplo biblioteca/fotos/sonrisa.jpg
  fotoEstilo?: 'arriba' | 'recorte'; // arriba: a todo lo ancho y se funde con el fondo; recorte: PNG sin fondo a la izquierda
  fotoPosicion?: number; // 0 = se ve la parte de arriba de la foto, 100 = la de abajo
  fotoPosicionX?: number; // 0 = la izquierda, 100 = la derecha
  fotoZoom?: number; // % (100 = la foto justo cubre el espacio)
  decoraciones?: Decoracion[];
};

// Marco común: fondo, foto, decoraciones, logo arriba y datos de la clínica abajo.
// En estados deja 250 px arriba y abajo para que WhatsApp e Instagram no tapen nada.
export const Lienzo: React.FC<
  FotoProps & {tema: Tema; compacto: boolean; fuente: string; children: React.ReactNode}
> = ({
  tema,
  compacto,
  fuente,
  foto,
  fotoEstilo = 'arriba',
  fotoPosicion = 30,
  fotoPosicionX = 50,
  fotoZoom = 100,
  decoraciones = [],
  children,
}) => {
  const arriba = foto && fotoEstilo === 'arriba';
  const recorte = foto && fotoEstilo === 'recorte';
  return (
    <AbsoluteFill style={{background: tema.fondo, color: tema.texto, fontFamily: fuente}}>
      {foto ? null : (
        <>
          <div style={{...circulo(900, tema.suave), top: -320, right: -360}} />
          <div style={{...circulo(620, tema.suave), bottom: 260, left: -320}} />
        </>
      )}
      {arriba ? (
        // La foto del Lienzo es la del diseño clásico de Promos, para todas las plantillas que lo usan
        <FotoEncuadrada
          caja={cajaFoto('Promos', compacto ? 'publicacion' : 'estado')}
          foto={foto}
          fotoPosicion={fotoPosicion}
          fotoPosicionX={fotoPosicionX}
          fotoZoom={fotoZoom}
        />
      ) : null}
      {recorte ? (
        <Img showInTimeline={false}
          src={staticFile(foto)}
          style={{position: 'absolute', left: -40, bottom: compacto ? 60 : 300, height: compacto ? '62%' : '52%'}}
        />
      ) : null}
      <Decoraciones lista={decoraciones} />
      <AbsoluteFill style={{display: 'flex', flexDirection: 'column'}}>
        <div style={{display: 'flex', justifyContent: 'flex-end', padding: compacto ? '40px 60px 0' : '250px 70px 0'}}>
          <Header compacto={compacto} />
        </div>
        <Encajar
          style={{flex: 1, padding: compacto ? '0 70px 24px' : '0 70px 36px', paddingLeft: recorte ? '40%' : 70}}
          interior={{justifyContent: arriba ? 'flex-end' : 'center'}}
        >
          {children}
        </Encajar>
        <Footer tema={tema} compacto={compacto} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// La foto en su espacio, con el encuadre del panel. El zoom crece desde el punto elegido, así ese punto no se mueve al acercar.
// Un recorte (PNG sin fondo) se ve entero, apoyado abajo, sin difuminado ni encuadre.
export const FotoEncuadrada: React.FC<FotoProps & {caja: CajaFoto}> = ({
  caja,
  foto,
  fotoEstilo,
  fotoPosicion: y = 30,
  fotoPosicionX: x = 50,
  fotoZoom = 100,
}) => {
  const capa = useCapa('Foto');
  const video = useFotoVideo(); // en un video: aparece y se aleja despacio; en una imagen no cambia nada
  if (!foto) return null;
  const recorte = fotoEstilo === 'recorte';
  const mascara = recorte ? undefined : caja.mascara;
  return (
    <>
      {video.opacity === undefined ? null : <Sequence name="Marco · Foto" layout="none" />}
      <div
        {...capa.atributos}
        style={{
          position: 'absolute',
          ...capa.style,
          left: caja.izq,
          top: caja.arriba,
          width: caja.ancho,
          height: caja.alto,
          overflow: 'hidden',
          maskImage: mascara,
          WebkitMaskImage: mascara,
          opacity: video.opacity,
        }}
      >
        <Img showInTimeline={false}
          src={staticFile(foto)}
          style={
            recorte
              ? {width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center bottom'}
              : {
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: `${x}% ${y}%`,
                  transform: `scale(${(fotoZoom / 100) * video.zoom})`,
                  transformOrigin: `${x}% ${y}%`,
                }
          }
        />
      </div>
    </>
  );
};

// Encima del fondo y detrás del texto
export const Decoraciones: React.FC<{lista?: Decoracion[]}> = ({lista = []}) => (
  <>
    {lista.map((d, i) => (
      <Img
        key={i}
        src={staticFile(d.img)}
        style={{
          position: 'absolute',
          left: `${d.x}%`,
          top: `${d.y}%`,
          width: d.ancho,
          transform: `rotate(${d.giro ?? 0}deg)`,
          filter: d.desenfoque ? `blur(${d.desenfoque}px)` : undefined,
        }}
      />
    ))}
  </>
);

export const circulo = (tam: number, color: string): React.CSSProperties => ({
  position: 'absolute',
  width: tam,
  height: tam,
  borderRadius: '50%',
  background: color,
});
