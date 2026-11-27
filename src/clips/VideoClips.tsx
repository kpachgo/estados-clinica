import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {PiezaProps} from '../Pieza';
import {PlantillaProps} from '../plantillas/tipos';
import {ProveedorClinica, useClinica} from '../lib/clinica';
import {cargarFuenteMarca, FUENTE_GRUESA} from '../marca/fuentes';
import {Parte} from '../video/animacion';
import {Revision} from '../componentes/Revision';
import {Boton, Contacto, Fondo, Logo, Modo, partesResaltadas, sinMarcas, Titulo} from '../software/piezas';
import {configurarRubro, textoRubro} from '../lib/rubros';
import {tamTexto} from '../estilos/estilo';
import {ClipRepartido, DatosVideoClips, EspacioEnCuadros, FPS_CLIPS, TRANSICION, espaciosDe, listaDeClips, programarNarracion, repartirClips, VideoClip} from './guias';

// "Video con clips" en 3 pistas independientes:
//  1. Video: una lista ordenada de clips que llena TODO el video (incluido el cierre), repartida y recortada sola.
//  2. Textos: el texto de cada espacio, en sus segundos de siempre (sin cambios).
//  3. Narrador: una pista libre en el tiempo GLOBAL del video (programarNarracion): cada frase suena entera y, si es
//     larga, empuja a la siguiente en vez de cortarse al terminar su espacio.
// El cierre deja el video corriendo detrás y le pone encima una capa oscura con el logo, el titular, el botón y el contacto.

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const modoDe = (datos: DatosVideoClips): Modo => (datos.fondo === 'claro' ? 'claro' : 'noche');

// El volumen de la música en el video (no va en el WAV: el nivel se normaliza al generarla). Se ajustan probando.
const VOL_MUSICA = 0.9; // 'normal' (por defecto; lo pidió el usuario)
const VOL_MUSICA_BAJA = 0.45; // 'baja'
const VOL_NARRADOR = 0.85; // la voz del narrador

// Las ventanas (en cuadros GLOBALES del video) en que suena el narrador: salen de la programación del narrador
// (programarNarracion en guias.ts), la misma pista libre que nunca corta una frase.
type Ventana = {inicio: number; fin: number};

// El volumen de un clip en un cuadro global: 1 normalmente; mientras suena cualquier narración, 'bajo' = 0.2,
// 'normal' = 1 y 'mudo' = 0 siempre, con una rampa de 0.2 s para que no salte.
const volumenDe = (sonido: 'normal' | 'bajo' | 'mudo', global: number, ventanas: Ventana[]): number => {
  if (sonido === 'mudo') return 0;
  const objetivo = sonido === 'normal' ? 1 : 0.2;
  const rampa = Math.round(0.2 * FPS_CLIPS);
  let vol = 1;
  for (const w of ventanas) {
    let v = 1;
    if (global >= w.inicio && global <= w.fin + rampa) {
      if (global < w.inicio + rampa) v = 1 - (1 - objetivo) * ((global - w.inicio) / rampa);
      else if (global > w.fin) v = objetivo + (1 - objetivo) * ((global - w.fin) / rampa);
      else v = objetivo;
    }
    vol = Math.min(vol, v);
  }
  return vol;
};

// Un clip a pantalla completa (cover), para la portada: sin sonido. Una veladura suave arriba y abajo para que el texto
// y el logo se lean sobre cualquier clip. Sin clip, el fondo de la marca.
const Clip: React.FC<{clip?: VideoClip; modo: Modo}> = ({clip, modo}) => {
  if (!clip?.clip) return <Fondo modo={modo} />;
  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile(clip.clip)}
        startFrom={Math.round((clip.desde ?? 0) * FPS_CLIPS)}
        style={{width: '100%', height: '100%', objectFit: 'cover'}}
      />
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(8,15,30,0.45) 0%, transparent 22%, transparent 78%, rgba(8,15,30,0.45) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

// Un clip de la pista de video, con su sonido (o el volumen que deja el narrador). El volumen se calcula con el tiempo
// GLOBAL del video (inicioC + cuadro), no con el del espacio, porque los clips ya no van pegados a los espacios.
const ClipVideo: React.FC<{rc: ClipRepartido; sonido: 'normal' | 'bajo' | 'mudo'; ventanas: Ventana[]}> = ({rc, sonido, ventanas}) => {
  const f = useCurrentFrame();
  const vol = volumenDe(sonido, rc.inicioC + f, ventanas);
  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile(rc.clip)}
        startFrom={rc.desdeC}
        volume={vol}
        style={{width: '100%', height: '100%', objectFit: 'cover'}}
      />
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(8,15,30,0.45) 0%, transparent 22%, transparent 78%, rgba(8,15,30,0.45) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

