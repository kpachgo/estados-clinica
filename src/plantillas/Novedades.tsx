import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PlantillaProps} from './tipos';
import {Decoraciones} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';
import {Icono} from '../componentes/Iconos';
import {FUENTE_GRUESA} from '../marca/fuentes';
import {Boton, Contacto, Etiqueta, Fondo, Laptop, Logo, Modo, Titulo, useColores, Vista, VISTAS, partesResaltadas} from '../software/piezas';
import {useClinica} from '../lib/clinica';
import {configurarRubro, textoRubro} from '../lib/rubros';

// "Nuevo en InciSoft" (Novedades): para quien YA es cliente, y de paso muestra a los demás que el sistema mejora
// siempre. Arriba el logo, la etiqueta y la versión (opcional); el titular; las novedades (2 a 4) cada una en una
// tarjeta blanca con su ícono en círculo del color principal, título en negrita y una línea; opcional, InciSoft en
// una laptop o tablet (chica) arriba de las tarjetas; abajo el botón ("Ya está en tu InciSoft") y el contacto.
// datos: { etiqueta? (por defecto "Nuevo en InciSoft"), version? ("Versión 6.0"), titulo (*x* en color, [x] en píldora),
//          novedades: [{icono, titulo (*x* en color), texto}] (2 a 4), pantalla? (agenda | odontograma | cuentas |
//          pacientes | expediente), dispositivo? (laptop | tablet), cta? (por defecto "Ya está en tu InciSoft"),
//          fondo? (claro por defecto; noche también se ve bien), decoraciones? }

export const Novedades: React.FC<PlantillaProps> = ({datos, compacto}) => {
  const clinica = useClinica();
  const guion = configurarRubro(clinica).guionSoftware;
  const modo: Modo = datos.fondo === 'noche' ? 'noche' : 'claro';
  const k = useColores(modo);
  const vista: Vista = VISTAS.includes(datos.pantalla) ? datos.pantalla : 'agenda';
  const novedades = (datos.novedades || []).filter((x: any) => x && x.titulo).slice(0, 4);
  const version = (datos.version || '').trim();
  // Publicación 1080×1350; historia 1080×1920 con 250 px libres arriba y abajo (los tapa Instagram)
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, version: 24, titulo: 76, laptop: 460, boton: 38, contacto: 28, gap: 20}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, version: 28, titulo: 90, laptop: 560, boton: 44, contacto: 30, gap: 24};
  // Tarjetas más grandes con menos novedades: con 2, título 40/44 y texto 30/32 (mínimos); con 4, bajan a 34/26; con 3, en medio.
  const cant = novedades.length;
  const es2 = cant <= 2;
  const es4 = cant >= 4;
  const tamTitulo = es2 ? (compacto ? 40 : 44) : es4 ? 34 : compacto ? 37 : 39;
  const tamTexto = es2 ? (compacto ? 30 : 32) : es4 ? 26 : compacto ? 28 : 29;
  // El círculo del ícono crece en proporción a la letra (como antes, ~1.87× el título)
  const tamIcono = Math.round(tamTitulo * 1.87);
  // Con pantalla y 2 o 3 novedades, la laptop/tablet puede ser más grande
  const laptopAncho = cant <= 3 ? 640 : s.laptop;

  const tarjeta = (n: any, i: number) => (
    <Parte papel="lista" fila={i} key={i}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: tamIcono * 0.7,
          background: '#ffffff',
          borderRadius: tamIcono * 0.5,
          padding: `${tamIcono * 0.55}px ${tamIcono * 0.85}px`,
          boxShadow: k.sombra,
          maxWidth: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: tamIcono,
            height: tamIcono,
            borderRadius: '50%',
            background: `${k.principal}1f`,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icono nombre={n.icono || 'check'} tam={tamIcono * 0.5} color={k.principal} grosor={2.4} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: tamTexto * 0.15, minWidth: 0}}>
          <div
            style={{
              fontFamily: FUENTE_GRUESA,
              fontWeight: 800,
              fontSize: tamTitulo,
              lineHeight: 1.15,
              color: k.oscuro,
              overflowWrap: 'break-word',
            }}
          >
            {partesResaltadas(n.titulo).map((p, j) =>
              p.tipo === 'color' ? (
                <span key={j} style={{color: k.principal}}>
                  {p.texto}
                </span>
              ) : p.tipo === 'pildora' ? (
                <span key={j} style={{background: k.principal, color: '#ffffff', padding: '0 0.22em', borderRadius: '0.2em'}}>
                  {p.texto}
                </span>
              ) : (
                <span key={j}>{p.texto}</span>
              ),
            )}
          </div>
          {n.texto ? (
            <div style={{fontSize: tamTexto, fontWeight: 600, lineHeight: 1.3, color: '#6a7a92', overflowWrap: 'break-word'}}>{n.texto}</div>
          ) : null}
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
        <div style={{display: 'flex', flexDirection: 'column', gap: s.gap, marginTop: s.gap * 0.6}}>
          <div style={{display: 'flex', alignItems: 'center', gap: s.gap * 0.6, flexWrap: 'wrap'}}>
            <Etiqueta texto={datos.etiqueta || textoRubro(guion.etiquetaNovedades, clinica)} modo={modo} tam={s.etiqueta} />
            {version ? (
              <Parte nombre="Versión" en={1.1} como="aparece">
                <div
                  style={{
                    fontFamily: FUENTE_GRUESA,
                    fontWeight: 800,
                    fontSize: s.version,
                    color: k.resalte,
                    padding: '0.4em 1em',
                    borderRadius: 999,
                    border: `2px solid ${k.resalte}`,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {version}
                </div>
              </Parte>
            ) : null}
          </div>
          <Titulo texto={datos.titulo ?? ''} modo={modo} max={s.titulo} ancho={940} lineas={compacto ? 3 : 4} />
        </div>

        {/* Las novedades y, si hay pantalla, InciSoft en la laptop o la tablet chica arriba: la parte que crece */}
        <Encajar style={{flex: 1, marginTop: s.gap * 0.5}} minimo={0.5}>
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', gap: s.gap, width: '100%'}}>
            {datos.pantalla ? (
              <Parte nombre="Pantalla" en={1.4} como="sube">
                <div style={{width: laptopAncho, alignSelf: 'center', padding: '12px 0'}}>
                  <Laptop vista={vista} ancho={laptopAncho} modo={modo} dispositivo={datos.dispositivo} />
                </div>
              </Parte>
            ) : null}
            {novedades.map(tarjeta)}
          </div>
        </Encajar>

        {/* La llamada a la acción */}
        <div style={{display: 'flex', flexDirection: 'column', gap: s.gap * 0.6, alignItems: 'flex-start'}}>
          <Boton texto={datos.cta || textoRubro(guion.botones.Novedades, clinica)} modo={modo} tam={s.boton} />
          <Contacto modo={modo} tam={s.contacto} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
