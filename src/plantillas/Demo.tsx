import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PlantillaProps} from './tipos';
import {Decoraciones} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';
import {Icono} from '../componentes/Iconos';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {Boton, Contacto, Etiqueta, Fondo, Foto, Laptop, Logo, Modo, Oferta, Texto, Titulo, useColores, Vista, VISTAS} from '../software/piezas';

// Invitación a una demo en vivo ("Solicita tu demo en vivo"). Referencia: el "Demo Day" de Dentalink (la palabra
// DEMO enorme con "DAY" debajo y una captura), aquí con el estilo de InciSoft: "DEMO" enorme y "EN VIVO" debajo con
// un puntito rojo que late, la laptop (o la foto) inclinada en el hueco del centro, las fechas en píldoras y el botón.
// datos: { etiqueta? (por defecto "En vivo"), titulo (*x* en color, [x] en píldora), texto?,
//          fechas [] (1 a 3 líneas: "Martes 18 de noviembre · 7:00 p. m."), lugar? ("Por Zoom", "En tu clínica"…),
//          cupos? ("Cupos limitados"), pantalla? (agenda | odontograma | cuentas | pacientes | expediente),
//          dispositivo? (laptop | tablet), foto? (en un rectángulo
//          redondeado en vez de la laptop), cta? (por defecto "Solicita tu demo en vivo"), oferta?, hasta?,
//          encabezado? (el mensaje de una variación; va en la etiqueta, más grande), fondo? (claro | noche; aquí
//          noche por defecto), decoraciones? }
// Sin fechas, en su lugar va "Agenda la tuya: escríbenos y elegimos el día" (la demo personal).

