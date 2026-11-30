import React, {useId} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {PlantillaProps} from './tipos';
import {leerPromos} from './Promos';
import {cajaFoto} from './disenos';
import {Tema} from '../marca/temas';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {useClinica} from '../lib/clinica';
import {Decoraciones, FotoEncuadrada, circulo} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Icono} from '../componentes/Iconos';
import {Parte} from '../video/animacion';

// Colores del diseño, del color fuerte del tema: el azul noche de abajo y el azul claro de la cinta y las píldoras
export const noche = (t: Tema) => `color-mix(in srgb, ${t.intenso} 32%, #0b1033)`;
export const nocheCaja = (t: Tema) => `color-mix(in srgb, ${t.intenso} 50%, #0b1033)`;
export const claroP = (t: Tema) => `color-mix(in srgb, ${t.intenso} 78%, #fff)`;
export const gruesa = (peso: number, tam: number, cursiva = false): React.CSSProperties => ({
  fontFamily: FUENTE_GRUESA,
  fontWeight: peso,
  fontSize: tam,
  fontStyle: cursiva ? 'italic' : 'normal',
});

// Donde empieza la parte de abajo (la cima de la curva). Con muchas promos sube, para que quepan.
export const ARCO = {publicacion: 760, estado: 1000};
export const SIN_FOTO = {publicacion: 470, estado: 700};

// La caja oscura del logo, colgada del borde de arriba. En el estado baja más: el logo queda bajo los 250 px que tapa Instagram.
// En un video es el logo: entra la caja entera (fuera de un video, <Parte> no cambia nada)
export const CajaLogo: React.FC<{tema: Tema; compacto: boolean}> = ({tema, compacto}) => (
  <Parte papel="logo">
    <div
      style={{
        position: 'absolute',
        top: 0,
        right: 60,
        width: compacto ? 210 : 230,
        height: compacto ? 210 : 440,
        background: nocheCaja(tema),
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        paddingBottom: compacto ? 26 : 34,
        boxShadow: '0 14px 34px rgba(0,0,0,0.3)',
      }}
    >
      <Img src={staticFile('clinica/logo-blanco.png')} style={{width: '78%'}} />
    </div>
  </Parte>
);

// El fondo de abajo, con la curva arriba (un óvalo muy ancho: los lados bajan ~60 px respecto al centro)
export const FondoCurvo: React.FC<{tema: Tema; arriba: number}> = ({tema, arriba}) => (
  <div
    style={{
      position: 'absolute',
      top: arriba,
      bottom: 0,
      left: -220,
      right: -220,
      borderRadius: '50% 50% 0 0 / 200px 200px 0 0',
      background: `linear-gradient(to bottom, ${noche(tema)}, color-mix(in srgb, ${noche(tema)} 70%, #000))`,
      boxShadow: '0 -12px 40px rgba(0,0,0,0.25)',
    }}
  />
);

// La cinta curva con un texto (el encabezado de la promo). La letra se achica según el largo.
export const Cinta: React.FC<{texto: string; tema: Tema; ancho?: number}> = ({texto, tema, ancho = 860}) => {
  const id = 'cinta' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const t = texto.toUpperCase();
  // ~0.72 em por letra en Montserrat Black cursiva, en unos 700 de los ~840 px de largo de la curva
  const tam = Math.min(60, 700 / (Math.max(t.length, 1) * 0.72));
  return (
    <svg
      width={ancho}
      height={(ancho * 210) / 860}
      viewBox="0 0 860 210"
      style={{display: 'block', overflow: 'visible', filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.3))'}}
    >
      <path id={id} d="M 30 155 Q 430 5 830 155" fill="none" stroke={claroP(tema)} strokeWidth={100} />
      <text fill="#ffffff" dominantBaseline="central" style={{...gruesa(900, tam, true), letterSpacing: 1}}>
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {t}
        </textPath>
      </text>
    </svg>
  );
};

