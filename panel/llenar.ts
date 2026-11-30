// "✨ Llenar el mes" (④ Calendario): Claude elige de la biblioteca lo que falta para la mezcla del mes y, si la
// biblioteca no alcanza, escribe tips o recordatorios nuevos. Usa el Claude Code instalado (`claude -p`, la suscripción
// del usuario, sin API aparte). Solo propone: el panel lo muestra, el usuario elige y nada se guarda solo.
import {spawn} from 'node:child_process';
import os from 'node:os';
import type {ConfiguracionRubro} from '../src/lib/rubros';
import type {Enfoque} from '../src/lib/calendario';

// Lo que el panel pide: cuántas piezas faltan por grupo de la mezcla (las cuentas de `mezcla(cal)`).
export type Falta = {nombre: string; claves: string[]; faltan: number};
export type PedidoLlenar = {
  mes: string; // AAAA-MM
  faltan: Falta[];
  enElMes: string[]; // títulos de lo que ya sale este mes (para no repetir temas)
  fechasDelMes: {id: string; dia: number}[]; // fechas especiales de la biblioteca que caen este mes (diaDeFecha del panel)
};
export type Propuesta = {
  elegidos: {clave: string; id: string; motivo: string; dia?: number}[];
  nuevos: {clave: string; datos: Record<string, any>; motivo: string}[];
};

