// Configuración comercial compartida por el servidor, el panel y el motor.
// No importa React ni módulos de Node: /api/opciones envía la configuración resuelta al navegador.

export type Rubro = 'clinica' | 'software';
export type TipoContenido = {
  clave: string;
  nombre: string;
  plantilla: string;
  prefijo: string;
  canales: string[];
  ayuda: string;
  nuevo: Record<string, any>;
  campos: any[][];
  marcoPropio?: boolean;
  fondoDefecto?: string;
};

export type ConfiguracionRubro = {
  rubro: Rubro;
  tiposContenido: TipoContenido[];
  hashtagsTipo: Record<string, string>;
  mezclaContenido: {nombre: string; claves: string[]; parte: number; principal?: boolean}[];
  nombresCalendario: Record<string, string>;
  nombreConfiguracion: string;
  textoDiasPublicacion: string;
  nombrePasoPrincipal: string;
  descripcionPasoPrincipal: string;
  descripcionContenido: string;
  nombrePrincipal: string;
  nombrePrincipalMinuscula: string;
  mesNuevo: {plantilla?: string; datos: Record<string, any>};
  destinatariosNarrador: string;
  narradorSistema: string;
  sugerirNarracion: string;
  videoClipsTitulo: string;
  videoClipsCta: string;
  videoClipsPruebaVoz: string;
  plantillasOfrecidas: string[];
  disenosOfrecidos: string[];
  logosAnchos: boolean;
  deduplicarHashtags: boolean;
  guionPromo: {encabezado: string; estrella: string; ultimoDia: string; quedan: string; dias: string; cierreSinAgenda: string};
  guionSoftware: {preguntas: Record<string, string>; dolor: Record<string, string>; botones: Record<string, string>; etiquetaNovedades: string};
  campanaDefecto: {etiqueta: string; oferta: string; hasta: string; cta: string; sinFoto: string; tituloEjemplo: string};
  textoContenidoMes: string;
  bibliotecaCasosAyuda: string;
  testimonioEtiqueta: string;
  textosFeedSoftware: {consejoCierre: string; comparativoDefecto: string; comparativoAntes: string; comparativoDespues: string; funcionCierre: string};
};

const TIPOS_CLINICA: TipoContenido[] = [
  {clave: 'resultados', nombre: 'Resultados', plantilla: 'AntesDespues', prefijo: 'resultado', canales: ['estado', 'publicacion'],
    ayuda: 'Antes y después de un tratamiento. Las fotos se suben a la Biblioteca → Casos.',
    nuevo: {titulo: 'Resultados reales', tratamiento: ''},
    campos: [['titulo', 'Título', 'texto'], ['tratamiento', 'Tratamiento', 'texto', 'Rellenos de resina estética'], ['forma', 'Forma de los cuadros', 'forma'], ['antes', 'Foto de antes', 'caso'], ['despues', 'Foto de después', 'caso']]},
  {clave: 'tips', nombre: 'Tips', plantilla: 'Tip', prefijo: 'tip', canales: ['estado'],
    ayuda: 'Consejos cortos de salud dental.',
    nuevo: {titulo: '', texto: ''},
    campos: [['titulo', 'Título', 'texto', 'Cepíllate 2 minutos'], ['texto', 'Texto', 'area'], ['etiqueta', 'Etiqueta (opcional)', 'texto', 'Tip de salud dental']]},
  {clave: 'testimonios', nombre: 'Testimonios', plantilla: 'Testimonio', prefijo: 'testimonio', canales: ['estado', 'publicacion'],
    ayuda: 'Comentarios reales de pacientes, copiados tal cual (de Google, Facebook o WhatsApp).',
    nuevo: {texto: '', nombre: '', estrellas: 5},
    campos: [['texto', 'Comentario', 'area'], ['nombre', 'Nombre del paciente', 'texto', 'María G.'], ['estrellas', 'Estrellas', 'estrellas']]},
  {clave: 'recordatorios', nombre: 'Recordatorios', plantilla: 'Recordatorio', prefijo: 'recordatorio', canales: ['estado'],
    ayuda: 'Horarios, controles, formas de pago…',
    nuevo: {etiqueta: '', titulo: '', lineas: [], cta: 'Agenda tu cita'},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'Horarios'], ['titulo', 'Título', 'texto'], ['lineas', 'Líneas (una por renglón)', 'lineas'], ['cta', 'Botón (opcional)', 'texto', 'Agenda tu cita']]},
  {clave: 'fechas', nombre: 'Fechas especiales', plantilla: 'Anuncio', prefijo: 'fecha', canales: ['estado', 'publicacion'],
    ayuda: 'Las fechas de este mes salen con su día. Sirve también para otros anuncios (conoce la clínica, cerramos por feriado…).',
    nuevo: {etiqueta: '', titulo: '', subtitulo: '', texto: ''},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', '10 de mayo'], ['titulo', 'Título', 'texto'], ['subtitulo', 'Subtítulo en manuscrita (opcional)', 'texto'], ['texto', 'Texto (opcional)', 'area'], ['cta', 'Botón (opcional)', 'texto', 'Agenda tu cita']]},
];