// El botón blanco del WhatsApp; cta: su texto (sin él, el de la clínica)
export const BotonWhatsapp: React.FC<{tema: Tema; compacto: boolean; cta?: string}> = ({tema, compacto, cta}) => {
  const c = useClinica();
  return (
    <Parte papel="boton">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexShrink: 0,
          background: '#ffffff',
          color: noche(tema),
          borderRadius: 999,
          padding: compacto ? '10px 30px 10px 18px' : '12px 34px 12px 20px',
        }}
      >
        <Icono nombre="whatsapp" tam={compacto ? 42 : 48} color={noche(tema)} />
        <div style={{fontFamily: FUENTE_GRUESA, lineHeight: 1.1}}>
          <div style={{fontWeight: 700, fontSize: compacto ? 20 : 23}}>{cta || c.cta}</div>
          <div style={{fontWeight: 800, fontSize: compacto ? 30 : 35}}>{c.whatsapp}</div>
        </div>
      </div>
    </Parte>
  );
};

// Los "+" de un texto en otro color ("IMPLANTE DENTAL + CORONA")
export const conMas = (texto: string, color: string) =>
  texto.split(/(\+)/).map((p, i) =>
    p === '+' ? (
      <span key={i} style={{color}}>
        +
      </span>
    ) : (
      p
    ),
  );

