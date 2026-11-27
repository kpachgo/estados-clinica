import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {PlantillaProps} from './tipos';
import {useClinica} from '../lib/clinica';
import {Decoraciones} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {Icono} from '../componentes/Iconos';
import {Boton, Contacto, Etiqueta, Fondo, Laptop, Logo, Modo, Oferta, Texto, Titulo, useColores, Vista, VISTAS} from '../software/piezas';

// Función destacada, enseñada A MEDIAS como hacen los grandes: la pantalla desenfocada y una LUPA que muestra nítido
// solo el detalle que importa. Referencia: Dentalink "Dentro de las mejoras más destacadas…".
// datos: { etiqueta?, numero? (un número grande solo con contorno, para series), titulo (*x* en color, [x] en píldora),
//          texto?, pantalla? (agenda | odontograma | cuentas | pacientes | expediente), dispositivo? (laptop | tablet),
//          captura? (una imagen subida: si hay, sale en vez
//          de la laptop y la lupa la amplía), lupaX? (0–100, % horizontal del punto, por defecto 70), lupaY? (0–100, 50),
//          lupaZoom? (2.2), cta?, oferta?, hasta?, encabezado? (el mensaje de una variación), fondo? (claro | noche),
//          decoraciones? }
// Sin captura, la lupa ya no amplía la laptop: adentro dibuja grande (nítido) el detalle de esa pantalla, con textos
// fijos de ejemplo, y una línea fina señala el punto que está aumentando.

