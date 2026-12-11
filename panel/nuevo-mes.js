// Lógica pura de "Nuevo mes a partir del anterior". Se usa en el navegador y en su prueba con Node.
(function (raiz, crear) {
  const api = crear();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  raiz.NuevoMes = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const escaparRegExp = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function conMayusculas(texto, ejemplo) {
    if (ejemplo === ejemplo.toUpperCase()) return texto.toUpperCase();
    if (ejemplo === ejemplo.toLowerCase()) return texto.toLowerCase();
    if (ejemplo[0] === ejemplo[0].toUpperCase() && ejemplo.slice(1) === ejemplo.slice(1).toLowerCase()) {
      return texto[0].toUpperCase() + texto.slice(1).toLowerCase();
    }
    return texto;
  }

  // Cambia el nombre escrito del mes en todas las cadenas y, si una cadena es una ruta del mes anterior,
  // recuerda el archivo y la apunta a la misma ubicación del mes nuevo.
  function cambiarDatos(valor, nombreAnterior, nombreNuevo, mesAnterior, mesNuevo, archivos = new Set()) {
    if (Array.isArray(valor)) return valor.map((x) => cambiarDatos(x, nombreAnterior, nombreNuevo, mesAnterior, mesNuevo, archivos));
    if (valor && typeof valor === 'object') {
      return Object.fromEntries(Object.entries(valor).map(([k, x]) => [k, cambiarDatos(x, nombreAnterior, nombreNuevo, mesAnterior, mesNuevo, archivos)]));
    }
    if (typeof valor !== 'string') return valor;
    const prefijo = `meses/${mesAnterior}/imagenes/`;
    let cambiado = valor;
    if (cambiado.startsWith(prefijo)) {
      archivos.add(cambiado);
      cambiado = `meses/${mesNuevo}/imagenes/${cambiado.slice(prefijo.length)}`;
    }
    const nombre = new RegExp(`\\b${escaparRegExp(nombreAnterior)}\\b`, 'gi');
    return cambiado.replace(nombre, (encontrado) => conMayusculas(nombreNuevo, encontrado));
  }

  const diasDelMes = (mes) => {
    const [anio, numero] = mes.split('-').map(Number);
    return new Date(anio, numero, 0).getDate();
  };

  const sirve = (cal, dia, canales, sePublica) => canales.every((canal) =>
    sePublica(cal, dia, canal === 'publicacion' ? 'publicaciones' : 'estados'));

  // Conserva el número si existe y sirve para todos sus canales. Si no, busca hacia adelante y, al terminar
  // el mes, vuelve al primer día que sirva. Esto también resuelve copiar un día 31 a un mes más corto.
  function diaSiguiente(cal, dia, canales, sePublica) {
    const total = diasDelMes(cal.mes);
    if (Number.isInteger(dia) && dia >= 1 && dia <= total && sirve(cal, dia, canales, sePublica)) return dia;
    const inicio = Number.isInteger(dia) && dia >= 1 && dia <= total ? dia + 1 : 1;
    for (let d = inicio; d <= total; d++) if (sirve(cal, d, canales, sePublica)) return d;
    for (let d = 1; d < inicio; d++) if (sirve(cal, d, canales, sePublica)) return d;
    return 1;
  }

  function copiarCalendario({
    origen,
    mes,
    nombresMes,
    sePublica,
    proponerVariaciones,
    rehacerDatosVariacion,
    firma,
    incluirContenido = false,
    esContenido,
    fechasEspeciales = new Set(),
  }) {
    const archivos = new Set();
    const nombreAnterior = nombresMes[Number(origen.mes.slice(5)) - 1];
    const nombreNuevo = nombresMes[Number(mes.slice(5)) - 1];
    const datosGlobal = cambiarDatos(origen.global.datos, nombreAnterior, nombreNuevo, origen.mes, mes, archivos);
    const global = {
      dia: 1,
      ...(origen.global.plantilla ? {plantilla: origen.global.plantilla} : {}),
      ...(origen.global.tema ? {tema: origen.global.tema} : {}),
      aprobada: false,
      datos: datosGlobal,
    };
    const nuevo = {mes, temaBase: origen.temaBase || 'marca', global, entradas: []};
    global.dia = diaSiguiente(nuevo, origen.global.dia, ['estado', 'publicacion'], sePublica);

    const propuestas = new Map(proponerVariaciones(nuevo).map((x) => [x.clave, x.entrada]));
    const variaciones = origen.entradas.filter((x) => x.variacion && !x.repetida);
    for (const anterior of variaciones) {
      if (/^apertura-/.test(anterior.variacion)) continue; // la apertura no se copia: el mes nuevo ya es de promos
      const propuesta = propuestas.get(anterior.variacion);
      const entrada = {...anterior};
      delete entrada.dia;
      delete entrada.repetida;
      delete entrada.textoFeed;
      entrada.plantilla = propuesta?.plantilla || global.plantilla || 'Promos';
      entrada.base = firma(global);
      entrada.canales = [...anterior.canales]; // "Sale como" se conserva
      entrada.datos = cambiarDatos(
        propuesta?.datos || rehacerDatosVariacion(nuevo, anterior.variacion),
        nombreAnterior,
        nombreNuevo,
        origen.mes,
        mes,
        archivos,
      );
      if (propuesta?.dia != null) entrada.dia = propuesta.dia;
      nuevo.entradas.push(entrada);
    }

    // Sólo las repeticiones dinámicas de la promo principal, no repeticiones de tips u otras piezas.
    for (const anterior of origen.entradas.filter((x) => x.repetida === 'promo-del-mes')) {
      const entrada = {...anterior, datos: cambiarDatos(anterior.datos, nombreAnterior, nombreNuevo, origen.mes, mes, archivos)};
      delete entrada.textoFeed;
      if (!Number.isInteger(entrada.dia) || entrada.dia > diasDelMes(mes) || !sirve(nuevo, entrada.dia, entrada.canales, sePublica)) {
        delete entrada.dia;
      }
      nuevo.entradas.push(entrada);
    }

    if (incluirContenido) {
      for (const anterior of origen.entradas.filter((x) => esContenido(x) && !x.cuando && !fechasEspeciales.has(x.contenido))) {
        const entrada = {...anterior, datos: cambiarDatos(anterior.datos, nombreAnterior, nombreNuevo, origen.mes, mes, archivos)};
        delete entrada.dia;
        nuevo.entradas.push(entrada);
      }
    }

    return {calendario: nuevo, archivos: [...archivos].sort(), variaciones: variaciones.length};
  }

  return {cambiarDatos, diaSiguiente, copiarCalendario};
});
