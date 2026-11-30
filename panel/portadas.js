// Portadas para redes (#/portadas): las portadas de Facebook, LinkedIn, YouTube y X y la foto de perfil de la empresa
// activa. Se dibujan con src/portadas/Portada.tsx a partir de la configuración (logo, colores, lema, valores, contacto).
rutas.push([/^#\/portadas$/, verPortadas, 'portadas']);
document.querySelector('header nav').append(h('a', {href: '#/portadas', 'data-nav': 'portadas'}, 'Portadas'));

async function verPortadas() {
  const lista = await api('/api/portadas');
  const $boton = h('button', {class: 'primario', onclick: async () => {
    $boton.disabled = true;
    $boton.textContent = 'Dibujando… (unos segundos)';
    try {
      await api('/api/portadas', {method: 'POST'});
      avisar('Portadas listas');
      verPortadas();
    } catch (e) {
      avisar(`No se pudieron hacer: ${e.message}`);
      $boton.disabled = false;
      $boton.textContent = '🖼 Generar las portadas';
    }
  }}, lista.some((p) => p.ruta) ? '🖼 Generar de nuevo' : '🖼 Generar las portadas');
  const tarjeta = (p) => h('div', {class: 'tarjeta', style: 'display:flex;flex-direction:column;gap:10px'},
    h('div', {style: 'font-size:18px;font-weight:700'}, p.nombre),
    h('span', {class: 'chip', style: 'align-self:flex-start'}, `${p.ancho} × ${p.alto}`),
    p.ruta
      ? [h('img', {src: `/datos/${p.ruta}`, alt: p.nombre, style: `width:100%;border-radius:${p.red === 'perfil' ? '50%' : '10px'};border:1px solid var(--borde)`}),
         h('a', {href: `/datos/${p.ruta}`, download: `${clinica.nombre}-${p.red}.png`.replace(/[^\w.-]+/g, '-'), style: 'align-self:flex-start'},
           h('button', {class: 'primario'}, '⬇ Descargar'))]
      : h('span', {class: 'chip aviso', style: 'align-self:flex-start'}, 'Todavía no está hecha'));
  poner($vista,
    h('h1', {}, 'Portadas para redes'),
    h('p', {class: 'sub'}, `Las portadas y la foto de perfil de ${clinica.nombre}. Salen del logo, los colores, el lema, los valores y el contacto de la configuración: si cambias algo ahí, genéralas de nuevo. Lo importante queda al centro, donde no lo cortan el teléfono ni la foto de perfil.`),
    $boton,
    h('div', {class: 'tarjetas', style: 'margin-top:20px;grid-template-columns:repeat(auto-fill,minmax(420px,1fr))'}, lista.map(tarjeta)));
}
