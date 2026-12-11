import React from 'react';

// Adornos de Navidad para el diseño Apertura (fondo claro): esferas colgando arriba a la izquierda y copos de nieve.
// Detrás del texto. Lo activa datos.adorno = 'navidad' (src/estilos/apertura.tsx); las luces van en la ola (Ola luces).
export const ROJO = '#c8102e';
export const DORADO = '#e0a526';

const Copo: React.FC<{x: number; y: number; tam: number; color: string; opacidad: number}> = ({x, y, tam, color, opacidad}) => (
  <svg width={tam} height={tam} viewBox="-12 -12 24 24" style={{position: 'absolute', left: x, top: y, opacity: opacidad}}>
    {[0, 60, 120].map((g) => (
      <g key={g} transform={`rotate(${g})`} stroke={color} strokeWidth={1.6} strokeLinecap="round">
        <line x1={0} y1={-10} x2={0} y2={10} />
        <line x1={-3} y1={-7} x2={0} y2={-4.5} />
        <line x1={3} y1={-7} x2={0} y2={-4.5} />
        <line x1={-3} y1={7} x2={0} y2={4.5} />
        <line x1={3} y1={7} x2={0} y2={4.5} />
      </g>
    ))}
  </svg>
);

// Una esfera colgando de su hilo: largo del hilo, radio, color
const Esfera: React.FC<{x: number; hilo: number; r: number; color: string}> = ({x, hilo, r, color}) => (
  <svg width={r * 2 + 4} height={hilo + r * 2 + 10} style={{position: 'absolute', left: x - r - 2, top: 0}}>
    <line x1={r + 2} y1={0} x2={r + 2} y2={hilo} stroke="#b98a2e" strokeWidth={2} />
    <rect x={r + 2 - r * 0.28} y={hilo - 2} width={r * 0.56} height={r * 0.32} rx={2} fill={DORADO} />
    <circle cx={r + 2} cy={hilo + r * 0.3 + r} r={r} fill={color} />
    <circle cx={r + 2 - r * 0.35} cy={hilo + r * 0.3 + r * 0.6} r={r * 0.25} fill="#ffffff" opacity={0.55} />
  </svg>
);

export const AdornosNavidad: React.FC<{compacto: boolean; color: string}> = ({compacto, color}) => {
  const k = compacto ? 1 : 1.15;
  const arriba = compacto ? 0 : 200; // la historia deja libre la zona de arriba (la tapa Instagram)
  // Copos fijos (no al azar: la misma pieza siempre se dibuja igual)
  const copos = [
    // Solo arriba y a la derecha: nunca detrás del texto (va a la izquierda)
    [470, 60, 38], [580, 190, 22], [720, 70, 20], [660, 260, 16], [820, 230, 24],
  ];
  return (
    <div style={{position: 'absolute', inset: 0, top: arriba, pointerEvents: 'none'}}>
      {copos.map(([x, y, t], i) => (
        <Copo key={i} x={x} y={y * k} tam={t * k * 1.4} color={i % 3 === 0 ? DORADO : color} opacidad={0.35} />
      ))}
      <div style={{position: 'absolute', left: 0, top: compacto ? 0 : -arriba + 120, width: 400, height: 260}}>
        <Esfera x={150} hilo={70 * k} r={26 * k} color={ROJO} />
        <Esfera x={235} hilo={30 * k} r={20 * k} color={DORADO} />
        <Esfera x={310} hilo={95 * k} r={22 * k} color={color} />
      </div>
    </div>
  );
};
