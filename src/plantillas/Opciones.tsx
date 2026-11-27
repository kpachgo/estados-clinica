import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PlantillaProps} from './tipos';
import {Decoraciones} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';
import {Icono} from '../componentes/Iconos';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {Boton, Contacto, Etiqueta, Fondo, Logo, Modo, Oferta, Texto, Titulo, useColores} from '../software/piezas';
import {tamTexto} from '../estilos/estilo';

// Dos o tres formas de tener InciSoft, todas buenas (local, en la nube o híbrida), y una invitación a cotizar.
// No es malo contra bueno: cada opción va en una tarjeta blanca con su ícono y sus ✓. Nunca salen precios.
// datos: { etiqueta?, titulo (*x* en color, [x] en píldora), opcionNIcono / opcionNTitulo / opcionNPuntos [] (N = 1, 2, 3;
//          la tercera es opcional: sin título no sale), frase?, cta? (por defecto "Cotiza tu personalización"), oferta?, hasta?,
//          encabezado? (el mensaje de una variación; va en la etiqueta, más grande), fondo? (claro | noche), decoraciones?,
//          destacada? (1, 2 o 3: esa tarjeta se destaca como la "más elegida"; sin ella o con una opción que no sale, nada),
//          destacadaTexto? (el texto de la cinta; por defecto "La más elegida"), periodo? (una línea centrada arriba del botón) }

