import {FPS, cuadrosDe, escenasDe, type Campo, type ClaveEscena} from './escenas';

export type VozGuion = {activa: boolean; voz?: string; frases: Record<string, string>};
export type AudioGuion = {ruta: string; inicio: number; dur: number};

// El primer borrador sigue lo que ya escribió el usuario. No leer las etiquetas decorativas.
export function fraseInicial(clave: ClaveEscena, campos: Campo[], textos: Record<string, string> = {}) {
  const partes = campos.filter((c) => !c.clave.endsWith('.etiqueta') || clave === 'lista')
    .map((c) => (textos[c.clave] ?? c.auto).trim()).filter(Boolean);
  return partes.join(clave === 'cuenta' ? ' ' : '. ').replace(/([!?.])\. /g, '$1 ');
}

export async function prepararVozGuion(
  props: {datos: Record<string, any>; cuenta?: number; plantilla: string},
  voz: VozGuion,
  generar: (texto: string) => Promise<{ruta: string; segundos: number}>,
  avance: (actual: number, total: number) => void,
): Promise<AudioGuion[]> {
  const escenas = cuadrosDe(escenasDe(props.datos, props.cuenta, props.plantilla), FPS)
    .filter((e) => voz.frases[e.clave]?.trim());
  if (!escenas.length) throw new Error('Escribe al menos una frase para la voz comercial.');
  const pistas: AudioGuion[] = [];
  for (const e of escenas) {
    avance(pistas.length + 1, escenas.length);
    const {ruta, segundos} = await generar(voz.frases[e.clave].trim());
    const dur = Math.ceil(segundos * FPS);
    if (dur > e.dur) {
      throw new Error(`Acorta la frase de «${e.nombre}». Dura ${segundos.toFixed(2)} s y la escena tiene ${e.segundos} s.`);
    }
    // Dejar respirar la entrada si hay espacio, sin acelerar ni recortar el audio.
    const pausa = Math.min(6, Math.floor((e.dur - dur) / 2));
    pistas.push({ruta, inicio: e.desde + pausa, dur});
  }
  return pistas;
}

// Bajar la música durante los 6 cuadros anteriores y recuperarla en 9 cuadros al terminar.
export function volumenGuion(cuadro: number, pistas: AudioGuion[]) {
  let volumen = 0.9;
  for (const {inicio, dur} of pistas) {
    const distancia = Math.max(0, (inicio - cuadro) / 6, (cuadro - inicio - dur) / 9);
    volumen = Math.min(volumen, 0.24 + 0.66 * distancia);
  }
  return volumen;
}
