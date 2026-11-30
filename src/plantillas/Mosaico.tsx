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

// Mosaico de módulos: "Todo en un solo sistema". Una cuadrícula de módulos (ícono de línea + nombre corto) con la
// tarjeta del logo de InciSoft al centro, como la web de Dentalink. El ícono de cada módulo sale solo por una palabra
// clave de su nombre. Termina con la frase, la oferta (si hay) y la llamada a la acción.
// datos: { etiqueta?, titulo (*x* en color, [x] en píldora), modulos [] (6 a 15 nombres cortos, uno por renglón),
//          frase? (debajo, centrada), cta?, oferta?, hasta?, encabezado? (el mensaje de una variación),
//          fondo? (claro | noche), decoraciones? }

// El ícono de cada módulo sale de una palabra clave del nombre, buscada como palabra entera (sin acentos,
// minúsculas). El orden va de la más específica a la más general, para que "Expediente" no caiga en "diente"
// ni "Fotos del tratamiento" en "tratamiento".
const palabras = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const ICONOS_MODULO: [string[], string][] = [
  [['expediente', 'historia', 'ficha'], 'documento'],
  [['foto', 'fotos', 'imagen'], 'camara'],
  [['confirmacion', 'recordatorio', 'llamada', 'sms'], 'telefono'],
  [['whatsapp', 'agente', 'mensaje'], 'whatsapp'],
  [['agenda', 'cita', 'citas'], 'calendario'],
  [['odontograma', 'diente', 'dientes', 'tratamiento'], 'diente'],
  [['cuenta', 'cuentas', 'cobro', 'caja', 'pago'], 'dinero'],
  [['inventario', 'material', 'materiales'], 'caja'],
  [['respaldo', 'respaldos', 'seguridad', 'cifrado', 'cifrados', 'datos'], 'escudo'],
  [['nube'], 'nube'],
  [['local', 'computadora', 'windows', 'mac', 'linux'], 'computadora'],
  [['rol', 'roles', 'usuario', 'equipo', 'permiso', 'permisos'], 'usuarios'],
  [['firma', 'sello'], 'firma'],
  [['cola', 'espera'], 'reloj'],
  [['tema'], 'brillo'],
];
const iconoDe = (nombre: string) => {
  const ps = new Set(palabras(nombre));
  for (const [claves, icono] of ICONOS_MODULO) {
    if (claves.some((c) => ps.has(c))) return icono;
  }
  return 'check';
};

// Una tarjeta de módulo: ícono de línea en el color principal arriba y el nombre debajo, centrado. Blanca también
// en el fondo noche. La letra baja con más módulos y con nombres largos.
const Modulo: React.FC<{nombre: string; i: number; modo: Modo; alto: number; icono: number; tam: number; anchoCol: number}> = ({
  nombre,
  i,
  modo,
  alto,
  icono,
  tam,
  anchoCol,
}) => {
  const k = useColores(modo);
  return (
    <Parte nombre={`Módulo ${i + 1}`} en={3 + i * 0.12} como="sube">
      <div
        style={{
          background: '#ffffff',
          borderRadius: 22,
          border: `1.5px solid ${k.principal}2e`,
          boxShadow: modo === 'noche' ? '0 10px 26px rgba(0,0,0,0.35)' : '0 10px 26px rgba(11,30,64,0.10)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: Math.round(alto * 0.1),
          padding: Math.round(alto * 0.14),
          paddingTop: Math.round(alto * 0.2),
          width: anchoCol,
          minHeight: alto,
          boxSizing: 'border-box',
          textAlign: 'center',
        }}
      >
        <Icono nombre={iconoDe(nombre)} tam={icono} color={k.principal} grosor={2} />
        <div
          style={{
            fontFamily: FUENTE_GRUESA,
            fontWeight: 700,
            fontSize: tam,
            lineHeight: 1.18,
            color: k.oscuro,
            overflowWrap: 'break-word',
            minWidth: 0,
            maxWidth: anchoCol,
          }}
        >
          {nombre}
        </div>
      </div>
    </Parte>
  );
};

