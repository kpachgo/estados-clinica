import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {PlantillaProps} from './tipos';
import {leerPromos} from './Promos';
import {cajaFoto} from './disenos';
import {FUENTE_GRUESA, FUENTE_SCRIPT} from '../marca/fuentes';
import {useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';
import {Decoraciones, FotoEncuadrada, circulo} from '../componentes/Lienzo';
import {Footer} from '../componentes/Footer';
import {Icono} from '../componentes/Iconos';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';

const SOMBRA = '0 4px 18px rgba(0,0,0,0.4)';

// Diseño "Tarjetas": la foto de fondo a media luz, el título al centro y cada promo en una tarjeta de vidrio.
// Mismos datos que Promos. Dibuja su propio marco (no usa el Lienzo).
// En un video (Resaltar), cada <Parte> entra según su papel (src/video/animacion.tsx); en la imagen no cambia nada.
// Las tarjetas entran una por una desde el segundo de la promo principal: aquí la lista es lo principal.
export const PromosTarjetas: React.FC<PlantillaProps> = ({datos, tema, compacto}) => {
  const c = useClinica();
  const promos = leerPromos(datos);
  const n = promos.length;
  // Una sola (la promo de la semana) más grande; más de 6, más chicas (en el estado, más todavía: si no, empujan el pie)
  const s = (compacto ? 1 : 1.15) * (n > 6 ? (compacto ? 0.82 : 0.72) : n === 1 ? 1.4 : 1);
  const encabezado = datos.encabezado ?? 'Promociones';
  // ~0.38 em por letra en Great Vibes: un encabezado largo se achica para caber en el ancho
  const tamEncabezado = Math.min(compacto ? 112 : 136, 940 / (Math.max(encabezado.length, 1) * 0.38));

  return (
    <AbsoluteFill style={{background: tema.fondo}}>
      {datos.foto ? null : (
        <>
          <div style={{...circulo(900, tema.suave), top: -320, right: -360}} />
          <div style={{...circulo(620, tema.suave), bottom: 260, left: -320}} />
        </>
      )}
      <FotoEncuadrada caja={cajaFoto('PromosTarjetas', compacto ? 'publicacion' : 'estado')} {...datos} />
      <Decoraciones lista={datos.decoraciones} />

      <AbsoluteFill style={{display: 'flex', flexDirection: 'column'}}>
        <Encajar
          style={{flex: 1, textAlign: 'center', padding: compacto ? '44px 60px 0' : '250px 60px 0'}}
          interior={{alignItems: 'center'}}
        >
          <Parte papel="logo">
            <Img
              src={staticFile('clinica/logo-blanco.png')}
              style={{...(configurarRubro(c).logosAnchos ? {width: compacto ? 340 : 380} : {height: compacto ? 104 : 120}), filter: 'drop-shadow(0 4px 14px rgba(0,0,0,0.45))'}}
            />
          </Parte>
          <Parte papel="encabezado">
            <div
              style={{
                fontFamily: FUENTE_SCRIPT,
                fontSize: tamEncabezado,
                color: tema.primario,
                lineHeight: 1,
                marginTop: compacto ? 6 : 20,
                textShadow: SOMBRA,
                whiteSpace: 'nowrap',
              }}
            >
              {encabezado}
            </div>
          </Parte>
          <Parte papel="mes">
            <div
              style={{
                fontSize: compacto ? 56 : 72,
                fontWeight: 600,
                letterSpacing: compacto ? 12 : 14,
                textTransform: 'uppercase',
                lineHeight: 1,
                textShadow: SOMBRA,
              }}
            >
              {datos.titulo}
            </div>
          </Parte>
          {datos.frase ? (
            <Parte nombre="Frase" en={1.15} como="aparece">
              <div style={{fontSize: compacto ? 30 : 38, fontWeight: 600, marginTop: 14, textShadow: SOMBRA}}>
                {datos.frase}
              </div>
            </Parte>
          ) : null}

          <div
            style={{
              flex: 1,
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', // columnas iguales aunque un texto sea largo
              gap: 18 * s,
              alignContent: 'center',
              padding: compacto ? '22px 0' : '28px 0',
            }}
          >
            {promos.map((p, i) => (
              <Parte key={i} papel={n === 1 ? 'promo' : 'lista'} fila={n === 1 ? undefined : i} en={1.3 + i * 0.25}>
                <div
                  style={{
                    // Si quedan impares, la última ocupa las dos columnas
                    gridColumn: n % 2 && i === n - 1 ? 'span 2' : undefined,
                    background: 'rgba(255,255,255,0.10)',
                    border: '1.5px solid rgba(255,255,255,0.24)',
                    borderRadius: 26,
                    backdropFilter: 'blur(12px)',
                    padding: `${18 * s}px ${24 * s}px`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
                  }}
                >
                  <Parte papel="precio" fila={n === 1 ? undefined : i} en={n === 1 ? undefined : 1.5 + i * 0.25}>
                    <div
                      style={{
                        fontFamily: FUENTE_GRUESA,
                        fontWeight: 800,
                        // ~0.7 em por letra: "CERO PRIMA" cabe en los ~400 px de la tarjeta (en los dos formatos)
                        fontSize: Math.min(64 * s, 390 / (Math.max(p.precio.length, 1) * 0.7)),
                        color: tema.acento,
                        lineHeight: 1.05,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {p.precio}
                    </div>
                  </Parte>
                  <div style={{fontSize: 30 * s, fontWeight: 700, marginTop: 6 * s, lineHeight: 1.15}}>{p.texto}</div>
                  {p.detalle ? (
                    <div style={{fontSize: 22 * s, fontWeight: 500, opacity: 0.8, marginTop: 4}}>{p.detalle}</div>
                  ) : null}
                </div>
              </Parte>
            ))}
          </div>

          <Parte papel="pie">
            <div style={{fontSize: compacto ? 20 : 24, opacity: 0.75}}>{c.restricciones}</div>
          </Parte>
          {datos.agenda !== false ? (
            <Parte papel="boton">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  marginTop: compacto ? 14 : 24,
                  background: tema.acento,
                  color: '#1a1a1a',
                  borderRadius: 999,
                  padding: compacto ? '14px 40px' : '18px 48px',
                  fontFamily: FUENTE_GRUESA,
                  fontWeight: 800,
                  fontSize: compacto ? 30 : 36,
                  letterSpacing: 1,
                  textTransform: 'uppercase',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
                }}
              >
                <Icono nombre="whatsapp" tam={compacto ? 40 : 46} color="#1a1a1a" />
                {c.cta}
              </div>
            </Parte>
          ) : null}
        </Encajar>
        <div style={{marginTop: compacto ? 22 : 24}}>
          <Footer tema={tema} compacto={compacto} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
