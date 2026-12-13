(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

/**
 * Contenido que no es texto traducido.
 * Los textos en cada idioma están en textos-*.js y paginas-*.js.
 */

/** Archivo de cada página. Los servicios llevan el mismo id que en precios.js. */
const PAGES = {
  home: 'index.html',
  services: 'services.html',
  websites: 'websites.html',
  stores: 'stores.html',
  apps: 'apps.html',
  software: 'software.html',
  found: 'get-found.html',
  design: 'design.html',
  social: 'social-media.html',
  care: 'care.html',
  prices: 'prices.html',
  work: 'work.html',
  imagine: 'imagine.html',
  process: 'how-we-work.html',
  about: 'about.html',
  reviews: 'reviews.html',
  questions: 'questions.html',
  contact: 'contact.html',
  privacy: 'privacy.html',
  terms: 'terms.html',
  notfound: '404.html',
};

/**
 * Las personas del estudio, para la página "Nosotros". Si está vacío, ese apartado no aparece.
 *   { name: 'Nombre', role: { en: 'What they do', es: 'Lo que hace' }, photo: 'img/nombre.webp' }
 * La foto es opcional: o la tienen todos, o ninguno.
 * PENDIENTE: confirmar lo que hace cada uno.
 */
const TEAM = [
  {
    name: 'Alex Fernández Camejo',
    role: { en: 'Your first contact. Listens to your idea, agrees on the plan with you and follows it to the end.', es: 'Tu primer contacto. Escucha tu idea, acuerda el plan contigo y la sigue hasta el final.' },
  },
  {
    name: 'José Carlos Ledesma',
    role: { en: 'Design and programming. Made the website you are looking at.', es: 'Diseño y programación. Hizo la web que estás viendo.' },
  },
  {
    name: 'Pedro Luis Escobar',
    role: { en: 'Builds websites and helps new businesses get started.', es: 'Hace páginas web y ayuda a los negocios que empiezan.' },
  },
];

/**
 * Las reseñas de clientes. Mientras esté vacío, solo se ve el formulario para dejar una.
 * En cuanto haya una, salen solas en la portada, en Proyectos y en su página.
 * Se copian tal como las mandó el cliente, en su idioma, sin corregir ni traducir.
 *   { name: 'Nombre', business: 'Su negocio', url: 'https://su-web.com', stars: 5, lang: 'en', text: 'Lo que escribió' }
 * La primera de la lista es la más grande: pon ahí la mejor.
 */
const REVIEWS = [];

/** Saludos de la intro. La última palabra es siempre la del idioma del visitante. */
const GREETINGS = [
  { t: 'Bonjour', lang: 'fr' },
  { t: 'こんにちは', lang: 'ja' },
  { t: 'Ciao', lang: 'it' },
  { t: '안녕하세요', lang: 'ko' },
  { t: 'Olá', lang: 'pt' },
  { t: 'नमस्ते', lang: 'hi', joined: true },
  { t: 'Hallo', lang: 'de' },
  { t: 'مرحبا', lang: 'ar', dir: 'rtl', joined: true },
];
const HELLO = { en: { t: 'Hello', lang: 'en' }, es: { t: 'Hola', lang: 'es' } };

/**
 * Un visual por cada grupo de servicios (los ids son los de precios.js).
 * `mock` usa el mismo dibujo de web que el creador en vivo; los demás `kind`
 * están dibujados en js/app/visuals.js. `w`/`ratio` fijan el tamaño del cristal.
 */
const SERVICE_VISUALS = {
  websites: { kind: 'redesign', mock: { business: 'restaurant', mood: 'bold', color: 'ember', name: 'Nocturne' }, w: 440, ratio: '4 / 3' },
  stores: { kind: 'mock', mock: { business: 'shop', mood: 'playful', color: 'orchid', name: 'Paper & Pine' }, w: 340, ratio: '1 / 1' },
  apps: { kind: 'app', w: 280, ratio: '4 / 5' },
  software: { kind: 'software', w: 460, ratio: '3 / 2' },
  found: { kind: 'found', w: 330, ratio: '1 / 1' },
  design: { kind: 'design', w: 430, ratio: '4 / 3' },
  social: { kind: 'social', w: 460, ratio: '16 / 11' },
  care: { kind: 'care', w: 300, ratio: '1 / 1' },
};

/** Imágenes pequeñas de la frase de introducción (dibujadas con el creador). */
// Fondos oscuros y colores intensos: al tamaño de una palabra tienen que seguir leyéndose como imágenes.
const INTRO_THUMBS = [
  { business: 'restaurant', mood: 'bold', color: 'ember', name: 'Casa Brisa' },
  { business: 'shop', mood: 'playful', color: 'orchid', name: 'Orbit' },
  { business: 'studio', mood: 'bold', color: 'ocean', name: 'Vela' },
];

/**
 * Portafolio.
 * PENDIENTE: sustituir estos conceptos por los proyectos reales del estudio.
 *   type: 'client' para trabajos reales (el título cambia a "Proyectos" / "Selected work").
 *   kind: a qué se dedica, en los dos idiomas.
 *   url: la web publicada (se abre en una pestaña nueva).
 *   image: ruta relativa, p. ej. 'work/mi-proyecto.webp' (carpeta docs/work, unos 1200×750 px).
 * Los conceptos, en cambio, abren la página "Imagina la tuya" con su configuración.
 *   phone: false  no sale en el teléfono, donde cada uno se ve en grande (su dibujo no cuenta bien el negocio).
 */
const PROJECTS = [
  { name: 'Nocturne Bistro', type: 'concept', kind: { en: 'Restaurant', es: 'Restaurante' }, preset: { business: 'restaurant', mood: 'bold', color: 'ember', name: 'Nocturne' } },
  { name: 'Lumen Dental', type: 'concept', kind: { en: 'Dentist', es: 'Dentista' }, preset: { business: 'clinic', mood: 'calm', color: 'ocean', name: 'Lumen' } },
  { name: 'Paper & Pine', type: 'concept', kind: { en: 'Stationery shop', es: 'Papelería' }, preset: { business: 'shop', mood: 'playful', color: 'orchid', name: 'Paper & Pine' } },
  { name: 'Atelier Norte', type: 'concept', kind: { en: 'Architecture studio', es: 'Estudio de arquitectura' }, preset: { business: 'studio', mood: 'bold', color: 'forest', name: 'Atelier Norte' } },
  { name: 'Vera Solís', type: 'concept', kind: { en: 'Personal brand', es: 'Marca personal' }, preset: { business: 'personal', mood: 'calm', color: 'gold', name: 'Vera Solís' } },
  { name: 'Casa Brisa', type: 'concept', kind: { en: 'Restaurant', es: 'Restaurante' }, preset: { business: 'restaurant', mood: 'calm', color: 'forest', name: 'Casa Brisa' } },
  { name: 'Orbit Coffee', type: 'concept', phone: false, kind: { en: 'Coffee shop', es: 'Cafetería' }, preset: { business: 'shop', mood: 'bold', color: 'gold', name: 'Orbit' } },
  { name: 'Marea Surf School', type: 'concept', phone: false, kind: { en: 'Surf school', es: 'Escuela de surf' }, preset: { business: 'studio', mood: 'playful', color: 'ocean', name: 'Marea' } },
  { name: 'Clínica Sol', type: 'concept', kind: { en: 'Clinic', es: 'Clínica' }, preset: { business: 'clinic', mood: 'playful', color: 'ember', name: 'Clínica Sol' } },
  { name: 'Nube Bakery', type: 'concept', kind: { en: 'Bakery', es: 'Panadería' }, preset: { business: 'shop', mood: 'calm', color: 'ember', name: 'Nube' } },
];

/** Opciones del creador en vivo (los nombres visibles salen de los diccionarios). */
const BUILDER = {
  business: ['restaurant', 'shop', 'studio', 'clinic', 'personal'],
  mood: ['calm', 'bold', 'playful'],
  color: ['orchid', 'ember', 'ocean', 'forest', 'gold'],
  defaults: { business: 'restaurant', mood: 'calm', color: 'orchid', name: '' },
};

/** Colores de acento disponibles para la web que imagina el visitante. */
const MOCK_COLORS = {
  orchid: '#A83B89',
  ember: '#E9672B',
  ocean: '#2D6CDF',
  forest: '#2E7D5B',
  gold: '#C9971C',
};

AFC.data = { PAGES, TEAM, REVIEWS, GREETINGS, HELLO, SERVICE_VISUALS, INTRO_THUMBS, PROJECTS, BUILDER, MOCK_COLORS };
})();
