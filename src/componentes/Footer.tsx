import React from 'react';
import {Tema} from '../marca/temas';
import {useClinica} from '../lib/clinica';
import {Icono} from './Iconos';
import {Parte} from '../video/animacion';

// En el estado la banda baja hasta el borde, pero su texto queda arriba de los 250 px que tapa Instagram.
// En un video entra con la letra pequeña (fuera de un video, <Parte> no cambia nada).
export const Footer: React.FC<{tema: Tema; compacto: boolean}> = ({tema, compacto}) => {
  const c = useClinica();
  const letra = compacto ? 24 : 28;
  const icono = compacto ? 34 : 40;
  return (
    <div>
      <Parte papel="pie" nombre="Contacto">
        <div
          style={{
            padding: compacto ? '0 70px 22px' : '0 70px 30px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 30,
            fontSize: letra,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <Icono nombre="pin" tam={icono * 1.3} color={tema.barra} />
            <div>
              <div style={{fontWeight: 700, letterSpacing: 3, fontSize: letra * 0.85}}>VISÍTANOS</div>
              <div style={{fontWeight: 600}}>{c.direccion}</div>
            </div>
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 6, fontWeight: 600, alignItems: 'flex-start'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
              <Icono nombre="whatsapp" tam={icono} color={tema.barra} />
              {c.whatsapp}
            </div>
            {c.redes.instagram ? (
              <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                <Icono nombre="instagram" tam={icono} color={tema.barra} />
                {c.redes.instagram}
              </div>
            ) : null}
          </div>
        </div>
      </Parte>
      <Parte papel="pie" nombre="Pagos">
        <div
          style={{
            background: tema.banda,
            color: tema.textoBanda,
            textAlign: 'center',
            fontWeight: 700,
            fontSize: compacto ? 26 : 30,
            padding: compacto ? '16px 20px' : '22px 20px 250px',
          }}
        >
          {c.pagos}
        </div>
      </Parte>
    </div>
  );
};
