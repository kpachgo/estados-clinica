# Videos promocionales verticales (Remotion)

Videos verticales 1080×1920 a 30 fps, para estados, reels y pantallas. El usuario escribe en español: responder en español.
Si se aprueba una regla nueva, se escribe en este archivo (CLAUDE.md), que se comparte por git entre PC y laptop.

> Datos de marca a reemplazar en este proyecto: nombre de la marca, teléfono, texto del botón (ej. "WhatsApp"), colores y fuente.
> Lo demás (flujo, tiempos, animaciones, render) se mantiene igual.

## Flujo para un video nuevo

1. Primero `git fetch` y `git pull`: el usuario trabaja desde dos máquinas.
2. El usuario manda el texto de la promoción. Proponer el plan escena por escena (textos, duraciones, componentes de `estilo.tsx`, fotos) **sin escribir código**. Cambiar algo ya construido es tiempo perdido: los cambios se discuten en el plan.
3. Cuando diga "trabaja en X", hacerlo completo sin detenerse:
   - `src/<Nombre>.tsx` (partir del video más parecido)
   - registro en `src/Root.tsx` (`fps={30}`, 1080×1920, `durationInFrames={DURACION}` exportado por el video)
   - fotos en `public/<Nombre>/`
   - fila en la tabla de `comandos.md`
   - `npm run lint` y una imagen fija por escena (`npx remotion still <Nombre> salida.png --frame=N --scale=0.5`) para revisar que nada se corte ni se encime

### Plantilla que llena el usuario

```
Video: NombreDelVideo
1. Escena: Gancho        · 0 – 2.5 s   · Qué se ve: ...
2. Escena: Lista         · 2.5 – 8.5 s · Qué se ve: ...
3. Escena: ...           · 8.5 – 12 s  · Qué se ve: ...
4. Escena: Cierre        · 12 – 15 s   · Qué se ve: ...
Fotos: (qué imagen va en qué escena, o "usa provisionales")
Contacto pequeño: (en qué escenas aparece)
```

## Receta de tiempos: 15 s (450 cuadros a 30 fps)

| Escena | Cuadros | Contenido típico |
|---|---|---|
| 1 · Gancho | 75 | Pregunta corta: línea blanca mediana (84 px, 600) + línea clave celeste enorme (140–160 px, 800) |
| 2 · Lista (`ListaFoco`) | 180 | Etiqueta + título en dos tonos + 3 filas con ícono |
| 3 · Escena siguiente | 105 | Etiqueta + titular + 3 puntos con ícono, o precio |
| 4 · Cierre (`LlamadoAccion`) | 90 | "Agenda tu" / "<Servicio>" + botón + foto PNG sin fondo |

- Cada video declara `const D = { gancho: 75, lista: 180, siguiente: 105, cta: 90 }` y `export const DURACION = suma`.
- `ListaFoco`: `iluminaDesde={2.3}`, `iluminaCada={1}` con 3 filas; con 2 filas `iluminaCada={1.5}`. El foco debe terminar antes del fundido de salida.
- Si la escena de la lista no tiene foto propia, la `ImagenInferior` de la escena 3 empieza desde la lista y dura las dos escenas; la lista va con `arriba`.
- `Contacto` (marca + teléfono pequeño, arriba a la derecha) va de la escena 2 a la 3, con `segundosSalto={[7.5, 9.5]}`. El botón del cierre usa `segundosSalto={[13.5, 14.2]}`.
- El primer y el último cuadro quedan en opacidad 0 para que el video empate en loop.

## Estilo (`src/estilo.tsx`, compartido por todos)

