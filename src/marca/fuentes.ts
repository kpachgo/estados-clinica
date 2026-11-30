import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {loadFont as cargarScript} from '@remotion/google-fonts/GreatVibes';
import {loadFont as cargarGruesa} from '@remotion/google-fonts/Montserrat';

// Manuscrita de los títulos ("Promociones", "Agenda"). Es parte del diseño, no de la clínica.
export const FUENTE_SCRIPT = cargarScript('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;

// Letra gruesa de los títulos y precios de los diseños Lateral, Impacto y Tarjetas. También es del diseño.
export const FUENTE_GRUESA = cargarGruesa('normal', {weights: ['700', '800', '900'], subsets: ['latin']}).fontFamily;
cargarGruesa('italic', {weights: ['700', '800', '900'], subsets: ['latin']});

const PESOS: Record<string, string> = {400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold'};
const cargadas = new Set<string>();

// La fuente de la marca sale de datos/clinica/fuentes, así funciona sin internet.
export const cargarFuenteMarca = (nombre: string) => {
  if (cargadas.has(nombre)) return;
  cargadas.add(nombre);
  const espera = delayRender(`Cargando la fuente ${nombre}`);
  Promise.all(
    Object.entries(PESOS).map(([peso, archivo]) =>
      new FontFace(nombre, `url('${staticFile(`clinica/fuentes/${nombre}-${archivo}.ttf`)}')`, {weight: peso})
        .load()
        .then((f) => document.fonts.add(f)),
    ),
  )
    .then(() => continueRender(espera))
    .catch((e) => cancelRender(new Error(`No se pudo cargar la fuente ${nombre} de datos/clinica/fuentes: ${e}`)));
};
