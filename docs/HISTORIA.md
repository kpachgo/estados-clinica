# Historia del proyecto (el CLAUDE.md completo hasta el 26-11-2026; lo esencial está en CLAUDE.md)

Genera las imágenes del mes de una clínica (estados y publicaciones) a partir de plantillas de Remotion, con un panel web para llenarlas. **Un proyecto por clínica**: esta instalación es de **OrthoPlace**. Remotion hace imágenes fijas con `<Still>`: cada plantilla es un componente React y cada mes es un archivo de datos.

**⚠ NO BORRAR `C:/Users/gkpac/Desktop/Proyectos/Estados-Software-Clips`.** Ahí vive el **Chatterbox** del narrador (`herramientas/chatterbox`, ~5.5 GB: el venv con PyTorch, el modelo y las voces en `voces/`), y este proyecto lo usa por `chatterbox.local.json`. **No está en el respaldo.** Si se borra o se mueve, la voz deja de funcionar. Para moverlo: mover la carpeta completa, cambiar `chatterbox.local.json` y probar "▶ Probar voz" (ver su `LEEME-COMPARTIDO.md`). `Estados-Software` sí se puede borrar: está en `empresas/incisoft` y en el respaldo.

**Multiempresa (26-11-2026).** Un solo código para todas las empresas; ya no hay copias que mantener (`Estados-Software` quedó vieja; `Estados-Software-Clips` sigue aparte solo por su Chatterbox, que se usa con `chatterbox.local.json`). DeepSeek ya no se usa. Respaldo de antes de unir: `../_respaldo-2026-11-26/`. Hay git: un commit por tarea terminada.
- Cada empresa es una carpeta `empresas/<id>/` (lo que antes era `datos/`: `clinica/clinica.json`, biblioteca, meses, narraciones, música). Hoy: `orthoplace` (enlace a `datos/` mientras no se renombre) e `incisoft` (copiada de Estados-Software sin videos).
- La activa está en `empresas/activa.json`; `EMPRESA=<id>` o `--empresa=<id>` la cambian para un comando. `panel/empresa.ts` la resuelve; `DATOS` (motor.ts) es esa carpeta. En las plantillas se importa con el alias `@datos/` (webpack, `remotion.config.ts` para el estudio).
- `clinica.json` → `rubro` (`clinica` por defecto, o `software`): lo comercial de cada tipo (pestañas de Contenido, hashtags, nombres del panel, mes nuevo, narrador, guiones, diseños ofrecidos) sale de `src/lib/rubros.ts`; cualquier clave se puede pisar con el mismo nombre en `clinica.json`. El panel la recibe en `/api/opciones` → `rubro`.
- `npm run dev` arranca `panel/iniciar.ts`, que corre `servidor.ts` y lo reinicia en el mismo puerto al cambiar de empresa (código de salida 75; ~3 s). Pantalla `#/empresas` (`panel/empresas.js`): elegir, crear (copia colores/logos/letra de la actual). Con más de una empresa, el panel abre ahí.

**Paso de "Video con clips" desde la copia de software (pedido por el usuario el 23-10-2026).** El modelo es `C:/Users/gkpac/Desktop/Proyectos/Estados-Software-Clips` (el usuario dice que esa copia "ya parece el original"). Lo escribe DeepSeek **desde esa carpeta** (`scripts/deepseek.ps1 <encargo> -Carpeta <esta carpeta>`; lee el modelo con `--add-dir` sin editarlo) y Claude prueba aquí. Plan aprobado, con revisión del usuario entre pasos:
1. ~~Música en Resaltar y Guion completo~~ (hecho el 23-10-2026): casilla "🎵 Con música y efectos" en la ventana del video, **sin marcar por defecto**, guardada con cada video (`VideoGuardado.musica`; la firma solo cambia con `musica: true`). Síntesis copiada de `bragvideos/clinicaElectron/clinicaElectron/work/sound.js` en `panel/musica.ts` (`asegurarMusicaVideo`), volumen 0.9. Prueba: `npx tsx src/video/musica-video.test.ts`. `npm run revisar` "✓ Todo bien" y dos videos con audio generados en una copia del mes.
2. ~~Video con clips sin voz~~ (hecho el 23-10-2026, DeepSeek + 2 líneas de comentario de Claude): biblioteca de clips, Contenido → 🎬 Video con clips (editor con "1 · Video", "2 · Textos", "3 · Sonido" y "Antes de generar"; `CON_NARRADOR = false` en `panel/clips.js` oculta la voz hasta el paso 3), video (`src/clips/`), música de los clips y límites de texto. El panel escucha en `127.0.0.1` (si no, `OffthreadVideo` falla). Casos en `src/clips/casos.ts`; `datos/biblioteca/clips/prueba-vertical.mp4` es de los casos (no borrarlo). Probado: `tsc`, 3 pruebas, `npm run revisar` "✓ Todo bien" (VideoClips y los 6 diseños), puppeteer del editor y un video de 20 s con el cierre de OrthoPlace. Se copia `src/software/piezas.tsx` (el cierre del video lo usa). Textos por defecto de la clínica: cierre "Te esperamos en *OrthoPlace*" (de `clinica.nombre`) y el botón de `clinica.cta`; las guías sin cosas de software; "¿Quisiste decir…?" con el nombre de la clínica.
3. ~~El narrador~~ (hecho el 24-10-2026 por DeepSeek, probado por Claude; falta que el usuario lo vea): **Chatterbox compartido** (decisión del usuario), el de `Estados-Software-Clips/herramientas/chatterbox`, apuntado con `chatterbox.local.json` en la raíz (5.3 GB, no se copia; nota en `LEEME-COMPARTIDO.md` de esa carpeta). `panel/narracion.ts` (copiado del modelo): voces en `datos/narraciones/`, apagado tras 10 min, y "✨ Sugerir narración" con DeepSeek para **pacientes** (nombre de `clinica.json`). Sección "3 · Narrador" en `panel/clips.js` (`CON_NARRADOR = true`), `/api/narracion`, `/api/voces`, `/api/sugerir-narracion`. Probado: `tsc`, las 3 pruebas, `npm run revisar` "✓ Todo bien", el editor con puppeteer y un video de 26.5 s con 3 frases (borrado después).

## Dónde vamos (actualizado el 20-10-2026)
El proyecto empezó en un chat de `bragvideos` y sigue en este. La fase 1 está hecha y al usuario le gustó ("súper bien", "excelente"). **El 20-10-2026 aprobó la fase 2** ("después de darle aprobada continúa el paso 2"). Ya están los pasos ①, ② y ③ de la fase 2. **La fase 2 (pasos ① a ⑤) está completa** (20-10-2026). Siguen los extras aprobados. Quedan pendientes los estilos de contenido de Lateral y Tarjetas, que todavía usan el Clásico (ver "Estilos del contenido"). Proponerle el plan de cada paso antes de hacerlo.

**Hecho (fase 1):**
- Todo lo de la clínica está en `datos/`: el kit de OrthoPlace (3 logos, Quicksand y colores) y `clinica.json` con contacto ficticio.
- Panel (`npm run dev`): Meses, Biblioteca (subir, arrastrar y borrar) y Clínica (contacto, textos, colores, valores y logos).
- Paso ① "Promos del mes": diseño basado en `referencias/agosto-1.png`, en publicación 4:5 y en estado 9:16 con zona segura.
  - Foto "arriba", que se funde con el fondo, o "recorte".
  - Encuadre de la foto: horizontal, vertical y acercar, con un recuadro que cambia al instante.
  - Promos con detalle y orden, temas, "Agenda tu cita" y decoraciones.
  - Vista previa en vivo (~0.3 s por pieza), Descargar PNG y Aprobar.
- Nada se guarda solo: los botones Guardar cambios y Descartar, y la pregunta "¿Desea guardar los cambios?" al salir. Lo mismo en Clínica.
- Motor compartido por el panel y `npm run render`. El calendario de ejemplo de noviembre (41 piezas) se renderiza bien.

**Hecho el 20-10-2026: varios diseños para la promo del mes** (lo pidió el usuario: "crear nuevas plantillas sin borrar otras y elegir"). Hay 4 diseños nuevos además del Clásico: Lateral, Impacto, Tarjetas y Minimal (ver "Diseños de la promo del mes"). Al usuario le gustó mucho Impacto. Minimal lo pidió después, a partir de una pieza de blanqueamiento que mandó por el chat. Dijo que con eso basta por ahora y que más adelante agregará más diseños. Aprobó noviembre con Lateral.

**Hecho el 20-10-2026 (fase 2, pasos 1 y 2):** el paso ② se habilita al aprobar la promo. ② Variaciones está listo (ver "Paso ② Variaciones").

**Hecho el 20-10-2026: ③ Contenido del mes** (ver "Paso ③ Contenido del mes"). Los pasos ④ y ⑤ siguen en "Próximamente".

**Hecho el 20-10-2026: A. decoraciones con el mouse** (lo pidió el usuario: "poderla mover libremente para ahorrar tiempo"). Ver "Decoraciones". Lo probó y pidió que no se viera doble al arrastrar: arreglado.

**Hecho el 20-10-2026: B, estilos Minimal e Impacto para el contenido** (ver "Estilos del contenido"). Minimal, Impacto y las fotos de Resultados ya los vio ("probé con todos los diseños y funciona").

**Hecho el 20-10-2026: ⑤ Descargar** (ver "Paso ⑤ Descargar"). Todavía no lo ha visto. Lo pidió así: texto para publicar solo en el feed, y carpetas `historias` / `feed` (el 21-10-2026 pidió cambiar `feed` por `publicaciones`).

**Hecho el 20-10-2026: ④ Calendario** (ver "Paso ④ Calendario"). Todavía no lo ha visto. Lo pidió así:
- varios estados por día;
- miniaturas;
- **días de publicación por clínica**: OrthoPlace publica estados de lunes a sábado y el feed lunes, miércoles y viernes.

De paso se arregló un error viejo: la clase `.aviso` del mensajito flotante escondía todo lo que llevaba `chip aviso`. Por eso nunca se vio "Elegido · sin guardar" en Promos.

**Hecho el 20-10-2026: diseño nuevo Protagonista** (a partir de un anuncio de Clínica Cumbre que mandó el usuario), para probar de punta a punta el flujo de "Reglas para un diseño nuevo". Antes se acordó con él: la primera promo es la protagonista; la píldora lleva el mes y la frase (**sin campos nuevos en Promociones**: lo pidió); las demás promos en letra blanca pequeña (hay clínicas con una sola promo al mes); nombre "Protagonista". Todavía no lo ha visto.

**Hecho el 20-10-2026: revisión de diseños.** El usuario notó que cada diseño nuevo había que revisarlo a ojo en todas las variaciones. Aprobó cuatro cosas y se hicieron las cuatro:
1. La **hoja de revisión** ("🔍 Revisar este diseño").
2. Las **marcas automáticas**.
3. Las **reglas para un diseño nuevo**.
4. **"Ver todas"** y **"Rehacer todas"** en Variaciones.

De paso aparecieron errores reales en Tarjetas, Clásico, Minimal e Impacto, y se arreglaron (`Encajar` y topes de tamaño). Ver "Revisión de diseños". Todavía no lo ha visto.

**Empezó el 21-10-2026: videos** (lo pidió el usuario a partir de `CONTEXTO_VIDEOS.md`, de otro proyecto; "iremos despacio"). Ver "Videos". Lo acordado:
- Promos del mes no cambia: el video es solo para **Variaciones**.
- Hay dos tipos: **Resaltar** (la misma pieza animada, 12 s) y **Guion completo** (escenas, 15 s, con el estilo de la plantilla de la variación).
- Solo a 1080 por ahora.
- **Los videos se crean desde la app**, no a mano: el usuario quiere generar el primero él mismo.
- El estudio en otra pestaña, ordenado, para ver la línea de tiempo.