// Diseño "Protagonista" (inspirado en un anuncio de Clínica Cumbre): foto grande arriba, la caja del logo colgada,
// abajo el azul noche con una curva y la cinta con el encabezado. La primera promo es la protagonista: su nombre,
// una píldora con el mes (y la frase), el precio enorme con brillo y su detalle. Las demás, en letra blanca pequeña.
// Mismos datos que Promos. Dibuja su propio marco.
// En un video (Resaltar), cada <Parte> entra según su papel (src/video/animacion.tsx); en la imagen no cambia nada.
// La cinta es el encabezado y se pinta de izquierda a derecha; el logo y el botón llevan su parte en su componente.
export const PromosProtagonista: React.FC<PlantillaProps> = ({datos, tema, compacto}) => {
  const c = useClinica();
  const [estrella, ...resto] = leerPromos(datos);
  const formato = compacto ? 'publicacion' : 'estado';
  const claro = claroP(tema);
  // Con muchas promos, la parte de abajo sube hasta 150 px. Sin foto sube más: no queda medio fondo vacío arriba.
  const arco = (datos.foto ? ARCO[formato] : SIN_FOTO[formato]) - Math.min(150, 40 * Math.max(0, resto.length - 2));
  const nombre = (estrella?.texto ?? '').toUpperCase();
  const tamNombre = Math.min(
    compacto ? 52 : 60,
    940 / (Math.max(...nombre.split(/\s+/).map((p) => p.length), 1) * 0.72),
    1900 / (Math.max(nombre.length, 1) * 0.72),
  );
  const tamPrecio = estrella ? Math.min(compacto ? 150 : 170, 760 / (Math.max(estrella.precio.length, 1) * 0.7)) : 0;
  const letra = compacto ? 22 : 26;
  const pildora: React.CSSProperties = {
    ...gruesa(800, compacto ? 30 : 34),
    textTransform: 'uppercase',
    padding: '6px 24px',
    borderRadius: 999,
    lineHeight: 1.15,
  };

  return (
    <AbsoluteFill style={{background: `linear-gradient(to bottom, ${tema.intenso}, ${noche(tema)})`, color: '#ffffff'}}>
      {datos.foto ? null : (
        <>
          <div style={{...circulo(700, 'rgba(255,255,255,0.08)'), top: -200, left: -260}} />
          <div style={{...circulo(420, 'rgba(255,255,255,0.06)'), top: compacto ? 380 : 560, right: -160}} />
        </>
      )}
      <FotoEncuadrada caja={cajaFoto('PromosProtagonista', formato)} {...datos} />
      <FondoCurvo tema={tema} arriba={arco} />
      <Decoraciones lista={datos.decoraciones} />
      <CajaLogo tema={tema} compacto={compacto} />

      {/* La cinta, sobre la cima de la curva */}
      <Parte papel="encabezado" como="pinta">
        <div
          style={{position: 'absolute', top: arco - 80, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}
        >
          <Cinta texto={datos.encabezado ?? 'Promociones'} tema={tema} />
        </div>
      </Parte>

      <AbsoluteFill
        style={{
          // AbsoluteFill trae height: 100 %: sin quitarlo, empezar más abajo saca el pie de la pieza
          top: arco + 120,
          height: 'auto',
          display: 'flex',
          flexDirection: 'column',
          padding: compacto ? '0 56px 36px' : '0 56px 250px',
        }}
      >
        <Encajar
          style={{flex: 1}}
          interior={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: compacto ? 12 : 16}}
        >
          {estrella ? (
            <>
              <Parte papel="promo">
                <div style={{...gruesa(800, tamNombre), lineHeight: 1.08, letterSpacing: 1}}>
                  {conMas(nombre, claro)}
                </div>
              </Parte>
              {datos.titulo || datos.frase ? (
                <Parte papel="mes" en={1.6}>
                  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 940}}>
                    {datos.titulo ? <span style={{...pildora, background: claro}}>{datos.titulo}</span> : null}
                    {datos.frase ? (
                      <span style={{...pildora, border: `3px solid ${claro}`, padding: '3px 22px'}}>{datos.frase}</span>
                    ) : null}
                  </div>
                </Parte>
              ) : null}
              {/* El precio con brillo: un destello detrás y el diente a la izquierda */}
              <Parte papel="precio">
                <div
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 18,
                    padding: '0 40px',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: '55%',
                      height: 4,
                      background: `linear-gradient(90deg, transparent, ${claro} 25%, #ffffff 50%, ${claro} 75%, transparent)`,
                      filter: 'blur(1px)',
                    }}
                  />
                  <div
                    style={{
                      ...circulo(90, 'radial-gradient(circle, rgba(255,255,255,0.9), transparent 70%)'),
                      left: -20,
                      top: '55%',
                      marginTop: -45,
                    }}
                  />
                  <div
                    style={{
                      ...circulo(90, 'radial-gradient(circle, rgba(255,255,255,0.9), transparent 70%)'),
                      right: -20,
                      top: '55%',
                      marginTop: -45,
                    }}
                  />
                  <div style={{position: 'relative', flexShrink: 0}}>
                    <Icono nombre="diente" tam={tamPrecio * 0.62} color={claro} />
                  </div>
                  <div
                    style={{
                      ...gruesa(900, tamPrecio),
                      position: 'relative',
                      lineHeight: 1,
                      whiteSpace: 'nowrap',
                      textShadow: `0 0 26px ${claro}, 0 6px 0 rgba(0,0,0,0.25)`,
                    }}
                  >
                    {estrella.precio}
                  </div>
                </div>
              </Parte>
              {estrella.detalle ? (
                <Parte papel="detalle" en={2.9}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 18, width: '100%', maxWidth: 900}}>
                    <div style={{flex: 1, height: 3, background: claro, minWidth: 30}} />
                    <div style={{...gruesa(800, compacto ? 28 : 32), textTransform: 'uppercase', letterSpacing: 1}}>
                      {conMas(estrella.detalle, claro)}
                    </div>
                    <div style={{flex: 1, height: 3, background: claro, minWidth: 30}} />
                  </div>
                </Parte>
              ) : null}
              {resto.length ? (
                <Parte papel="lista" fila={0} nombre="También" en={3.1}>
                  <div style={{fontSize: letra, lineHeight: 1.45, maxWidth: 940, marginTop: 6}}>
                    <b>También:</b>{' '}
                    {resto.map((p, i) => (
                      <React.Fragment key={i}>
                        {i ? ' · ' : ''}
                        {/* Cada promo en una sola línea: no se separa el precio de su texto */}
                        <span style={{whiteSpace: 'nowrap'}}>
                          {p.texto} <b>{p.precio}</b>
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                </Parte>
              ) : null}
            </>
          ) : null}
        </Encajar>

        {/* Abajo: el WhatsApp y las formas de pago */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: datos.agenda !== false ? 'space-between' : 'center',
            gap: 24,
            marginTop: compacto ? 16 : 24,
          }}
        >
          {datos.agenda !== false ? <BotonWhatsapp tema={tema} compacto={compacto} /> : null}
          <Parte papel="pie">
            <div
              style={{
                fontSize: letra * 0.85,
                opacity: 0.8,
                lineHeight: 1.35,
                textAlign: datos.agenda !== false ? 'right' : 'center',
              }}
            >
              * {c.restricciones}
              <br />
              {c.pagos}
            </div>
          </Parte>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
