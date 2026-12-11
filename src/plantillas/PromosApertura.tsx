import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {PlantillaProps} from './tipos';
import {leerPromos} from './Promos';
import {cajaFoto} from './disenos';
import {Tema, temas} from '../marca/temas';
import {Clinica, useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';
import {tamTexto} from '../estilos/estilo';
import {Decoraciones, FotoEncuadrada} from '../componentes/Lienzo';
import {Icono} from '../componentes/Iconos';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';
import type {Formato} from '../lib/calendario';
import {DORADO, ROJO} from '../componentes/AdornosNavidad';

// Piezas de la marca que comparte el estilo de Apertura (src/estilos/apertura.tsx)
export const oscuro = (c: Clinica) => c.colores.oscuro;
export const claroDe = (t: Tema, p: number) => `color-mix(in srgb, ${t.intenso} ${p}%, #ffffff)`;
export const fondoApertura = (t: Tema) =>
  `linear-gradient(180deg, #ffffff 0%, ${claroDe(t, 5)} 55%, ${claroDe(t, 14)} 100%)`;
// Em medio de Quicksand Bold (minúsculas) para tamTexto
export const EM = 0.5;

// La ola de abajo, con su línea blanca. Va encima de la foto: tapa el corte de un recorte.
// ancho y alto: los de las portadas (por defecto, los de la pieza)
// Siempre en el azul de la marca (tema "marca"), con cualquier tema: es parte de la identidad (lo pidió el usuario).
// luces: una tira de luces de Navidad sobre la línea blanca (src/componentes/AdornosNavidad.tsx)
export const Ola: React.FC<{compacto: boolean; ancho?: number; alto?: number; luces?: boolean}> = ({compacto, ancho, alto, luces}) => {
  const tema = temas(useClinica()).marca;
  return (
  <svg
    width={ancho ?? 1080}
    height={alto ?? (compacto ? 200 : 300)}
    viewBox="0 0 1080 330"
    preserveAspectRatio="none"
    style={{position: 'absolute', left: 0, bottom: 0}}
  >
    <path d="M0 110 C 220 40, 420 40, 600 95 S 930 150, 1080 70 L1080 330 L0 330Z" fill={claroDe(tema, 40)} opacity={0.9} />
    <path d="M0 175 C 240 105, 470 120, 640 165 S 940 215, 1080 150 L1080 330 L0 330Z" fill={tema.intenso} />
    <path d="M0 175 C 240 105, 470 120, 640 165 S 940 215, 1080 150" fill="none" stroke="#ffffff" strokeWidth={9} />
    {/* Puntos redondos a lo largo de la línea: una pasada por color, corridas */}
    {luces
      ? [ROJO, DORADO, '#ffffff'].map((c, i) => (
          <path
            key={c}
            d="M0 175 C 240 105, 470 120, 640 165 S 940 215, 1080 150"
            fill="none"
            stroke={c}
            strokeWidth={20}
            strokeLinecap="round"
            strokeDasharray="0 105"
            strokeDashoffset={-35 * i - 15}
          />
        ))
      : null}
  </svg>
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

// Diseño "Apertura" (pedido por el usuario sobre su propia maqueta): fondo claro; arriba a la izquierda la frase
// pequeña en oscuro, el título del color del tema y el bracket del logo; el logo a color arriba a la derecha; el
// encabezado enorme en oscuro y mayúsculas (en las variaciones es el mensaje); la lista en tarjetas blancas (la primera
// se destaca en color; sin promos, los valores de la clínica); la persona grande a la derecha, sin marco, que se
// corta en la ola. Mismos datos que Promos. Dibuja su propio marco.
export const PromosApertura: React.FC<PlantillaProps> = ({datos, tema, compacto}) => {
  const c = useClinica();
  const formato: Formato = compacto ? 'publicacion' : 'estado';
  const promos = leerPromos(datos);
  const filas: Fila[] = promos.length
    ? promos.map((p) => ({texto: p.texto, detalle: p.detalle, precio: p.precio, icono: 'diente'}))
    : (c.valores ?? []).map((v) => ({texto: v.texto, icono: v.icono}));
  const izquierda = compacto ? 600 : 640; // lo de arriba a la izquierda (a la derecha va el logo)
  const titulo = String(datos.titulo ?? '');
  const frase = String(datos.frase ?? '');
  const encabezado = String(datos.encabezado ?? 'Promociones').toUpperCase();
  // El encabezado no pasa de la cara (publicación); en la historia la persona está más abajo y usa todo el ancho
  const anchoEnc = compacto ? 660 : 940;
  // En una línea si cabe a buen tamaño ("GRAN APERTURA"); si no, en dos (las variaciones largas)
  const maxEnc = compacto ? 96 : 124;
  const unaLinea = tamTexto(encabezado, maxEnc, anchoEnc, 0.68, 1);
  const tamEnc = unaLinea >= maxEnc * 0.6 ? unaLinea : tamTexto(encabezado, maxEnc, anchoEnc, 0.68, 2);
  const s = (filas.length <= 3 ? 1 : filas.length <= 5 ? 0.86 : 0.74) * (compacto ? 0.8 : 1);
  const anchos = configurarRubro(c).logosAnchos;

  return (
    <AbsoluteFill style={{background: fondoApertura(tema), color: oscuro(c)}}>
      {/* Sin foto, un círculo claro ocupa su lugar */}
      {datos.foto ? null : (
        <div
          style={{
            position: 'absolute',
            borderRadius: '50%',
            background: claroDe(tema, 16),
            width: compacto ? 760 : 980,
            height: compacto ? 760 : 980,
            right: compacto ? -260 : -360,
            bottom: compacto ? -120 : -40,
          }}
        />
      )}
      {/* Encuadre desde arriba por defecto: una foto vertical (de cuerpo entero) no pierde la cabeza en la orilla de la caja */}
      <FotoEncuadrada caja={cajaFoto('PromosApertura', formato)} {...datos} fotoPosicion={datos.fotoPosicion ?? 0} />
      <Decoraciones lista={datos.decoraciones} />
      <Ola compacto={compacto} />

      <AbsoluteFill
        style={{display: 'flex', flexDirection: 'column', padding: compacto ? '56px 64px 140px' : '250px 64px 250px'}}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 30}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', maxWidth: izquierda, paddingTop: compacto ? 20 : 24}}>
            {frase ? (
              <Parte nombre="Frase" en={0.7} como="sube">
                <div style={{fontWeight: 600, fontSize: tamTexto(frase, compacto ? 42 : 50, izquierda, EM, 1), lineHeight: 1.1}}>
                  {frase}
                </div>
              </Parte>
            ) : null}
            {titulo ? (
              <Parte papel="mes">
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: tamTexto(titulo, compacto ? 86 : 100, izquierda, EM, 1),
                    lineHeight: 1.05,
                    letterSpacing: '-0.015em',
                    color: tema.intenso,
                  }}
                >
                  {titulo}
                </div>
              </Parte>
            ) : null}
            <Parte nombre="Bracket" en={1.1} como="pinta">
              <Brackets ancho={compacto ? 230 : 280} color={tema.intenso} style={{marginTop: compacto ? 14 : 18}} />
            </Parte>
          </div>
          <Parte papel="logo">
            <Img
              src={staticFile('clinica/logo-color.png')}
              style={{...(anchos ? {width: compacto ? 300 : 360} : {height: compacto ? 150 : 180}), flexShrink: 0}}
            />
          </Parte>
        </div>

        {/* El encabezado es el mensaje de las variaciones ("QUEDAN 2 DÍAS"): grande, oscuro, a la vista */}
        <Parte papel="encabezado">
          <div
            style={{
              fontWeight: 700,
              fontSize: tamEnc,
              lineHeight: 1,
              letterSpacing: '0.02em',
              maxWidth: anchoEnc,
              marginTop: compacto ? 60 : 90,
            }}
          >
            {encabezado}
          </div>
        </Parte>

        {/* Si no caben, Encajar achica las tarjetas en vez de sacarlas de la pieza */}
        <Encajar
          style={{flex: 1, paddingTop: compacto ? 36 : 50}}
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
                    maxWidth: compacto ? 560 : 700,
                    background: destacada ? tema.intenso : '#ffffff',
                    color: destacada ? '#ffffff' : oscuro(c),
                    borderRadius: 26 * s,
                    padding: `${16 * s}px ${30 * s}px ${16 * s}px ${16 * s}px`,
                    boxShadow: '0 16px 36px rgba(15,27,38,0.13)',
                  }}
                >
                  <div
                    style={{
                      width: 78 * s,
                      height: 78 * s,
                      flexShrink: 0,
                      borderRadius: 22 * s,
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
                      {f.precio}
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
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
