import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {PlantillaProps} from './tipos';
import {useClinica} from '../lib/clinica';
import {Decoraciones} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';
import {Icono} from '../componentes/Iconos';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {Boton, Contacto, Dispositivo, Etiqueta, Fondo, Laptop, Logo, Modo, Oferta, Titulo, useColores, Vista, VISTAS} from '../software/piezas';
import {configurarRubro, textoRubro} from '../lib/rubros';

// Clínica tradicional contra clínica con InciSoft, partidas en dos (referencia: un anuncio de Dentalink).
// La de InciSoft se ve claramente mejor: sus colores y un ✓ por punto; la tradicional, gris y apagada.
// datos: { etiqueta?, titulo? ("¿Cuál es *tu* clínica?"), tituloAntes ("Clínica tradicional"), puntosAntes [] (cada uno con ✕),
//          fotoAntes? (en gris), tituloDespues ("Clínica con InciSoft"), puntosDespues [] (cada uno con ✓),
//          fotoDespues? (si no hay, InciSoft en la laptop), frase? ("Hecho en El Salvador…"), cta?, oferta?, hasta?,
//          encabezado?, fondo? (claro | noche), pantalla? (agenda | odontograma | cuentas | pacientes | expediente),
//          dispositivo? (laptop | tablet: con qué sale InciSoft), decoraciones? }

// El círculo "VS" entre las dos columnas, del color de la marca, como un sello
const VS: React.FC<{modo: Modo; tam: number}> = ({modo, tam}) => {
  const k = useColores(modo);
  return (
    <Parte nombre="VS" en={2.4} como="rebote">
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
          boxShadow: `0 12px 32px ${k.principal}88`,
          border: '6px solid #ffffff',
          flexShrink: 0,
        }}
      >
        VS
      </div>
    </Parte>
  );
};

// La foto de una columna, redondeada, con su encuadre; la de antes va en gris y un poco apagada para que no robe la vista
const FotoComparativa: React.FC<{
  foto: string;
  ancho: number | string;
  alto: number;
  gris: boolean;
  x: number;
  y: number;
  zoom: number;
}> = ({foto, ancho, alto, gris, x, y, zoom}) => (
  <div style={{width: ancho, height: alto, borderRadius: 22, overflow: 'hidden', flexShrink: 0}}>
    <Img
      src={staticFile(foto)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: `${x}% ${y}%`,
        transform: `scale(${zoom / 100})`,
        transformOrigin: `${x}% ${y}%`,
        // En un solo filter: con filter y opacity aparte, el último cuadro del video no quedaba igual a la imagen
        filter: gris ? 'grayscale(0.7) opacity(0.85)' : undefined,
        display: 'block',
      }}
    />
  </div>
);

