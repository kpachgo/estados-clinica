import React, {useState} from 'react';
import {Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Pieza, PiezaProps} from '../Pieza';
import {EnVideo, RegistroPartes} from './animacion';
import {RevisionVideo} from './RevisionVideo';
import {Guion, duracionGuion} from './Guion';
import {GuionSoftware} from './GuionSoftware';
import {FPS, PLANTILLAS_SOFTWARE} from './escenas';
import {VideoClipsVideo} from '../clips/VideoClips'; // clips
import {duracionClips} from '../clips/guias'; // clips

export {FPS} from './escenas';
// "Resaltar": la misma pieza de la imagen, con sus partes entrando animadas y luego saltando
export const DURACION_RESALTAR = 12 * FPS;
// "Guion completo": dura según sus escenas (15 s las promos; 10 s la cuenta regresiva o sin promos; el de software, el suyo)
export const duracionVideo = (p: PiezaProps) =>
  p.plantilla === 'VideoClips' ? duracionClips(p.datos) : // clips: el video de clips dura sus espacios
    p.modo === 'guion' ? duracionGuion(p.datos, FPS, p.cuenta, p.plantilla) : DURACION_RESALTAR;

// La música de fondo sintetizada (panel/musica.ts) de Resaltar y Guion completo: suena todo el video a 0.9, como en
// los clips. VideoClips ya tiene su música dentro de su propio componente; fuera de un video no hay musicaAudio.
const MusicaVideo: React.FC<{musicaAudio?: string}> = ({musicaAudio}) => {
  const {durationInFrames} = useVideoConfig();
  if (!musicaAudio) return null;
  return (
    <Sequence name="Música" from={0} durationInFrames={durationInFrames} layout="none">
      <Audio src={staticFile(musicaAudio)} volume={0.9} />
    </Sequence>
  );
};

// Con props.revisar (npm run revisar) no lleva las marcas de las imágenes: revisa el video (RevisionVideo)
export const Video: React.FC<PiezaProps> = ({revisar, ...props}) => {
  const [partes] = useState(() => new Set<string>());
  if (props.plantilla === 'VideoClips') { // clips: su video es el de los clips, en cualquier modo
    return (
      <EnVideo.Provider value={true}>
        <VideoClipsVideo {...props} revisar={revisar} />
      </EnVideo.Provider>
    );
  }
  if (props.modo === 'guion') {
    // Las piezas de software tienen su propio guion (src/video/GuionSoftware.tsx): dolor → beneficio → oferta → botón
    const GuionAUsar = PLANTILLAS_SOFTWARE.includes(props.plantilla) ? GuionSoftware : Guion;
    return (
      <EnVideo.Provider value={true}>
        <GuionAUsar {...props} revisar={revisar} />
        <MusicaVideo musicaAudio={props.musicaAudio} /> {/* música */}
      </EnVideo.Provider>
    );
  }
  return (
    <EnVideo.Provider value={true}>
      <RegistroPartes.Provider value={partes}>
        <Pieza {...props} />
        {revisar ? <RevisionVideo partes={partes} /> : null}
      </RegistroPartes.Provider>
      <MusicaVideo musicaAudio={props.musicaAudio} /> {/* música */}
    </EnVideo.Provider>
  );
};
