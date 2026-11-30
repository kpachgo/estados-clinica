import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Lienzo} from './componentes/Lienzo';
import {Revision} from './componentes/Revision';
import {temas} from './marca/temas';
import {cargarFuenteMarca} from './marca/fuentes';
import {Clinica, ProveedorClinica} from './lib/clinica';
import {Formato} from './lib/calendario';
import {PlantillaProps} from './plantillas/tipos';
import {Promos} from './plantillas/Promos';
import {PromosLateral} from './plantillas/PromosLateral';
import {PromosImpacto} from './plantillas/PromosImpacto';
import {PromosTarjetas} from './plantillas/PromosTarjetas';
import {PromosMinimal} from './plantillas/PromosMinimal';
import {PromosProtagonista} from './plantillas/PromosProtagonista';
import {Tip} from './plantillas/Tip';
import {AntesDespues} from './plantillas/AntesDespues';
import {Testimonio} from './plantillas/Testimonio';
import {Recordatorio} from './plantillas/Recordatorio';
import {Anuncio} from './plantillas/Anuncio';
import {Beneficio} from './plantillas/Beneficio';
import {Comparativo} from './plantillas/Comparativo';
import {Opciones} from './plantillas/Opciones';
import {Funcion} from './plantillas/Funcion';
import {Lista} from './plantillas/Lista';
import {Mosaico} from './plantillas/Mosaico';
import {Demo} from './plantillas/Demo';
import {Consejo} from './plantillas/Consejo';
import {Novedades} from './plantillas/Novedades';
import {Pregunta} from './plantillas/Pregunta';
import {VideoClipsPortada} from './clips/VideoClips'; // clips
import {PiezaContexto} from './estilos/estilo';
import {estiloDe} from './estilos';

// Para agregar una plantilla nueva: crea el archivo en /plantillas y regístrala aquí
export const plantillas: Record<string, React.FC<PlantillaProps>> = {
  Promos,
  PromosLateral,
  PromosImpacto,
  PromosTarjetas,
  PromosMinimal,
  PromosProtagonista,
  Tip,
  AntesDespues,
  Testimonio,
  Recordatorio,
  Anuncio,
  Beneficio,
  Comparativo,
  Opciones,
  Funcion,
  Lista,
  Mosaico,
  Demo,
  Consejo,
  Novedades,
  Pregunta,
  VideoClips: VideoClipsPortada, // clips
};

// Dibujan su propio fondo, foto, logo y pie: no van dentro del Lienzo
const MARCO_PROPIO = new Set(['PromosLateral', 'PromosImpacto', 'PromosTarjetas', 'PromosMinimal', 'PromosProtagonista', 'Beneficio', 'Comparativo', 'Opciones', 'Funcion', 'Lista', 'Mosaico', 'Demo', 'Consejo', 'Novedades', 'Pregunta', 'VideoClips']); // clips
// El contenido del mes: su marco lo pone el estilo (src/estilos)
const CONTENIDO = new Set(['Tip', 'AntesDespues', 'Testimonio', 'Recordatorio', 'Anuncio']);

export type PiezaProps = {
  plantilla: string;
  tema: string;
  formato: Formato;
  datos: Record<string, any>;
  clinica: Clinica;
  revisar?: boolean; // hoja de revisión del panel: marca los textos con problemas (nunca en lo que se publica)
  // Diseño de promo cuyo estilo usa el contenido del mes (el del mes, o el que se fijó en la pieza)
  estilo?: string;
  // Solo en videos (src/video/Video.tsx): el tipo (resaltar por defecto) y, en el guion de la cuenta regresiva, los días
  modo?: 'resaltar' | 'guion';
  cuenta?: number;
  guion?: Record<string, string>; // los textos del guion que cambió el usuario (src/video/escenas.ts)
  musicaAudio?: string; // música: ruta del WAV sintetizado (musica/<hash>.wav); la pone el servidor al grabar el video
};

export const Pieza: React.FC<PiezaProps> = ({plantilla, tema, formato, datos, clinica, revisar, estilo}) => {
  cargarFuenteMarca(clinica.fuente);
  const t = temas(clinica)[tema];
  const Plantilla = plantillas[plantilla];
  // Fallar en vez de exportar una imagen con un error
  if (!t) throw new Error(`El tema "${tema}" no existe. Temas: ${Object.keys(temas(clinica)).join(', ')}.`);
  if (!Plantilla)
    throw new Error(`La plantilla "${plantilla}" no existe. Plantillas: ${Object.keys(plantillas).join(', ')}.`);
  const compacto = formato === 'publicacion';
  const contenido = <Plantilla datos={datos} tema={t} compacto={compacto} />;

  return (
    <ProveedorClinica clinica={clinica}>
      <PiezaContexto.Provider value={{tema: t, compacto, formato, estilo: estiloDe(estilo)}}>
        {MARCO_PROPIO.has(plantilla) || CONTENIDO.has(plantilla) ? (
          <AbsoluteFill style={{color: t.texto, fontFamily: clinica.fuente}}>{contenido}</AbsoluteFill>
        ) : (
          <Lienzo
            tema={t}
            compacto={compacto}
            fuente={clinica.fuente}
            foto={datos.foto}
            fotoEstilo={datos.fotoEstilo}
            fotoPosicion={datos.fotoPosicion}
            fotoPosicionX={datos.fotoPosicionX}
            fotoZoom={datos.fotoZoom}
            decoraciones={datos.decoraciones}
          >
            {contenido}
          </Lienzo>
        )}
      </PiezaContexto.Provider>
      {revisar ? <Revision formato={formato} /> : null}
    </ProveedorClinica>
  );
};
