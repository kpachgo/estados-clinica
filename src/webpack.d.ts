// require.context de webpack (lo usa Root.tsx para encontrar los meses)
declare namespace NodeJS {
  interface Require {
    context(carpeta: string, subcarpetas: boolean, filtro: RegExp): {keys(): string[]; (clave: string): any};
  }
}

// La configuración de la empresa activa (alias de webpack, ver panel/empresa.ts)
declare module '@datos/clinica/clinica.json' {
  const clinica: import('./lib/clinica').Clinica;
  export default clinica;
}