Hecho: Resaltar en **Minimal**, el botón y el modal en Variaciones, el MP4 a la par de la imagen (también en ⑤ y en el ZIP) y "Abrir en el estudio". Al usuario le gustó: "quedó perfecto".
Hecho después (lo aprobó): las **partes de siempre** (`PAPELES`, cada diseño puede tener más o menos), la regla **9b** (cada diseño nuevo trae su guía para el video) y la **revisión del video** en `npm run revisar`. Lo que más le importa: "que los videos queden igual al diseño; que por animar un texto no se descuadre todo".
Falta:
1. que el usuario genere su primer video desde la app;
2. Guion completo: **paso 1 hecho el 21-10-2026** (el guion y su hoja de revisión, ver "Guion completo"; falta que el usuario apruebe la hoja). El usuario aprobó la hoja (el cierre repite "Agenda tu cita" y la etiqueta "Promo destacada": los dos están bien). **Paso 2 hecho el 21-10-2026, sin editor** (lo pidió: "hazlo ya completo, después generaré un video y, depende cómo salga, agrego o no el editor"): "Guion completo" ya se elige en la ventana del video. Los 6 diseños pasan `npm run revisar-guion -- todos`. **Editor de textos hecho el 21-10-2026** (lo propuso el usuario: solo los textos, no la estructura, plegado porque casi siempre se deja como está). Todavía no lo ha visto. Lo pidió así: "hay que estar seguros antes de arrancar".
3. ~~Resaltar en los otros diseños~~: **hecho el 21-10-2026 en los 6** (Impacto, y después Lateral, Tarjetas, Clásico y Protagonista; lo pidió: "hazlo hasta terminar no pares"). Todavía no los ha visto.

**Falta: fase 2** (en este orden, cada paso con el mismo patrón del paso ①):
1. ~~Habilitar los pasos al aprobar la promo~~ (hecho para el ②; cada paso nuevo se habilita igual).
2. ~~② **Variaciones**~~ (hecho).
3. ~~③ **Contenido del mes**~~ (hecho).
3b. **Rediseñar Tip, AntesDespues, Testimonio, Recordatorio y Anuncio** con el estilo del diseño del mes: ver "Plan aprobado: estilo del mes para el contenido".
4. ~~④ **Calendario**~~ (hecho).
5. ~~⑤ **Descargar**~~ (hecho).
6. **Extras aprobados:**
   - "Nuevo mes a partir del anterior" (copia y acomoda los días; luego se edita a mano).
   - Botón "Prompt para Claude", sin API: arma el prompt con datos, promos, fotos y fechas; el usuario lo pega en Claude y pega de vuelta el JSON. Ver `PROMPT-CALENDARIO.md`.
   - Vista **"Hoy"** en el teléfono por el WiFi de la clínica, con PIN. Hoy el panel escucha solo en localhost.
7. (Pasó al 3b.) Hoy esas plantillas funcionan con el marco nuevo, pero se ven sencillas, y AntesDespues en estado monta el título con el logo.

**Falta: fase 3, video.** No es un marco PNG fijo, sino animación:
- el logo entra, el título se escribe, los precios aparecen uno a uno, las decoraciones se mueven y la foto tiene zoom lento;
- los clips que grabe el usuario (`datos/meses/AAAA-MM/videos/`) llevan textos animados encima;
- cada pieza puede salir como imagen y como video desde la misma plantilla.

**Decisiones que faltan del usuario:**
- ¿Publicación en 1080×1440 (3:4)? Ver "Medidas de salida".
- ¿Borrar lo que sobra del primer machote? El clasificador no dejó borrarlo:
  - `src/marca/marca.ts` y `src/calendario-activo.ts`
  - `calendario/` (si se borra, borrar también `src/calendario-activo.ts`, que lo importa)
  - `public/` y `salida/` (vacías)
  - `OrthoPlace/` (kit original, ya copiado a `datos/clinica/`)
