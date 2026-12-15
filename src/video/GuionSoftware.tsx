import {EscenaVideo, filaEscena} from './capas';
import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {PiezaProps} from '../Pieza';
import {cargarFuenteMarca, FUENTE_GRUESA} from '../marca/fuentes';
import {ProveedorClinica} from '../lib/clinica';
import {Decoraciones} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Icono} from '../componentes/Iconos';
import {Revision} from '../componentes/Revision';
import {tamTexto} from '../estilos/estilo';
import {ClaveEscena, cuadrosDe, escenasDe, textosGuion} from './escenas';
import {Como, Parte, SinPartes} from './animacion';
import {
  Boton,
  Contacto,
  Etiqueta,
  Fondo,
  Foto,
  Laptop,
  Logo,
  Modo,
  Tarjeta,
  Texto,
  Titulo,
  Vista,
  partesResaltadas,
} from '../software/piezas';
import {TARJETAS} from '../plantillas/Beneficio';
import {TextoConsejo} from '../plantillas/Consejo';

// "Guion completo" para las plantillas de software: dolor → beneficio → oferta → botón (Consejo: consejo → cierre,
// no vende). Igual que Guion.tsx, pero armado con las piezas de src/software/piezas.tsx, no con los estilos de las
// promos. Cada escena aparece en 8 cuadros y se va en los últimos 9 (el primer y el último cuadro quedan sin texto);
// sus elementos entran con <Parte> en segundos desde que empieza la escena. Los textos vienen de ./escenas (con la
// plantilla), así el editor del panel muestra y guarda los mismos campos.

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Una escena: aparece en 8 cuadros y se va en los últimos 9. Su contenido se achica si no cabe (Encajar).
const Escena: React.FC<{dur: number; compacto: boolean; centrado?: boolean; children: React.ReactNode}> = ({
  dur,
  compacto,
  centrado = true,
  children,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: interpolate(f, [0, 8, dur - 9, dur - 1], [0, 1, 1, 0], clamp)}}>
      <Encajar
        style={{position: 'absolute', inset: 0}}
        interior={{
          justifyContent: 'center',
          alignItems: centrado ? 'center' : 'stretch',
          textAlign: centrado ? 'center' : 'left',
          gap: compacto ? 18 : 24,
        }}
        minimo={0.5}
      >
        {children}
      </Encajar>
    </AbsoluteFill>
  );
};

// Un elemento sin <Parte> propio (la laptop, el título del dolor…) entra a los `en` segundos de empezada la escena
const Entra: React.FC<{nombre: string; en: number; como?: Como; children: React.ReactElement}> = ({nombre, en, como = 'sube', children}) => (
  <Parte nombre={nombre} en={en} como={como}>
    {children}
  </Parte>
);

