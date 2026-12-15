// La biblioteca pertenece a la empresa abierta. Elegir, escuchar y descargar nunca genera audio.
function bibliotecaDeVideo({catalogo, pedido, seleccionar, bloquear, detener, escuchar, previa, dialogo}) {
  const nombres = {
    expectativa: 'Expectativa', alegre: 'Comercial alegre', elegante: 'Elegante', calida: 'Cálida', dinamica: 'Dinámica',
    suave: 'Transición suave', destello: 'Destello', impacto: 'Impacto moderno', burbuja: 'Burbuja', guardada: 'Pista guardada',
  };
  const estilos = {pista: 'expectativa', efecto: 'suave'};
  const opciones = {pista: ['expectativa', 'alegre', 'elegante', 'calida', 'dinamica'], efecto: ['suave', 'destello', 'impacto', 'burbuja']};
  let elegidos = {pista: '', efecto: ''};
  let muestra;
  let generando = false;
  const caja = h('div', {class: 'biblioteca-audio'});
  const aviso = h('div', {class: 'nota', role: 'status'});
  function parar() {
    muestra?.pause();
    muestra = null;
  }
  function pintar(banda, modo) {
    const ajuste = {...(banda || {origen: 'local', pista: '', efecto: '', musica: 75, efectos: 50, voz: 85})};
    const eleven = ajuste.origen === 'eleven';
    const segundos = modo === 'resaltar' ? 12 : catalogo.segundos;
    if (eleven) elegidos = {pista: ajuste.pista, efecto: ajuste.efecto};
    function cambiar(cambios, dibujar = true) {
      Object.assign(ajuste, cambios);
      seleccionar({...ajuste});
      if (dibujar) pintar(ajuste, modo);
    }
    function volumen(clave, nombre) {
      const valor = h('b', {}, ajuste[clave] + '%');
      const barra = h('input', {type: 'range', min: 0, max: 100, value: ajuste[clave], 'aria-label': nombre,
        oninput: () => {
          valor.textContent = barra.value + '%';
          cambiar({[clave]: Number(barra.value)}, false);
        }});
      return h('label', {class: 'volumen-audio'}, nombre, barra, valor);
    }
    function fila(tipo, titulo) {
      const lista = catalogo.lista.filter(x => x.tipo === tipo);
      const actual = lista.find(x => x.id === ajuste[tipo]);
      const url = actual && '/datos/musica/' + actual.id;
      const selector = h('select', {'aria-label': titulo, onchange: e => cambiar({[tipo]: e.target.value})},
        h('option', {value: '', selected: !actual}, tipo === 'efecto' ? 'Sin efectos' : lista.length ? 'Elige una pista' : 'Aún no hay pistas'),
        lista.map((x, i) => h('option', {value: x.id, selected: actual === x},
          nombres[x.estilo] + ' · ' + String(lista.length - i).padStart(2, '0') + (x.segundos ? ' · ' + String(x.segundos).replace('.', ',') + ' s' : ''))));
      const boton = h('button', {class: 'mini', disabled: !actual, onclick: async () => {
        if (muestra && !muestra.paused && muestra.getAttribute('src') === url) { parar(); return; }
        parar();
        detener();
        previa.querySelector('audio')?.pause();
        const audio = muestra = new Audio(url);
        boton.textContent = '■ Detener';
        audio.onended = audio.onpause = () => { boton.textContent = '▶ Escuchar'; };
        try { await audio.play(); } catch { boton.textContent = '▶ Escuchar'; aviso.textContent = 'No se pudo reproducir ese MP3.'; }
      }}, '▶ Escuchar');
      return h('div', {}, h('label', {}, titulo),
        h('div', {class: 'fila-video'}, selector, boton, actual && h('a', {href: url, download: actual.id}, '↓ MP3')),
        actual?.segundos && tipo === 'pista' && actual.segundos !== segundos &&
          h('div', {class: 'nota'}, actual.segundos < segundos ? 'Se repetirá con un fundido suave.' : 'Se recortará con un fundido al final.'));
    }
    function estilo(tipo) {
      return h('select', {'aria-label': tipo === 'pista' ? 'Estilo musical' : 'Estilo de efecto',
        onchange: e => { estilos[tipo] = e.target.value; }},
        opciones[tipo].map(x => h('option', {value: x, selected: estilos[tipo] === x}, nombres[x])));
    }
    async function generar(tipos) {
      if (generando) return;
      const resumen = tipos.map(t => nombres[estilos[t]] + ' (' + (t === 'pista' ? segundos : '0,8') + ' s)').join(' y ');
      if (!confirm('ElevenLabs usará créditos para generar ' + resumen + '. Se guardará en la biblioteca de esta empresa. ¿Continuar?')) return;
      generando = true;
      parar();
      bloquear(true);
      try {
        for (const tipo of tipos) {
          if (!dialogo.open) break;
          aviso.textContent = tipo === 'pista' ? 'Generando la pista…' : 'Generando el efecto…';
          const r = await api('/api/biblioteca-audio', json('POST', {...pedido(), modo, tipo, estilo: estilos[tipo], autorizar: true}));
          catalogo.lista = r.lista;
          cambiar({[tipo]: r.id});
        }
        aviso.textContent = 'Audio guardado y seleccionado. Ya puedes escuchar la mezcla.';
      } catch (e) {
        aviso.textContent = e.message;
      } finally {
        generando = false;
        bloquear(false);
      }
    }
    poner(caja,
      segmentado([['local', 'Local'], ['eleven', 'ElevenLabs']], ajuste.origen, origen => {
        aviso.textContent = '';
        cambiar({origen, ...(origen === 'eleven' ? elegidos : {pista: '', efecto: ''})});
      }),
      eleven && [
        fila('pista', 'Música de fondo'), fila('efecto', 'Efecto de transición'),
        h('details', {open: !catalogo.lista.length}, h('summary', {}, '＋ Generar en ElevenLabs · usa créditos'),
          h('div', {class: 'fila-video'}, estilo('pista'), h('button', {onclick: () => generar(['pista'])}, 'Nueva pista')),
          h('div', {class: 'fila-video'}, estilo('efecto'), h('button', {onclick: () => generar(['efecto'])}, 'Nuevo efecto')),
          h('button', {style: 'margin-top:8px', onclick: () => generar(['pista', 'efecto'])}, 'Generar ambos')),
        aviso,
        h('div', {class: 'nota'}, 'Reutilizar y descargar los MP3 guardados no consume créditos.'),
      ],
      volumen('musica', 'Música'),
      (!eleven || ajuste.efecto) && volumen('efectos', 'Efectos'),
      modo === 'guion' && volumen('voz', 'Voz'),
      h('div', {class: 'fila-video'}, h('button', {disabled: eleven && !ajuste.pista, onclick: () => { parar(); escuchar(); }}, '▶ Escuchar mezcla'),
        eleven && h('span', {class: 'nota'}, ajuste.pista ? 'Escucha la mezcla antes de exportar.' : 'Elige o genera una pista.')),
      previa);
    return caja;
  }
  return {pintar, parar};
}