- ¿Precios en amarillo (#FFC93C, sacado de las referencias, no de la marca) o en otro color? Se cambia en Clínica → Colores.
- Contacto real (hoy 2400-0000, 7000-0000, correo@ejemplo.com, "Dirección de ejemplo"): lo escribe el usuario en Clínica.
- Fotos reales de la clínica. Las de prueba en `datos/biblioteca/fotos/` son de Unsplash (licencia libre); `prueba.jpg` la subió el usuario.

**Detalles conocidos:**
- El estilo "recorte" no tiene controles de posición ni tamaño.
- La primera vez que entra a Promos con una foto de 60 MP, la vista previa más las 5 miniaturas tardan ~2.5 s. Al volver a la pantalla salen al instante.
- Una pieza con una foto grande sale con diferencias de color de hasta ~8/255 entre dos dibujos con el mismo código (Chrome reduce la foto de forma distinta). Al comparar imágenes de antes y después de un cambio, eso no es un error: mirar que ningún píxel cambie más de 16 y que los textos no cambien (así compara `motor.comparar`).
- `render-mes` renderiza todo el calendario de ejemplo, también lo que el panel aún no edita.
- La revisión automática mira textos y el logo: una foto o una decoración encima de un texto no se marca.

## Cómo trabajar aquí
- **Nombres en el panel** (lo pidió el usuario el 21-10-2026: "historia es para historia de estado y publicación lo que se publica en el muro"): **Historia** (9:16) y **Publicación** (4:5, el muro). No usar "Estado" ni "Feed" en lo que ve el usuario. En el código siguen `estado` / `publicacion`. Lo que baja suelto se llama `…-historia.png` / `…-publicacion.png` y `…_historia.mp4` (`sufijo()` y `bajaVideo()` en el panel; en el disco los videos siguen con `_estado`), y las carpetas de salida son `historias` / `publicaciones`. En las fichas de 38 px del calendario va "Publ." (el nombre entero, en el title).
- Con el usuario: en español y simple. **Cambios grandes: proponer el plan y esperar la aprobación**; los ajustes pequeños van directo. Prefiere la calidad a la velocidad. No borrar archivos sin preguntar.
- **Qué hay que reiniciar:**
  - `panel/index.html`: basta con F5 en el navegador.
  - `panel/*.ts` y `src/` (plantillas): reiniciar `npm run dev`, porque el motor hace el bundle al arrancar.
- **Probar antes de entregar:**
  - `npx tsc -p .`
  - Si se tocó un diseño de promos: `npm run revisar` (o `npm run revisar -- PromosX`). Tiene que salir "✓ Todo bien"; mirar también la hoja.
  - Una pieza con el motor o con `npx remotion still … --public-dir=datos --port=3300`, y mirarla.
  - Para el panel, un navegador automático: `puppeteer-core` no está instalado aquí; se usó el de `C:/Users/gkpac/Desktop/Proyectos/bragvideos/node_modules/puppeteer-core` con Edge.
  - Un panel de prueba se levanta con `npm run dev -- --sin-abrir` (toma el siguiente puerto libre si el usuario tiene el suyo en el 3000). Si la prueba guarda algo, devolver `calendario.json` a como estaba.
  - Al terminar, cerrar el panel de prueba con `taskkill /PID <pid> /T /F` (el pid sale de `Get-NetTCPConnection -LocalPort 3001`). Detener la tarea en segundo plano no basta: el proceso de `tsx` y su Edge siguen vivos. No cerrar el del 3000, que es el del usuario.

- **Formato del código:** no hay `.prettierrc`. Si se usa Prettier, con `--single-quote --no-bracket-spacing --print-width 120`; sin esas opciones cambia todo el archivo a comillas dobles (pasó con `Pieza.tsx` y se arregló).

## Comandos
- `npm install`: solo la primera vez.
- `npm run dev`: el **panel** (`panel/servidor.ts`) en http://localhost:3000, o el siguiente puerto libre. Abre el navegador solo (`--sin-abrir` para no abrirlo). Al arrancar prepara el motor (~2 s con caché).
- `npm run render -- AAAA-MM`: lo mismo que "Generar el mes" del paso ⑤ (`panel/exportar.ts`). Saca las imágenes en `datos/meses/AAAA-MM/salida/`, solo dibuja lo que cambió y genera el resumen (54 piezas en ~24 s; sin cambios, ~0.1 s).
- `npm run revisar -- [Plantilla|todos] [AAAA-MM]`: revisa los diseños de promos en los casos difíciles, con las marcas automáticas, y su video (ver "Videos": el último cuadro igual a la imagen y todo texto animado).
  - Por defecto revisa todos los diseños con el último mes (6 diseños en ~2 min; uno solo, ~25 s).
  - Escribe la hoja en `%TEMP%/estados-clinica-revision/index.html` y lista los problemas.
  - Sale con código 1 si encuentra alguno.
- `npm run revisar-guion -- [Plantilla|todos] [AAAA-MM]`: la hoja del guion completo (por defecto `PromosImpacto`): un cuadro de cada escena, ya con todo adentro, en 13 casos × 2 formatos, con las marcas automáticas. Escribe `%TEMP%/estados-clinica-guion/index.html` (~1 min por diseño).
- `npm run estudio`: el estudio de Remotion en el puerto 3100 (`--public-dir datos`), para modificar diseños. Cada mes de `datos/meses` aparece solo: `AAAA-MM/videos` (los videos creados en el panel, por día) y `AAAA-MM/imagenes/semana-N`; `motor` tiene las composiciones genéricas.
  - Va con `--disable-interactivity`. Sin eso, el estudio deja arrastrar elementos y lo escribe en el código, y aquí eso cambiaría la plantilla compartida, con lo que cambiarían todas las imágenes. Además pisaba el estilo animado de `<Img>`: el logo se veía en el cuadro 0. La vista previa y la línea de tiempo siguen funcionando.
  - El aviso "Can't save default props" es normal: las props salen del calendario.
- Una pieza suelta: `npx remotion still src/index.ts <id> salida.png --public-dir=datos --port=3300` (el id es `AAAA-MM-dDD-slug-formato`).

## Motor y datos separados
```
src/                 motor: plantillas y componentes, nada de la clínica
panel/               servidor.ts (API y panel), motor.ts (dibuja piezas), archivos.ts, index.html (el panel, JS sin dependencias)
scripts/            render-mes.ts, revisar-diseno.ts (npm run revisar)
datos/               todo lo de la clínica (otra clínica = copiar el proyecto con datos/ vacío)
  clinica/           clinica.json, logo-color/blanco/negro.png, fuentes/Quicksand-*.ttf (+ OFL.txt)
  biblioteca/        fotos/, recortes/ (PNG sin fondo), decoraciones/, casos/ (antes y después) y contenido.json: se reutilizan cada mes
  meses/AAAA-MM/     calendario.json, imagenes/, videos/, salida/
referencias/         las piezas de Dental Sivar que dio el usuario como modelo de estilo
```
- `datos/` es el public dir de Remotion: en las plantillas, `staticFile('biblioteca/fotos/x.jpg')`, y en `datos` las rutas van relativas a `datos/`.
- **La clínica entra por props, no por import**: el panel y el render leen `clinica.json` del disco y lo pasan como `clinica` en las props de `Pieza`. Los componentes lo leen con `useClinica()` (`src/lib/clinica.tsx`). Así un cambio en la pestaña Clínica sale en la siguiente vista previa, sin reconstruir. Solo `Root.tsx` lo importa, para el estudio.
- La fuente de la marca se carga de `datos/clinica/fuentes/<fuente>-<Regular|Medium|SemiBold|Bold>.ttf` (`cargarFuenteMarca`), así que funciona sin internet. La manuscrita (Great Vibes) y la gruesa de los diseños nuevos (Montserrat 700–900, normal y cursiva) vienen de Google Fonts y sí necesitan internet al renderizar.
- Una plantilla o un tema que no existen **lanzan un error**: ya no se exporta una imagen con el mensaje.

## Cómo funciona el motor (`panel/motor.ts`)
- `bundle()` se hace una vez con un public dir que no existe, así no se copia nada. Un servidor interno (127.0.0.1, puerto al azar) sirve el bundle y responde `/public/*` con `datos/` **en vivo**: una foto recién subida sale en la siguiente vista previa. Remotion arma `staticFile` relativo a la página (`./public`), por eso funciona.
- Un solo navegador (Edge si está; si no, Remotion descarga Chrome) y una cola: las piezas se dibujan de una en una.
- `Estado` y `Publicacion` se eligen una sola vez (`selectComposition`) y luego solo cambian las props (~200 ms menos por pieza). `Video` usa `calculateMetadata` (las medidas salen del formato), así que `grabar()` la elige en cada video. El bundle se sirve con caché (~40 ms menos).
- `grabar(props, archivo, avance)` hace un video con `renderMedia`: va aparte de la cola de las imágenes (la vista previa sigue respondiendo), usa la foto original, H.264 con CRF 18 y bt709, y se escribe como `.parcial.mp4` antes de renombrarse. ~80 s por un video de 12 s con la foto de 60 MP.
- **Tiempos:** ~0.27 s por pieza con una foto normal y ~0.78 s con una de 60 MP (9504×6336), porque Chrome decodifica la foto entera en cada pieza. Dibujar más chico no ayuda (`scale` 0.3: 0.74 s), y un `<img>` normal en vez del `<Img>` de Remotion tampoco: se probaron los dos.
- **Copia reducida para la vista previa** (lo pidió el usuario: "carga bien lento"). `/api/vista` llama a `motor.dibujar(props, {vista: true})`. Si `datos.foto` pesa más de 1.5 MB:
  - el motor hace una copia de 2400 px en WebP, una vez por archivo (la clave es la ruta, el tamaño y la fecha);
  - la guarda en `%TEMP%/estados-clinica-vista`, no en `datos/`;
  - la sirve como `/public/.vista/<hash>.webp`.

  La copia la hace el mismo Edge (`createImageBitmap`), así respeta la rotación EXIF de las fotos de celular. Con eso, 60 MP bajan a ~0.29 s, con el mismo encuadre y la misma nitidez.

  **La exportación final no pasa `vista` y usa la original.** Hay que mantenerlo así en el paso ⑤.

  Para abrir esa página se usa `navegador.newPage`, la API interna de Remotion: si cambia al actualizar Remotion, `tsc` lo avisa. El código que corre en Chrome va como texto, porque tsx agrega ayudantes a las funciones y `evaluate` falla.
- `scripts/render-mes.ts` y `scripts/revisar-diseno.ts` usan el mismo motor. `dibujar()` devuelve `{png, problemas}`; `problemas` solo trae algo con `props.revisar` (ver "Revisión de diseños").
- **Puertos:** el estudio de Remotion escucha solo en IPv6 (`::`), así que otro proceso puede tomar el mismo puerto en IPv4 sin error, y el navegador cae en el equivocado. El panel pregunta con `fetch` antes de usar un puerto; la CLI de Remotion necesita `--port` si hay un estudio abierto en el 3000.
- Remotion cierra pestañas por su cuenta después de un error. El servidor atrapa `unhandledRejection` para que eso no lo tumbe.

## Dónde se guardan los datos
No hay base de datos (ni SQLite): son archivos JSON y carpetas dentro de `datos/`, y basta para una clínica con un solo usuario. Respaldar es copiar `datos/`, y Claude puede leer y escribir el calendario directamente. Los JSON se escriben en `.tmp` y se renombran, así un corte a medias no los deja rotos. Pasar a SQLite solo si llegan a editar varias personas al mismo tiempo.

## Medidas de salida
- Publicación: 1080×1350 (4:5), el máximo de Instagram para ese formato, que cobra solo 1080 de ancho. Desde 2025, Instagram también acepta 3:4 (1080×1440), que es lo que muestra la cuadrícula del perfil: un 4:5 se recorta un poco de los lados en la cuadrícula, no en el feed. Pendiente que el usuario decida si cambiar.
- Estado: 1080×1920 (9:16).
- Los ppp (96) no importan en pantallas: las redes solo usan los píxeles. Se exporta PNG (sin pérdida) y la red lo comprime al subirlo.

## API del panel (`panel/servidor.ts`, solo localhost)
`/api/estado`, `/api/opciones` (temas, íconos, meses, diseños), `/api/clinica` (GET/PUT), `/api/archivos?carpeta=`, `/api/archivo?ruta=` (PUT sube el cuerpo crudo; DELETE), `/api/meses` (GET/POST), `/api/mes?mes=` (GET/PUT/DELETE; DELETE mueve el mes a `datos/papelera/`), `/api/contenido` (GET → `{biblioteca, usos}`, con los meses en que se usó cada elemento; PUT la biblioteca), `/api/vista` (POST → PNG; con `revisar: true` la imagen lleva las marcas y el encabezado `X-Revision` trae la lista de problemas) y `/api/revision` (POST `{datos, tema}` → los casos difíciles). Solo se sube y se borra en `clinica`, `biblioteca/{fotos,recortes,decoraciones,casos}` y `meses/AAAA-MM/{imagenes,videos}`, con extensiones de imagen o video y nombres simples. Subir nunca pisa otro archivo (`foto-2.jpg`), salvo con `reemplazar=1` (los logos). `/datos/*` sirve archivos sin salir de `datos/`.

## El panel (`panel/index.html`)
Meses → mes → pasos ①–⑤ (en la fase 1 solo está el ①), Biblioteca (pestañas, subir con botón o arrastrando, borrar) y Clínica (contacto, textos fijos, colores, valores y logos con "Reemplazar"). En **Promos del mes** la vista previa se pide al dejar de escribir (300 ms) y usa el borrador, con pestañas Publicación/Estado y Descargar PNG.
- **Diseño:** tarjetas con una miniatura de cada diseño (`/api/opciones` → `disenos`). Elegir uno cambia `global.plantilla` (el Clásico la borra). Las miniaturas se dibujan una vez al abrir la pantalla, después de la vista previa, y no se rehacen con cada cambio.
  - Cada tarjeta dice "Elegir", "✓ Elegido" (el guardado) o "Elegido · sin guardar".
  - Lo pidió el usuario: no se entendía cuál estaba elegido, y al cambiar de diseño el botón seguía diciendo "Aprobada".
- **Aprobar:** sin aprobar, "Aprobar promo del mes". Aprobada y sin cambios, "✓ Aprobada · clic para quitar". Aprobada y con cambios, **"Aprobar con los cambios"** (verde lleno): guarda y sigue aprobada, no la quita.
- **Carga:** una ruedita (`.cargando`) en la vista previa mientras se dibuja y en cada miniatura hasta que llega. Las miniaturas usan la clase `.miniatura`, porque `.mini` es la de los botones chicos. `pedirPieza()` (y `dibujarPieza()`, que solo devuelve la imagen) recuerda las últimas 60 piezas de la sesión: volver a una pantalla sin cambios tarda ~0.2 s en vez de ~2.5 s.
  - La clave incluye la clínica, así que un cambio en Clínica obliga a dibujar de nuevo.
  - Al reemplazar un logo, la memoria se vacía.
- **Encuadre de la foto:** controles Horizontal, Vertical y Acercar (100–300 %), y "Restablecer encuadre". Un recuadro con el difuminado y las medidas del espacio de la foto del diseño elegido (`cajaFoto` en `src/plantillas/disenos.ts`) se mueve al instante con CSS; la vista previa completa llega después (~0.6 s con foto normal, ~1.1 s con 60 MP).
- **Nada se guarda solo** (lo pidió el usuario: borró promos probando y el guardado automático las perdió). "Guardar cambios" y "Descartar" se activan solo si hay cambios. "Aprobar" guarda también el borrador.
- **Al salir con cambios sin guardar**, un diálogo pregunta "¿Desea guardar los cambios?": Sí, guardar / No guardar (queda como estaba) / Seguir editando (Esc). Si se queda, la dirección vuelve atrás sin preguntar otra vez (`ignorarHash`).
- Al cerrar o recargar la pestaña, el navegador pide confirmación.
- Clínica usa lo mismo. Cada pantalla editable deja `pendiente = {hayCambios, guardar}`, y `hayCambios` compara el JSON contra lo último guardado.
- Los elementos se crean con `h()` y `poner()`, sin `innerHTML`.
- Probado con puppeteer: borrador sin tocar el archivo, las tres respuestas del diálogo, Descartar, que no pregunte sin cambios, vista previa y pestaña Estado (1080×1920).

## Calendario (`datos/meses/AAAA-MM/calendario.json`)
```json
{ "mes": "2026-11", "temaBase": "marca",
  "global": { "dia": 2, "tema": "marca", "aprobada": false, "datos": { ... } },
  "entradas": [ { "dia": 3, "plantilla": "Tip", "slug": "tip-cepillado", "tema": "rojo",
                  "canales": ["estado", "publicacion"], "datos": { ... } } ] }
```
- Una entrada **sin `dia`** es contenido elegido en el paso ③ que todavía no se acomoda: `entradasDelMes` la salta (no se renderiza ni sale en el estudio). `contenido` es el id del elemento de la biblioteca del que salió.
- `global` es la promo del mes (paso 1). Sale como estado y como publicación el día `dia`, con el slug `promos-del-mes` (`entradasDelMes`). Un mes nuevo la crea vacía para el día 1. `global.plantilla` es el diseño (`PromosLateral`, `PromosImpacto`, `PromosTarjetas`, `PromosMinimal`); sin ella, `Promos` (el Clásico).
- `datos` comunes (los dibuja `Lienzo`): `foto` (ruta en `datos/`), `fotoEstilo` (`arriba`: a todo lo ancho y se funde con el fondo; `recorte`: PNG sin fondo a la izquierda, y el contenido se corre al 40 %), `fotoPosicion` (vertical, 0–100), `fotoPosicionX` (horizontal, 0–100, 50 por defecto) y `fotoZoom` (%, 100 por defecto; el zoom crece desde el punto elegido, porque `transformOrigin` es igual a `objectPosition`). Sin zoom, el control horizontal casi no mueve nada, porque una foto horizontal ya llena el ancho. Y `decoraciones: [{img, x, y (% del lienzo), ancho (px), giro, desenfoque}]` (detrás del texto).
- Por plantilla (cada archivo lo dice en su comentario):
  - Promos: `encabezado` (manuscrita, "Promociones"), `titulo` (el mes, va en mayúsculas), `frase?`, `promos: [{precio, texto, detalle?}]`, `agenda?` (true por defecto).
  - Tip: `etiqueta?`, `titulo`, `texto`
  - AntesDespues: `titulo`, `antes?`, `despues?` (rutas en `datos/`), `tratamiento`
  - Testimonio: `texto`, `nombre`, `estrellas?`
  - Recordatorio: `etiqueta?`, `titulo`, `lineas: []`, `cta?`
  - Anuncio: `etiqueta?`, `titulo`, `subtitulo?`, `texto?`, `cta?`
- Temas: `marca` (sale de los colores de `clinica.json`), `rojo`, `verano`, `navidad` y `blackfriday` (`src/marca/temas.ts`).
- Salida: `semana-N_DD-DDmes/{historias,publicaciones}/DD-dia_slug.png` (antes `estados`/`publicaciones` y luego `historias`/`feed`; al generar, `limpiar()` quita las carpetas viejas). Semanas de lunes a domingo; si sobran 1 o 2 días al inicio o al final, se unen a la semana vecina (probado de nov 2026 a ago 2027).

## Diseño de Promos (fase 1)
Basado en `referencias/agosto-1.png`:
- Foto arriba que se funde con el fondo y logo blanco arriba a la derecha.
- "Promociones" en manuscrita (Great Vibes, en el color principal) y el mes en mayúsculas espaciadas.
- Lista con una barra de color, precio amarillo (acento) a la izquierda, texto y detalle, y separadores.
- "Restricciones aplican" entre líneas.
- **Publicación (4:5):** columna "Agenda tu cita" al lado, con los 3 valores y el botón ESCRÍBENOS.
- **Estado (9:16):** "Agenda tu cita" y el botón debajo, sin valores. Con más de 6 promos, ese bloque se quita para que quepa.
- Pie: VISÍTANOS + dirección, WhatsApp e Instagram, y la banda de pagos en el color principal.
- Precios en texto ("CERO PRIMA") se achican para caber (6/largo).
- **Zona segura del estado:** el logo empieza en y = 250 y el texto de la banda termina antes de y = 1670 (Instagram tapa ~250 px arriba y abajo). Si el contenido no cabe, `Encajar` lo achica en vez de empujar la banda.

## Revisión de diseños
Para no revisar cada diseño a ojo en cada variación (lo pidió el usuario). Tiene tres partes que usan las mismas piezas.

**Los casos difíciles** (`src/lib/revision.ts`, `casosRevision`) usan los datos reales del mes:
- la promo del mes tal como está;
- promo de la semana (una sola promo);
- "¡Aún estás a tiempo!" (el encabezado más largo);
- "Quedan 2 días";
- mes lleno (8 promos con detalle, completadas con ejemplos);
- textos largos ("CERO PRIMA", una promo de ~60 letras con detalle largo y una frase);
- sin foto;
- otro tema.

Cada caso se revisa en publicación y en estado.

**Las marcas automáticas** (`src/componentes/Revision.tsx`). Con `props.revisar`, la pieza mide sus textos ya dibujados: espera las fuentes, las fotos y el zoom de `Encajar`. Busca cuatro problemas:
- `fuera`: el texto se sale de la pieza;
- `zona`: el texto queda en las franjas que tapa Instagram en el estado (y < 250 o y > 1670);
- `ancho`: el elemento es más ancho que su espacio (`scrollWidth`);
- `encima`: dos textos distintos se tapan;
- `logo`: un texto tapa el logo de la clínica (a la caja del logo se le quita el aire transparente, un 15 % por lado).

Cómo se ven y cómo llegan al panel:
- Los textos con problemas se marcan en rojo, y en el estado las franjas de Instagram salen rayadas.
- La lista se escribe en la consola (`REVISION […]`). El motor la lee con `onBrowserLog`, `/api/vista` la manda en `X-Revision` y el panel la muestra.
- Las marcas solo salen con `revisar`, nunca en lo que se publica.

Ajustes para evitar falsas alarmas:
- La zona segura y "fuera" se miden con la **tinta**, el 60 % del medio de la caja del texto. Si no, el espacio de acentos de una letra grande da falsos avisos: "PROMOCIONES" de Impacto empieza a dibujarse en 262 px aunque su caja empiece en 235.
- "Encima" exige que las tintas se crucen más del 10 %.

**Dónde se usa:**
- **Panel → Promos del mes → "🔍 Revisar este diseño":** una hoja (`abrirHoja()`, un `<dialog>`) con los 8 casos × 2 formatos del diseño elegido y una pestaña por diseño.
  - Arriba, el resumen: "Revisando… 3 de 16", "✓ Todo bien" o "⚠ N problemas en M piezas".
  - Debajo de cada imagen, sus problemas.
  - Clic en una imagen la abre en grande.
  - No cambia nada del borrador.
- **Panel → Variaciones → "🔍 Ver todas":** la misma hoja con cada variación, en uso o propuesta, en los formatos en que sale.
- **`npm run revisar`:** para Claude, en la terminal (ver "Comandos").

**`Encajar`** (`src/componentes/Encajar.tsx`). Es un espacio con flex: 1. Si lo de adentro no cabe, lo achica con `zoom` (hasta el 60 %) en vez de empujar el pie hacia la zona que tapa Instagram. La columna de adentro llena todo el alto, así un hijo con flex: 1 sigue estirándose. Lo usan:
- el `Lienzo`: Clásico y las demás plantillas;
- Lateral;
- Tarjetas;
- Minimal.

Se agregó porque la revisión encontró dos fallas:
- Tarjetas en estado empujaba la banda de pagos ~40 px dentro de la zona tapada, aun con los datos normales. Además se le bajaron el logo, el título y los márgenes.
- Clásico en estado hacía lo mismo con textos largos.
- Minimal con un nombre de promo muy largo (~110 letras) sacaba el pie de la pieza. Ahora el título también se achica según el largo total, para quedar en unas 3 líneas, y el bloque de abajo va en `Encajar`.
- Impacto no rompía la pieza, pero el nombre largo de la promo grande ocupaba 9 líneas. Ahora baja de tamaño según el largo (sin bajar de ~40 px, para que el 3D se lea).

En Tarjetas también se corrigió que "CERO PRIMA" ensanchaba su columna y sacaba la otra de la pieza: ahora usa `minmax(0, 1fr)` y la letra se ajusta a 390 px.

Resultado: los 5 diseños dan "✓ Todo bien" con los datos de noviembre. `Encajar` no agrega tiempo (~0.3 s por pieza).

## Reglas para un diseño nuevo de promos
Cuando el usuario traiga una referencia, el diseño nuevo tiene que cumplir esto. Salen de errores que ya pasaron.
- **Si el usuario hace el diseño él mismo**, mejor en Illustrator (o Figma) que en Photoshop, porque el SVG trae medidas, colores, curvas y fuentes exactas. Se le pidió:
  - mesas de 1080×1350 y 1080×1920 (en el estado, libres los 250 px de arriba y de abajo);
  - capas con nombre (`foto`, `logo`, `encabezado`, `precio`…);
  - los textos como texto, no como contornos, y de preferencia con Google Fonts;
  - la foto como un rectángulo de relleno;
  - mandar el SVG y un PNG.
1. **Mismos datos que Promos:** `encabezado`, `titulo`, `frase?`, `promos`, `agenda?`, la foto con su encuadre y `decoraciones`. Las promos se leen con `leerPromos()`.
2. **El encabezado se ve grande o destacado**, porque en las variaciones es el mensaje ("Quedan 2 días", "¡Aún estás a tiempo!"). En Minimal iba en letra pequeña y el usuario no veía las variaciones.
3. **Una sola promo se destaca** (la promo de la semana): el precio grande y no un renglón perdido.
4. **Los textos de largo variable se ajustan solos:**
   - encabezado y precio: con su fórmula de letras por ancho, y `whiteSpace: 'nowrap'` donde haga falta;
   - columnas: `minmax(0, 1fr)`, para que un texto largo no las ensanche.
5. **De 1 a 8 promos caben**, achicando con el número de promos y con `Encajar` en la parte que crece.
6. **Estado:** nada de texto en y < 250 ni en y > 1670. Un fondo o una banda sí pueden llegar al borde.
7. **Funciona sin foto**, con recorte (PNG sin fondo, `FotoEncuadrada` lo apoya abajo) y con todos los temas. Si el fondo es claro, se usa `tema.intenso`.
8. **Se registra** en `src/Pieza.tsx` (y en `MARCO_PROPIO`) y en `DISENOS_PROMO`, con su `CajaFoto` para que el recuadro de encuadre del panel coincida.
8b. **Sin foto no queda medio fondo vacío**: si el diseño es de foto grande, sin foto sube o centra el contenido (Protagonista sube la curva).
8c. **`AbsoluteFill` trae `height: 100%`**: si se le cambia `top`, ponerle `height: 'auto'`, o el pie sale de la pieza (pasó en Protagonista).
9. **Define su estilo para el contenido** (`src/estilos/`, ver "Estilos del contenido"), así los tips, testimonios y demás del mes salen de la misma familia.
9b. **Define su guía para el video** (lo pidió el usuario: "al crear los diseños tienen que crearse sus guías también"; ver "Videos"):
   - cada parte del diseño va en `<Parte papel="…">`, con las partes de siempre (`PAPELES`). Las que no tenga no van; las que sobren llevan `nombre` y `en`;
   - **todo texto entra animado**: ninguno puede estar fuera de una `<Parte>`;
   - `<Parte>` envuelve **un solo elemento de HTML** (o `<Img>`), dentro de la condición si es opcional (`{x ? <Parte>…</Parte> : null}`). Un componente propio solo sirve si pasa `style` y `data-parte` a su elemento;
   - una parte no se pone en un elemento que ya tenga su propio `opacity`, `transform` o `clip-path` animado;
   - **lo que importa es que el video quede igual al diseño** (lo pidió el usuario). Se comprueba con `npm run revisar`, sin el aviso "sin partes animadas", y comparando los PNG del mes antes y después de marcar las partes.
10. **Antes de entregar:**
   - `npm run revisar -- PromosX` sin problemas (también revisa el video);
   - mirar la hoja (`%TEMP%/estados-clinica-revision/index.html`), porque la revisión no ve todo (por ejemplo, una decoración encima de un texto o algo que simplemente se ve feo);
   - `npm run revisar` completo, para no romper los demás.

## Paso ② Variaciones (`#/mes/AAAA-MM/variaciones`)
Solo se abre con la promo aprobada; si no, pide aprobarla. `proponerVariaciones(cal)`, en `panel/index.html`, arma las propuestas a partir de `global`:
- **Promo de la semana N:** cada lunes antes de los últimos días, menos el día de la promo del mes. Lleva una promo distinta, en orden (se repiten si hay más lunes que promos).
- **¡Aún estás a tiempo!:** el día 15. **Últimos días:** 4 días antes del fin. Las dos llevan todas las promos.
- **Todas usan el diseño elegido para el mes** (`global.plantilla`), y cada una se puede cambiar. Hubo una regla que ponía Impacto en la promo de la semana y al usuario no le gustó: "las variaciones no utilizan la plantilla seleccionada".
- **Cuenta regresiva:** "Quedan 3 días", "Quedan 2 días" y "¡Último día!" los 3 últimos días, solo en estado.
- **Mes de apertura** (11-12-2026; casilla "Anuncio de apertura" en ①, `global.apertura`): el negocio todavía no abre y las de promoción ("¡Aún estás a tiempo!", "Últimos días") no tenían sentido. En los mismos días van `apertura-semana-N` ("Muy pronto", "Te esperamos", "Próxima apertura"; una por semana aunque no haya promos), `apertura-reserva` ("Reserva tu espacio"), `apertura-ya-casi` ("Ya casi abrimos") y la cuenta `apertura-3/2/1` ("Falta poco", "¡Casi listos!", "¡Nos vemos pronto!"; no dependen del día). "Ya casi abrimos" no cae en el día de una fecha especial ya puesta en el calendario (Navidad: al usuario le gustó saludar ese día). La firma solo cambia si está marcada; "Copiar de" no copia ni la casilla ni estas variaciones. Las de siempre siguen intactas: el usuario las quiere para enero (ya abierta la clínica).
- Con los días de la clínica (ver "Paso ④ Calendario"). Noviembre 2026 con lunes a sábado: semanas el 9, 16 y 23; el 13; el 25; y el 27, 28 y 30.

Cada variación es una entrada normal de `entradas` (el render y el estudio no necesitan nada más), con dos campos extra:
- `variacion`: la clave (`promo-semana-1`, `aun-a-tiempo`, `ultimos-dias`, `quedan-3`…), que también es el slug;
- `base`: la firma de la promo del mes de la que salió (`firma(g)`: diseño y datos).

Los `datos` son una **copia**, con otro `encabezado` (y una sola promo en las semanas). Si la promo del mes cambia, incluido el diseño, la firma ya no coincide y la tarjeta avisa, con un botón "Rehacer con la promo nueva". Ese botón copia los datos y el diseño, y pide confirmar porque se pierden los cambios. No se cambian solas: así se acordó con el usuario.

En la pantalla:
- **Usar**, **Quitar** y **Usar todas**.
- Al elegir una variación en uso se editan el día, el diseño, el encabezado, la promo (en las semanas), "Sale como" (estado o publicación; al menos uno) y la foto ("Cambiar foto" borra el encuadre; "Usar la de la promo del mes" lo copia).
- Cada tarjeta tiene una miniatura, que es la última pieza dibujada de esa variación.
- Las variaciones en uso que ya no se proponen (por ejemplo, si se quitaron promos) siguen en la lista hasta quitarlas.
- **"🔍 Ver todas":** la hoja de revisión con todas las variaciones (ver "Revisión de diseños").
- **"↻ Rehacer todas (N)":** aparece si alguna variación en uso quedó vieja, por ejemplo al cambiar la promo o el diseño del mes. Las rehace todas de una vez con `rehacer(x)`: copia los datos y el diseño, y conserva el día y "Sale como". Pide confirmar y vuelve a dibujar sus miniaturas.
- Mismo `borrador()` (Guardar, Descartar, pregunta al salir) y `vistaPrevia()` que Promos del mes. Las dos funciones salieron de `verPromos` para compartirlas.

Probado con puppeteer:
- el bloqueo sin aprobar;
- Usar todas, editar la promo y guardar (8 entradas en el archivo);
- el chip "8 en uso ✓" en el mes;
- el aviso al cambiar la promo y Rehacer;
- "No guardar" al salir.

Promos del mes también sigue funcionando (cambio de diseño, Descartar, Aprobar).

## Paso ③ Contenido del mes (`#/mes/AAAA-MM/contenido`)
Se abre con la promo aprobada, como el ②. Elige **qué** sale además de las promos; el **cuándo** es del paso ④.
- **Pestañas:** Resultados (`AntesDespues`), Tips (`Tip`), Testimonios (`Testimonio`), Recordatorios (`Recordatorio`) y Fechas especiales (`Anuncio`). Están en `TIPOS_CONTENIDO` en `panel/index.html`, con sus campos, sus canales por defecto y los datos de "+ Nuevo". `tipoDe(e)` dice de qué pestaña es una entrada (las variaciones no cuentan).
- **Biblioteca** (`datos/biblioteca/contenido.json`): `{resultados, tips, testimonios, recordatorios, fechas}`, cada uno `[{id, datos, tema?}]`; las fechas llevan además `nombre` y `cuando` (`"MM-DD"`, o `"11-jue4+1"` = 4.º jueves + 1: Black Friday; ver `diaDeFecha`). Se sembró con 21 tips, 6 recordatorios y 12 fechas (de El Salvador: Día de la Madre el 10 de mayo, Día del Padre el 17 de junio, Día del Niño el 1 de octubre). Resultados y testimonios empiezan vacíos: son reales y los escribe el usuario.
- **Cada tarjeta:** "En este mes" (se edita: campos, día o "Sin día todavía", colores, "Sale como" y foto de fondo) y "De la biblioteca" (primero lo nunca usado, luego lo usado hace más tiempo, con "Usado en …"; Usar este mes y 🗑). En Fechas solo salen las del mes, con su día ya puesto.
- **La entrada es una copia:** editarla no cambia la biblioteca. Lo creado con "+ Nuevo" entra a la biblioteca al guardar; para lo demás está el botón "Guardar/Actualizar en la biblioteca". Borrar de la biblioteca no toca los meses que ya lo usan.
- Arriba, la mezcla de "Reglas de contenido" (`mezcla(cal)`: "Tips: 4 de ~9"…), "+ Nuevo" y "🔍 Ver todas" (la hoja de revisión con las piezas del mes de esa pestaña).
- Guarda dos archivos con el mismo `borrador()` (ahora acepta una función en vez de la ruta).
- Probado con puppeteer (usar de la biblioteca, nuevo, Black Friday el 27, guardar en los dos archivos); `diaDeFecha` con Black Friday 2024–2026; `piezasDelMes` salta las entradas sin día.

## Decoraciones (`capaDecoraciones` y `listaDecoraciones` en `panel/index.html`)
- Encima de la vista previa hay una capa con cada decoración, invisible hasta que se toca: clic para elegirla (se marca también su fila), arrastrar para mover, y la esquina para el tamaño. Giro y desenfoque siguen con barras. "Duplicar" y "Quitar" por fila.
- Se mueve al instante y la decoración movida se ve encima hasta que llega la pieza nueva (`sinDibujar`, se limpia con el `load` de la imagen).
- Para que no se vea doble (lo notó el usuario): al empezar a mover, se pide la pieza **sin esa decoración** (`v.dibujar`) y se pone encima de la vista previa (`.fondo-sin`) hasta que llega la nueva. Mientras se arrastra, la capa no se rehace (`arrastrando`), aunque llegue una imagen.
- En las pruebas con puppeteer, buscar y medir el elemento en un solo `evaluate`: con `$eval` la capa puede rehacerse en medio y se mide un elemento ya quitado. La capa calcula dónde queda la pieza dentro de la caja (`object-fit: contain`).
- `x` e `y` son % de la pieza (la esquina de arriba a la izquierda) y valen igual en publicación y en estado; `ancho` en px de 1080.
- Una capa por pantalla (`capaDecoraciones(v)`), y `capa.usar(datos)` dice qué pieza se edita (null si no hay editor abierto). Está en Promos del mes (sección Decoraciones), y en Variaciones y Contenido (plegable "Decoraciones" en el editor, `seccionDecoraciones`).
- Probado con puppeteer: agregar, mover, tamaño, duplicar, en estado, en un tip y al cambiar de pieza.

## Estilos del contenido (`src/estilos/`)
- `Estilo` (`estilo.ts`) son las piezas con que se arma el contenido: `Marco` (fondo, foto, decoraciones, logo, pie y la columna del contenido en `Encajar`; `cta` y `centrado`), `Etiqueta`, `Titulo` (`tam` = el máximo; baja con `tamTexto` según el largo), `Texto`, `Resalte` (Minimal: pincelada amarilla; Clásico: manuscrita; Impacto: Montserrat Black cursiva del color) y `detalle(tema)`, el color de los puntos y la comilla (en fondo claro, `tema.intenso`).
- Las 5 plantillas de contenido (`Tip`, `Testimonio`, `AntesDespues`, `Recordatorio`, `Anuncio`) se escriben **una vez** con `usePieza().estilo`. `Pieza.tsx` las dibuja fuera del `Lienzo` (`CONTENIDO`) y da el contexto `{tema, compacto, formato, estilo}`.
- `ESTILOS` (`index.ts`): `PromosProtagonista` → `protagonista` (la curva, la caja del logo, píldoras azul claro, todo centrado y la `Cinta` como resalte; reutiliza las piezas que exporta `PromosProtagonista.tsx`). `Promos` → `clasico` (el `Lienzo` de siempre), `PromosMinimal` → `minimal` e `PromosImpacto` → `impacto` (fondo claro con burbujas, títulos 3D con `letras3d`, etiquetas inclinadas, tarjeta blanca abajo con el WhatsApp y el logo a color; con foto, va arriba y se funde). Un diseño sin estilo usa el Clásico; el panel lo dice ("todavía se ve como el Clásico", `/api/opciones` → `disenos[].estilo`).
- **El estilo llega como prop `estilo`** (`PiezaProps`): `piezasDelMes` pone `e.estilo ?? global.plantilla`, y el panel (Contenido → `pieza(x)`) hace lo mismo. `Entrada.estilo` es el estilo fijo de una pieza (selector "Estilo" del editor; vacío = el del mes).
- AntesDespues no lleva foto de fondo: sus fotos van en los cuadros. `forma` (`vertical` por defecto, `cuadrada`, `horizontal` = una arriba de otra) y `ajusteAntes` / `ajusteDespues` = `{x, y (% del cuadro, 0 = centrada), tam (%), giro}` (lo pidió el usuario: sus fotos no llenaban el cuadro). Detrás de cada foto va la misma foto desenfocada, que rellena lo que quede libre; con un ajuste distinto del normal, la foto lleva las esquinas redondas (24 px, como el cuadro). Se probó difuminar su borde y al usuario no le gustó ("crea un efecto perturbante"). En el panel cada barra lleva su número, que se puede escribir (lo pidió el usuario para dejar las dos fotos del mismo tamaño). Los cuadros tienen **alto fijo**: con `aspect-ratio` y ancho en %, el zoom de `Encajar` no los achica y empujan el pie (pasó con Horizontal).
- `data-adorno` en un elemento: la revisión no mide ese texto (la comilla grande del testimonio va detrás del texto a propósito).
- Probado: las 5 plantillas × 2 formatos × Minimal y Clásico con la revisión automática ("✓ Todo bien", hoja mirada a ojo); `npm run revisar` de las promos sigue bien; puppeteer del selector de estilo, Contenido y Decoraciones.
- **Para el estilo de otro diseño:** crear `src/estilos/<nombre>.tsx` con las 5 piezas, tomando del diseño de la promo sus colores, letras y adornos, y sumarlo a `ESTILOS`. Mirar las 5 plantillas en los dos formatos, con y sin foto, y en los temas marca, rojo y blackfriday.

## Plan aprobado: estilo del mes para el contenido (B, 20-10-2026)
- Cada diseño de promo define su **estilo**: fondo, etiqueta, letra del título, acento (pincelada, barra, 3D), botón, logo y pie.
- Las 5 plantillas de contenido (Tip, Testimonio, Resultados, Recordatorio, Fecha especial) se arman **una vez** con esas piezas, no 25 plantillas.
- **El contenido sigue el diseño del mes solo** (elección del usuario): si cambia `global.plantilla`, cambia todo el contenido, salvo las piezas a las que se les fije otro estilo. Idea: sin estilo propio, el render y el panel le pasan el del mes.
- Sin foto, cada pieza usa el fondo del estilo y decoraciones; la foto es opcional.
- Orden, con revisión del usuario entre cada paso: 1) Minimal (el de noviembre), 2) Impacto, Lateral, Tarjetas y Clásico, 3) la revisión automática también para el contenido (`npm run revisar`). Agregar a "Reglas para un diseño nuevo" que cada diseño defina su estilo.