// Una columna del comparativo: la de antes (gris, ✕) o la de después (blanca, con el color de la marca, ✓).
// En la publicación la imagen va arriba y el texto debajo; en la historia, en una fila (imagen a la izquierda).
// fila: el orden en que entra en el video (0 antes, 1 después).
const Columna: React.FC<{
  titulo: string;
  puntos: string[];
  foto?: string;
  laptop?: {vista: Vista; dispositivo?: Dispositivo};
  imagen: number; // publicación: alto de la foto de arriba; historia: lado de la foto cuadrada
  laptopAncho: number;
  x: number;
  y: number;
  zoom: number;
  modo: Modo;
  tam: number;
  fila: number;
  antes: boolean;
  compacto: boolean;
}> = ({titulo, puntos, foto, laptop, imagen, laptopAncho, x, y, zoom, modo, tam, fila, antes, compacto}) => {
  const k = useColores(modo);
  const noche = modo === 'noche';
  // Con textos muy largos, primero se achica la imagen a la mitad (así los puntos se leen); solo si no cabe, Encajar achica.
  const media = puntos.length > 3 || puntos.reduce((n, p) => n + p.length, 0) > 150;
  const tamImagen = media ? Math.round(imagen / 2) : imagen;
  const anchoLaptop = media ? Math.round(laptopAncho / 2) : laptopAncho;

  const tituloEl = (
    <div
      style={{
        fontFamily: FUENTE_GRUESA,
        fontWeight: 800,
        fontSize: tam * 1.1,
        lineHeight: 1.1,
        color: antes ? (noche ? 'rgba(255,255,255,0.62)' : '#8a98aa') : k.principal,
        overflowWrap: 'break-word',
      }}
    >
      {titulo}
    </div>
  );

  const puntosEl = (
    <div style={{display: 'flex', flexDirection: 'column', gap: tam * 0.45, minWidth: 0}}>
      {puntos.map((p, i) => (
        <div key={i} style={{display: 'flex', gap: tam * 0.45, alignItems: 'flex-start'}}>
          <Icono
            nombre={antes ? 'cruz' : 'check'}
            tam={tam * 0.85}
            color={antes ? (noche ? 'rgba(255,255,255,0.5)' : '#b06a6a') : k.principal}
            grosor={2.8}
          />
          <div
            style={{
              flex: 1,
              minWidth: 0,
              fontSize: tam * 0.8,
              lineHeight: 1.32,
              fontWeight: 600,
              color: antes ? (noche ? 'rgba(255,255,255,0.6)' : '#7b8a9e') : '#3c4c60',
              overflowWrap: 'break-word',
            }}
          >
            {p}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <Parte papel="lista" fila={fila}>
      <div
        style={{
          display: 'flex',
          flexDirection: compacto ? 'column' : 'row',
          alignItems: compacto ? undefined : 'center',
          minWidth: 0,
          gap: tam * (compacto ? 0.7 : 0.9),
          padding: tam * 0.8,
          background: antes ? (noche ? 'rgba(255,255,255,0.06)' : '#eef2f7') : '#ffffff',
          border: antes ? (noche ? '1px solid rgba(255,255,255,0.14)' : '1px solid #dde5ee') : `2px solid ${k.principal}`,
          borderRadius: tam * 1.1,
          boxShadow: antes ? 'none' : k.sombra,
          overflow: 'hidden',
        }}
      >
        {foto ? (
          <FotoComparativa
            foto={foto}
            ancho={compacto ? '100%' : tamImagen}
            alto={tamImagen}
            gris={antes}
            x={x}
            y={y}
            zoom={zoom}
          />
        ) : null}
        {!foto && laptop ? (
          // La laptop se ve completa, sin recortes: solo se le da el ancho que cabe en su caja
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
            <Laptop vista={laptop.vista} ancho={anchoLaptop} modo={modo} dispositivo={laptop.dispositivo} />
          </div>
        ) : null}
        <div style={{flex: compacto ? undefined : 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: tam * 0.7}}>
          {tituloEl}
          {puntosEl}
        </div>
      </div>
    </Parte>
  );
};

export const Comparativo: React.FC<PlantillaProps> = ({datos, compacto}) => {
  const clinica = useClinica();
  const textos = configurarRubro(clinica).textosFeedSoftware;
  const modo: Modo = datos.fondo === 'noche' ? 'noche' : 'claro';
  const k = useColores(modo);
  const vista: Vista = VISTAS.includes(datos.pantalla) ? datos.pantalla : 'agenda';
  // Publicación 1080×1350; historia 1080×1920 con 250 px libres arriba y abajo (los tapa Instagram)
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, titulo: 76, col: 28, imagenAntes: 210, imagenDespues: 250, laptop: 380, vs: 96, frase: 34, oferta: 30, boton: 38, contacto: 28, gap: 20}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, titulo: 84, col: 30, imagenAntes: 300, imagenDespues: 300, laptop: 420, vs: 110, frase: 36, oferta: 32, boton: 44, contacto: 30, gap: 22};
  // En una variación el encabezado es el mensaje ("Últimos días"): va en la etiqueta, más grande
  const etiqueta = datos.encabezado || datos.etiqueta;
  const x = datos.fotoPosicionX ?? 50;
  const y = datos.fotoPosicion ?? 30;
  const zoom = datos.fotoZoom ?? 100;
  const colAntes = {
    titulo: datos.tituloAntes || textoRubro(textos.comparativoAntes, clinica),
    puntos: datos.puntosAntes || [],
    foto: datos.fotoAntes,
    imagen: s.imagenAntes,
    antes: true,
  };
  const colDespues = {
    titulo: datos.tituloDespues || textoRubro(textos.comparativoDespues, clinica),
    puntos: datos.puntosDespues || [],
    foto: datos.fotoDespues,
    laptop: datos.fotoDespues ? undefined : {vista, dispositivo: datos.dispositivo},
    imagen: s.imagenDespues,
    antes: false,
  };

  // Publicación: dos columnas iguales (la de InciSoft un poco más ancha, para que destaque). Historia: una sobre otra.
  const comparativo = compacto ? (
    <div style={{display: 'grid', gridTemplateColumns: 'minmax(0, 0.9fr) auto minmax(0, 1.1fr)', gap: s.gap, alignItems: 'stretch'}}>
      <Columna {...colAntes} laptopAncho={s.laptop} x={x} y={y} zoom={zoom} modo={modo} tam={s.col} fila={0} compacto={compacto} />
      <div style={{display: 'flex', alignItems: 'center'}}>
        <VS modo={modo} tam={s.vs} />
      </div>
      <Columna {...colDespues} laptopAncho={s.laptop} x={x} y={y} zoom={zoom} modo={modo} tam={s.col} fila={1} compacto={compacto} />
    </div>
  ) : (
    <div style={{display: 'flex', flexDirection: 'column', gap: s.gap}}>
      <Columna {...colAntes} laptopAncho={s.laptop} x={x} y={y} zoom={zoom} modo={modo} tam={s.col} fila={0} compacto={compacto} />
      <div style={{display: 'flex', justifyContent: 'center'}}>
        <VS modo={modo} tam={s.vs} />
      </div>
      <Columna {...colDespues} laptopAncho={s.laptop} x={x} y={y} zoom={zoom} modo={modo} tam={s.col} fila={1} compacto={compacto} />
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

        {/* Las dos tarjetas, pegadas al título (el hueco que sobra queda antes de la frase). Si no caben, se achican. */}
        <Encajar style={{flex: 1}} interior={{justifyContent: 'center'}} minimo={0.5}>
          {comparativo}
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

        {/* La llamada a la acción */}
        <div style={{display: 'flex', flexDirection: 'column', gap: s.gap * 0.6, alignItems: 'flex-start'}}>
          <Boton texto={datos.cta || clinica.cta || 'Solicita tu demo gratis'} modo={modo} tam={s.boton} />
          <Contacto modo={modo} tam={s.contacto} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
