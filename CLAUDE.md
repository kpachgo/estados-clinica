# Estados

Genera las imágenes y videos del mes (historias y publicaciones) de varias empresas a partir de plantillas de Remotion,
con un panel web para llenarlas. Cada plantilla es un componente React; cada mes es un JSON.

**Este archivo es lo esencial.** El detalle de cada paso, decisiones pasadas y por qué se hizo así está en
[docs/HISTORIA.md](docs/HISTORIA.md) (buscar la sección por nombre). Codex lee este mismo archivo (vía `AGENTS.md`).

## Otra computadora (GitHub)
- Se trabaja también en una laptop: GitHub es el puente (`git pull` al empezar, `git push` al terminar). Guía:
  [docs/LAPTOP.md](docs/LAPTOP.md). Se sube código, `clinica/`, `biblioteca/` (sin `.mp4`), calendarios, `narraciones/` y
  `musica/el-*.mp3` (ElevenLabs); lo generado, la música local, portadas, papelera y llaves no (`.gitignore`). Los MP4 de `biblioteca/clips` se copian a mano.
- El narrador es ElevenLabs (`elevenlabs.local.json`, fuera de git). Chatterbox ya no se usa.

## Cómo trabajar aquí
- Con el usuario: en español y simple. **Cambios grandes: proponer el plan y esperar la aprobación**; ajustes pequeños
  directo. Prefiere calidad a velocidad. No borrar archivos sin preguntar.
- **Git:** un commit por tarea terminada (es la forma de volver atrás; nada de copiar carpetas para probar).
- **Codex** se usa por CLI (`codex exec`, el MCP no conecta). Su sandbox no corre esbuild: `tsx` y `npm run revisar`
  los corre Claude. Cuando trabajan los dos a la vez, que no toquen los mismos archivos. DeepSeek ya no se usa.
- **Nombres en el panel:** **Historia** (9:16) y **Publicación** (4:5). No "Estado" ni "Feed" en lo que ve el usuario
  (en el código siguen `estado` / `publicacion`). Carpetas de salida `historias` / `publicaciones`.
- **Reiniciar:** `panel/index.html` y `panel/*.js` → F5. `panel/*.ts` y `src/` → reiniciar `npm run dev` (el motor
  hace el bundle al arrancar).
- **Formato:** sin `.prettierrc`; si se usa Prettier: `--single-quote --no-bracket-spacing --print-width 120`.

## Probar antes de entregar
- `npx tsc -p .` y las pruebas: `npx tsx src/video/musica-video.test.ts`, `npx tsx src/clips/<x>.test.ts`.
- Si se tocó un diseño de promos: `npm run revisar` (o `-- PromosX`): "✓ Todo bien", y mirar la hoja
  (`%TEMP%/estados-clinica-revision/index.html`).
- Panel: `npm run dev -- --sin-abrir` (toma 3001 si el usuario tiene el 3000) y un navegador automático con
  `C:/Users/gkpac/Desktop/Proyectos/bragvideos/node_modules/puppeteer-core` + Edge. Si la prueba guarda algo,
  devolver el `calendario.json`. Cerrar con `taskkill /PID <pid> /T /F` (el de `iniciar.ts` y el de `servidor.ts`).
  **Nunca cerrar el del 3000: es el del usuario.**