// El círculo "o" entre dos opciones, del color de la marca (como el VS del Comparativo, más chico)
const O: React.FC<{modo: Modo; tam: number}> = ({modo, tam}) => {
  const k = useColores(modo);
  return (
    <Parte nombre="O" en={2.4} como="rebote">
      <div
        style={{
          width: tam,
          height: tam,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${k.principal}, ${k.acento})`,
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FUENTE_GRUESA,
          fontWeight: 800,
          fontSize: 34,
          lineHeight: 1,
          boxShadow: `0 10px 26px ${k.principal}88`,
          border: '4px solid #ffffff',
          flexShrink: 0,
        }}
      >
        o
      </div>
    </Parte>
  );
};

// Una tarjeta con una forma de tener InciSoft. Publicación: el círculo arriba y el texto debajo, centrado.
// Historia: una fila, con el círculo a la izquierda. La tarjeta siempre es blanca (también en el fondo noche),
// por eso el título va en el oscuro de la marca y los puntos en un gris que se lee sobre blanco.
const Opcion: React.FC<{
  icono: string;
  titulo: string;
  puntos: string[];
  modo: Modo;
  tam: number;
  fila: number;
  compacto: boolean;
  destacada: boolean;
  destacadaTexto: string;
  numOpciones: number;
}> = ({icono, titulo, puntos, modo, tam, fila, compacto, destacada, destacadaTexto, numOpciones}) => {
  const k = useColores(modo);
  // La cinta va en una sola línea: la letra se achica para caber en ~70 % de la tarjeta en la historia,
  // y en ~80 % en la publicación (unos 340 px con 2 opciones y 250 con 3, para no tapar el círculo del ícono).
  const anchoCinta = !compacto ? 580 : numOpciones === 2 ? 340 : 250;
  const letraCinta = tamTexto(destacadaTexto, tam * 0.7, anchoCinta, 0.66, 1);
  // El relleno conserva la proporción del original (tam*0.26 y tam*0.8 sobre letra tam*0.7).
  const padVCinta = (letraCinta * 0.26) / 0.7;
  const padHCinta = (letraCinta * 0.8) / 0.7;
  // La mitad del alto de la cinta: lo que queda dentro de la tarjeta y hay que dejar libre para el título.
  const medioCinta = Math.round((letraCinta * 1.15 + padVCinta * 2) / 2);
  return (
    <Parte papel="lista" fila={fila}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: compacto ? 'column' : 'row',
          alignItems: 'center',
          minWidth: 0,
          gap: tam * 0.8,
          paddingTop: destacada ? tam * 0.9 + medioCinta : tam * 0.9,
          paddingRight: tam * 0.9,
          paddingBottom: tam * 0.9,
          paddingLeft: tam * 0.9,
          background: '#ffffff',
          borderRadius: tam * 1.1,
          boxShadow: destacada ? `0 0 0 4px ${k.principal}, 0 28px 70px ${k.principal}55` : k.sombra,
        }}
      >
        {destacada ? (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: !compacto ? tam * 0.9 : '50%',
              transform: !compacto ? 'translateY(-50%)' : 'translate(-50%, -50%)',
              maxWidth: !compacto ? '70%' : 'calc(100% - 20px)',
              textAlign: 'center',
              whiteSpace: 'nowrap',
              background: k.principal,
              color: '#ffffff',
              fontFamily: FUENTE_GRUESA,
              fontWeight: 800,
              fontSize: letraCinta,
              lineHeight: 1.15,
              padding: `${padVCinta}px ${padHCinta}px`,
              borderRadius: 999,
              zIndex: 2,
            }}
          >
            {destacadaTexto}
          </div>
        ) : null}
        <div
          style={{
            width: tam * 2.4,
            height: tam * 2.4,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${k.principal}, ${k.acento})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: `0 12px 30px ${k.principal}66`,
          }}
        >
          <Icono nombre={icono} tam={tam * 1.3} color="#ffffff" grosor={2.4} />
        </div>
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: tam * 0.5,
            alignItems: compacto ? 'center' : 'flex-start',
          }}
        >
          <div
            style={{
              fontFamily: FUENTE_GRUESA,
              fontWeight: 800,
              fontSize: tam * 1.05,
              lineHeight: 1.1,
              color: k.oscuro,
              textAlign: compacto ? 'center' : 'left',
              overflowWrap: 'break-word',
            }}
          >
            {titulo}
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: tam * 0.4, minWidth: 0, width: '100%'}}>
            {puntos.map((p, i) => (
              <div key={i} style={{display: 'flex', gap: tam * 0.45, alignItems: 'flex-start'}}>
                <Icono nombre="check" tam={tam * 0.8} color={k.principal} grosor={2.8} />
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: tam * 0.78,
                    lineHeight: 1.3,
                    fontWeight: 600,
                    color: '#3c4c60',
                    overflowWrap: 'break-word',
                  }}
                >
                  {p}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Parte>
  );
};

export const Opciones: React.FC<PlantillaProps> = ({datos, compacto}) => {
  const modo: Modo = datos.fondo === 'noche' ? 'noche' : 'claro';
  const k = useColores(modo);
  // Publicación 1080×1350; historia 1080×1920 con 250 px libres arriba y abajo (los tapa Instagram)
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, titulo: 76, opcion: 26, o: 70, frase: 34, oferta: 30, boton: 38, contacto: 28, gap: 20}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, titulo: 84, opcion: 28, o: 70, frase: 36, oferta: 32, boton: 44, contacto: 30, gap: 22};
  // En una variación el encabezado es el mensaje ("Últimos días"): va en la etiqueta, más grande
  const etiqueta = datos.encabezado || datos.etiqueta;
  // Las opciones con título (la tercera sin título no sale)
  const opciones = [1, 2, 3]
    .map((i) => ({
      n: i,
      icono: datos[`opcion${i}Icono`] || 'check',
      titulo: datos[`opcion${i}Titulo`] || '',
      puntos: datos[`opcion${i}Puntos`] || [],
    }))
    .filter((o) => o.titulo);
  // Con menos opciones hay más espacio: las tarjetas crecen (si no caben, Encajar las achica)
  s.opcion = Math.round(s.opcion * (compacto ? (opciones.length === 2 ? 1.3 : 1.15) : opciones.length === 2 ? 1.25 : 1.1));
  // La tarjeta destacada (como la "más elegida" de una tabla de precios SaaS), si su opción sale
  const destacada = Number(datos.destacada) || 0;
  const hayDestacada = opciones.some((o) => o.n === destacada);
  const textoCinta = datos.destacadaTexto || 'La más elegida';

  // Publicación: columnas iguales (con dos, la "o" va entre ellas). Historia: una sobre otra, con la "o" en medio.
  // Con tarjeta destacada, un margen arriba para que la cinta sobresalga sin pisar el título ni a las vecinas.
  const margenCinta = hayDestacada ? {marginTop: Math.round(s.opcion * 1.1)} : {};
  const tarjetas = compacto ? (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: opciones.length === 2 ? 'minmax(0, 1fr) auto minmax(0, 1fr)' : `repeat(${opciones.length}, minmax(0, 1fr))`,
        gap: s.gap,
        alignItems: 'stretch',
        ...margenCinta,
      }}
    >
      {opciones.length === 2 ? (
        <>
          <Opcion {...opciones[0]} modo={modo} tam={s.opcion} fila={0} compacto={compacto} destacada={opciones[0].n === destacada} destacadaTexto={textoCinta} numOpciones={opciones.length} />
          <div style={{display: 'flex', alignItems: 'center'}}>
            <O modo={modo} tam={s.o} />
          </div>
          <Opcion {...opciones[1]} modo={modo} tam={s.opcion} fila={1} compacto={compacto} destacada={opciones[1].n === destacada} destacadaTexto={textoCinta} numOpciones={opciones.length} />
        </>
      ) : (
        opciones.map((o, i) => <Opcion key={i} {...o} modo={modo} tam={s.opcion} fila={i} compacto={compacto} destacada={o.n === destacada} destacadaTexto={textoCinta} numOpciones={opciones.length} />)
      )}
    </div>
  ) : (
    <div style={{display: 'flex', flexDirection: 'column', gap: s.gap, ...margenCinta}}>
      {opciones.length === 2 ? (
        <>
          <Opcion {...opciones[0]} modo={modo} tam={s.opcion} fila={0} compacto={compacto} destacada={opciones[0].n === destacada} destacadaTexto={textoCinta} numOpciones={opciones.length} />
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <O modo={modo} tam={s.o} />
          </div>
          <Opcion {...opciones[1]} modo={modo} tam={s.opcion} fila={1} compacto={compacto} destacada={opciones[1].n === destacada} destacadaTexto={textoCinta} numOpciones={opciones.length} />
        </>
      ) : (
        opciones.map((o, i) => <Opcion key={i} {...o} modo={modo} tam={s.opcion} fila={i} compacto={compacto} destacada={o.n === destacada} destacadaTexto={textoCinta} numOpciones={opciones.length} />)
      )}
    </div>
  );

  return (
    <AbsoluteFill>
      <Fondo modo={modo} />
      <Decoraciones lista={datos.decoraciones} />
      <AbsoluteFill style={{padding: s.pad, display: 'flex', flexDirection: 'column', gap: s.gap}}>
        <Logo modo={modo} ancho={s.logo} />
        <div style={{display: 'flex', flexDirection: 'column', gap: s.gap, marginTop: s.gap * 0.6}}>
          {etiqueta ? <Etiqueta texto={etiqueta} modo={modo} tam={datos.encabezado ? s.etiqueta * 1.35 : s.etiqueta} /> : null}
          {datos.titulo ? <Titulo texto={datos.titulo} modo={modo} max={s.titulo} ancho={940} lineas={compacto ? 3 : 4} /> : null}
        </div>

        {/* Las tarjetas, pegadas al título (el hueco que sobra queda antes de la frase). Si no caben, se achican. */}
        <Encajar style={{flex: 1}} interior={{justifyContent: 'center'}} minimo={0.5}>
          {tarjetas}
        </Encajar>

        {datos.frase ? (
          <Parte papel="detalle">
            <div
              style={{
                textAlign: 'center',
                fontFamily: FUENTE_GRUESA,
                fontWeight: 800,
                fontSize: s.frase,
                color: k.resalte,
                lineHeight: 1.2,
              }}
            >
              {datos.frase}
            </div>
          </Parte>
        ) : null}
        {datos.oferta ? <Oferta texto={datos.oferta} hasta={datos.hasta} modo={modo} tam={s.oferta} /> : null}
        {datos.periodo ? <Texto texto={datos.periodo} modo={modo} tam={Math.round(s.oferta * 0.7)} centrado /> : null}

        {/* La llamada a la acción */}
        <div style={{display: 'flex', flexDirection: 'column', gap: s.gap * 0.6, alignItems: 'flex-start'}}>
          <Boton texto={datos.cta || 'Cotiza tu personalización'} modo={modo} tam={s.boton} />
          <Contacto modo={modo} tam={s.contacto} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
