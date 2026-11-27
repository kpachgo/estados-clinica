import {leerPromos} from '../lib/promos';
import {configurarRubro, textoRubro} from '../lib/rubros';

// Las escenas del "Guion completo" (src/video/Guion.tsx) y sus textos. Sin React ni fuentes: el servidor lo usa para
// darle al panel los campos del editor de textos (POST /api/guion).

export type ClaveEscena = 'gancho' | 'promo' | 'precio' | 'lista' | 'estrella' | 'cuenta' | 'cierre' | 'dolor' | 'beneficio' | 'oferta' | 'novedades';
export type Escena = {clave: ClaveEscena; nombre: string; segundos: number};
export const FPS = 30; // los videos (Video.tsx lo reexporta); aquí para que el servidor no cargue React
export const MAX_LISTA = 4; // con más promos, la lista dice "+ N promociones más"
// Las plantillas de software (paso 2b): su "Guion completo" es propio (src/video/GuionSoftware.tsx)
export const PLANTILLAS_SOFTWARE = ['Beneficio', 'Comparativo', 'Opciones', 'Funcion', 'Lista', 'Mosaico', 'Demo', 'Consejo', 'Novedades'];

// Las escenas según cuántas promos hay. cuenta: los días que quedan (variaciones quedan-N), guion más corto sin lista.
// plantilla: si es una de software, su guion propio (dolor → beneficio → oferta → cierre); cuenta no aplica.
export function escenasDe(datos: Record<string, any>, cuenta?: number, plantilla?: string): Escena[] {
  if (plantilla && PLANTILLAS_SOFTWARE.includes(plantilla)) return escenasSoftware(plantilla, datos);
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

// El guion de una plantilla de software: dolor → beneficio → oferta (solo si hay oferta) → cierre. Consejo no vende
// (da un consejo de gestión): sin dolor ni oferta.
function escenasSoftware(plantilla: string, datos: Record<string, any>): Escena[] {
  const e = (clave: ClaveEscena, nombre: string, segundos: number): Escena => ({clave, nombre, segundos});
  if (plantilla === 'Consejo') return [e('beneficio', 'Consejo', 6), e('cierre', 'Cierre', 3)];
  // Novedades: el titular, las novedades una por una y el cierre con el botón ("Ya está en tu InciSoft")
  if (plantilla === 'Novedades') return [e('beneficio', 'Novedad', 4), e('novedades', 'Novedades', 5), e('cierre', 'Cierre', 3)];
  const escenas: Escena[] = [e('dolor', 'Problema', 2.5), e('beneficio', 'Beneficio', 5)];
  if (datos.oferta) escenas.push(e('oferta', 'Oferta', 3));
  escenas.push(e('cierre', 'Cierre', 3));
  return escenas;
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
export const duracionGuion = (datos: Record<string, any>, fps: number, cuenta?: number, plantilla?: string) =>
  cuadrosDe(escenasDe(datos, cuenta, plantilla), fps).reduce((a, x) => a + x.dur, 0);

// Los textos que se ven en cada escena, con el que sale solo (auto). La clave es "escena.texto"; en la pieza, `guion`
// guarda solo los que el usuario cambió ("" = no sale). El teléfono, la dirección, las restricciones y la lista de promos
// no van aquí: salen de Clínica y de la promo del mes.
export type Campo = {clave: string; etiqueta: string; auto: string};
export function camposDe(datos: Record<string, any>, clinica: Record<string, any>, cuenta?: number, plantilla?: string): Partial<Record<ClaveEscena, Campo[]>> {
  if (plantilla && PLANTILLAS_SOFTWARE.includes(plantilla)) return camposSoftware(datos, clinica, plantilla);
  const guion = configurarRubro(clinica).guionPromo;
  const [estrella = {precio: '', texto: '', detalle: ''}] = leerPromos(datos);
  const encabezado = String(datos.encabezado || guion.encabezado);
  const titulo = String(datos.titulo ?? '');
  const c = (clave: string, etiqueta: string, auto: unknown): Campo => ({clave, etiqueta, auto: String(auto ?? '')});
  return {
    gancho: [c('gancho.etiqueta', 'Etiqueta', titulo), c('gancho.titulo', 'Título', encabezado), c('gancho.frase', 'Frase', datos.frase)],
    promo: [c('promo.nombre', 'Nombre', estrella.texto), c('promo.detalle', 'Detalle', estrella.detalle)],
    precio: [c('precio.precio', 'Precio', estrella.precio), c('precio.nombre', 'Nombre', estrella.texto)],
    lista: [c('lista.etiqueta', 'Etiqueta', encabezado)],
    estrella: [
      c('estrella.etiqueta', 'Etiqueta', guion.estrella),
      c('estrella.nombre', 'Nombre', estrella.texto),
      c('estrella.precio', 'Precio', estrella.precio),
      c('estrella.detalle', 'Detalle', estrella.detalle),
    ],
    cuenta:
      cuenta === 1
        ? [c('cuenta.titulo', 'Título', guion.ultimoDia), c('cuenta.texto', 'Texto', titulo && `${guion.encabezado} de ${titulo.toLowerCase()}`)]
        : [
            c('cuenta.arriba', 'Arriba', guion.quedan),
            c('cuenta.numero', 'Número', cuenta),
            c('cuenta.abajo', 'Abajo', guion.dias),
            c('cuenta.texto', 'Texto', titulo && `${guion.encabezado} de ${titulo.toLowerCase()}`),
          ],
    cierre: [c('cierre.titulo', 'Título', datos.agenda !== false ? clinica.cta : guion.cierreSinAgenda)],
  };
}

// Los textos de las escenas de software, con su valor automático. El cierre usa el cta o el botón propio de cada
// plantilla (Demo, Opciones y Consejo tienen uno fijo); si no, el de la clínica.
function camposSoftware(datos: Record<string, any>, clinica: Record<string, any>, plantilla: string): Partial<Record<ClaveEscena, Campo[]>> {
  const c = (clave: string, etiqueta: string, auto: unknown): Campo => ({clave, etiqueta, auto: String(auto ?? '')});
  const guion = configurarRubro(clinica).guionSoftware;
  // dolor.titulo: el encabezado (el mensaje de una variación) o, según la plantilla, la pregunta del problema
  const preguntas = guion.preguntas;
  const pantalla = String(datos.pantalla || 'agenda');
  const dolorTitulo =
    datos.encabezado ||
    (plantilla === 'Comparativo' && datos.tituloAntes) ||
    guion.dolor[plantilla] ||
    preguntas[pantalla] ||
    preguntas.agenda;
  const dolorTexto = plantilla === 'Comparativo' ? (datos.puntosAntes ?? []).slice(0, 2).join(' · ') : '';
  const beneficioTitulo = datos.titulo || (plantilla === 'Comparativo' ? datos.tituloDespues : '');
  const beneficioTexto = datos.texto || datos.intro || datos.frase || datos.nota;
  const cierreTitulo = datos.cta || textoRubro(guion.botones[plantilla], clinica) || clinica.cta;
  const dolor = [c('dolor.titulo', 'Título', dolorTitulo), c('dolor.texto', 'Texto', dolorTexto)];
  const beneficio = [
    c('beneficio.etiqueta', 'Etiqueta', datos.etiqueta),
    c('beneficio.titulo', 'Título', beneficioTitulo),
    c('beneficio.texto', 'Texto', beneficioTexto),
  ];
  const oferta = [c('oferta.titulo', 'Oferta', datos.oferta), c('oferta.hasta', 'Hasta', datos.hasta)];
  const cierre = [c('cierre.titulo', 'Título', cierreTitulo)];
  if (plantilla === 'Novedades') {
    // El titular (sin texto), las novedades una por una (título y línea de cada una) y el cierre
    const titular = [c('beneficio.etiqueta', 'Etiqueta', datos.etiqueta || textoRubro(guion.etiquetaNovedades, clinica)), c('beneficio.titulo', 'Título', datos.titulo)];
    const novedades = (datos.novedades ?? [])
      .filter((n: any) => n && n.titulo)
      .slice(0, 4)
      .map((n: any, i: number) => [
        c(`novedades.${i + 1}.titulo`, `Novedad ${i + 1} · título`, n.titulo),
        c(`novedades.${i + 1}.texto`, `Novedad ${i + 1} · texto`, n.texto),
      ])
      .flat();
    return {beneficio: titular, novedades, cierre};
  }
  return plantilla === 'Consejo' ? {beneficio, cierre} : {dolor, beneficio, ...(datos.oferta ? {oferta} : {}), cierre};
}

// Cada texto como sale en el video: el que escribió el usuario o, si no, el automático
export function textosGuion(datos: Record<string, any>, clinica: Record<string, any>, cuenta?: number, propios: Record<string, string> = {}, plantilla?: string) {
  const t: Record<string, string> = {};
  for (const lista of Object.values(camposDe(datos, clinica, cuenta, plantilla))) for (const x of lista) t[x.clave] = propios[x.clave] ?? x.auto;
  return t;
}
