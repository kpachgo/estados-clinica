import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {PlantillaProps} from './tipos';
import {leerPromos} from './Promos';
import {cajaFoto} from './disenos';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {useClinica} from '../lib/clinica';
import {configurarRubro} from '../lib/rubros';
import {Decoraciones, FotoEncuadrada, circulo} from '../componentes/Lienzo';
import {Icono} from '../componentes/Iconos';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';

const SOMBRA = '0 3px 16px rgba(0,0,0,0.45)';

// Diseño "Lateral": foto a la derecha que se funde con el fondo, letras gruesas en cursiva y un ícono por promo.
// Mismos datos que Promos. Dibuja su propio marco (no usa el Lienzo).
// En un video (Resaltar), cada <Parte> entra según su papel (src/video/animacion.tsx); en la imagen no cambia nada.
// Las promos entran fila por fila desde el segundo de la promo principal: aquí la lista es lo principal.
export const PromosLateral: React.FC<PlantillaProps> = ({datos, tema, compacto}) => {
  const c = useClinica();
  const promos = leerPromos(datos);
  const n = promos.length;
  // Una sola promo (la promo de la semana) sale más grande
  const s = (compacto ? 1 : 1.12) * (n > 6 ? 0.78 : n > 4 ? 0.88 : n === 1 ? 1.45 : n === 2 ? 1.2 : 1);
  const encabezado = String(datos.encabezado ?? 'Promociones').toUpperCase();
  // ~0.78 em por letra en Montserrat Black cursiva: el encabezado llena el ancho sin salirse
  const tamEncabezado = Math.min(compacto ? 128 : 140, 940 / (Math.max(encabezado.length, 1) * 0.78));
  const ancho = compacto ? 610 : 700; // la lista queda a la izquierda de la cara de la foto
  const gruesa = (peso: number, tam: number): React.CSSProperties => ({
    fontFamily: FUENTE_GRUESA,
    fontStyle: 'italic',
    fontWeight: peso,
    fontSize: tam,
    textShadow: SOMBRA,
  });

  return (
    <AbsoluteFill style={{background: tema.fondo}}>
      <div
        style={{
          ...circulo(compacto ? 860 : 1000, `color-mix(in srgb, ${tema.barra} 22%, transparent)`),
          top: compacto ? 150 : 170,
          right: compacto ? -250 : -320,
        }}
      />
      <FotoEncuadrada caja={cajaFoto('PromosLateral', compacto ? 'publicacion' : 'estado')} {...datos} />
      <Decoraciones lista={datos.decoraciones} />

      <AbsoluteFill style={{display: 'flex', flexDirection: 'column'}}>
        <Encajar style={{flex: 1, padding: compacto ? '64px 64px 0' : '250px 64px 0'}}>
          <Parte papel="mes">
            <div
              style={{
                ...gruesa(800, compacto ? 44 : 52),
                color: tema.acento,
                letterSpacing: 6,
                textTransform: 'uppercase',
              }}
            >
              {datos.titulo}
            </div>
          </Parte>
          <Parte papel="encabezado">
            <div
              style={{
                ...gruesa(900, tamEncabezado),
                lineHeight: 1,
                whiteSpace: 'nowrap',
                textShadow: `0 0 30px color-mix(in srgb, ${tema.barra} 70%, transparent), ${SOMBRA}`,
              }}
            >
              {encabezado}
            </div>
          </Parte>
          {datos.frase ? (
            <Parte nombre="Frase" en={1.15} como="aparece">
              <div
                style={{
                  fontSize: compacto ? 32 : 38,
                  fontWeight: 600,
                  marginTop: 14,
                  maxWidth: ancho,
                  textShadow: SOMBRA,
                }}
              >
                {datos.frase}
              </div>
            </Parte>
          ) : null}

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 26 * s,
              width: ancho,
              padding: '24px 0',
            }}
          >
            {promos.map((p, i) => (
              <Parte key={i} papel={n === 1 ? 'promo' : 'lista'} fila={n === 1 ? undefined : i} en={1.3 + i * 0.25}>
                <div style={{display: 'flex', alignItems: 'center', gap: 24 * s}}>
                  <div
                    style={{
                      width: 88 * s,
                      height: 88 * s,
                      borderRadius: '50%',
                      border: `3px solid ${tema.barra}`,
                      background: `color-mix(in srgb, ${tema.barra} 18%, transparent)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icono nombre="diente" tam={46 * s} color={tema.texto} />
                  </div>
                  <div style={{lineHeight: 1.12}}>
                    <div style={gruesa(800, 40 * s)}>
                      {p.texto}
                      {n === 1 ? null : (
                        <>
                          {' '}
                          <span style={{fontWeight: 900, color: tema.acento, whiteSpace: 'nowrap'}}>{p.precio}</span>
                        </>
                      )}
                    </div>
                    {/* Una sola promo (la promo de la semana): el precio va grande, en su propia línea */}
                    {n === 1 ? (
                      <Parte papel="precio">
                        <div
                          style={{
                            ...gruesa(900, Math.min(72 * s, 470 / (Math.max(p.precio.length, 1) * 0.62))),
                            color: tema.acento,
                            lineHeight: 1.1,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {p.precio}
                        </div>
                      </Parte>
                    ) : null}
                    {p.detalle ? (
                      <Parte papel="detalle" fila={n === 1 ? undefined : i} en={n === 1 ? undefined : 1.55 + i * 0.25}>
                        <div
                          style={{fontSize: 26 * s, fontWeight: 600, opacity: 0.85, marginTop: 4, textShadow: SOMBRA}}
                        >
                          {p.detalle}
                        </div>
                      </Parte>
                    ) : null}
                  </div>
                </div>
              </Parte>
            ))}
          </div>

          <Parte papel="pie">
            <div style={{fontSize: compacto ? 20 : 24, opacity: 0.75, marginBottom: compacto ? 18 : 26}}>
              {c.restricciones}
            </div>
          </Parte>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: compacto ? 28 : 36,
            }}
          >
            <Parte papel="logo">
              <Img
                src={staticFile('clinica/logo-blanco.png')}
                style={{...(configurarRubro(c).logosAnchos ? {width: compacto ? 380 : 420} : {height: compacto ? 120 : 140}), filter: 'drop-shadow(0 4px 14px rgba(0,0,0,0.45))'}}
              />
            </Parte>
            {datos.agenda !== false ? (
              <Parte papel="boton">
                <div style={{textAlign: 'right'}}>
                  <div style={{...gruesa(700, compacto ? 30 : 36), letterSpacing: 2, textTransform: 'uppercase'}}>
                    {c.cta}
                  </div>
                  <div style={{display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'flex-end'}}>
                    <Icono nombre="whatsapp" tam={compacto ? 58 : 66} color={tema.acento} />
                    <span style={gruesa(900, compacto ? 62 : 72)}>{c.whatsapp}</span>
                  </div>
                </div>
              </Parte>
            ) : null}
          </div>
        </Encajar>
        {/* En el estado la banda baja hasta el borde, pero su texto queda arriba de los 250 px que tapa Instagram */}
        <Parte papel="pie" nombre="Pagos">
          <div
            style={{
              background: tema.banda,
              color: tema.textoBanda,
              textAlign: 'center',
              fontWeight: 700,
              fontSize: compacto ? 26 : 30,
              padding: compacto ? '16px 20px' : '22px 20px 250px',
            }}
          >
            {c.pagos}
          </div>
        </Parte>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
