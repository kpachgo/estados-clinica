// Editor de voz de una variación. Las frases se guardan con el borrador, igual que los textos en pantalla.
function editorVozGuion(guion, pedido, alCambiar) {
  const $caja = h('div');
  const $campos = h('div');
  const $mensaje = h('p', {class: 'nota', role: 'status'});
  let escenas;
  let cuenta;
  let lista;
  let ocupada = false;
  let audio;
  const actual = () => guion.entrada.vozGuion;
  const activa = () => Boolean(actual()?.activa);
  const $activar = h('input', {type: 'checkbox', checked: activa(), onchange: async () => {
    if (!$activar.checked) {
      detener();
      if (actual()) actual().activa = false;
      poner($campos);
      $mensaje.textContent = '';
      cambio();
    } else {
      lista = null;
      await cargar();
    }
  }});
  const $grupo = h('fieldset', {style: 'min-width:0;padding:0;border:none;margin:0'},
    h('label', {class: 'casilla', style: 'margin:10px 0 0'}, $activar, '🎙️ Con voz comercial de ElevenLabs'),
    $campos);
  $caja.append($grupo, $mensaje);
  function cambio() {
    guion.cambio();
    alCambiar();
  }
  function detener() {
    audio?.pause();
    audio = null;
  }
  function aviso(texto, error = false) {
    $mensaje.style.color = error ? '#b42318' : 'var(--suave)';
    $mensaje.textContent = texto;
  }
  async function ejecutar(texto, tarea) {
    if (ocupada) return;
    detener();
    ocupada = $grupo.disabled = true;
    alCambiar();
    aviso(texto);
    try {
      await tarea();
    } catch (e) {
      aviso(e.message, true);
    } finally {
      ocupada = $grupo.disabled = false;
      alCambiar();
    }
  }
  const iniciales = () => Object.fromEntries(escenas.map((x) => [x.clave, x.frase]));
  async function cargar() {
    await ejecutar('Consultando voces…', async () => {
      const [g, voces, estado] = await Promise.all([
        api('/api/guion', json('POST', pedido())), api('/api/voces'), api('/api/elevenlabs'),
      ]);
      if (!$caja.isConnected) return;
      escenas = g.escenas;
      cuenta = estado;
      lista = voces.voces;
      if (escenas.some((e) => typeof e.frase !== 'string')) {
        lista = null;
        throw new Error('Reinicia el panel y recarga la página para usar la voz comercial.');
      }
      if (!voces.disponible || !lista.length) {
        poner($campos, h('a', {href: '#/elevenlabs', onclick: () => $caja.closest('dialog')?.close()}, 'Conectar ElevenLabs →'));
        throw new Error(voces.motivo || 'No hay voces disponibles.');
      }
      if (!activa()) {
        if (actual()) actual().activa = true;
        else guion.entrada.vozGuion = {activa: true, frases: iniciales()};
        cambio();
      }
      pintar();
      aviso('');
    });
    $activar.checked = activa();
  }

  function pintar() {
    const config = actual();
    const defecto = lista.find((v) => v.id === cuenta.vozDefecto) || lista[0];
    const $voz = h('select', {onchange: () => {
      detener();
      if ($voz.value) config.voz = $voz.value;
      else delete config.voz;
      aviso('');
      cambio();
    }}, h('option', {value: ''}, 'Predeterminada · ' + defecto.nombre),
    lista.map((v) => h('option', {value: v.id}, v.nombre)));
    if (config.voz && !lista.some((v) => v.id === config.voz)) {
      $voz.append(h('option', {value: config.voz}, 'Voz no disponible · elige otra'));
    }
    $voz.value = config.voz || '';
    const reemplazar = (claude) => {
      if (Object.values(config.frases).some(Boolean) && !confirm('¿Reemplazar las frases de voz? Los textos en pantalla se conservan.')) return;
      ejecutar(claude ? 'Claude está escribiendo las frases…' : 'Leyendo los textos…', async () => {
        const r = await api(claude ? '/api/guion/sugerir' : '/api/guion', json('POST', pedido()));
        if (!$caja.isConnected) return;
        if (!claude) escenas = r.escenas;
        config.frases = claude ? r.frases : iniciales();
        pintar();
        cambio();
        aviso('');
      });
    };
    poner($campos,
      h('label', {}, 'Voz del narrador', $voz),
      h('p', {class: 'nota'}, 'Cada frase nueva consume créditos al escucharla o generar el video. Deja una escena vacía para que quede sin voz.',
        cuenta.quedan != null && ' ElevenLabs · ' + saldoElevenLabs(cuenta.quedan) + '.'),
      h('div', {class: 'fila-video'},
        h('button', {class: 'mini', onclick: () => reemplazar(true)}, '✨ Sugerir con Claude'),
        h('button', {class: 'mini', onclick: () => reemplazar(false)}, 'Usar textos en pantalla')),
      escenas.map((x) => {
        const $texto = h('textarea', {rows: 2, 'aria-label': 'Voz de ' + x.nombre, oninput: () => {
          detener();
          config.frases[x.clave] = $texto.value;
          aviso('');
          cambio();
        }}, config.frases[x.clave] || '');
        const escuchar = () => ejecutar('Preparando la voz…', async () => {
          const texto = $texto.value.trim();
          if (!texto) throw new Error('Escribe una frase para escucharla.');
          const r = await api('/api/narracion', json('POST', {texto, voz: config.voz}));
          if (!$caja.isConnected) return;
          audio = new Audio('/datos/' + r.ruta);
          await audio.play();
          const larga = r.segundos > x.segundos;
          aviso(`${x.nombre} · ${r.segundos.toFixed(2)} s de ${x.segundos} s` + (larga ? '. Acorta esta frase.' : ''), larga);
        });
        return h('div', {}, h('div', {class: 'fila-video', style: 'margin:12px 0 4px'},
          h('b', {style: 'flex:1'}, x.nombre + ' · ' + x.segundos + ' s'),
          h('button', {class: 'mini', onclick: escuchar}, '▶ Escuchar')), $texto);
      }));
  }
  return {
    elemento: $caja, activa, detener,
    abrir: () => { if (activa() && !lista?.length) cargar(); },
    ocupada: () => ocupada,
    validar: () => {
      if (!activa()) return true;
      if (!lista?.length) aviso('Revisa la conexión con ElevenLabs o desactiva la voz.', true);
      else if (actual().voz && !lista.some((v) => v.id === actual().voz)) aviso('Elige una voz disponible.', true);
      else if (!escenas.some((x) => actual().frases[x.clave]?.trim())) aviso('Escribe al menos una frase o desactiva la voz.', true);
      else return true;
      return false;
    },
  };
}
