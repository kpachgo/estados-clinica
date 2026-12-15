// La cuenta se comparte entre todas las empresas de esta computadora.
rutas.push([/^#\/elevenlabs$/, verElevenLabs, 'elevenlabs']);
document.querySelector('header nav').append(h('a', {href: '#/elevenlabs', 'data-nav': 'elevenlabs'}, 'Conexión con ElevenLabs'));

function saldoElevenLabs(quedan) {
  return 'quedan ' + quedan.toLocaleString('en-US').replaceAll(',', ' ') + ' créditos este mes';
}

async function verElevenLabs() {
  const $pantalla = h('div', {}, h('h1', {}, 'Conexión con ElevenLabs'));
  const $contenido = h('div', {}, 'Consultando la conexión…');
  $pantalla.append($contenido);
  poner($vista, $pantalla);
  let datos;
  try {
    datos = await api('/api/elevenlabs');
  } catch (e) {
    poner($contenido, h('p', {class: 'sub'}, e.message));
    return;
  }

  const $estado = h('p', {class: 'sub'});
  const $resultado = h('p', {role: 'status'});
  const $clave = h('input', {id: 'claveVoz', type: 'password', autocomplete: 'new-password'});
  const $ayuda = h('p', {class: 'nota'});
  const $voz = h('select', {id: 'vozDefecto'});
  const $modelo = h('select', {id: 'modeloVoz'},
    h('option', {value: 'eleven_multilingual_v2'}, 'eleven_multilingual_v2 · Recomendado para español'),
    h('option', {value: 'eleven_v4'}, 'eleven_v4 · Mejor calidad, gasta más'));
  let quitar = false;
  let voces = [];
  let inicial;
  const hayCambios = () => quitar || Boolean($clave.value.trim()) || $modelo.value !== datos.modelo || $voz.value !== inicial;

  function pintarEstado(s) {
    const final = datos.final ? ' · clave …' + datos.final : '';
    const plan = s.plan ? ' · plan ' + s.plan[0].toUpperCase() + s.plan.slice(1) : '';
    $estado.textContent = !datos.puesta ? 'Sin conectar: pega tu clave de ElevenLabs'
      : s.quedan == null ? 'Clave guardada' + final + ' · Usa Probar conexión para verificarla.'
      : '✅ Conectado' + final + plan + ' · ' + saldoElevenLabs(s.quedan);
  }

  function pintarClave() {
    $clave.disabled = datos.deEntorno || quitar;
    $quitar.disabled = !datos.puesta || datos.deEntorno;
    $quitar.textContent = quitar ? 'Deshacer' : 'Quitar clave';
    $ayuda.textContent = datos.deEntorno ? 'Esta PC usa ELEVENLABS_API_KEY. Para cambiarla, modifica la variable de entorno.'
      : quitar ? 'La clave se quitará al guardar.'
      : datos.puesta ? 'Déjalo vacío para conservar la clave actual.' : 'Guarda la clave para cargar las voces de tu cuenta.';
  }

  async function cargar() {
    const lista = datos.puesta ? await api('/api/voces').catch((e) => ({voces: [], motivo: e.message})) : {voces: []};
    voces = lista.voces;
    pintarEstado(datos);
    quitar = false;
    $clave.value = '';
    pintarClave();
    $modelo.value = datos.modelo;
    poner($voz, voces.length ? voces.map((v) => h('option', {value: v.id}, v.nombre)) : h('option', {value: ''}, 'Sin voces disponibles'));
    if (voces.some((v) => v.id === datos.vozDefecto)) $voz.value = datos.vozDefecto;
    inicial = $voz.value;
    $voz.disabled = $escuchar.disabled = !voces.length;
    $resultado.textContent = lista.motivo || '';
    return lista.motivo;
  }

  async function guardar() {
    const cambios = {modelo: $modelo.value};
    if (quitar) cambios.apiKey = '';
    else if ($clave.value.trim()) cambios.apiKey = $clave.value.trim();
    if (voces.length) cambios.vozDefecto = $voz.value;
    datos = await api('/api/elevenlabs', json('PUT', cambios));
    await cargar();
    avisar('Cambios guardados');
  }

  async function ejecutar(accion) {
    $form.disabled = true;
    $resultado.textContent = 'Un momento…';
    try {
      await accion();
    } catch (e) {
      $resultado.textContent = e.message;
    } finally {
      $form.disabled = false;
    }
  }

  const $quitar = h('button', {class: 'mini', onclick: () => {
    if (!quitar && !confirm('¿Quitar la clave de ElevenLabs de esta PC al guardar?')) return;
    quitar = !quitar;
    $clave.value = '';
    pintarClave();
  }}, 'Quitar clave');

  const $probar = h('button', {onclick: () => ejecutar(async () => {
    if (hayCambios()) {
      if (!confirm('¿Desea guardar los cambios antes de probar la conexión?')) {
        $resultado.textContent = '';
        return;
      }
      await guardar();
    }
    const r = await api('/api/elevenlabs/probar', {method: 'POST'});
    if (!r.ok) {
      pintarEstado(r);
      $resultado.textContent = r.error;
      return;
    }
    // Los permisos se pueden cambiar en ElevenLabs sin cambiar ni volver a pegar la clave.
    datos = {...datos, plan: r.plan, quedan: r.quedan};
    const motivo = await cargar();
    $resultado.textContent = motivo || '✅ Conexión correcta.';
  })}, 'Probar conexión');

  const $escuchar = h('button', {onclick: () => ejecutar(async () => {
    if (quitar || $clave.value.trim() || $modelo.value !== datos.modelo) {
      $resultado.textContent = 'Guarda la clave y el modelo antes de escuchar la voz.';
      return;
    }
    const texto = rubro().videoClipsPruebaVoz.replaceAll('{nombre}', clinica.nombre || '').replaceAll('{cta}', clinica.cta || '');
    const r = await api('/api/narracion', json('POST', {texto, voz: $voz.value}));
    await new Audio('/datos/' + r.ruta).play();
    $resultado.textContent = '';
  })}, '▶ Escuchar');

  const fila = 'display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px';
  const $form = h('fieldset', {style: 'border:0;margin:0;padding:0;min-width:0;max-width:760px'},
    h('div', {class: 'tarjeta'},
      h('label', {for: 'claveVoz'}, 'Clave de ElevenLabs'),
      h('div', {style: fila}, h('div', {style: 'flex:1;min-width:180px'}, $clave), $quitar),
      $ayuda,
      h('a', {href: 'https://elevenlabs.io/app/settings/api-keys', target: '_blank', rel: 'noopener noreferrer'}, 'Abrir mis claves en ElevenLabs ↗'),
      h('label', {for: 'vozDefecto'}, 'Voz por defecto'),
      h('div', {style: fila}, h('div', {style: 'flex:1;min-width:180px'}, $voz), $escuchar),
      h('p', {class: 'nota'}, 'Se usa en los videos sin voz elegida. Escuchar una muestra nueva consume créditos.'),
      h('label', {for: 'modeloVoz'}, 'Modelo'), $modelo),
    h('div', {style: fila},
      h('button', {class: 'primario', onclick: () => ejecutar(guardar)}, 'Guardar'),
      h('button', {onclick: verElevenLabs}, 'Descartar'), $probar), $resultado);
  await cargar();
  if (!$pantalla.isConnected) return;
  pendiente = {hayCambios, guardar};
  poner($contenido, $estado, h('p', {class: 'nota'}, 'Esta configuración se comparte entre todas las empresas de esta PC.'), $form);
}