- Fondo: un solo degradado radial fijo (`radial-gradient(ellipse at 50% 45%, fondo 0%, noche 100%)`). Nada se mueve en el fondo (sin burbujas ni brillos).
- Dos colores de texto: acento (celeste #87C2D6) y blanco, con una sola fuente (Manrope 400/600/700/800 vía `@remotion/google-fonts`). Fondo #101C3F → #091126. El énfasis se logra con el tamaño y con el contraste blanco/acento. Nada dorado.
- Texto alineado a la izquierda en el margen de 96 px (`MARGEN`), con etiquetas pequeñas en mayúsculas: 30 px, 700, `letterSpacing: 0.18em`, color acento. Sin tarjeta final con logo.
- Titulares grandes con `letterSpacing` negativo (-0.02em a -0.05em) y `lineHeight` apretado (0.85–1).
- Íconos de trazo (SVG, viewBox 100×100) en `ICONOS`. Nada que parezca un arma (un bisturí se rechazó por "de mal gusto"; se usa jeringa).
- Precios con `<Precio>`: el $ y los centavos pequeños (40 %) arriba, el entero grande.
- Cada `<Sequence>` lleva `name` para que la línea de tiempo del estudio se lea ("1 · Gancho", "Contacto", "Imagen X"...).
- Orden de capas en el componente del video: Fondo → Contacto → ImagenInferior → escenas 1..4.

## Animaciones (todas en `estilo.tsx`)

Constantes de ritmo: `SUBIDA = 0.8` s, `FUNDIDO = 0.7` s, `PAUSA = 0.3` s. Todas las interpolaciones con `clamp` en ambos extremos.

**`entrada(f, fps, retraso = 0)`**: la animación base de todo elemento. Arranca a los 0.25 s + `retraso × PAUSA`, sube 70 px con resorte (`spring`, `damping: 9`, duración `SUBIDA`) y aparece con fundido de `FUNDIDO`. Se escalona con retrasos 0, 0.5, 1, 1.5... (etiqueta 0, título 0.5, segunda línea 1, filas desde 1.5).

```ts
const inicio = 0.25 * fps + retraso * PAUSA * fps;
const sube = spring({ frame: f, fps, delay: inicio, durationInFrames: SUBIDA * fps, config: { damping: 9 } });
return {
  opacity: interpolate(f, [inicio, inicio + FUNDIDO * fps], [0, 1], clamp),
  transform: `translateY(${(1 - sube) * 70}px)`,
};
```

**`saltos(f, fps, inicio, segundos)`**: pequeño salto para llamar la atención en segundos absolutos del video: sube 16 px (9 cuadros, seno) y rebota 5 px (6 cuadros). `inicio` = cuadro donde empieza la secuencia. Se aplica como `translateY(-salto)`.

**`Escena`** (`dur`, `arriba?`, `subir?`): contenedor de cada escena. Fundido de entrada en 8 cuadros y de salida en los últimos 9: `interpolate(f, [0, 8, dur-9, dur-1], [0, 1, 1, 0])`. Centrada verticalmente, o `arriba` (empieza a 250 px). `subir` desplaza el bloque centrado hacia arriba (gancho ~220 px, lista ~160 px) para dejar espacio a la foto inferior.

**`Contacto`** (`dur`, `inicio`, `segundosSalto`): marca (19 px, mayúsculas, 75 % opacidad) + raya acento de 32 px, y debajo una píldora con borde acento "WhatsApp: teléfono". Arriba a la derecha a 70 px (`CABECERA`). Entra con `entrada(…, 3)`, salta en los segundos dados y se desvanece en los últimos 9 cuadros.

**`Icono`** (`d`, `progreso`, `size`, `color`, `grosor`): el trazo se dibuja según `progreso` 0→1 con `pathLength={1}`, `strokeDasharray={1}`, `strokeDashoffset={1 - progreso}`; puntas y uniones redondeadas.

**`ListaFoco`** (`items: {icono, titulo, texto?, precio?}[]`, `iluminaDesde`, `iluminaCada`):
- Filas separadas por líneas finas (`2px solid rgba(acento, 0.18)`), ícono en círculo de 112 px, título 50 px/800, subtítulo 32 px al 65 %.
- Cada fila entra con `entrada` y retraso `1.5 + i × 1.67` (una fila cada 0.5 s); su ícono se dibuja en 0.7 s.
- Después, foco por turnos: cada fila se ilumina `iluminaCada` s (rampa de 5 cuadros). Con el foco, ícono y título pasan de blanco a acento (`interpolateColors`), aparece el círculo (borde 35 %, relleno 15 % de acento), el círculo crece 8 % y el texto se corre 14 px a la derecha. Precio opcional a la derecha que también se ilumina.

**`ImagenInferior`** (`dur`, `src`, `recorte?`, `ajuste?`, `rebote?`): foto abajo de 780 px de alto (se extiende 40 px bajo el borde). Se funde con el fondo por arriba con máscara `linear-gradient(to bottom, transparent 0%, black 45%)`. Entra con `entrada`; sale desenfocándose (0→24 px de blur) y desvaneciéndose en los últimos 15 cuadros, sin moverse. `recorte` = PNG sin fondo, se ve completo sin máscara. `ajuste` = translate/scale solo para ese video.

**`rebotar`** (opcional en `ImagenInferior` y `LlamadoAccion`): crece del 70 % al 100 % con resorte (`damping: 6`, `stiffness: 140`) y luego flota 12 px con seno (~1.7 s por vaivén). `transformOrigin: center bottom`.

**`LlamadoAccion`** (`dur`, `inicio`, `etiquetaTexto?`, `linea1`, `linea2`, `tamanoLinea2 = 172`, `foto`, `segundosSalto`, `boton = true`, `rebote?`):
- `linea1` blanca 84 px/600 (retraso 0.5), `linea2` acento 150–172 px/800 (retraso 1).
- Botón píldora relleno de acento con texto oscuro 50 px/800, sombra `0 20px 50px rgba(acento, 0.35)`, entra con retraso 1.5 y salta en `segundosSalto`.
- La foto entra al final (retraso 2.5), detrás del texto, con un halo radial de acento (círculo de 1000 px al 20 %).
- La foto la escribe el video: `<Img src={...} style={{ ...FOTO_CTA, translate: "0px 0px", scale: 1 }} />`. `FOTO_CTA` = alto 1250, `marginBottom: -60`, máscara que se desvanece en el 12 % inferior.

## Reglas por video

- Fotos solo en `public/<Nombre>/`, con `const foto = (n: string) => staticFile(\`<Nombre>/${n}\`)`. El logo es la única foto global. Se copian, no se comparten entre videos.
- Al arrastrar algo en el estudio, Remotion escribe `translate`/`scale` en el código. Eso debe quedar en el video, nunca en `estilo.tsx`: `ajuste` en `ImagenInferior`, y la foto del cierre como `<Img style={{ ...FOTO_CTA, translate, scale }} />`.
- Los cambios a `estilo.tsx` deben agregar cosas opcionales (props con valor por defecto), sin alterar cómo se ven los otros videos.

## Render

`remotion.config.ts`:

```ts
Config.setRspack(true);
Config.setOverwriteOutput(true);
Config.setVideoImageFormat("png");
Config.setCodec("h264");
Config.setCrf(10);              // no bajar a 1: infla el bitrate y algunos reproductores fallan
Config.setX264Preset("slow");   // no veryslow: sube el nivel H.264 a 6.0 y en TVs se ven bloques
Config.setColorSpace("bt709");
Config.setScale(4 / 3);         // 1080×1920 → 1440×2560 (2K nítido)
Config.setChromiumOpenGlRenderer("angle");
Config.setDefaultPremountInSeconds(2);
```

`render.mjs` (scripts en `package.json`: `render`, `render:horizontal`, `render:instagram`):
- `npm run render -- <Nombre>` → `out/<Nombre>_2k.mp4`. Varios separados por comas (o espacios, PowerShell los convierte) se renderizan y se unen sin recodificar con `remotion ffmpeg -f concat -c copy` en `out/A+B+C_2k.mp4`. Validar cada nombre con `/^[A-Za-z0-9_-]+$/`.
- `render:horizontal` agrega la versión acostada: `transpose=1`, libx264 CRF 10 preset slow, `-profile:v high -level 5.1 -pix_fmt yuv420p`, colores bt709, `+faststart`.
- `render:instagram` → `out/<Nombre>_ig.mp4` con `--scale=1 --crf=18` (Instagram reduce todo a 1080×1920; el 2K solo pesa más).
