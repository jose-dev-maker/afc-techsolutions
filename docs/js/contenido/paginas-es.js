(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

/**
 * Textos de cada página, en español. El mismo archivo en inglés: paginas-en.js.
 * --------------------------------------------------------------
 * Los dos archivos tienen que tener las mismas claves y las mismas listas.
 *
 * Precios dentro de un texto: nunca se escribe el número. Se pone {$plan} con el
 * id del plan en precios.js ({$business}), o {$plan.year} para el precio del año.
 */
AFC.dict.es.pages = {
  home: {
    meta: {
      title: 'AFC Tech Solutions · Si puedes imaginarlo, podemos crearlo.',
      description: 'Páginas web, tiendas online, apps y programas para negocios, diseñados y hechos para ti, con el precio de todo a la vista.',
    },
    prices: 'Ver los precios',
    offer: {
      title: 'Empieza por aquí.',
      lead: 'Cada servicio tiene su propia página, con sus planes, lo que incluyen y lo que tardan.',
      all: 'Ver todos los precios',
    },
    imagine: 'Imagina la tuya',
    work: 'Verlas todas en grande',
    trust: {
      title: 'Con lo que puedes contar.',
      list: [
        { t: 'El precio es el precio.', d: 'Lo que ves aquí es lo que pagas. Si algo cuesta más, te lo decimos antes de empezar.' },
        { t: 'La mitad ahora, la mitad cuando está listo.', d: 'Empezamos con la primera mitad. La segunda llega cuando ya lo has visto terminado.' },
        { t: 'Es tuyo.', d: 'El dominio está a tu nombre y la web es tuya, aunque un día dejes de trabajar con nosotros.' },
        { t: 'Hablas con quien lo hace.', d: 'Nos escribes y te contestamos nosotros mismos, en español o en inglés.' },
      ],
      more: 'Cómo trabajamos',
    },
  },

  services: {
    meta: {
      title: 'Servicios · AFC Tech Solutions',
      description: 'Páginas web, tiendas y reservas, apps, programas, Google y WhatsApp, diseño, redes y mantenimiento. Todo lo que hacemos, con su precio.',
    },
    title: 'Lo que hacemos.',
    lead: 'Desde una web de una página hasta el sistema que lleva el negocio entero. Abre cualquiera para ver sus planes.',
    open: 'Verlo en detalle',
  },

  // Textos que se repiten en las ocho páginas de servicio
  service: {
    all: 'Todos los servicios',
    see: 'Ver los planes',
    points: 'Lo que hace por ti.',
    plans: 'Los planes.',
    needs: 'Lo que necesitamos de ti.',
    questions: 'Antes de que preguntes.',
    related: 'Va bien con.',
    other: '¿No sabes cuál es el tuyo? Cuéntanos de tu negocio y te lo decimos, aunque sea el más barato.',
    otherCta: 'Pregúntanos',
  },

  websites: {
    meta: {
      title: 'Páginas web desde {$onepage} · AFC Tech Solutions',
      description: 'Páginas web pensadas primero para el teléfono, con tus fotos, tus precios y un botón de WhatsApp. Una página desde {$onepage}, web de negocio por {$business}.',
    },
    lead: 'Tu negocio en una página que abre rápido, se parece a ti y lleva a la gente a tu WhatsApp.',
    points: [
      { t: 'Te encuentran.', d: 'La preparamos para que Google entienda qué haces, dónde estás y cuándo abres.' },
      { t: 'Te entienden en segundos.', d: 'Primero tus fotos, tus precios y tu horario. No hay que buscar nada.' },
      { t: 'Te escriben con un toque.', d: 'WhatsApp, la llamada y cómo llegar están siempre al alcance del pulgar.' },
    ],
    needs: ['Tus fotos, tal como salen del teléfono', 'Tus servicios, tus precios y tu horario', 'El nombre que quieres para el dominio, o el que ya tienes', 'Tu logo, si tienes uno'],
    stepsTitle: 'Una web, día a día.',
    steps: [
      { w: 'Día 1', d: 'Hablamos, acordamos el plan y nos mandas tus fotos y tus precios.' },
      { w: 'Días 2 a 4', d: 'La diseñamos y montamos la primera versión.' },
      { w: 'Día 5', d: 'La abres en tu propio teléfono y nos dices qué cambiar.' },
      { w: 'Día 7', d: 'Con tus cambios hechos, sale en línea en tu dominio.' },
    ],
    faqs: [
      { q: '¿Tengo que escribir los textos?', a: 'No. Cuéntanos lo básico como se lo explicarías a un cliente y los escribimos nosotros, en español o en inglés.' },
      { q: '¿Y si mis fotos no son buenas?', a: 'Las del teléfono suelen bastar: las recortamos y corregimos la luz. Si falta alguna, te decimos cuál hacer y cómo.' },
      { q: '¿Qué pago cuando ya está en línea?', a: 'Solo el dominio, de $12 a $20 al año, y desde la Web de negocio el primer año ya va incluido. El alojamiento, también, en todos los planes. Si prefieres no tocar nada, el Cuidado de la web cuesta {$webcare} al mes.' },
      { q: 'Ya tengo web. ¿Pierdo mi dominio?', a: 'No. Tu dominio y tu correo se quedan como están, y la web vieja sigue en línea hasta que la nueva esté lista.' },
    ],
    related: ['found', 'design', 'care'],
  },

  stores: {
    meta: {
      title: 'Tiendas online y reservas desde {$catalogue} · AFC Tech Solutions',
      description: 'Pedidos por WhatsApp con carrito, reservas con el precio calculado al momento o una tienda que cobra con tarjeta. El pedido te llega ya escrito. Desde {$catalogue}.',
    },
    lead: 'En una página web te ven y te escriben. Aquí, además, eligen y piden solos, y a ti te llega el pedido ya escrito.',
    points: [
      { t: 'Un mensaje, un pedido.', d: 'El pedido llega con los productos, las tallas, las cantidades y el total.' },
      { t: 'El precio se calcula al momento.', d: 'Fechas, personas, extras y descuentos se van sumando mientras eligen.' },
      { t: 'Recibe pedidos mientras duermes.', d: 'Tu vitrina sigue abierta día y noche, también para quien prepara el viaje desde otro país.' },
    ],
    needs: ['La lista de tus productos o servicios, con precios', 'Una foto de cada uno', 'Tus reglas: días mínimos, depósitos, zonas de entrega', 'Para cobrar con tarjeta, una cuenta de PayPal Business a tu nombre'],
    stepsTitle: 'Una tienda, semana a semana.',
    steps: [
      { w: 'Primeros días', d: 'Repasamos juntos tus productos y tus reglas.' },
      { w: 'Primera semana', d: 'Diseñamos la tienda y cargamos tus productos y tus fotos.' },
      { w: 'Segunda semana', d: 'Haces pedidos de verdad desde tu teléfono y ajustamos lo que haga falta.' },
      { w: 'Lista', d: 'Sale en línea, y el próximo pedido llega a tu WhatsApp.' },
    ],
    faqs: [
      { q: '¿Mis clientes pueden pagar con tarjeta?', a: 'Sí, con el plan Tienda con pago, a través de PayPal. PayPal se queda su comisión en cada pago, y te decimos la de tu país antes de que decidas.' },
      { q: '¿La reserva bloquea la fecha sola?', a: 'La solicitud llega a tu WhatsApp y tú la confirmas, así que siempre tienes la última palabra. Si necesitas que las fechas se bloqueen solas, eso va en un Sistema completo.' },
      { q: '¿Y si tengo más de 40 productos?', a: 'No hay problema. Depende de cuántos sean y de si tienes las fotos, y te decimos el precio antes de empezar.' },
      { q: '¿Necesito también una página web?', a: 'No. La tienda ya incluye todo lo de la Web de negocio, así que pagas una sola cosa.' },
    ],
    related: ['websites', 'social', 'care'],
  },

  apps: {
    meta: {
      title: 'Apps para tu negocio desde {$webapp} · AFC Tech Solutions',
      description: 'Una app con tu propio icono para pedidos, reservas o tarjeta de puntos. Instalada desde tu web por {$webapp}, o publicada en Google Play por {$android}.',
    },
    lead: 'Tu icono en el teléfono de tus clientes, a un toque de un pedido, una reserva o su tarjeta de puntos.',
    points: [
      { t: 'Estás en su pantalla de inicio.', d: 'Al lado de las apps que abren todos los días, con tu nombre y tu propio icono.' },
      { t: 'Se abre aunque haya mala señal.', d: 'El menú, los precios y sus puntos ya están guardados en el teléfono.' },
      { t: 'Puedes avisarles.', d: 'Con la App de Android, una notificación les llega aunque la app esté cerrada.' },
    ],
    needs: ['La única cosa que quieres que la gente haga en la app', 'Tu logo y tus colores', 'Tus productos, tus servicios o las reglas de tu tarjeta', 'Para Google Play, una cuenta a tu nombre ($25 una sola vez, a Google)'],
    stepsTitle: 'Una app, semana a semana.',
    steps: [
      { w: 'Primera semana', d: 'Dibujamos las pantallas y las pruebas en tu teléfono.' },
      { w: 'Segunda semana', d: 'La montamos con tus productos y tus precios reales.' },
      { w: 'Tercera semana', d: 'Tu equipo la prueba, arreglamos lo que salga y queda lista para instalar.' },
    ],
    faqs: [
      { q: '¿Cuál de las dos necesito?', a: 'Si tus clientes ya visitan tu web, empieza por la App desde tu web: nadie tiene que buscarla en una tienda. Elige la App de Android si quieres aparecer en Google Play.' },
      { q: '¿Y la App Store, para iPhone?', a: 'En un iPhone se instala la App desde tu web. Para estar en la App Store, Apple pide una cuenta de $99 al año y una versión propia: dinos y te damos un precio.' },
      { q: '¿Necesito una web antes?', a: 'La App desde tu web necesita una. Si no la tienes, hacemos las dos juntas.' },
    ],
    related: ['stores', 'software', 'care'],
  },

  software: {
    meta: {
      title: 'Programas para negocios desde {$tool} · AFC Tech Solutions',
      description: 'Programas hechos a tu forma de trabajar: citas, recibos, informes, ventas, inventario y cierre del día. Una herramienta por {$tool}, un sistema completo por {$system}.',
    },
    lead: 'La libreta, la calculadora y los papeles sueltos, en un solo programa hecho a tu forma de trabajar.',
    points: [
      { t: 'Sabes cómo fue el día.', d: 'Ventas, inventario y cierre del día, sin sumar nada a mano.' },
      { t: 'No se pierde nada.', d: 'Clientes, citas y recibos quedan guardados y se encuentran fácil.' },
      { t: 'Cada quien ve lo que le toca.', d: 'En el Sistema completo cada persona tiene su propio acceso, y tú ves el negocio entero.' },
    ],
    needs: ['Cómo lo haces hoy: basta una foto de la libreta', 'Quién lo va a usar y qué debe ver cada persona', 'Tus listas: productos, precios, clientes', 'Tu logo, para los recibos y los informes'],
    stepsTitle: 'Una herramienta, semana a semana.',
    steps: [
      { w: 'Primera semana', d: 'Vemos cómo trabajas y la dibujamos contigo.' },
      { w: 'Segunda semana', d: 'Tienes una primera versión que funciona, con tu propia información.' },
      { w: 'Tercera semana', d: 'Tu equipo la usa de verdad, la ajustamos y se queda contigo.' },
    ],
    faqs: [
      { q: '¿Qué puede hacer?', a: 'Lo que hoy haces en papel: citas, recibos, fichas de clientes, informes con tu logo, inventario, ventas. Cuéntanoslo y te decimos con sinceridad si vale la pena un programa.' },
      { q: '¿Mi información está segura?', a: 'Cada persona entra con su propia contraseña y hay copias de seguridad. La información es siempre tuya, y puedes pedir una copia cuando quieras.' },
      { q: '¿Y si algo falla?', a: 'Si el error es nuestro, lo arreglamos sin costo. Las actualizaciones, las copias y lo nuevo que necesites van en el Cuidado de apps y programas, {$appcare} al mes.' },
    ],
    related: ['apps', 'care', 'stores'],
  },

  found: {
    meta: {
      title: 'Ficha de Google y WhatsApp Business desde {$whatsapp} · AFC Tech Solutions',
      description: 'Tu negocio en Google Maps con sus fotos y su horario correctos, un WhatsApp que contesta solo y un correo con tu propio nombre. Desde {$whatsapp}.',
    },
    lead: 'Alguien cerca está buscando lo que haces. Que encuentre tu horario correcto, tus fotos y un botón para escribirte.',
    points: [
      { t: 'Estás en el mapa, en el lugar correcto.', d: 'Dirección, horario, teléfono, fotos y servicios, tal como son.' },
      { t: 'Dejarte una reseña es fácil.', d: 'Un enlace que mandas por WhatsApp después de cada trabajo, sin nada que explicar.' },
      { t: 'Contestas aunque estés ocupado.', d: 'WhatsApp les da la bienvenida, enseña tu catálogo y dice cuándo vuelves.' },
    ],
    needs: ['La cuenta de Google que maneja tu ficha, si ya tienes una', 'Tu dirección, o la zona donde trabajas', 'Tu horario, tu teléfono y algunas fotos'],
    stepsTitle: 'Una ficha de Google, paso a paso.',
    steps: [
      { w: 'Día 1', d: 'Miramos si ya tienes ficha y qué dice de ti.' },
      { w: 'Día 2', d: 'La creamos o la arreglamos, con tus fotos y tu horario real.' },
      { w: 'Después', d: 'Google comprueba que el negocio existe, a veces con un video y a veces por teléfono. Lo hacemos contigo.' },
    ],
    faqs: [
      { q: '¿Voy a salir primero en Google?', a: 'Nadie puede prometértelo con sinceridad. Lo que hacemos es dejar tu ficha completa, correcta y conectada con tu web, que es lo que Google tiene en cuenta.' },
      { q: '¿Tengo que pagarle a Google?', a: 'No. La ficha es gratis. A nosotros nos pagas una vez, por dejarla como debe estar.' },
      { q: 'No puedo entrar en mi ficha. ¿Se puede recuperar?', a: 'Normalmente, sí. Google tiene un proceso para reclamar un negocio y lo hacemos contigo.' },
    ],
    related: ['websites', 'social', 'design'],
  },

  design: {
    meta: {
      title: 'Logo, menú con QR y flyers desde {$print} · AFC Tech Solutions',
      description: 'Un logo que funciona en cualquier sitio por {$logo}, un menú con QR siempre al día por {$menu}, y flyers y tarjetas a {$print} cada uno.',
    },
    lead: 'La misma imagen en tu letrero, tu menú, tu web y tu Instagram.',
    points: [
      { t: 'Te reconocen.', d: 'Un logo, los mismos colores y las mismas letras en cualquier sitio donde te vean.' },
      { t: 'Tu menú siempre está al día.', d: 'Con el menú con QR un precio se cambia una vez, y todos ven el nuevo.' },
      { t: 'Listo para usar.', d: 'Recibes los archivos para la imprenta, para la web y para las redes, sin tener que convertir nada.' },
    ],
    needs: ['El nombre, exactamente como quieres verlo', 'Dos o tres negocios cuya imagen te guste', 'Los textos y los precios del menú o del flyer'],
    stepsTitle: 'Un logo, día a día.',
    steps: [
      { w: 'Día 1', d: 'Nos cuentas del negocio y nos enseñas lo que te gusta.' },
      { w: 'Día 3', d: 'Recibes dos ideas, y las ves en un letrero, una tarjeta y un teléfono.' },
      { w: 'Día 4', d: 'Afinamos la que elijas y te mandamos todos los archivos.' },
    ],
    faqs: [
      { q: '¿El logo es mío?', a: 'Sí, del todo, en cuanto está pagado. También te damos los archivos originales.' },
      { q: '¿Y si no me gusta ninguna de las dos ideas?', a: 'Nos dices por qué, y la ronda de cambios va en otra dirección.' },
      { q: '¿También imprimen?', a: 'No. Mandamos los archivos listos para la imprenta que tú elijas.' },
    ],
    related: ['websites', 'social', 'found'],
  },

  social: {
    meta: {
      title: 'Redes y anuncios desde {$ads} al mes · AFC Tech Solutions',
      description: 'Publicaciones por {$posts} al mes, videos cortos por {$videos} al mes y anuncios por {$ads} al mes. Apruebas todo antes de que salga.',
    },
    lead: 'Tu negocio aparece cada semana, también en las semanas en que no tienes ni un minuto.',
    points: [
      { t: 'Apruebas todo.', d: 'Ves las publicaciones antes de que salgan y cambias lo que quieras.' },
      { t: 'Se parece a tu negocio.', d: 'Con tus fotos, tus colores y la forma en que les hablas a tus clientes.' },
      { t: 'Sabes lo que gastas.', d: 'En los anuncios, tú pones el presupuesto y se lo pagas directamente a Meta. Ese dinero nunca pasa por nosotros.' },
    ],
    needs: ['Fotos y clips, tal como salen del teléfono', 'Lo que viene este mes: ofertas, eventos, días que cierras', 'Acceso a tu página como ayudantes. Nunca necesitamos tu contraseña'],
    stepsTitle: 'Un mes de publicaciones.',
    steps: [
      { w: 'Primeros días', d: 'Planeamos el mes contigo.' },
      { w: 'Esa misma semana', d: 'Recibes las publicaciones, cambias lo que quieras y las apruebas.' },
      { w: 'Durante el mes', d: 'Salen dos por semana.' },
      { w: 'Al final', d: 'Miramos qué gustó y planeamos el siguiente.' },
    ],
    faqs: [
      { q: '¿Tengo que firmar por un año?', a: 'No. Es mes a mes. Si quieres parar, avísanos antes de que empiece el mes siguiente y ya está.' },
      { q: '¿Ustedes contestan los mensajes?', a: 'No, eso es tuyo: la gente quiere hablar con el negocio. Podemos dejarte respuestas rápidas listas en tu WhatsApp Business.' },
      { q: '¿Cuánto pongo en anuncios?', a: 'Empieza con poco. Te decimos lo que tiene sentido en tu zona, tú decides y se lo pagas directamente a Meta.' },
    ],
    related: ['design', 'found', 'websites'],
  },

  care: {
    meta: {
      title: 'Mantenimiento de webs y apps desde {$webcare} al mes · AFC Tech Solutions',
      description: 'Cambios pequeños, alojamiento, dominio, copias de seguridad y ayuda por WhatsApp. Cuidado de la web por {$webcare} al mes o {$webcare.year} al año.',
    },
    lead: 'Un precio nuevo, otra foto, otro horario. Nos lo mandas por WhatsApp y nos encargamos.',
    points: [
      { t: 'Siempre está al día.', d: 'Quien abre tu web ve los precios y el horario de hoy.' },
      { t: 'No se vence nada.', d: 'Vigilamos el dominio, el alojamiento y las copias de seguridad.' },
      { t: 'Alguien contesta.', d: 'Escribes por WhatsApp y hablas con quien la hizo.' },
    ],
    needs: ['Un mensaje que diga qué cambia', 'La foto nueva o el texto nuevo, si hay'],
    stepsTitle: 'Cómo va un cambio.',
    steps: [
      { w: 'Nos escribes', d: 'Un mensaje de WhatsApp con lo que quieres cambiar.' },
      { w: 'Lo hacemos', d: 'Y te mandamos una foto de cómo queda.' },
      { w: 'Lo revisas', d: 'Si está bien, eso es todo. Si no, lo corregimos.' },
    ],
    faqs: [
      { q: '¿Es obligatorio?', a: 'No. Tu web funciona igual sin él. Es para quien prefiere no pensar en eso.' },
      { q: '¿Qué es un cambio pequeño?', a: 'Textos, fotos, precios y horario. Una página nueva o una función nueva tiene su propio precio, y te lo decimos antes de hacerla.' },
      { q: '¿Cuidan webs hechas por otros?', a: 'Depende de cómo estén hechas. Mándanos la dirección y te decimos.' },
      { q: '¿Puedo parar?', a: 'Cuando quieras. Es mes a mes, y si pagaste el año, dura hasta que termine.' },
    ],
    related: ['websites', 'apps', 'software'],
  },

  prices: {
    meta: {
      title: 'Precios · AFC Tech Solutions',
      description: 'Todos los precios en un solo sitio: webs desde {$onepage}, tiendas desde {$catalogue}, apps desde {$webapp} y mantenimiento por {$webcare} al mes. Arma tu lista y mira el total.',
    },
    title: 'Los precios, a la vista.',
    lead: 'Añade lo que necesitas a tu lista. El total se actualiza mientras eliges, y nos la mandas con un toque.',
    details: 'Qué incluye',
    pay: {
      title: 'Cómo se paga.',
      list: [
        { t: 'La mitad para empezar, la mitad cuando está listo.', d: 'Empezamos cuando llega la primera mitad. La segunda viene cuando ya lo has visto terminado.' },
        { t: 'Efectivo, transferencia o PayPal.', d: 'Los servicios al mes se pagan por transferencia o en efectivo, al principio de cada mes.' },
        { t: 'En dólares (US$).', d: 'El total que ves en tu lista es lo que pagas. Si por el camino pides algo más, acordamos antes su precio.' },
      ],
    },
    others: {
      title: 'Lo que pagas a otros.',
      lead: 'Esto no es nuestro y no le sumamos nada. Lo pagas directamente, y todo queda a tu nombre.',
      list: [
        { t: 'Dominio', d: 'De $12 a $20 al año. Desde la Web de negocio, el primer año va incluido' },
        { t: 'Cuenta de Google Play', d: '$25, una sola vez' },
        { t: 'Pagos con tarjeta', d: 'La comisión de PayPal en cada pago' },
        { t: 'Anuncios', d: 'El presupuesto que elijas, pagado a Meta' },
        { t: 'Impresión', d: 'Lo que cobre tu imprenta' },
      ],
    },
    questions: 'Preguntas sobre el dinero.',
    faqs: [
      { q: '¿Estos son los precios finales?', a: 'Sí, por lo que dice cada plan. Si tu negocio necesita algo que no está ahí, te damos el precio antes de empezar, nunca al final.' },
      { q: '¿Hay descuento por contratar varios?', a: 'Sí. La Web de negocio, la ficha de Google y WhatsApp Business juntos salen más baratos que uno por uno. La lista lo calcula sola.' },
      { q: '¿Y si cambio de idea?', a: 'Si no hemos empezado, te devolvemos lo que pagaste. Si ya empezamos, la primera mitad cubre el trabajo que ya está hecho.' },
      { q: '¿Tengo que pagar todos los meses?', a: 'Solo si quieres. Una web no tiene costo mensual: el mantenimiento, las redes y los anuncios son opcionales, y los puedes parar cuando quieras.' },
    ],
  },

  work: {
    meta: {
      title: 'Proyectos · AFC Tech Solutions',
      description: 'Webs que hemos entregado, y ejemplos para restaurantes, tiendas, clínicas, estudios y marcas personales que puedes ver con tu nombre, tu color y tu estilo.',
    },
    title: 'Elige una y hazla tuya.',
    lead: 'Son ejemplos nuestros, no clientes. Elige una y ponle tu nombre, tu color y tu estilo.',
    make: 'Hazla tuya',
    // Cuando haya proyectos de clientes en datos.js
    titleClients: 'Lo que hemos creado.',
    leadClients: 'Webs que ya están en línea, y ejemplos nuestros para ponerles tu nombre.',
    clients: 'Ya en línea.',
    samples: 'Ejemplos para hacer tuyos.',
    visit: 'Visitar la web',
    end: '¿Ninguna se parece a ti?',
    endText: 'Mejor. La de verdad parte de tu negocio, no de una plantilla.',
    endCta: 'Imagínala desde cero',
  },

  imagine: {
    meta: {
      title: 'Imagina la tuya · AFC Tech Solutions',
      description: 'Elige a qué te dedicas, un estilo y un color, ponle nombre y mira al momento un boceto de tu web. Luego nos lo mandas.',
    },
    next: 'Qué pasa después.',
    steps: [
      { w: 'La leemos', d: 'Y te preguntamos lo que falta: fotos, servicios, precios.' },
      { w: 'Te decimos el precio', d: 'Es el de la página de precios, y el día en que estaría lista.' },
      { w: 'La diseñamos', d: 'El boceto es solo el punto de partida. La de verdad se hace para tu negocio.' },
    ],
  },

  process: {
    meta: {
      title: 'Cómo trabajamos · AFC Tech Solutions',
      description: 'Escuchamos, diseñamos, construimos y lanzamos. Qué pasa cada día, qué necesitamos de ti y qué viene cuando tu web ya está en línea.',
    },
    title: 'Cómo trabajamos.',
    lead: 'Cuatro pasos, y en todos estás tú.',
    days: 'Una web, día a día.',
    daysNote: 'Una web de una página tarda unos 3 días. Las tiendas, las apps y los programas tardan más, y cada uno dice cuánto en su propia página.',
    yours: 'Tu parte.',
    yoursLead: 'No hace falta que sepas de webs. Solo de tu negocio.',
    after: 'Cuando ya está en línea.',
    afterList: [
      { t: 'Te lo damos todo.', d: 'El dominio a tu nombre, las cuentas a tu nombre y una copia de tu web.' },
      { t: 'No desaparecemos.', d: 'Si algo está mal por culpa nuestra, lo arreglamos sin costo.' },
      { t: 'Si quieres, la cuidamos.', d: 'El Cuidado de la web la mantiene al día por {$webcare} al mes. Es opcional.' },
    ],
  },

  about: {
    meta: {
      title: 'Nosotros · AFC Tech Solutions',
      description: 'AFC Tech Solutions es un estudio pequeño que diseña y crea páginas web, apps y programas para negocios, en español y en inglés.',
    },
    title: 'Creamos lo que imaginas.',
    lead: 'AFC Tech Solutions es un estudio pequeño. Diseñamos y creamos páginas web, apps y programas para negocios, en español y en inglés.',
    storyTitle: '¿Por qué los ojos cerrados?',
    story: [
      'Casi todo el que nos escribe ya tiene la idea. Ve el color, la foto de la portada, al cliente que por fin lo encuentra. Lo que falta es quien la construya.',
      'Ese es nuestro trabajo: escuchar hasta ver lo mismo que ves tú, y después hacerlo real, pieza por pieza, contigo mirando.',
    ],
    ways: 'Cómo nos gusta trabajar.',
    list: [
      { t: 'Decimos el precio primero.', d: 'Está aquí, a la vista, antes de que nos escribas.' },
      { t: 'Hablamos claro.', d: 'Sin palabras técnicas para que suene difícil. Si algo no te conviene, te lo decimos.' },
      { t: 'No inventamos nada.', d: 'Tus reseñas son las reales, tus fotos son tuyas, y nuestros ejemplos dicen que son ejemplos.' },
      { t: 'Pensamos primero en el teléfono.', d: 'Es donde te verán tus clientes, muchas veces con mala señal y una sola mano libre.' },
      { t: 'Lo tuyo es tuyo.', d: 'El dominio, las cuentas y los archivos están a tu nombre desde el primer día.' },
      { t: 'En dos idiomas.', d: 'Puedes hablarnos en español o en inglés, y tu web puede hablar cualquiera de los dos.' },
    ],
    team: 'Con quién vas a hablar.',
  },

  reviews: {
    meta: {
      title: 'Reseñas · AFC Tech Solutions',
      description: '¿Hemos trabajado juntos? Cuéntanos cómo te fue, con tus propias palabras. La publicamos tal como la escribas.',
    },
    title: '¿Cómo te fue?',
    lead: 'Si hemos trabajado juntos, cuéntanoslo con tus propias palabras. Lo publicamos tal como lo escribas.',
    google: {
      lead: 'Si hemos trabajado juntos, cuéntales a otros cómo fue. En Google se tarda un minuto.',
      write: 'Dejar mi reseña en Google',
      note: 'Abre Google en otra pestaña. Hace falta una cuenta de Google, sirve la de tu teléfono.',
      none: 'No tengo cuenta de Google',
      read: 'Leerlas en Google',
      from: 'en Google',
    },
    form: {
      stars: 'Tus estrellas',
      star: ['1 estrella', '2 estrellas', '3 estrellas', '4 estrellas', '5 estrellas'],
      starsMissing: 'Elige de una a cinco estrellas.',
      text: 'Tu reseña',
      textHint: 'Qué necesitabas, cómo fue trabajar juntos y qué ha cambiado desde entonces.',
      textMissing: 'Escribe al menos una frase.',
      nameMissing: 'Dinos tu nombre, para que se sepa quién habla.',
      send: 'Enviar mi reseña',
      note: 'Abre WhatsApp con tu reseña escrita, y tú le das a enviar allí. Al mandarla, nos dejas publicarla aquí con tu nombre y el de tu negocio.',
    },
    message: {
      hello: '¡Hola AFC! Soy {name}. Esta es mi reseña:',
      helloBusiness: '¡Hola AFC! Soy {name}, de {business}. Esta es mi reseña:',
      end: 'Pueden publicarla en su web.',
    },
    words: 'Con sus palabras.',
    wordsLead: 'Lo que dice la gente con la que hemos trabajado, tal como lo escribió.',
    all: 'Leerlas todas',
    rated: '{n} de 5 estrellas',
  },

  questions: {
    meta: {
      title: 'Preguntas · AFC Tech Solutions',
      description: 'Cómo empezamos, cuánto tarda, cómo se paga, qué es tuyo y qué pasa cuando tu web ya está en línea. Respuestas claras a lo de siempre.',
    },
    title: 'Buenas preguntas.',
    lead: 'Las que casi todo el mundo hace antes de empezar.',
    groups: [
      {
        t: 'Para empezar',
        list: [
          { q: '¿Cómo empezamos?', a: 'Escríbenos y cuéntanos a qué te dedicas. Te hacemos unas preguntas, te decimos qué plan te va y cuánto cuesta, y si te gusta ponemos fecha.' },
          { q: 'No tengo nada preparado. ¿Pasa algo?', a: 'No. Muchos negocios empiezan con un teléfono lleno de fotos y una lista de precios en papel. Te ayudamos a ponerlo en orden.' },
          { q: '¿Tenemos que vernos en persona?', a: 'No. Todo se puede hacer por WhatsApp. Si estamos cerca y prefieres hablar cara a cara, buscamos un momento.' },
          { q: '¿Trabajan con negocios de otros países?', a: 'Sí. Una web se hace igual de bien a distancia: lo hablamos todo por WhatsApp y la vas viendo en tu teléfono.' },
        ],
      },
      {
        t: 'Tiempo y dinero',
        list: [
          { q: '¿Cuánto tarda?', a: 'Una web de una página, unos 3 días. Una web de negocio, más o menos una semana. Cada plan dice su plazo, contado desde el día en que tenemos tus fotos y tu información.' },
          { q: '¿Cómo pago?', a: 'La mitad para empezar y la mitad cuando está listo, en efectivo, por transferencia o con PayPal. Los servicios al mes, por transferencia o en efectivo.' },
          { q: '¿Hay costos que no veo?', a: 'No. Todas las webs incluyen el alojamiento. El dominio cuesta de $12 a $20 al año, a tu nombre, y desde la Web de negocio incluimos el primero. Lo que se paga a otros está en la página de precios.' },
          { q: '¿Y si cambio de idea?', a: 'Si no hemos empezado, te devolvemos lo que pagaste. Si ya empezamos, la primera mitad cubre el trabajo que ya está hecho.' },
        ],
      },
      {
        t: 'Tu web',
        list: [
          { q: '¿De quién es la web?', a: 'Tuya. El dominio está a tu nombre desde el primer día, y cuando está pagada la web también es tuya, con una copia de todo.' },
          { q: '¿Cuántos cambios puedo pedir?', a: 'Una ronda en el plan Una página, dos en la Web de negocio y tres en la Web completa. Una ronda es una lista completa con todo lo que quieras cambiar, tan larga como quieras.' },
          { q: '¿La van a encontrar en Google?', a: 'La dejamos lista para que Google la lea: tu nombre, qué haces y dónde estás. Lo arriba que salga depende también de tus reseñas, de tu ficha y de tu competencia, así que nadie puede prometerte el primer puesto.' },
          { q: '¿Puede estar en español y en inglés?', a: 'Sí. La Web completa ya viene en los dos. En los demás planes, dínoslo al principio y te damos el precio antes de empezar.' },
        ],
      },
      {
        t: 'Después',
        list: [
          { q: '¿Puedo cambiar cosas más adelante?', a: 'Sí. Con el Cuidado de la web, los cambios pequeños están incluidos. Sin él, nos escribes, te decimos el precio y lo hacemos.' },
          { q: '¿Y si dejo de pagar el mantenimiento?', a: 'A tu web no le pasa nada. Sigue en línea y sigue siendo tuya.' },
          { q: '¿Y si algo se rompe?', a: 'Si el error es nuestro, lo arreglamos sin costo, con mantenimiento o sin él.' },
        ],
      },
    ],
  },

  contact: {
    meta: {
      title: 'Contacto · AFC Tech Solutions',
      description: 'Cuéntanos lo que imaginas, como se lo contarías a un amigo. Te contestamos nosotros mismos, en español o en inglés.',
    },
    title: 'Cuéntanos lo que imaginas.',
    lead: 'Escríbelo como se lo contarías a un amigo. Te contestamos nosotros mismos.',
    form: {
      name: 'Tu nombre',
      business: 'Tu negocio',
      optional: 'opcional',
      need: '¿Qué necesitas?',
      unsure: 'Todavía no lo sé',
      text: 'Tu idea',
      textHint: 'A qué te dedicas, qué te gustaría tener y para cuándo lo necesitas.',
      missing: 'Dinos al menos tu nombre, para saber con quién hablamos.',
      whatsapp: 'Enviar por WhatsApp',
      mail: 'o enviarlo por correo',
      note: 'Abre WhatsApp con todo escrito. No se manda nada hasta que tú le des a enviar allí.',
    },
    list: 'De tu lista',
    message: {
      hello: '¡Hola AFC! Soy {name}.',
      helloBusiness: '¡Hola AFC! Soy {name}, de {business}.',
      need: 'Me interesa: {need}.',
    },
    subject: 'Proyecto nuevo: {name}',
    direct: 'O directamente',
    languages: 'Hablamos español e inglés.',
    next: 'Qué pasa después.',
    steps: [
      { w: 'Lo leemos', d: 'Y si falta algo, te lo preguntamos.' },
      { w: 'Te respondemos', d: 'Con el plan que te va, su precio y el día en que estaría listo.' },
      { w: 'Tú decides', d: 'Si te gusta, empezamos. Si no, no pasa nada.' },
    ],
  },

  privacy: {
    meta: {
      title: 'Privacidad · AFC Tech Solutions',
      description: 'Qué guarda esta web, qué no guarda y qué hacemos con lo que nos mandas.',
    },
    title: 'Privacidad.',
    lead: 'En corto: esta web no te sigue y no tiene publicidad.',
    updated: 'Actualizado el 13 de diciembre de 2026.',
    sections: [
      { t: 'Lo que se queda en tu navegador', p: ['Tu idioma, los servicios que añades a tu lista y si ya viste la apertura. Se guardan en tu propio teléfono o computadora para que no tengas que elegir otra vez, y los borras al limpiar los datos de esta web. Nosotros no podemos verlos.'] },
      { t: 'Lo que no usamos', p: ['Ni cookies de publicidad, ni estadísticas de visitas, ni botones de redes que te rastreen.'] },
      { t: 'Cuando nos escribes', p: ['Los formularios de contacto y de reseñas no mandan nada por su cuenta: abren WhatsApp o tu correo con el mensaje escrito, y tú decides si lo envías. Lo que mandas nos llega a través de esos servicios, que tienen sus propias políticas de privacidad.', 'Lo usamos para contestarte y para hacer el trabajo que pides. No lo vendemos ni lo compartimos con nadie que no haga falta para ese trabajo.', 'Publicamos una reseña solo cuando nos la mandas para eso o cuando ya la has puesto en Google, y la quitamos cuando nos lo pidas.'] },
      { t: 'Dónde está esta web', p: ['Está alojada en GitHub Pages. Como cualquier alojamiento, GitHub puede registrar la dirección de quien la visita, por seguridad.'] },
      { t: 'Tu información', p: ['Puedes preguntarnos en cualquier momento qué guardamos sobre ti, o pedirnos que lo borremos. Escríbenos desde la página de contacto.'] },
    ],
  },

  terms: {
    meta: {
      title: 'Condiciones · AFC Tech Solutions',
      description: 'Lo que acordamos cuando trabajamos juntos: precio, cambios, plazos y qué es tuyo.',
    },
    title: 'Lo que acordamos.',
    lead: 'Las condiciones de nuestro trabajo, escritas para que se entiendan.',
    updated: 'Actualizado el 13 de diciembre de 2026.',
    sections: [
      { t: 'El precio', p: ['El precio es el del plan que elijas, en dólares (US$). Si pides algo que el plan no incluye, acordamos su precio por escrito antes de hacerlo.'] },
      { t: 'Cómo se paga', p: ['Los trabajos de pago único se pagan en dos mitades: la primera para empezar y la segunda cuando está listo. Los servicios al mes se pagan al principio de cada mes, o por el año entero en los planes que lo ofrecen.'] },
      { t: 'Lo que nos das', p: ['Necesitamos tus fotos, tus textos o tu información, y tú confirmas que tienes derecho a usarlos. El plazo de cada plan cuenta desde el día en que lo tenemos todo.'] },
      { t: 'Los cambios', p: ['Cada plan dice cuántas rondas de cambios incluye. Una ronda es una lista con todo lo que quieras cambiar. Después de esas rondas, te decimos antes el precio de cada cambio nuevo.'] },
      { t: 'Lo que es tuyo', p: ['El dominio y las cuentas están a tu nombre desde el principio. La web, la app, el programa o el diseño es tuyo cuando está pagado del todo, y te damos una copia de los archivos.', 'Podemos enseñar el trabajo terminado como ejemplo de lo que hacemos, solo si estás de acuerdo.'] },
      { t: 'Lo que es de otros', p: ['Los dominios, las tiendas de apps, los servicios de pago, los buzones de correo, los anuncios y la imprenta son de otras empresas, con sus propios precios y condiciones. Se los pagas directamente, menos el primer año del dominio en los planes que lo incluyen.'] },
      { t: 'Si algo falla', p: ['Si el error es nuestro, lo arreglamos sin costo. No podemos responder por los fallos de los servicios de otras empresas, pero te ayudamos a resolverlos.'] },
      { t: 'Si cambias de idea', p: ['Si no hemos empezado, te devolvemos lo que pagaste. Si ya empezamos, la primera mitad cubre el trabajo hecho y te lo quedas. Los servicios al mes paran cuando nos lo digas, al final del mes o del año que hayas pagado.'] },
    ],
  },

  notfound: {
    meta: {
      title: 'Página no encontrada · AFC Tech Solutions',
      description: 'Esta página no existe.',
    },
    title: 'Esta página la imaginaste.',
    lead: 'Todavía no existe. Pero estas sí.',
  },
};
})();
