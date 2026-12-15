# Plan: el narrador pasa de Chatterbox a ElevenLabs

**Para:** Astra (Codex). Lee también `CLAUDE.md` (las reglas del proyecto). Al terminar, Claude y German revisan.

## Por qué
Hoy la voz del narrador de "🎬 Video con clips" se genera con **Chatterbox**, un modelo local de ~5.5 GB que solo está
en la PC de escritorio (`chatterbox.local.json` apunta a `Estados-Software-Clips/herramientas/chatterbox`). En la laptop
no hay voz. Se reemplaza por la **API de ElevenLabs** con la cuenta de German: funciona en cualquier PC con internet y
la clave puesta.

De paso, **"✨ Sugerir narración"** (las frases del narrador) deja **DeepSeek por OmniRoute** (ya no se usa en este
proyecto) y pasa a **Claude**, igual que "✨ Llenar el mes". Ver el punto 5.

## En resumen, lo que se hace
1. Se **borra del código** todo lo de Chatterbox y de OmniRoute/DeepSeek (puntos 2 y 5).
2. La voz se genera con ElevenLabs (punto 2).
3. Una **pantalla nueva "Conexión con ElevenLabs"** en el menú del panel, como "Conexión con Meta" (punto 4).
4. Las frases sugeridas las escribe Claude (punto 5).
5. Al final, Claude borra la instalación de Chatterbox y los audios viejos de prueba (punto "La revisión").

## Qué NO cambia
- El video (`src/clips/VideoClips.tsx`, `programarNarracion`, `revisarNarracion` en `src/clips/guias.ts`) sigue
  recibiendo un **WAV** por frase en `<empresa>/narraciones/<hash>.wav` con su `audioSeg`. No se toca.
- La música (`panel/musica.ts`) no se toca.
- Los datos de cada video (`datos.voz`, `clips[x].narracion`, `cierreNarracion`) mantienen su forma.
- **No tocar** `empresas/` ni `datos/`: hay cambios del usuario sin guardar en git.

## Datos de la API (confirmados en la documentación el 15-12-2026)
- Clave: encabezado `xi-api-key: <clave>`.
- Voz: `POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=wav_24000`
  cuerpo `{"text": "...", "model_id": "eleven_multilingual_v2"}`. Responde el audio (binario).
  `wav_24000` no pide plan Pro (solo 44.1 kHz lo pide). No mandar `language_code` (multilingual_v2 no lo usa).
- Voces de la cuenta: `GET https://api.elevenlabs.io/v2/voices?page_size=100` →
  `{voices: [{voice_id, name, category, labels}], has_more, next_page_token}`. Pedir páginas mientras `has_more`
  (con `next_page_token`).
- Lo que queda del mes: `GET https://api.elevenlabs.io/v1/user/subscription` → quedan `character_limit - character_count`.
- Errores: cuerpo `{"detail": {"type", "code", "message"}}`.
  401 = clave mala o sin clave · 402 = sin créditos · 429 = demasiados pedidos (`rate_limit_exceeded`,
  `concurrent_limit_exceeded`, `system_busy`) · 404 `voice_not_found` · 400 o 422 = texto o parámetros malos · 5xx = falla de ElevenLabs.

## Diseño

### 1. La clave: una por PC, fuera de git
- Archivo `elevenlabs.local.json` en la raíz del proyecto: `{"apiKey": "...", "modelo": "eleven_multilingual_v2", "vozDefecto": "<voice_id>"}`.
  `modelo` y `vozDefecto` son opcionales. La variable de entorno `ELEVENLABS_API_KEY`, si existe, gana sobre el archivo.
- Leerlo **en cada uso** (no una vez al arrancar): así, al pegar la clave en el panel, funciona sin reiniciar.
- Escribirlo como el resto del proyecto: a un `.tmp` y renombrar.
- `.gitignore`: cambiar la línea `chatterbox.local.json` por `elevenlabs.local.json`.
- **La clave nunca vuelve completa al panel**: solo `{puesta: true, final: "últimos 4"}` (igual que `panel/meta.ts`,
  `paraElPanel`). Nunca se escribe en un log ni en un mensaje de error.

