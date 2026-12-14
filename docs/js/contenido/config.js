(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

/**
 * AFC Tech Solutions: configuración del sitio.
 * --------------------------------------------------------------
 * Todo lo que el estudio puede necesitar cambiar está aquí.
 * Los campos marcados como PENDIENTE esperan los datos reales.
 */

/**
 * Dirección donde está publicada la web, con la barra final. La usan el mapa del
 * sitio y la vista previa al compartir: si cambia, cámbiala aquí y ejecuta
 * `node tools/build.mjs`.
 */
const SITE_URL = 'https://jose-dev-maker.github.io/afc-techsolutions/';

const CONTACT = {
  // Número de WhatsApp del negocio, con el prefijo del país y escrito como debe leerse.
  whatsapp: '+1 649 443 8896',

  // Correo del negocio. Sale en el pie, en Contacto y en el creador de ideas.
  email: 'info@afctechstudio.com',

  // PENDIENTE: URL de cada perfil. Con la url vacía, esa red no se muestra.
  socials: [
    { id: 'instagram', label: 'Instagram', url: '' },
    { id: 'linkedin', label: 'LinkedIn', url: '' },
    { id: 'tiktok', label: 'TikTok', url: '' },
    { id: 'facebook', label: 'Facebook', url: '' },
  ],
};

/**
 * Reseñas en Google: los dos enlaces de la ficha del negocio.
 *   write: el que abre la ventana para dejar una reseña (en la ficha: Leer reseñas → Conseguir más reseñas)
 *   read:  el de la ficha, donde se leen todas
 * Con `write` puesto, la página de reseñas lleva a Google y el formulario queda
 * para quien no tenga cuenta. Vacío, solo se ve el formulario.
 */
const GOOGLE_REVIEWS = {
  write: 'https://g.page/r/CdinfCGOrjxlEBM/review',
  read: 'https://g.page/r/CdinfCGOrjxlEBM',
};

/** Idioma por defecto cuando el visitante aún no ha elegido ('en' o 'es'). */
const DEFAULT_LANG = 'en';

/**
 * Velocidad de la intro ("Hola" en varios idiomas). Valores en segundos.
 * Súbelos para que vaya más despacio, bájalos para que vaya más rápido.
 *   primera: lo que se queda la primera palabra
 *   palabra: lo que se queda cada una de las siguientes
 *   ultima:  lo que se queda la palabra final (el idioma del visitante)
 *   cambio:  lo que tarda una palabra en dejar paso a la siguiente
 *   movil:   cuántos idiomas pasan en el teléfono (en PC pasan todos)
 */
const INTRO = { primera: 0.75, palabra: 0.42, ultima: 0.95, cambio: 0.5, movil: 4 };

/** Crea un enlace de WhatsApp con un mensaje ya escrito. Sin número, lleva a la página de contacto. */
function whatsappHref(message = '') {
  if (!CONTACT.whatsapp) return 'contact.html';
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}${text}`;
}

/** Crea un enlace de correo (mailto) con asunto y cuerpo. */
function mailHref(subject = '', body = '') {
  if (!CONTACT.email) return 'contact.html';
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const q = params.toString().replace(/\+/g, '%20');
  return `mailto:${CONTACT.email}${q ? `?${q}` : ''}`;
}

AFC.config = { SITE_URL, CONTACT, GOOGLE_REVIEWS, DEFAULT_LANG, INTRO, whatsappHref, mailHref };
})();