## Paso ④ Calendario (`#/mes/AAAA-MM/calendario`)
Se abre con la promo aprobada. Junta la promo del mes (`global`), las variaciones y el contenido en una cuadrícula de lunes a domingo.
- **Días de publicación** (`clinica.json` → `calendario: {estados: [...], publicaciones: [...]}`, 0 = domingo). Se editan en Clínica → Días de publicación. `diasDePublicar()` da los de la clínica; si no hay, todos los días para estados y lunes, miércoles y viernes para el feed.
  - Los días sin estados ni feed salen en gris, con "No se publica".
  - Los días de feed llevan "Feed".
  - La mezcla sugerida (`mezcla`) cuenta solo los días con estados.
- **Un día suelto** (lo pidió el usuario: "falta la opción de eliminar o agregar la personalización de los días"). Clic en el número del día: casillas de estados y feed, solo para ese día de ese mes (un feriado, un domingo especial).
  - Se guarda en el calendario del mes como `dias: {"2": {"estados": false}}`, y solo lo que difiere de la semana. "Volver a lo normal" lo borra.
  - `sePublica(cal, d, clave)` junta la semana y las excepciones. Lo usan el calendario, el acomodo y `mezcla`.
  - El número de un día cambiado sale en naranja con ✎.
- **"⚙ Días de la semana"** en la bandeja: el mismo ajuste que Clínica (`casillasDias`), con su propio botón "Guardar días", porque se guarda en `clinica.json`, no en el mes.
- La clave de la memoria de piezas usa `clinicaDibujo()`, la clínica sin `calendario`: cambiar los días no vuelve a dibujar las miniaturas.
- **Una ficha por formato** (lo pidió el usuario: "no me queda claro cuál es feed y cuál es historia"; con E/P/E+P no se entendía):
  - **"Historia"** (estado, 9:16) y **"Feed"** (publicación, 4:5), cada una con su miniatura (`miniaturaChica`: JPEG de 120 px, en `miniaturasCal`; ~55 en ~14 s la primera vez) y el nombre debajo, en el color de su tipo (`TIPOS_CAL`);
  - clic en una ficha: esa pieza en ese formato, y la ficha marcada sigue a la pestaña de la vista previa;
  - arrastrar cualquiera de las dos mueve la pieza completa;
  - el borde rojo va solo en el formato que cae en un día que no le toca (`malCanal`);
  - en el calendario se dice Historia / Feed, no Estado / Publicación;
  - las fichas miden 38 px, para que entren dos por día.
