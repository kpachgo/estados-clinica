export type Promo = {precio: string; texto: string; detalle?: string};

// Las filas vacías que el panel deja al agregar una promo no se dibujan. Lo usan todos los diseños de promos y el guion.
// Aparte de Promos.tsx para que el servidor lo use sin cargar las fuentes ni React.
export const leerPromos = (datos: any): Promo[] =>
  (datos.promos ?? [])
    .filter((p: Partial<Promo>) => p.precio || p.texto)
    .map((p: Partial<Promo>) => ({precio: p.precio ?? '', texto: p.texto ?? '', detalle: p.detalle}));
