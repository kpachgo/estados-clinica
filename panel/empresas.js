// Multiempresa: la pantalla para elegir con qué empresa se trabaja (#/empresas) y el botón de la empresa en el encabezado.
// Cambiar de empresa reinicia el servidor (panel/iniciar.ts): aquí se espera a que vuelva y se recarga.
const RUBROS_EMPRESA = [['clinica', 'Clínica'], ['software', 'Software']];
const nombreRubro = (r) => (RUBROS_EMPRESA.find((x) => x[0] === r) || [r, r])[1];

rutas.push([/^#\/empresas$/, verEmpresas, 'empresas']);

// El botón con la empresa activa, al principio del menú
(async () => {
  const {activa, empresas} = await api('/api/empresas');
  const yo = empresas.find((e) => e.id === activa);
  document.querySelector('header nav').prepend(
    h('a', {href: '#/empresas', 'data-nav': 'empresas', title: 'Cambiar de empresa'}, `🏢 ${yo ? yo.nombre : activa} ▾`));
})();

async function verEmpresas() {
  const {activa, empresas} = await api('/api/empresas');
  const tarjeta = (e) => h('div', {class: 'tarjeta', style: 'display:flex;flex-direction:column;gap:10px;align-items:flex-start'},
    e.logo ? h('img', {src: `/api/empresa-logo?id=${e.id}`, alt: '', style: 'height:56px;max-width:220px;object-fit:contain'}) : null,
    h('div', {style: 'font-size:21px;font-weight:700'}, e.nombre),
    h('span', {class: 'chip'}, nombreRubro(e.rubro)),
    e.id === activa
      ? h('span', {class: 'chip ok'}, '✓ Trabajando aquí')
      : h('button', {class: 'primario', onclick: () => cambiarEmpresa(e)}, 'Trabajar con esta'));
  poner($vista,
    h('h1', {}, 'Empresas'),
    h('p', {class: 'sub'}, 'Cada empresa tiene su configuración, su biblioteca y sus meses. El programa es el mismo: una mejora sirve para todas.'),
    h('div', {class: 'tarjetas'}, empresas.map(tarjeta)),
    h('h2', {style: 'margin-top:28px'}, 'Nueva empresa'),
    formNuevaEmpresa(activa));
}

function formNuevaEmpresa(activa) {
  const corto = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  let tocado = false;
  const $nombre = h('input', {type: 'text', placeholder: 'Nombre (ej. Clínica Sonrisas)', oninput: () => { if (!tocado) $id.value = corto($nombre.value); }});
  const $id = h('input', {type: 'text', placeholder: 'nombre-corto (la carpeta)', oninput: () => { tocado = true; }});
  const $rubro = h('select', {}, RUBROS_EMPRESA.map(([v, t]) => h('option', {value: v}, t)));
  return h('div', {style: 'display:flex;flex-direction:column;gap:8px;max-width:440px'},
    h('label', {}, 'Nombre'), $nombre,
    h('label', {}, 'Nombre corto'), $id,
    h('label', {}, 'Tipo'), $rubro,
    h('p', {class: 'nota'}, 'Empieza con los colores, logos y letra de la empresa actual: cámbialos en su configuración.'),
    h('button', {class: 'primario', onclick: async () => {
      try {
        await api('/api/empresas', {method: 'POST', body: JSON.stringify({id: $id.value.trim(), nombre: $nombre.value.trim(), rubro: $rubro.value, desde: activa})});
        avisar('Empresa creada');
        verEmpresas();
      } catch (e) { avisar('No se pudo crear: ' + e.message); }
    }}, '＋ Crear empresa'));
}

async function cambiarEmpresa(e) {
  if (!confirm(`¿Trabajar con ${e.nombre}? El panel se reinicia (unos segundos).`)) return;
  await api('/api/empresa', {method: 'POST', body: JSON.stringify({id: e.id})});
  poner($vista, h('h1', {}, `Cambiando a ${e.nombre}…`), h('p', {class: 'sub'}, 'Preparando el motor de esa empresa.'));
  // El servidor viejo se apaga y el nuevo arranca en el mismo puerto
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const est = await fetch('/api/estado').then((r) => r.json()).catch(() => null);
    if (est && est.empresa === e.id) { location.hash = '#/'; return location.reload(); }
  }
  avisar('El panel no volvió: revisa la terminal');
}
