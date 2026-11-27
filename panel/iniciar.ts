// npm run dev: arranca el panel (servidor.ts) y lo vuelve a arrancar cuando se cambia de empresa. Cada empresa necesita
// su propio motor (el bundle lleva su configuración), así que cambiar = reiniciar (~3 s; el panel espera y recarga).
import {spawn} from 'node:child_process';
import path from 'node:path';

export const CAMBIO_DE_EMPRESA = 75; // código de salida de servidor.ts al elegir otra empresa

const tsx = path.join(__dirname, '..', 'node_modules', 'tsx', 'dist', 'cli.mjs');
const servidor = path.join(__dirname, 'servidor.ts');

function arrancar(args: string[]) {
  const hijo = spawn(process.execPath, [tsx, servidor, ...args], {stdio: ['inherit', 'inherit', 'inherit', 'ipc']});
  let puerto = 0;
  hijo.on('message', (m: any) => { if (m?.puerto) puerto = m.puerto; });
  hijo.on('exit', (codigo) => {
    // Mismo puerto (el navegador ya está ahí) y sin abrir otra pestaña
    const otros = args.filter((a) => a !== '--sin-abrir' && !a.startsWith('--puerto='));
    if (codigo === CAMBIO_DE_EMPRESA) return arrancar([...otros, '--sin-abrir', `--puerto=${puerto}`]);
    process.exit(codigo ?? 0);
  });
  for (const s of ['SIGINT', 'SIGTERM'] as const) process.once(s, () => hijo.kill(s));
}

if (require.main === module) arrancar(process.argv.slice(2));
