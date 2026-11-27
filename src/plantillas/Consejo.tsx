import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PlantillaProps} from './tipos';
import {Decoraciones} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Como, Parte} from '../video/animacion';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {Icono} from '../componentes/Iconos';
import {Boton, Contacto, Etiqueta, Fondo, Foto, Logo, Modo, Titulo, useColores} from '../software/piezas';

// Consejo de gestión para el DUEÑO de la clínica, sin vender el software (da confianza y autoridad).
// Referencia: Dentalink "Planifica para el futuro".
// datos: { numero? (en una pestaña blanca arriba a la derecha), etiqueta? (por defecto 'Consejo'), titulo (corto),
//          texto (2 a 4 frases: **x** negrita, ==x== resaltado en píldora del acento; también *x* color y [x] píldora),
//          foto? (con su encuadre, abajo, con radio grande), icono? (si no hay foto, un ícono de línea en un círculo suave),
//          cta? (suave, por defecto 'Síguenos para más consejos'), encabezado? (mensaje de una variación), fondo?
//          (por defecto noche), decoraciones? }

// **palabra** = negrita · ==palabra== = píldora del acento · *palabra* = color · [palabra] = píldora del color principal
const partesTexto = (texto: string) =>
  texto
    .split(/(\*\*[^*]+\*\*|==[^=]+==|\*[^*]+\*|\[[^\]]+\])/)
    .filter(Boolean)
    .map((p) => {
      if (p.startsWith('**')) return {texto: p.slice(2, -2), tipo: 'negrita' as const};
      if (p.startsWith('==')) return {texto: p.slice(2, -2), tipo: 'resaltado' as const};
      if (p.startsWith('*')) return {texto: p.slice(1, -1), tipo: 'color' as const};
      if (p.startsWith('[')) return {texto: p.slice(1, -1), tipo: 'pildora' as const};
      return {texto: p, tipo: 'normal' as const};
    });

// El texto del consejo, con sus negritas y resaltes (a diferencia de <Texto>, que es plano). También lo usa el guion
// de software (src/video/GuionSoftware.tsx), por eso va exportado y acepta su segundo de entrada en la escena.
export const TextoConsejo: React.FC<{texto: string; modo: Modo; tam: number; en?: number; como?: Como}> = ({texto, modo, tam, en, como}) => {
  const k = useColores(modo);
  return (
    <Parte papel="detalle" en={en} como={como}>
      <div style={{fontSize: tam, lineHeight: 1.4, fontWeight: 500, color: k.texto}}>
        {partesTexto(texto).map((p, i) => {
          const base: React.CSSProperties = {color: k.texto, fontWeight: 500};
          if (p.tipo === 'negrita') {
            base.color = k.titulo;
            base.fontWeight = 800;
          } else if (p.tipo === 'color') {
            base.color = k.resalte;
            base.fontWeight = 700;
          } else if (p.tipo === 'resaltado' || p.tipo === 'pildora') {
            base.background = p.tipo === 'resaltado' ? k.acento : k.principal;
            base.color = '#ffffff';
            base.fontWeight = 700;
            base.padding = '0 0.3em';
            base.borderRadius = '0.28em';
            base.boxDecorationBreak = 'clone';
            base.WebkitBoxDecorationBreak = 'clone';
          }
          return (
            <span key={i} style={base}>
              {p.texto}
            </span>
          );
        })}
      </div>
    </Parte>
  );
};

export const Consejo: React.FC<PlantillaProps> = ({datos, compacto}) => {
  const modo: Modo = datos.fondo === 'claro' ? 'claro' : 'noche';
  const k = useColores(modo);
  const noche = modo === 'noche';
  const foto = Boolean(datos.foto);
  // Publicación 1080×1350; historia 1080×1920 con 250 px libres arriba y abajo (los tapa Instagram)
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, titulo: 80, texto: 38, numero: 150, foto: 420, icono: 280, boton: 34, contacto: 26, gap: 22}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, titulo: 90, texto: 42, numero: 190, foto: 560, icono: 340, boton: 40, contacto: 28, gap: 24};
  // En una variación el encabezado es el mensaje ("Quedan 2 días"): va en la etiqueta, más grande
  const etiqueta = datos.encabezado || datos.etiqueta || 'Consejo';

  return (
    <AbsoluteFill>
      <Fondo modo={modo} />
      <Decoraciones lista={datos.decoraciones} />
      <AbsoluteFill style={{padding: s.pad, display: 'flex', flexDirection: 'column', gap: s.gap}}>
        {/* Logo a la izquierda y el número (si hay) en una pestaña blanca a la derecha */}
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: s.gap}}>
          <Logo modo={modo} ancho={s.logo} />
          {datos.numero ? (
            <Parte nombre="Número" en={0.5} como="rebote">
              <div
                style={{
                  flexShrink: 0,
                  background: '#ffffff',
                  color: k.principal,
                  fontFamily: FUENTE_GRUESA,
                  fontWeight: 900,
                  fontSize: s.numero,
                  lineHeight: 1,
                  padding: '0.2em 0.45em',
                  borderRadius: '0.3em',
                  boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
                  whiteSpace: 'nowrap',
                }}
              >
                {datos.numero}
              </div>
            </Parte>
          ) : null}
        </div>

        {/* La etiqueta, el título, el texto y la foto (o el ícono): todo lo que crece, en un Encajar */}
        <Encajar style={{flex: 1, marginTop: s.gap * 0.5}} minimo={0.3}>
          <div style={{display: 'flex', flexDirection: 'column', gap: s.gap}}>
            {etiqueta ? <Etiqueta texto={etiqueta} modo={modo} tam={datos.encabezado ? s.etiqueta * 1.35 : s.etiqueta} /> : null}
            <Titulo texto={datos.titulo ?? ''} modo={modo} max={s.titulo} ancho={940} lineas={compacto ? 3 : 4} />
            {datos.texto ? <TextoConsejo texto={datos.texto} modo={modo} tam={s.texto} /> : null}
            {foto ? (
              <Parte nombre="Foto" en={1.6} como="sube">
                <div style={{height: s.foto, borderRadius: 40, overflow: 'hidden', marginTop: s.gap * 0.4}}>
                  <Foto
                    foto={datos.foto}
                    fotoPosicion={datos.fotoPosicion}
                    fotoPosicionX={datos.fotoPosicionX}
                    fotoZoom={datos.fotoZoom}
                    style={{width: '100%', height: '100%'}}
                  />
                </div>
              </Parte>
            ) : datos.icono ? (
              <Parte nombre="Foto" en={1.6} como="sube">
                <div
                  style={{
                    alignSelf: 'center',
                    marginTop: s.gap * 0.6,
                    width: s.icono,
                    height: s.icono,
                    borderRadius: '50%',
                    background: noche ? 'rgba(255,255,255,0.08)' : `${k.principal}14`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icono nombre={datos.icono} tam={s.icono * 0.45} color={k.resalte} grosor={2.2} />
                </div>
              </Parte>
            ) : null}
          </div>
        </Encajar>

        {/* La llamada a la acción, discreta */}
        <div style={{display: 'flex', flexDirection: 'column', gap: s.gap * 0.6, alignItems: 'flex-start'}}>
          <Boton texto={datos.cta || 'Síguenos para más consejos'} modo={modo} tam={s.boton} />
          <Contacto modo={modo} tam={s.contacto} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
