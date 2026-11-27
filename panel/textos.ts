// El texto para publicar en el feed (paso 5): se arma con los datos de la pieza, o es el que se editó en el panel
// (entrada.textoFeed). Lo usan la pantalla Descargar (vía /api/salida) y los .txt junto a cada imagen del feed.
import type {Calendario} from '../src/lib/calendario';

const TIPO: Record<string, string> = {Tip: 'tips', AntesDespues: 'resultados', Testimonio: 'testimonios', Recordatorio: 'recordatorios', Anuncio: 'fechas', VideoClips: 'videosClips'}; // clips
const HASHTAGS: Record<string, string> = {
  mes: '#Promociones',
  variacion: '#Promociones',
  promo: '#Promociones',
  tips: '#TipDental #SaludBucal',
  testimonios: '#Testimonios #PacientesFelices',
  resultados: '#AntesYDespués #Resultados',
  videosClips: '#TuSonrisa #ClínicaDental #AsíTrabajamos', // clips
};
// El titular de "Video con clips" va con *palabra* (color) y [palabra] (píldora); para el texto se quitan esas marcas.
const sinMarcas = (t: string) => (t || '').replace(/\*([^*]+)\*/g, '$1').replace(/\[([^\]]+)\]/g, '$1');

// entrada: su lugar en cal.entradas (-1: la promo del mes)
const piezaDe = (cal: Calendario, entrada: number) => (entrada === -1 ? cal.global! : cal.entradas[entrada]);

export function textoAuto(cal: Calendario, entrada: number, clinica: Record<string, any>): string {
  const g = cal.global!;
  const x: any = piezaDe(cal, entrada);
  const esMes = entrada === -1 || x.repetida === 'promo-del-mes';
  const d = esMes ? g.datos : x.datos;
  const tipo = esMes ? 'mes' : x.variacion ? 'variacion' : TIPO[x.plantilla] ?? (/^Promos/.test(x.plantilla) ? 'promo' : 'otro');
  let cuerpo: unknown[];
  if (tipo === 'mes' || tipo === 'variacion' || tipo === 'promo') {
    const promos = (d.promos ?? [])
      .filter((p: any) => p.precio || p.texto)
      .map((p: any) => `• ${p.texto}: ${p.precio}${p.detalle ? ` (${p.detalle})` : ''}`);
    cuerpo = [`✨ ${[d.encabezado || 'Promociones', d.titulo].filter(Boolean).join(' · ')}`, d.frase, promos.join('\n'), `* ${clinica.restricciones}`];
  } else if (tipo === 'tips') {
    cuerpo = [`💡 ${d.titulo}`, d.texto];
  } else if (tipo === 'testimonios') {
    cuerpo = ['⭐'.repeat(d.estrellas ?? 5), `“${d.texto}”\n— ${d.nombre}`, 'Gracias por confiar en nosotros.'];
  } else if (tipo === 'resultados') {
    cuerpo = [`✨ ${d.titulo || 'Resultados reales'}${d.tratamiento ? `: ${d.tratamiento}` : ''}`, '¿Quieres un cambio así? Escríbenos y agenda tu evaluación.'];
  } else if (tipo === 'recordatorios') {
    cuerpo = [d.etiqueta ? `${d.etiqueta}: ${d.titulo}` : d.titulo, (d.lineas ?? []).map((l: string) => `• ${l}`).join('\n')];
  } else if (tipo === 'videosClips') { // clips: el gancho, un "•" por paso con texto y el titular del cierre
    const clips = d.clips ?? {};
    const pasos = ['paso1', 'paso2', 'paso3', 'paso4']
      .map((k) => clips[k] && clips[k].texto)
      .filter(Boolean)
      .map((t: string) => `• ${sinMarcas(t)}`);
    cuerpo = [
      clips.gancho?.texto ? `🎬 ${sinMarcas(clips.gancho.texto)}` : '',
      ...pasos,
      sinMarcas(d.cierreTitulo ?? 'Te esperamos en ' + clinica.nombre),
    ];
  } else {
    cuerpo = [[d.titulo, d.subtitulo].filter(Boolean).join(' — '), d.texto];
  }
  const hashtags = [clinica.hashtags ?? '#' + String(clinica.nombre).replace(/\s+/g, ''), HASHTAGS[tipo]].filter(Boolean).join(' ');
  return [...cuerpo, `📲 ${d.cta || clinica.cta}: ${clinica.whatsapp}`, hashtags].filter(Boolean).join('\n\n');
}

// El que se publica: el editado, o el automático
export const textoFeed = (cal: Calendario, entrada: number, clinica: Record<string, any>) =>
  piezaDe(cal, entrada).textoFeed ?? textoAuto(cal, entrada, clinica);
