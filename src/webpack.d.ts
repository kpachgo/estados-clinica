// require.context de webpack (lo usa Root.tsx para encontrar los meses)
declare namespace NodeJS {
  interface Require {
    context(carpeta: string, subcarpetas: boolean, filtro: RegExp): {keys(): string[]; (clave: string): any};
  }
}
