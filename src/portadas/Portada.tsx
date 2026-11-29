import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Clinica, ProveedorClinica, useClinica} from '../lib/clinica';
import {cargarFuenteMarca, FUENTE_GRUESA} from '../marca/fuentes';
import {Icono} from '../componentes/Iconos';
import {Encajar} from '../componentes/Encajar';
import {Fondo, Foto, Laptop, Titulo, useColores} from '../software/piezas';

// Las portadas y la foto de perfil de las redes de la empresa: todo sale de clinica.json (logo, colores, lema, valores,
// contacto). Opcional en clinica.json: "portada": {titulo (*x* en color), texto, valores (hasta 8; si no, los de la
// empresa), extra (una línea pequeña y tenue después de los valores), cta (va con el WhatsApp en una píldora),
// foto (las clínicas, en vez de la laptop)}.
// segura: lo que se ve en todos lados. Facebook corta los lados en el teléfono; en LinkedIn y X la foto de perfil tapa
// la esquina de abajo a la izquierda; YouTube en la TV muestra todo pero en la computadora solo la franja del centro.
export type Red = 'facebook' | 'linkedin' | 'youtube' | 'x' | 'perfil';
type Zona = {x: number; y: number; w: number; h: number};
export const REDES: Record<Red, {nombre: string; width: number; height: number; segura: Zona}> = {
  facebook: {nombre: 'Facebook (portada)', width: 1640, height: 624, segura: {x: 320, y: 40, w: 1000, h: 544}},
  linkedin: {nombre: 'LinkedIn (portada)', width: 1584, height: 396, segura: {x: 470, y: 40, w: 1074, h: 316}},
  youtube: {nombre: 'YouTube (banner)', width: 2560, height: 1440, segura: {x: 507, y: 508, w: 1546, h: 423}},
  x: {nombre: 'X / Twitter (encabezado)', width: 1500, height: 500, segura: {x: 380, y: 50, w: 1060, h: 400}},
  perfil: {nombre: 'Foto de perfil (todas)', width: 1080, height: 1080, segura: {x: 160, y: 160, w: 760, h: 760}},
};
export const NOMBRES_REDES = Object.keys(REDES) as Red[];

export type PortadaProps = {red: Red; clinica: Clinica};

export const Portada: React.FC<PortadaProps> = ({red, clinica}) => {
  cargarFuenteMarca(clinica.fuente);
  const r = REDES[red];
  if (!r) throw new Error(`La red "${red}" no existe. Redes: ${NOMBRES_REDES.join(', ')}.`);
  return (
    <ProveedorClinica clinica={clinica}>
      <AbsoluteFill style={{fontFamily: clinica.fuente}}>
        <Fondo modo="noche" />
        <div style={{position: 'absolute', left: r.segura.x, top: r.segura.y, width: r.segura.w, height: r.segura.h, display: 'flex'}}>
          {red === 'perfil' ? <Perfil /> : <Banda zona={r.segura} />}
        </div>
      </AbsoluteFill>
    </ProveedorClinica>
  );
};

// La foto de perfil: el logo blanco al centro (cabe dentro del círculo que recortan las redes)
const Perfil: React.FC = () => (
  <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <Img src={staticFile('clinica/logo-blanco.png')} style={{width: '100%', maxHeight: '100%', objectFit: 'contain'}} />
  </div>
);