export const Demo: React.FC<PlantillaProps> = ({datos, compacto}) => {
  // En esta plantilla el fondo por defecto es la noche (como el "Demo Day" de la referencia)
  const modo: Modo = datos.fondo === 'claro' ? 'claro' : 'noche';
  const k = useColores(modo);
  const vista: Vista = VISTAS.includes(datos.pantalla) ? datos.pantalla : 'agenda';
  const foto = Boolean(datos.foto);
  // Publicación 1080×1350; historia 1080×1920 con 250 px libres arriba y abajo (los tapa Instagram)
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, envivo: 36, laptop: 620, titulo: 76, texto: 30, fecha: 30, lugar: 28, cupos: 24, oferta: 30, boton: 38, contacto: 28, gap: 20, fotoAlto: 360}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, envivo: 42, laptop: 760, titulo: 86, texto: 32, fecha: 34, lugar: 32, cupos: 28, oferta: 32, boton: 44, contacto: 30, gap: 22, fotoAlto: 520};
  // "DEMO" tiene que caber en los 940 px útiles en los dos formatos: 4 letras de Montserrat 900 con el tracking
  const demo = Math.min(300, 940 / (4 * 0.82));
  // En una variación el encabezado es el mensaje ("Últimos días"): va en la etiqueta, más grande
  const etiqueta = datos.encabezado || datos.etiqueta;
  const fechas: string[] = (datos.fechas || []).map((f: string) => String(f).trim()).filter(Boolean).slice(0, 3);
  const lugar = (datos.lugar || '').trim();
  const cupos = (datos.cupos || '').trim();
  // El ícono del lugar: pin para "en tu clínica" y computadora para Zoom/Meet (en línea)
  const iconoLugar = /cl[ií]nic|consult|sede/i.test(lugar) ? 'pin' : 'computadora';

  // Una fecha en su píldora (blanca en los dos fondos, con el ícono de calendario). principal: la letra más grande
  // (las fechas de verdad); la invitación a agendar, sin fechas, sale un poco más chica para que quepa entera.
  const fechaPill = (texto: string, i: number, principal: boolean) => (
    <Parte papel="lista" fila={i}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: s.fecha * 0.55,
          background: k.tarjeta,
          borderRadius: s.fecha * 0.8,
          padding: `${s.fecha * 0.55}px ${s.fecha * 0.9}px`,
          boxShadow: k.sombra,
          alignSelf: 'flex-start',
          maxWidth: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: s.fecha * 1.7,
            height: s.fecha * 1.7,
            borderRadius: '50%',
            background: `${k.principal}1f`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icono nombre="calendario" tam={s.fecha * 0.95} color={k.principal} grosor={2.4} />
        </div>
        <div
          style={{
            fontFamily: FUENTE_GRUESA,
            fontWeight: principal ? 800 : 700,
            fontSize: s.fecha * (principal ? 1 : 0.85),
            lineHeight: 1.22,
            color: k.oscuro,
            minWidth: 0,
          }}
        >
          {texto}
        </div>
      </div>
    </Parte>
  );

  return (
    <AbsoluteFill>
      <Fondo modo={modo} />
      <Decoraciones lista={datos.decoraciones} />
      <AbsoluteFill style={{padding: s.pad, display: 'flex', flexDirection: 'column', gap: s.gap}}>
        <Logo modo={modo} ancho={s.logo} />

        {/* La palabra DEMO enorme, sola en su fila (sin la laptop ni la foto encima ni detrás) */}
        <div style={{display: 'flex', flexDirection: 'column', gap: s.envivo * 0.3, marginTop: s.gap * 0.4}}>
          <Parte nombre="DEMO" en={0.6} como="rebote">
            <div style={{fontFamily: FUENTE_GRUESA, fontWeight: 900, fontSize: demo, lineHeight: 0.92, letterSpacing: '-0.04em', whiteSpace: 'nowrap', color: k.titulo}}>
              DEMO
            </div>
          </Parte>
          <div style={{display: 'flex', alignItems: 'center', gap: s.envivo * 0.55}}>
            <Parte nombre="Grabando" en={1} como="aparece" latidos={[2, 4, 6, 8, 10]}>
              <div
                style={{
                  width: s.envivo * 0.5,
                  height: s.envivo * 0.5,
                  borderRadius: '50%',
                  background: '#ff3b30',
                  boxShadow: '0 0 0 5px rgba(255,59,48,0.18)',
                  flexShrink: 0,
                }}
              />
            </Parte>
            <Parte nombre="En vivo" en={1} como="aparece">
              <div style={{fontFamily: FUENTE_GRUESA, fontWeight: 800, fontSize: s.envivo, letterSpacing: '0.16em', color: k.resalte}}>
                EN VIVO
              </div>
            </Parte>
          </div>
        </div>

        {etiqueta ? <Etiqueta texto={etiqueta} modo={modo} tam={datos.encabezado ? s.etiqueta * 1.35 : s.etiqueta} /> : null}

        {/* Todo lo que crece (título, texto, imagen, fechas, lugar y cupos) en un solo Encajar: así, con textos
            largos, se achica y el botón y el contacto no se salen por abajo (en la historia caerían en la franja
            que tapa Instagram). La imagen va adentro con un alto fijo, no flex: 1, que dentro del Encajar no se
            encoge. */}
        <Encajar style={{flex: 1}} interior={{justifyContent: 'center'}} minimo={0.4}>
          <div style={{display: 'flex', flexDirection: 'column', gap: s.gap * 0.7, width: '100%'}}>
            {datos.titulo ? <Titulo texto={datos.titulo} modo={modo} max={s.titulo} ancho={940} lineas={compacto ? 2 : 3} /> : null}
            {datos.texto ? <Texto texto={datos.texto} modo={modo} tam={s.texto} /> : null}

            {/* La imagen grande entre el texto y las fechas: la laptop inclinada o la foto en un rectángulo redondeado */}
            {foto ? (
              <Foto
                foto={datos.foto}
                fotoPosicion={datos.fotoPosicion}
                fotoPosicionX={datos.fotoPosicionX}
                fotoZoom={datos.fotoZoom}
                style={{width: '100%', height: s.fotoAlto, borderRadius: 40}}
              />
            ) : (
              <Parte nombre="Pantalla" en={1.6} como="sube">
                <div
                  style={{
                    width: s.laptop,
                    transform: 'rotate(-4deg)',
                    margin: '30px 0', // girada se sale de su caja: el margen evita que pise el título y las fechas
                    boxShadow: modo === 'noche' ? '0 44px 110px rgba(0,0,0,0.6)' : '0 44px 100px rgba(11,30,64,0.32)',
                  }}
                >
                  <Laptop vista={vista} ancho={s.laptop} modo={modo} dispositivo={datos.dispositivo} />
                </div>
              </Parte>
            )}

            {/* Las fechas (o la invitación a agendar), el lugar y los cupos, después de la imagen */}
            <div style={{display: 'flex', flexDirection: 'column', gap: s.fecha * 0.55, alignItems: 'flex-start', width: '100%'}}>
              {fechas.length ? fechas.map((f, i) => fechaPill(f, i, true)) : fechaPill('Agenda la tuya: escríbenos y elegimos el día', 0, false)}
              {lugar ? (
                <Parte nombre="Lugar" en={2.2} como="aparece">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: s.lugar * 0.4,
                      fontSize: s.lugar,
                      fontWeight: 600,
                      color: k.texto,
                      flexWrap: 'wrap',
                      marginLeft: s.fecha * 0.15,
                    }}
                  >
                    <Icono nombre={iconoLugar} tam={s.lugar * 1.25} color={k.resalte} />
                    <b style={{color: k.titulo, fontWeight: 700}}>{lugar}</b>
                  </div>
                </Parte>
              ) : null}
              {cupos ? (
                <Parte papel="fondoPrecio">
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      fontFamily: FUENTE_GRUESA,
                      fontWeight: 800,
                      fontSize: s.cupos,
                      letterSpacing: '0.04em',
                      color: '#ffffff',
                      background: `linear-gradient(90deg, ${k.acento}, ${k.principal})`,
                      padding: `${s.cupos * 0.5}px ${s.cupos * 1.1}px`,
                      borderRadius: 999,
                    }}
                  >
                    {cupos}
                  </div>
                </Parte>
              ) : null}
            </div>
          </div>
        </Encajar>

        {datos.oferta ? <Oferta texto={datos.oferta} hasta={datos.hasta} modo={modo} tam={s.oferta} /> : null}

        {/* La llamada a la acción: aquí siempre es la demo en vivo */}
        <div style={{display: 'flex', flexDirection: 'column', gap: s.gap * 0.6, alignItems: 'flex-start'}}>
          <Boton texto={datos.cta || 'Solicita tu demo en vivo'} modo={modo} tam={s.boton} />
          <Contacto modo={modo} tam={s.contacto} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
