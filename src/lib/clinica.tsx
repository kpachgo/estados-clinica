import React, {createContext, useContext} from 'react';

// Lo fijo de la clínica. Vive en datos/clinica/clinica.json y se edita en el panel (pestaña Clínica).
export type Clinica = {
  rubro?: 'clinica' | 'software';
  [clave: string]: any;
  nombre: string;
  lema: string;
  fuente: string; // archivos en datos/clinica/fuentes/<fuente>-<Regular|Medium|SemiBold|Bold>.ttf
  colores: {principal: string; oscuro: string; acento: string};
  telefono: string;
  whatsapp: string;
  correo: string;
  direccion: string;
  redes: {facebook?: string; instagram?: string};
  pagos: string;
  restricciones: string;
  cta: string;
  valores: {icono: string; texto: string}[];
};

const Contexto = createContext<Clinica | null>(null);

export const ProveedorClinica: React.FC<{clinica: Clinica; children: React.ReactNode}> = ({clinica, children}) => (
  <Contexto.Provider value={clinica}>{children}</Contexto.Provider>
);

export const useClinica = (): Clinica => {
  const c = useContext(Contexto);
  if (!c) throw new Error('Falta la clínica: la pieza debe ir dentro de <ProveedorClinica>.');
  return c;
};