### 2. `panel/narracion.ts`: reemplazar Chatterbox
Borrar todo lo de Chatterbox: `carpetaChatterbox`, `CHATTERBOX`, `VOCES_DIR`, `PYTHON`, `SERVIDOR_CB`, el proceso
(`arrancarChatterbox`, `pedirChatterbox`, la fila, el apagado tras 10 min, `cerrarChatterbox`, `process.on('exit')`) y
los imports que queden sin uso (`readline`, `spawn`). Actualizar el comentario de arriba del archivo.

En su lugar (nombres sugeridos, en español como el resto):
- `leerConfigVoz()`: lee la clave, el modelo (por defecto `eleven_multilingual_v2`) y `vozDefecto`.
- `narradorDisponible()` (reemplaza a `chatterboxDisponible`, misma forma `{ok: true} | {ok: false; motivo}`):
  ok si hay clave. Motivo sin clave: `"Falta la clave de ElevenLabs en esta PC: pégala en 3 · Narrador."`
- `vocesDisponibles()`: **pasa a ser async**. Pide todas las páginas de `/v2/voices` y devuelve `{id, nombre}[]`
  (`id` = `voice_id`, `nombre` = `name`). Guarda la lista **10 min en memoria** (no pedirla en cada frase). Sin clave: `[]`.
- `elegirVoz(pedida, voces, vozDefecto)`: **función pura** (para la prueba). Si `pedida` está en `voces`, esa; si no,
  `vozDefecto` si está en `voces`; si no, la primera de `voces`; si la lista está vacía, error claro. Así un `datos.voz`
  viejo de Chatterbox (`'neutra'`, `'cb:…'`, `'mexico-2'`) cae solo a la voz por defecto. Quitar `VOZ_DEFECTO = 'neutra'`.
- `asegurarNarracion(texto, voz)`: igual que hoy en lo que devuelve (`{ruta, segundos, cabe: true}`), pero:
  - caché: `ruta = narraciones/${sha1(`el|${modelo}|${idVoz}|${texto}`)}.wav`. El prefijo `el|` y el modelo evitan
    reusar los WAV viejos de Chatterbox y que un cambio de modelo devuelva la voz anterior. **Si el archivo existe, no se
    llama a la API** (cada llamada gasta créditos de German).
  - si no existe: `POST` a la API, escribir `<archivo>.tmp` y renombrar (nunca dejar un WAV a medias).
  - si la respuesta no es 200: lanzar `Error` con `mensajeErrorVoz(status, cuerpo)`.
- `mensajeErrorVoz(status, cuerpo)`: **función pura**, mensajes en español simple:
  401 → "La clave de ElevenLabs no es válida."; 402 → "Ya no quedan créditos en ElevenLabs este mes.";
  429 → "ElevenLabs está ocupado: inténtalo en un momento."; 404 → "Esa voz ya no está en tu cuenta de ElevenLabs.";
  400/422 → "ElevenLabs no aceptó el texto: " + `detail.message`; otro → "ElevenLabs falló (código N)."
  Sin internet (el `fetch` lanza) → "No hay conexión con ElevenLabs."
- `duracionWav(archivo)`: se queda. **Agregar un respaldo:** si el tamaño del bloque `data` del encabezado es 0,
  `0xFFFFFFFF` o mayor que lo que queda del archivo (pasa con audio que se transmite por partes), usar
  `b.length - (data + 8)` como tamaño. Exportarla para la prueba.
- `narracionesDe(datos, avance)`: igual que hoy (las frases una por una, en orden: el plan gratuito limita los pedidos
  a la vez). Resolver la voz **una vez** al inicio (`vocesDisponibles` + `elegirVoz`).
