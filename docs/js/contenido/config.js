(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

/**
 * AFC Tech Solutions: configuración del sitio.
 * --------------------------------------------------------------
 * Todo lo que el estudio puede necesitar cambiar está aquí.
 * Los campos marcados como PENDIENTE esperan los datos reales.
 */

const CONTACT = {
  // PENDIENTE: número de WhatsApp en formato internacional, solo dígitos.
  // Ejemplo España: '34600111222'  ·  México: '5215512345678'
  whatsapp: '',

  // PENDIENTE: correo de contacto, p. ej. 'hola@afctechsolutions.com'
  email: '',

  // PENDIENTE: URL de cada perfil. Deja url vacía para ocultar esa red
  // (cuando showPendingSocials sea false).
  socials: [
    { id: 'instagram', label: 'Instagram', url: '' },
    { id: 'linkedin', label: 'LinkedIn', url: '' },
    { id: 'tiktok', label: 'TikTok', url: '' },
    { id: 'facebook', label: 'Facebook', url: '' },
  ],

  // Mientras los datos estén PENDIENTES, las redes se muestran igualmente
  // para poder revisar el diseño. Ponlo en false cuando estén las URL reales.
  showPendingSocials: true,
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

/** Crea un enlace de WhatsApp con un mensaje ya escrito. */
function whatsappHref(message = '') {
  if (!CONTACT.whatsapp) return '#contact';
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${CONTACT.whatsapp}${text}`;
}

/** Crea un enlace de correo (mailto) con asunto y cuerpo. */
function mailHref(subject = '', body = '') {
  if (!CONTACT.email) return '#contact';
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const q = params.toString().replace(/\+/g, '%20');
  return `mailto:${CONTACT.email}${q ? `?${q}` : ''}`;
}

AFC.config = { CONTACT, DEFAULT_LANG, INTRO, whatsappHref, mailHref };
})();
