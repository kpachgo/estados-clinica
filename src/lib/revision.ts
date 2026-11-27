// Los casos difíciles de un diseño de promos, con los datos reales del mes. Los usan la hoja de revisión del panel
// (POST /api/revision) y `npm run revisar`. Los encabezados son los de las variaciones (proponerVariaciones en el panel).
export type Caso = {nombre: string; detalle: string; tema: string; datos: Record<string, any>};

type Promo = {precio: string; texto: string; detalle?: string};

// Para llenar el mes cuando hay pocas promos
const EJEMPLOS: Promo[] = [
  {precio: '$25.00', texto: 'Blanqueamiento', detalle: 'Una sesión'},
  {precio: '2x1', texto: 'Limpiezas dentales', detalle: 'Trae a un acompañante'},
  {precio: '$30.00', texto: 'Extracción simple'},
  {precio: '15%', texto: 'Coronas de porcelana'},
  {precio: '$10.00', texto: 'Consulta y diagnóstico'},
  {precio: 'GRATIS', texto: 'Revisión de brackets'},
  {precio: '$60.00', texto: 'Carillas de resina'},
  {precio: '$35.00', texto: 'Aplicación de flúor'},
];

export function casosRevision(datos: Record<string, any>, tema: string): Caso[] {
  const reales: Promo[] = (datos.promos ?? []).filter((p: Promo) => p.precio || p.texto);
  const promos = reales.length ? reales : EJEMPLOS.slice(0, 4);
  const llenas = [...promos, ...EJEMPLOS]
    .slice(0, 8)
    .map((p) => ({...p, detalle: p.detalle || 'Detalle de ejemplo para ver el espacio'}));
  const otroTema = tema === 'rojo' ? 'marca' : 'rojo';
  const caso = (nombre: string, detalle: string, cambios: Record<string, any>, t = tema): Caso => ({
    nombre,
    detalle,
    tema: t,
    datos: {...datos, promos, ...cambios},
  });
  return [
    caso('Promo del mes', reales.length ? 'Tal como está.' : 'Sin promos todavía: van 4 de ejemplo.', {}),
    caso('Promo de la semana', 'Una sola promo, como en las variaciones.', {encabezado: 'Promo de la semana', promos: [promos[0]]}),
    caso('¡Aún estás a tiempo!', 'El encabezado más largo de las variaciones.', {encabezado: '¡Aún estás a tiempo!'}),
    caso('Cuenta regresiva', 'Un encabezado corto: tiene que verse.', {encabezado: 'Quedan 2 días'}),
    caso('Mes lleno', '8 promos, todas con detalle (las que faltan son de ejemplo).', {promos: llenas}),
    caso('Textos largos', 'Un precio en texto, una promo de nombre largo y una frase.', {
      frase: datos.frase || 'Tu sonrisa, nuestra prioridad',
      promos: [
        {
          ...promos[0],
          precio: 'CERO PRIMA',
          texto: 'Limpieza profunda con ultrasonido, pulido y aplicación de flúor',
          detalle: 'Incluye diagnóstico, radiografía y plan de tratamiento',
        },
        ...promos.slice(1),
      ],
    }),
    caso('Sin foto', 'Por si un mes no tiene foto.', {foto: undefined}),
    caso('Otro tema', `Los colores de "${otroTema}".`, {}, otroTema),
  ];
}
