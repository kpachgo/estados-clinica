// Selección de voz, mensajes y lectura del WAV sin cargar el motor de video.
import fs from 'node:fs';

export type VozCuenta = {id: string; nombre: string};

export function elegirVoz(pedida: string | undefined, voces: VozCuenta[], vozDefecto?: string): string {
  if (!voces.length) throw new Error('No hay voces en tu cuenta de ElevenLabs.');
  return voces.find((v) => v.id === pedida)?.id ?? voces.find((v) => v.id === vozDefecto)?.id ?? voces[0].id;
}

type DetalleVoz = {status?: string; code?: string; message?: string};

export function mensajeErrorVoz(status: number, cuerpo: {detail?: DetalleVoz} | null = null): string {
  const detalle = cuerpo?.detail;
  if (detalle?.status === 'missing_permissions' || detalle?.code === 'missing_permissions') {
    const mensaje = detalle.message || '';
    const permiso = mensaje.includes('user_read') ? 'Usuario → Lectura para consultar el saldo'
      : mensaje.includes('voices_read') ? 'Voces → Lectura para listar las voces'
      : mensaje.includes('music') ? 'Generación de música → Acceso'
      : mensaje.includes('sound_generation') || mensaje.includes('sound_effects') ? 'Efectos de sonido → Acceso'
      : mensaje.includes('text_to_speech') ? 'Texto a voz → Acceso para generar audio'
      : '';
    return permiso
      ? `La clave de ElevenLabs tiene permisos limitados. Edita la clave y activa ${permiso}.`
      : 'Faltan permisos en ElevenLabs. Revisa el permiso del servicio que intentas usar.';
  }
  switch (status) {
    case 401: return 'La clave de ElevenLabs no es válida.';
    case 402: return 'Ya no quedan créditos en ElevenLabs este mes.';
    case 429: return 'ElevenLabs está ocupado: inténtalo en un momento.';
    case 404: return 'Esa voz ya no está en tu cuenta de ElevenLabs.';
    case 400:
    case 422: return 'ElevenLabs no aceptó el texto: ' + (cuerpo?.detail?.message || 'revisa el texto y el modelo.');
    default: return `ElevenLabs falló (código ${status}).`;
  }
}

export function duracionWav(archivo: string): number {
  const b = fs.readFileSync(archivo);
  if (b.length < 44 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') return 0;
  const porSegundo = b.readUInt32LE(24) * b.readUInt16LE(22) * (b.readUInt16LE(34) / 8);
  const data = b.indexOf('data', 12);
  if (!porSegundo || data < 0 || data + 8 > b.length) return 0;
  // En una transmisión el encabezado puede venir sin el tamaño definitivo.
  const tam = b.readUInt32LE(data + 4);
  const resto = b.length - (data + 8);
  return (!tam || tam === 0xffffffff || tam > resto ? resto : tam) / porSegundo;
}
