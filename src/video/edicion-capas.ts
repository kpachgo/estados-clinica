import {original, type Capas, type Ajuste} from './capas';

export type Historial = {antes: Capas[]; actual: Capas; despues: Capas[]; gesto?: object};
type Accion = {tipo: 'deshacer'} | {tipo: 'rehacer'} | {tipo: 'editar'; capas: Capas; gesto?: object};

// Un arrastre o recorrido de un deslizador ocupa un paso, aunque haya muchos eventos intermedios.
export function editar(h: Historial, accion: Accion): Historial {
  const {antes, actual, despues} = h;
  if (accion.tipo === 'deshacer') {
    if (!antes.length) return h;
    return {antes: antes.slice(0, -1), actual: antes[antes.length - 1], despues: [actual, ...despues]};
  }
  if (accion.tipo === 'rehacer') {
    if (!despues.length) return h;
    return {antes: [...antes, actual], actual: despues[0], despues: despues.slice(1)};
  }
  if (JSON.stringify(accion.capas) === JSON.stringify(actual)) return h;
  const continuar = accion.gesto && accion.gesto === h.gesto;
  return {antes: continuar ? antes : [...antes.slice(-99), actual], actual: accion.capas, despues: [], gesto: accion.gesto};
}

const limitar = (v: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, v)));

export function transformar(capas: Capas, ids: string[], funcion: (a: Ajuste) => Ajuste) {
  const nuevas = {...capas};
  for (const id of ids) {
    const a = funcion(capas[id] || original);
    const valor = {
      x: limitar(a.x, -4000, 4000), y: limitar(a.y, -4000, 4000),
      escala: limitar(a.escala, 5, 500), giro: limitar(a.giro, -180, 180),
    };
    if (JSON.stringify(valor) === JSON.stringify(original)) delete nuevas[id];
    else nuevas[id] = valor;
  }
  return nuevas;
}