- **Se arrastra** a otro día o a la bandeja "Por acomodar" (sin día). También se puede elegir el día en la ficha de la derecha.
- **La ficha de la derecha** tiene la vista previa, el día, "Sale como", "✎ Editar" (lleva al ①, ② o ③ según de dónde salió la pieza) y **"🗑 Quitar del mes"** (lo pidió el usuario).
  - El contenido sigue en la biblioteca; una variación vuelve a ser "Propuesta" en Variaciones; en una repetición dice "Quitar esta repetición".
  - La promo del mes no tiene Quitar ni puede quedar sin día.
- **Avisos:**
  - un día con estados sin ninguno: "Sin historia" (naranja);
  - un día de feed sin publicación: "Sin feed";
  - una pieza en un día en que no se publica lo suyo: borde rojo;
  - arriba, el resumen: "24 de 25 días con estado · 12 de 13 publicaciones del feed · ⚠ N en un día en que no se publica eso".
- **"✨ Acomodar automático"** (`acomodar`). Primero **mueve lo que cae en un día que no le toca** (lo pidió el usuario: "se ignora, agrega hasta domingos"):
  - la cuenta regresiva (`quedan-N`) siempre a su día propuesto;
  - las demás variaciones a su día propuesto, si es válido;
  - lo demás, al día válido más cercano.

  Después acomoda las piezas sin día:
  - las que salen como publicación van a los días de feed con menos publicaciones;
  - las que son solo estado, a los días con menos estados;
  - si empatan, al día con menos piezas, y después al más temprano;
  - va una pieza de cada tipo por vuelta, así no salen dos tips seguidos.
