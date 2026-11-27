// El texto para publicar en el feed (paso 5): se arma con los datos de la pieza, o es el que se editó en el panel
// (entrada.textoFeed). Lo usan la pantalla Descargar (vía /api/salida) y los .txt junto a cada imagen del feed.
import type {Calendario} from '../src/lib/calendario';
import {configurarRubro, textoRubro} from '../src/lib/rubros';

const TIPO: Record<string, string> = {Tip: 'tips', AntesDespues: 'resultados', Testimonio: 'testimonios', Recordatorio: 'recordatorios', Anuncio: 'fechas', Beneficio: 'beneficios', Consejo: 'consejos', Demo: 'demos', Comparativo: 'comparativos', Opciones: 'opciones', Funcion: 'funciones', Lista: 'listas', Mosaico: 'mosaicos', Novedades: 'novedades', Pregunta: 'preguntas', VideoClips: 'videosClips'}; // clips
// El titular de Beneficio va con *palabra* (color) y [palabra] (píldora); para el texto se quitan esas marcas.
// El Consejo además usa **palabra** (negrita) y ==palabra== (resaltado): también se quitan.
const sinMarcas = (t: string) => (t || '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/==([^=]+)==/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/\[([^\]]+)\]/g, '$1');

// entrada: su lugar en cal.entradas (-1: la promo del mes)
const piezaDe = (cal: Calendario, entrada: number) => (entrada === -1 ? cal.global! : cal.entradas[entrada]);

export function textoAuto(cal: Calendario, entrada: number, clinica: Record<string, any>): string {
  const rubro = configurarRubro(clinica);
  const textosSoftware = rubro.textosFeedSoftware;
  const g = cal.global!;
  const x: any = piezaDe(cal, entrada);
  const esMes = entrada === -1 || x.repetida === 'promo-del-mes';
  const d = esMes ? g.datos : x.datos;
  const plantilla = esMes ? g.plantilla : x.plantilla;
  const tipo = plantilla === 'Beneficio' ? 'beneficios' : esMes ? 'mes' : x.variacion ? 'variacion' : TIPO[x.plantilla] ?? (/^Promos/.test(x.plantilla) ? 'promo' : 'otro');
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
  } else if (tipo === 'beneficios') {
    const encabezado = x.variacion && d.encabezado ? [`⏳ ${d.encabezado}`] : [];
    const oferta = d.oferta ? [`🎁 ${d.oferta}${d.hasta ? ` · ${d.hasta}` : ''}`] : [];
    cuerpo = [...encabezado, `🚀 ${[d.etiqueta, sinMarcas(d.titulo)].filter(Boolean).join(' · ')}`, d.texto, ...oferta];
  } else if (tipo === 'consejos') {
    cuerpo = [`💡 ${sinMarcas(d.titulo)}`, sinMarcas(d.texto), textoRubro(textosSoftware.consejoCierre, clinica)];
  } else if (tipo === 'demos') {
    cuerpo = [
      `🔴 ${[d.etiqueta, sinMarcas(d.titulo)].filter(Boolean).join(' · ')}`,
      d.texto,
      (d.fechas ?? []).map((f: string) => `📅 ${f}`).join('\n'),
      d.lugar ? `💻 ${d.lugar}` : '',
      d.cupos,
      'Escríbenos para reservar tu lugar.',
    ];
  } else if (tipo === 'comparativos') {
    const puntos = (p: string[]) => (p || []).map((l) => `• ${l}`).join('\n');
    cuerpo = [
      `⚖️ ${[d.etiqueta, sinMarcas(d.titulo)].filter(Boolean).join(' · ') || textoRubro(textosSoftware.comparativoDefecto, clinica)}`,
      `Antes (${d.tituloAntes || textoRubro(textosSoftware.comparativoAntes, clinica)}):\n${puntos(d.puntosAntes)}`,
      `Con ${clinica.nombre} (${d.tituloDespues || textoRubro(textosSoftware.comparativoDespues, clinica)}):\n${puntos(d.puntosDespues)}`,
      d.frase,
    ];
  } else if (tipo === 'opciones') {
    const destacada = Number(d.destacada) || 0;
    const opciones = [1, 2, 3]
      .map((i) => [i, d[`opcion${i}Titulo`], d[`opcion${i}Puntos`] || []] as [number, string, string[]])
      .filter(([, titulo]) => titulo)
      .map(([i, titulo, puntos]) => `${i === destacada ? '⭐' : '🔹'} ${titulo}: ${puntos.join(' · ')}`);
    cuerpo = [`✨ ${sinMarcas(d.titulo)}`, opciones.join('\n'), d.frase, d.periodo];
  } else if (tipo === 'funciones') {
    cuerpo = [`🔍 ${sinMarcas(d.titulo)}`, d.texto, textoRubro(textosSoftware.funcionCierre, clinica)];
  } else if (tipo === 'listas') {
    cuerpo = [`✅ ${sinMarcas(d.titulo)}`, d.intro, (d.lineas ?? []).map((l: string) => `• ${l}`).join('\n'), d.nota];
  } else if (tipo === 'mosaicos') {
    cuerpo = [`🧩 ${sinMarcas(d.titulo)}`, (d.modulos ?? []).map((m: string) => String(m).trim()).filter(Boolean).join(' · '), d.frase];
  } else if (tipo === 'novedades') {
    cuerpo = [
      `🆕 ${sinMarcas(d.titulo)}`,
      (d.novedades ?? [])
        .filter((n: any) => n && n.titulo)
        .map((n: any) => `• ${sinMarcas(n.titulo)}${n.texto ? `: ${n.texto}` : ''}`)
        .join('\n'),
    ];
  } else if (tipo === 'preguntas') {
    cuerpo = [`🤔 ${sinMarcas(d.pregunta)}`, `A) ${d.opcionA || 'Sí'} · B) ${d.opcionB || 'No'}`, 'Cuéntanos en los comentarios.'];
  } else if (tipo === 'videosClips') { // clips: el gancho, un "•" por paso con texto y el titular del cierre
    const clips = d.clips ?? {};
    const pasos = ['paso1', 'paso2', 'paso3', 'paso4']
      .map((k) => clips[k] && clips[k].texto)
      .filter(Boolean)
      .map((t: string) => `• ${sinMarcas(t)}`);
    cuerpo = [
      clips.gancho?.texto ? `🎬 ${sinMarcas(clips.gancho.texto)}` : '',
      ...pasos,
      sinMarcas(d.cierreTitulo ?? textoRubro(rubro.videoClipsTitulo, clinica)),
    ];
  } else {
    cuerpo = [[d.titulo, d.subtitulo].filter(Boolean).join(' — '), d.texto];
  }
  const listaHashtags = [clinica.hashtags ?? '#' + String(clinica.nombre).replace(/\s+/g, ''), rubro.hashtagsTipo[tipo]].filter(Boolean);
  const hashtags = rubro.deduplicarHashtags ? [...new Set(listaHashtags.join(' ').split(/\s+/).filter(Boolean))].join(' ') : listaHashtags.join(' ');
  return [...cuerpo, `📲 ${d.cta || clinica.cta}: ${clinica.whatsapp}`, hashtags].filter(Boolean).join('\n\n');
}

// El que se publica: el editado, o el automático
export const textoFeed = (cal: Calendario, entrada: number, clinica: Record<string, any>) =>
  piezaDe(cal, entrada).textoFeed ?? textoAuto(cal, entrada, clinica);
