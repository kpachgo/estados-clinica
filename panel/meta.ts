// Conexión con Meta (Facebook, Instagram y WhatsApp Business), una por empresa: <empresa>/meta.local.json.
// Todavía no publica nada: guarda los datos y los prueba. El archivo no entra a git (.gitignore) ni a clinica.json, que
// viaja a las plantillas; los secretos nunca salen completos hacia el panel (solo si están puestos y sus 4 últimos).
import fs from 'node:fs';
import path from 'node:path';

export type ConexionMeta = {
  activada: boolean;
  version: string;
  appId: string;
  appSecret: string;
  paginaId: string;
  instagramId: string;
  tokenPagina: string;
  whatsappNumeroId: string;
  whatsappCuentaId: string;
  tokenWhatsapp: string;
};
const SECRETOS = ['appSecret', 'tokenPagina', 'tokenWhatsapp'] as const;
const TEXTOS = ['version', 'appId', 'paginaId', 'instagramId', 'whatsappNumeroId', 'whatsappCuentaId'] as const;
const VACIA: ConexionMeta = {
  activada: false, version: 'v23.0', appId: '', appSecret: '', paginaId: '', instagramId: '', tokenPagina: '',
  whatsappNumeroId: '', whatsappCuentaId: '', tokenWhatsapp: '',
};

export const rutaMeta = (datos: string) => path.join(datos, 'meta.local.json');

export const leerMeta = (datos: string): ConexionMeta => {
  const archivo = rutaMeta(datos);
  return fs.existsSync(archivo) ? {...VACIA, ...JSON.parse(fs.readFileSync(archivo, 'utf8'))} : {...VACIA};
};

// Lo que ve el panel: los secretos solo como {puesto, final}
export const paraElPanel = (c: ConexionMeta) => ({
  ...c,
  ...Object.fromEntries(SECRETOS.map((k) => [k, {puesto: Boolean(c[k]), final: c[k].slice(-4)}])),
});

// Junta lo que manda el panel con lo guardado: un secreto que no viene se queda; "" lo borra
export const unirMeta = (antes: ConexionMeta, d: any): ConexionMeta => {
  if (!d || typeof d !== 'object') throw new Error('Datos inválidos');
  const nueva = {...antes, activada: d.activada === true};
  for (const k of TEXTOS) if (d[k] !== undefined) nueva[k] = String(d[k]).trim();
  for (const k of SECRETOS) if (typeof d[k] === 'string') nueva[k] = d[k].trim();
  if (!/^v\d+\.\d+$/.test(nueva.version)) throw new Error('La versión de la API va como v23.0');
  return nueva;
};

export const guardarMeta = (datos: string, c: ConexionMeta) => {
  const archivo = rutaMeta(datos);
  fs.writeFileSync(archivo + '.tmp', JSON.stringify(c, null, 2) + '\n');
  fs.renameSync(archivo + '.tmp', archivo);
};

export type Resultado = {que: string; ok: boolean | null; detalle: string};

// Pregunta a la API de Meta con lo guardado (solo cuando el usuario da "Probar conexión"). El token va en la URL,
// como pide la API; la respuesta de error de Meta se muestra tal cual (no incluye el token).
export async function probarMeta(c: ConexionMeta, pedir: typeof fetch = fetch): Promise<Resultado[]> {
  const graph = async (ruta: string, token: string) => {
    const url = `https://graph.facebook.com/${c.version}/${ruta}${ruta.includes('?') ? '&' : '?'}access_token=${encodeURIComponent(token)}`;
    const r = await pedir(url, {signal: AbortSignal.timeout(10_000)});
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error?.message ?? `Meta respondió ${r.status}`);
    return j;
  };
  const probar = async (que: string, falta: string | false, hacer: () => Promise<string>): Promise<Resultado> => {
    if (falta) return {que, ok: null, detalle: `Falta: ${falta}`};
    try {
      return {que, ok: true, detalle: await hacer()};
    } catch (e: any) {
      return {que, ok: false, detalle: String(e?.message ?? e)};
    }
  };
  const id = (s: string) => encodeURIComponent(s);
  const fecha = (s: number) => new Date(s * 1000).toLocaleDateString('es', {day: 'numeric', month: 'long', year: 'numeric'});

  return Promise.all([
    probar('Página de Facebook', (!c.paginaId && 'el ID de la página') || (!c.tokenPagina && 'el token de la página'), async () =>
      (await graph(`${id(c.paginaId)}?fields=name`, c.tokenPagina)).name),
    probar('Instagram', (!c.instagramId && 'el ID de la cuenta de Instagram') || (!c.tokenPagina && 'el token de la página'), async () =>
      '@' + (await graph(`${id(c.instagramId)}?fields=username`, c.tokenPagina)).username),
    probar('Token de la página', (!c.tokenPagina && 'el token de la página') || ((!c.appId || !c.appSecret) && 'el ID y la clave secreta de la app'), async () => {
      const d = (await graph(`debug_token?input_token=${encodeURIComponent(c.tokenPagina)}`, `${c.appId}|${c.appSecret}`)).data;
      if (!d?.is_valid) throw new Error('El token no es válido (venció o se revocó)');
      return d.expires_at ? `Válido; vence el ${fecha(d.expires_at)}` : 'Válido; no vence';
    }),
    probar('WhatsApp Business', (!c.whatsappNumeroId && 'el ID del número') || (!c.tokenWhatsapp && 'el token de WhatsApp'), async () => {
      const n = await graph(`${id(c.whatsappNumeroId)}?fields=display_phone_number,verified_name`, c.tokenWhatsapp);
      return `${n.verified_name} · ${n.display_phone_number}`;
    }),
    probar('Cuenta de WhatsApp Business', (!c.whatsappCuentaId && 'el ID de la cuenta') || (!c.tokenWhatsapp && 'el token de WhatsApp'), async () =>
      (await graph(`${id(c.whatsappCuentaId)}?fields=name`, c.tokenWhatsapp)).name),
  ]);
}