- **"＋" en cada día** con publicación, y **"＋ Agregar"** en la bandeja (`agregarEn(d | null)`): un diálogo con lo que está "por acomodar" ("Poner aquí") y la biblioteca de contenido por pestañas ("Agregar", con `entradaDeBiblioteca`, la misma de Contenido). También tiene un enlace para crear uno nuevo en Contenido. Al agregar a un día, "Sale como" se ajusta a lo que se publica ese día.
- **Repetir una pieza otro día** (lo pidió el usuario: "muchas empresas repostean la misma imagen todo el mes"). En la ficha de la derecha, "↻ Repetir en otro día…".
  - Es una entrada más, con `repetida`:
    - `'promo-del-mes'` es una repetición de la promo del mes, que siempre usa los datos actuales (lo resuelven `entradasDelMes` y `pieza()` del calendario);
    - `true` es una copia de otra entrada, que se edita por separado.
  - Lleva un ↻ en la miniatura y el botón "Quitar esta repetición".
  - En Variaciones, `usada()` no cuenta las repeticiones, pero "Rehacer" también las pone al día.
  - Acomodar automático no lleva una repetición al día propuesto de su variación.
  - `piezasDelMes` agrega `-2`, `-3`… al nombre si dos piezas con el mismo slug caen el mismo día.
  - Un elemento de la biblioteca se usa una sola vez por mes desde Contenido o "＋"; para volver a publicarlo se usa Repetir.
- `borrador()` de siempre (Guardar, Descartar, pregunta al salir).
- Probado con puppeteer: los días en Clínica, la cuadrícula de 30 días, las miniaturas, arrastrar a otro día y a la bandeja, Acomodar automático y Guardar.
- **Las variaciones se proponen en los días en que se publica** (`proponerVariaciones` usa `sePublica`):
  - promo de la semana: el primer día de feed de cada semana (menos la de la promo del mes);
  - "¡Aún estás a tiempo!": el día de feed más cercano al 15 que no use otra propuesta;
  - "Últimos días": el último día de feed antes de la cuenta regresiva;
  - cuenta regresiva: los 3 últimos días con historia.

  Noviembre con lunes a sábado: semanas el 9, 16 y 23; el 13; el 25; y el 27, 28 y 30. Las que ya estaban en uso conservan su día hasta que se use Acomodar automático.

## Paso ⑤ Descargar (`#/mes/AAAA-MM/descargar`)
- **"⬇ Generar el mes"** (POST `/api/salida?mes=`) corre `exportar()` de `panel/exportar.ts` en segundo plano. El panel pregunta el avance con GET `/api/salida` (`trabajo` y `piezas`, cada una con su `ruta` y `lista`).
  - Usa las **fotos originales**: no pasa `vista` al motor.
  - Usa el **calendario guardado**: lo que no se guardó en otro paso no sale.
- **Solo dibuja lo que cambió.** Cada imagen tiene su firma en `salida/.firmas.json`, hecha de:
  - sus props;
  - la clínica sin `calendario`;
  - las fechas de sus archivos (foto, antes, después, decoraciones y logos);
  - la fecha del archivo más nuevo de `src/`: si cambia un diseño, se dibuja todo de nuevo.
- **Textos en archivos** (lo pidió el usuario: "en los zip debe ir un txt haciendo referencia a la imagen, para que no se pierda"):
  - junto a cada imagen del feed ya generada, un `.txt` con el mismo nombre (`publicaciones/09-lun_promo-semana-1.txt`), que empieza con "Imagen: <ruta>" y sigue con su texto;
  - en `salida/`, todos juntos en `textos-del-mes.txt`.

  Los escribe `escribirTextos()` al generar y antes de cada ZIP, porque un texto puede cambiar sin volver a dibujar la imagen.
- **Al terminar, quita** (`limpiar()`) los PNG y `.txt` de las carpetas `semana-*` que ya no son del calendario, y las carpetas vacías. Nada más de `salida/` se toca. Escribe `resumen-AAAA-MM.html`.
- **ZIP:** `/api/zip?mes=[&semana=]` trae los PNG y los `.txt`; el del mes, también `textos-del-mes.txt`. Si hay textos sin guardar, el panel pregunta si guardarlos antes (`bajarZip`). Lo arma con el `tar.exe` de Windows (`%SystemRoot%\System32`). El de Git no sabe hacer ZIP, por eso la ruta completa. Se llama `OrthoPlace-2026-11[-semana-1].zip`.
- **Abrir carpeta:** POST `/api/abrir?mes=` abre el Explorador. `explorer.exe` sale con código 1 aunque abra bien. No se prueba con puppeteer porque abre una ventana en el escritorio del usuario.
- **Pantalla:** lista por semana y por día.
  - La miniatura de una imagen ya generada es la imagen final (`/datos/…/salida/…?v=`, con `loading="lazy"`); si falta generar, se dibuja con `miniaturaChica`.
  - Las miniaturas se piden con la lista ya en pantalla. Hubo un error: se pedían antes, el ciclo se cortaba y nunca cargaban.
  - En las pruebas con puppeteer, bajar por la página de a poco: con scroll instantáneo la carga diferida no dispara.
  - Cada imagen con su miniatura, Historia/Feed, "✓ Lista" o "Falta generar", "⬇ PNG" (de `/datos/meses/…/salida/`) y "⬇ ZIP de la semana".
- **Texto para publicar, solo en el feed:** lo arma el servidor (`panel/textos.ts`: `textoAuto` y `textoFeed`) y llega al panel en `/api/salida` (`texto` y `textoAuto` de cada pieza). Así los `.txt` y la pantalla dicen lo mismo, también con `npm run render`. Lo arma con los datos:
  - promos con precios, restricciones, "📲 cta: WhatsApp" y hashtags;
  - tip, testimonio, resultado, recordatorio y anuncio, cada uno con lo suyo.

  Se edita y queda en `entrada.textoFeed` (o `global.textoFeed`), con "📋 Copiar" y "Volver al texto automático".
- **Hashtags:** los fijos de la clínica (`clinica.hashtags`, en Clínica → Textos fijos; sin ellos, `#Nombre`) más los del tipo (`HASHTAGS_TIPO`).
- Cada `PiezaMes` lleva `dia` y `entrada` (su lugar en `cal.entradas`, -1 = la promo del mes), para encontrar su texto.
- Probado con puppeteer: generar (54 en 24 s), generar otra vez (0 dibujadas), editar y guardar un texto, y los ZIP del mes (54 PNG) y de una semana (revisados con `tar -tf`).

## Diseños de la promo del mes
**11-12-2026: diseño Apertura y limpieza.** El usuario borró Impacto, Tarjetas y Protagonista (no iban con la identidad de OrthoPlace; ningún mes guardado los usaba) y pidió quitar el Clásico. El Clásico **no se borró**: `Promos` es el marco (`Lienzo`) de tips y testimonios, el diseño de los meses viejos y `DISENOS_PROMO[0]` (respaldo de `cajaFoto`); solo dejó de ofrecerse (`disenosOfrecidos` de clínica: Apertura, Lateral, Minimal). Un mes con un diseño que ya no se ofrece pasa al primero al abrir Promos del mes (`verPromos`), y `mesNuevo` de clínica trae `PromosApertura`. Lo de abajo sobre Impacto, Tarjetas y Protagonista queda como historia (están en git antes de este cambio).
- **Apertura** (`PromosApertura` + `src/estilos/apertura.tsx`), rehecho sobre la maqueta del usuario (11-12-2026; la primera versión con la foto en un arco no le gustó: "la chica sin estar encerrada"). Quicksand, celeste y negro de la marca, fondo blanco a celeste suave. Arriba a la izquierda la **frase pequeña en oscuro**, el **título** en `tema.intenso` y el bracket del logo (`Brackets`); el **logo a color arriba a la derecha**. Luego el **encabezado enorme, oscuro y en mayúsculas** (en una línea si cabe al 60 % del tamaño máximo; si no, en dos: las variaciones largas). Las promos en tarjetas blancas (la primera en color; sin promos, los `valores` de la clínica), el botón del WhatsApp en pastilla (sin dirección ni letra pequeña: el usuario las quitó). La **persona grande a la derecha, sin marco**: la caja de la foto se sale por la derecha y por abajo, un recorte se ve entero apoyado abajo y se corta en la ola (`Ola`); sin difuminado (el usuario lo quitó). Sin foto, un círculo claro a la derecha. En la historia la caja empieza en y = 760 (en 1000 la modelo quedaba muy abajo). El estilo del contenido usa el mismo fondo, logo a la derecha y ola.
- Arreglo de paso: `cargarFuenteMarca` agregaba la fuente a `document.fonts` al terminar de cargarla, así `document.fonts.ready` podía resolverse antes y `Encajar` medía con otra letra (en Apertura, que es todo Quicksand, el último cuadro del video a veces no quedaba igual a la imagen). Ahora se agrega antes de cargar.

