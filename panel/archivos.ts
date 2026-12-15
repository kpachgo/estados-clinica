import fs from 'node:fs';
import path from 'node:path';
import type {ServerResponse} from 'node:http';

const TIPOS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav', // clips: las voces del narrador (ElevenLabs)
};

// Ruta absoluta de `rel` solo si queda dentro de `base` (bloquea "../")
export const dentro = (base: string, rel: string): string | null => {
  const p = path.resolve(base, rel);
  return p === base || p.startsWith(base + path.sep) ? p : null;
};

// `rango`: el encabezado Range del navegador (un solo rango), para adelantar un video sin bajarlo entero
export const servirArchivo = (res: ServerResponse, base: string, rel: string, cache = 'no-store', rango?: string) => {
  const p = dentro(base, rel);
  if (!p || !fs.existsSync(p) || !fs.statSync(p).isFile()) {
    res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
    res.end('No existe');
    return;
  }
  const tam = fs.statSync(p).size;
  const cabeza = {'Content-Type': TIPOS[path.extname(p).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': cache, 'Accept-Ranges': 'bytes'};
  const r = /^bytes=(\d*)-(\d*)$/.exec(rango ?? '');
  if (r && (r[1] || r[2])) {
    // "bytes=-500" son los últimos 500
    const inicio = r[1] ? Number(r[1]) : Math.max(0, tam - Number(r[2]));
    const fin = r[1] && r[2] ? Math.min(Number(r[2]), tam - 1) : tam - 1;
    if (inicio > fin) {
      res.writeHead(416, {'Content-Range': `bytes */${tam}`});
      res.end();
      return;
    }
    res.writeHead(206, {...cabeza, 'Content-Range': `bytes ${inicio}-${fin}/${tam}`, 'Content-Length': fin - inicio + 1});
    fs.createReadStream(p, {start: inicio, end: fin}).pipe(res);
    return;
  }
  res.writeHead(200, {...cabeza, 'Content-Length': tam});
  fs.createReadStream(p).pipe(res);
};