// Las portadas: a la izquierda el logo, el título, los valores y el contacto; a la derecha InciSoft en la laptop
// (software) o la foto de portada (clínica, si hay). Todo en proporción al alto de la zona segura.
const Banda: React.FC<{zona: Zona}> = ({zona}) => {
  const clinica = useClinica();
  const k = useColores('noche');
  const u = zona.h / 100;
  const software = clinica.rubro === 'software';
  const foto = clinica.portada?.foto as string | undefined;
  const lado = software || foto ? Math.min(zona.w * 0.4, zona.h * 1.25) : 0;
  const ancho = zona.w - lado - (lado ? 6 * u : 0);
  const cta: string | undefined = clinica.portada?.cta;
  const extra: string | undefined = clinica.portada?.extra;
  const web = String(clinica.direccion || '').match(/^(https?:\/\/)?(www\.)?[\w-]+\.[a-z.]{2,}(\/\S*)?$/i);
  const dato = (icono: string, texto: string) => (
    <span style={{display: 'flex', alignItems: 'center', gap: 1.4 * u}}>
      <Icono nombre={icono} tam={5.6 * u} color={k.resalte} />
      <b style={{color: k.titulo, fontWeight: 700}}>{texto}</b>
    </span>
  );
  return (
    <>
      {/* Encajar: con un logo alto o textos largos, la columna se achica en vez de salirse */}
      <Encajar style={{width: ancho, flexShrink: 0}} interior={{justifyContent: 'center', gap: 4 * u}} minimo={0.5}>
        {/* Por ancho y por alto: hay logos alargados (InciSoft, 3.5 : 1) y casi cuadrados (OrthoPlace) */}
        <Img src={staticFile('clinica/logo-blanco.png')} style={{maxWidth: Math.min(ancho * 0.45, 70 * u), maxHeight: 22 * u, alignSelf: 'flex-start', display: 'block'}} />
        <Titulo texto={clinica.portada?.titulo || clinica.lema} modo="noche" max={13 * u} min={7 * u} ancho={ancho} lineas={2} />
        {clinica.portada?.texto ? <div style={{fontSize: 5.4 * u, lineHeight: 1.3, color: k.texto}}>{clinica.portada.texto}</div> : null}
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 1.8 * u}}>
          {(clinica.portada?.valores || clinica.valores || []).slice(0, 8).map((v: {icono: string; texto: string}) => (
            <div
              key={v.texto}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.2 * u,
                padding: `${1.3 * u}px ${2.6 * u}px`,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.18)',
                fontFamily: FUENTE_GRUESA,
                fontWeight: 700,
                fontSize: 4.2 * u,
                color: '#ffffff',
                whiteSpace: 'nowrap',
              }}
            >
              <Icono nombre={v.icono} tam={5 * u} color={k.acento} />
              {v.texto}
            </div>
          ))}
        </div>
        {/* Lo que se menciona pero no es el centro (InciSoft: el agente IA), más chico y tenue, después de los valores */}
        {extra ? <div style={{fontSize: 4 * u, fontWeight: 600, color: 'rgba(255,255,255,0.55)', marginTop: -1.5 * u}}>{extra}</div> : null}
        {cta && clinica.whatsapp ? (
          <div
            style={{
              alignSelf: 'flex-start',
              display: 'flex',
              alignItems: 'center',
              gap: 1.6 * u,
              padding: `${1.8 * u}px ${3.6 * u}px`,
              borderRadius: 999,
              background: `linear-gradient(90deg, ${k.principal}, ${k.acento})`,
              boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
              fontFamily: FUENTE_GRUESA,
              fontWeight: 800,
              fontSize: 4.8 * u,
              color: '#ffffff',
              whiteSpace: 'nowrap',
            }}
          >
            <Icono nombre="whatsapp" tam={6 * u} color="#ffffff" />
            {cta} · {clinica.whatsapp}
          </div>
        ) : null}
        <div style={{display: 'flex', flexWrap: 'wrap', columnGap: 4 * u, rowGap: u, fontSize: 4.8 * u, whiteSpace: 'nowrap'}}>
          {clinica.whatsapp && !cta ? dato('whatsapp', clinica.whatsapp) : null}
          {web ? dato('computadora', clinica.direccion) : null}
        </div>
      </Encajar>
      {lado ? (
        <div style={{marginLeft: 'auto', width: lado, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {foto ? (
            <Foto foto={foto} style={{width: lado, height: zona.h, borderRadius: 6 * u}} />
          ) : (
            <div style={{transform: 'rotate(-4deg)', filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.55))'}}>
              <Laptop vista="odontograma" ancho={Math.min(lado, zona.h * 1.25)} modo="noche" />
            </div>
          )}
        </div>
      ) : null}
    </>
  );
};
