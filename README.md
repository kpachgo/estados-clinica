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

Todo lo de la clínica queda en `datos/`. Para otra clínica se copia el proyecto con `datos/` vacío.

## Otros comandos
- `npm run render -- AAAA-MM`: renderiza el mes completo en `datos/meses/AAAA-MM/salida/` (con `resumen-AAAA-MM.html`).
- `npm run estudio`: el estudio de Remotion (http://localhost:3100), para modificar los diseños.
- `npm run revisar`: revisa los diseños de promos en los casos difíciles (variaciones, mes lleno, textos largos, sin foto, otro tema) y marca los textos con problemas. En el panel, lo mismo está en Promos del mes → "🔍 Revisar este diseño".

## Salida
```
datos/meses/2026-11/salida/
  semana-1_02-08nov/estados/02-lun_promos-del-mes.png
  semana-1_02-08nov/publicaciones/02-lun_promos-del-mes.png
  ...
  resumen-2026-11.html
```
Estados: 1080×1920. Publicaciones: 1080×1350.

## ⚠ Carpeta importante fuera del proyecto
La voz del narrador usa el Chatterbox de `C:/Users/gkpac/Desktop/Proyectos/Estados-Software-Clips/herramientas/chatterbox`
(lo dice `chatterbox.local.json`). **No borres `Estados-Software-Clips`**: no está en el respaldo y sin ella no hay voz.
