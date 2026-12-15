import {EscenaVideo, filaEscena} from './capas';
import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {PiezaProps} from '../Pieza';
import {temas} from '../marca/temas';
import {cargarFuenteMarca} from '../marca/fuentes';
import {ProveedorClinica, useClinica} from '../lib/clinica';
import {PiezaContexto, usePieza} from '../estilos/estilo';
import {estiloDe} from '../estilos';
import {Promo, leerPromos} from '../lib/promos';
import {ClaveEscena, MAX_LISTA, cuadrosDe, escenasDe, textosGuion} from './escenas';
import {Encajar} from '../componentes/Encajar';
import {Icono} from '../componentes/Iconos';
import {Revision} from '../componentes/Revision';
import {Como, Parte, SinPartes} from './animacion';

// "Guion completo": un comercial corto por escenas, armado solo con los datos de la pieza y con las piezas del estilo
// de su diseño (src/estilos): el fondo, la foto y el pie los pone el Marco; las escenas van en su columna.
// Receta de CONTEXTO_VIDEOS.md: gancho → la promo (o la lista) → el precio (o la promo destacada) → cierre.
// Las escenas y sus textos están en ./escenas: `guion` trae los textos que cambió el usuario ("" = ese texto no sale).

export {MAX_LISTA, cuadrosDe, duracionGuion, escenasDe} from './escenas';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const largo = (t: string) => Math.max(1, ...t.split(/\s+/).map((x) => x.length));
// El precio grande en una sola línea: "CERO PRIMA" baja de tamaño en vez de partirse en dos líneas enormes
const tamPrecio = (precio: string) => Math.min(260, 900 / (Math.max(precio.length, 1) * 0.8));
// Un nombre largo en el resalte (que tiene un tamaño fijo) se achica, para no tapar la foto con tres líneas
const Achicar: React.FC<{texto: string; children: React.ReactNode}> = ({texto, children}) => (
  <div style={{zoom: Math.min(1, Math.max(0.6, 30 / Math.max(texto.length, 1)))}}>{children}</div>
);

// Una escena: aparece en 8 cuadros y se va en los últimos 9 (el primer y el último cuadro del video quedan sin texto,
// así empata si se repite). Su texto se achica si no cabe (Encajar). Con foto, el texto va abajo, donde la foto ya se fundió.
const Escena: React.FC<{dur: number; abajo: boolean; centrado?: boolean; children: React.ReactNode}> = ({dur, abajo, centrado = true, children}) => {
  const f = useCurrentFrame();
  const {compacto} = usePieza();
  return (
    <AbsoluteFill showInTimeline={false} style={{opacity: interpolate(f, [0, 8, dur - 9, dur - 1], [0, 1, 1, 0], clamp)}}>
      <Encajar
        style={{position: 'absolute', inset: 0}}
        interior={{
          justifyContent: abajo ? 'flex-end' : 'center',
          alignItems: centrado ? 'center' : 'stretch',
          textAlign: centrado ? 'center' : 'left',
          gap: compacto ? 18 : 26,
        }}
      >
        {children}
      </Encajar>
    </AbsoluteFill>
  );
};

// Un elemento de la escena que entra a los `en` segundos de empezada (sube, aparece o rebota)
const Entra: React.FC<{nombre: string; en: number; como?: Como; saltos?: number[]; style?: React.CSSProperties; children: React.ReactNode}> = ({
  nombre,
  en,
  como = 'sube',
  saltos,
  style,
  children,
}) => (
  <Parte nombre={nombre} en={en} como={como} saltos={saltos}>
    <div style={style}>{children}</div>
  </Parte>
);

// La lista: entra fila por fila y después cada promo se ilumina por turnos (crece un poco y las demás bajan de luz)
const Lista: React.FC<{promos: Promo[]; dur: number}> = ({promos, dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {tema, compacto, estilo} = usePieza();
  const filas = promos.slice(0, MAX_LISTA);
  const mas = promos.length - filas.length;
  const k = filas.length;
  const desde = 0.4 + k * 0.35 + 0.5; // cuando ya entraron todas
  const cada = Math.min(1.5, (dur / fps - desde - 0.5) / k);
  const s = (compacto ? 0.85 : 1) * (k > 3 ? 0.9 : 1);
  return (
    <>
      {filas.map((p, i) => {
        const ini = (desde + i * cada) * fps;
        const foco = interpolate(f, [ini, ini + 5, ini + cada * fps - 5, ini + cada * fps], [0, 1, 1, 0], clamp);
        const turnos = f >= desde * fps && f < (desde + k * cada) * fps;
        return (
          <Entra
            key={i}
            nombre={`Promo ${i + 1}`}
            en={0.4 + i * 0.35}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 26 * s,
              padding: `${12 * s}px 0`,
              borderBottom: i < k - 1 || mas ? `2px solid color-mix(in srgb, ${estilo.detalle(tema)} 25%, transparent)` : 'none',
              opacity: turnos ? 0.45 + 0.55 * foco : 1,
              transform: `translateX(${14 * foco}px) scale(${1 + 0.04 * foco})`,
              transformOrigin: 'left center',
            }}
          >
            <div
              style={{
                flexShrink: 0,
                width: 250 * s,
                // Un precio en texto ("CERO PRIMA") se parte por palabras: la letra sale de la más larga
                fontSize: 62 * s * Math.min(1, 6 / largo(p.precio)),
                fontWeight: 800,
                lineHeight: 1.05,
                color: estilo.detalle(tema),
              }}
            >
              {p.precio}
            </div>
            <div style={{minWidth: 0, lineHeight: 1.15}}>
              <div style={{fontSize: 44 * s, fontWeight: 700}}>{p.texto}</div>
              {p.detalle ? <div style={{fontSize: 28 * s, fontWeight: 500, opacity: 0.8, marginTop: 4}}>{p.detalle}</div> : null}
            </div>
          </Entra>
        );
      })}
      {mas ? (
        <Entra nombre="Más promos" en={0.4 + k * 0.35} como="aparece" style={{fontSize: 32 * s, fontWeight: 700, paddingTop: 6}}>
          + {mas} {mas === 1 ? 'promoción más' : 'promociones más'}
        </Entra>
      ) : null}
    </>
  );
};