// El texto encima del clip, en blanco con el *x* en el color de la marca, sobre una banda oscura degradada. Respeta la
// zona segura de la historia (250–1670) y el ancho máximo (940 px).
const TextoClip: React.FC<{texto: string; posicion: 'arriba' | 'abajo'; compacto: boolean; nombre: string; en: number}> = ({
  texto,
  posicion,
  compacto,
  nombre,
  en,
}) => {
  const c = useClinica().colores;
  const tam = tamTexto(sinMarcas(texto), compacto ? 76 : 90, 840, 0.62, 3);
  const borde = compacto ? 0 : 250; // la historia deja 250 px libres arriba y abajo
  const arriba = posicion === 'arriba';
  return (
    <Parte nombre={nombre} en={en} como="sube">
      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          top: arriba ? borde + 30 : undefined,
          bottom: arriba ? undefined : borde + 30,
          display: 'flex',
          justifyContent: 'center',
          alignItems: arriba ? 'flex-start' : 'flex-end',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(180deg, rgba(8,15,30,0.62) 0%, rgba(8,15,30,0.34) 100%)',
            borderRadius: 26,
            padding: `${tam * 0.4}px ${tam * 0.7}px`,
            maxWidth: 940,
            fontFamily: FUENTE_GRUESA,
            fontWeight: 800,
            fontSize: tam,
            lineHeight: 1.12,
            letterSpacing: '-0.02em',
            textAlign: 'center',
            color: '#ffffff',
            textShadow: '0 2px 14px rgba(0,0,0,0.55)',
          }}
        >
          {partesResaltadas(texto).map((p, i) => (
            <span key={i} style={p.tipo === 'color' ? {color: c.acento} : undefined}>
              {p.texto}
            </span>
          ))}
        </div>
      </div>
    </Parte>
  );
};

