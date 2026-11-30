// Hoy (#/hoy o #/hoy/AAAA-MM-DD): lo que toca publicar ese día, en una rejilla cómoda para PC y teléfono.
// Cada pieza conserva su imagen, video, texto y estado en meses/AAAA-MM/publicadas.json.
rutas.push([/^#\/hoy(?:\/(\d{4}-\d{2}-\d{2}))?$/, verHoy, 'hoy']);
document.querySelector('header nav a[data-nav="meses"]').after(h('a', {href: '#/hoy', 'data-nav': 'hoy'}, 'Hoy'));

const enEstaPC = ['localhost', '127.0.0.1'].includes(location.hostname);
const fechaIso = (f) =>
  `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;

// Copiar sin navigator.clipboard: en el teléfono el panel va por http y ahí el portapapeles moderno no existe.
function copiarTexto(texto) {
  const area = h('textarea', {style: 'position:fixed;opacity:0'}, texto);
  document.body.append(area);
  area.select();
  const ok = document.execCommand('copy');
  area.remove();
  avisar(ok ? 'Texto copiado' : 'No se pudo copiar: mantén presionado el texto');
}

async function verHoy(fecha) {
  const f = fecha ? new Date(`${fecha}T12:00`) : new Date();
  const mes = fechaIso(f).slice(0, 7);
  const dia = f.getDate();
  const fechaActual = fechaIso(f);
  const esHoy = fechaActual === fechaIso(new Date());
  const otroDia = (n) => {
    const x = new Date(f);
    x.setDate(x.getDate() + n);
    return `#/hoy/${fechaIso(x)}`;
  };
  const titulo = f.toLocaleDateString('es', {weekday: 'long', day: 'numeric', month: 'long'});
  const $cuenta = h('b', {style: 'font-size:14px;white-space:nowrap'}, 'Cargando…');
  const cabeza = h(
    'div',
    {
      style:
        'display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;' +
        'padding:10px 12px;margin-bottom:16px;background:#fff;border:1px solid var(--borde);border-radius:14px',
    },
    h(
      'div',
      {style: 'display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap'},
      h('a', {class: 'boton mini', href: otroDia(-1), title: 'Día anterior'}, '◀'),
      h('strong', {style: 'font-size:17px'}, esHoy ? `Hoy · ${titulo}` : titulo),
      h('a', {class: 'boton mini', href: otroDia(1), title: 'Día siguiente'}, '▶'),
      !esHoy && h('a', {href: '#/hoy', style: 'font-size:14px'}, 'Ir a hoy'),
    ),
    $cuenta,
  );

  let salida, marcas, cal;
  try {
    [salida, marcas, cal] = await Promise.all([
      api(`/api/salida?mes=${mes}`),
      api(`/api/publicadas?mes=${mes}`),
      api(`/api/mes?mes=${mes}`),
    ]);
  } catch {
    $cuenta.textContent = '0 de 0 publicadas';
    return poner(
      $vista,
      h(
        'div',
        {style: 'max-width:1200px;margin:0 auto'},
        cabeza,
        h('p', {class: 'sub'}, `${nombreMes(mes)} todavía no está armado.`),
      ),
    );
  }
  enfoqueMes = cal.enfoque || {}; // La vista previa usa el botón del mes.
  // Primero las historias, luego las publicaciones.
  const piezas = salida.piezas
    .filter((p) => p.dia === dia)
    .sort((a, b) => (a.formato === b.formato ? 0 : a.formato === 'estado' ? -1 : 1));

  const tarjeta = (p) => {
    const publicada = marcas[p.id];
    const estado = publicada
      ? ['Publicada ✓', ' ok']
      : p.lista
        ? ['Lista para publicar', '']
        : ['Falta generar', ' aviso'];
    const proporcion = p.formato === 'estado' ? '9 / 16' : '4 / 5';
    const $img = h('img', {
      alt: p.formato === 'estado' ? 'Historia' : 'Publicación',
      loading: 'lazy',
      style:
        `width:100%;height:auto;aspect-ratio:${proporcion};max-height:420px;object-fit:contain;` +
        'border-radius:12px;display:block;background:#e7ecf1;cursor:zoom-in',
      onclick: () => {
        const url = $img.getAttribute('src');
        if (url) ampliar(url);
      },
    });
    if (p.lista) $img.src = `/datos/meses/${mes}/salida/${p.ruta}`;
    else if (enEstaPC) {
      dibujarPieza(p.props)
        .then((blob) => {
          $img.src = URL.createObjectURL(blob);
        })
        .catch(() => {});
    }
    return h(
      'article',
      {class: 'tarjeta', style: 'display:flex;flex-direction:column;gap:12px;padding:16px;min-width:0'},
      h(
        'div',
        {style: 'display:flex;justify-content:space-between;align-items:center;gap:8px'},
        h('b', {style: 'font-size:18px'}, p.formato === 'estado' ? 'Historia' : 'Publicación'),
        h('span', {class: 'chip' + estado[1]}, estado[0]),
      ),
      p.lista || enEstaPC
        ? $img
        : h(
            'p',
            {class: 'nota', style: 'margin:0'},
            'Todavía no está generada: genera el mes en la PC (paso ⑤).',
          ),
      h(
        'div',
        {style: 'display:flex;gap:8px;flex-wrap:wrap'},
        p.lista &&
          h(
            'a',
            {href: `/datos/meses/${mes}/salida/${p.ruta}`, download: p.nombre},
            h('button', {class: 'primario'}, '⬇ Imagen'),
          ),
        p.videos.map((z) =>
          h(
            'a',
            {href: `/datos/meses/${mes}/salida/${z.archivo}`, download: z.ruta.split('/').pop()},
            h(
              'button',
              {},
              `⬇ Video${
                p.videos.length > 1
                  ? ` (${(TIPOS_VIDEO.find((t) => t[0] === z.modo) || [, z.modo])[1]})`
                  : ''
              }`,
            ),
          ),
        ),
      ),
      p.texto &&
        h(
          'details',
          {style: 'border-top:1px solid var(--borde);padding-top:10px'},
          h('summary', {style: 'cursor:pointer;font-weight:600'}, '📋 Ver y copiar texto'),
          h(
            'textarea',
            {rows: 6, readonly: true, style: 'width:100%;font:inherit;font-size:15px;margin-top:10px'},
            p.texto,
          ),
          h('button', {style: 'margin-top:8px', onclick: () => copiarTexto(p.texto)}, '📋 Copiar texto'),
        ),
      h(
        'button',
        {
          class: publicada ? '' : 'primario',
          style: 'margin-top:auto;justify-content:center;width:100%',
          onclick: async () => {
            try {
              marcas = await api(`/api/publicadas?mes=${mes}`, json('PUT', {id: p.id, publicada: !publicada}));
              pintar();
            } catch (e) {
              avisar('No se pudo: ' + e.message);
            }
          },
        },
        publicada ? 'Desmarcar' : '✓ Ya la publiqué',
      ),
    );
  };

  function pintar() {
    const hechas = piezas.filter((p) => marcas[p.id]).length;
    $cuenta.textContent = `${hechas} de ${piezas.length} publicadas`;
    poner(
      $vista,
      h(
        'div',
        {style: 'max-width:1200px;margin:0 auto'},
        cabeza,
        piezas.length
          ? h(
              'div',
              {
                style:
                  'display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;align-items:stretch',
              },
              piezas.map(tarjeta),
            )
          : h('p', {class: 'sub', style: 'text-align:center'}, 'Este día no toca publicar nada.'),
      ),
    );
  }
  pintar();
}