const Contenido: React.FC<{datos: Record<string, any>; cuenta?: number; guion?: Record<string, string>}> = ({datos, cuenta, guion}) => {
  const {fps, durationInFrames: duracion} = useVideoConfig();
  const c = useClinica();
  const {tema, compacto, estilo: E} = usePieza();
  const promos = leerPromos(datos);
  const T = textosGuion(datos, c, cuenta, guion);
  const abajo = Boolean(datos.foto);
  const chico = compacto ? 24 : 28;
  // Un texto vacío no sale (ni su espacio)
  const si = (clave: string, el: (texto: string) => React.ReactNode) => (T[clave] ? el(T[clave]) : null);

  const escena = (clave: ClaveEscena, dur: number): React.ReactNode => {
    switch (clave) {
      case 'gancho':
        return (
          <Escena dur={dur} abajo={abajo}>
            {si('gancho.etiqueta', (t) => (
              <Entra nombre="Mes" en={0.15} como="aparece">
                <E.Etiqueta>{t}</E.Etiqueta>
              </Entra>
            ))}
            {si('gancho.titulo', (t) => (
              <Entra nombre="Encabezado" en={0.35} como="rebote">
                <E.Titulo tam={170}>{t}</E.Titulo>
              </Entra>
            ))}
            {si('gancho.frase', (t) => (
              <Entra nombre="Frase" en={0.8}>
                <E.Texto>{t}</E.Texto>
              </Entra>
            ))}
          </Escena>
        );
      case 'promo':
        return (
          <Escena dur={dur} abajo={abajo}>
            {si('promo.nombre', (t) => (
              <Entra nombre="Nombre de la promo" en={0.2}>
                <E.Titulo tam={130}>{t}</E.Titulo>
              </Entra>
            ))}
            {si('promo.detalle', (t) => (
              <Entra nombre="Detalle" en={0.7}>
                <E.Resalte>{t}</E.Resalte>
              </Entra>
            ))}
          </Escena>
        );
      case 'precio':
        return (
          <Escena dur={dur} abajo={abajo}>
            {si('precio.precio', (t) => (
              <Entra nombre="Precio" en={0.3} como="rebote">
                <E.Titulo tam={tamPrecio(t)}>{t}</E.Titulo>
              </Entra>
            ))}
            {si('precio.nombre', (t) => (
              <Entra nombre="Nombre de la promo" en={0.8}>
                <Achicar texto={t}>
                  <E.Resalte>{t}</E.Resalte>
                </Achicar>
              </Entra>
            ))}
            <Entra nombre="Restricciones" en={1.4} como="aparece" style={{fontSize: chico, opacity: 0.75}}>
              * {c.restricciones}
            </Entra>
          </Escena>
        );
      case 'estrella':
        return (
          <Escena dur={dur} abajo={abajo}>
            {si('estrella.etiqueta', (t) => (
              <Entra nombre="Etiqueta" en={0.1} como="aparece">
                <E.Etiqueta>{t}</E.Etiqueta>
              </Entra>
            ))}
            {si('estrella.nombre', (t) => (
              <Entra nombre="Nombre de la promo" en={0.3}>
                <Achicar texto={t}>
                  <E.Resalte>{t}</E.Resalte>
                </Achicar>
              </Entra>
            ))}
            {si('estrella.precio', (t) => (
              <Entra nombre="Precio" en={0.7} como="rebote">
                <E.Titulo tam={tamPrecio(t)}>{t}</E.Titulo>
              </Entra>
            ))}
            {si('estrella.detalle', (t) => (
              <Entra nombre="Detalle" en={1.1}>
                <E.Texto tam={compacto ? 32 : 38}>{t}</E.Texto>
              </Entra>
            ))}
            <Entra nombre="Restricciones" en={1.4} como="aparece" style={{fontSize: chico, opacity: 0.75}}>
              * {c.restricciones}
            </Entra>
          </Escena>
        );
      case 'lista':
        return (
          <Escena dur={dur} abajo={abajo} centrado={false}>
            {si('lista.etiqueta', (t) => (
              <Entra nombre="Encabezado" en={0.1} como="aparece" style={{alignSelf: 'flex-start'}}>
                <E.Etiqueta>{t}</E.Etiqueta>
              </Entra>
            ))}
            <Lista promos={promos} dur={dur} />
          </Escena>
        );
      case 'cuenta':
        return (
          <Escena dur={dur} abajo={abajo}>
            {cuenta === 1 ? (
              si('cuenta.titulo', (t) => (
                <Entra nombre="Último día" en={0.2} como="rebote">
                  <E.Titulo tam={190}>{t}</E.Titulo>
                </Entra>
              ))
            ) : (
              <>
                {si('cuenta.arriba', (t) => (
                  <Entra nombre="Quedan" en={0.15} como="aparece">
                    <E.Resalte>{t}</E.Resalte>
                  </Entra>
                ))}
                {si('cuenta.numero', (t) => (
                  <Entra nombre="Número" en={0.35} como="rebote">
                    <E.Titulo tam={Math.min(340, tamPrecio(t))}>{t}</E.Titulo>
                  </Entra>
                ))}
                {si('cuenta.abajo', (t) => (
                  <Entra nombre="Días" en={0.6} como="aparece">
                    <E.Resalte>{t}</E.Resalte>
                  </Entra>
                ))}
              </>
            )}
            {si('cuenta.texto', (t) => (
              <Entra nombre="Mes" en={0.9}>
                <E.Texto>{t}</E.Texto>
              </Entra>
            ))}
          </Escena>
        );
      case 'cierre':
        return (
          <Escena dur={dur} abajo={abajo}>
            {si('cierre.titulo', (t) => (
              <Entra nombre="Título del cierre" en={0.2} como="rebote">
                <E.Titulo tam={140}>{t}</E.Titulo>
              </Entra>
            ))}
            {datos.agenda !== false ? (
              <Entra nombre="WhatsApp" en={0.6} saltos={[(dur / fps) * 0.6]}>
                <E.Resalte>
                  <span style={{display: 'inline-flex', alignItems: 'center', gap: 16}}>
                    <Icono nombre="whatsapp" tam={compacto ? 52 : 62} color={E.detalle(tema)} />
                    {c.whatsapp}
                  </span>
                </E.Resalte>
              </Entra>
            ) : (
              <Entra nombre="Dirección" en={0.6}>
                <E.Texto>{c.direccion}</E.Texto>
              </Entra>
            )}
          </Escena>
        );
    }
  };

  return (
    <>
      {cuadrosDe(escenasDe(datos, cuenta), fps).map((x, i) => (
        <Sequence key={x.clave} name={`${i + 1} · ${x.nombre}`} from={x.desde} durationInFrames={x.dur} {...filaEscena(x.nombre, x.desde, x.dur, duracion)}>
          <EscenaVideo.Provider value={x.nombre}>{escena(x.clave, x.dur)}</EscenaVideo.Provider>
        </Sequence>
      ))}
    </>
  );
};

