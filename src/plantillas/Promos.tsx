import React from 'react';
import {PlantillaProps} from './tipos';
import {FUENTE_SCRIPT} from '../marca/fuentes';
import {useClinica} from '../lib/clinica';
import {Agenda} from '../componentes/Agenda';
import {Parte} from '../video/animacion';

import {leerPromos} from '../lib/promos';
export {leerPromos, type Promo} from '../lib/promos';

// datos: { encabezado?, titulo, frase?, promos: [{precio, texto, detalle?}], agenda? (true por defecto) }
// En el estado, "Agenda tu cita" se quita solo con más de 6 promos: si no, no cabe arriba de la zona segura.
// + foto, fotoEstilo, fotoPosicion, decoraciones (los dibuja el Lienzo)
// En un video (Resaltar), cada <Parte> entra según su papel (src/video/animacion.tsx); el logo y el pie, en el Lienzo.
export const Promos: React.FC<PlantillaProps> = ({datos, tema, compacto}) => {
  const c = useClinica();
  const promos = leerPromos(datos);
  const n = promos.length;
  const encabezado = datos.encabezado ?? 'Promociones';
  // ~0.38 em por letra en Great Vibes: "¡Aún estás a tiempo!" se achica para caber en el ancho
  const tamEncabezado = Math.min(compacto ? 140 : 150, 920 / (Math.max(encabezado.length, 1) * 0.38));
  const conAgenda = datos.agenda !== false;
  const lateral = conAgenda && compacto; // en publicación va al lado; en estado, debajo
  // Más promos o menos ancho, letra más chica
  const s = (lateral ? 0.82 : 1) * (n > 6 ? 0.8 : n > 4 ? 0.9 : 1);
  const [unica] = n === 1 ? promos : []; // la promo de la semana: precio grande arriba y el texto debajo

  const lista = (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column'}}>
      {unica ? (
        <Parte papel="promo">
          <div style={{borderLeft: `6px solid ${tema.barra}`, paddingLeft: 28, lineHeight: 1.15}}>
            <Parte papel="precio">
              <div
                style={{
                  fontSize: (lateral ? 100 : 120) * Math.min(1, 6 / Math.max(unica.precio.length, 1)),
                  fontWeight: 700,
                  color: tema.acento,
                  letterSpacing: 2,
                  whiteSpace: 'nowrap',
                }}
              >
                {unica.precio}
              </div>
            </Parte>
            <div style={{fontSize: lateral ? 42 : 50, fontWeight: 700}}>{unica.texto}</div>
            {unica.detalle ? (
              <Parte papel="detalle">
                <div style={{fontSize: lateral ? 28 : 32, fontWeight: 500, opacity: 0.85, marginTop: 6}}>
                  {unica.detalle}
                </div>
              </Parte>
            ) : null}
          </div>
        </Parte>
      ) : null}
      {unica
        ? null
        : promos.map((p, i) => (
            // Aquí la lista es lo principal: entra fila por fila desde el segundo de la promo principal
            <Parte key={i} papel="lista" fila={i} en={1.3 + i * 0.25}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 22 * s,
                  padding: `${12 * s}px 0`,
                  borderBottom: i < n - 1 ? '1px solid rgba(255,255,255,0.16)' : 'none',
                }}
              >
                <div style={{width: 6, alignSelf: 'stretch', background: tema.barra, borderRadius: 3, flexShrink: 0}} />
                <div
                  style={{
                    width: 250 * s,
                    flexShrink: 0,
                    fontSize: 60 * s * Math.min(1, 6 / Math.max(p.precio.length, 1)), // "CERO PRIMA" cabe en la columna
                    fontWeight: 700,
                    color: tema.acento,
                    letterSpacing: 2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {p.precio}
                </div>
                <div style={{lineHeight: 1.2}}>
                  <div style={{fontSize: 36 * s, fontWeight: 700}}>{p.texto}</div>
                  {p.detalle ? <div style={{fontSize: 26 * s, fontWeight: 500, opacity: 0.85}}>{p.detalle}</div> : null}
                </div>
              </div>
            </Parte>
          ))}
    </div>
  );

  return (
    <div style={{display: 'flex', flexDirection: 'column'}}>
      <Parte papel="encabezado">
        <div
          style={{
            fontFamily: FUENTE_SCRIPT,
            fontSize: tamEncabezado,
            color: tema.primario,
            lineHeight: 1,
            textShadow: '0 4px 18px rgba(0,0,0,0.35)',
            whiteSpace: 'nowrap',
          }}
        >
          {encabezado}
        </div>
      </Parte>
      <Parte papel="mes">
        <div
          style={{
            fontSize: compacto ? 64 : 72,
            fontWeight: 600,
            letterSpacing: compacto ? 10 : 12,
            textTransform: 'uppercase',
            lineHeight: 1,
            margin: '0 0 0 90px',
            textShadow: '0 4px 18px rgba(0,0,0,0.35)',
          }}
        >
          {datos.titulo}
        </div>
      </Parte>
      {datos.frase ? (
        <Parte nombre="Frase" en={1.15} como="aparece">
          <div style={{fontSize: compacto ? 34 : 40, fontWeight: 600, marginTop: compacto ? 22 : 30}}>
            {datos.frase}
          </div>
        </Parte>
      ) : null}

      <div style={{display: 'flex', gap: 34, marginTop: compacto ? 26 : 30, alignItems: 'center'}}>
        {lista}
        {lateral ? (
          <>
            <div style={{width: 2, alignSelf: 'stretch', background: tema.barra, opacity: 0.6}} />
            <div style={{width: 300}}>
              <Agenda tema={tema} horizontal={false} />
            </div>
          </>
        ) : null}
      </div>

      <Parte papel="pie">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            marginTop: compacto ? 18 : 22,
            fontSize: compacto ? 20 : 24,
            opacity: 0.8,
          }}
        >
          <div style={{flex: 1, height: 1, background: 'currentColor', opacity: 0.5}} />
          {c.restricciones}
          <div style={{flex: 1, height: 1, background: 'currentColor', opacity: 0.5}} />
        </div>
      </Parte>

      {conAgenda && !compacto && n <= 6 ? (
        <div style={{marginTop: 24}}>
          <Agenda tema={tema} horizontal />
        </div>
      ) : null}
    </div>
  );
};
