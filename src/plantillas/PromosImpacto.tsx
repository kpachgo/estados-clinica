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
import {Parte} from '../video/animacion';

// Letras 3D hechas con sombras: un contorno alrededor, capas hacia abajo y una sombra suave.
// (-webkit-text-stroke deja rayas dentro de las letras de Montserrat, porque sus trazos se cruzan)
export const letras3d = (borde: string, grosor: number, relieve: string, capas: number) => {
  const sombras: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 2 * Math.PI;
    sombras.push(`${(Math.cos(a) * grosor).toFixed(1)}px ${(Math.sin(a) * grosor).toFixed(1)}px 0 ${borde}`);
  }
  for (let y = 1; y <= capas; y++)
    for (const x of [-grosor, 0, grosor]) sombras.push(`${x}px ${grosor + y}px 0 ${relieve}`);
  sombras.push(`0 ${grosor + capas + 8}px 22px rgba(0,0,0,0.22)`);
  return sombras.join(', ');
};

// Diseño "Impacto": fondo claro, título 3D, la primera promo en grande junto a la foto y las demás en una tarjeta blanca.
// Mismos datos que Promos. Dibuja su propio marco (no usa el Lienzo).
// En un video (Resaltar), cada <Parte> entra según su papel (src/video/animacion.tsx); en la imagen no cambia nada.
// El logo y la letra pequeña van dentro de la tarjeta blanca: entran con ella o después.
export const PromosImpacto: React.FC<PlantillaProps> = ({datos, tema, compacto}) => {
  const c = useClinica();
  const [estrella, ...resto] = leerPromos(datos);
  const claro = (p: number) => `color-mix(in srgb, ${tema.intenso} ${p}%, #fff)`;
  const hondo = `color-mix(in srgb, ${tema.intenso} 65%, #000)`;
  const oscuro = c.colores.oscuro;
  const encabezado = String(datos.encabezado ?? 'Promociones').toUpperCase();
  // ~0.74 em por letra en Montserrat Black: el encabezado llena el ancho sin salirse
  const tamEncabezado = Math.min(compacto ? 124 : 132, 950 / (Math.max(encabezado.length, 1) * 0.74));
  // Un nombre muy largo baja de tamaño (sin bajar de ~40 px, para que el 3D se lea) y no pasa de unas 6 líneas
  const tamEstrella = Math.min(compacto ? 46 : 54, 3600 / (Math.max(estrella?.texto.length ?? 1, 1) * 0.75));
  const tamPrecio = estrella ? Math.min(compacto ? 150 : 170, 470 / (Math.max(estrella.precio.length, 1) * 0.66)) : 0;
  const s = (compacto ? 1 : 1.1) * (resto.length > 4 ? 0.88 : 1);
  const gruesa = (peso: number, tam: number, cursiva = false): React.CSSProperties => ({
    fontFamily: FUENTE_GRUESA,
    fontWeight: peso,
    fontSize: tam,
    fontStyle: cursiva ? 'italic' : 'normal',
  });
  const burbuja = (tam: number, p: number, desenfoque: number, pos: React.CSSProperties) => (
    <div style={{...circulo(tam, claro(p)), filter: `blur(${desenfoque}px)`, ...pos}} />
  );

  return (
    <AbsoluteFill
      style={{background: `linear-gradient(165deg, #ffffff 0%, ${claro(10)} 45%, ${claro(30)} 100%)`, color: oscuro}}
    >
      {burbuja(260, 40, 10, {top: compacto ? 120 : 330, right: -70})}
      {burbuja(150, 55, 2, {top: compacto ? 560 : 900, left: -50})}
      {burbuja(300, 35, 16, {top: compacto ? 820 : 1180, right: -110})}
      <FotoEncuadrada caja={cajaFoto('PromosImpacto', compacto ? 'publicacion' : 'estado')} {...datos} />
      <Decoraciones lista={datos.decoraciones} />

      <AbsoluteFill style={{display: 'flex', flexDirection: 'column', padding: compacto ? '56px 0 36px' : '250px 0 0'}}>
        <div style={{textAlign: 'center', padding: '0 40px'}}>
          <Parte papel="encabezado">
            <div
              style={{
                ...gruesa(900, tamEncabezado),
                lineHeight: 1,
                whiteSpace: 'nowrap',
                color: '#ffffff',
                textShadow: letras3d(tema.intenso, 3, hondo, 9),
              }}
            >
              {encabezado}
            </div>
          </Parte>
          <Parte papel="mes">
            <div
              style={{
                ...gruesa(900, compacto ? 72 : 84, true),
                color: tema.intenso,
                letterSpacing: 10,
                textTransform: 'uppercase',
                marginTop: 18,
                lineHeight: 1,
                textShadow: `0 4px 0 ${claro(35)}, 0 10px 20px rgba(0,0,0,0.12)`,
              }}
            >
              {datos.titulo}
            </div>
          </Parte>
          {datos.frase ? (
            <Parte nombre="Frase" en={1.15} como="aparece">
              <div style={{fontSize: compacto ? 30 : 36, fontWeight: 700, marginTop: 14}}>{datos.frase}</div>
            </Parte>
          ) : null}
        </div>

        {/* Al centro: la foto (dibujada atrás), la promo estrella a la derecha y el botón de WhatsApp abajo a la izquierda */}
        <div style={{flex: 1, position: 'relative'}}>
          {estrella ? (
            <div
              style={{
                position: 'absolute',
                right: 40,
                top: 0,
                bottom: 0,
                width: 500,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
              }}
            >
              <Parte papel="promo">
                <div
                  style={{
                    ...gruesa(900, tamEstrella),
                    textTransform: 'uppercase',
                    lineHeight: 1.05,
                    color: '#ffffff',
                    textShadow: letras3d(tema.intenso, 2, hondo, 5),
                  }}
                >
                  {estrella.texto}
                </div>
              </Parte>
              <Parte papel="precio">
                <div
                  style={{
                    ...gruesa(900, tamPrecio),
                    lineHeight: 1.05,
                    whiteSpace: 'nowrap',
                    color: tema.intenso,
                    textShadow: letras3d('#ffffff', 4, hondo, 9),
                    marginTop: 8,
                  }}
                >
                  {estrella.precio}
                </div>
              </Parte>
              {estrella.detalle ? (
                <Parte papel="detalle">
                  <div style={{fontSize: compacto ? 26 : 30, fontWeight: 700, marginTop: 14, maxWidth: 440}}>
                    {estrella.detalle}
                  </div>
                </Parte>
              ) : null}
            </div>
          ) : null}
          {datos.agenda !== false ? (
            // La inclinación (skewX) se queda: <Parte> pone su movimiento antes del transform del botón
            <Parte papel="boton">
              <div
                style={{
                  position: 'absolute',
                  left: 40,
                  bottom: 26,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  background: tema.intenso,
                  color: '#ffffff',
                  padding: '14px 34px 14px 24px',
                  borderRadius: 16,
                  transform: 'skewX(-10deg)',
                  boxShadow: '0 12px 30px rgba(0,0,0,0.2)',
                }}
              >
                <Icono nombre="whatsapp" tam={compacto ? 56 : 64} color="#ffffff" />
                <div style={{width: 2, alignSelf: 'stretch', background: 'rgba(255,255,255,0.6)'}} />
                <div>
                  <div style={gruesa(700, compacto ? 30 : 34, true)}>{c.cta}</div>
                  <div style={gruesa(900, compacto ? 42 : 48, true)}>{c.whatsapp}</div>
                </div>
              </div>
            </Parte>
          ) : null}
        </div>

        <Parte nombre="Tarjeta" en={2.8} como="sube">
          <div
            style={{
              // En el estado baja hasta el borde, como la banda de los otros diseños; su texto termina antes de los 250 px que tapa Instagram
              margin: compacto ? '0 36px' : 0,
              background: '#ffffff',
              borderRadius: compacto ? 40 : '48px 48px 0 0',
              padding: compacto ? '26px 36px' : '40px 76px 270px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.12)',
              display: 'flex',
              gap: 30,
              alignItems: 'center',
            }}
          >
            <div style={{flex: 1}}>
              {resto.length ? (
                <>
                  <Parte papel="lista" fila={0} nombre="También este mes">
                    <div
                      style={{
                        ...gruesa(800, 26 * s, true),
                        color: tema.intenso,
                        textTransform: 'uppercase',
                        letterSpacing: 2,
                        marginBottom: 10 * s,
                      }}
                    >
                      También este mes
                    </div>
                  </Parte>
                  {resto.map((p, i) => (
                    <Parte key={i} papel="lista" fila={i + 1}>
                      <div style={{display: 'flex', alignItems: 'baseline', gap: 18, padding: `${5 * s}px 0`}}>
                        <div
                          style={{
                            ...gruesa(800, 34 * s * Math.min(1, 7 / Math.max(p.precio.length, 1))),
                            color: tema.intenso,
                            width: 170 * s,
                            flexShrink: 0,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {p.precio}
                        </div>
                        <div style={{lineHeight: 1.15}}>
                          <span style={{fontSize: 27 * s, fontWeight: 700}}>{p.texto}</span>
                          {p.detalle ? (
                            <span style={{fontSize: 21 * s, fontWeight: 500, opacity: 0.75}}> · {p.detalle}</span>
                          ) : null}
                        </div>
                      </div>
                    </Parte>
                  ))}
                </>
              ) : (
                <Parte papel="pie" nombre="Dirección">
                  <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 26}}>
                    <Icono nombre="pin" tam={44} color={tema.intenso} />
                    <div>
                      <div style={{fontWeight: 700, letterSpacing: 3, fontSize: 22}}>VISÍTANOS</div>
                      <div style={{fontWeight: 600}}>{c.direccion}</div>
                    </div>
                  </div>
                </Parte>
              )}
              <Parte papel="pie">
                <div style={{fontSize: compacto ? 18 : 22, opacity: 0.6, marginTop: 12}}>{c.restricciones}</div>
              </Parte>
            </div>
            <div style={{width: 250, textAlign: 'center', flexShrink: 0}}>
              <Parte papel="logo" en={3} como="rebote">
                <Img src={staticFile('clinica/logo-color.png')} style={configurarRubro(c).logosAnchos ? {width: 240} : {height: compacto ? 120 : 140}} />
              </Parte>
              <Parte papel="pie" nombre="Pagos">
                <div
                  style={{fontSize: compacto ? 18 : 21, fontWeight: 600, marginTop: 10, lineHeight: 1.25, opacity: 0.8}}
                >
                  {c.pagos}
                </div>
              </Parte>
            </div>
          </div>
        </Parte>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