Cada diseño es una plantilla aparte y todas leen los mismos datos de Promos, así que se cambia de diseño sin perder nada. La lista para el panel (nombre, descripción, nota y espacio de la foto) está en `src/plantillas/disenos.ts`. **Para agregar uno:** crear `src/plantillas/PromosX.tsx`, registrarlo en `src/Pieza.tsx` (y en `MARCO_PROPIO` si dibuja su propio fondo) y sumarlo a `DISENOS_PROMO`.
- **Clásico** (`Promos`): el de la fase 1, dentro del `Lienzo`. El encabezado en manuscrita se achica si es largo (también en Tarjetas). Así caben "¡Aún estás a tiempo!" y las demás variaciones.
- **Con una sola promo** (la promo de la semana), todos los diseños la destacan:
  - Clásico: el precio grande arriba y el texto debajo;
  - Lateral: el precio grande en su propia línea;
  - Tarjetas: una tarjeta más grande;
  - Impacto y Minimal: ya la destacan siempre.
- **Lateral** (`PromosLateral`, inspirado en un anuncio de "Imagina"): foto a la derecha que se funde (máscara radial), mes en acento, "PROMOCIONES" en Montserrat Black cursiva que llena el ancho, un ícono de diente por promo y el precio en la misma línea. Abajo, el logo y "Agenda tu cita" con el WhatsApp en grande, y la banda de pagos.
- **Impacto** (`PromosImpacto`, inspirado en "Nueva Sonrisa"): fondo claro con burbujas en `tema.intenso`, título 3D, la **primera promo en grande** a la derecha de la foto y las demás en una tarjeta blanca con el logo a color. Un botón inclinado lleva el WhatsApp. Con una sola promo, la tarjeta muestra la dirección. En el estado, la tarjeta baja hasta el borde de abajo, con las esquinas redondas solo arriba y el texto antes de y = 1670. Antes terminaba en 1670 y se veía flotando muy arriba.
  - El 3D se hace con `text-shadow` (contorno en 16 direcciones y capas hacia abajo). `-webkit-text-stroke` deja rayas dentro de las letras de Montserrat porque sus trazos se cruzan.
- **Tarjetas** (`PromosTarjetas`): la foto ocupa todo el fondo a media luz (máscara con transparencia), con logo, "Promociones" en manuscrita y el mes al centro. Cada promo va en una tarjeta de vidrio en 2 columnas (si quedan impares, la última ocupa las dos), luego el botón "Agenda tu cita" y el pie de siempre (`Footer`).
- **Minimal** (`PromosMinimal`): la foto llena la pieza y abajo se funde con `tema.intenso` (la máscara deja ver un poco la foto). Arriba, el logo pequeño. Abajo a la izquierda:
  - el encabezado en una **etiqueta amarilla** y el mes al lado. En las variaciones es el mensaje ("QUEDAN 2 DÍAS"); antes iba en letra pequeña y el usuario no veía la diferencia;
  - la primera promo en grande (Montserrat ExtraBold, el tamaño se ajusta a la palabra más larga) y su detalle;
  - el precio en una pincelada amarilla (`tema.acento`, SVG) que sale por el borde derecho;
  - las demás promos en letra pequeña ("También: …", cada una sin partirse en dos líneas), luego "* restricciones · pagos" y un botón blanco con el WhatsApp.
- **Protagonista** (`PromosProtagonista`, inspirado en un anuncio de Clínica Cumbre): foto grande arriba, la caja oscura del logo colgada del borde (en el estado baja hasta y = 440 para que el logo quede bajo los 250 px), abajo el azul noche (`noche(tema)`) con una curva (`FondoCurvo`) y la **cinta curva** con el encabezado (`Cinta`: SVG con `textPath`, la letra se ajusta al largo). La primera promo es la protagonista: su nombre (los "+" en azul claro, `conMas`), una píldora con el mes y otra con borde con la frase, el precio enorme con brillo y el ícono de diente, y el detalle entre dos líneas. Las demás promos en letra blanca pequeña ("También: …"). Abajo, el WhatsApp (`BotonWhatsapp`) y restricciones · pagos.
  - La curva empieza en `ARCO` (760 publicación, 1000 estado) y sube 40 px por promo pasadas 3 (hasta 150). Sin foto empieza en `SIN_FOTO` (470 / 700): si no, en el estado quedaba medio fondo vacío.
- Los diseños nuevos dibujan su propio marco (`MARCO_PROPIO` en `Pieza.tsx`) y reutilizan `FotoEncuadrada` y `Decoraciones` de `Lienzo.tsx`. Con `fotoEstilo: 'recorte'`, el PNG se ve entero dentro del espacio de la foto, apoyado abajo.
- `tema.intenso` es el color fuerte de cada tema y sirve para los fondos claros. En `marca` es el color principal de la clínica.
- Todos pasan `npm run revisar` (8 casos × 2 formatos) sin problemas.

## Videos (`src/video/`, Variaciones del panel)
- **La imagen no cambia.** `Video` (`src/video/Video.tsx`) es la misma `Pieza` dentro del contexto `EnVideo`. Fuera de ese contexto, `<Parte>` devuelve el elemento tal cual y `useFotoVideo()` da zoom 1, así que el PNG sale igual. Se comprobó con las 54 piezas de noviembre (solo cambia el ruido de la foto de 60 MP, ver "Detalles conocidos") y con `npm run revisar`.
- **`<Parte papel="…">`** (`src/video/animacion.tsx`) envuelve un solo elemento del diseño. Le agrega el estilo animado con `cloneElement`, sin otro `div`, así no se mueve el diseño.
  - Solo toca `opacity`, `transform` y `clip-path`, que no mueven a los demás elementos. Al terminar de entrar no deja nada puesto (ni décimas de píxel), así que el último cuadro es igual a la imagen.
  - Pone `data-parte` en el elemento y una fila con su nombre en la línea de tiempo del estudio. `Internals.addSequenceStackTraces(Parte)` hace que cada parte tenga su propia fila; si no, el estudio las junta en "Logo +8" porque salen de la misma línea de código. Es una API interna, marcada con `ponytail:`.
- **Las partes de siempre** (`PAPELES`, lo pidió el usuario): todos los diseños se mueven con el mismo ritmo, el de `CONTEXTO_VIDEOS.md`.

  | papel | entra | cómo | después |
  |---|---|---|---|
  | `logo` | 0.3 s | aparece | — |
  | `encabezado` | 0.7 | rebote | salta a los 5 y 9 s |
  | `mes` | 1.0 | aparece | — |
  | `promo` (la que se destaca) | 1.3 | sube | — |
  | `detalle` | 1.8 | sube | — |
  | `fondoPrecio` (pincelada, etiqueta) | 2.3 | se pinta | late a los 6 y 10 s |
  | `precio` | 2.6 | rebote | — |
  | `lista` (con `fila={i}`) | 3.0 + 0.25 × fila | sube | — |
  | `pie` (restricciones, pagos) | 3.2 | aparece | — |
  | `boton` | 3.6 | sube | salta a los 7.5 y 11 s |

  `como`: `sube` (70 px con resorte), `aparece`, `rebote` (crece del 70 %) o `pinta` (se descubre de izquierda a derecha).

  Un diseño puede no tener alguna parte, o tener otras: `<Parte nombre="Cinta" en={0.9} como="pinta">`. También puede cambiarle algo a una de siempre: `<Parte papel="boton" saltos={[8]}>`. Lo que dure una parte tiene que terminar antes de los 11.5 s.
- **La foto** (`FotoEncuadrada`, todos los diseños): aparece y se aleja de 112 % a 100 %. Un diseño sin partes sale con solo eso.
- **Resaltar** dura 12 s (`DURACION_RESALTAR`). Los 6 diseños tienen sus partes. Minimal tiene sus partes: logo, encabezado (la etiqueta amarilla), mes, promo, detalle, fondoPrecio (la pincelada), precio, pie y botón. Al pasar a `PAPELES`, su video quedó igual: mismos segundos. Comparando los 360 cuadros, solo cambian los bordes del texto cuando una parte termina de entrar, porque antes quedaban décimas de píxel.
  - **Impacto:** encabezado (3D), mes, "Frase" (1.15 s), promo, detalle, precio, botón (la inclinación `skewX` se queda: `<Parte>` pone su movimiento antes del `transform` del elemento y multiplica su `opacity`), "Tarjeta" (la blanca, 2.8 s, sube), la lista ("También este mes" es la fila 0), y dentro de la tarjeta el logo (3 s, rebote), las restricciones, los pagos y la dirección (pie). Las 16 imágenes de `npm run revisar` salieron iguales a las de antes (0 píxeles distintos).
  - **Lista como lo principal** (Clásico, Lateral, Tarjetas: no destacan una promo): con varias promos, cada fila o tarjeta entra desde el segundo de la promo principal (`en={1.3 + i * 0.25}`, papel `lista`); con una sola, esa fila es la `promo`, con su `precio` (rebote) y su `detalle`.
  - **Clásico:** la parte del logo está en `Header`, la del pie (Contacto y Pagos) en `Footer` (también la usa Tarjetas) y la de "Agenda tu cita", los valores y el botón ESCRÍBENOS en `Agenda`. Fuera de un video no hacen nada, así que el contenido que usa el `Lienzo` no cambia.
  - **Protagonista:** la cinta es el `encabezado` y se pinta (`como="pinta"`); `CajaLogo` y `BotonWhatsapp` llevan su parte adentro (los comparte el estilo del contenido); las píldoras son el `mes` (1.6 s) y el detalle va a los 2.9 s, después del precio.
  - Se comprobó que las imágenes no cambian: las 16 piezas de `npm run revisar` de cada diseño, iguales antes y después (0 píxeles distintos).
- **Revisión del video** (`npm run revisar`, `revisarVideo` en `scripts/revisar-diseno.ts`). Por cada caso y formato:
  - **el último cuadro tiene que ser igual a la imagen** (`motor.comparar`: cuenta los píxeles con más de 16 de diferencia por canal, en Edge);
  - en el primer cuadro no se ve ningún texto (`RevisionVideo`: cada texto con opacidad > 0.05 avisa "le falta su `<Parte>`");
  - cada parte llega a su elemento (`data-parte`; si envuelve un componente que no pasa `style`, avisa).

  Un diseño sin partes da solo el aviso "⚠ el video no tiene partes animadas", sin fallar. La hoja enlaza el primer y el último cuadro de cada pieza.

  Se comprobó que detecta las tres fallas: dañando Minimal a propósito salieron 48 de 48. Los cuadros se dibujan con `renderStill` (`motor.dibujar(props, {cuadro})`).

  En el MP4 de verdad (`renderMedia`), la sombra del logo sale hasta 55/255 distinta en sus bordes, porque Chrome lo procesa distinto después de animarlo. No es un descuadre, y la compresión cambia más que eso.

  Todos los diseños: ~2 min.