// El video entero: el Marco del estilo (fondo, foto, logo, pie) y las escenas en su columna.
// Con props.revisar lleva las marcas de la revisión (npm run revisar-guion), nunca en lo que se publica.
export const Guion: React.FC<PiezaProps> = ({plantilla, tema, formato, datos, clinica, revisar, estilo, cuenta, guion}) => {
  cargarFuenteMarca(clinica.fuente);
  const t = temas(clinica)[tema];
  if (!t) throw new Error(`El tema "${tema}" no existe. Temas: ${Object.keys(temas(clinica)).join(', ')}.`);
  // Una variación usa el estilo de su diseño (puede no ser el del mes); el contenido, el que se le pasa
  const E = estiloDe(plantilla.startsWith('Promos') ? plantilla : estilo);
  return (
    <ProveedorClinica clinica={clinica}>
      <PiezaContexto.Provider value={{tema: t, compacto: formato === 'publicacion', formato, estilo: E}}>
        <AbsoluteFill showInTimeline={false} style={{color: t.texto, fontFamily: clinica.fuente}}>
          {/* El marco queda fijo (sus partes de "Resaltar" no se animan; la foto sí se aleja) */}
          <SinPartes.Provider value={true}>
            <E.Marco datos={datos} lleno>
              {/* Las escenas se apilan en todo el espacio de la columna: cada una se acomoda sola */}
              <div style={{flex: 1, alignSelf: 'stretch', position: 'relative'}}>
                <SinPartes.Provider value={false}>
                  <Contenido datos={datos} cuenta={cuenta} guion={guion} />
                </SinPartes.Provider>
              </div>
            </E.Marco>
          </SinPartes.Provider>
        </AbsoluteFill>
      </PiezaContexto.Provider>
      {revisar ? <Revision formato={formato} /> : null}
    </ProveedorClinica>
  );
};
