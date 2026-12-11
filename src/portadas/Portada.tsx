import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Clinica, ProveedorClinica, useClinica} from '../lib/clinica';
import {cargarFuenteMarca, FUENTE_GRUESA} from '../marca/fuentes';
import {Icono} from '../componentes/Iconos';
import {Encajar} from '../componentes/Encajar';
import {Fondo, Foto, Laptop, Titulo, useColores} from '../software/piezas';
import {estiloDe} from '../estilos';
import {Estilo, PiezaContexto} from '../estilos/estilo';
import {temas} from '../marca/temas';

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

// diseno: el de la promo aprobada de la empresa (panel/servidor.ts). Las clínicas siguen su patrón (fondo, títulos,
// botón del WhatsApp); el software se queda con su fondo noche y la laptop. foto: la de esa promo (la usan los diseños
// con portada propia, como Apertura, si clinica.json no trae una).
export type PortadaProps = {red: Red; clinica: Clinica; diseno?: string; foto?: string};

export const Portada: React.FC<PortadaProps> = ({red, clinica, diseno, foto}) => {
  cargarFuenteMarca(clinica.fuente);
  const r = REDES[red];
  if (!r) throw new Error(`La red "${red}" no existe. Redes: ${NOMBRES_REDES.join(', ')}.`);
  if (clinica.rubro !== 'software') return <PortadaDiseno red={red} clinica={clinica} estilo={estiloDe(diseno)} fotoPromo={foto} />;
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

// Las portadas de las clínicas, con el patrón del diseño aprobado. Las piezas del diseño están medidas para una
// publicación (1080 de ancho): se arma todo a esa medida, con 600 px de alto, y se escala a la zona segura.
const ALTO = 600;
const PortadaDiseno: React.FC<{red: Red; clinica: Clinica; estilo: Estilo; fotoPromo?: string}> = ({red, clinica, estilo, fotoPromo}) => {
  const r = REDES[red];
  const tema = temas(clinica).marca;
  const fondo = estilo.fondo(tema, clinica);
  const logo = staticFile(`clinica/${fondo.claro ? 'logo-color' : 'logo-blanco'}.png`);
  const s = r.segura.h / ALTO;
  const ancho = r.segura.w / s;
  const propia = estilo.portada;
  const foto = (clinica.portada?.foto as string | undefined) ?? (propia ? fotoPromo : undefined);
  const lado = foto ? Math.min(ancho * 0.4, ALTO * 1.25) : 0;
  const cta: string | undefined = clinica.portada?.cta;
  const extra: string | undefined = clinica.portada?.extra;
  const web = String(clinica.direccion || '').match(/^(https?:\/\/)?(www\.)?[\w-]+\.[a-z.]{2,}(\/\S*)?$/i);
  // Con portada propia, la persona va detrás (en el Fondo del diseño): desde su lado hasta abajo, un poco más ancha
  const px = r.segura.x + (ancho - (lado || ALTO)) * s;
  const persona = {x: px, y: r.segura.y, w: Math.min((lado || ALTO) * s * 1.2, r.width - px), h: r.height - r.segura.y};
  // Las portadas anchas (LinkedIn, YouTube, X) sin foto: el WhatsApp va a la derecha, más grande, en vez de dejarla vacía
  const derecha = !foto && ancho > 1500 && clinica.whatsapp;
  return (
    <ProveedorClinica clinica={clinica}>
      <PiezaContexto.Provider value={{tema, compacto: true, formato: 'publicacion', estilo}}>
        <AbsoluteFill style={{fontFamily: clinica.fuente, background: fondo.background, color: fondo.color}}>
          {propia && red !== 'perfil' ? <propia.Fondo ancho={r.width} alto={r.height} foto={foto} persona={persona} /> : null}
          <div
            style={{
              position: 'absolute',
              left: r.segura.x,
              top: r.segura.y,
              width: ancho,
              height: ALTO,
              transform: `scale(${s})`,
              transformOrigin: '0 0',
              display: 'flex',
              gap: lado ? 40 : 0,
            }}
          >
            {red === 'perfil' ? (
              <Img src={logo} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
            ) : (
              <>
                {/* Encajar: con un logo alto o textos largos, la columna se achica en vez de salirse */}
                <Encajar style={{flex: 1, minWidth: 0}} interior={{justifyContent: 'center', alignItems: 'flex-start', gap: 24}} minimo={0.5}>
                  <Img src={logo} style={{maxWidth: 380, maxHeight: 120, display: 'block'}} />
                  <estilo.Titulo tam={110}>{String(clinica.portada?.titulo || clinica.lema || clinica.nombre).replace(/\*/g, '')}</estilo.Titulo>
                  {propia?.BajoTitulo ? <propia.BajoTitulo /> : null}
                  {clinica.portada?.texto ? <estilo.Texto tam={30}>{clinica.portada.texto}</estilo.Texto> : null}
                  <div style={{display: 'flex', flexWrap: 'wrap', gap: 12}}>
                    {(clinica.portada?.valores || clinica.valores || []).slice(0, 8).map((v: {icono: string; texto: string}) =>
                      propia ? <propia.Valor key={v.texto} {...v} /> : (
                      <span key={v.texto} style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 26, fontWeight: 700}}>
                        <Icono nombre={v.icono} tam={32} color={estilo.detalle(tema)} />
                        {v.texto}
                      </span>
                    ))}
                  </div>
                  {extra ? <div style={{fontSize: 22, fontWeight: 600, opacity: 0.6}}>{extra}</div> : null}
                  <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
                    {clinica.whatsapp && !derecha ? <estilo.Whatsapp cta={cta} /> : null}
                    {web ? (
                      <span style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 26, fontWeight: 700}}>
                        <Icono nombre="computadora" tam={30} color={estilo.detalle(tema)} />
                        {clinica.direccion}
                      </span>
                    ) : null}
                  </div>
                </Encajar>
                {derecha ? (
                  <div style={{display: 'flex', alignItems: 'center', paddingLeft: 60, zoom: 1.5}}>
                    <estilo.Whatsapp cta={cta} />
                  </div>
                ) : null}
                {foto && propia ? <div style={{width: lado, flexShrink: 0}} /> : null}
                {foto && !propia ? <Foto foto={foto} style={{width: lado, height: ALTO, borderRadius: 32, flexShrink: 0}} /> : null}
              </>
            )}
          </div>
        </AbsoluteFill>
      </PiezaContexto.Provider>
    </ProveedorClinica>
  );
};
