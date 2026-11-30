// Configuración local de la conexión con Meta. Por ahora solo guarda y prueba las credenciales;
// la publicación automática todavía no usa estos datos.
rutas.push([/^#\/meta$/, verMeta, 'meta']);
document.querySelector('header nav').append(h('a', {href: '#/meta', 'data-nav': 'meta'}, 'Conexión con Meta'));

async function verMeta() {
  let datos = await api('/api/meta');
  const claves = ['activada', 'version', 'appId', 'paginaId', 'instagramId', 'whatsappNumeroId', 'whatsappCuentaId'];
  const secretos = {};
  const controles = {};
  const $resultados = h('div', {style: 'margin-top:16px'});

  const normalizar = (x) => ({
    activada: Boolean(x.activada),
    version: x.version || 'v23.0',
    appId: x.appId || '',
    paginaId: x.paginaId || '',
    instagramId: x.instagramId || '',
    whatsappNumeroId: x.whatsappNumeroId || '',
    whatsappCuentaId: x.whatsappCuentaId || '',
  });
  Object.assign(datos, normalizar(datos));
  let guardado = JSON.stringify(normalizar(datos));

  const cambio = () => poner($resultados);

  function campoTexto(etiqueta, clave, nota, esId = false) {
    const $error = h('p', {class: 'nota', style: 'color:#b42318;margin-top:5px;display:none'},
      'Este ID debe llevar solamente dígitos.');
    const validar = () => {
      $error.style.display = esId && datos[clave] && !/^\d+$/.test(datos[clave]) ? 'block' : 'none';
    };
    const $input = h('input', {
      type: 'text',
      value: datos[clave],
      inputmode: esId ? 'numeric' : null,
      autocomplete: 'off',
      oninput: (e) => {
        datos[clave] = e.target.value;
        validar();
        cambio();
      },
    });
    controles[clave] = $input;
    validar();
    return h('div', {}, h('label', {}, etiqueta), $input, $error, h('p', {class: 'nota'}, nota));
  }

  function campoSecreto(etiqueta, clave, nota) {
    const estado = secretos[clave] = {
      accion: 'intacto',
      valor: '',
      puesto: Boolean(datos[clave] && datos[clave].puesto),
      final: (datos[clave] && datos[clave].final) || '',
    };
    const $input = h('input', {
      type: 'password',
      autocomplete: 'new-password',
      style: 'width:100%;min-width:180px',
      oninput: (e) => {
        estado.valor = e.target.value;
        estado.accion = estado.valor ? 'cambiar' : 'intacto';
        actualizar();
        cambio();
      },
    });
    const $ver = h('button', {
      type: 'button',
      class: 'mini',
      title: 'Mostrar u ocultar lo escrito',
      onclick: () => {
        $input.type = $input.type === 'password' ? 'text' : 'password';
        $ver.textContent = $input.type === 'password' ? '👁' : '🙈';
      },
    }, '👁');
    const $quitar = h('button', {
      type: 'button',
      class: 'mini',
      onclick: () => {
        if (estado.accion === 'quitar') {
          estado.accion = 'intacto';
          actualizar();
          cambio();
          return;
        }
        estado.valor = '';
        estado.accion = 'quitar';
        $input.value = '';
        $input.type = 'password';
        $ver.textContent = '👁';
        actualizar();
        cambio();
      },
    }, 'Quitar');
    function actualizar() {
      if (estado.accion === 'quitar') $input.placeholder = 'Se quitará al guardar';
      else if (estado.puesto) $input.placeholder = `Guardado · termina en ${estado.final}`;
      else $input.placeholder = 'Escribe el secreto';
      $quitar.textContent = estado.accion === 'quitar' ? 'Deshacer' : 'Quitar';
      $quitar.disabled = estado.accion !== 'quitar' && !estado.puesto && !estado.valor;
    }
    estado.actualizar = actualizar;
    estado.input = $input;
    estado.ver = $ver;
    actualizar();
    return h('div', {},
      h('label', {}, etiqueta),
      h('div', {style: 'display:flex;gap:6px;align-items:center'}, $input, $ver, $quitar),
      h('p', {class: 'nota'}, nota));
  }

  const hayCambios = () => JSON.stringify(normalizar(datos)) !== guardado ||
    Object.values(secretos).some((x) => x.accion !== 'intacto');

  async function guardar() {
    const cuerpo = {};
    for (const clave of claves) cuerpo[clave] = normalizar(datos)[clave];
    for (const [clave, estado] of Object.entries(secretos)) {
      if (estado.accion === 'cambiar') cuerpo[clave] = estado.valor;
      if (estado.accion === 'quitar') cuerpo[clave] = '';
    }
    const respuesta = await api('/api/meta', json('PUT', cuerpo));
    datos = respuesta;
    Object.assign(datos, normalizar(datos));
    guardado = JSON.stringify(normalizar(datos));
    for (const clave of claves) {
      if (clave === 'activada') controles[clave].checked = datos[clave];
      else controles[clave].value = datos[clave];
    }
    for (const [clave, estado] of Object.entries(secretos)) {
      estado.accion = 'intacto';
      estado.valor = '';
      estado.puesto = Boolean(datos[clave] && datos[clave].puesto);
      estado.final = (datos[clave] && datos[clave].final) || '';
      estado.input.value = '';
      estado.input.type = 'password';
      estado.ver.textContent = '👁';
      estado.actualizar();
    }
    poner($resultados);
  }
  pendiente = {hayCambios, guardar};

  const tarjeta = (titulo, ...campos) => h('section', {class: 'tarjeta'},
    h('h2', {style: 'font-size:20px;margin:0 0 8px'}, titulo), campos);

  const $activada = h('input', {
    type: 'checkbox',
    checked: datos.activada,
    onchange: (e) => { datos.activada = e.target.checked; cambio(); },
  });
  controles.activada = $activada;

  const $version = campoTexto('Versión de la API', 'version', 'Usa la versión indicada por Meta; por defecto, v23.0.');
  const $appId = campoTexto('ID de la app', 'appId',
    'developers.facebook.com → tu app → Configuración → Básica.', true);
  const $appSecret = campoSecreto('Clave secreta de la app', 'appSecret',
    'developers.facebook.com → tu app → Configuración → Básica.');
  const $paginaId = campoTexto('ID de la página de Facebook', 'paginaId',
    'Meta Business Suite o Configuración de la página → Información.', true);
  const $instagramId = campoTexto('ID de la cuenta de Instagram', 'instagramId',
    'Debe ser profesional y estar ligada a la página. En Graph API Explorer consulta me/accounts?fields=instagram_business_account.', true);
  const $tokenPagina = campoSecreto('Token de acceso de la página', 'tokenPagina',
    'Consíguelo en Herramientas → Graph API Explorer y usa el depurador de tokens para extenderlo a larga duración.');
  const $whatsappNumeroId = campoTexto('ID del número de teléfono', 'whatsappNumeroId',
    'Tu app → WhatsApp → Configuración de la API.', true);
  const $whatsappCuentaId = campoTexto('ID de la cuenta de WhatsApp Business', 'whatsappCuentaId',
    'Tu app → WhatsApp → Configuración de la API.', true);
  const $tokenWhatsapp = campoSecreto('Token de acceso', 'tokenWhatsapp',
    'Tu app → WhatsApp → Configuración de la API. Se recomienda un token de usuario del sistema, que no vence.');

  async function pedirGuardarParaProbar() {
    return new Promise((resolver) => {
      const cerrar = (valor) => { dlg.close(); resolver(valor); };
      const dlg = h('dialog', {style: 'width:min(460px,92vw)'},
        h('h3', {style: 'margin:0 0 8px;font-size:21px'}, 'Hay cambios sin guardar'),
        h('p', {class: 'nota', style: 'margin:0 0 20px;font-size:15px'},
          'La prueba usa solamente los datos guardados. Guarda los cambios para continuar.'),
        h('div', {style: 'display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap'},
          h('button', {onclick: () => cerrar(false)}, 'Cancelar'),
          h('button', {class: 'primario', onclick: () => cerrar(true)}, 'Guardar cambios')));
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); cerrar(false); });
      dlg.addEventListener('close', () => dlg.remove());
      document.body.append(dlg);
      dlg.showModal();
    });
  }

  const $probar = h('button', {onclick: async () => {
    if (hayCambios()) {
      if (!await pedirGuardarParaProbar()) return;
      try {
        await guardar();
        avisar('Cambios guardados');
      } catch (e) {
        avisar(e.message);
        return;
      }
    }
    $probar.disabled = true;
    $probar.textContent = 'Probando…';
    poner($resultados, h('p', {class: 'nota'}, 'Probando la conexión guardada…'));
    try {
      const respuesta = await api('/api/meta/probar', {method: 'POST'});
      poner($resultados, (respuesta.resultados || []).map((r) => {
        const simbolo = r.ok === true ? '✓' : r.ok === false ? '✗' : '—';
        const color = r.ok === true ? 'var(--ok)' : r.ok === false ? '#b42318' : 'var(--suave)';
        return h('div', {style: 'display:grid;grid-template-columns:26px minmax(120px,220px) 1fr;gap:8px;padding:10px 0;border-bottom:1px solid var(--borde);align-items:start'},
          h('strong', {style: `color:${color};font-size:20px;line-height:1`}, simbolo),
          h('strong', {}, r.que),
          h('span', {class: 'nota', style: 'margin:1px 0 0'}, r.detalle));
      }));
    } catch (e) {
      poner($resultados, h('p', {style: 'color:#b42318'}, e.message));
    } finally {
      $probar.disabled = false;
      $probar.textContent = '🔌 Probar conexión';
    }
  }}, '🔌 Probar conexión');

  const $guardar = h('button', {class: 'primario', onclick: async () => {
    try {
      await guardar();
      avisar('Cambios guardados');
    } catch (e) {
      avisar(e.message);
    }
  }}, 'Guardar cambios');

  poner($vista,
    h('h1', {}, 'Conexión con Meta'),
    h('p', {class: 'sub'},
      `Esta pantalla todavía no publica nada; deja lista la conexión de ${clinica.nombre} para cuando se active la publicación automática. Los datos se guardan solo en esta computadora y no se suben a ningún lado.`),
    h('p', {class: 'nota', style: 'font-size:14px;margin:0 0 18px'},
      'Para crear o abrir una app, ve a ',
      h('a', {href: 'https://developers.facebook.com/apps', target: '_blank', rel: 'noopener noreferrer'},
        'developers.facebook.com/apps'), '.'),
    h('div', {class: 'tarjeta', style: 'margin-bottom:16px'},
      h('label', {style: 'display:flex;align-items:center;gap:10px;margin:0;font-size:16px;color:var(--o)'},
        $activada, 'Activada'),
      h('p', {class: 'nota'}, 'Mientras esté apagada, el panel no usa estos datos.')),
    h('div', {class: 'tarjetas', style: 'grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:start'},
      tarjeta('App de Meta', $appId, $appSecret, $version),
      tarjeta('Facebook e Instagram', $paginaId, $instagramId, $tokenPagina),
      tarjeta('WhatsApp Business', $whatsappNumeroId, $whatsappCuentaId, $tokenWhatsapp)),
    h('div', {style: 'display:flex;gap:10px;flex-wrap:wrap;margin-top:20px'}, $guardar,
      h('button', {onclick: () => verMeta()}, 'Descartar'), $probar),
    $resultados);
}