// El cierre de la marca: si hay video detrás, el video sigue y una capa oscura (el azul noche de la marca, ~75 %) se
// funde encima; si no lo hay, queda el fondo de la marca. El logo, el titular, el botón y el contacto entran con sus
// <Parte>. Con video detrás, se dibujan en modo noche (fondo oscuro).
const Cierre: React.FC<{datos: DatosVideoClips; modo: Modo; compacto: boolean; hayVideo: boolean}> = ({datos, modo, compacto, hayVideo}) => {
  const clinica = useClinica();
  const {colores: c} = clinica;
  const rubro = configurarRubro(clinica);
  const f = useCurrentFrame();
  const t = Math.round(TRANSICION * FPS_CLIPS);
  const velo = interpolate(f, [0, t], [0, 1], clamp);
  const s = compacto
    ? {logo: 460, titulo: 62, boton: 44, contacto: 28, gap: 26}
    : {logo: 600, titulo: 74, boton: 50, contacto: 32, gap: 30};
  const titulo = datos.cierreTitulo ?? textoRubro(rubro.videoClipsTitulo, clinica);
  const cta = datos.cta ?? textoRubro(rubro.videoClipsCta, clinica);
  const m = hayVideo ? 'noche' : modo;
  return (
    <AbsoluteFill>
      {hayVideo ? <AbsoluteFill style={{background: `linear-gradient(180deg, ${c.oscuro}f0 0%, ${c.oscuro}c0 100%)`, opacity: velo}} /> : null}
      <AbsoluteFill
        style={{
          padding: compacto ? '60px 70px' : '250px 70px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: s.gap,
        }}
      >
        <Parte nombre="Logo" en={0.15} como="rebote">
          <Img src={staticFile(`clinica/logo-${m === 'noche' ? 'blanco' : 'color'}.png`)} style={{width: s.logo, display: 'block'}} />
        </Parte>
        <Titulo texto={titulo} modo={m} max={s.titulo} ancho={940} lineas={2} centrado en={0.5} como="sube" />
        <Boton
          texto={cta}
          modo={m}
          tam={Math.min(s.boton, tamTexto(cta, s.boton, 940, 0.6, 2))}
          en={0.9}
          como="sube"
          style={{whiteSpace: 'normal', textAlign: 'center', maxWidth: 940, lineHeight: 1.15}}
        />
        <Contacto modo={m} tam={s.contacto} centrado en={1.3} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// El fundido cruzado (0.4 s): el que sale se queda al 100 % y el que entra aparece encima de 0 a 1, así en ningún
// cuadro se ve negro. El primero entra ya visible y nadie se va: cada capa queda cubierta por la que entra después.
const Fundido: React.FC<{primero: boolean; children: React.ReactNode}> = ({primero, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = Math.round(TRANSICION * fps);
  const entrar = primero ? 1 : interpolate(f, [0, t], [0, 1], clamp);
  return <AbsoluteFill style={{opacity: entrar}}>{children}</AbsoluteFill>;
};

// La pista de textos de un espacio (sin el clip ni la voz: el clip va en la pista de video y la voz en su pista libre).
const EspacioTexto: React.FC<{esp: EspacioEnCuadros; datos: DatosVideoClips; compacto: boolean}> = ({esp, datos, compacto}) => {
  const clip = datos.clips?.[esp.clave];
  return (
    <>
      {clip?.texto ? (
        <TextoClip texto={clip.texto} posicion={clip.posicion ?? 'abajo'} compacto={compacto} nombre={`${esp.nombre} · texto`} en={0.2} />
      ) : null}
    </>
  );
};

// El video completo: las 3 pistas. El fondo de la marca va debajo de todo y rellena los huecos que dejan los clips
// (faltan); los textos van en sus espacios y el narrador en su pista libre; el cierre, encima, con su capa oscura.
export const VideoClipsVideo: React.FC<PiezaProps> = ({formato, datos, clinica, revisar}) => {
  cargarFuenteMarca(clinica.fuente);
  const compacto = formato === 'publicacion';
  const modo = modoDe(datos);
  const espacios = espaciosDe(datos);
  const reparto = repartirClips(datos);
  const sonido = datos.sonidoClip ?? 'bajo';
  const {fps, durationInFrames} = useVideoConfig();
  const narracion = programarNarracion(datos, fps); // la pista libre del narrador (nunca se corta una frase)
  const ventanas: Ventana[] = narracion.frases.map((fr) => ({inicio: fr.inicioC, fin: fr.inicioC + fr.durC}));
  const cierre = espacios[espacios.length - 1];
  const hayVideo = reparto.faltanC < Math.round(4 * FPS_CLIPS); // el cierre dura 4 s: si faltan menos, el video llega
  const musica = datos.musica ?? 'normal';
  return (
    <ProveedorClinica clinica={clinica}>
      <AbsoluteFill style={{fontFamily: clinica.fuente}}>
        <Fondo modo={modo} />
        {datos.musicaAudio && musica !== 'no' ? (
          <Sequence name="Música" from={0} durationInFrames={durationInFrames} layout="none">
            <Audio src={staticFile(datos.musicaAudio)} volume={musica === 'normal' ? VOL_MUSICA : VOL_MUSICA_BAJA} />
          </Sequence>
        ) : null}
        {reparto.clips.map((rc, i) => (
          <Sequence key={`${rc.clip}-${i}`} from={rc.inicioC} durationInFrames={rc.durC} layout="none">
            <Fundido primero={i === 0}>
              <ClipVideo rc={rc} sonido={sonido} ventanas={ventanas} />
            </Fundido>
          </Sequence>
        ))}
        {narracion.frases.map((fr, i) => {
          // Si la narración total no cabe (sobraC > 0), la última frase se corta al final del video; es solo un respaldo,
          // porque el servidor ya alarga el cierre o detiene con un mensaje antes de grabar (solo pasa si se generó sin
          // pasar por el servidor).
          const ultima = i === narracion.frases.length - 1 && narracion.sobraC > 0;
          const durC = ultima ? Math.min(fr.durC, durationInFrames - fr.inicioC) : fr.durC;
          if (durC <= 0) return null;
          return (
            <Sequence key={`narracion-${fr.clave}`} name={`${fr.clave} · narración`} from={fr.inicioC} durationInFrames={durC} layout="none">
              <Audio src={staticFile(fr.audio)} volume={VOL_NARRADOR} />
            </Sequence>
          );
        })}
        {espacios.filter((e) => e.clave !== 'cierre').map((esp, i) => (
          <Sequence key={esp.clave} name={esp.nombre} from={esp.inicio} durationInFrames={esp.dur} layout="none">
            <Fundido primero={i === 0}>
              <EspacioTexto esp={esp} datos={datos} compacto={compacto} />
            </Fundido>
          </Sequence>
        ))}
        <Sequence key={cierre.clave} name={cierre.nombre} from={cierre.inicio} durationInFrames={cierre.dur} layout="none">
          <Cierre datos={datos} modo={modo} compacto={compacto} hayVideo={hayVideo} />
        </Sequence>
      </AbsoluteFill>
      {revisar ? <Revision formato={formato} /> : null}
    </ProveedorClinica>
  );
};

// La imagen fija de la pieza (el calendario, la vista previa y el PNG): el primer clip (o el fondo si no hay), con su
// texto ya puesto y el logo pequeño arriba.
export const VideoClipsPortada: React.FC<PlantillaProps> = ({datos, compacto}) => {
  const modo = modoDe(datos);
  const gancho = espaciosDe(datos)[0];
  const texto = datos.clips?.[gancho.clave];
  const primer = listaDeClips(datos)[0];
  return (
    <AbsoluteFill>
      <Clip clip={primer} modo={modo} />
      {texto?.texto ? <TextoClip texto={texto.texto} posicion={texto.posicion ?? 'abajo'} compacto={compacto} nombre="Gancho · texto" en={0} /> : null}
      <div style={{position: 'absolute', top: compacto ? 56 : 60, left: 70}}>
        <Logo modo={modo} ancho={compacto ? 260 : 300} />
      </div>
    </AbsoluteFill>
  );
};