// La pantalla que se desenfoca y se amplía con la lupa: la laptop dibujada, o una captura subida en una caja redonda
const Pantalla = ({datos, modo, ancho}: {datos: any; modo: Modo; ancho: number}) => {
  const vista: Vista = VISTAS.includes(datos.pantalla) ? datos.pantalla : 'agenda';
  if (datos.captura) {
    return (
      <div
        style={{
          width: ancho,
          aspectRatio: '16 / 10',
          borderRadius: 26,
          overflow: 'hidden',
          boxShadow: modo === 'noche' ? '0 30px 90px rgba(0,0,0,0.5)' : '0 30px 70px rgba(11,30,64,0.28)',
        }}
      >
        <Img src={staticFile(datos.captura)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block'}} />
      </div>
    );
  }
  return <Laptop vista={vista} ancho={ancho} modo={modo} dispositivo={datos.dispositivo} />;
};

// El detalle nítido que muestra la lupa cuando no hay captura: dibuja grande la información de esa pantalla, con
// textos fijos de ejemplo (nombres genéricos, nada que parezca un dato real de InciSoft). Todo escala con el diámetro
// del círculo para caber entero. La letra de la marca (FUENTE_GRUESA) para lo importante.
const Detalle = ({vista, diametro}: {vista: Vista; diametro: number}) => {
  const {colores: c} = useClinica();
  const u = diametro / 100;
  const oscuro = c.oscuro;
  const gris = '#7f90a8';
  const verde = '#2ecc71';
  const ambar = '#f5b041';
  const rojo = '#e74c3c';

  const pildora = (fondo: string, color = '#ffffff'): React.CSSProperties => ({
    background: fondo,
    color,
    borderRadius: 999,
    padding: `${0.6 * u}px ${1.3 * u}px`,
    fontFamily: FUENTE_GRUESA,
    fontWeight: 700,
    fontSize: 4 * u,
    lineHeight: 1.15,
    whiteSpace: 'nowrap',
  });

  let contenido: React.ReactNode;
  if (vista === 'agenda') {
    const fila = (hora: string, nombre: string, estado: string, color: string) => (
      <div style={{display: 'flex', alignItems: 'center', gap: 1.4 * u}}>
        <span style={pildora('#eef2f7', '#5a6b84')}>{hora}</span>
        <span style={{flex: 1, fontFamily: FUENTE_GRUESA, fontWeight: 700, fontSize: 5.2 * u, color: oscuro, whiteSpace: 'nowrap'}}>{nombre}</span>
        <span style={pildora(color)}>{estado}</span>
      </div>
    );
    contenido = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 3 * u}}>
        {fila('09:00', 'Ana Pérez', '✓ Confirmada', verde)}
        {fila('10:30', 'Luis Gómez', '✓ Confirmada', verde)}
        {fila('11:00', 'Sofía Ramos', 'Por confirmar', ambar)}
        <div style={{display: 'flex', alignItems: 'center', gap: u, paddingTop: 1.8 * u, borderTop: `${0.35 * u}px solid #eef2f7`}}>
          <Icono nombre="whatsapp" tam={4 * u} color={verde} grosor={2.4} />
          <span style={{fontSize: 4 * u, fontWeight: 600, color: gris}}>Confirmadas por WhatsApp</span>
        </div>
      </div>
    );
  } else if (vista === 'odontograma') {
    const marca: Record<number, string> = {1: rojo, 4: c.principal};
    const etiqueta = (color: string, texto: string) => (
      <span style={{display: 'flex', alignItems: 'center', gap: 1.2 * u, fontSize: 6.5 * u, fontWeight: 700, color: oscuro, whiteSpace: 'nowrap'}}>
        <span style={{width: 2.4 * u, height: 2.4 * u, borderRadius: '50%', background: color, flexShrink: 0}} />
        {texto}
      </span>
    );
    contenido = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 1.8 * u, alignItems: 'center'}}>
        <div style={{display: 'flex', gap: 2 * u}}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const color = marca[i];
            return (
              <div
                key={i}
                style={{
                  width: 12.5 * u,
                  height: 17.5 * u,
                  borderRadius: `${2.6 * u}px ${2.6 * u}px ${1 * u}px ${1 * u}px`,
                  border: `${0.5 * u}px solid ${color ?? '#c9d4e2'}`,
                  background: color ? color + '33' : '#ffffff',
                }}
              />
            );
          })}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 1.2 * u}}>
          {etiqueta(rojo, 'Pieza 16 · Resina')}
          {etiqueta(c.principal, 'Pieza 21 · Limpieza')}
        </div>
      </div>
    );
  } else if (vista === 'cuentas') {
    contenido = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 1.8 * u, width: '100%'}}>
        <span style={{fontFamily: FUENTE_GRUESA, fontWeight: 700, fontSize: 4.2 * u, color: gris}}>Cobrado hoy</span>
        <span style={{fontFamily: FUENTE_GRUESA, fontWeight: 900, fontSize: 11 * u, lineHeight: 1, color: oscuro, letterSpacing: '-0.02em'}}>$ 1,250.00</span>
        <div style={{height: 1.8 * u, borderRadius: 999, background: '#eef2f7', overflow: 'hidden'}}>
          <div style={{width: '72%', height: '100%', background: `linear-gradient(90deg, ${c.principal}, ${c.acento})`}} />
        </div>
        <span style={{fontSize: 3.8 * u, fontWeight: 600, color: gris}}>Efectivo · Tarjeta · Transferencia</span>
      </div>
    );
  } else if (vista === 'expediente') {
    const fila = (etiqueta: string, valor: string) => (
      <div style={{display: 'flex', alignItems: 'center', gap: 1.4 * u}}>
        <span style={{width: 24 * u, fontSize: 3.8 * u, fontWeight: 600, color: gris, whiteSpace: 'nowrap'}}>{etiqueta}</span>
        <span style={{flex: 1, fontFamily: FUENTE_GRUESA, fontWeight: 700, fontSize: 5 * u, color: oscuro}}>{valor}</span>
      </div>
    );
    contenido = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 2.4 * u}}>
        {fila('Alergias', 'ninguna ✓')}
        {fila('Tratamiento', 'Resina pieza 16 ✓')}
        {fila('Firma', 'En la tablet ✓')}
      </div>
    );
  } else {
    const colores = [c.principal, verde, ambar];
    const fila = (nombre: string, color: string) => (
      <div style={{display: 'flex', alignItems: 'center', gap: 1.4 * u}}>
        <div
          style={{
            width: 5.8 * u,
            height: 5.8 * u,
            borderRadius: '50%',
            background: color,
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FUENTE_GRUESA,
            fontWeight: 800,
            fontSize: 3.4 * u,
            flexShrink: 0,
          }}
        >
          {nombre[0]}
        </div>
        <span style={{flex: 1, fontFamily: FUENTE_GRUESA, fontWeight: 700, fontSize: 5.2 * u, color: oscuro, whiteSpace: 'nowrap'}}>{nombre}</span>
        <span style={{fontSize: 4 * u, fontWeight: 600, color: gris, whiteSpace: 'nowrap'}}>Expediente al día ✓</span>
      </div>
    );
    contenido = (
      <div style={{display: 'flex', flexDirection: 'column', gap: 2.6 * u}}>
        {fila('Marta Rivas', colores[0])}
        {fila('Jorge Díaz', colores[1])}
        {fila('Elena Cruz', colores[2])}
      </div>
    );
  }

  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: `${9 * u}px`}}>
      {contenido}
    </div>
  );
};

