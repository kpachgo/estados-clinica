import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {PlantillaProps} from './tipos';
import {leerPromos} from './Promos';
import {cajaFoto} from './disenos';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';
import {Decoraciones, FotoEncuadrada} from '../componentes/Lienzo';
import {Icono} from '../componentes/Iconos';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';

export const SOMBRA = '0 2px 18px rgba(0,0,0,0.35)';
// Pincelada detrás del precio: bordes ondulados arriba y abajo, puntas desflecadas
export const PINCELADA =
  'M18 30 C60 12 140 22 220 14 S380 6 452 20 L444 38 L458 52 L442 66 L456 84 L438 98 L450 112 ' +
  'C360 124 250 116 160 122 S40 128 10 112 L24 96 L6 80 L22 64 L4 48 Z';

// Diseño "Minimal": la foto llena la pieza y se funde abajo con el color del tema. La primera promo va en grande
// con su precio en una pincelada; las demás, en letra pequeña. Mismos datos que Promos. Dibuja su propio marco.
// En un video (Resaltar), cada <Parte> entra según su papel (src/video/animacion.tsx); en la imagen no cambia nada.
export const PromosMinimal: React.FC<PlantillaProps> = ({datos, tema, compacto}) => {
  const c = useClinica();
  const [estrella, ...resto] = leerPromos(datos);
  const titulo = (estrella?.texto ?? '').toUpperCase();
  const palabraLarga = Math.max(1, ...titulo.split(/\s+/).map((p) => p.length));
  // ~0.72 em por letra en Montserrat ExtraBold: la palabra más larga cabe en una línea,
  // y un nombre muy largo baja de tamaño para quedar en unas 3 líneas
  const tamTitulo = Math.min(
    compacto ? 100 : 116,
    900 / (palabraLarga * 0.72),
    2600 / (Math.max(titulo.length, 1) * 0.72),
  );
  const tamPrecio = estrella ? Math.min(compacto ? 64 : 74, 300 / (Math.max(estrella.precio.length, 1) * 0.66)) : 0;
  const letra = compacto ? 21 : 25; // la letra pequeña de abajo

  return (
    <AbsoluteFill
      style={{background: `linear-gradient(to bottom, ${tema.intenso}, color-mix(in srgb, ${tema.intenso} 55%, #000))`}}
    >
      <FotoEncuadrada caja={cajaFoto('PromosMinimal', compacto ? 'publicacion' : 'estado')} {...datos} />
      <Decoraciones lista={datos.decoraciones} />

      <AbsoluteFill
        style={{display: 'flex', flexDirection: 'column', padding: compacto ? '56px 64px 52px' : '250px 64px 250px'}}
      >
        <Parte papel="logo">
          <Img
            src={staticFile('clinica/logo-blanco.png')}
            style={{
              ...(configurarRubro(c).logosAnchos ? {width: compacto ? 300 : 360} : {height: compacto ? 96 : 120}),
              alignSelf: 'flex-start',
              filter: 'drop-shadow(0 4px 14px rgba(0,0,0,0.4))',
            }}
          />
        </Parte>
        {/* Si lo de abajo no cabe, Encajar lo achica en vez de sacarlo de la pieza */}
        <Encajar style={{flex: 1}} interior={{justifyContent: 'flex-end'}}>
          {/* El encabezado va en una etiqueta: en las variaciones es el mensaje ("Quedan 2 días") y tiene que verse */}
          <div style={{display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px 18px'}}>
            <Parte papel="encabezado">
              <span
                style={{
                  background: tema.acento,
                  color: '#1a1a1a',
                  fontFamily: FUENTE_GRUESA,
                  fontWeight: 800,
                  fontSize: compacto ? 34 : 40,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                  padding: '6px 20px',
                  borderRadius: 10,
                  boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
                }}
              >
                {datos.encabezado ?? 'Promociones'}
              </span>
            </Parte>
            {datos.titulo ? (
              <Parte papel="mes">
                <span style={{fontSize: compacto ? 34 : 40, fontWeight: 600, textShadow: SOMBRA}}>{datos.titulo}</span>
              </Parte>
            ) : null}
          </div>
          {estrella ? (
            <>
              <Parte papel="promo">
                <div
                  style={{
                    fontFamily: FUENTE_GRUESA,
                    fontWeight: 800,
                    fontSize: tamTitulo,
                    lineHeight: 1.02,
                    letterSpacing: 1,
                    marginTop: 8,
                    textShadow: SOMBRA,
                  }}
                >
                  {titulo}
                </div>
              </Parte>
              {estrella.detalle ? (
                <Parte papel="detalle">
                  <div style={{fontSize: compacto ? 32 : 38, fontWeight: 600, marginTop: 12, textShadow: SOMBRA}}>
                    {estrella.detalle}
                  </div>
                </Parte>
              ) : null}
              {/* La pincelada sale por el borde derecho */}
              <Parte papel="fondoPrecio">
                <div
                  style={{alignSelf: 'flex-end', marginRight: -84, marginTop: compacto ? 14 : 24, position: 'relative'}}
                >
                  <svg width={480} height={136} viewBox="0 0 460 130" style={{display: 'block'}}>
                    <path d={PINCELADA} fill={tema.acento} />
                  </svg>
                  <Parte papel="precio">
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        paddingRight: 20,
                        fontFamily: FUENTE_GRUESA,
                        fontWeight: 800,
                        fontSize: tamPrecio,
                        color: '#1a1a1a',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {estrella.precio}
                      <span style={{fontSize: tamPrecio * 0.55, alignSelf: 'flex-start', marginTop: 34}}>*</span>
                    </div>
                  </Parte>
                </div>
              </Parte>
            </>
          ) : null}

          <div style={{display: 'flex', alignItems: 'flex-end', gap: 30, marginTop: compacto ? 22 : 36}}>
            <Parte papel="pie">
              <div style={{flex: 1, fontSize: letra, lineHeight: 1.4, textShadow: SOMBRA}}>
                {resto.length ? (
                  <div>
                    <b>También:</b>{' '}
                    {resto.map((p, i) => (
                      <React.Fragment key={i}>
                        {i ? ' · ' : ''}
                        {/* Cada promo en una sola línea: no se separa el precio de su texto */}
                        <span style={{whiteSpace: 'nowrap'}}>
                          {p.texto} <b style={{color: tema.acento}}>{p.precio}</b>
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                ) : null}
                <div style={{fontSize: letra * 0.85, opacity: 0.8, marginTop: 6}}>
                  * {c.restricciones} · {c.pagos}
                </div>
              </div>
            </Parte>
            {datos.agenda !== false ? (
              <Parte papel="boton">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    flexShrink: 0,
                    background: '#ffffff',
                    color: tema.intenso,
                    borderRadius: 999,
                    padding: compacto ? '12px 34px 12px 22px' : '14px 40px 14px 26px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
                  }}
                >
                  <Icono nombre="whatsapp" tam={compacto ? 46 : 54} color={tema.intenso} />
                  <div style={{fontFamily: FUENTE_GRUESA, lineHeight: 1.1}}>
                    <div style={{fontWeight: 700, fontSize: compacto ? 22 : 26}}>{c.cta}</div>
                    <div style={{fontWeight: 800, fontSize: compacto ? 34 : 40}}>{c.whatsapp}</div>
                  </div>
                </div>
              </Parte>
            ) : null}
          </div>
        </Encajar>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
