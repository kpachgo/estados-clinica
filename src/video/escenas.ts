import {leerPromos} from '../lib/promos';

// Las escenas del "Guion completo" (src/video/Guion.tsx) y sus textos. Sin React ni fuentes: el servidor lo usa para
// darle al panel los campos del editor de textos (POST /api/guion).

export type ClaveEscena = 'gancho' | 'promo' | 'precio' | 'lista' | 'estrella' | 'cuenta' | 'cierre';
export type Escena = {clave: ClaveEscena; nombre: string; segundos: number};
export const FPS = 30; // los videos (Video.tsx lo reexporta); aquí para que el servidor no cargue React
export const MAX_LISTA = 4; // con más promos, la lista dice "+ N promociones más"

// Las escenas según cuántas promos hay. cuenta: los días que quedan (variaciones quedan-N), guion más corto sin lista.
export function escenasDe(datos: Record<string, any>, cuenta?: number): Escena[] {
  const n = leerPromos(datos).length;
  const e = (clave: ClaveEscena, nombre: string, segundos: number): Escena => ({clave, nombre, segundos});
  if (cuenta) {
    return n
      ? [e('cuenta', 'Cuenta regresiva', 3.5), e('estrella', 'Promo destacada', 3.5), e('cierre', 'Cierre', 3)]
      : [e('cuenta', 'Cuenta regresiva', 5), e('cierre', 'Cierre', 5)];
  }
  if (!n) return [e('gancho', 'Gancho', 5), e('cierre', 'Cierre', 5)];
  if (n === 1) return [e('gancho', 'Gancho', 2.5), e('promo', 'La promo', 5), e('precio', 'Precio', 4), e('cierre', 'Cierre', 3.5)];
  return [e('gancho', 'Gancho', 2.5), e('lista', 'Lista', 6), e('estrella', 'Promo destacada', 3.5), e('cierre', 'Cierre', 3)];
}

// Cada escena en cuadros, con su inicio. La suma es la duración del video.
export const cuadrosDe = (escenas: Escena[], fps: number) => {
  let desde = 0;
  return escenas.map((x) => {
    const dur = Math.round(x.segundos * fps);
    const r = {...x, desde, dur};
    desde += dur;
    return r;
  });
};
export const duracionGuion = (datos: Record<string, any>, fps: number, cuenta?: number) =>
  cuadrosDe(escenasDe(datos, cuenta), fps).reduce((a, x) => a + x.dur, 0);

// Los textos que se ven en cada escena, con el que sale solo (auto). La clave es "escena.texto"; en la pieza, `guion`
// guarda solo los que el usuario cambió ("" = no sale). El teléfono, la dirección, las restricciones y la lista de promos
// no van aquí: salen de Clínica y de la promo del mes.
export type Campo = {clave: string; etiqueta: string; auto: string};
export function camposDe(datos: Record<string, any>, clinica: {cta: string}, cuenta?: number): Record<ClaveEscena, Campo[]> {
  const [estrella = {precio: '', texto: '', detalle: ''}] = leerPromos(datos);
  const encabezado = String(datos.encabezado || 'Promociones');
  const titulo = String(datos.titulo ?? '');
  const c = (clave: string, etiqueta: string, auto: unknown): Campo => ({clave, etiqueta, auto: String(auto ?? '')});
  return {
    gancho: [c('gancho.etiqueta', 'Etiqueta', titulo), c('gancho.titulo', 'Título', encabezado), c('gancho.frase', 'Frase', datos.frase)],
    promo: [c('promo.nombre', 'Nombre', estrella.texto), c('promo.detalle', 'Detalle', estrella.detalle)],
    precio: [c('precio.precio', 'Precio', estrella.precio), c('precio.nombre', 'Nombre', estrella.texto)],
    lista: [c('lista.etiqueta', 'Etiqueta', encabezado)],
    estrella: [
      c('estrella.etiqueta', 'Etiqueta', 'Promo destacada'),
      c('estrella.nombre', 'Nombre', estrella.texto),
      c('estrella.precio', 'Precio', estrella.precio),
      c('estrella.detalle', 'Detalle', estrella.detalle),
    ],
    cuenta:
      cuenta === 1
        ? [c('cuenta.titulo', 'Título', '¡Último día!'), c('cuenta.texto', 'Texto', titulo && `Promociones de ${titulo.toLowerCase()}`)]
        : [
            c('cuenta.arriba', 'Arriba', 'Quedan'),
            c('cuenta.numero', 'Número', cuenta),
            c('cuenta.abajo', 'Abajo', 'días'),
            c('cuenta.texto', 'Texto', titulo && `Promociones de ${titulo.toLowerCase()}`),
          ],
    cierre: [c('cierre.titulo', 'Título', datos.agenda !== false ? clinica.cta : 'Te esperamos')],
  };
}

// Cada texto como sale en el video: el que escribió el usuario o, si no, el automático
export function textosGuion(datos: Record<string, any>, clinica: {cta: string}, cuenta?: number, propios: Record<string, string> = {}) {
  const t: Record<string, string> = {};
  for (const lista of Object.values(camposDe(datos, clinica, cuenta))) for (const x of lista) t[x.clave] = propios[x.clave] ?? x.auto;
  return t;
}