export const Funcion: React.FC<PlantillaProps> = ({datos, compacto}) => {
  const clinica = useClinica();
  const modo: Modo = datos.fondo === 'noche' ? 'noche' : 'claro';
  const k = useColores(modo);
  const vista: Vista = VISTAS.includes(datos.pantalla) ? datos.pantalla : 'agenda';
  // Publicación 1080×1350; historia 1080×1920 con 250 px libres arriba y abajo (los tapa Instagram)
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, titulo: 84, texto: 32, numero: 230, numGrosor: 4, pantalla: 860, lupa: 440, bordeLupa: 10, oferta: 30, boton: 38, contacto: 28, gap: 22}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, titulo: 96, texto: 34, numero: 300, numGrosor: 5, pantalla: 940, lupa: 520, bordeLupa: 12, oferta: 32, boton: 44, contacto: 30, gap: 24};
  // En una variación el encabezado es el mensaje ("Quedan 2 días"): va en la etiqueta, más grande
  const etiqueta = datos.encabezado || datos.etiqueta;
  // El punto de la lupa, acotado a 0–100 (% de la pantalla). El círculo se limita para no salirse de la pieza.
  const lupaX = Math.max(0, Math.min(100, Number(datos.lupaX ?? 70)));
  const lupaY = Math.max(0, Math.min(100, Number(datos.lupaY ?? 50)));
  const lupaZoom = Number(datos.lupaZoom) || 2.2;

  // El círculo de la lupa (con su borde blanco) se centra en el punto, sin salirse de la pantalla. Alto de la
  // pantalla: 16:10 en la captura; la laptop dibujada mide ~0.5865 del ancho (ver Laptop en piezas.tsx).
  const radio = s.lupa / 2 + s.bordeLupa;
  const alto = datos.captura ? s.pantalla * 0.625 : s.pantalla * 0.5865;
  const px = (lupaX / 100) * s.pantalla;
  const py = (lupaY / 100) * alto;
  const cx = Math.max(radio, Math.min(s.pantalla - radio, px));
  const cy = Math.max(radio, Math.min(alto - radio, py));
  // La línea que une el borde del círculo con el puntito del punto aumentado, solo si el punto quedó fuera del círculo.
  const dx = px - cx;
  const dy = py - cy;
  const dist = Math.hypot(dx, dy);
  const hayLinea = !datos.captura && dist > radio + 4;
  const ux = hayLinea ? dx / dist : 0;
  const uy = hayLinea ? dy / dist : 0;
  const dotR = 6;
  const x1 = cx + ux * (radio - 2);
  const y1 = cy + uy * (radio - 2);
  const x2 = px - ux * (dotR + 2);
  const y2 = py - uy * (dotR + 2);

  return (
    <AbsoluteFill>
      <Fondo modo={modo} />
      <Decoraciones lista={datos.decoraciones} />
      <AbsoluteFill style={{padding: s.pad, display: 'flex', flexDirection: 'column', gap: s.gap}}>
        <Logo modo={modo} ancho={s.logo} />

        {/* El número grande con contorno va a la derecha del título, alineado arriba, sin taparlo: con número el
            título deja libre la esquina (ancho 760 en vez de 940). data-adorno: la revisión no lo mide. */}
        <div style={{display: 'flex', alignItems: 'flex-start', gap: s.gap}}>
          <div style={{flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', gap: s.gap}}>
            {etiqueta ? <Etiqueta texto={etiqueta} modo={modo} tam={datos.encabezado ? s.etiqueta * 1.35 : s.etiqueta} /> : null}
            <Titulo texto={datos.titulo ?? ''} modo={modo} max={s.titulo} ancho={datos.numero ? 760 : 940} lineas={compacto ? 3 : 4} />
            {datos.texto ? <Texto texto={datos.texto} modo={modo} tam={s.texto} /> : null}
          </div>
          {datos.numero ? (
            <Parte nombre="Número" en={0.9} como="aparece">
              <div
                data-adorno="1"
                style={{
                  flexShrink: 0,
                  marginTop: -s.numero * 0.04,
                  fontFamily: FUENTE_GRUESA,
                  fontWeight: 900,
                  fontSize: s.numero,
                  lineHeight: 1,
                  color: 'transparent',
                  WebkitTextStroke: `${s.numGrosor}px ${k.resalte}`,
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {datos.numero}
              </div>
            </Parte>
          ) : null}
        </div>

        {/* La pantalla desenfocada y la lupa encima. La lupa se achica con la pantalla si no cabe (Encajar). */}
        <Encajar style={{flex: 1, marginTop: s.gap * 0.5}} interior={{justifyContent: 'center'}} minimo={0.35}>
          <div style={{position: 'relative', width: s.pantalla}}>
            <Parte nombre="Pantalla" en={1.6} como="sube">
              <div style={{filter: 'blur(3px)', opacity: 0.92}}>
                <Pantalla datos={datos} modo={modo} ancho={s.pantalla} />
              </div>
            </Parte>
            {hayLinea ? (
              <Parte nombre="Señal" en={2.4} como="aparece">
                <svg
                  width={s.pantalla}
                  height={alto}
                  viewBox={`0 0 ${s.pantalla} ${alto}`}
                  style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}
                >
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={k.resalte} strokeWidth={2} strokeLinecap="round" />
                  <circle cx={px} cy={py} r={dotR} fill={k.resalte} stroke="#ffffff" strokeWidth={2} />
                </svg>
              </Parte>
            ) : null}
            <Parte nombre="Lupa" en={2.4} como="rebote">
              <div
                style={{
                  position: 'absolute',
                  left: cx - radio,
                  top: cy - radio,
                  width: s.lupa,
                  height: s.lupa,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: `${s.bordeLupa}px solid #ffffff`,
                  boxShadow: '0 30px 90px rgba(0,0,0,0.5)',
                  background: '#ffffff',
                }}
              >
                {datos.captura ? (
                  // Con captura, la misma imagen nítida y aumentada, corrida para que el punto quede al centro del círculo.
                  <div
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      width: s.pantalla,
                      transform: `translate(${-lupaX}%, ${-lupaY}%) scale(${lupaZoom})`,
                      transformOrigin: `${lupaX}% ${lupaY}%`,
                    }}
                  >
                    <Pantalla datos={datos} modo={modo} ancho={s.pantalla} />
                  </div>
                ) : (
                  // Sin captura, el detalle nítido dibujado grande (no se amplía la laptop).
                  <Detalle vista={vista} diametro={s.lupa} />
                )}
              </div>
            </Parte>
          </div>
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
