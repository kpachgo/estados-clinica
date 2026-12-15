// Multiempresa: cada empresa es una carpeta en empresas/<id> (clinica.json, biblioteca, meses...). Se trabaja con una
// a la vez: la de EMPRESA (variable de entorno o --empresa=<id>), o si no la guardada en empresas/activa.json.
// Sin require de otros archivos del panel: lo usan también remotion.config.ts (el estudio) y los scripts.
import fs from 'node:fs';
import path from 'node:path';

// Remotion empaqueta remotion.config.ts y sus imports en la misma carpeta temporal.
const raizPanel = path.resolve(__dirname, '..');
export const RAIZ = fs.existsSync(path.join(raizPanel, 'panel', 'empresa.ts')) ? raizPanel : process.cwd();
export const EMPRESAS = path.join(RAIZ, 'empresas');
const ACTIVA = path.join(EMPRESAS, 'activa.json');
export const ID_EMPRESA = /^[a-z0-9][a-z0-9-]{0,40}$/;

export type InfoEmpresa = {id: string; nombre: string; rubro: string; logo: string | null};

export function listarEmpresas(): InfoEmpresa[] {
  if (!fs.existsSync(EMPRESAS)) return [];
  return fs
    .readdirSync(EMPRESAS)
    .filter((id) => ID_EMPRESA.test(id) && fs.existsSync(path.join(EMPRESAS, id, 'clinica', 'clinica.json')))
    .sort()
    .map((id) => {
      const c = JSON.parse(fs.readFileSync(path.join(EMPRESAS, id, 'clinica', 'clinica.json'), 'utf8'));
      const logo = ['logo-color.png', 'logo-blanco.png'].find((l) => fs.existsSync(path.join(EMPRESAS, id, 'clinica', l)));
      return {id, nombre: c.nombre || id, rubro: c.rubro || 'clinica', logo: logo ? `clinica/${logo}` : null};
    });
}

function leerActiva(): string | undefined {
  const arg = process.argv.find((a) => a.startsWith('--empresa='));
  if (arg) return arg.slice('--empresa='.length);
  if (process.env.EMPRESA) return process.env.EMPRESA;
  try {
    return JSON.parse(fs.readFileSync(ACTIVA, 'utf8')).empresa;
  } catch {
    return undefined;
  }
}

export function empresaActiva(): string {
  const lista = listarEmpresas();
  const id = leerActiva();
  if (id && lista.some((e) => e.id === id)) return id;
  if (id) throw new Error(`No existe la empresa "${id}" en empresas/`);
  if (!lista.length) throw new Error('No hay ninguna empresa en empresas/');
  return lista[0].id;
}

export function elegirEmpresa(id: string) {
  if (!listarEmpresas().some((e) => e.id === id)) throw new Error(`No existe la empresa "${id}"`);
  fs.writeFileSync(ACTIVA + '.tmp', JSON.stringify({empresa: id}, null, 2));
  fs.renameSync(ACTIVA + '.tmp', ACTIVA);
}

// Una empresa nueva a partir de otra (`desde`): copia su configuración, logos y fuentes (para que las piezas se dibujen
// desde el primer día; luego se cambian en la pestaña de configuración), con el contacto en blanco. Sin meses ni biblioteca.
export function crearEmpresa(id: string, nombre: string, rubro: string, desde: string) {
  if (!ID_EMPRESA.test(id)) throw new Error('El nombre corto solo lleva minúsculas, números y guiones');
  const dir = path.join(EMPRESAS, id);
  if (fs.existsSync(dir)) throw new Error(`Ya existe la empresa "${id}"`);
  for (const sub of ['biblioteca/fotos', 'biblioteca/recortes', 'biblioteca/decoraciones', 'biblioteca/casos', 'meses'])
    fs.mkdirSync(path.join(dir, sub), {recursive: true});
  fs.cpSync(path.join(EMPRESAS, desde, 'clinica'), path.join(dir, 'clinica'), {recursive: true});
  const archivo = path.join(dir, 'clinica', 'clinica.json');
  const base = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  const vacio = {telefono: '', whatsapp: '', correo: '', direccion: '', redes: {}, hashtags: ''};
  fs.writeFileSync(archivo, JSON.stringify({...base, ...vacio, nombre, rubro}, null, 2));
}

export const datosDe = (id: string) => path.join(EMPRESAS, id);

// El estudio y el bundle del motor leen la empresa con `import ... from '@datos/...'` (src/Root.tsx): este alias la elige.
export const conAliasDatos = (dir: string) => (c: any) => ({...c, resolve: {...c.resolve, alias: {...c.resolve?.alias, '@datos': dir}}});
