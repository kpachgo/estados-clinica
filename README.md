# Estados y publicaciones del mes

Un proyecto por clínica: esta instalación es de OrthoPlace.

## Primera vez
```
npm install
```

## Día a día
```
npm run dev
```
Abre el panel en el navegador (http://localhost:3000, o el siguiente puerto libre). Desde ahí:
- **Clínica**: contacto, textos fijos, colores y logos. Se llena una sola vez.
- **Biblioteca**: fotos, recortes (PNG sin fondo) y decoraciones que se reutilizan cada mes.
- **Meses**: se crea el mes y se avanza un paso a la vez.
  - Paso 1: la promo del mes. Se elige entre 5 diseños y tiene vista previa en estado y publicación, descarga en PNG y botón Aprobar.
  - Paso 2 (se abre al aprobar): variaciones como la promo de la semana, "¡Aún estás a tiempo!", últimos días y la cuenta regresiva. Cada una se usa, se edita o se quita.
  - Los pasos 3 a 5 vienen después.

Cada empresa vive en `empresas/<id>/` (se crean en el panel). Para trabajar en otra computadora: [docs/LAPTOP.md](docs/LAPTOP.md).

## Otros comandos
- `npm run render -- AAAA-MM`: renderiza el mes completo en `empresas/<id>/meses/AAAA-MM/salida/` (con `resumen-AAAA-MM.html`).
- `npm run estudio`: el estudio de Remotion (http://localhost:3100), para modificar los diseños.
- `npm run revisar`: revisa los diseños de promos en los casos difíciles (variaciones, mes lleno, textos largos, sin foto, otro tema) y marca los textos con problemas. En el panel, lo mismo está en Promos del mes → "🔍 Revisar este diseño".

## Salida
```
empresas/<id>/meses/AAAA-MM/salida/
  semana-1_02-08nov/estados/02-lun_promos-del-mes.png
  semana-1_02-08nov/publicaciones/02-lun_promos-del-mes.png
  ...
  resumen-2026-11.html
```
Estados: 1080×1920. Publicaciones: 1080×1350.

## Narrador de Video con clips

En ElevenLabs habilita **Usuario → Lectura** para el saldo, **Voces → Lectura** para la lista y
**Texto a voz → Acceso** para generar audio.
En cada PC, abre **Conexión con ElevenLabs**, pega la clave, pulsa **Guardar** y luego **Probar conexión**.
Elige la voz por defecto y guarda los cambios. La clave se comparte entre empresas en esta PC.
Se guarda en `elevenlabs.local.json` en la raíz, fuera de Git. Si defines `ELEVENLABS_API_KEY`, tiene prioridad.

El modelo predeterminado es `eleven_multilingual_v2`. También puedes elegir `eleven_v4`.
Cada frase nueva se envía a ElevenLabs y consume créditos. Repetir el mismo texto con la misma voz y modelo
reutiliza el WAV en `<empresa>/narraciones/`. Sin clave, el video se genera sin voz y muestra un aviso.
**Sugerir narración** usa Claude Code, igual que **Llenar el mes**.

## ⚠ Carpeta importante fuera del proyecto
**No borres `Estados-Software-Clips`** hasta completar la revisión de la migración. Está fuera del respaldo.

## Voz comercial en Variaciones

En **Generar video → Guion completo**, marca **Con voz comercial de ElevenLabs**. La primera vez se usan
los textos actuales de cada escena. Puedes editarlos, usar **Sugerir con Claude** o volver a cargar los textos
en pantalla. **Escuchar** prueba una frase y muestra su duración. Deja vacía cualquier escena que prefieras
en silencio. Las frases y la voz son comunes a Historia y Publicación.

Al pulsar **Generar con voz**, confirma el guardado si tienes cambios. Puedes activar **Con música y efectos**
por separado. La música baja al hablar y recupera su volumen entre frases. Si una frase no cabe, el panel indica
cuál debes acortar. **Resaltar** conserva la música opcional y siempre se genera sin narración.

### Escuchar la mezcla antes de exportar

En **Variaciones → Generar video**, activa **Con música y efectos**. Elige **Local** para conservar los
sonidos incluidos o **ElevenLabs** para elegir estilo y versión. Activa los permisos de música y efectos
de sonido en tu clave si quieres usar esta segunda opción.

Pulsa **Escuchar mezcla**. Si falta audio, el panel te indica qué debe generar y pide confirmación antes
de usar créditos. Puedes cancelar y volver a Local. Cada versión nueva genera otra pista instrumental.
Con el mismo estilo, versión, duración y cambios de escena se reutiliza la música, incluso entre Historia
y Publicación. El efecto se reutiliza en las transiciones. Cuando te guste el resultado, genera el video.

## Mover, girar y cambiar el tamaño de las capas

Desde un video generado, pulsa **Abrir en el estudio**. Haz clic en un elemento visible o en su fila de la
línea de tiempo para seleccionarlo. El inspector muestra la selección. Un clic en la fila de una escena
selecciona sus capas. Arrastra el elemento para moverlo o ajusta X, Y, tamaño y giro en el inspector.
Para mover varias capas juntas, marca sus casillas o usa **Mayús + clic** en el video. Los controles aplican
el mismo cambio a cada capa seleccionada. **Ctrl+Z** deshace un gesto, **Ctrl+Y** o **Ctrl+Mayús+Z** lo rehace.
**Restablecer selección** recupera el diseño original de esas capas. **Descartar cambios** vuelve al último guardado.
Puedes arrastrar la regla de tiempo o usar las flechas del panel para avanzar o retroceder un cuadro.

Pulsa **Guardar** antes de cambiar de video. Mantén el panel abierto con la misma empresa. Cada formato y tipo
conserva sus propios ajustes. El MP4 y la imagen originales no cambian al guardar en Studio. Genera nuevamente
el video desde el panel para exportarlo con los cambios. El audio en Studio corresponde al último MP4 generado.
