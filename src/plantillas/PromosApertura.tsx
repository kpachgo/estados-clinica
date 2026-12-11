import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {PlantillaProps} from './tipos';
import {leerPromos} from './Promos';
import {ARCO, cajaFoto} from './disenos';
import {Tema} from '../marca/temas';
import {Clinica, useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';
import {tamTexto} from '../estilos/estilo';
import {Decoraciones, FotoEncuadrada} from '../componentes/Lienzo';
import {Icono} from '../componentes/Iconos';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';
import type {Formato} from '../lib/calendario';

// Piezas de la marca que comparte el estilo de Apertura (src/estilos/apertura.tsx)
export const oscuro = (c: Clinica) => c.colores.oscuro;
export const claroDe = (t: Tema, p: number) => `color-mix(in srgb, ${t.intenso} ${p}%, #ffffff)`;
export const fondoApertura = (t: Tema) =>
  `linear-gradient(180deg, #ffffff 0%, ${claroDe(t, 5)} 55%, ${claroDe(t, 14)} 100%)`;
// Em medio de Quicksand Bold (minúsculas) para tamTexto
export const EM = 0.5;

// La ola de abajo, con su línea blanca. Va encima de la foto: tapa el corte de un recorte.
export const Ola: React.FC<{tema: Tema; compacto: boolean}> = ({tema, compacto}) => (
  <svg
    width={1080}
    height={compacto ? 200 : 300}
    viewBox="0 0 1080 330"
    preserveAspectRatio="none"
    style={{position: 'absolute', left: 0, bottom: 0}}
  >
    <path d="M0 110 C 220 40, 420 40, 600 95 S 930 150, 1080 70 L1080 330 L0 330Z" fill={claroDe(tema, 40)} opacity={0.9} />
    <path d="M0 175 C 240 105, 470 120, 640 165 S 940 215, 1080 150 L1080 330 L0 330Z" fill={tema.intenso} />
    <path d="M0 175 C 240 105, 470 120, 640 165 S 940 215, 1080 150" fill="none" stroke="#ffffff" strokeWidth={9} />
  </svg>
);

// El arco ("la puerta" del nuevo lugar) con su aro claro. Sin foto, en la publicación lleva el logo blanco adentro
// (en la historia no: las tarjetas pasan por encima del arco).
export const Arco: React.FC<{tema: Tema; formato: Formato; conLogo: boolean}> = ({tema, formato, conLogo}) => {
  const a = ARCO[formato];
  const aro = 36;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: a.izq - aro,
          top: a.arriba - aro,
          width: a.ancho + 2 * aro,
          height: 3000,
          borderRadius: '9999px 9999px 0 0',
          border: `6px solid ${claroDe(tema, 38)}`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: a.izq,
          top: a.arriba,
          width: a.ancho,
          height: 3000,
          borderRadius: '9999px 9999px 0 0',
          background: `linear-gradient(180deg, ${claroDe(tema, 82)} 0%, ${tema.intenso} 40%)`,
        }}
      />
      {conLogo ? (
        <Parte nombre="Logo del arco" en={0.5} como="aparece">
          <Img
            src={staticFile('clinica/logo-blanco.png')}
            style={{
              position: 'absolute',
              left: a.izq + a.ancho * 0.18,
              top: a.arriba + a.ancho * 0.32,
              width: a.ancho * 0.64,
              opacity: 0.95,
            }}
          />
        </Parte>
      ) : null}
    </>
  );
};

// El bracket del logo: dos cuadritos redondeados sobre el alambre. Pasa style y data-parte al svg (video).
export const Brackets: React.FC<React.SVGProps<SVGSVGElement> & {ancho: number; color: string}> = ({ancho, color, style, ...resto}) => (
  <svg {...resto} width={ancho} height={ancho * 0.15} viewBox="0 0 400 60" style={{display: 'block', flexShrink: 0, ...style}}>
    <line x1={6} y1={30} x2={394} y2={30} stroke={color} strokeWidth={9} strokeLinecap="round" />
    <rect x={120} y={8} width={62} height={44} rx={14} fill="none" stroke={color} strokeWidth={9} />
    <rect x={218} y={8} width={62} height={44} rx={14} fill="none" stroke={color} strokeWidth={9} />
  </svg>
);