// La tarjeta del logo al centro de la cuadrícula: ocupa una celda, blanca con borde del color de la marca, sombra
// fuerte y un ✦ (el brillo). El logo va a color, también en el fondo noche (la tarjeta es blanca).
const LogoCentral: React.FC<{modo: Modo; alto: number; anchoLogo: number; anchoCol: number}> = ({
  modo,
  alto,
  anchoLogo,
  anchoCol,
}) => {
  const k = useColores(modo);
  return (
    <Parte nombre="Logo central" en={1.6} como="rebote">
      <div
        style={{
          position: 'relative',
          background: '#ffffff',
          borderRadius: 22,
          border: `2px solid ${k.principal}`,
          boxShadow: modo === 'noche' ? '0 18px 48px rgba(0,0,0,0.5)' : '0 18px 48px rgba(11,30,64,0.26)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: anchoCol,
          minHeight: alto,
          boxSizing: 'border-box',
          padding: Math.round(alto * 0.12),
        }}
      >
        <Img src={staticFile('clinica/logo-color.png')} style={{width: anchoLogo, display: 'block'}} />
        <div style={{position: 'absolute', top: Math.round(alto * 0.1), right: Math.round(alto * 0.13)}}>
          <Icono nombre="brillo" tam={Math.max(12, Math.round(alto * 0.12))} color={k.principal} grosor={2.2} />
        </div>
      </div>
    </Parte>
  );
};

export const Mosaico: React.FC<PlantillaProps> = ({datos, compacto}) => {
  const clinica = useClinica();
  const modo: Modo = datos.fondo === 'noche' ? 'noche' : 'claro';
  const k = useColores(modo);
  // Publicación 1080×1350; historia 1080×1920 con 250 px libres arriba y abajo (los tapa Instagram)
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, titulo: 84, frase: 34, oferta: 30, boton: 38, contacto: 28, gap: 22, gridGap: 18}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, titulo: 92, frase: 38, oferta: 32, boton: 44, contacto: 30, gap: 24, gridGap: 22};
  // En una variación el encabezado es el mensaje ("Últimos días"): va en la etiqueta, más grande
  const etiqueta = datos.encabezado || datos.etiqueta;
  const modulos: string[] = (datos.modulos || []).map((m: string) => String(m).trim()).filter(Boolean).slice(0, 15);
  const n = modulos.length;
  const cols = 3;
  const filas = Math.ceil((n + 1) / cols); // +1: la tarjeta del logo
  const anchoCol = Math.round((940 - 2 * s.gridGap) / cols);
  // La altura de cada tarjeta baja con más filas para que la cuadrícula quepa; Encajar la achica si todavía no alcanza
  const alto = compacto
    ? Math.max(84, Math.min(176, Math.round((560 - (filas - 1) * s.gridGap) / filas)))
    : Math.max(118, Math.min(230, Math.round((860 - (filas - 1) * s.gridGap) / filas)));
  // La letra baja con más módulos y con nombres largos (hasta ~3 renglones en la tarjeta)
  const larga = Math.max(1, ...modulos.map((m) => m.length));
  const letra = Math.round(Math.min(alto * 0.16, (anchoCol * 3) / (larga * 0.52)));
  // El ícono va ~1.5 veces la letra del nombre, con un piso (más chico se veía perdido en la tarjeta)
  const icono = Math.max(compacto ? 40 : 46, Math.round(letra * 1.5));

  // La tarjeta del logo se inserta en el centro de la lista de módulos (índice central), así cae en la fila del
  // medio. Después se reparte en filas de 3, cada una centrada; la fila incompleta queda al final, centrada.
  const logoIdx = Math.floor(n / 2);
  const celdas: React.ReactNode[] = [];
  for (let i = 0; i <= n; i++) {
    if (i === logoIdx) {
      celdas.push(<LogoCentral key="logo" modo={modo} alto={alto} anchoLogo={Math.round(anchoCol * 0.66)} anchoCol={anchoCol} />);
    } else {
      const mi = i < logoIdx ? i : i - 1;
      celdas.push(<Modulo key={mi} nombre={modulos[mi]} i={mi} modo={modo} alto={alto} icono={icono} tam={letra} anchoCol={anchoCol} />);
    }
  }
  const filasCeldas: React.ReactNode[][] = [];
  for (let i = 0; i < celdas.length; i += cols) filasCeldas.push(celdas.slice(i, i + cols));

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

        {/* Las filas de módulos, con el logo al centro. Cada fila va centrada y las tarjetas con ancho fijo, así una
            fila incompleta queda centrada. Si no cabe (15 módulos), Encajar la achica entera. */}
        <Encajar style={{flex: 1, marginTop: s.gap * 0.5}} interior={{justifyContent: 'center'}} minimo={0.5}>
          <div style={{display: 'flex', flexDirection: 'column', gap: s.gridGap, width: '100%'}}>
            {filasCeldas.map((fila, fi) => (
              <div key={fi} style={{display: 'flex', justifyContent: 'center', gap: s.gridGap}}>
                {fila}
              </div>
            ))}
          </div>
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