- `vozDe` se reemplaza por `elegirVoz`. Revisar con `grep` que nadie más lo importe.
- `estadoVoz()`: para el panel, `{puesta, final, modelo, vozDefecto, quedan?}`. `quedan` sale de `/v1/user/subscription`
  (si falla, se omite; no es un error).
- `guardarClaveVoz({apiKey?, vozDefecto?})`: une con lo guardado; `apiKey` que no viene se queda, `""` la borra.

### 3. `panel/servidor.ts`
- Import: `narradorDisponible` en vez de `chatterboxDisponible` (línea ~28) y en la grabación del video (~518): se
  queda la lógica "sin narrador y con frases → se hace sin voz con aviso"; el aviso pasa a
  `'Se hizo sin voz: falta la clave de ElevenLabs en esta PC.'`
- `GET /api/voces`: `{voces: await vocesDisponibles(), disponible, motivo?}`. Si la API falla al listar, responder
  `disponible: false` con el mensaje de `mensajeErrorVoz` (el panel desactiva la voz sin romper lo demás).
- `POST /api/narracion`: igual; quitar el `'neutra'` por defecto (sin `voz` → `elegirVoz` decide). Si lanza, responder
  400 con el mensaje (hoy un error aquí ¿cómo se responde? revisar y mantener el mismo estilo que el resto del servidor).
- **Nuevo** `GET /api/elevenlabs` → `estadoVoz()`; `PUT /api/elevenlabs` → `guardarClaveVoz` y vaciar la caché de
  voces; `POST /api/elevenlabs/probar` → prueba la clave (`/v1/user/subscription`) y responde `{ok, plan, quedan}` o
  `{ok: false, error}` con `mensajeErrorVoz`. **Solo desde esta PC**: copiar el chequeo `deEstaPC(req)` de `/api/meta`
  (línea ~222): lleva la clave, no se lee ni se escribe desde el wifi (`npm run telefono`).
- Servir el archivo nuevo `panel/elevenlabs.js` como se sirve `meta.js` (línea ~638).