// El botón del WhatsApp: pastilla del color del tema. Pasa style y data-parte a su div (video).
export const BotonApertura: React.FC<
  React.HTMLAttributes<HTMLDivElement> & {tema: Tema; compacto: boolean; cta: string; whatsapp: string}
> = ({tema, compacto, cta, whatsapp, style, ...resto}) => (
  <div
    {...resto}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      flexShrink: 0,
      alignSelf: 'flex-start',
      background: tema.intenso,
      color: '#ffffff',
      borderRadius: 999,
      padding: compacto ? '12px 36px 12px 24px' : '16px 44px 16px 28px',
      boxShadow: `0 14px 30px color-mix(in srgb, ${tema.intenso} 35%, transparent)`,
      ...style,
    }}
  >
    <Icono nombre="whatsapp" tam={compacto ? 44 : 54} color="#ffffff" />
    <div style={{lineHeight: 1.1}}>
      <div style={{fontWeight: 600, fontSize: compacto ? 22 : 26}}>{cta}</div>
      <div style={{fontWeight: 700, fontSize: compacto ? 36 : 44}}>{whatsapp}</div>
    </div>
  </div>
);

// La etiqueta: pastilla del color del tema, mayúsculas espaciadas. Se achica con el largo para no salirse.
export const etiquetaApertura = (tema: Tema, texto: string, max: number, ancho: number): React.CSSProperties => ({
  display: 'inline-block',
  alignSelf: 'flex-start',
  background: tema.intenso,
  color: '#ffffff',
  fontWeight: 700,
  fontSize: Math.min(max, ancho / (Math.max(texto.length, 1) * 0.86)),
  letterSpacing: '0.18em',
  textTransform: 'uppercase',
  lineHeight: 1.2,
  padding: '0.45em 1.1em 0.4em 1.28em',
  borderRadius: 999,
});

type Fila = {texto: string; detalle?: string; precio?: string; icono: string};

