(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

/**
 * PRECIOS DE TODOS LOS SERVICIOS
 * --------------------------------------------------------------
 * Para cambiar un precio, cambia solo el número y guarda. En dólares (US$).
 *
 *   price:  el precio
 *   per:    'month' si es al mes; si no pone nada, es un pago único
 *   year:   precio si se paga el año entero (solo en planes al mes)
 *   each:   true si el precio es por unidad ("cada uno")
 *   main:   true en el plan que se destaca en su grupo
 *   includes: otros planes que ya van dentro de este; en la lista no se cobran aparte
 *
 * Los nombres y lo que incluye cada plan están en textos-en.js y textos-es.js,
 * en services.families, con el mismo id.
 *
 *   pick: 'one'  → el cliente elige un solo plan de ese grupo
 *   pick: 'many' → puede añadir varios
 *   group: dos grupos con el mismo `group` se excluyen entre sí (una tienda ya
 *          incluye la web, así que no se cobran las dos)
 */
const FAMILIES = [
  {
    id: 'websites',
    pick: 'one',
    group: 'web',
    plans: [
      { id: 'onepage', price: 450 },
      { id: 'business', price: 850, main: true },
      { id: 'complete', price: 1400, includes: ['email'] },
      { id: 'redesign', price: 750 },
    ],
  },
  {
    id: 'stores',
    pick: 'one',
    group: 'web',
    plans: [
      { id: 'catalogue', price: 1100, main: true },
      { id: 'bookings', price: 1100 },
      { id: 'checkout', price: 1400 },
    ],
  },
  {
    id: 'apps',
    pick: 'one',
    plans: [
      { id: 'webapp', price: 800, main: true },
      { id: 'android', price: 1500 },
    ],
  },
  {
    id: 'software',
    pick: 'one',
    plans: [
      { id: 'tool', price: 800 },
      { id: 'system', price: 1500, main: true },
    ],
  },
  {
    id: 'found',
    pick: 'many',
    plans: [
      { id: 'google', price: 75, main: true },
      { id: 'whatsapp', price: 50 },
      { id: 'email', price: 50 },
    ],
  },
  {
    id: 'design',
    pick: 'many',
    plans: [
      { id: 'logo', price: 100, main: true },
      { id: 'menu', price: 100 },
      { id: 'print', price: 40, each: true },
    ],
  },
  {
    id: 'social',
    pick: 'many',
    plans: [
      { id: 'posts', price: 120, per: 'month', main: true },
      { id: 'videos', price: 200, per: 'month' },
      { id: 'ads', price: 100, per: 'month' },
    ],
  },
  {
    id: 'care',
    pick: 'many',
    plans: [
      { id: 'webcare', price: 25, per: 'month', year: 250, main: true },
      { id: 'appcare', price: 45, per: 'month', year: 450 },
    ],
  },
];

/**
 * Descuentos por contratar varias cosas juntas.
 * `plans`: los ids que hay que juntar; entre corchetes, vale cualquiera de ellos.
 * `save`: lo que se descuenta del total. Si se cumplen varios, se aplica el mayor.
 * El primero es la oferta que se anuncia al final de la sección de servicios.
 */
const BUNDLES = [
  { id: 'start', plans: [['business', 'complete', 'redesign', 'catalogue', 'bookings', 'checkout'], 'google', 'whatsapp'], save: 50 },
  { id: 'found', plans: ['google', 'whatsapp', 'email'], save: 25 },
];

AFC.prices = { FAMILIES, BUNDLES };
})();