### 4. Panel
**4a. Pantalla nueva "Conexión con ElevenLabs"** (`panel/elevenlabs.js`, `#/elevenlabs`). Copiar el modelo de
`panel/meta.js`: se agrega sola al menú (`rutas.push(...)` y el enlace en `header nav`), y se carga con un `<script>`
en `panel/index.html` junto a `meta.js` (línea ~3477). Lo que tiene:
- Estado arriba: "✅ Conectado · clave …abcd · plan Creator · quedan 8 450 caracteres este mes", o
  "Sin conectar: pega tu clave de ElevenLabs" (con un enlace a https://elevenlabs.io/app/settings/api-keys).
- Campo tipo contraseña **Clave de ElevenLabs** (vacío; si ya hay una, el texto de ayuda dice "Déjalo vacío para
  conservar la clave actual") y un botón **Quitar clave** (manda `apiKey: ""`, con `confirm`).
- **Voz por defecto**: lista con las voces de la cuenta (de `/api/voces`) y "▶ Escuchar" (usa `/api/narracion` con
  el texto `videoClipsPruebaVoz` del rubro, como "▶ Probar voz"). Es la que usan los videos sin voz elegida.
- **Modelo**: lista con `eleven_multilingual_v2` (por defecto, "Recomendado para español") y `eleven_v4` ("Mejor
  calidad, gasta más"). Se guarda en `modelo`.
- Botones **Guardar** y **Probar conexión**. Sigue la regla del panel: nada se guarda solo, y si hay cambios sin
  guardar, preguntar "¿Desea guardar los cambios?" al salir (ver cómo lo hace `meta.js`).
- Se ve igual en cualquier empresa: la clave es de la PC, no de la empresa. Desde el teléfono: "Solo desde la computadora".

**4b. `panel/clips.js`, sección "3 · Narrador"**
- La lista de voces sale de `/api/voces` como hoy; quitar `'neutra'` y el espejo viejo de `vozDe` (línea ~80): si
  `d.voz` no está en la lista, mostrar seleccionada la `vozDefecto` (o la primera).
- **Sin clave** (`disponible: false`): el motivo y un enlace **"Conectar ElevenLabs →"** a `#/elevenlabs`. Los botones de
  voz desactivados, con el motivo en su `title` (hoy dicen "El narrador no está instalado en esta PC").
- **Con clave**: junto a "▶ Probar voz", una línea chica: `ElevenLabs · quedan 8 450 caracteres este mes` (de
  `GET /api/elevenlabs`; si no hay `quedan`, no mostrar la línea).
- Quitar "Chatterbox" y "DeepSeek" de todo lo que ve el usuario (`grep -n -i "chatterbox\|deepseek" panel/`), por ejemplo
  los `title` y el `confirm` de las líneas ~482, 502, 523 y 767: dicen "Claude".
- Recordar: `panel/*.js` se recarga con F5; `panel/*.ts` necesita reiniciar `npm run dev`.

### 5. "✨ Sugerir narración" con Claude (adiós OmniRoute y DeepSeek)
- En `panel/narracion.ts`, `sugerirNarracion`: borrar `OMNIRUTE`, el `fetch` a OmniRoute y el modelo `ds/deepseek-v4-flash`.
  En su lugar, usar **`preguntarAClaude(prompt)`** de `panel/llenar.ts` (ya existe: `claude -p` liviano con Sonnet, sin
  herramientas). Como `preguntarAClaude` recibe un solo texto, juntar `sistema` y `usuario` en un prompt (primero el sistema).
- Se quedan igual: el prompt (`narradorSistema` del rubro, las escenas, el máximo de palabras), `extraerJson` y la salida.
- Mensajes de error: si falla Claude → `"No se pudo pedir la narración a Claude: <motivo>"`; si no es JSON →
  `"Claude no respondió un JSON válido: inténtalo de nuevo"`. Nada que diga OmniRoute ni DeepSeek.
- Comentarios del archivo y de `src/clips/guias.ts:65` ("lo sugiere DeepSeek") → Claude.
- Revisar con `grep -rn -i "omniroute\|deepseek\|20128" panel src scripts` que no quede nada.

### 6. Otros archivos
- `src/clips/guias.ts`: comentarios de `Voz` (líneas ~59-61 y ~79): "el `voice_id` de una voz de la cuenta de ElevenLabs".
- `panel/archivos.ts:21`: comentario `(Chatterbox)` → `(ElevenLabs)`.
- `README.md` (líneas ~40-41) y `docs/HISTORIA.md`: explicar la voz nueva (dónde va la clave, el modelo, la caché).
  En HISTORIA, agregar una entrada nueva con la fecha; no reescribir las viejas.
- **No tocar `CLAUDE.md`**: lo actualiza Claude en la revisión (se quita la sección "No borrar" de Chatterbox).

### 7. Prueba: `panel/narracion.test.ts` (nueva)
Mismo estilo que `panel/llenar.test.ts` (`node:assert`, se corre con `npx tsx panel/narracion.test.ts`). Solo las
funciones puras, **sin llamar a la API de verdad**:
- `elegirVoz`: la pedida si existe; un id viejo (`'neutra'`, `'cb:mexico-2'`) cae a `vozDefecto`; sin `vozDefecto`,
  a la primera; lista vacía → error.
- `mensajeErrorVoz`: 401, 402, 429, 404, 422 con `detail.message`, 500.
- `duracionWav`: un WAV armado en la prueba (24 000 Hz, mono, 16 bits, 1 s de silencio) da 1; el mismo con el tamaño
  de `data` en `0xFFFFFFFF` también da 1. Escribirlo en `os.tmpdir()` y borrarlo al final.
Si `narracion.ts` importa `./motor` y eso hace imposible la prueba, mover las funciones puras a `panel/voz.ts` (sin
imports pesados) y que `narracion.ts` las use.

## Cómo entregar
- **Astra no corre** `tsx`, `tsc` ni `npm run revisar` (su sandbox no ejecuta esbuild): los corre Claude en la revisión.
- **Sin commit**: Claude y German revisan primero; después se hace un commit.
- Al terminar, dejar al final de este archivo una sección **"Hecho por Astra"**: los archivos tocados, lo que no se
  pudo hacer y las dudas.

## La revisión (Claude y German)
1. `npx tsc -p .`, `npx tsx panel/narracion.test.ts`, `npx tsx src/video/musica-video.test.ts` y las de `src/clips/`.
2. `npm run dev -- --sin-abrir` + puppeteer: la pantalla "Conexión con ElevenLabs" sin clave y con clave; "Probar
   conexión"; en "3 · Narrador" el enlace sin clave, y con clave la lista de voces y "▶ Probar voz" suena. Mirar que
   `/api/elevenlabs` no devuelva la clave completa.
3. "✨ Sugerir narración" escribe las frases con Claude.
4. Un video de clips corto con 2-3 frases; mirar que la voz no se corte y que una segunda generación no gaste créditos (caché).
5. Probar en la laptop (la razón del cambio).
6. **Limpieza (la hace Claude; German ya la aprobó: Chatterbox y los audios eran de prueba):**
   - borrar `chatterbox.local.json` (raíz del proyecto);
   - borrar los WAV viejos de `empresas/*/narraciones/` (hoy 4 archivos en `orthoplace`);
   - borrar la instalación de Chatterbox (`C:/Users/gkpac/Desktop/Proyectos/Estados-Software-Clips/herramientas/chatterbox`,
     ~5.5 GB, o la carpeta `Estados-Software-Clips` completa si German lo confirma: tiene además otro proyecto viejo);
   - quitar de `CLAUDE.md`, `README.md` y `docs/HISTORIA.md` la advertencia "No borrar Estados-Software-Clips";
   - commit.

## Hecho por Astra

15-12-2026. Implementé la conexión con ElevenLabs, la configuración local compartida, las voces paginadas,
el saldo, la caché WAV por empresa y las sugerencias con Claude. Los pedidos simultáneos de una misma frase
comparten la generación. Quitar la clave requiere confirmar y guardar. Si la clave viene del entorno, el panel
lo indica y permite seguir modificando la voz y el modelo.

- Servidor y pruebas en `panel/narracion.ts`, `panel/voz.ts` (funciones sin el motor), `panel/narracion.test.ts`,
  `panel/servidor.ts` y `panel/archivos.ts`.
- Interfaz en `panel/elevenlabs.js`, `panel/index.html` y `panel/clips.js`. Comentarios en `src/clips/guias.ts`.
- Configuración y documentación en `.gitignore`, `README.md`, `docs/HISTORIA.md` y este plan.
- Pasaron las pruebas puras con Node 22 quitando los tipos en memoria. Con respuestas simuladas comprobé
  paginación, selección de voz, saldo, ocultación de la clave, caché, cambio de modelo y sugerencias.
  En Edge con Puppeteer y API simulada comprobé guardar, probar y quitar la clave, el mensaje del teléfono
  y el narrador con y sin voces. Sin consumo de créditos.
- Pendiente para Claude y German la revisión indicada arriba, incluidas las pruebas de tipos, los servicios
  reales, el audio del video y la laptop. No ejecuté `tsx`, `tsc` ni `npm run revisar`. Sin commit ni limpieza.
  No modifiqué `CLAUDE.md`, `datos/` ni `empresas/`. Al actualizar `.gitignore`, `chatterbox.local.json` quedó
  sin seguimiento. No incluirlo en el commit.
- Sin dudas de implementación. Para ver los cambios hay que reiniciar `npm run dev` y recargar el panel.
