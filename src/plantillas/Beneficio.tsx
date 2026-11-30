import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PlantillaProps} from './tipos';
import {useClinica} from '../lib/clinica';
import {Decoraciones} from '../componentes/Lienzo';
import {Encajar} from '../componentes/Encajar';
import {Parte} from '../video/animacion';
import {Boton, Contacto, DatosTarjeta, Etiqueta, Fondo, Foto, Laptop, Logo, Modo, Oferta, Tarjeta, Texto, Titulo, Vista} from '../software/piezas';

// Beneficio + llamada a la acción: lo que gana el dueño de la clínica y un botón grande ("Solicita tu demo gratis").
// Es el modelo de las plantillas de software (src/software/piezas.tsx).
// datos: { etiqueta?, titulo (*x* en color, [x] en píldora), texto?, cta?, fondo? (claro | noche), foto? (con su encuadre),
//          pantalla? (agenda | odontograma | cuentas | pacientes | expediente: la laptop o la tablet si no hay foto),
//          dispositivo? (laptop | tablet: con qué sale InciSoft), tarjetas? [{icono, titulo, texto}],
//          decoraciones?, oferta?, hasta? (la campaña del mes: "Capacitación sin costo extra" · "Hasta el 31 de octubre"),
//          encabezado? (el mensaje de una variación: "¡Aún estás a tiempo!"; va en la etiqueta, más grande) }
export const TARJETAS: Record<Vista, DatosTarjeta[]> = {
  agenda: [
    {icono: 'check', titulo: 'Cita confirmada', texto: 'por WhatsApp'},
    {icono: 'calendario', titulo: 'Agenda del día', texto: 'en orden'},
  ],
  odontograma: [
    {icono: 'diente', titulo: 'Odontograma', texto: 'a un clic'},
    {icono: 'check', titulo: 'Tratamiento guardado', texto: 'en su expediente'},
  ],
  cuentas: [
    {icono: 'check', titulo: 'Pago recibido', texto: 'cuentas del día al centavo'},
    {icono: 'reloj', titulo: 'Cierre de caja', texto: 'en segundos'},
  ],
  pacientes: [
    {icono: 'corazon', titulo: 'Paciente nuevo', texto: 'registrado'},
    {icono: 'escudo', titulo: 'Datos seguros', texto: 'respaldos cifrados'},
  ],
  expediente: [
    {icono: 'documento', titulo: 'Expediente', texto: 'al día'},
    {icono: 'firma', titulo: 'Firma del paciente', texto: 'en la tablet'},
  ],
};

// Las dos tarjetas flotantes, a la derecha de la foto o de la laptop
const tarjetasDe = (tarjetas: DatosTarjeta[], modo: Modo, tam: number, compacto: boolean) => (
  <>
    {tarjetas[0] ? <Tarjeta {...tarjetas[0]} modo={modo} tam={tam} fila={0} style={{position: 'absolute', right: 0, top: '10%'}} /> : null}
    {tarjetas[1] ? (
      <Tarjeta
        {...tarjetas[1]}
        modo={modo}
        tam={tam}
        fila={1}
        style={{position: 'absolute', right: compacto ? 40 : 0, bottom: compacto ? '8%' : '12%'}}
      />
    ) : null}
  </>
);

export const Beneficio: React.FC<PlantillaProps> = ({datos, compacto}) => {
  const clinica = useClinica();
  const modo: Modo = datos.fondo === 'noche' ? 'noche' : 'claro';
  const vista: Vista = datos.pantalla in TARJETAS ? datos.pantalla : 'agenda';
  // [] = ninguna; cada tarjeta sin título usa la automática de la pantalla en su lugar (lo dice el panel)
  const tarjetas: DatosTarjeta[] =
    datos.tarjetas?.length === 0 ? [] : [0, 1].map((i) => (datos.tarjetas?.[i]?.titulo ? datos.tarjetas[i] : TARJETAS[vista][i]));
  const foto = Boolean(datos.foto);
  // Publicación 1080×1350; historia 1080×1920 con 250 px libres arriba y abajo (los tapa Instagram)
  const s = compacto
    ? {pad: '56px 70px 60px', logo: 300, etiqueta: 24, titulo: 86, texto: 32, tarjeta: 28, oferta: 30, boton: 38, contacto: 28, gap: 22}
    : {pad: '250px 70px 250px', logo: 320, etiqueta: 28, titulo: 96, texto: 34, tarjeta: 32, oferta: 32, boton: 44, contacto: 30, gap: 24};
  // En una variación el encabezado es el mensaje ("Quedan 2 días"): va en la etiqueta, más grande
  const etiqueta = datos.encabezado || datos.etiqueta;

  return (
    <AbsoluteFill>
      <Fondo modo={modo} />
      <Decoraciones lista={datos.decoraciones} />
      <AbsoluteFill style={{padding: s.pad, display: 'flex', flexDirection: 'column', gap: s.gap}}>
        <Logo modo={modo} ancho={s.logo} />
        <div style={{display: 'flex', flexDirection: 'column', gap: s.gap, marginTop: s.gap * 0.6}}>
          {etiqueta ? <Etiqueta texto={etiqueta} modo={modo} tam={datos.encabezado ? s.etiqueta * 1.35 : s.etiqueta} /> : null}
          <Titulo texto={datos.titulo ?? ''} modo={modo} max={s.titulo} ancho={940} lineas={compacto ? 3 : 4} />
          {datos.texto ? <Texto texto={datos.texto} modo={modo} tam={s.texto} /> : null}
        </div>

        {/* La foto (o InciSoft en la laptop) con las tarjetas flotando encima. La laptop se achica si no cabe. */}
        {foto ? (
          <div style={{flex: 1, minHeight: 0, position: 'relative', marginTop: s.gap * 0.5}}>
            <Foto
              foto={datos.foto}
              fotoPosicion={datos.fotoPosicion}
              fotoPosicionX={datos.fotoPosicionX}
              fotoZoom={datos.fotoZoom}
              style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: compacto ? '68%' : '84%', borderRadius: 44}}
            />
            {tarjetasDe(tarjetas, modo, s.tarjeta, compacto)}
          </div>
        ) : (
          <Encajar style={{flex: 1, marginTop: s.gap * 0.5}} interior={{justifyContent: 'center'}} minimo={0.3}>
            {/* Ancho fijo (el de la columna): al achicarse, las tarjetas siguen junto a la laptop */}
            <div style={{position: 'relative', width: 940}}>
              <Parte nombre="Pantalla" en={1.6} como="sube">
                <div style={{width: compacto ? 780 : 840, padding: '24px 0'}}>
                  <Laptop vista={vista} ancho={compacto ? 780 : 840} modo={modo} dispositivo={datos.dispositivo} />
                </div>
              </Parte>
              {tarjetasDe(tarjetas, modo, s.tarjeta, compacto)}
            </div>
          </Encajar>
        )}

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