// Solo estos tipos pueden ser escritos por Claude: los testimonios y resultados son reales y nunca se inventan.
const SE_PUEDEN_ESCRIBIR = ['tips', 'recordatorios'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const resumen = (d: Record<string, any>) =>
  [d.etiqueta, d.titulo, d.texto, d.tratamiento, d.nombre, Array.isArray(d.lineas) ? d.lineas.join(' / ') : '']
    .filter((x) => typeof x === 'string' && x.trim())
    .join(' · ')
    .replace(/\s+/g, ' ')
    .slice(0, 160);

export function armarPrompt(p: PedidoLlenar, rubro: ConfiguracionRubro, clinica: Record<string, any>,
  biblioteca: Record<string, any[]>, usos: Record<string, string[]>, enfoque?: Enfoque) {
  const tipos = new Map(rubro.tiposContenido.map((t) => [t.clave, t]));
  const usados = new Set<string>(); // ya están en el mes: no se proponen otra vez
  const candidatos: string[] = [];
  for (const f of p.faltan.filter((x) => x.faltan > 0)) {
    for (const clave of f.claves) {
      for (const x of biblioteca[clave] ?? []) {
        if (clave === 'fechas' && x.cuando && !p.fechasDelMes.some((y) => y.id === x.id)) continue; // fecha de otro mes
        const ultimo = (usos[x.id] ?? []).at(-1);
        if (ultimo === p.mes) { usados.add(x.id); continue; }
        const fecha = p.fechasDelMes.find((y) => y.id === x.id);
        candidatos.push(`- ${clave} | id=${x.id} | ${fecha ? `cae el día ${fecha.dia} | ` : ''}usado: ${ultimo ?? 'nunca'} | ${x.nombre ? x.nombre + ': ' : ''}${resumen(x.datos ?? {})}`);
      }
    }
  }
  const escribir = SE_PUEDEN_ESCRIBIR.filter((c) => tipos.has(c) && p.faltan.some((f) => f.faltan > 0 && f.claves.includes(c)));
  const formas = escribir.map((c) => `- ${c} (${tipos.get(c)!.nombre}): datos con ${tipos.get(c)!.campos.map((x) => `"${x[0]}"`).join(', ')}` +
    (c === 'recordatorios' ? ' ("lineas" es una lista de 2 a 4 textos cortos)' : ''));
  const [anio, m] = p.mes.split('-').map(Number);
  return `Empresa: ${clinica.nombre} (${rubro.rubro === 'software' ? 'software para clínicas dentales; le habla a dueños de clínicas' : 'clínica dental; le habla a pacientes'}), El Salvador.
Mes: ${MESES[m - 1]} de ${anio}.
${enfoque?.texto?.trim() ? `Enfoque de la publicidad este mes: ${enfoque.texto.trim()}
` : ''}${enfoque?.cta?.trim() ? `Botón del mes: "${enfoque.cta.trim()}"
` : ''}${enfoque?.evitar?.trim() ? `Este mes NO mencionar: ${enfoque.evitar.trim()}
` : ''}${String(clinica.reglas ?? '').trim() ? `Reglas fijas de la marca: ${String(clinica.reglas).trim()}
` : ''}Ya sale este mes: ${p.enElMes.length ? p.enElMes.map((t) => `"${t}"`).join(', ') : 'solo la promo del mes'}.

Faltan para la mezcla del mes:
${p.faltan.filter((f) => f.faltan > 0).map((f) => `- ${f.nombre} (${f.claves.join(', ')}): ${f.faltan}`).join('\n') || '- nada'}

Biblioteca disponible (elige de aquí por id):
${candidatos.join('\n') || '- (vacía)'}

Instrucciones:
0. Respeta el enfoque del mes, lo que no se menciona y las reglas de la marca (si los hay): no elijas ni escribas nada que los contradiga.
1. Elige de la biblioteca hasta cubrir lo que falta en cada grupo. Prefiere lo nunca usado o usado hace más tiempo, lo que va con la época del mes (fechas especiales, fiestas, temporada) y variedad de temas (no dos sobre lo mismo ni repetir lo que ya sale).
2. Las fechas especiales que caen este mes van siempre que su grupo tenga lugar.
3. ${escribir.length ? `Si la biblioteca no alcanza, escribe piezas nuevas SOLO de estos tipos, en español de El Salvador, cortas y claras (título de máx. 40 letras, texto de máx. 140):\n${formas.join('\n')}` : 'No escribas piezas nuevas.'}
4. Nunca inventes testimonios, resultados, precios, promociones ni datos de la empresa.
5. "motivo": una frase corta de por qué la elegiste.

Responde SOLO con este JSON, sin texto antes ni después:
{"elegidos":[{"clave":"tips","id":"...","motivo":"..."}],"nuevos":[{"clave":"tips","datos":{...},"motivo":"..."}]}`;
}

// Revisa lo que devolvió Claude: solo ids que existen y no están ya en el mes, nuevos solo de los tipos permitidos y
// con campos conocidos de texto, y no más de lo que falta en cada grupo.
export function validarPropuesta(texto: string, p: PedidoLlenar, rubro: ConfiguracionRubro, biblioteca: Record<string, any[]>,
  usos: Record<string, string[]>): Propuesta {
  const json = texto.slice(texto.indexOf('{'), texto.lastIndexOf('}') + 1);
  const crudo = JSON.parse(json);
  const cupo = new Map(p.faltan.map((f) => [f, f.faltan]));
  const grupo = (clave: string) => p.faltan.find((f) => f.claves.includes(clave));
  const tomar = (clave: string) => {
    const g = grupo(clave);
    if (!g || (cupo.get(g) ?? 0) <= 0) return false;
    cupo.set(g, cupo.get(g)! - 1);
    return true;
  };
  const vistos = new Set<string>();
  const elegidos: Propuesta['elegidos'] = [];
  for (const x of Array.isArray(crudo.elegidos) ? crudo.elegidos : []) {
    const item = (biblioteca[x?.clave] ?? []).find((y) => y.id === x?.id);
    if (!item || vistos.has(item.id) || (usos[item.id] ?? []).includes(p.mes) || !tomar(x.clave)) continue;
    vistos.add(item.id);
    const dia = p.fechasDelMes.find((y) => y.id === item.id)?.dia;
    elegidos.push({clave: x.clave, id: item.id, motivo: String(x.motivo ?? '').slice(0, 200), ...(dia ? {dia} : {})});
  }
  const tipos = new Map(rubro.tiposContenido.map((t) => [t.clave, t]));
  const nuevos: Propuesta['nuevos'] = [];
  for (const x of Array.isArray(crudo.nuevos) ? crudo.nuevos : []) {
    const tipo = tipos.get(x?.clave);
    if (!tipo || !SE_PUEDEN_ESCRIBIR.includes(x.clave) || typeof x.datos !== 'object' || !x.datos) continue;
    const datos: Record<string, any> = {...tipo.nuevo};
    for (const [campo] of tipo.campos) {
      const v = x.datos[campo];
      if (typeof v === 'string') datos[campo] = v.trim().slice(0, 300);
      else if (Array.isArray(v)) datos[campo] = v.filter((l) => typeof l === 'string').map((l) => l.trim().slice(0, 120)).slice(0, 6);
    }
    if (!datos.titulo || !tomar(x.clave)) continue;
    nuevos.push({clave: x.clave, datos, motivo: String(x.motivo ?? '').slice(0, 200)});
  }
  return {elegidos, nuevos};
}

// claude -p liviano: sin herramientas, sin el contexto del proyecto (corre en la carpeta temporal) y con Sonnet.
export function preguntarAClaude(prompt: string): Promise<string> {
  return new Promise((ok, mal) => {
    // shell: true porque `claude` es un .cmd en Windows; por eso los argumentos vacíos o con espacios van entre comillas
    const hijo = spawn('claude', ['-p', '--output-format', 'json', '--tools', '""', '--model', 'sonnet', '--setting-sources', '""',
      '--system-prompt', '"Eres un planificador de contenido para redes sociales de una empresa de El Salvador. Respondes solo JSON válido."'],
    {cwd: os.tmpdir(), shell: true, windowsHide: true});
    let salida = '';
    let error = '';
    const reloj = setTimeout(() => { hijo.kill(); mal(new Error('Claude tardó más de 3 minutos')); }, 180_000);
    hijo.stdout.on('data', (d) => (salida += d));
    hijo.stderr.on('data', (d) => (error += d));
    hijo.on('error', (e) => { clearTimeout(reloj); mal(new Error(`No se pudo abrir Claude Code (¿está instalado?): ${e.message}`)); });
    hijo.on('close', (codigo) => {
      clearTimeout(reloj);
      try {
        const r = JSON.parse(salida);
        if (r.is_error) return mal(new Error(String(r.result ?? 'Claude respondió con un error')));
        ok(String(r.result ?? ''));
      } catch {
        mal(new Error(`Claude no respondió (código ${codigo}): ${(error || salida).slice(0, 300)}`));
      }
    });
    hijo.stdin.end(prompt);
  });
}
