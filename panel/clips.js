// Panel: "Video con clips" (plantilla VideoClips). Todo lo nuevo de esta plantilla vive aquí (REGLA DE AISLAMIENTO).
// Se carga después del script principal (index.html) y usa sus funciones y variables globales: h, poner, api, subir,
// segmentado, avisar, abrirVideo, tituloDe, TIPOS_CONTENIDO, TIPOS_CAL, CAMPOS_EXTRA, BIBLIOTECA_EXTRA, TIPOS_VIDEO_PARA,
// BOTONES_TARJETA, CLIPS_DE. El espejo de las guías (src/clips/guias.ts) no necesita el bundle de Remotion.
(() => {
  // ---- Las guías (espejo de src/clips/guias.ts): cuánto dura cada espacio y qué grabar ----
  const CIERRE = {clave: 'cierre', nombre: 'Cierre', segundos: 4, queGrabar: 'No se graba: es el cierre de la marca (logo, titular, botón y contacto)'};
  const GUIAS = [
    {clave: 'corta', nombre: 'Corta', espacios: [
      {clave: 'gancho', nombre: 'Gancho', segundos: 3, queGrabar: 'La recepción llena, alguien buscando en un cuaderno o al teléfono'},
      {clave: 'paso1', nombre: 'Paso 1', segundos: 6.5, queGrabar: 'La recepcionista atendiendo con calma'},
      {clave: 'paso2', nombre: 'Paso 2', segundos: 6.5, queGrabar: 'El doctor o la asistente trabajando en el consultorio'},
      CIERRE,
    ]},
    {clave: 'normal', nombre: 'Normal', espacios: [
      {clave: 'gancho', nombre: 'Gancho', segundos: 3, queGrabar: 'La recepción llena, alguien buscando en un cuaderno o al teléfono'},
      {clave: 'paso1', nombre: 'Paso 1', segundos: 6.5, queGrabar: 'La recepcionista atendiendo con calma'},
      {clave: 'paso2', nombre: 'Paso 2', segundos: 6.5, queGrabar: 'El doctor o la asistente trabajando en el consultorio'},
      {clave: 'paso3', nombre: 'Paso 3', segundos: 6.5, queGrabar: 'El paciente saliendo contento o el equipo saludando'},
      CIERRE,
    ]},
    {clave: 'larga', nombre: 'Larga', espacios: [
      {clave: 'gancho', nombre: 'Gancho', segundos: 3, queGrabar: 'La recepción llena, alguien buscando en un cuaderno o al teléfono'},
      {clave: 'paso1', nombre: 'Paso 1', segundos: 7, queGrabar: 'La recepcionista atendiendo con calma'},
      {clave: 'paso2', nombre: 'Paso 2', segundos: 7, queGrabar: 'El doctor llenando el expediente en la computadora'},
      {clave: 'paso3', nombre: 'Paso 3', segundos: 7, queGrabar: 'La asistente acompañando al paciente o tomando una foto'},
      {clave: 'paso4', nombre: 'Paso 4', segundos: 7, queGrabar: 'El equipo junto, saludando a la cámara'},
      CIERRE,
    ]},
  ];
  const guiaDe = (d) => GUIAS.find((g) => g.clave === (d && d.guia)) || GUIAS[1];
  const totalDe = (g) => g.espacios.reduce((a, e) => a + e.segundos, 0);
  const duracion = (s) => {
    if (!Number.isFinite(s)) return '';
    if (s >= 60) { const m = Math.floor(s / 60), r = Math.round(s % 60); return `${m}:${String(r).padStart(2, '0')}`; }
    return `${Math.round(s * 10) / 10} s`;
  };

  // ---- La pista de video (espejo de src/clips/guias.ts): la lista ordenada de clips y los espacios en cuadros ----
  const FPS = 30;
  const TRANS = Math.round(0.4 * FPS); // 12 cuadros: el fundido cruzado de 0.4 s entre clips
  const listaDeClips = (d) => {
    if (Array.isArray(d.videoClips)) return d.videoClips.filter((c) => c && c.clip);
    // Formato viejo: el clip estaba en cada espacio (sin el cierre), en el orden de la guía
    const orden = guiaDe(d).espacios.map((e) => e.clave).filter((c) => c !== 'cierre');
    return orden.map((k) => (d.clips || {})[k]).filter((c) => c && c.clip).map((c) => ({clip: c.clip, desde: c.desde}));
  };
  const cuadrosTotal = (d) => guiaDe(d).espacios.reduce((a, e) => a + Math.round(e.segundos * FPS), 0);
  const espaciosDe = (d) => {
    let fin = 0;
    return guiaDe(d).espacios.map((e, i) => {
      const dur = Math.round(e.segundos * FPS);
      const inicio = i === 0 ? 0 : fin - TRANS;
      fin += dur;
      return {...e, inicio, dur: i === 0 ? dur : dur + TRANS};
    });
  };
  // Migra el formato viejo (clips[clave].clip) al nuevo (videoClips + clips sin clip), una sola vez
  const asegurarFormato = (d) => {
    if (Array.isArray(d.videoClips)) return;
    const orden = guiaDe(d).espacios.map((e) => e.clave).filter((c) => c !== 'cierre');
    const videoClips = [];
    const clips = {...(d.clips || {})};
    for (const k of orden) {
      const c = clips[k];
      if (c && c.clip) {
        videoClips.push(c.desde != null ? {clip: c.clip, desde: c.desde} : {clip: c.clip});
        const limpio = {...c}; delete limpio.clip; delete limpio.desde;
        if (Object.keys(limpio).length) clips[k] = limpio; else delete clips[k];
      }
    }
    d.videoClips = videoClips;
    d.clips = clips;
  };

  // ---- Las voces del narrador (de /api/voces: {voces, disponible, motivo}) ----
  let VOCES = null; // lo que da /api/voces, una vez cargada; null mientras se pide
  // Sin Chatterbox en esta PC (lo dice /api/voces). Mientras la lista no llegó, se asume que sí está.
  const sinNarrador = () => Boolean(VOCES && VOCES.disponible === false);
  // Compatibilidad (espejo de vozDe(datos) de panel/narracion.ts): un d.voz viejo ('cb:…', 'es_MX-…', 'es_AR-…') se
  // limpia al id real (se quita el prefijo 'cb:') y, si no está en la carpeta, se usa 'neutra'.
  const vozDe = (d) => {
    const id = String((d && d.voz) || '').replace(/^cb:/, '');
    if (!id || id === 'neutra') return 'neutra';
    if (!VOCES) return id; // la lista aún no llegó: se manda el id tal cual y el servidor lo resuelve
    return VOCES.voces.some((v) => v.id === id) ? id : 'neutra';
  };

  // ---- El tipo de contenido: la pestaña "🎬 Video con clips" ----
  TIPOS_CONTENIDO.push({
    clave: 'videosClips', nombre: '🎬 Video con clips', plantilla: 'VideoClips', prefijo: 'video-clips', canales: ['estado'], marcoPropio: true, fondoDefecto: 'noche', sinFotoFondo: true,
    ayuda: 'Tus personas trabajando, en clips verticales grabados con el celular, unidos con textos animados encima y el cierre de marca. Sale como historia.',
    nuevo: {guia: 'normal', videoClips: [], clips: {}},
    campos: [
      ['clips', 'Video', 'clips'],
      ['fondo', 'Fondo del cierre', 'fondo'],
    ],
  });
  TIPOS_CAL.videosClips = ['🎬 Video con clips', '#0d9488'];

  // El título y el resumen de la tarjeta salen del gancho y de la guía (no hay campo "titulo" en los datos)
  CLIPS_DE = {
    titulo: (x) => {
      const t = x.datos.clips && x.datos.clips.gancho && x.datos.clips.gancho.texto;
      return t ? sinMarcas(t) : 'Video con clips';
    },
    resumen: (d) => {
      const g = guiaDe(d);
      const n = listaDeClips(d).length;
      return `${g.nombre} · ${n} clip${n === 1 ? '' : 's'}`;
    },
  };

  // ---- Biblioteca: la pestaña "🎬 Clips" con su galería propia (miniatura, duración, vertical/horizontal) ----
  // La ayuda de los clips va SOLO en la línea de ayuda dentro de la pestaña (verBiblio pone el tercer elemento como
  // subtítulo de la página, y aquí no toca: el subtítulo queda "Lo que se reutiliza mes a mes.").
  BIBLIOTECA_EXTRA.tabs.push(['clips', '🎬 Clips', '']);
  BIBLIOTECA_EXTRA.galeria.clips = async (carpeta) => {
    const cont = h('div');
    const $archivo = h('input', {type: 'file', accept: 'video/mp4,video/quicktime,video/webm', multiple: true, style: 'display:none',
      onchange: async (e) => { await subir(carpeta, [...e.target.files]); e.target.value = ''; pintar(); }});
    cont.addEventListener('dragover', (e) => { e.preventDefault(); cont.classList.add('soltar'); });
    cont.addEventListener('dragleave', () => cont.classList.remove('soltar'));
    cont.addEventListener('drop', async (e) => {
      e.preventDefault();
      cont.classList.remove('soltar');
      await subir(carpeta, [...e.dataTransfer.files]);
      pintar();
    });
    async function pintar() {
      const lista = await api(`/api/archivos?carpeta=${carpeta}`);
      poner(cont,
        h('p', {class: 'nota', style: 'margin-top:0'}, 'Clips cortos del personal, grabados en vertical con el celular. En iPhone: Ajustes → Cámara → Formatos → Más compatible.'),
        h('div', {style: 'display:flex;align-items:center;gap:12px;margin-bottom:14px'},
          h('button', {class: 'primario', onclick: () => $archivo.click()}, '⬆ Subir'),
          h('span', {class: 'nota', style: 'margin:0'}, 'o arrastra los clips aquí'), $archivo),
        lista.length
          ? h('div', {class: 'galeria'}, lista.map((a) => {
              const $meta = h('div', {class: 'nota', style: 'padding:0 9px 7px;font-size:11px'}, '…');
              return h('figure', {},
                h('video', {src: '/datos/' + a.ruta, muted: true, preload: 'metadata', onloadedmetadata: (ev) => {
                  const v = ev.target;
                  const vertical = v.videoWidth <= v.videoHeight;
                  $meta.textContent = `${vertical ? '📱 Vertical' : '🖥 Horizontal'} · ${duracion(v.duration)}`;
                  $meta.style.color = vertical ? '' : '#b45309';
                }}),
                h('figcaption', {title: a.nombre}, a.nombre),
                $meta,
                h('button', {class: 'mini quitar', title: 'Borrar', onclick: async () => {
                  if (!confirm(`¿Borrar ${a.nombre}? Si una pieza la usa, dejará de verse.`)) return;
                  await api(`/api/archivo?ruta=${encodeURIComponent(a.ruta)}`, {method: 'DELETE'});
                  pintar();
                }}, '🗑'));
            }))
          : h('p', {class: 'nota'}, 'Todavía no hay clips. Sube los que grabaste (vertical con el celular).'));
    }
    await pintar();
    return cont;
  };

  // ---- Elegir un clip (diálogo como elegirImagen, pero para videos, con su orientación y duración) ----
  // metas: ruta → {duracion, ancho, alto}; se llena al cargar el <video> y la usan los avisos del editor.
  const metas = {};
  function elegirClip(alElegir) {
    const dlg = h('dialog');
    const $gal = h('div', {class: 'galeria elegir'});
    const $archivo = h('input', {type: 'file', accept: 'video/mp4,video/quicktime,video/webm', multiple: true, style: 'display:none',
      onchange: async (e) => { await subir('biblioteca/clips', [...e.target.files]); e.target.value = ''; pintar(); }});
    async function pintar() {
      const lista = await api('/api/archivos?carpeta=biblioteca/clips');
      poner($gal, lista.length
        ? lista.map((a) => {
            const $meta = h('div', {class: 'nota', style: 'padding:0 9px 7px;font-size:11px'}, '…');
            return h('figure', {onclick: () => { dlg.close(); alElegir(a.ruta); }},
              h('video', {src: '/datos/' + a.ruta, muted: true, preload: 'metadata', onloadedmetadata: (ev) => {
                const v = ev.target;
                metas[a.ruta] = {duracion: v.duration, ancho: v.videoWidth, alto: v.videoHeight};
                $meta.textContent = `${v.videoWidth <= v.videoHeight ? '📱 Vertical' : '🖥 Horizontal'} · ${duracion(v.duration)}`;
              }}),
              h('figcaption', {title: a.nombre}, a.nombre), $meta);
          })
        : h('p', {class: 'nota'}, 'Todavía no hay clips en la Biblioteca → Clips.'));
    }
    dlg.append(
      h('div', {style: 'display:flex;align-items:center;gap:10px;margin-bottom:14px'},
        h('h3', {style: 'margin:0;flex:1;font-size:20px'}, 'Elegir clip'),
        h('button', {onclick: () => $archivo.click()}, '⬆ Subir aquí'),
        h('button', {onclick: () => dlg.close()}, 'Cerrar')),
      $gal, $archivo);
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
    pintar();
  }

  // ---- El reparto de los clips (espejo de repartirClips de src/clips/guias.ts), alineado con la lista ----
  // filas[i] corresponde a listaDeClips(d)[i]: usa (segundos que se usan), inicio (dónde entra) y descartado (no alcanza).
  const repartir = (d) => {
    const filas = listaDeClips(d).map((c) => {
      const seg = c.seg != null ? c.seg : (metas[c.clip] && metas[c.clip].duracion);
      const desde = c.desde || 0;
      return {clip: c.clip, desde, seg, disp: seg == null ? Infinity : Math.max(0, seg - desde)};
    });
    const avisos = [];
    const validos = filas.map((c, i) => ({...c, i})).filter((c) => {
      if (c.disp <= 0) { avisos.push(`"${c.clip.split('/').pop()}" empieza en el segundo ${c.desde} y no le queda video.`); return false; }
      return true;
    });
    const n = validos.length;
    const t = cuadrosTotal(d);
    if (n === 0) return {filas: filas.map((c) => ({...c, usa: 0, inicio: 0, descartado: true})), faltanC: t, faltan: t / FPS, avisos};
    const necesarioC = t + TRANS * (n - 1);
    const infinito = validos.some((c) => c.disp === Infinity);
    const sumaC = validos.reduce((a, c) => a + (c.disp === Infinity ? 0 : Math.round(c.disp * FPS)), 0);
    const usaC = new Array(n).fill(0);
    if (infinito || sumaC >= necesarioC) {
      const pesos = validos.map((c) => (c.disp === Infinity ? necesarioC : Math.round(c.disp * FPS)));
      const totalP = pesos.reduce((a, b) => a + b, 0);
      let acum = 0; const lim = [0];
      for (let i = 0; i < n; i++) { acum += pesos[i]; lim.push(Math.round((necesarioC * acum) / totalP)); }
      for (let i = 0; i < n; i++) usaC[i] = lim[i + 1] - lim[i];
    } else {
      for (let i = 0; i < n; i++) usaC[i] = Math.round(validos[i].disp * FPS);
    }
    const faltanC = necesarioC - usaC.reduce((a, b) => a + b, 0);
    let inicioC = 0;
    const por = {};
    validos.forEach((c, j) => { por[c.i] = {usaC: usaC[j], inicioC}; inicioC += usaC[j] - TRANS; });
    return {
      filas: filas.map((c, i) => por[i] ? {...c, usa: por[i].usaC / FPS, inicio: por[i].inicioC / FPS, descartado: false} : {...c, usa: 0, inicio: 0, descartado: true}),
      faltanC, faltan: faltanC / FPS, avisos,
    };
  };

  // ---- El campo "clips" del editor: la guía + 3 secciones (Video, Textos, Narrador) ----
  const MAX_PALABRAS = 7; // el aviso naranja de hoy (se queda): más palabras y el texto se ve chico
  const LIMITE_PALABRAS = 10; // pasa de aquí: bloquea antes de generar (el texto no se leería)
  const LIMITE_CTA = 6; // el botón del cierre, todavía más corto
  const palabras = (t) => (t || '').trim().split(/\s+/).filter(Boolean).length;

  // La programación del narrador (espejo de programarNarracion de src/clips/guias.ts). Estima cada frase con las
  // palabras (~2.3/s) cuando todavía no hay audio generado, y la usan la barrita de la narración y los avisos de
  // "Antes de generar" (problemasDe). Recibe los datos para usarla también fuera del editor.
  const programarNarracion = (d) => {
    const espacios = espaciosDe(d);
    const adelanto = Math.round(0.25 * FPS);
    const separacion = Math.round(0.2 * FPS);
    const narDe = (clave) => (clave === 'cierre' ? d.cierreNarracion : ((d.clips || {})[clave] || {}).narracion);
    let fin = -Infinity;
    const frases = [];
    for (const esp of espacios) {
      const nar = narDe(esp.clave) || '';
      const n = palabras(nar);
      if (!n) continue;
      const c = esp.clave === 'cierre' ? null : (d.clips || {})[esp.clave];
      const real = esp.clave === 'cierre' ? d.cierreAudioSeg : (c && c.audioSeg);
      const seg = real != null ? real : n / 2.3;
      const inicioC = Math.max(esp.inicio + adelanto, fin + separacion);
      const durC = Math.round(seg * FPS);
      frases.push({clave: esp.clave, nombre: esp.nombre, inicioC, durC, pasa: n > Math.floor(esp.segundos * 2.3)});
      fin = inicioC + durC;
    }
    const sobraC = frases.length ? Math.max(0, frases[frases.length - 1].inicioC + frases[frases.length - 1].durC - cuadrosTotal(d)) : 0;
    return {frases, sobraC};
  };

  // Antes de generar: los problemas del editor (errores que bloquean y avisos de voz). Se usa en la caja "Antes de
  // generar" y en el botón "🎬 Generar video" de la tarjeta. No depende del editor: recibe los datos.
  const problemasDe = (d) => {
    const lista = [];
    for (const esp of guiaDe(d).espacios) {
      if (esp.clave === 'cierre') continue;
      const n = palabras(((d.clips || {})[esp.clave] || {}).texto);
      if (n > LIMITE_PALABRAS) lista.push({nivel: 'error', texto: `${esp.nombre}: el texto tiene ${n} palabras (máximo ${LIMITE_PALABRAS}). Acórtalo para que se lea.`});
    }
    const nTitulo = palabras(d.cierreTitulo);
    if (nTitulo > LIMITE_PALABRAS) lista.push({nivel: 'error', texto: `Cierre: el titular tiene ${nTitulo} palabras (máximo ${LIMITE_PALABRAS}). Acórtalo para que se lea.`});
    const nCta = palabras(d.cta);
    if (nCta > LIMITE_CTA) lista.push({nivel: 'error', texto: `Cierre: el botón tiene ${nCta} palabras (máximo ${LIMITE_CTA}). Acórtalo para que se lea.`});
    const {sobraC} = programarNarracion(d);
    if (sobraC > 0 && !sinNarrador()) { // clips: sin narrador no hay voz que no quepa (el video se hace sin voz)
      const sobra = sobraC / FPS;
      const s = Math.max(1, Math.round(sobra));
      lista.push(sobra <= 3 // el servidor alarga el cierre hasta 3 s (MAX_EXTRA_CIERRE); más, detiene con un mensaje
        ? {nivel: 'aviso', texto: `La voz parece durar ~${s} s más que el video: el cierre se alargará solo.`}
        : {nivel: 'aviso', texto: `La voz parece durar ~${s} s más que el video: acorta alguna frase o elige una guía más larga.`});
    }
    return lista;
  };

  CAMPOS_EXTRA.clips = ({d, cambio, repintar, escribir}) => {
    asegurarFormato(d);
    const $cont = h('div');
    const guia = () => guiaDe(d);

    // La caja "Antes de generar": errores que bloquean (⛔) y avisos de voz (⚠), pintada con problemasDe.
    const $problemas = h('div');
    const pintarProblemas = () => {
      const lista = problemasDe(d);
      if (!lista.length) {
        poner($problemas, h('div', {style: 'background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:10px 12px'},
          h('div', {style: 'font-weight:600;margin-bottom:4px;color:#15803d'}, 'Antes de generar'),
          h('div', {style: 'color:#15803d;font-size:13px'}, '✓ Todo listo para generar')));
        return;
      }
      const hayError = lista.some((x) => x.nivel === 'error');
      const fondo = hayError ? '#fef2f2' : '#fff7ed';
      const borde = hayError ? '#fecaca' : '#fed7aa';
      poner($problemas, h('div', {style: `background:${fondo};border:1px solid ${borde};border-radius:10px;padding:10px 12px`},
        h('div', {style: 'font-weight:600;margin-bottom:6px'}, 'Antes de generar'),
        ...lista.map((x) => h('div', {style: `font-size:13px;margin:2px 0;color:${x.nivel === 'error' ? '#dc2626' : '#b45309'}`},
          `${x.nivel === 'error' ? '⛔' : '⚠'} ${x.texto}`))));
    };

    // Guardar un espacio: solo las claves con valor, para no dejar rastro de "" ni de undefined
    const guardar = (clave, c) => {
      const limpio = {};
      for (const k of ['texto', 'posicion', 'narracion']) if (c[k] != null && c[k] !== '' && c[k] !== false) limpio[k] = c[k];
      const clips = {...(d.clips || {})};
      if (Object.keys(limpio).length) clips[clave] = limpio; else delete clips[clave];
      d.clips = clips;
    };

    // ---- Piezas comunes a las 3 secciones: colores de la barra, la marca mal escrita y las miniaturas ----
    const COLORES_CLIP = ['#1A9BEA', '#0d9488', '#7c3aed', '#d97706']; // azul de la marca + tonos bien distintos

    const nombreMarca = () => ((clinica && clinica.nombre) || '').trim();
    const textoRubro = (t) => String(t || '').replaceAll('{nombre}', nombreMarca()).replaceAll('{cta}', clinica.cta || '');
    const plano = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/gi, '').toLowerCase();
    const nombrePlano = () => plano(nombreMarca());
    const distancia = (a, b) => {
      const m = a.length, n = b.length;
      if (!m) return n; if (!n) return m;
      const dp = Array.from({length: m + 1}, () => new Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      return dp[m][n];
    };
    const marcaMal = (t) => {
      const nombre = nombrePlano();
      return nombre && (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/i)
        .some((w) => w && w.toLowerCase() !== nombre && distancia(w.toLowerCase(), nombre) <= 2);
    };
    const corregirMarca = (t) => (t || '').replace(/[^\s]+/g, (w) => {
      const p = plano(w), objetivo = nombrePlano();
      return p && p !== objetivo && distancia(p, objetivo) <= 2 ? nombreMarca() : w;
    });

    // Aviso debajo de un campo por si la marca quedó mal escrita. `campo` es el <input>/<textarea>; `guardar(txt)`
    // hace lo mismo que su oninput (guarda el dato y refresca). Se vuelve a pintar con av.pintar() en cada oninput.
    const avisoMarca = (campo, guardar) => {
      const $a = h('div', {style: 'margin-top:4px'});
      const pintar = () => {
        const t = campo.value || '';
        if (marcaMal(t)) {
          $a.replaceChildren(
            h('span', {style: 'color:#b45309;font-size:12px'}, `¿Quisiste decir ${nombreMarca()}?`),
            h('button', {class: 'mini', style: 'margin-left:8px', onclick: () => { campo.value = corregirMarca(t); guardar(campo.value); pintar(); }}, 'Corregir'));
        } else $a.replaceChildren();
      };
      pintar();
      return {$a, pintar};
    };

    // Saltar a la tarjeta de texto de un paso desde la barra y resaltarla un momento. Se usa outline (un "borde"
    // que no mueve el contenido de la tarjeta mientras se resalta).
    const tarjetas = {};
    const verMomento = (clave) => {
      const el = tarjetas[clave];
      if (!el) return;
      el.scrollIntoView({behavior: 'smooth', block: 'center'});
      el.style.outline = '2px solid #1A9BEA';
      clearTimeout(el._tVer);
      el._tVer = setTimeout(() => { el.style.outline = ''; }, 1200);
    };
    // El segundo al que apunta un clic en una barra (por su left%) y el espacio (paso) al que cae.
    const segDeClic = (ev) => {
      const rect = ev.currentTarget.getBoundingClientRect();
      return ((ev.clientX - rect.left) / rect.width) * totalDe(guia());
    };
    const espacioEn = (seg) => {
      const esps = espaciosDe(d);
      for (const e of esps) if (seg < (e.inicio + e.dur) / FPS) return e;
      return esps[esps.length - 1];
    };
    const clicBarra = (ev) => verMomento(espacioEn(segDeClic(ev)).clave);

    // Miniatura de cada tarjeta (el cuadro a mitad de su espacio, ya con su texto). Se piden de a una, en cola, para
    // no trabar el motor (~1–2 s cada una). Cada tarjeta guarda su URL para revocarla al reemplazarla.
    const minis = {};
    const $minis = {};
    const colaMini = [];
    let pidiendoMini = false;
    const timersMini = {};
    const pedirMini = async (clave) => {
      colaMini.push(clave);
      if (pidiendoMini) return;
      pidiendoMini = true;
      while (colaMini.length) {
        const k = colaMini.shift();
        if (colaMini.includes(k)) continue; // ya va otra petición más nueva de la misma: la última gana
        const el = $minis[k];
        if (!el) continue;
        try {
          const esp = espaciosDe(d).find((e) => e.clave === k);
          if (!esp) continue; // la guía cambió y este espacio ya no existe
          const cuadro = esp.inicio + Math.round(esp.dur * 0.6);
          const blob = await dibujarPieza({plantilla: 'VideoClips', tema: 'marca', formato: 'estado', datos: d, modo: 'guion', cuadro});
          if (minis[k]) URL.revokeObjectURL(minis[k]);
          minis[k] = URL.createObjectURL(blob);
          el.img.src = minis[k];
          el.caja.classList.remove('cargando');
        } catch (e) { /* sin imagen, sin error */ }
      }
      pidiendoMini = false;
    };
    // Al escribir, solo se vuelve a pedir esa tarjeta, 600 ms después de dejar de escribir.
    const pedirMiniLuego = (clave, ms) => {
      clearTimeout(timersMini[clave]);
      timersMini[clave] = setTimeout(() => pedirMini(clave), ms);
    };
    // La caja de la miniatura (90 px, 9:16) de una tarjeta; se registra en $minis para que pedirMini la llene.
    const cajaMini = (clave) => {
      const caja = h('div', {class: 'cargando', style: 'flex:none;width:90px;aspect-ratio:9/16;border-radius:8px;background:#0F1B26;overflow:hidden'});
      const img = h('img', {style: 'width:100%;height:100%;object-fit:cover;display:block'});
      caja.append(img);
      $minis[clave] = {caja, img};
      return caja;
    };
    // "Detrás: clip N (del segundo X al Y)": el clip que cubre la mitad del espacio, o el fondo si cae en un hueco.
    const detrasDe = (esp) => {
      const r = repartir(d);
      const t = (esp.inicio + esp.dur / 2) / FPS;
      const usados = r.filas.map((f, i) => ({fr: f, i})).filter((x) => !x.fr.descartado);
      for (let j = 0; j < usados.length; j++) {
        const fr = usados[j].fr;
        if (t >= fr.inicio && t < fr.inicio + fr.usa) {
          const n = j + 1;
          return [h('span', {style: `color:${COLORES_CLIP[(n - 1) % COLORES_CLIP.length]};font-weight:600`}, `clip ${n}`),
            ` (del segundo ${Math.round(fr.inicio * 10) / 10} al ${Math.round((fr.inicio + fr.usa) * 10) / 10})`];
        }
      }
      return 'el fondo de la marca';
    };
    // Cuadrito de color de la leyenda de la barra de la voz.
    const leyenda = (color, texto) => h('span', {style: 'display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#6b7280'},
      h('span', {style: `display:inline-block;width:10px;height:10px;border-radius:3px;background:${color};flex:none`}), texto);

    // ---- El narrador: la voz (Chatterbox, de la carpeta de voces) y la frase que amplía el texto ----
    const maxPalabrasDe = (s) => Math.floor(s * 2.3);
    const voz = () => vozDe(d);
    // Reproduce un WAV ya generado (de /api/narracion). Con Web Audio para no perder el inicio: el navegador
    // tarda en abrir el dispositivo de sonido (sobre todo audífonos Bluetooth) y se comía los primeros ~0.4 s.
    // El AudioContext se reutiliza y la fuente arranca a los 0.5 s, cuando el dispositivo ya despertó.
    let ctxAudio = null; let fuenteActual = null; // un solo AudioContext reutilizado y la fuente que suena
    const escuchar = (ruta) => new Promise((ok) => {
      const parar = () => { try { fuenteActual && fuenteActual.stop(); } catch (e) {} fuenteActual = null; };
      const caer = () => { // respaldo: el audio normal de antes
        parar();
        const a = new Audio('/datos/' + ruta);
        a.onended = ok; a.onerror = ok; a.play().catch(ok);
      };
      (async () => {
        try {
          if (!ctxAudio) ctxAudio = new (window.AudioContext || window.webkitAudioContext)();
          if (ctxAudio.state === 'suspended') await ctxAudio.resume();
          const res = await fetch('/datos/' + ruta);
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const buf = await ctxAudio.decodeAudioData(await res.arrayBuffer());
          parar(); // si suena otro audio, se detiene antes de arrancar este
          const src = ctxAudio.createBufferSource();
          src.buffer = buf;
          src.connect(ctxAudio.destination);
          src.onended = () => { if (fuenteActual === src) fuenteActual = null; ok(); };
          fuenteActual = src;
          src.start(ctxAudio.currentTime + 0.5); // medio segundo de silencio para despertar el dispositivo
        } catch (e) { caer(); }
      })();
    });
    // Pide la frase de un espacio (o de todos) a DeepSeek; devuelve {frases} o {error}
    const sugerir = async (clave) => {
      try {
        const r = await api('/api/sugerir-narracion', json('POST', {datos: d, clave}));
        if (r.error) { avisar(r.error); return null; }
        return r;
      } catch (e) { avisar(e.message); return null; }
    };
    const ponerNarracion = (clave, texto) => {
      if (clave === 'cierre') { if (texto) d.cierreNarracion = texto; else delete d.cierreNarracion; }
      else {
        const c = (d.clips || {})[clave] || {};
        if (texto) c.narracion = texto; else delete c.narracion;
        guardar(clave, c);
      }
      pintarProblemas();
    };
    const narracionDe = (clave) => (clave === 'cierre' ? d.cierreNarracion : ((d.clips || {})[clave] || {}).narracion);

    // El campo "Narrador" de un espacio (o del cierre): la frase que amplía el texto en pantalla, con su contador de
    // palabras (en gris "se alarga sobre el siguiente espacio" si se pasa), ✨ para pedirla a DeepSeek y ▶ para
    // escucharla con la voz del narrador. `realSeg` guarda los segundos reales de la voz y `pintarTotal` el total.
    const campoNarrador = (clave, segundos, realSeg, pintarTotal) => {
      const max = maxPalabrasDe(segundos); // M = lo que cabe en su espacio
      const $txt = h('textarea', {rows: 2, placeholder: 'Amplía el texto en pantalla (opcional)', oninput: (ev) => {
        ponerNarracion(clave, ev.target.value);
        delete realSeg[clave];
        pintarContador();
        pintarTotal();
        av.pintar();
        cambio();
      }}, narracionDe(clave) || '');
      const $cont = h('span', {class: 'nota', style: 'margin:0 0 0 6px;font-weight:400'});
      const pintarContador = () => {
        const n = palabras(narracionDe(clave));
        const seg = realSeg[clave] != null ? duracion(realSeg[clave]) : (n ? `~${Math.max(1, Math.round(n / 2.3))} s` : '');
        const pasa = n > max;
        $cont.textContent = n ? `${n} de ${max} palabras${seg ? ' · ' + seg : ''}${pasa ? ' · se alarga sobre el siguiente espacio' : ''}` : '';
        $cont.style.color = pasa ? '#6b7280' : '';
      };
      const av = avisoMarca($txt, (txt) => { ponerNarracion(clave, txt); delete realSeg[clave]; pintarContador(); pintarTotal(); cambio(); });
      const $sug = h('button', {class: 'mini', title: 'Sugerir la frase con DeepSeek', onclick: async () => {
        $sug.disabled = true; $sug.textContent = '…';
        const r = await sugerir(clave);
        $sug.disabled = false; $sug.textContent = '✨';
        if (!r) return;
        ponerNarracion(clave, r[clave] || '');
        delete realSeg[clave];
        $txt.value = narracionDe(clave) || '';
        pintarContador();
        pintarTotal();
        cambio();
      }}, '✨');
      const $esc = h('button', {class: 'mini', title: sinNarrador() ? 'El narrador no está instalado en esta PC' : 'Escuchar con la voz del narrador', disabled: sinNarrador(), onclick: async () => {
        const texto = narracionDe(clave);
        if (!texto || !texto.trim()) { avisar('Escribe la frase del narrador primero'); return; }
        $esc.disabled = true; $esc.textContent = '…';
        try {
          const r = await api('/api/narracion', json('POST', {texto: texto.trim(), voz: voz()}));
          await escuchar(r.ruta);
          realSeg[clave] = r.segundos;
          pintarContador();
          pintarTotal();
        } catch (e) { avisar(e.message); }
        $esc.disabled = false; $esc.textContent = '▶ Escuchar';
      }}, '▶ Escuchar');
      pintarContador();
      return [h('label', {}, 'Narrador', $cont), $txt, av.$a, h('div', {style: 'display:flex;gap:8px;align-items:center'}, $sug, $esc)];
    };

    // La programación del narrador vive arriba, a nivel del archivo (programarNarracion(d)), para usarla también en
    // problemasDe y en el botón "🎬 Generar video".

    // ---- Sección 1: la pista de video (la lista ordenada de clips, repartida y cortada sola para llenar todo el video) ----
    function seccionVideo() {
      const lista = listaDeClips(d);
      const r = repartir(d);
      const totalSeg = totalDe(guia());

      const filas = lista.map((c, i) => {
        const fr = r.filas[i];
        const m = metas[c.clip];
        const $meta = h('div', {class: 'nota', style: 'font-size:11px;margin:3px 0 0'});
        const $avisos = h('div');
        const $usa = h('span', {class: 'nota', style: 'margin:0 0 0 6px;font-weight:400'});

        const pintarMeta = () => {
          $meta.textContent = m ? `${m.ancho <= m.alto ? '📱 Vertical' : '🖥 Horizontal'} · ${duracion(m.duracion)}` : '…';
          $meta.style.color = m && m.ancho > m.alto ? '#b45309' : '';
        };
        const pintarAvisos = () => {
          const av = [];
          if (m && m.ancho > m.alto) av.push('Este clip es horizontal: grábalo vertical con el celular.');
          if (fr && fr.descartado) av.push('Este clip no tiene video después del segundo elegido: no cuenta.');
          const seg = c.seg != null ? c.seg : (m && m.duracion);
          if (seg != null && seg - (c.desde || 0) < 0) av.push('Empieza en un segundo que ya pasó: no le queda video.');
          poner($avisos, av.map((t) => h('div', {class: 'nota', style: 'color:#b45309;font-weight:600;margin:3px 0'}, `⚠ ${t}`)));
        };
        pintarMeta();
        pintarAvisos();
        $usa.textContent = fr && !fr.descartado ? `usa ${duracion(fr.usa)}` : '';

        const $desde = h('input', {type: 'number', min: 0, step: 1, value: c.desde ?? 0, style: 'width:90px', oninput: (ev) => {
          const v = Number(ev.target.value);
          const nuevo = ev.target.value === '' || Number.isNaN(v) ? 0 : Math.min(3600, Math.max(0, Math.round(v)));
          if (nuevo === 0) delete c.desde; else c.desde = nuevo;
          cambio();
          repintar();
        }});

        return h('div', {style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid var(--borde)'},
          h('div', {style: 'display:flex;flex-direction:column;align-items:center;width:76px'},
            h('video', {src: '/datos/' + c.clip + '#t=0.1', muted: true, preload: 'metadata', style: 'width:76px;height:76px;object-fit:cover;border-radius:8px;background:#0F1B26',
              onloadedmetadata: (ev) => {
                const v = ev.target;
                metas[c.clip] = {duracion: v.duration, ancho: v.videoWidth, alto: v.videoHeight};
                if (c.seg == null) {
                  c.seg = Math.round(v.duration * 100) / 100;
                  repintar(); // el reparto (la barra y "Faltan …") depende de la duración de cada clip
                } else {
                  pintarMeta();
                }
              }}),
            h('div', {class: 'nota', style: 'font-size:11px;margin:3px 0 0;max-width:76px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: c.clip.split('/').pop()}, c.clip.split('/').pop()),
            $meta),
          h('div', {style: 'display:flex;flex-direction:column;gap:4px;min-width:170px'},
            h('label', {style: 'margin:0'}, 'Empieza en el segundo'),
            $desde,
            h('div', {class: 'nota', style: 'margin:0'}, $usa)),
          h('div', {style: 'display:flex;gap:6px;align-items:center'},
            h('button', {class: 'mini', title: 'Subir', disabled: i === 0, onclick: () => { const t = d.videoClips; [t[i - 1], t[i]] = [t[i], t[i - 1]]; cambio(); repintar(); }}, '↑'),
            h('button', {class: 'mini', title: 'Bajar', disabled: i === lista.length - 1, onclick: () => { const t = d.videoClips; [t[i + 1], t[i]] = [t[i], t[i + 1]]; cambio(); repintar(); }}, '↓'),
            h('button', {class: 'mini quitar', title: 'Quitar', onclick: () => { d.videoClips.splice(i, 1); cambio(); repintar(); }}, '🗑')),
          $avisos);
      });

      // La barra de tiempo: cada clip con su tramo proporcional (color y número) y una marca en cada espacio
      // (Gancho, Pasos, Cierre) debajo. El fundido entre clips, un degradado corto de 0.4 s.
      const espacios = espaciosDe(d);
      const marcas = espacios.map((e) => {
        const pct = (e.inicio + e.dur / 2) / FPS / totalSeg * 100;
        return h('div', {style: `position:absolute;left:${pct}%;top:0;bottom:0;width:1px;background:rgba(255,255,255,0.4)`},
          h('button', {title: `Ver ${e.nombre}`, onclick: (ev) => { ev.stopPropagation(); verMomento(e.clave); },
            style: 'position:absolute;top:100%;left:0;transform:translateX(-50%);margin-top:3px;padding:1px 6px;border-radius:8px;background:rgba(255,255,255,0.12);border:0;color:#fff;font-size:10px;white-space:nowrap'},
            e.nombre));
      });
      const usados = r.filas.map((fr, i) => ({fr, clip: lista[i]})).filter((x) => !x.fr.descartado);
      const segmentos = usados.map((x, j) => {
        const left = x.fr.inicio / totalSeg * 100;
        const w = x.fr.usa / totalSeg * 100;
        return h('div', {
          style: `position:absolute;left:${left}%;top:2px;bottom:2px;width:${w}%;background:${COLORES_CLIP[j % COLORES_CLIP.length]};border-radius:3px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:11px;text-shadow:0 1px 2px rgba(0,0,0,0.45)`,
          title: `${x.clip.clip.split('/').pop()} · ${duracion(x.fr.usa)}`,
        }, String(j + 1));
      });
      const fundidos = usados.slice(1).map((x, j) => {
        const left = x.fr.inicio / totalSeg * 100;
        const w = (TRANS / FPS) / totalSeg * 100;
        return h('div', {style: `position:absolute;left:${left}%;top:2px;bottom:2px;width:${w}%;background:linear-gradient(90deg, ${COLORES_CLIP[j % COLORES_CLIP.length]}, ${COLORES_CLIP[(j + 1) % COLORES_CLIP.length]})`});
      });

      // La barrita de la narración: cada frase en su tramo (según programarNarracion), para ver si se alarga y se pasa
      // al siguiente espacio (naranja) o no cabe en el video (rojo).
      const prog = programarNarracion(d);
      const nar = prog.frases.map((fr) => {
        const left = fr.inicioC / FPS / totalSeg * 100;
        const w = fr.durC / FPS / totalSeg * 100;
        const sePasa = prog.sobraC > 0 && fr === prog.frases[prog.frases.length - 1];
        const color = sePasa ? '#ef4444' : fr.pasa ? '#f59e0b' : '#2EC8FF';
        return h('div', {style: `position:absolute;left:${left}%;top:1px;bottom:1px;width:${w}%;background:${color};border-radius:2px;opacity:0.9`, title: `${fr.clave} (${fr.nombre}) · ~${duracion(fr.durC / FPS)}`});
      });
      const narEtiquetas = prog.frases.map((fr) => {
        const pct = (fr.inicioC + fr.durC / 2) / FPS / totalSeg * 100;
        return h('span', {style: `position:absolute;left:${pct}%;top:100%;transform:translateX(-50%);font-size:9px;white-space:nowrap;margin-top:2px;color:#9ca3af`}, fr.nombre);
      });

      return [
        lista.length ? h('div', {}, filas)
          : h('p', {class: 'nota'}, 'Todavía no hay clips: agrega uno abajo. El video llena todo el clip, de principio a fin (también el cierre).'),
        h('button', {class: 'mini', onclick: () => elegirClip((ruta) => { d.videoClips = d.videoClips || []; d.videoClips.push({clip: ruta}); cambio(); repintar(); })}, '＋ Agregar clip'),
        r.faltan > 0.001 ? h('div', {class: 'nota', style: 'color:#b45309;font-weight:600;margin:8px 0 0'}, `⚠ Faltan ${duracion(r.faltan)} de video: se rellena con el fondo de la marca.`) : null,
        h('div', {style: 'display:flex;align-items:center;gap:8px;margin:12px 0 20px'},
          h('div', {style: 'flex:none;width:64px;font-size:11px;font-weight:600;color:#9ca3af'}, '🎬 Video'),
          h('div', {style: 'position:relative;flex:1;height:46px;background:#0F1B26;border-radius:6px;cursor:pointer', title: 'Ver este momento', onclick: clicBarra}, segmentos, fundidos, marcas)),
        prog.frases.length ? h('div', {style: 'display:flex;align-items:center;gap:8px;margin:4px 0 20px'},
          h('div', {style: 'flex:none;width:64px;font-size:11px;font-weight:600;color:#9ca3af'}, '🎙 Voz'),
          h('div', {style: 'position:relative;flex:1;height:12px;background:#0F1B26;border-radius:4px;cursor:pointer', title: 'Ver este momento', onclick: clicBarra}, nar, narEtiquetas)) : null,
        h('div', {style: 'display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin:2px 0 6px'},
          leyenda('#2EC8FF', 'cabe'),
          leyenda('#f59e0b', 'se alarga al siguiente paso'),
          leyenda('#ef4444', 'no cabe en el video')),
        h('div', {class: 'nota', style: 'margin:0'}, 'Toca un paso de la barra para ver ese momento.'),
      ];
    }

    // ---- Sección 2: los textos en pantalla de cada espacio (y el titular y el botón del cierre) ----
    function seccionTextos() {
      return espaciosDe(d).map((esp) => {
        // "Detrás: …": qué clip (o el fondo de la marca) cubre la mitad de este espacio. En el cierre el video
        // sigue detrás (oscurecido), así que también se calcula.
        const det = detrasDe(esp);
        const $detras = h('div', {class: 'nota', style: 'margin:2px 0 8px;color:#6b7280'}, 'Detrás: ',
          ...(Array.isArray(det) ? det : [det]));

        if (esp.clave === 'cierre') {
          // El titular y el botón del cierre: guardan igual que antes (escribir() refresca el título y la vista).
          const ponerTitulo = (txt) => { if (txt) d.cierreTitulo = txt; else delete d.cierreTitulo; escribir(); pintarProblemas(); };
          const ponerCta = (txt) => { if (txt) d.cta = txt; else delete d.cta; escribir(); pintarProblemas(); };
          const $titulo = h('input', {type: 'text', value: d.cierreTitulo || '', placeholder: textoRubro(rubro().videoClipsTitulo),
            oninput: (ev) => { ponerTitulo(ev.target.value); avTitulo.pintar(); pedirMiniLuego('cierre', 600); }});
          const $cta = h('input', {type: 'text', value: d.cta || '', placeholder: textoRubro(rubro().videoClipsCta),
            oninput: (ev) => { ponerCta(ev.target.value); avCta.pintar(); pedirMiniLuego('cierre', 600); }});
          const avTitulo = avisoMarca($titulo, (txt) => { ponerTitulo(txt); pedirMiniLuego('cierre', 600); });
          const avCta = avisoMarca($cta, (txt) => { ponerCta(txt); pedirMiniLuego('cierre', 600); });
          const $card = h('div', {style: 'display:flex;flex-wrap:wrap;gap:10px;padding:10px 12px;border:1px solid var(--borde);border-radius:10px;margin-bottom:10px;background:#fafbfd'},
            cajaMini('cierre'),
            h('div', {style: 'flex:1 1 200px;min-width:0'},
              h('div', {style: 'font-weight:600'}, `${esp.nombre} · ${esp.segundos} s`),
              $detras,
              h('label', {}, 'Titular del cierre'), $titulo, avTitulo.$a,
              h('label', {}, 'Botón del cierre'), $cta, avCta.$a));
          tarjetas[esp.clave] = $card;
          return $card;
        }

        const c = (d.clips || {})[esp.clave] || {};
        const $palabras = h('span', {class: 'nota', style: 'margin:0 0 0 6px;font-weight:400'});
        const pintarPalabras = () => {
          const n = palabras(c.texto);
          const excede = n > LIMITE_PALABRAS;
          $palabras.textContent = n ? ` · ${n} palabra${n === 1 ? '' : 's'}${excede ? ` · máximo ${LIMITE_PALABRAS}` : ''}` : '';
          $palabras.style.color = excede ? '#dc2626' : n > MAX_PALABRAS ? '#b45309' : '';
        };
        const ponerTexto = (txt) => { c.texto = txt; guardar(esp.clave, c); pintarPalabras(); escribir(); pintarProblemas(); };
        pintarPalabras();
        const $texto = h('input', {type: 'text', value: c.texto || '', placeholder: 'p. ej. La recepción que *atiende*',
          oninput: (ev) => { ponerTexto(ev.target.value); av.pintar(); pedirMiniLuego(esp.clave, 600); }});
        const av = avisoMarca($texto, (txt) => { ponerTexto(txt); pedirMiniLuego(esp.clave, 600); });
        const $card = h('div', {style: 'display:flex;flex-wrap:wrap;gap:10px;padding:10px 12px;border:1px solid var(--borde);border-radius:10px;margin-bottom:10px'},
          cajaMini(esp.clave),
          h('div', {style: 'flex:1 1 200px;min-width:0'},
            h('div', {style: 'font-weight:600'}, `${esp.nombre} · ${esp.segundos} s`),
            $detras,
            h('label', {}, h('span', {}, 'Texto'), $palabras),
            $texto, av.$a,
            h('label', {}, 'Texto arriba / abajo'),
            segmentado([['arriba', 'Arriba'], ['abajo', 'Abajo']], c.posicion || 'abajo', (val) => {
              if (val === 'abajo') delete c.posicion; else c.posicion = val;
              guardar(esp.clave, c);
              repintar(); // vuelve a armar todo; al pintar se piden de nuevo todas las minis
            })));
        tarjetas[esp.clave] = $card;
        return $card;
      });
    }

    // ---- Sección 3: la voz en off (la voz, el sonido del clip y la frase de cada espacio) ----
    function seccionNarrador() {
      const realSeg = {}; // clave → segundos reales de la voz al escuchar (si no, el total se estima con las palabras)
      const $total = h('div', {style: 'margin:0 0 10px;font-weight:600'});
      const pintarTotal = () => {
        const y = totalDe(guia());
        let x = 0;
        let tiene = false;
        for (const esp of guia().espacios) {
          const n = palabras(narracionDe(esp.clave));
          if (!n) continue;
          tiene = true;
          x += realSeg[esp.clave] != null ? realSeg[esp.clave] : n / 2.5; // ~2.5 palabras por segundo
        }
        if (!tiene) { $total.textContent = ''; $total.style.color = ''; return; }
        const cabe = x <= y;
        $total.textContent = `Narración: ~${duracion(x)} de ${duracion(y)} del video`;
        if (!cabe) $total.textContent += ' — La narración no cabe en el video: acorta alguna frase o usa una guía más larga';
        $total.style.color = cabe ? '' : '#b45309';
      };
      const $probar = h('button', {class: 'mini', title: sinNarrador() ? 'El narrador no está instalado en esta PC' : '', disabled: sinNarrador(), onclick: async () => {
        $probar.disabled = true; $probar.textContent = '…';
        try {
          const r = await api('/api/narracion', json('POST', {texto: textoRubro(rubro().videoClipsPruebaVoz), voz: voz()}));
          await escuchar(r.ruta);
        } catch (e) { avisar(e.message); }
        $probar.disabled = false; $probar.textContent = '▶ Probar voz';
      }}, '▶ Probar voz');
      const $sugerir = h('button', {class: 'mini', onclick: async () => {
        if (guia().espacios.some((e) => narracionDe(e.clave)) && !confirm('Algunas frases ya están escritas. ¿Reemplazarlas todas por las que sugiera DeepSeek?')) return;
        $sugerir.disabled = true; $sugerir.textContent = '…';
        const r = await sugerir();
        $sugerir.disabled = false; $sugerir.textContent = rubro().sugerirNarracion;
        if (!r) return;
        for (const k of Object.keys(r)) ponerNarracion(k, r[k]);
        repintar();
      }}, rubro().sugerirNarracion);
      // El selector de la voz se llena con /api/voces (la carpeta de Chatterbox); mientras tanto queda vacío. Si no hay
      // narrador, se repinta una vez con la disponibilidad sabida para mostrar el recuadro y desactivar los botones.
      const $voz = h('div');
      (async () => {
        if (!VOCES) {
          try { VOCES = await api('/api/voces'); } catch { VOCES = {voces: [{id: 'neutra', nombre: 'Neutra'}], disponible: true}; }
          if (!VOCES.disponible) { repintar(); return; }
        }
        const $sel = segmentado(VOCES.voces.map((v) => [v.id, v.nombre]), vozDe(d), (val) => {
          if (sinNarrador()) return;
          if (val === 'neutra') delete d.voz; else d.voz = val;
          repintar();
        });
        if (sinNarrador()) { $sel.style.opacity = '0.55'; $sel.style.pointerEvents = 'none'; $sel.title = 'El narrador no está instalado en esta PC'; }
        poner($voz, $sel);
      })();
      pintarTotal();
      return [
        sinNarrador() && h('div', {style: 'background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:10px 12px;margin:0 0 12px'},
          h('div', {style: 'font-weight:600;color:#b45309'}, '🎙 El narrador no está instalado en esta PC: los videos se hacen sin voz (con su música).'),
          VOCES && VOCES.motivo && h('div', {style: 'font-size:12px;color:#b45309;margin-top:4px'}, VOCES.motivo)),
        $total,
        h('label', {}, 'Voz del narrador'),
        $voz,
        h('div', {style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px'}, $probar),
        h('div', {class: 'nota', style: 'margin:4px 0 0'}, 'La voz natural tarda unos segundos por frase la primera vez; después queda guardada.'),
        h('label', {}, 'Sonido del clip mientras habla'),
        segmentado([['normal', 'Normal'], ['bajo', 'Bajo'], ['mudo', 'Sin sonido']], d.sonidoClip || 'bajo', (val) => {
          if (val === 'bajo') delete d.sonidoClip; else d.sonidoClip = val;
          repintar();
        }),
        h('label', {}, 'Música de fondo'),
        segmentado([['normal', 'Normal'], ['baja', 'Baja'], ['no', 'Sin música']], d.musica || 'normal', (val) => {
          if (val === 'normal') delete d.musica; else d.musica = val;
          repintar();
        }),
        h('div', {style: 'margin:6px 0 12px'}, $sugerir),
        ...guia().espacios.map((esp) => h('div', {style: 'padding:10px 12px;border:1px solid var(--borde);border-radius:10px;margin-bottom:10px'},
          h('div', {style: 'font-weight:600'}, `${esp.nombre} · ${esp.segundos} s`),
          h('div', {class: 'nota', style: 'margin:2px 0 8px'}, esp.queGrabar),
          ...campoNarrador(esp.clave, esp.segundos, realSeg, pintarTotal))),
      ];
    }

    function pintar() {
      const g = guia();
      poner($cont,
        h('div', {class: 'nota', style: 'margin:0 0 8px'}, 'Tres pistas: el video (clips ordenados), los textos en pantalla y la voz, cada una en sus segundos.'),
        h('label', {}, 'Guía'),
        segmentado(GUIAS.map((x) => [x.clave, `${x.nombre} (~${Math.round(totalDe(x))} s)`]), d.guia || 'normal', (val) => {
          const previos = d.clips || {};
          d.guia = val;
          const clips = {};
          for (const e of guiaDe(d).espacios) if (previos[e.clave]) clips[e.clave] = previos[e.clave];
          d.clips = clips;
          repintar(); // la lista de video no depende de la guía; solo se podan los textos y el narrador
        }),
        h('div', {class: 'nota', style: 'margin:4px 0 14px'}, `Duración total: ${duracion(totalDe(g))}`),
        h('div', {style: 'margin:0 0 14px'}, $problemas),
        h('h4', {style: 'margin:0 0 10px;font-size:15px'}, '1 · Video'),
        ...seccionVideo(),
        h('h4', {style: 'margin:18px 0 10px;font-size:15px'}, '2 · Textos'),
        ...seccionTextos(),
        h('h4', {style: 'margin:18px 0 10px;font-size:15px'}, '3 · Narrador'),
        ...seccionNarrador());
      pintarProblemas(); // la caja "Antes de generar" al día
      // Pide las miniaturas de todos los espacios, en orden (la cola las dibuja de a una). Antes libera las URLs
      // viejas y quita del registro las tarjetas que ya no están (por si la guía cambió de espacios).
      for (const k of Object.keys(minis)) URL.revokeObjectURL(minis[k]);
      for (const k of Object.keys(minis)) delete minis[k];
      for (const k of Object.keys($minis)) if (!g.espacios.some((e) => e.clave === k)) delete $minis[k];
      for (const esp of g.espacios) pedirMini(esp.clave);
    }
    pintar();
    return [$cont];
  };

  // ---- El botón "🎬 Generar video" de la tarjeta (solo piezas ya en el mes, con su día) ----
  BOTONES_TARJETA.videosClips = ({mes, x, b}) => {
    const sinDia = x.dia == null;
    const cambios = !sinDia && b.hayCambios();
    const razon = sinDia ? 'Elige un día y guarda…' : cambios ? 'Guarda los cambios…' : '';
    return [
      h('button', {class: 'mini', disabled: sinDia || cambios, title: razon || '',
        onclick: (ev) => {
          ev.stopPropagation();
          abrirVideo({
            mes,
            slug: x.slug,
            nombre: tituloDe(x),
            canales: x.canales,
            formato: x.canales[0],
            plantilla: 'VideoClips',
            antes: async () => {
              const probs = problemasDe(x.datos);
              const errores = probs.filter((p) => p.nivel === 'error').map((p) => p.texto);
              if (errores.length) { avisar('No se puede generar todavía:\n' + errores.join('\n')); return false; }
              const avisoVoz = probs.filter((p) => p.nivel === 'aviso').map((p) => p.texto).join('\n');
              if (avisoVoz && !confirm(avisoVoz + '\n\n¿Generar de todos modos?')) return false;
              if (!b.hayCambios()) return true;
              if (!confirm('Hay cambios sin guardar y el video se hace con lo guardado. ¿Guardar los cambios y hacer el video?')) return false;
              await b.guardar();
              return true;
            },
            alCambiar: () => {},
          });
        }}, '🎬 Generar video'),
      razon ? h('div', {class: 'nota', style: 'color:#6b7280;margin:4px 0 0'}, razon) : null,
    ];
  };

  // VideoClips tiene un solo tipo de video, "Video con clips" (por dentro modo guion), sin editor de textos
  TIPOS_VIDEO_PARA = (plantilla) => (plantilla === 'VideoClips'
    ? [['guion', 'Video con clips', 'Los clips grabados con el celular, unidos con textos animados encima y el cierre de marca.']]
    : null);
})();