export const GuionSoftware: React.FC<PiezaProps> = ({plantilla, formato, datos, clinica, revisar, guion}) => {
  cargarFuenteMarca(clinica.fuente);
  const compacto = formato === 'publicacion';
  const consejo = plantilla === 'Consejo';
  const novedad = plantilla === 'Novedades';
  // Como en sus plantillas: Consejo y Demo van por defecto sobre el fondo noche; los demás, sobre el claro
  const modo: Modo =
    consejo || plantilla === 'Demo' ? (datos.fondo === 'claro' ? 'claro' : 'noche') : datos.fondo === 'noche' ? 'noche' : 'claro';
  // Aquí no hay <ProveedorClinica> todavía (va en el return), así que los colores salen del prop, como en useColores
  const noche = modo === 'noche';
  const c = clinica.colores;
  const k = {
    principal: c.principal,
    oscuro: c.oscuro,
    acento: c.acento,
    titulo: noche ? '#ffffff' : c.oscuro,
    resalte: noche ? c.acento : c.principal,
    texto: noche ? 'rgba(255,255,255,0.78)' : '#4b5b74',
    tarjeta: '#ffffff',
    sombra: noche ? '0 24px 60px rgba(0,0,0,0.45)' : '0 24px 60px rgba(11,30,64,0.16)',
  };
  const vista: Vista = datos.pantalla in TARJETAS ? datos.pantalla : 'agenda';
  // [] = ninguna; cada tarjeta sin título usa la automática de su pantalla (igual que Beneficio)
  const tarjetas = datos.tarjetas?.length === 0 ? [] : [0, 1].map((i) => (datos.tarjetas?.[i]?.titulo ? datos.tarjetas[i] : TARJETAS[vista][i]));
  const foto = Boolean(datos.foto);
  // Publicación 1080×1350; historia 1080×1920 con 250 px libres arriba y abajo (los tapa Instagram)
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, titulo: 80, texto: 28, tarjeta: 26, numero: 150, boton: 38, contacto: 26, laptop: 760, foto: 430, gap: 20, dolorCirculo: 140, dolorMin: 50, ofertaCirculo: 160, ofertaMin: 46, ofertaHasta: 24, logoGrande: 520, botonCierre: 48, contactoCierre: 34}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, titulo: 90, texto: 32, tarjeta: 30, numero: 190, boton: 44, contacto: 28, laptop: 820, foto: 600, gap: 22, dolorCirculo: 170, dolorMin: 60, ofertaCirculo: 200, ofertaMin: 54, ofertaHasta: 28, logoGrande: 600, botonCierre: 55, contactoCierre: 36};
  const apagado = modo === 'noche' ? 'rgba(255,255,255,0.72)' : '#7a8aa2';

  // El cierre funde el logo fijo de arriba (solo opacity por cuadro) y muestra el logo grande al centro
  const {fps} = useVideoConfig();
  const f = useCurrentFrame();
  const cierreDesde = cuadrosDe(escenasDe(datos, undefined, plantilla), fps).find((x) => x.clave === 'cierre')?.desde ?? 0;
  const logoSeVa = interpolate(f, [cierreDesde, cierreDesde + Math.round(0.7 * fps)], [1, 0], clamp);

  const Contenido: React.FC<{datos: Record<string, any>; guion?: Record<string, string>}> = ({datos, guion}) => {
    const {fps, durationInFrames: duracion} = useVideoConfig();
    const T = textosGuion(datos, clinica, undefined, guion, plantilla);
    // Un texto vacío no sale (ni su espacio)
    const si = (clave: string, el: (texto: string) => React.ReactNode) => (T[clave] ? el(T[clave]) : null);

    // Las dos tarjetas flotantes junto a la laptop o la foto, entrando una detrás de otra
    const tarjetasDe = (tam: number) => (
      <>
        {tarjetas[0] ? <Tarjeta {...tarjetas[0]} modo={modo} tam={tam} fila={0} en={1.6} style={{position: 'absolute', right: 0, top: '6%'}} /> : null}
        {tarjetas[1] ? (
          <Tarjeta {...tarjetas[1]} modo={modo} tam={tam} fila={1} en={2} style={{position: 'absolute', right: compacto ? 30 : 0, bottom: '8%'}} />
        ) : null}
      </>
    );

    const escena = (clave: ClaveEscena, dur: number): React.ReactNode => {
      switch (clave) {
        case 'dolor':
          return (
            <Escena dur={dur} compacto={compacto}>
              {si('dolor.titulo', () => (
                <Entra nombre="Problema" en={0.15} como="rebote">
                  <div
                    style={{
                      width: s.dolorCirculo,
                      height: s.dolorCirculo,
                      borderRadius: '50%',
                      border: `3px solid ${apagado}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icono nombre="cruz" tam={s.dolorCirculo * 0.5} color={apagado} grosor={2.6} />
                  </div>
                </Entra>
              ))}
              {si('dolor.titulo', (t) => (
                <Entra nombre="Título del problema" en={0.5} como="sube">
                  <div
                    style={{
                      width: '100%',
                      fontFamily: FUENTE_GRUESA,
                      fontWeight: 800,
                      fontSize: Math.max(s.dolorMin, tamTexto(t, compacto ? 92 : 112, 940, 0.64, 5)),
                      lineHeight: 1.08,
                      letterSpacing: '-0.02em',
                      color: apagado,
                    }}
                  >
                    {t}
                  </div>
                </Entra>
              ))}
              {si('dolor.texto', (t) => (
                <Entra nombre="Texto del problema" en={0.9} como="aparece">
                  <div style={{fontSize: compacto ? 28 : 32, lineHeight: 1.4, fontWeight: 500, color: k.texto, maxWidth: 820}}>{t}</div>
                </Entra>
              ))}
            </Escena>
          );
        case 'beneficio':
          return (
            <Escena dur={dur} compacto={compacto} centrado={false}>
              {consejo && datos.numero ? (
                <Entra nombre="Número" en={0.05} como="rebote">
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      background: '#ffffff',
                      color: k.principal,
                      fontFamily: FUENTE_GRUESA,
                      fontWeight: 900,
                      fontSize: s.numero,
                      lineHeight: 1,
                      padding: '0.2em 0.45em',
                      borderRadius: '0.3em',
                      boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
                    }}
                  >
                    {datos.numero}
                  </div>
                </Entra>
              ) : null}
              {si('beneficio.etiqueta', (t) => (
                <Etiqueta texto={t} modo={modo} tam={s.etiqueta} en={0.1} como="aparece" />
              ))}
              {si('beneficio.titulo', (t) => (
                <Titulo texto={t} modo={modo} max={s.titulo} ancho={940} lineas={compacto ? 3 : 4} en={0.35} como="rebote" />
              ))}
              {si('beneficio.texto', (t) =>
                consejo ? <TextoConsejo texto={t} modo={modo} tam={s.texto} en={0.7} /> : <Texto texto={t} modo={modo} tam={s.texto} en={0.7} />,
              )}
              {/* El consejo no muestra software: va directo al cierre. Novedades tampoco: sus novedades van en su escena. */}
              {consejo || novedad ? null : foto ? (
                <div style={{position: 'relative', width: '100%', height: s.foto, marginTop: s.gap * 0.4}}>
                  <Foto
                    foto={datos.foto}
                    fotoPosicion={datos.fotoPosicion}
                    fotoPosicionX={datos.fotoPosicionX}
                    fotoZoom={datos.fotoZoom}
                    style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: compacto ? '72%' : '84%', borderRadius: 44}}
                  />
                  {tarjetasDe(s.tarjeta)}
                </div>
              ) : (
                <div style={{position: 'relative', width: 940, maxWidth: '100%', marginTop: s.gap * 0.4}}>
                  <Entra nombre="Pantalla" en={1.1}>
                    <div style={{width: s.laptop}}>
                      <Laptop vista={vista} ancho={s.laptop} modo={modo} dispositivo={datos.dispositivo} />
                    </div>
                  </Entra>
                  {tarjetasDe(s.tarjeta)}
                </div>
              )}
            </Escena>
          );
        case 'novedades': {
          // Las novedades, una por una. El ícono sale de los datos; el título y la línea, del editor de textos.
          const novedades = (datos.novedades ?? []).filter((x: any) => x && x.titulo).slice(0, 4);
          const tam = Math.round((compacto ? 30 : 36) * (novedades.length <= 2 ? 1.15 : novedades.length >= 4 ? 0.9 : 1));
          return (
            <Escena dur={dur} compacto={compacto} centrado={false}>
              {novedades.map((n: any, i: number) => {
                const titulo = T[`novedades.${i + 1}.titulo`];
                const texto = T[`novedades.${i + 1}.texto`];
                if (!titulo && !texto) return null;
                return (
                  <Entra nombre={`Novedad ${i + 1}`} en={0.2 + i * 0.45} como="sube" key={i}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: tam * 0.7,
                        background: '#ffffff',
                        borderRadius: tam * 0.6,
                        padding: `${tam * 0.6}px ${tam * 0.9}px`,
                        boxShadow: k.sombra,
                        maxWidth: '100%',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div
                        style={{
                          width: tam * 2,
                          height: tam * 2,
                          borderRadius: '50%',
                          background: `${k.principal}1f`,
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icono nombre={n.icono || 'check'} tam={tam * 1.1} color={k.principal} grosor={2.4} />
                      </div>
                      <div style={{display: 'flex', flexDirection: 'column', gap: tam * 0.1, minWidth: 0}}>
                        {titulo ? (
                          <div style={{fontFamily: FUENTE_GRUESA, fontWeight: 800, fontSize: tam, lineHeight: 1.15, color: k.oscuro, overflowWrap: 'break-word'}}>
                            {partesResaltadas(titulo).map((p, j) =>
                              p.tipo === 'color' ? (
                                <span key={j} style={{color: k.principal}}>
                                  {p.texto}
                                </span>
                              ) : p.tipo === 'pildora' ? (
                                <span key={j} style={{background: k.principal, color: '#ffffff', padding: '0 0.22em', borderRadius: '0.2em'}}>
                                  {p.texto}
                                </span>
                              ) : (
                                <span key={j}>{p.texto}</span>
                              ),
                            )}
                          </div>
                        ) : null}
                        {texto ? <div style={{fontSize: tam * 0.78, fontWeight: 600, color: '#6a7a92', overflowWrap: 'break-word'}}>{texto}</div> : null}
                      </div>
                    </div>
                  </Entra>
                );
              })}
            </Escena>
          );
        }
        case 'oferta':
          return (
            <Escena dur={dur} compacto={compacto}>
              {si('oferta.titulo', () => (
                <Entra nombre="Oferta" en={0.15} como="rebote">
                  <div
                    style={{
                      width: s.ofertaCirculo,
                      height: s.ofertaCirculo,
                      borderRadius: '50%',
                      background: `linear-gradient(135deg, ${k.principal}, ${k.acento})`,
                      boxShadow: `0 18px 40px ${k.principal}66`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icono nombre="brillo" tam={s.ofertaCirculo * 0.45} color="#ffffff" grosor={2.4} />
                  </div>
                </Entra>
              ))}
              {si('oferta.titulo', (t) => (
                <div style={{width: '100%'}}>
                  <Titulo texto={t} modo={modo} max={s.titulo} ancho={940} lineas={3} centrado min={s.ofertaMin} en={0.5} como="sube" />
                </div>
              ))}
              {si('oferta.hasta', (t) => (
                <Entra nombre="Hasta" en={0.85} como="aparece">
                  <div
                    style={{
                      fontFamily: FUENTE_GRUESA,
                      fontWeight: 700,
                      fontSize: s.ofertaHasta,
                      color: k.titulo,
                      padding: '0.55em 1.3em',
                      borderRadius: 999,
                      border: `3px dashed ${k.resalte}`,
                    }}
                  >
                    {t}
                  </div>
                </Entra>
              ))}
            </Escena>
          );
        case 'cierre':
          return (
            <Escena dur={dur} compacto={compacto}>
              <Entra nombre="Logo" en={0.15} como="rebote">
                <Img src={staticFile(`clinica/logo-${noche ? 'blanco' : 'color'}.png`)} style={{width: s.logoGrande, display: 'block'}} />
              </Entra>
              {si('cierre.titulo', (t) => (
                // Un texto largo se parte en dos líneas (máx 940 px) y solo baja la letra si pasaría de dos líneas
                <Boton
                  texto={t}
                  modo={modo}
                  tam={Math.min(s.botonCierre, tamTexto(t, s.botonCierre, 940, 0.6, 2))}
                  en={0.5}
                  como="sube"
                  style={{whiteSpace: 'normal', textAlign: 'center', maxWidth: 940, lineHeight: 1.15}}
                />
              ))}
              <Contacto modo={modo} tam={s.contactoCierre} centrado en={0.9} />
            </Escena>
          );
      }
    };

    return (
      <>
        {cuadrosDe(escenasDe(datos, undefined, plantilla), fps).map((x, i) => (
          <Sequence key={x.clave} name={`${i + 1} · ${x.nombre}`} from={x.desde} durationInFrames={x.dur} {...filaEscena(x.nombre, x.desde, x.dur, duracion)}>
            <EscenaVideo.Provider value={x.nombre}>{escena(x.clave, x.dur)}</EscenaVideo.Provider>
          </Sequence>
        ))}
      </>
    );
  };

  return (
    <ProveedorClinica clinica={clinica}>
      <AbsoluteFill style={{color: k.titulo, fontFamily: clinica.fuente}}>
        {/* Lo fijo queda quieto (el logo no se anima); las escenas vuelven a animar sus partes */}
        <SinPartes.Provider value={true}>
          <Fondo modo={modo} />
          <Decoraciones lista={datos.decoraciones} />
          <AbsoluteFill style={{padding: s.pad, display: 'flex', flexDirection: 'column'}}>
            <div style={{opacity: logoSeVa}}>
              <Logo modo={modo} ancho={s.logo} />
            </div>
            <div style={{flex: 1, alignSelf: 'stretch', position: 'relative'}}>
              <SinPartes.Provider value={false}>
                <Contenido datos={datos} guion={guion} />
              </SinPartes.Provider>
            </div>
          </AbsoluteFill>
        </SinPartes.Provider>
      </AbsoluteFill>
      {revisar ? <Revision formato={formato} /> : null}
    </ProveedorClinica>
  );
};
