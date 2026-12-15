import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import {Pieza, PiezaProps} from './Pieza';
import {FPS, Video, duracionVideo} from './video/Video';
import {Calendario, MEDIDAS, VideoGuardado, clinicaDelMes, idVideo, piezaDeVideo, piezasDelMes, propsDeVideo} from './lib/calendario';
import {Clinica} from './lib/clinica';
import clinicaJson from '@datos/clinica/clinica.json';
import {Portada, REDES} from './portadas/Portada';

const clinicaBase = clinicaJson as Clinica;

// Todos los meses de datos/meses aparecen solos en el estudio
const ctx = require.context('@datos/meses', true, /calendario\.json$/);
const meses = [...new Map(ctx.keys().map((k) => [ctx(k).mes, ctx(k) as Calendario])).values()].sort((a, b) =>
  a.mes.localeCompare(b.mes),
);
const ctxCapas = require.context('@datos/meses', true, /ajustes-video\/[^/]+\.json$/);
// Los videos creados en el panel (datos/meses/AAAA-MM/salida/videos/videos.json)
const ctxVideos = require.context('@datos/meses', true, /videos\.json$/);
const videosDe = (mes: string): VideoGuardado[] => {
  const k = ctxVideos.keys().find((x) => x.endsWith(`${mes}/salida/videos/videos.json`));
  return k ? Object.values(ctxVideos(k)) : [];
};

const ejemplo: PiezaProps = {
  plantilla: 'Promos',
  tema: 'marca',
  formato: 'estado',
  clinica: clinicaBase,
  datos: {titulo: 'Noviembre', promos: [{precio: '$15.00', texto: 'Limpieza dental'}]},
};

// En el estudio: cada mes con sus videos (por día) y sus imágenes (por semana). Los nombres solo aceptan
// letras sin tilde, números y guiones.
export const RemotionRoot: React.FC = () => (
  <>
    {meses.map((cal) => {
      const piezas = piezasDelMes(cal);
      const clinica = clinicaDelMes(clinicaBase, cal); // con el botón del mes
      // Con los datos de ahora del calendario, por día
      const videos = videosDe(cal.mes)
        .flatMap((v) => {
          const p = piezaDeVideo(cal, v.slug, v.formato);
          if (!p) return [];
          const {slug, modo, formato, fecha} = v;
          const nombre = `${slug}_${modo}_${formato}`;
          const ruta = `./${cal.mes}/ajustes-video/${nombre}.json`;
          const capas = ctxCapas.keys().includes(ruta) ? ctxCapas(ruta) : {};
          const archivo = `meses/${cal.mes}/salida/videos/${nombre}.mp4`;
          const edicion = {mes: cal.mes, slug, modo, formato, archivo, fecha};
          return [{p: {...p, props: {...propsDeVideo(cal, p, modo), capas, edicion}}, id: idVideo(cal.mes, p, slug, modo)}];
        })
        .sort((a, b) => a.id.localeCompare(b.id));
      return (
        <Folder key={cal.mes} name={cal.mes}>
          {videos.length ? (
            <Folder name="videos">
              {videos.map(({p, id}) => (
                <Composition
                  key={id}
                  id={id}
                  component={Video}
                  fps={FPS}
                  durationInFrames={duracionVideo({...p.props, clinica})}
                  {...MEDIDAS[p.formato]}
                  defaultProps={{...p.props, clinica}}
                />
              ))}
            </Folder>
          ) : null}
          <Folder name="imagenes">
            {[...new Set(piezas.map((p) => p.semana))].map((s) => (
              <Folder key={s} name={`semana-${s}`}>
                {piezas
                  .filter((p) => p.semana === s)
                  .map((p) => (
                    <Still
                      key={p.id}
                      id={`${cal.mes}-${p.id}`}
                      component={Pieza}
                      {...MEDIDAS[p.formato]}
                      defaultProps={{...p.props, clinica}}
                    />
                  ))}
              </Folder>
            ))}
          </Folder>
        </Folder>
      );
    })}

    {/* Composiciones genéricas: las usan el panel y el render, con los datos como inputProps */}
    <Folder name="motor">
      <Still id="Estado" component={Pieza} {...MEDIDAS.estado} defaultProps={ejemplo} />
      <Still
        id="Publicacion"
        component={Pieza}
        {...MEDIDAS.publicacion}
        defaultProps={{...ejemplo, formato: 'publicacion'}}
      />
      {/* Las portadas de las redes (src/portadas): las medidas salen de la red */}
      <Still
        id="Portada"
        component={Portada}
        width={REDES.facebook.width}
        height={REDES.facebook.height}
        defaultProps={{red: 'facebook' as const, clinica: clinicaBase}}
        calculateMetadata={({props}) => ({width: REDES[props.red].width, height: REDES[props.red].height})}
      />
      {/* Los videos del panel: las medidas salen del formato */}
      <Composition
        id="Video"
        component={Video}
        fps={FPS}
        durationInFrames={duracionVideo(ejemplo)}
        {...MEDIDAS.estado}
        defaultProps={ejemplo}
        calculateMetadata={({props}) => ({...MEDIDAS[props.formato], durationInFrames: duracionVideo(props)})}
      />
    </Folder>
  </>
);
