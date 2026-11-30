import {Estilo} from './estilo';
import {clasico} from './clasico';
import {minimal} from './minimal';
import {impacto} from './impacto';
import {protagonista} from './protagonista';

// El estilo de cada diseño de promo (la clave es su plantilla). Un diseño sin estilo propio usa el Clásico.
export const ESTILOS: Record<string, Estilo> = {
  Promos: clasico,
  PromosMinimal: minimal,
  PromosImpacto: impacto,
  PromosProtagonista: protagonista,
};

export const estiloDe = (diseno?: string) => ESTILOS[diseno ?? ''] ?? clasico;