// Diseño "Apertura": la identidad de la marca. Fondo claro, logo a color, la etiqueta en pastilla, el título en dos
// tonos (frase oscura y título del color del tema), el bracket del logo, la lista en tarjetas blancas (la primera se
// destaca en color) y la foto en un arco sobre la ola. Sin promos, las tarjetas son los valores de la clínica.
// Mismos datos que Promos. Dibuja su propio marco.
export const PromosApertura: React.FC<PlantillaProps> = ({datos, tema, compacto}) => {
  const c = useClinica();
  const formato: Formato = compacto ? 'publicacion' : 'estado';
  const promos = leerPromos(datos);
  const filas: Fila[] = promos.length
    ? promos.map((p) => ({texto: p.texto, detalle: p.detalle, precio: p.precio, icono: 'diente'}))
    : (c.valores ?? []).map((v) => ({texto: v.texto, icono: v.icono}));
  const hayPrecio = promos.some((p) => p.precio);
  const ancho = compacto ? 600 : 940; // la columna del título (en la publicación, a la izquierda del arco)
  const titulo = String(datos.titulo ?? '');
  const frase = String(datos.frase ?? '');
  const encabezado = String(datos.encabezado ?? 'Promociones');
  // Con pocas filas, tarjetas grandes; con muchas, más chicas (y Encajar achica lo que aún no quepa)
  const s = (filas.length <= 3 ? 1 : filas.length <= 5 ? 0.86 : 0.74) * (compacto ? 0.82 : 1);
  const pie = [c.direccion, hayPrecio ? `* ${c.restricciones}` : ''].filter(Boolean).join(' · ');

  return (
    <AbsoluteFill style={{background: fondoApertura(tema), color: oscuro(c)}}>
      <Arco tema={tema} formato={formato} conLogo={!datos.foto && compacto} />
      <FotoEncuadrada caja={cajaFoto('PromosApertura', formato)} {...datos} />
      <Decoraciones lista={datos.decoraciones} />
      <Ola tema={tema} compacto={compacto} />

      <AbsoluteFill
        style={{display: 'flex', flexDirection: 'column', padding: compacto ? '56px 64px 140px' : '250px 64px 250px'}}
      >
        <Parte papel="logo">
          <Img
            src={staticFile('clinica/logo-color.png')}
            style={{
              ...(configurarRubro(c).logosAnchos ? {width: compacto ? 300 : 380} : {height: compacto ? 120 : 160}),
              alignSelf: 'flex-start',
            }}
          />
        </Parte>
        {/* El encabezado es el mensaje de las variaciones ("Quedan 2 días"): va en la pastilla, a la vista */}
        <Parte papel="encabezado">
          <span style={{...etiquetaApertura(tema, encabezado, compacto ? 28 : 36, ancho - 40), marginTop: compacto ? 22 : 34}}>
            {encabezado}
          </span>
        </Parte>
        {frase ? (
          <Parte nombre="Frase" en={1} como="sube">
            <div
              style={{
                fontWeight: 600,
                fontSize: tamTexto(frase, compacto ? 62 : 86, ancho, EM, 2),
                lineHeight: 1.05,
                letterSpacing: '-0.01em',
                marginTop: compacto ? 20 : 30,
                maxWidth: ancho,
              }}
            >
              {frase}
            </div>
          </Parte>
        ) : null}
        {titulo ? (
          <Parte nombre="Título" en={1.3} como="sube">
            <div
              style={{
                fontWeight: 700,
                fontSize: tamTexto(titulo, compacto ? 90 : 124, ancho, EM, 2),
                lineHeight: 1,
                letterSpacing: '-0.015em',
                color: tema.intenso,
                marginTop: frase ? 4 : compacto ? 20 : 30,
                maxWidth: ancho,
              }}
            >
              {titulo}
            </div>
          </Parte>
        ) : null}
        <Parte nombre="Bracket" en={1.8} como="pinta">
          <Brackets ancho={compacto ? 240 : 320} color={tema.intenso} style={{marginTop: compacto ? 24 : 36}} />
        </Parte>

        {/* Las tarjetas van bajo el título (tapan poco la foto); si no caben, Encajar las achica en vez de sacarlas */}
        <Encajar
          style={{flex: 1, paddingTop: compacto ? 24 : 36}}
          interior={{justifyContent: 'flex-start', alignItems: 'flex-start', gap: 18 * s}}
        >
          {filas.map((f, i) => {
            const destacada = promos.length > 0 && i === 0;
            return (
              <Parte key={i} papel="lista" fila={i}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 22 * s,
                    maxWidth: compacto ? 620 : 700,
                    background: destacada ? tema.intenso : '#ffffff',
                    color: destacada ? '#ffffff' : oscuro(c),
                    borderRadius: 28 * s,
                    padding: `${16 * s}px ${30 * s}px ${16 * s}px ${16 * s}px`,
                    boxShadow: '0 16px 36px rgba(15,27,38,0.13)',
                  }}
                >
                  <div
                    style={{
                      width: 78 * s,
                      height: 78 * s,
                      flexShrink: 0,
                      borderRadius: 24 * s,
                      background: destacada ? '#ffffff' : claroDe(tema, 12),
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <Icono nombre={f.icono} tam={44 * s} color={tema.intenso} />
                  </div>
                  <div style={{minWidth: 0}}>
                    <div style={{fontWeight: 700, fontSize: 42 * s, lineHeight: 1.1}}>{f.texto}</div>
                    {f.detalle ? (
                      <div style={{fontWeight: 500, fontSize: 28 * s, lineHeight: 1.2, opacity: destacada ? 0.92 : 0.7, marginTop: 4}}>
                        {f.detalle}
                      </div>
                    ) : null}
                  </div>
                  {f.precio ? (
                    <div
                      style={{
                        marginLeft: 12 * s,
                        flexShrink: 0,
                        fontWeight: 700,
                        fontSize: 46 * s,
                        color: destacada ? '#ffffff' : tema.intenso,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {f.precio}*
                    </div>
                  ) : null}
                </div>
              </Parte>
            );
          })}
        </Encajar>

        {datos.agenda !== false ? (
          <Parte papel="boton">
            <BotonApertura tema={tema} compacto={compacto} cta={c.cta} whatsapp={c.whatsapp} style={{marginTop: compacto ? 22 : 30}} />
          </Parte>
        ) : null}
        {pie ? (
          <Parte papel="pie">
            {/* En una pastilla blanca: puede caer sobre la foto */}
            <div
              style={{
                alignSelf: 'flex-start',
                maxWidth: compacto ? 560 : 760,
                marginTop: compacto ? 12 : 16,
                padding: '6px 16px',
                borderRadius: 14,
                background: 'rgba(255,255,255,0.88)',
                fontSize: compacto ? 19 : 23,
                fontWeight: 600,
                lineHeight: 1.3,
              }}
            >
              {pie}
            </div>
          </Parte>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
