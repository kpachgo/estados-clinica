import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PlantillaProps} from './tipos';
import {Decoraciones} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';
import {Icono} from '../componentes/Iconos';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {tamTexto} from '../estilos/estilo';
import {Etiqueta, Fondo, Logo, Modo, Punteada, Titulo, useColores} from '../software/piezas';

// "Pregunta" (historia-pregunta): para interactuar. Por defecto solo historia (la encuesta se monta en Instagram), pero
// la publicación también se ve bien. Arriba el logo; etiqueta (por defecto "Pregunta del día"); la pregunta GRANDE y
// centrada (con *x* en color, hasta 4 líneas, se achica con el largo); dos tarjetas lado a lado (opcionA / opcionB, con
// su ícono opcional); abajo un espacio libre (la encuesta de Instagram: solo una flecha hacia abajo, sin texto) y una
// nota pequeña opcional. Sin botón ni contacto.
// datos: { etiqueta? (por defecto "Pregunta del día"), pregunta (*x* en color), opcionA? ("Sí"), opcionB? ("No"),
//          iconoA?, iconoB?, nota? (ej. "Responde en la encuesta 👇"), fondo? (noche por defecto), decoraciones? }

export const Pregunta: React.FC<PlantillaProps> = ({datos, compacto}) => {
  const modo: Modo = datos.fondo === 'claro' ? 'claro' : 'noche';
  const k = useColores(modo);
  const noche = modo === 'noche';
  const pregunta = (datos.pregunta || '').trim();
  const opcionA = (datos.opcionA || 'Sí').trim();
  const opcionB = (datos.opcionB || 'No').trim();
  const nota = (datos.nota || '').trim();
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, pregunta: 92, opcion: 44, icono: 70, hueco: 180, nota: 26, gap: 22}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, pregunta: 112, opcion: 52, icono: 84, hueco: 300, nota: 30, gap: 26};
  // Las dos tarjetas llevan la misma letra: la del texto más largo, achicada para caber en 2 líneas (nunca menos de 44 px)
  const tamOpcion = Math.max(44, Math.min(s.opcion, tamTexto(opcionA, s.opcion, 340, 0.62, 2), tamTexto(opcionB, s.opcion, 340, 0.62, 2)));

  const opcion = (nombre: string, texto: string, icono: string | undefined, en: number) => (
    <Parte nombre={`Opción ${nombre}`} en={en} como="sube">
      <div
        style={{
          flex: 1,
          minWidth: 0,
          maxWidth: 420,
          minHeight: compacto ? 130 : 150,
          background: k.tarjeta,
          borderRadius: 30,
          padding: `${s.gap * 1.1}px ${s.gap}px`,
          boxShadow: k.sombra,
          border: noche ? '2px solid rgba(255,255,255,0.16)' : undefined,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: s.gap * 0.55,
          boxSizing: 'border-box',
        }}
      >
        {icono ? (
          <div
            style={{
              width: s.icono,
              height: s.icono,
              borderRadius: '50%',
              background: `${k.principal}1f`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icono nombre={icono} tam={s.icono * 0.5} color={k.principal} grosor={2.4} />
          </div>
        ) : null}
        <div
          style={{
            fontFamily: FUENTE_GRUESA,
            fontWeight: 800,
            fontSize: tamOpcion,
            lineHeight: 1.15,
            color: k.oscuro,
            textAlign: 'center',
            overflowWrap: 'break-word',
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

        {/* La pregunta y las dos opciones, centradas: la parte que crece */}
        <Encajar style={{flex: 1}} interior={{justifyContent: 'center', alignItems: 'center', gap: s.gap}} minimo={0.5}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: s.gap * 0.7, width: '100%'}}>
            <div style={{display: 'flex', justifyContent: 'center', width: '100%'}}>
              <Etiqueta texto={datos.etiqueta || 'Pregunta del día'} modo={modo} tam={s.etiqueta} />
            </div>
            <Titulo texto={pregunta} modo={modo} max={s.pregunta} ancho={900} lineas={4} centrado min={compacto ? 46 : 52} />
            <div style={{display: 'flex', gap: s.gap, width: '100%', justifyContent: 'center', marginTop: 48}}>
              {opcion('A', opcionA, datos.iconoA, 1.5)}
              {opcion('B', opcionB, datos.iconoB, 1.7)}
            </div>
            {/* El hueco para la encuesta de Instagram: sin texto, solo una línea punteada y una flecha hacia abajo */}
            <div style={{height: s.hueco, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: s.gap * 0.5}}>
              <Parte nombre="Flecha" en={1.8} como="aparece" latidos={[4, 6, 8, 10]}>
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: s.gap * 0.4}}>
                  <Punteada modo={modo} vertical largo={s.hueco * 0.4} />
                  <div style={{width: s.nota * 2, height: s.nota * 2, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(90deg)'}}>
                    <Icono nombre="flecha" tam={s.nota * 1.4} color={k.resalte} grosor={2.6} />
                  </div>
                </div>
              </Parte>
            </div>
          </div>
        </Encajar>

        {nota ? (
          <div style={{display: 'flex', justifyContent: 'center', width: '100%'}}>
            <Parte papel="pie">
              <div style={{fontSize: s.nota, fontWeight: 600, color: k.texto, textAlign: 'center'}}>{nota}</div>
            </Parte>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
