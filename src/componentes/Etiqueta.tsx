import React from 'react';
import {Tema} from '../marca/temas';

export const Etiqueta: React.FC<{tema: Tema; children: React.ReactNode}> = ({tema, children}) => (
  <div
    style={{
      background: tema.acento,
      color: '#1a1a1a',
      fontWeight: 800,
      fontSize: 32,
      padding: '10px 30px',
      borderRadius: 999,
    }}
  >
    {children}
  </div>
);

export const Boton: React.FC<{tema: Tema; children: React.ReactNode}> = ({tema, children}) => (
  <div
    style={{
      background: tema.acento,
      color: '#1a1a1a',
      fontWeight: 800,
      fontSize: 44,
      padding: '24px 56px',
      borderRadius: 999,
    }}
  >
    {children}
  </div>
);