const TIPOS_SOFTWARE: TipoContenido[] = [
  {clave: 'resultados', nombre: 'Antes y después', plantilla: 'AntesDespues', prefijo: 'antes-despues', canales: ['estado', 'publicacion'],
    ayuda: 'Sin InciSoft / con InciSoft: dos fotos o capturas (la de antes puede ser la agenda en papel). Se suben a la Biblioteca → Casos.',
    nuevo: {titulo: 'Antes y después', tratamiento: ''},
    campos: [['titulo', 'Título', 'texto'], ['tratamiento', 'Texto de abajo', 'texto', 'Del cuaderno a la agenda en orden'], ['forma', 'Forma de los cuadros', 'forma'], ['antes', 'Foto de antes', 'caso'], ['despues', 'Foto de después', 'caso']]},
  {clave: 'tips', nombre: 'Tips del software', plantilla: 'Tip', prefijo: 'tip', canales: ['estado'],
    ayuda: '"¿Sabías que…?": una función de InciSoft en pocas palabras, contada como lo que le resuelve a la clínica.',
    nuevo: {etiqueta: '¿Sabías que?', titulo: '', texto: ''},
    campos: [['titulo', 'Título', 'texto', 'Tu agenda responde por WhatsApp'], ['texto', 'Texto', 'area'], ['etiqueta', 'Etiqueta (opcional)', 'texto', '¿Sabías que?']]},
  {clave: 'testimonios', nombre: 'Testimonios', plantilla: 'Testimonio', prefijo: 'testimonio', canales: ['estado', 'publicacion'],
    ayuda: 'Comentarios reales de clientes (clínicas que usan InciSoft), copiados tal cual. No se inventan.',
    nuevo: {texto: '', nombre: '', estrellas: 5},
    campos: [['texto', 'Comentario', 'area'], ['nombre', 'Nombre del cliente', 'texto', 'Dra. María G., Clínica Sonrisa'], ['estrellas', 'Estrellas', 'estrellas']]},
  {clave: 'recordatorios', nombre: 'Llamados a la acción', plantilla: 'Recordatorio', prefijo: 'llamado', canales: ['estado'],
    ayuda: 'Invitan a dar el paso: pedir una demo, escribir, conocer los planes.',
    nuevo: {etiqueta: '', titulo: '', lineas: []},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'Demo sin compromiso'], ['titulo', 'Título', 'texto'], ['lineas', 'Líneas (una por renglón)', 'lineas'], ['cta', 'Botón (opcional)', 'texto', 'Vacío: el botón del mes']]},
  {clave: 'fechas', nombre: 'Anuncios', plantilla: 'Anuncio', prefijo: 'anuncio', canales: ['estado', 'publicacion'],
    ayuda: 'Fechas especiales (salen en su día), lanzamientos y avisos de promociones. Los que no tienen fecha salen todos los meses.',
    nuevo: {etiqueta: '', titulo: '', subtitulo: '', texto: ''},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', '3 de octubre'], ['titulo', 'Título', 'texto'], ['subtitulo', 'Subtítulo en manuscrita (opcional)', 'texto'], ['texto', 'Texto (opcional)', 'area'], ['cta', 'Botón (opcional)', 'texto', 'Agenda tu cita']]},
  {clave: 'beneficios', nombre: 'Beneficio', plantilla: 'Beneficio', prefijo: 'beneficio', canales: ['estado', 'publicacion'], marcoPropio: true,
    ayuda: 'Lo que gana tu clínica con InciSoft y un botón grande para pedir la demo. Sin foto, sale InciSoft en una laptop.',
    nuevo: {etiqueta: '', titulo: '', texto: ''},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'Hecho para dentistas'],
      ['titulo', 'Titular (*palabra* en color, [palabra] en píldora)', 'texto', 'Recupera el *control* de tu [agenda]'],
      ['texto', 'Texto (opcional)', 'area'],
      ['fondo', 'Fondo', 'fondo'],
      ['dispositivo', 'Dispositivo', 'dispositivo'],
      ['pantalla', 'Pantalla (si no hay foto)', 'pantalla'],
      ['tarjetas', 'Tarjetas flotantes', 'tarjetas'],
      ['cta', 'Botón (opcional)', 'texto', 'Vacío: el botón del mes']]},
  {clave: 'consejos', nombre: 'Consejo de gestión', plantilla: 'Consejo', prefijo: 'consejo', canales: ['estado', 'publicacion'], marcoPropio: true, fondoDefecto: 'noche',
    ayuda: 'Un consejo útil para el dueño de la clínica, sin vender el software. Da confianza y autoridad.',
    nuevo: {etiqueta: 'Consejo', titulo: '', texto: '', cta: 'Síguenos para más consejos', fondo: 'noche'},
    campos: [['numero', 'Número (opcional)', 'texto', '4'],
      ['etiqueta', 'Etiqueta (opcional)', 'texto', 'Consejo'],
      ['titulo', 'Título', 'texto', 'Planifica para el futuro'],
      ['texto', 'Texto (**palabra** en negrita, ==palabra== resaltada)', 'area'],
      ['foto', 'Foto (opcional; sin foto sale el ícono)', 'foto'],
      ['icono', 'Ícono (si no hay foto)', 'icono'],
      ['cta', 'Botón (opcional)', 'texto', 'Síguenos para más consejos'],
      ['fondo', 'Fondo', 'fondo']]},
  {clave: 'demos', nombre: 'Demo en vivo', plantilla: 'Demo', prefijo: 'demo', canales: ['estado', 'publicacion'], marcoPropio: true, fondoDefecto: 'noche',
    ayuda: 'Invitación a una demo en vivo: la palabra DEMO enorme, las fechas y horas grandes y el botón para pedirla.',
    nuevo: {etiqueta: 'En vivo', titulo: 'Conoce InciSoft *en vivo*', fechas: [], lugar: 'Por Zoom', cta: 'Solicita tu demo en vivo', fondo: 'noche'},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'En vivo'],
      ['titulo', 'Titular (*palabra* en color)', 'texto', 'Conoce InciSoft *en vivo*'],
      ['texto', 'Texto (opcional)', 'area'],
      ['fechas', 'Fechas (una sesión por línea)', 'lineas', 'Martes 18 de noviembre · 7:00 p. m.'],
      ['lugar', 'Lugar (opcional)', 'texto', 'Por Zoom'],
      ['cupos', 'Cupos (opcional)', 'texto', 'Cupos limitados'],
      ['dispositivo', 'Dispositivo', 'dispositivo'],
      ['pantalla', 'Pantalla (si no hay foto)', 'pantalla'],
      ['foto', 'Foto en círculo (opcional; sin foto sale la laptop o la tablet)', 'foto'],
      ['cta', 'Botón (opcional)', 'texto', 'Solicita tu demo en vivo'],
      ['fondo', 'Fondo', 'fondo']]},
  {clave: 'mosaicos', nombre: 'Mosaico de módulos', plantilla: 'Mosaico', prefijo: 'mosaico', canales: ['estado', 'publicacion'], marcoPropio: true,
    ayuda: 'Todo en un solo sistema: una cuadrícula de módulos con su ícono, y el logo de InciSoft al centro.',
    nuevo: {etiqueta: 'Todo en un solo sistema', titulo: '', modulos: []},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'Todo en un solo sistema'],
      ['titulo', 'Titular (*palabra* en color, [palabra] en píldora)', 'texto', 'Todo tu consultorio, *un solo sistema*'],
      ['modulos', 'Módulos (uno por renglón, de 6 a 15; el ícono sale solo)', 'lineas'],
      ['frase', 'Frase de abajo (opcional)', 'texto', 'Y lo adaptamos a tu clínica'],
      ['cta', 'Botón (opcional)', 'texto', 'Vacío: el botón del mes'],
      ['fondo', 'Fondo', 'fondo']]},
  {clave: 'listas', nombre: 'Lista', plantilla: 'Lista', prefijo: 'lista', canales: ['estado', 'publicacion'], marcoPropio: true,
    ayuda: 'Una lista corta y clara ("Con InciSoft puedes…"), cada línea con su diente, y un globo de nota con la foto al lado.',
    nuevo: {titulo: '', intro: 'Con InciSoft puedes:', lineas: [], masLineas: true},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'En un solo lugar'],
      ['titulo', 'Titular (*palabra* en color, [palabra] en píldora)', 'texto', 'Tu consultorio *en un solo lugar*'],
      ['intro', 'Línea antes de la lista (opcional)', 'texto', 'Con InciSoft puedes:'],
      ['lineas', 'Líneas (una por renglón, de 2 a 7)', 'lineas'],
      ['masLineas', 'Última línea "Y mucho más…"', 'casilla', 'Al final de la lista'],
      ['nota', 'Globo de nota (opcional, 1 o 2 frases)', 'area'],
      ['foto', 'Foto del círculo (opcional; sin foto sale el diente)', 'foto'],
      ['cta', 'Botón (opcional)', 'texto', 'Vacío: el botón del mes'],
      ['fondo', 'Fondo', 'fondo']]},
  {clave: 'funciones', nombre: 'Función destacada', plantilla: 'Funcion', prefijo: 'funcion', canales: ['estado', 'publicacion'], marcoPropio: true,
    ayuda: 'Una función de InciSoft enseñada a medias: la pantalla desenfocada y una lupa que muestra nítido el detalle que importa.',
    nuevo: {etiqueta: 'Función destacada', titulo: '', texto: '', pantalla: 'agenda', lupaX: 70, lupaY: 50},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'Función destacada'],
      ['numero', 'Número grande (opcional)', 'texto', '1'],
      ['titulo', 'Título (*palabra* en color, [palabra] en píldora)', 'texto', 'Tu WhatsApp *responde* por ti'],
      ['texto', 'Texto (opcional)', 'area'],
      ['dispositivo', 'Dispositivo', 'dispositivo'],
      ['pantalla', 'Pantalla (si no hay captura)', 'pantalla'],
      ['captura', 'Captura (opcional)', 'foto'],
      ['lupaX', 'Punto de la lupa (horizontal)', 'rango', '70'],
      ['lupaY', 'Punto de la lupa (vertical)', 'rango', '50'],
      ['cta', 'Botón (opcional)', 'texto', 'Vacío: el botón del mes'],
      ['fondo', 'Fondo', 'fondo']]},
  {clave: 'comparativos', nombre: 'Comparativo', plantilla: 'Comparativo', prefijo: 'comparativo', canales: ['estado', 'publicacion'], marcoPropio: true,
    ayuda: 'Clínica tradicional contra clínica con InciSoft, lado a lado: el de InciSoft se ve claramente mejor.',
    nuevo: {tituloAntes: 'Clínica tradicional', puntosAntes: [], tituloDespues: 'Clínica con InciSoft', puntosDespues: [], frase: 'Hecho en El Salvador para clínicas salvadoreñas'},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'Clínica tradicional vs. InciSoft'],
      ['titulo', 'Titular (*palabra* en color)', 'texto', '¿Cuál es *tu* clínica?'],
      ['tituloAntes', 'Título de la clínica tradicional', 'texto', 'Clínica tradicional'],
      ['puntosAntes', 'Lo de la clínica tradicional (uno por renglón)', 'lineas'],
      ['fotoAntes', 'Foto de la clínica tradicional (opcional)', 'foto'],
      ['tituloDespues', 'Título de la clínica con InciSoft', 'texto', 'Clínica con InciSoft'],
      ['puntosDespues', 'Lo de la clínica con InciSoft (uno por renglón)', 'lineas'],
      ['fotoDespues', 'Foto con InciSoft (sin foto sale la laptop)', 'foto'],
      ['frase', 'Frase de abajo (opcional)', 'texto', 'Hecho en El Salvador para clínicas salvadoreñas'],
      ['cta', 'Botón (opcional)', 'texto', 'Vacío: el botón del mes'],
      ['fondo', 'Fondo', 'fondo'],
      ['dispositivo', 'Dispositivo', 'dispositivo'],
      ['pantalla', 'Pantalla (si no hay foto con InciSoft)', 'pantalla']]},
  {clave: 'opciones', nombre: 'Tú eliges', plantilla: 'Opciones', prefijo: 'opciones', canales: ['estado', 'publicacion'], marcoPropio: true,
    ayuda: 'Dos o tres formas de tener InciSoft, todas buenas, y una invitación a cotizar. La tercera opción es opcional: si no tiene título, no sale.',
    nuevo: {etiqueta: 'Tú eliges', titulo: '', opcion1Icono: 'candado', opcion1Titulo: '', opcion1Puntos: [], opcion2Icono: 'nube', opcion2Titulo: '', opcion2Puntos: [], cta: 'Cotiza tu personalización'},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'Tú eliges'],
      ['titulo', 'Titular (*palabra* en color, [palabra] en píldora)', 'texto', 'InciSoft, *a tu manera*'],
      ['opcion1Icono', 'Ícono de la opción 1', 'icono'],
      ['opcion1Titulo', 'Título de la opción 1', 'texto', 'En tu clínica'],
      ['opcion1Puntos', 'Puntos de la opción 1 (uno por renglón)', 'lineas'],
      ['opcion2Icono', 'Ícono de la opción 2', 'icono'],
      ['opcion2Titulo', 'Título de la opción 2', 'texto', 'En la nube'],
      ['opcion2Puntos', 'Puntos de la opción 2 (uno por renglón)', 'lineas'],
      ['opcion3Icono', 'Ícono de la opción 3 (opcional)', 'icono'],
      ['opcion3Titulo', 'Título de la opción 3 (si no tiene título, no sale)', 'texto', 'Híbrida'],
      ['opcion3Puntos', 'Puntos de la opción 3 (uno por renglón)', 'lineas'],
      ['destacada', 'Opción destacada (1, 2 o 3; vacío = ninguna)', 'texto', '2'],
      ['destacadaTexto', 'Texto de la cinta (opcional)', 'texto', 'La más elegida'],
      ['periodo', 'Línea arriba del botón (opcional)', 'texto', 'Pago mensual o anual'],
      ['frase', 'Frase de abajo (opcional)', 'texto', '¿Necesitas algo más? Lo adaptamos a tu clínica.'],
      ['cta', 'Botón (opcional)', 'texto', 'Cotiza tu personalización'],
      ['fondo', 'Fondo', 'fondo']]},
  {clave: 'novedades', nombre: 'Nuevo en InciSoft', plantilla: 'Novedades', prefijo: 'novedad', canales: ['estado', 'publicacion'], marcoPropio: true,
    ayuda: 'Para quien ya es cliente: qué trae la versión nueva (y de paso muestra que el sistema mejora siempre).',
    nuevo: {etiqueta: 'Nuevo en InciSoft', version: 'Versión 6.0', titulo: '', novedades: []},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'Nuevo en InciSoft'],
      ['version', 'Versión (opcional)', 'texto', 'Versión 6.0'],
      ['titulo', 'Titular (*palabra* en color, [palabra] en píldora)', 'texto', 'La versión 6.0 ya está *en tu clínica*'],
      ['novedades', 'Novedades (de 2 a 4)', 'novedades'],
      ['dispositivo', 'Dispositivo', 'dispositivo'],
      ['pantalla', 'Pantalla (opcional; sin pantalla no sale la laptop)', 'pantallaOpcional'],
      ['cta', 'Botón (opcional)', 'texto', 'Ya está en tu InciSoft'],
      ['fondo', 'Fondo', 'fondo']]},
  {clave: 'preguntas', nombre: 'Pregunta', plantilla: 'Pregunta', prefijo: 'pregunta', canales: ['estado'], marcoPropio: true, fondoDefecto: 'noche',
    ayuda: 'Una pregunta para que la gente responda: la encuesta de Instagram se monta en el hueco de abajo.',
    nuevo: {etiqueta: 'Pregunta del día', pregunta: '', fondo: 'noche'},
    campos: [['etiqueta', 'Etiqueta (opcional)', 'texto', 'Pregunta del día'],
      ['pregunta', 'La pregunta (*palabra* en color)', 'texto', '¿Tu clínica todavía usa *cuaderno* para la agenda?'],
      ['opcionA', 'Opción A', 'texto', 'Sí'],
      ['iconoA', 'Ícono de la opción A (opcional)', 'icono'],
      ['opcionB', 'Opción B', 'texto', 'No'],
      ['iconoB', 'Ícono de la opción B (opcional)', 'icono'],
      ['nota', 'Línea de abajo (opcional)', 'texto', 'Responde en la encuesta 👇'],
      ['fondo', 'Fondo', 'fondo']]},
];

