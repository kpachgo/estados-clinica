import React from 'react';

// Íconos de línea (24×24). Los de `valores` en clinica.json usan estos nombres.
const trazos: Record<string, React.ReactNode> = {
  pin: (
    <>
      <path d="M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  telefono: (
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  ),
  whatsapp: (
    <>
      <path d="M3 21l1.7-4.6A9 9 0 1 1 7.6 19.3L3 21z" />
      <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 0 1-2.2-2.2l.8-1-1-2L9.5 8z" />
    </>
  ),
  check: <path d="M4 12.5l5 5L20 6.5" />,
  cruz: <path d="M6 6l12 12M18 6L6 18" />,
  candado: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5" />
    </>
  ),
  nube: <path d="M7 19h10.5a4.5 4.5 0 0 0 .7-8.95A6 6 0 0 0 6.6 9.4 4.8 4.8 0 0 0 7 19z" />,
  hibrido: (
    <>
      <path d="M8.5 13H15a3 3 0 0 0 .4-5.97A4 4 0 0 0 7.7 6.2 3.3 3.3 0 0 0 8.5 13z" />
      <rect x="6" y="15.5" width="12" height="5.5" rx="1.5" />
      <path d="M12 13v2.5" />
    </>
  ),
  computadora: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  calendario: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  flecha: <path d="M5 12h14M13 6l6 6-6 6" />,
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" />
    </>
  ),
  correo: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  escudo: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  brillo: (
    <>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
      <path d="M19 15l.8 1.9 1.9.8-1.9.8L19 20.4l-.8-1.9-1.9-.8 1.9-.8z" />
    </>
  ),
  corazon: (
    <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z" />
  ),
  diente: (
    <path d="M7 3C4.5 3 3 5 3 8c0 3 1.5 5 2 7s1 6 2.5 6S9 17 12 17s3 4 4.5 4 2-4 2.5-6 2-4 2-7c0-3-1.5-5-4-5-2 0-3 1-4.5 1S9 3 7 3z" />
  ),
  reloj: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  // Los módulos del Mosaico: una página (expediente), un billete, una caja, una cámara, dos personas y una pluma de firma
  documento: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </>
  ),
  dinero: (
    <>
      <rect x="2.5" y="6.5" width="19" height="11" rx="2" />
      <circle cx="12" cy="12" r="2.8" />
      <path d="M6 9.5h.01M18 14.5h.01" />
    </>
  ),
  caja: (
    <>
      <path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z" />
      <path d="M3.5 7.5L12 12l8.5-4.5" />
      <path d="M12 12v9" />
    </>
  ),
  camara: (
    <>
      <path d="M4 8.5h3l1.6-2.3h6.8L17 8.5h3a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13" r="3.4" />
    </>
  ),
  usuarios: (
    <>
      <circle cx="9" cy="8" r="3.4" />
      <path d="M2.8 20c.4-3.4 3-5.3 6.2-5.3s5.8 1.9 6.2 5.3" />
      <path d="M16 4.7a3.4 3.4 0 0 1 0 6.6" />
      <path d="M17.6 14.9c1.9.8 3.1 2.3 3.6 4.5" />
    </>
  ),
  firma: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4.5 1 1-4.5z" />
    </>
  ),
  chat: (
    <>
      <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.6 0-3.1-.4-4.4-1.2L3 20l1.2-5.1A8.5 8.5 0 1 1 21 11.5z" />
      <path d="M8 10h.01M12 10h.01M16 10h.01" />
    </>
  ),
};

export const ICONOS = Object.keys(trazos);

export const Icono: React.FC<{nombre: string; tam: number; color: string; grosor?: number}> = ({
  nombre,
  tam,
  color,
  grosor = 2,
}) => (
  <svg
    width={tam}
    height={tam}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={grosor}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{flexShrink: 0}}
  >
    {trazos[nombre] ?? trazos.diente}
  </svg>
);
