// El panel y Studio comparten los ajustes de exportación de video.
export const calidadVideo = {
  imageFormat: 'png', // Conservar letras y logos sin pérdidas antes de codificar el MP4.
  colorSpace: 'bt709',
  crf: 14, // Menos compresión, especialmente durante el movimiento.
} as const;
