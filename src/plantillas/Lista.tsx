import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {PlantillaProps} from './tipos';
import {useClinica} from '../lib/clinica';
import {Decoraciones} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';
import {Icono} from '../componentes/Iconos';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {Boton, Contacto, Etiqueta, Fondo, Logo, Modo, Oferta, Titulo, useColores} from '../software/piezas';

// Lista clara y corta: "Con InciSoft puedes…", "Lo que mides con…", "Aprende sobre…" (referencia: una tarjeta blanca
// con viñetas de diente de Dentalink). Arriba el logo, la etiqueta y el título; después, una tarjeta blanca grande con
// la intro y las líneas (cada una con su diente), y abajo un globo de nota con su piquito y, a su lado, un círculo con
// la foto (o el diente sobre el degradado de la marca). Termina con la oferta (si hay), el botón y el contacto.
// datos: { etiqueta?, titulo (*x* en color, [x] en píldora), intro? (una línea antes de la lista: "Con InciSoft puedes:"),
//          lineas [] (2 a 7), masLineas? (true = "Y mucho más…" en cursiva), nota? (el globo, 1 o 2 frases),
//          foto? (en un círculo junto al globo, con su encuadre fotoPosicion/fotoPosicionX/fotoZoom; sin foto, el diente),
//          cta?, oferta?, hasta?, encabezado? (el mensaje de una variación), fondo? (claro | noche), decoraciones? }