## Comandos
- `npm run dev`: el panel (http://localhost:3000 o el siguiente libre). `npm run telefono`: igual, y además escucha en el
  wifi para la vista **Hoy** en el teléfono (desde otro aparato solo se lee y se marca lo publicado).
- `npm run render -- AAAA-MM`: igual que "Generar el mes" (⑤); solo dibuja lo que cambió.
- `npm run revisar -- [Plantilla|todos] [AAAA-MM]`: revisa los diseños de promos en casos difíciles + su video (~2 min todos).
- `npm run revisar-guion -- [Plantilla|todos]`: la hoja del "Guion completo".
- `npm run estudio`: Remotion Studio en el 3100 (`--disable-interactivity`: sin eso escribe en las plantillas).
- Una pieza: `npx remotion still src/index.ts <AAAA-MM-dDD-slug-formato> salida.png --port=3300`.
- Para otra empresa en un comando: `EMPRESA=<id> npm run …` (o `--empresa=<id>`).

## Multiempresa
- Cada empresa es `empresas/<id>/`: `clinica/` (clinica.json, logos, fuentes), `biblioteca/`, `meses/AAAA-MM/`,
  `narraciones/`, `musica/`. Hoy: `orthoplace` (clínica dental) e
  `incisoft` (software para clínicas).
- La activa: `empresas/activa.json` (`panel/empresa.ts`). `DATOS` (`panel/motor.ts`) es su carpeta; en `src/` se lee
  con el alias `@datos/` (webpack; `remotion.config.ts` para el estudio).
- `clinica.json` → `rubro` (`clinica` por defecto / `software`): lo comercial (pestañas de Contenido, hashtags, nombres
  del panel, mes nuevo, narrador, guiones, diseños ofrecidos) sale de `src/lib/rubros.ts`; cualquier clave se pisa con
  el mismo nombre en `clinica.json`. Los textos de software dicen "InciSoft" fijo (otra empresa de software: pisarlos).
- `npm run dev` corre `panel/iniciar.ts`, que reinicia `servidor.ts` en el mismo puerto al cambiar de empresa
  (salida 75, ~3 s). Pantalla `#/empresas` (`panel/empresas.js`): elegir y crear.

## Estructura
```
src/        motor: plantillas (src/plantillas), estilos del contenido (src/estilos), video (src/video), clips (src/clips)
panel/      servidor.ts (API), motor.ts (dibuja), index.html (el panel, JS sin dependencias) + clips.js, empresas.js
scripts/    render-mes.ts, revisar-diseno.ts, revisar-guion.ts
empresas/   los datos de cada empresa (ver arriba)
docs/       HISTORIA.md
referencias/ piezas de modelo de estilo
```
- **La clínica entra por props** (`clinica` en `PiezaProps`, `useClinica()`), no por import: un cambio en la
  configuración sale en la siguiente vista previa. Solo `Root.tsx` la importa (para el estudio).
- **Datos:** JSON y carpetas, sin base de datos. Se escriben en `.tmp` y se renombran.
- **Motor:** un Edge, una cola; las fotos de >1.5 MB usan una copia de 2400 px **solo en la vista previa**
  (`vista: true`). **La exportación final usa la foto original: mantenerlo así.**
- Una plantilla o un tema que no existen lanzan un error (nunca se exporta una imagen rota).
- Medidas: publicación 1080×1350, historia 1080×1920 con zona segura (sin texto en y < 250 ni y > 1670).
- El panel y Studio comparten los ajustes de video en `panel/calidad-video.ts` (cuadros PNG, BT.709, CRF 14).
  Los MP4 anteriores se conservan. Para aplicar la calidad nueva hay que volver a generarlos.

## El mes (pasos del panel)
① Promo/Campaña del mes (`global`) → ② Variaciones (copias de la promo: semana, "¡Aún estás a tiempo!", últimos días,
cuenta regresiva) → ③ Contenido (de la biblioteca `biblioteca/contenido.json`) → ④ Calendario (días, acomodar,
repetir) → ⑤ Descargar (PNG + videos + textos del feed, ZIP). Los pasos ②–⑤ se abren con la promo aprobada.
**Nuevo mes** puede copiar otro (Meses → "Copiar de"; `panel/nuevo-mes.js`): la promo sin aprobar y con el nombre del
mes cambiado, las variaciones en sus días nuevos, y el contenido solo si se marca. **"✨ Llenar el mes"** (④ Calendario;
`panel/llenar.ts`, POST `/api/llenar`): `claude -p` liviano (Sonnet, sin herramientas, ~10 s) elige de la biblioteca lo que
falta de la mezcla y puede escribir tips o recordatorios nuevos (nunca testimonios ni resultados); el servidor valida
la respuesta (`panel/llenar.test.ts`) y el panel la muestra con casillas (lo que choca con el enfoque llega desmarcado).
**🎯 Enfoque del mes** (página del mes; `calendario.json` → `enfoque: {texto, cta, evitar}`): el botón del mes reemplaza al
de la empresa en todo lo que no trae uno propio (`clinicaDelMes`, src/lib/calendario.ts: todo lo que dibuja o escribe un
mes pasa por ahí); marca las piezas que mencionan lo que se evita y cambia los botones propios de un clic. Reglas fijas de
la empresa: `clinica.json` → `reglas` (Marca). **Hoy** (`panel/hoy.js`, `#/hoy`): lo del día con imagen, video, texto y
"Ya la publiqué" (`meses/AAAA-MM/publicadas.json`). **Conexión con Meta** (`panel/meta.js` + `meta.ts`, `#/meta`): por
empresa, Facebook, Instagram y WhatsApp Business en `<empresa>/meta.local.json` (fuera de git; los secretos nunca vuelven
al panel; solo desde esta PC) y "Probar conexión". Todavía no publica: queda lista para cuando haya app de Meta. **Portadas** (`panel/portadas.js`, `src/portadas/`): portadas de
redes y foto de perfil por empresa (`clinica.json` → `portada`), en `<empresa>/portadas/`. **Nada se guarda solo:** Guardar / Descartar y "¿Desea guardar los cambios?" al salir. Detalle de cada paso y del
formato de `calendario.json`: HISTORIA.md.

## Voz comercial en Variaciones
- Solo **Guion completo** admite voz comercial opcional de ElevenLabs (`panel/voz-guion.js`). **Resaltar** conserva
  la música y efectos opcionales, sin voz. **Video con clips** mantiene su propio narrador.
- `entrada.vozGuion` guarda activación, voz y frases por escena para ambos formatos. `src/video/voz-guion.ts` valida
  que cada WAV quepa. Prueba con `npx tsx src/video/voz-guion.test.ts`.
- Escuchar o generar una frase nueva consume créditos. Los WAV se reutilizan por texto, voz y modelo.

## Música y efectos de Variaciones
- En Resaltar y Guion completo, Local conserva la síntesis de `panel/musica.ts`. Si hay solo gancho y cierre,
  el ritmo empieza antes del cambio de escena. ElevenLabs es opcional y requiere permisos de música y efectos.
- `POST /api/audio-video` comprueba la caché. Solo tras confirmar el consumo se envía `autorizar: true`.
  `panel/mezcla.ts` reutiliza los MP3 en `musica/` por empresa, duración, transiciones, estilo y versión.
  Se reutiliza un único efecto en los cambios. Cambiar la versión pide otra instrumental.
- La vista previa y el MP4 usan el mismo WAV con niveles ajustados y bajada suave al hablar. No sumar la voz
  otra vez. `videos.json` y la firma incluyen `banda` cuando se usa ElevenLabs. La exportación con esa opción
  solo usa pistas guardadas. Studio sigue leyendo el audio del último MP4. Prueba sin créditos con
  `npx tsx panel/mezcla.test.ts` (requiere ffmpeg en PATH para simular las respuestas).
- La mezcla (`mezclaVideo`) también ecualiza: a la música le baja 5 dB en 2.5 kHz (donde se entiende la voz), a las
  voces les quita lo de menos de 80 Hz, y aplica una sola reverb corta a todo para que suene en la misma sala.
  Al cambiar la mezcla, subir el número de versión del `hash([3, …])` para que las mezclas guardadas se rehagan.
- Las pistas de ElevenLabs se piden con 5 s de sobra (ElevenLabs las cierra ~3 s antes y deja silencio); el nombre
  del archivo sale del pedido sin la sobra, para no perder las pistas ya generadas.

## Editar capas en Studio
- **Abrir en el estudio → Editar capas** en Guion completo y Resaltar. Mantener `--disable-interactivity` para
  proteger las plantillas compartidas. `src/video/EditorCapas.tsx` solo muestra controles en Studio.
- `useCapa` (`src/video/capas.ts`) combina posición, escala y giro con la animación. La clave incluye la escena.
  `Parte`, la foto encuadrada y el logo y contacto del marco Apertura ya están conectados.
- Seleccionar con un clic en el lienzo o la fila de Studio (`useSeleccionStudio`). En el guion, `filaEscena` mantiene
  las otras escenas montadas y ocultas solo en Studio. Las filas de `Parte` se identifican por escena y nombre.
- El inspector lateral admite selección múltiple y deshacer por gesto (`edicion-capas.ts`). Con la interactividad
  desactivada, `controles-studio.ts` habilita la regla vacía de Remotion. Al actualizar Remotion, verificar en Edge
  que el inspector se acople y que arrastrar la regla cambie el cuadro. Prueba con `npx tsx src/video/edicion-capas.test.ts`.
- Guardar por `PUT /api/capas-video` desde el Studio local al panel de la empresa activa. Ajustes en
  `meses/AAAA-MM/ajustes-video/<slug>_<modo>_<formato>.json`, separados del calendario y de los PNG.
  Studio reproduce el audio del último MP4. Generar de nuevo desde el panel mezcla los audios y aplica las capas.
- Remotion empaqueta su configuración fuera de la carpeta del panel. Ejecutar los comandos desde la raíz del proyecto.

## Reglas para un diseño nuevo de promos (resumen; completas en HISTORIA.md)
1. Mismos datos que Promos (`leerPromos()`); el encabezado grande (es el mensaje de las variaciones); una sola promo se destaca.
2. Textos de largo variable se ajustan solos; de 1 a 8 promos caben (`Encajar`); columnas `minmax(0, 1fr)`.
3. Zona segura en historia; funciona sin foto, con recorte y con todos los temas.
4. Se registra en `src/Pieza.tsx` (+ `MARCO_PROPIO`) y en `DISENOS_PROMO` con su `CajaFoto`; define su estilo de contenido (`src/estilos/`).
5. **Video:** cada parte en `<Parte papel="…">` (un solo elemento HTML; todo texto animado); el último cuadro igual a la imagen.
6. Antes de entregar: `npm run revisar -- PromosX` sin problemas, mirar la hoja, y `npm run revisar` completo.

## Reglas de contenido (acordadas)
- Mezcla: ~30 % promos, ~30 % tips, ~20 % casos y testimonios, ~20 % recordatorios/fechas/la empresa.
- Los testimonios son reales: **nunca inventarlos**. Fotos de pacientes: si la clínica la tiene, tiene la autorización.
- Días de publicación por empresa (`clinica.json` → `calendario`); OrthoPlace: historias lunes a sábado, publicaciones lun/mié/vie.

## Pendiente del usuario
- Contacto real y fotos reales (hoy son de ejemplo / Unsplash).
- ¿Publicación 3:4? ¿Precios en amarillo? ¿Qué diseños quitar?
- Descartados: publicar en Instagram/Facebook por API (por ahora), achicar fotos al subir (quiere la resolución
  completa), editar a mano la posición de los elementos (doory: no; ajustes sobre la vista previa: no por ahora).
  **Editor "estilo Canva" probado y descartado (29-11-2026):** "muy básico", no todo se edita ni se agregan elementos, y
  llegar a nivel Photoshop no vale la pena. La prueba quedó en la rama `prueba-ajustar-diseno`. No volver a proponerlo.

## Detalles conocidos
- Dos dibujos de la misma pieza con una foto grande difieren hasta ~8/255 (Chrome reduce distinto): al comparar, mirar
  que ningún píxel cambie más de 16 (`motor.comparar`).
- La revisión automática mira textos y el logo: una foto o decoración encima de un texto no se marca.
- El estudio escucha solo en IPv6: con otro en el mismo puerto, el navegador cae en el equivocado (`--port`).
