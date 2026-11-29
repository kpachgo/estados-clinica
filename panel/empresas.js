// Multiempresa: elegir con qué empresa se trabaja, desde el encabezado o desde #/empresas.
// Cambiar de empresa reinicia el servidor (panel/iniciar.ts): aquí se espera a que vuelva y se recarga.
const RUBROS_EMPRESA = [
  ['clinica', 'Clínica'],
  ['software', 'Software'],
];
const nombreRubro = (r) => (RUBROS_EMPRESA.find((x) => x[0] === r) || [r, r])[1];

rutas.push([/^#\/empresas$/, verEmpresas, 'empresas']);

// El selector queda fuera del nav para que el menú no se recorte en el teléfono.
(async () => {
  const {activa, empresas} = await api('/api/empresas');
  const yo = empresas.find((e) => e.id === activa);
  let $menu = null;

  const cerrarMenu = () => {
    if (!$menu) return;
    $menu.remove();
    $menu = null;
    $boton.setAttribute('aria-expanded', 'false');
  };

  const abrirMenu = () => {
    if ($menu) return cerrarMenu();
    const rect = $boton.getBoundingClientRect();
    const ancho = Math.min(320, window.innerWidth - 24);
    const izquierda = Math.min(
      window.scrollX + window.innerWidth - ancho - 12,
      Math.max(window.scrollX + 12, rect.left + window.scrollX),
    );
    $menu = h(
      'div',
      {
        style:
          `position:absolute;z-index:20;top:${rect.bottom + window.scrollY + 6}px;left:${izquierda}px;` +
          `width:${ancho}px;padding:8px;background:#fff;border:1px solid var(--borde);border-radius:12px;` +
          'box-shadow:0 12px 30px rgba(15,27,38,.16)',
      },
      empresas.map((e) =>
        h(
          'button',
          {
            style:
              'display:flex;align-items:center;gap:10px;width:100%;padding:8px;border:0;background:#fff;' +
              'border-radius:8px;text-align:left',
            onclick: () => {
              cerrarMenu();
              if (e.id !== activa) cambiarEmpresa(e);
            },
          },
          e.logo &&
            h('img', {
              src: `/api/empresa-logo?id=${e.id}`,
              alt: '',
              style: 'width:30px;height:30px;object-fit:contain;flex:0 0 30px',
            }),
          h('span', {style: 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis'}, e.nombre),
          e.id === activa && h('span', {style: 'color:var(--ok);font-weight:700'}, '✓'),
        ),
      ),
      h('div', {style: 'border-top:1px solid var(--borde);margin:6px 0'}),
      h(
        'a',
        {
          href: '#/empresas',
          style: 'display:block;padding:9px 10px;border-radius:8px;color:inherit;text-decoration:none;font-weight:600',
          onclick: cerrarMenu,
        },
        'Administrar empresas…',
      ),
    );
    document.body.append($menu);
    $boton.setAttribute('aria-expanded', 'true');
  };

  const $boton = h(
    'button',
    {
      title: 'Cambiar de empresa',
      'aria-haspopup': 'menu',
      'aria-expanded': 'false',
      style: 'border-radius:999px;padding:8px 14px;white-space:nowrap',
      onclick: (e) => {
        e.stopPropagation();
        abrirMenu();
      },
    },
    `🏢 ${yo ? yo.nombre : activa} ▾`,
  );
  document.querySelector('header nav').prepend($boton);
  document.addEventListener('click', (e) => {
    if ($menu && !$menu.contains(e.target)) cerrarMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarMenu();
  });
  window.addEventListener('resize', cerrarMenu);
  window.addEventListener('scroll', cerrarMenu, true);
})();

async function verEmpresas() {
  const {activa, empresas} = await api('/api/empresas');
  const ordenadas = [...empresas].sort((a, b) => Number(b.id === activa) - Number(a.id === activa));
  const tarjeta = (e) => {
    const esActiva = e.id === activa;
    return h(
      'div',
      {
        class: 'tarjeta',
        style:
          'display:flex;flex-direction:column;gap:10px;align-items:flex-start;' +
          (esActiva ? 'border-color:var(--p)' : 'cursor:pointer'),
        onclick: esActiva ? null : () => cambiarEmpresa(e),
      },
      e.logo
        ? h('img', {
            src: `/api/empresa-logo?id=${e.id}`,
            alt: '',
            style: 'height:56px;max-width:220px;object-fit:contain',
          })
        : null,
      h('div', {style: 'font-size:21px;font-weight:700'}, e.nombre),
      h('span', {class: 'chip'}, nombreRubro(e.rubro)),
      esActiva
        ? h('span', {class: 'chip ok'}, '✓ Trabajando aquí')
        : h(
            'button',
            {
              class: 'primario',
              onclick: (ev) => {
                ev.stopPropagation();
                cambiarEmpresa(e);
              },
            },
            'Trabajar con esta',
          ),
    );
  };
  const $formulario = h(
    'div',
    {style: 'display:none;margin-top:16px'},
    h('h2', {style: 'margin-top:0'}, 'Nueva empresa'),
    formNuevaEmpresa(activa),
  );
  const $mostrarFormulario = h(
    'button',
    {
      style: 'margin-top:28px',
      onclick: () => {
        const mostrar = $formulario.style.display === 'none';
        $formulario.style.display = mostrar ? 'block' : 'none';
        $mostrarFormulario.textContent = mostrar ? 'Cancelar' : '＋ Nueva empresa';
      },
    },
    '＋ Nueva empresa',
  );
  poner(
    $vista,
    h('h1', {}, 'Empresas'),
    h(
      'p',
      {class: 'sub'},
      'Cada empresa tiene su configuración, su biblioteca y sus meses. El programa es el mismo: una mejora sirve ' +
        'para todas.',
    ),
    h('p', {class: 'nota', style: 'margin:0 0 18px'}, 'Cambiar de empresa reinicia el panel (unos segundos).'),
    h('div', {class: 'tarjetas'}, ordenadas.map(tarjeta)),
    $mostrarFormulario,
    $formulario,
  );
}

function formNuevaEmpresa(activa) {
  const corto = (t) =>
    t
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40);
  let tocado = false;
  const $nombre = h('input', {
    type: 'text',
    placeholder: 'Nombre (ej. Clínica Sonrisas)',
    oninput: () => {
      if (!tocado) $id.value = corto($nombre.value);
    },
  });
  const $id = h('input', {
    type: 'text',
    placeholder: 'nombre-corto (la carpeta)',
    oninput: () => {
      tocado = true;
    },
  });
  const $rubro = h('select', {}, RUBROS_EMPRESA.map(([v, t]) => h('option', {value: v}, t)));
  return h(
    'div',
    {style: 'display:flex;flex-direction:column;gap:8px;max-width:440px'},
    h('label', {}, 'Nombre'),
    $nombre,
    h('label', {}, 'Nombre corto'),
    $id,
    h('label', {}, 'Tipo'),
    $rubro,
    h(
      'p',
      {class: 'nota'},
      'Empieza con los colores, logos y letra de la empresa actual: cámbialos en su configuración.',
    ),
    h(
      'button',
      {
        class: 'primario',
        onclick: async () => {
          try {
            await api('/api/empresas', {
              method: 'POST',
              body: JSON.stringify({
                id: $id.value.trim(),
                nombre: $nombre.value.trim(),
                rubro: $rubro.value,
                desde: activa,
              }),
            });
            avisar('Empresa creada');
            verEmpresas();
          } catch (e) {
            avisar('No se pudo crear: ' + e.message);
          }
        },
      },
      '＋ Crear empresa',
    ),
  );
}

async function cambiarEmpresa(e) {
  if (!confirm(`¿Trabajar con ${e.nombre}? El panel se reinicia (unos segundos).`)) return;
  await api('/api/empresa', {method: 'POST', body: JSON.stringify({id: e.id})});
  poner(
    $vista,
    h('h1', {}, `Cambiando a ${e.nombre}…`),
    h('p', {class: 'sub'}, 'Preparando el motor de esa empresa.'),
  );
  // El servidor viejo se apaga y el nuevo arranca en el mismo puerto.
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const est = await fetch('/api/estado')
      .then((r) => r.json())
      .catch(() => null);
    if (est && est.empresa === e.id) {
      location.hash = '#/';
      return location.reload();
    }
  }
  avisar('El panel no volvió: revisa la terminal');
}
