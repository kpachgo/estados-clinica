import React, {useState} from 'react';
import {Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Pieza, PiezaProps} from '../Pieza';
import {EnVideo, RegistroPartes} from './animacion';
import {RevisionVideo} from './RevisionVideo';
import {Guion, duracionGuion} from './Guion';
import {FPS} from './escenas';
import {VideoClipsVideo} from '../clips/VideoClips'; // clips
import {duracionClips} from '../clips/guias'; // clips

export {FPS} from './escenas';
// "Resaltar": la misma pieza de la imagen, con sus partes entrando animadas y luego saltando
export const DURACION_RESALTAR = 12 * FPS;
// "Guion completo" (src/video/Guion.tsx): dura según sus escenas (15 s; 10 s la cuenta regresiva o sin promos);
// "Video con clips" (src/clips/VideoClips.tsx): dura sus espacios (src/clips/guias.ts)
export const duracionVideo = (p: PiezaProps) =>
  p.plantilla === 'VideoClips' ? duracionClips(p.datos) : p.modo === 'guion' ? duracionGuion(p.datos, FPS, p.cuenta) : DURACION_RESALTAR;

// La música de fondo sintetizada (panel/musica.ts) de Resaltar y Guion completo: suena todo el video a 0.9. Fuera de un
// video no hay musicaAudio.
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
  if (props.plantilla === 'VideoClips') { // clips: su video es el de los clips, en cualquier modo (la música va adentro)
    return (
      <EnVideo.Provider value={true}>
        <VideoClipsVideo {...props} revisar={revisar} />
      </EnVideo.Provider>
    );
  }
  if (props.modo === 'guion') {
    return (
      <EnVideo.Provider value={true}>
        <Guion {...props} revisar={revisar} />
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
