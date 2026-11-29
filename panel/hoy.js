// Hoy (#/hoy o #/hoy/AAAA-MM-DD): lo que toca publicar ese día, pensado para el teléfono. Cada pieza con su imagen,
// su video, su texto con "Copiar" y su estado: Falta generar → Lista → Publicada (meses/AAAA-MM/publicadas.json).
// En el teléfono se abre con `npm run telefono` (servidor.ts deja leer y marcar, nada más).
rutas.push([/^#\/hoy(?:\/(\d{4}-\d{2}-\d{2}))?$/, verHoy, 'hoy']);
document.querySelector('header nav a[data-nav="meses"]').after(h('a', {href: '#/hoy', 'data-nav': 'hoy'}, 'Hoy'));

const enEstaPC = ['localhost', '127.0.0.1'].includes(location.hostname);
const fechaIso = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;

// Copiar sin navigator.clipboard: en el teléfono el panel va por http (sin https) y ahí el portapapeles moderno no existe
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
  const otroDia = (n) => { const x = new Date(f); x.setDate(x.getDate() + n); return `#/hoy/${fechaIso(x)}`; };
  const titulo = f.toLocaleDateString('es', {weekday: 'long', day: 'numeric', month: 'long'});
  const cabeza = h('div', {style: 'display:flex;align-items:center;gap:10px;justify-content:space-between;margin-bottom:16px'},
    h('a', {href: otroDia(-1)}, h('button', {}, '◀')),
    h('div', {style: 'text-align:center'},
      h('h1', {style: 'margin:0;font-size:26px'}, fechaIso(f) === fechaIso(new Date()) ? 'Hoy' : titulo[0].toUpperCase() + titulo.slice(1)),
      h('div', {class: 'nota', style: 'margin:0'}, fechaIso(f) === fechaIso(new Date()) ? titulo : h('a', {href: '#/hoy'}, 'Ir a hoy'))),
    h('a', {href: otroDia(1)}, h('button', {}, '▶')));

  let salida, marcas, cal;
  try {
    [salida, marcas, cal] = await Promise.all([api(`/api/salida?mes=${mes}`), api(`/api/publicadas?mes=${mes}`), api(`/api/mes?mes=${mes}`)]);
  } catch {
    return poner($vista, h('div', {style: 'max-width:560px;margin:0 auto'}, cabeza, h('p', {class: 'sub'}, `${nombreMes(mes)} todavía no está armado.`)));
  }
  enfoqueMes = cal.enfoque || {}; // la vista previa con el botón del mes
  // Primero las historias, luego las publicaciones
  const piezas = salida.piezas.filter((p) => p.dia === dia).sort((a, b) => (a.formato === b.formato ? 0 : a.formato === 'estado' ? -1 : 1));

  const tarjeta = (p) => {
    const publicada = marcas[p.id];
    const estado = publicada ? ['Publicada ✓', ' ok'] : p.lista ? ['Lista para publicar', ''] : ['Falta generar', ' aviso'];
    const $img = h('img', {alt: '', style: 'width:100%;border-radius:12px;display:block;background:#e7ecf1'});
    if (p.lista) $img.src = `/datos/meses/${mes}/salida/${p.ruta}`;
    else if (enEstaPC) dibujarPieza(p.props).then((blob) => { $img.src = URL.createObjectURL(blob); }).catch(() => {});
    return h('div', {class: 'tarjeta', style: 'display:flex;flex-direction:column;gap:12px'},
      h('div', {style: 'display:flex;justify-content:space-between;align-items:center;gap:8px'},
        h('b', {style: 'font-size:18px'}, p.formato === 'estado' ? 'Historia' : 'Publicación'),
        h('span', {class: 'chip' + estado[1]}, estado[0])),
      p.lista || enEstaPC ? $img : h('p', {class: 'nota', style: 'margin:0'}, 'Todavía no está generada: genera el mes en la PC (paso ⑤).'),
      h('div', {style: 'display:flex;gap:8px;flex-wrap:wrap'},
        p.lista && h('a', {href: `/datos/meses/${mes}/salida/${p.ruta}`, download: p.nombre}, h('button', {class: 'primario'}, '⬇ Imagen')),
        p.videos.map((z) => h('a', {href: `/datos/meses/${mes}/salida/${z.archivo}`, download: z.ruta.split('/').pop()},
          h('button', {}, `⬇ Video${p.videos.length > 1 ? ` (${(TIPOS_VIDEO.find((t) => t[0] === z.modo) || [, z.modo])[1]})` : ''}`)))),
      p.texto && [
        h('textarea', {rows: 6, readonly: true, style: 'width:100%;font:inherit;font-size:15px'}, p.texto),
        h('button', {onclick: () => copiarTexto(p.texto)}, '📋 Copiar texto'),
      ],
      h('button', {class: publicada ? '' : 'primario', onclick: async () => {
        try {
          marcas = await api(`/api/publicadas?mes=${mes}`, json('PUT', {id: p.id, publicada: !publicada}));
          pintar();
        } catch (e) { avisar('No se pudo: ' + e.message); }
      }}, publicada ? 'Desmarcar (no está publicada)' : '✓ Ya la publiqué'));
  };

  function pintar() {
    const hechas = piezas.filter((p) => marcas[p.id]).length;
    poner($vista, h('div', {style: 'max-width:560px;margin:0 auto'},
      cabeza,
      piezas.length
        ? [h('p', {class: 'sub', style: 'text-align:center'}, `${hechas} de ${piezas.length} publicadas`),
           h('div', {style: 'display:flex;flex-direction:column;gap:16px'}, piezas.map(tarjeta))]
        : h('p', {class: 'sub', style: 'text-align:center'}, 'Este día no toca publicar nada.')));
  }
  pintar();
}
