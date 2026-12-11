import {Estilo} from './estilo';
import {clasico} from './clasico';
import {minimal} from './minimal';
import {apertura} from './apertura';

// El estilo de cada diseño de promo (la clave es su plantilla). Un diseño sin estilo propio usa el Clásico.
export const ESTILOS: Record<string, Estilo> = {
  Promos: clasico,
  PromosMinimal: minimal,
  PromosApertura: apertura,
};

export const estiloDe = (diseno?: string) => ESTILOS[diseno ?? ''] ?? clasico;