const COMUN = {
  sugerirNarracion: '✨ Sugerir narración',
  videoClipsPruebaVoz: 'Hola, soy el narrador de {nombre}',
};

export const RUBROS: Record<Rubro, ConfiguracionRubro> = {
  clinica: {
    ...COMUN,
    rubro: 'clinica',
    tiposContenido: TIPOS_CLINICA,
    hashtagsTipo: {
      mes: '#Promociones',
      variacion: '#Promociones',
      promo: '#Promociones',
      tips: '#TipDental #SaludBucal',
      testimonios: '#Testimonios #PacientesFelices',
      resultados: '#AntesYDespués #Resultados',
      videosClips: '#TuSonrisa #ClínicaDental #AsíTrabajamos',
    },
    mezclaContenido: [
      {nombre: 'Promos', claves: [], parte: 0.3, principal: true},
      {nombre: 'Tips', claves: ['tips'], parte: 0.3},
      {nombre: 'Resultados y testimonios', claves: ['resultados', 'testimonios', 'videosClips'], parte: 0.2},
      {nombre: 'Recordatorios y fechas', claves: ['recordatorios', 'fechas'], parte: 0.2},
    ],
    nombresCalendario: {mes: 'Promo del mes', variacion: 'Variación', promo: 'Promo', tips: 'Tip', testimonios: 'Testimonio', resultados: 'Resultado', recordatorios: 'Recordatorio', fechas: 'Fecha especial', otro: 'Otra'},
    nombreConfiguracion: 'Clínica',
    textoDiasPublicacion: 'Los días en que la clínica publica, para todos los meses (también está en Clínica). Para un día suelto, haz clic en su número en el calendario.',
    nombrePasoPrincipal: 'Promos del mes',
    descripcionPasoPrincipal: 'La pieza principal: foto, título y lista de promociones.',
    descripcionContenido: 'Resultados, tips, testimonios, recordatorios y fechas especiales.',
    nombrePrincipal: 'Promo',
    nombrePrincipalMinuscula: 'promo',
    mesNuevo: {plantilla: 'PromosApertura', datos: {encabezado: 'Promociones', titulo: '{mes}', promos: []}},
    destinatariosNarrador: 'pacientes',
    narradorSistema:
      'Eres el narrador de un video corto de {nombre}, una clínica dental de El Salvador. Hablas de tú, cálido y cercano, en español neutro. Le hablas a los pacientes, no a otras clínicas: cuentas cómo los atienden, sus tratamientos, sus promociones y por qué agendar la cita. Te apoyas en el texto en pantalla de cada escena y en lo que se ve en ella (qué grabar) y lo amplías, sin repetirlo tal cual. No inventes precios, promociones, teléfonos ni direcciones que no estén en las escenas. El cierre invita a agendar la cita.',
    videoClipsTitulo: 'Te esperamos en *{nombre}*',
    videoClipsCta: '{cta}',
    plantillasOfrecidas: ['AntesDespues', 'Tip', 'Testimonio', 'Recordatorio', 'Anuncio', 'VideoClips'],
    // El Clásico (Promos) no se ofrece, pero sigue: es el marco de tips y testimonios y el diseño de los meses viejos
    disenosOfrecidos: ['PromosApertura', 'PromosLateral', 'PromosMinimal'],
    logosAnchos: false,
    deduplicarHashtags: false,
    guionPromo: {encabezado: 'Promociones', estrella: 'Promo destacada', ultimoDia: '¡Último día!', quedan: 'Quedan', dias: 'días', cierreSinAgenda: 'Te esperamos'},
    guionSoftware: {
      preguntas: {agenda: '¿Sigues confirmando citas por teléfono?', odontograma: '¿El historial sigue en una carpeta?', cuentas: '¿Las cuentas del día, a mano?', pacientes: '¿Buscas a tus pacientes en un cuaderno?', expediente: '¿El expediente sigue en papel?'},
      dolor: {Opciones: '¿Dónde quieres tener tu sistema?', Mosaico: '¿Un programa para cada cosa?', Demo: '¿Quieres verlo funcionar?'},
      botones: {Demo: 'Solicita tu demo en vivo', Opciones: 'Cotiza tu personalización', Consejo: 'Síguenos para más consejos', Novedades: 'Ya está en {nombre}'},
      etiquetaNovedades: 'Nuevo en {nombre}',
    },
    campanaDefecto: {etiqueta: 'Solo en {mes}', oferta: '', hasta: 'Hasta el {ultimoDia} de {mes}', cta: '{cta}', sinFoto: 'Sin foto.', tituloEjemplo: ''},
    textoContenidoMes: 'Qué sale este mes además de las promos, con el estilo de la promo del mes',
    bibliotecaCasosAyuda: 'Fotos de antes y después para los resultados. Los textos (tips, testimonios…) se escriben en el paso ③ de cada mes.',
    testimonioEtiqueta: 'Lo que dicen nuestros pacientes',
    textosFeedSoftware: {consejoCierre: 'Síguenos para más consejos para tu clínica.', comparativoDefecto: 'Clínica tradicional vs. {nombre}', comparativoAntes: 'Clínica tradicional', comparativoDespues: 'Clínica con {nombre}', funcionCierre: 'Escríbenos y te enseñamos cómo funciona en tu clínica.'},
  },
  software: {
    ...COMUN,
    rubro: 'software',
    tiposContenido: TIPOS_SOFTWARE,
    hashtagsTipo: {
      mes: '#Promociones',
      variacion: '#Promociones',
      promo: '#Promociones',
      tips: '#Tips #SoftwareDental',
      testimonios: '#Testimonios #ClientesFelices',
      resultados: '#AntesYDespués #ClínicaDigital',
      recordatorios: '#ClínicaDigital',
      beneficios: '#SoftwareDental #ClínicaDigital',
      consejos: '#ConsejosDeGestión #ClínicaDigital',
      demos: '#SoftwareDental #ClínicaDigital',
      comparativos: '#SoftwareDental #ClínicaDigital',
      opciones: '#SoftwareDental #ClínicaDigital',
      funciones: '#SoftwareDental #ClínicaDigital',
      listas: '#SoftwareDental #ClínicaDigital',
      mosaicos: '#SoftwareDental #ClínicaDigital',
      novedades: '#NuevoEnInciSoft #SoftwareDental',
      preguntas: '#SoftwareDental #ClínicaDigital',
      videosClips: '#AsíTrabajamos #SoftwareDental #ClínicaDigital',
    },
    mezclaContenido: [
      {nombre: 'Campaña y beneficios', claves: ['beneficios'], parte: 0.2, principal: true},
      {nombre: 'Tips, consejos y funciones', claves: ['tips', 'consejos', 'funciones'], parte: 0.4},
      {nombre: 'Comparativos, listas y clientes', claves: ['comparativos', 'opciones', 'listas', 'mosaicos', 'resultados', 'testimonios', 'preguntas', 'videosClips'], parte: 0.2},
      {nombre: 'Demos, llamados y anuncios', claves: ['demos', 'recordatorios', 'fechas', 'novedades'], parte: 0.2},
    ],
    nombresCalendario: {mes: 'Campaña del mes', variacion: 'Variación', promo: 'Promo', tips: 'Tip del software', testimonios: 'Testimonio', resultados: 'Antes y después', recordatorios: 'Llamado a la acción', fechas: 'Anuncio', beneficios: 'Beneficio', consejos: 'Consejo de gestión', demos: 'Demo en vivo', comparativos: 'Comparativo', opciones: 'Tú eliges', funciones: 'Función destacada', listas: 'Lista', mosaicos: 'Mosaico de módulos', novedades: 'Nuevo en InciSoft', preguntas: 'Pregunta', otro: 'Otra'},
    nombreConfiguracion: 'Marca',
    textoDiasPublicacion: 'Los días en que se publica, para todos los meses (también está en Marca). Para un día suelto, haz clic en su número en el calendario.',
    nombrePasoPrincipal: 'Campaña del mes',
    descripcionPasoPrincipal: 'La oferta del mes: mensaje, oferta, fecha límite y foto.',
    descripcionContenido: 'Antes y después, tips, testimonios, llamados, anuncios y beneficios.',
    nombrePrincipal: 'Campaña',
    nombrePrincipalMinuscula: 'campaña',
    mesNuevo: {plantilla: 'Beneficio', datos: {}},
    destinatariosNarrador: 'clientes',
    narradorSistema:
      'Eres el narrador de un video corto de {nombre}, un software para clínicas dentales de El Salvador. Hablas de tú, cálido y profesional, en español neutro. Te apoyas en el texto en pantalla de cada escena y en lo que se ve en ella (qué grabar) y lo amplías, sin repetirlo tal cual. No menciones precios ni prometas funciones que no aparezcan en las escenas. El cierre invita a dar el paso: {cta}.',
    videoClipsTitulo: 'Así trabaja una clínica con *{nombre}*',
    videoClipsCta: '{cta}',
    plantillasOfrecidas: ['AntesDespues', 'Tip', 'Testimonio', 'Recordatorio', 'Anuncio', 'Beneficio', 'Consejo', 'Demo', 'Mosaico', 'Comparativo', 'Opciones', 'Funcion', 'Lista', 'Novedades', 'Pregunta', 'VideoClips'],
    disenosOfrecidos: [],
    logosAnchos: true,
    deduplicarHashtags: true,
    guionPromo: {encabezado: 'Promociones', estrella: 'Promo destacada', ultimoDia: '¡Último día!', quedan: 'Quedan', dias: 'días', cierreSinAgenda: 'Te esperamos'},
    guionSoftware: {
      preguntas: {agenda: '¿Sigues confirmando citas por teléfono?', odontograma: '¿El historial sigue en una carpeta?', cuentas: '¿Las cuentas del día, a mano?', pacientes: '¿Buscas a tus pacientes en un cuaderno?', expediente: '¿El expediente sigue en papel?'},
      dolor: {Opciones: '¿Dónde quieres tener tu sistema?', Mosaico: '¿Un programa para cada cosa?', Demo: '¿Quieres verlo funcionar?'},
      botones: {Demo: 'Solicita tu demo en vivo', Opciones: 'Cotiza tu personalización', Consejo: 'Síguenos para más consejos', Novedades: 'Ya está en {nombre}'},
      etiquetaNovedades: 'Nuevo en {nombre}',
    },
    campanaDefecto: {etiqueta: 'Solo en {mes}', oferta: 'Capacitación y asesoría sin costo extra', hasta: 'Hasta el {ultimoDia} de {mes}', cta: '', sinFoto: 'Sin foto. Sale {nombre} en una laptop.', tituloEjemplo: 'Tu clínica *en orden* desde el primer día'},
    textoContenidoMes: 'Qué sale este mes además de la campaña, con el estilo elegido',
    bibliotecaCasosAyuda: 'Capturas de {nombre} y fotos de antes y después. Los textos (tips, testimonios…) se escriben en el paso ③ de cada mes.',
    testimonioEtiqueta: 'Lo que dicen nuestros clientes',
    textosFeedSoftware: {consejoCierre: 'Síguenos para más consejos para tu clínica.', comparativoDefecto: 'Clínica tradicional vs. {nombre}', comparativoAntes: 'Clínica tradicional', comparativoDespues: 'Clínica con {nombre}', funcionCierre: 'Escríbenos y te enseñamos cómo funciona en tu clínica.'},
  },
};

const esRubro = (valor: unknown): valor is Rubro => valor === 'software' || valor === 'clinica';

// Mezcla simple: cualquier clave de la tabla puede reemplazarse con una clave del mismo nombre en clinica.json.
export function configurarRubro(clinica: Record<string, any> = {}): ConfiguracionRubro {
  const rubro: Rubro = esRubro(clinica.rubro) ? clinica.rubro : 'clinica';
  const base = RUBROS[rubro];
  const reemplazos = Object.fromEntries(Object.keys(base).filter((clave) => clave in clinica).map((clave) => [clave, clinica[clave]]));
  return {...base, ...reemplazos, rubro};
}

export const textoRubro = (texto: string, clinica: Record<string, any>) =>
  String(texto ?? '').split('{nombre}').join(String(clinica.nombre || '')).split('{cta}').join(String(clinica.cta || ''));