- **Dónde se guardan:**
  - el video, en `salida/videos/<slug>_<modo>_<formato>.mp4`;
  - su firma, en `salida/videos/videos.json` (`VideoGuardado`: `firmaDe` sin la versión de las plantillas). Un video queda viejo solo si cambian los datos de su pieza, la clínica o sus archivos. Si la pieza cambia de día, el video la sigue.
  - `limpiar()` no toca `salida/videos`.
- **En ⑤ Descargar y en el ZIP:** `piezasDeSalida` da `videos` (solo los que están al día). `copiarVideos()` los pone junto a su imagen (`09-lun_promo-semana-1_resaltar.mp4`) al generar el mes y antes de cada ZIP, y `limpiar()` quita las copias viejas.
- **API:**
  - GET `/api/videos?mes=` → `{trabajo, videos: [{slug, formato, modo, archivo, fecha, alDia, estudio}]}`;
  - POST `/api/videos?mes=` con `{slug, formato, modo}` hace el video con el **calendario guardado**. Va uno a la vez (409 si hay otro) y el panel pregunta cómo va cada segundo;
  - POST `/api/estudio` arranca `npm run estudio -- --no-open` si nada responde en el 3100 y devuelve la dirección.

  El nombre en el estudio sale de `idVideo()` (`src/lib/calendario.ts`): `2026-11-09-promo-semana-1-resaltar-estado`. `piezaDeVideo()` dice de qué pieza sale; lo usan el estudio y el servidor.
- **Panel → Variaciones:**
  - debajo de la vista previa: "⬇ Descargar PNG" y "🎬 Generar video"; debajo, **"Sus N videos"**: cada video de la pieza en su fila, con su nombre (`nombreVideo`: "Historia 9:16 · Guion completo"), "Al día ✓" o "⚠ De antes de los cambios", y "▶ Ver" (o "🎬 Rehacer"; abre el modal en ese formato y tipo), "⬇ MP4" y 🗑 (la pregunta nombra el video). Lo pidió el usuario: con varios videos no se sabía cuál se borraba ni cuáles había con "Video al día ✓" o "⚠ Video de antes de los cambios";
  - la tarjeta lleva "▶ Video";
  - **el modal** (`abrirVideo`) tiene:
    - el tamaño (los formatos en que sale la pieza);
    - el tipo (Guion completo, desactivado: "Próximamente");
    - la calidad (1080);
    - el avance;
    - el video a la derecha, con Descargar MP4, "🗑 Borrar video" (DELETE `/api/videos?mes=&archivo=`, `guardarVideo(mes, archivo, null)`; lo pidió el usuario) y "Abrir en el estudio ↗" (`abrirEstudio`: abre la pestaña enseguida para que el navegador no la bloquee).
  - Con cambios sin guardar, pregunta si guardar antes, porque el video sale de lo guardado.
- `servirArchivo` sirve rangos HTTP (206), así se puede adelantar el video.
- Probado con puppeteer (panel de prueba en el 3001):
  - Generar, el avance, el video a 1080×1920 y 12 s que se reproduce solo, la fila y el ▶ de la tarjeta;
  - ⑤ con ⬇ MP4;
  - el ZIP de la semana con el MP4 junto al PNG;
  - Abrir en el estudio y la línea de tiempo con las 10 partes;
  - que el video quede viejo al cambiar el encabezado y siga a la pieza al cambiar el día.

  Después se borró el video de prueba: el primero lo genera el usuario.

## Guion completo (`src/video/Guion.tsx`)
Un comercial corto por escenas, armado solo con los datos de la pieza y con las piezas del **estilo** de su diseño (`estiloDe(estilo ?? plantilla)`): el `Marco` pone el fondo, la foto (que se aleja), el logo y el pie; las escenas se apilan en su columna (un `div` con flex: 1, así el `Encajar` del Marco no achica nada) y cada una tiene su propio `Encajar`.
- Se pide con `modo: 'guion'` en las props del video (`PiezaProps.modo`; `cuenta` = los días que quedan). `Video` lo dibuja en vez de la pieza, y `duracionVideo()` da la duración (la composición `Video` la toma con `calculateMetadata`). Por eso el motor ya no guarda la composición del video: la elige en cada cuadro.
- **Escenas** (`escenasDe`), según cuántas promos hay:
  - 0 promos: gancho → cierre (10 s);
  - 1: gancho (2.5 s) → la promo (5) → el precio (4) → cierre (3.5);
  - 2 o más: gancho (2.5) → lista (6) → promo estrella (3.5) → cierre (3); la lista muestra hasta 4 (`MAX_LISTA`) y "+ N promociones más", entra fila por fila y luego cada una se ilumina por turnos;
  - cuenta regresiva (`cuenta`): el número ("Quedan 2 días", o "¡Último día!") → promo estrella → cierre (10 s).
- La promo estrella es la primera. "Desde $X" se descartó: con "10 %" o "CERO PRIMA" engaña.
- Cada escena aparece en 8 cuadros y se va en los últimos 9 (el primer y el último cuadro quedan sin texto: empata en bucle). Sus elementos entran con `<Parte>` (segundos desde que empieza la escena).
- Textos largos: el precio grande va en una sola línea (`tamPrecio`); en la lista, un precio en texto se parte por palabras; un nombre largo en el `Resalte` se achica (`Achicar`).
- Sin "Agenda tu cita": el cierre dice "Te esperamos" y la dirección (el pie del Marco no cambia).
- **En el panel:** el tipo "Guion completo" de la ventana del video (`MODOS_VIDEO` = resaltar y guion). Se guarda como `<slug>_guion_<formato>.mp4` y sale en ⑤ y en el ZIP como `…_guion.mp4`. `propsDeVideo(cal, p, modo)` (`src/lib/calendario.ts`) arma las props: `modo` y, en una variación `quedan-N`, `cuenta: N`; lo usan el servidor y el estudio. La ventana abre en el tipo del video que ya tiene la pieza.
- **El marco queda fijo** en el guion: va dentro de `SinPartes` (`src/video/animacion.tsx`), así sus `<Parte>` de "Resaltar" (el logo, el botón, el pie) no se animan; las escenas vuelven a `SinPartes = false`. La foto sí se aleja. Antes, el botón de Protagonista y el pie del Clásico entraban a los 3.6 s y en la primera escena quedaban fuera de lugar.
- `Marco` acepta `lleno` (lo de adentro ocupa toda la columna). Solo lo usa el Clásico: su caja no crecía y las escenas quedaban sin espacio. Sin `lleno` no cambia nada (el contenido del mes sale igual).
- Una variación usa el estilo de **su** diseño (`plantilla` si empieza con `Promos`), no el del mes.
- **Las escenas y sus textos** están en `src/video/escenas.ts` (sin React ni fuentes, así lo usa el servidor): `escenasDe`, `cuadrosDe`, `duracionGuion`, `FPS` y `camposDe(datos, clinica, cuenta)`, que da los textos de cada escena con su valor automático (clave `escena.texto`: `gancho.titulo`, `estrella.etiqueta`, `cierre.titulo`…). `textosGuion()` junta lo automático con lo que cambió el usuario. `leerPromos` pasó a `src/lib/promos.ts` (Promos.tsx lo reexporta).
- **Editor de textos** (ventana del video, con "Guion completo"): `✎ Textos del video` **plegado**, con una línea de lo que dirá el video. Abierto, cada escena con su miniatura (el cuadro de esa escena, POST `/api/vista` con `cuadro`, `modo`, `cuenta` y `guion`) y sus campos. Solo los textos: las escenas no cambian. No se editan el teléfono, la dirección, las restricciones ni las promos de la lista.
  - Lo cambiado queda en `entrada.guion` (solo lo que difiere del automático; `""` = ese texto no sale) y entra en "Guardar cambios" de Variaciones (el editor recibe `guion: {entrada, cuenta, pieza(), cambio()}`). "Volver al automático" lo borra.
  - POST `/api/guion` `{datos, cuenta}` → las escenas con su `cuadro` (el de la miniatura) y sus `campos`.
  - `firmaVideo(cal, p, clinica, modo)`: en el guion lleva también sus textos, así cambiarlos deja viejo solo ese video (sin textos cambiados, la firma es la de antes). `propsDeVideo` pasa `guion` al video.
  - Si cambia la promo del mes, los textos escritos se quedan y los automáticos se ponen al día.
  - Probado con puppeteer (abrir plegado, escenas y miniaturas, escribir y que cambie la miniatura, el contador, guardar en el archivo, volver al automático) y `npm run revisar-guion -- todos` con dos casos de textos largos escritos a mano.
- Probado: un guion de "Quedan 2 días" desde la API del panel (10 s, toma los 2 días de la variación) y borrado después.
- Probado con Impacto: la hoja sin problemas y mirada a ojo (13 casos × 2 formatos), y un MP4 de 15 s de "¡Aún estás a tiempo!" (~100 s con la foto de 60 MP). No hay casos con recorte: la biblioteca no tiene ningún PNG sin fondo.

## Reglas de contenido (acordadas con el usuario)
- Estados en los días de publicación de la clínica (Clínica → Días de publicación; OrthoPlace: de lunes a sábado), y pueden ser varios por día. El feed, lunes, miércoles y viernes.
- Mezcla: ~30 % promos, ~30 % tips, ~20 % casos y testimonios, ~20 % recordatorios, fechas especiales y la clínica.
- Claude llena el calendario y el usuario lo revisa antes de renderizar.
- Fotos de pacientes: si la clínica tiene la foto, ya tiene la autorización del paciente. El sistema no pide consentimiento (decisión del usuario).
- Los testimonios son comentarios reales de pacientes: Claude no los inventa.
- Descartado: la casilla de consentimiento.

## 15-12-2026 · Narrador de Video con clips con ElevenLabs y Claude

- **Conexión con ElevenLabs** (`#/elevenlabs`) permite guardar y probar la clave, escuchar voces y elegir
  la voz por defecto y el modelo para todas las empresas de la PC. Solo se configura desde la computadora.
  `elevenlabs.local.json` queda fuera de Git. La variable `ELEVENLABS_API_KEY` tiene prioridad.
- El servidor vuelve a leer la configuración en cada uso. Guarda la lista de voces diez minutos. Si el video
  tiene una voz antigua, usa la predeterminada o la primera disponible. Sin clave, avisa y genera el video sin voz.
- El modelo inicial es `eleven_multilingual_v2`, con opción de usar `eleven_v4`. Cada frase se genera en orden
  como WAV de 24 kHz. La ruta es `<empresa>/narraciones/<sha1(el|modelo|idVoz|texto)>.wav`. Repetir una frase
  con la misma voz y modelo reutiliza el archivo. Se conserva la duración real para programar el video.
- **Sugerir narración** usa `preguntarAClaude` de `panel/llenar.ts` con las instrucciones del rubro y de cada escena.

## 18-12-2026 · Mezcla: EQ, reverb común y pistas sin silencio al final

- La voz y la música no "pegaban". Medido en una prueba: la pista de ElevenLabs sonaba más fuerte que la voz y
  ocupaba las mismas frecuencias. `mezclaVideo` ya igualaba niveles y bajaba la música al hablar; ahora además
  baja 5 dB la música en 2.5 kHz, quita los graves (< 80 Hz) de las voces y aplica una reverb Schroeder corta
  (10 %) a toda la mezcla. El FFmpeg de Remotion no trae ecualizador ni reverb: se hacen en JS sobre las muestras.
- ElevenLabs terminaba las pistas 3–5 s antes de lo pedido y dejaba silencio. Se piden 5 s de sobra, que la mezcla
  corta (`-t duracion`) con su fundido final. El hash del nombre usa el pedido sin la sobra.
- Lo mismo se hizo en el proyecto RemotionVid (`audio/mezcla.mjs`).