// El círculo junto al globo (borde blanco y sombra): la foto con su encuadre, o el ícono diente sobre el degradado de la marca
const Circulo: React.FC<{datos: any; modo: Modo; tam: number}> = ({datos, modo, tam}) => {
  const k = useColores(modo);
  const x = datos.fotoPosicionX ?? 50;
  const y = datos.fotoPosicion ?? 30;
  const zoom = datos.fotoZoom ?? 100;
  return (
    <Parte nombre="Foto" en={3.2} como="rebote">
      <div
        style={{
          width: tam,
          height: tam,
          borderRadius: '50%',
          overflow: 'hidden',
          flexShrink: 0,
          border: '6px solid #ffffff',
          boxSizing: 'border-box',
          boxShadow: k.sombra,
          background: `linear-gradient(135deg, ${k.principal}, ${k.acento})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {datos.foto ? (
          <Img
            src={staticFile(datos.foto)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: `${x}% ${y}%`,
              transform: `scale(${zoom / 100})`,
              transformOrigin: `${x}% ${y}%`,
              display: 'block',
            }}
          />
        ) : (
          <Icono nombre="diente" tam={tam * 0.5} color="#ffffff" grosor={2.4} />
        )}
      </div>
    </Parte>
  );
};

// El globo de nota (blanco en los dos fondos, con borde del color de la marca y texto oscuro) y su círculo al lado.
// El piquito es un cuadrado blanco girado 45° que solo dibuja sus bordes de arriba y de la derecha: queda como la
// punta del globo, apuntando al círculo.
const Nota: React.FC<{nota: string; datos: any; modo: Modo; tam: number; circulo: number}> = ({
  nota,
  datos,
  modo,
  tam,
  circulo,
}) => {
  const k = useColores(modo);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: tam * 0.8}}>
      <Parte nombre="Nota" en={3.4} como="sube">
        <div
          style={{
            flex: 1,
            minWidth: 0,
            background: '#ffffff',
            border: `3px solid ${k.principal}`,
            borderRadius: 28,
            padding: '0.8em 1.1em',
            position: 'relative',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: -11,
              top: '50%',
              width: 16,
              height: 16,
              transform: 'translateY(-50%) rotate(45deg)',
              background: '#ffffff',
              borderTop: `3px solid ${k.principal}`,
              borderRight: `3px solid ${k.principal}`,
            }}
          />
          <div
            style={{fontFamily: FUENTE_GRUESA, fontStyle: 'italic', fontWeight: 600, fontSize: tam, lineHeight: 1.3, color: '#3c4c60'}}
          >
            {nota}
          </div>
        </div>
      </Parte>
      <Circulo datos={datos} modo={modo} tam={circulo} />
    </div>
  );
};

export const Lista: React.FC<PlantillaProps> = ({datos, compacto}) => {
  const clinica = useClinica();
  const modo: Modo = datos.fondo === 'noche' ? 'noche' : 'claro';
  const k = useColores(modo);
  // Publicación 1080×1350; historia 1080×1920 con 250 px libres arriba y abajo (los tapa Instagram)
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, titulo: 82, linea3: 42, linea5: 36, linea7: 30, circulo: 190, nota: 30, oferta: 30, boton: 38, contacto: 28, gap: 22}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, titulo: 92, linea3: 48, linea5: 42, linea7: 34, circulo: 220, nota: 34, oferta: 32, boton: 44, contacto: 30, gap: 24};
  // En una variación el encabezado es el mensaje ("Últimos días"): va en la etiqueta, más grande
  const etiqueta = datos.encabezado || datos.etiqueta;
  const lineas: string[] = (datos.lineas || []).slice(0, 7);
  // La letra crece cuando hay menos líneas (2-3 grandes, 6-7 chicas) y baja si las líneas son largas; Encajar la
  // achica si todavía no alcanza
  const lineaBase = lineas.length <= 3 ? s.linea3 : lineas.length <= 5 ? s.linea5 : s.linea7;
  const promedio = lineas.length ? lineas.reduce((a, l) => a + l.length, 0) / lineas.length : 0;
  const tamLinea = Math.round(lineaBase * (promedio > 45 ? 0.85 : 1));
  const tamIntro = Math.round(tamLinea * 1.1);
  const nota = (datos.nota || '').trim();

  return (
    <AbsoluteFill>
      <Fondo modo={modo} />
      <Decoraciones lista={datos.decoraciones} />
      <AbsoluteFill style={{padding: s.pad, display: 'flex', flexDirection: 'column', gap: s.gap}}>
        <Logo modo={modo} ancho={s.logo} />
        <div style={{display: 'flex', flexDirection: 'column', gap: s.gap, marginTop: s.gap * 0.6}}>
          {etiqueta ? <Etiqueta texto={etiqueta} modo={modo} tam={datos.encabezado ? s.etiqueta * 1.35 : s.etiqueta} /> : null}
          <Titulo texto={datos.titulo ?? ''} modo={modo} max={s.titulo} ancho={940} lineas={compacto ? 3 : 4} />
        </div>

        {/* La tarjeta y el globo de nota: la parte que crece. Si no caben, se achican juntos (Encajar) en vez de
            empujar el botón. La tarjeta siempre es blanca con texto oscuro, también en el fondo noche. */}
        <Encajar style={{flex: 1, marginTop: s.gap * 0.5}} interior={{justifyContent: 'center', gap: s.gap}} minimo={0.5}>
          <div
            style={{
              background: '#ffffff',
              borderRadius: 40,
              padding: `${s.gap * 1.4}px`,
              boxShadow: k.sombra,
              display: 'flex',
              flexDirection: 'column',
              gap: tamLinea * 0.6,
            }}
          >
            {datos.intro ? (
              <Parte papel="detalle">
                <div style={{fontFamily: FUENTE_GRUESA, fontWeight: 800, fontSize: tamIntro, lineHeight: 1.2, color: k.principal}}>
                  {datos.intro}
                </div>
              </Parte>
            ) : null}
            {lineas.map((l, i) => (
              <Parte papel="lista" fila={i} key={i}>
                <div style={{display: 'flex', gap: tamLinea * 0.5, alignItems: 'flex-start'}}>
                  <Icono nombre="diente" tam={tamLinea * 1.3} color={k.principal} grosor={2.2} />
                  <div style={{flex: 1, minWidth: 0, fontSize: tamLinea, lineHeight: 1.32, fontWeight: 600, color: '#3c4c60', overflowWrap: 'break-word'}}>
                    {l}
                  </div>
                </div>
              </Parte>
            ))}
            {datos.masLineas ? (
              <Parte papel="lista" fila={lineas.length}>
                <div
                  style={{
                    fontFamily: FUENTE_GRUESA,
                    fontStyle: 'italic',
                    fontWeight: 700,
                    fontSize: tamLinea * 0.9,
                    color: '#7b8a9e',
                    paddingLeft: tamLinea * 1.8,
                  }}
                >
                  Y mucho más…
                </div>
              </Parte>
            ) : null}
          </div>

          {nota ? <Nota nota={nota} datos={datos} modo={modo} tam={s.nota} circulo={s.circulo} /> : null}
        </Encajar>

        {datos.oferta ? <Oferta texto={datos.oferta} hasta={datos.hasta} modo={modo} tam={s.oferta} /> : null}

        {/* La llamada a la acción */}
        <div style={{display: 'flex', flexDirection: 'column', gap: s.gap * 0.6, alignItems: 'flex-start'}}>
          <Boton texto={datos.cta || clinica.cta || 'Solicita tu demo gratis'} modo={modo} tam={s.boton} />
          <Contacto modo={modo} tam={s.contacto} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
