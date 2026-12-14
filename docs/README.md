# AFC Tech Solutions: sitio web

Web de 21 páginas, bilingüe (inglés por defecto, con selector EN/ES) y con animación 3D. La portada cuenta la historia y lleva a las demás:

| Página | Qué hay |
|---|---|
| `index.html` | La historia, los ocho servicios con su precio, los conceptos y con lo que se puede contar |
| `services.html` | Los ocho servicios |
| `websites`, `stores`, `apps`, `software`, `get-found`, `design`, `social-media`, `care` | Un servicio cada una: qué hace, planes, qué necesitamos, plazos y preguntas |
| `prices.html` | Todos los precios, cómo se paga y lo que se paga a otros |
| `work.html` | Los proyectos |
| `imagine.html` | El creador: el visitante monta un boceto de su web |
| `how-we-work.html` | Los cuatro pasos, día a día |
| `about.html` | El estudio y, cuando se quiera, el equipo |
| `reviews.html` | Formulario para que un cliente deje su reseña y, cuando las haya, todas las reseñas |
| `questions.html`, `contact.html` | Preguntas y formulario |
| `privacy.html`, `terms.html`, `404.html` | Privacidad, condiciones y página no encontrada |

**No necesita instalar nada.** Haz doble clic en `index.html` y se abre en el navegador. Para publicarla, súbela tal cual a GitHub Pages o a cualquier hosting.

## Abrirla

- **Ver la web:** doble clic en `index.html`.
- **Verla en español directamente:** añade `?lang=es` al final de la dirección en el navegador.
- **Revisar las animaciones a cámara lenta:** añade `?slowmo=0.2`.
- **Mandarle a un cliente justo lo que preguntó:** la página de ese servicio (`apps.html`) o sus precios (`prices.html#apps`). Con `?lang=es` se abre en español: `prices.html?lang=es#apps`.

## Qué hay en cada carpeta

```
docs/
├── *.html              Las páginas. No se editan a mano: salen de tools/build.mjs
├── CNAME               El dominio, afctechstudio.com. Si se borra, la web deja de abrir ahí
├── css/                Estilos (fonts.css lleva la tipografía incrustada;
│                       paginas.css, las páginas; services.css, los planes; movil.css, el teléfono)
├── img/                Fotos del terciopelo y del símbolo para el teléfono
├── brand/              Favicons e imagen para redes
└── js/
    ├── contenido/      ← LO QUE VAS A EDITAR
    │   ├── config.js       WhatsApp, correo, redes, dirección e idioma por defecto
    │   ├── precios.js      Los planes de cada servicio y sus precios
    │   ├── datos.js        Proyectos, reseñas, equipo, ejemplos de cada servicio, saludos de la intro
    │   ├── textos-en.js    Textos en inglés: menú, portada, servicios, planes y pie
    │   ├── textos-es.js    Los mismos en español
    │   ├── paginas-en.js   Textos en inglés de las páginas interiores
    │   └── paginas-es.js   Los mismos en español
    ├── app/            Funcionamiento de la web (no hace falta tocarlo)
    │   └── 3d/             Terciopelo, símbolo 3D y partículas
    └── vendor/         Librerías: Three.js, GSAP y Lenis
tools/
├── build.mjs           Genera las páginas, el mapa del sitio y robots.txt
└── partes/             La historia de la portada, los iconos y las letras del pie
```

Después de editar un archivo, guarda y recarga la página en el navegador: los textos y los precios se leen al abrirla.

**Antes de publicar, ejecuta `node tools/build.mjs`** (hace falta Node, nada más). Escribe esos mismos textos y precios dentro de las páginas, que es lo que leen Google y la vista previa de WhatsApp. También avisa si a un idioma le falta un texto. Para cambiar la estructura de una página (qué secciones tiene y en qué orden), se edita `tools/build.mjs` y se vuelve a ejecutar.

## Datos de contacto

En `js/contenido/config.js`:

```js
whatsapp: '+1 649 443 8896',        // con prefijo de país, escrito como debe leerse
email: 'hola@tudominio.com',
socials: [{ id: 'instagram', label: 'Instagram', url: 'https://instagram.com/...' }, …],
```

Todos los botones de WhatsApp abren ese chat con el mensaje ya escrito; el del creador incluye la idea que montó el visitante. El correo, info@afctechstudio.com, también está en `config.js`. Las redes están pendientes: aparecen en el pie y en Contacto al rellenarlas.

En ese mismo archivo, `DEFAULT_LANG` decide el idioma con el que se abre la web la primera vez (`'en'` o `'es'`).

## Velocidad de la intro

También en `js/contenido/config.js`, `INTRO` marca cuántos segundos se queda cada "hola":

```js
const INTRO = { primera: 0.75, palabra: 0.42, ultima: 0.95, cambio: 0.5, movil: 4 };
```

- **Más despacio:** sube los números.
- **Más rápido:** bájalos.

`primera` es la primera palabra, `palabra` cada una de las siguientes, `ultima` la del idioma del visitante y `cambio` lo que tarda cada transición. `movil` es cuántos idiomas se ven en el teléfono, donde la intro es más corta; quien vuelve en la misma visita solo ve el último saludo. El visitante siempre puede saltarse la intro con un clic, una tecla o el scroll.

## Proyectos reales

La portada y `work.html` muestran primero los trabajos de clientes y después **conceptos** (marcados como tales).

Para añadir un trabajo real:

1. Guarda en `docs/work/` dos capturas de su web: la de la PC (`work/cliente.webp`, 1600×1200 px) y la del teléfono (`work/cliente-phone.webp`, 1000×1250 px). Se ven enteras, así que elige un encuadre que no corte palabras.
2. Añádelo a `PROJECTS` en `js/contenido/datos.js`:

```js
{ name: 'Nombre del cliente', type: 'client', kind: { en: 'Restaurant', es: 'Restaurante' }, url: 'https://web-del-cliente.com', image: 'work/cliente.webp', phoneImage: 'work/cliente-phone.webp' },
```

3. Pasa `node tools/build.mjs`.

Las rutas van **sin barra inicial** (`work/…`, no `/work/…`), para que funcionen igual al abrir el archivo y en GitHub.

Con al menos un proyecto `type: 'client'`, el título de la portada cambia solo a "Proyectos" (en inglés, "Selected work"), y la página Proyectos los enseña primero, aparte de los ejemplos. Borra los conceptos cuando ya no los quieras. Pide siempre permiso al cliente antes de enseñar su web.

## El equipo

Está en `TEAM`, en `js/contenido/datos.js`, vacío por ahora: la página Nosotros no enseña a nadie. Al añadir a las personas (nombre, qué hace cada una en los dos idiomas y una foto si la tienen todas), la sección aparece sola. Sin fotos, los nombres salen unidos por la línea del logo.

## Reseñas

Mándale al cliente el enlace `reviews.html` (en español, `reviews.html?lang=es`). Pone sus estrellas y su texto, y el botón abre vuestro WhatsApp con la reseña escrita y el permiso para publicarla. **Nada se publica solo:** cuando llegue, cópiala tal cual en `REVIEWS`, en `js/contenido/datos.js`:

```js
{ name: 'Nombre', business: 'Su negocio', url: 'https://su-web.com', stars: 5, lang: 'en', text: 'Lo que escribió' },
```

**Con Google:** cuando exista la ficha del negocio, pega sus dos enlaces en `GOOGLE_REVIEWS` (`js/contenido/config.js`). El botón principal pasa a ser el de Google y el formulario queda plegado para quien no tenga cuenta. Las reseñas de Google se copian igual, con `google: true`.

Con la primera reseña, aparecen solas en la portada, en Proyectos y en su página. La primera de la lista sale más grande. No se corrigen, no se traducen y no se inventan.

## Servicios y precios

**Cambiar un precio:** abre `js/contenido/precios.js` y cambia el número. Se actualiza solo en todas partes: los planes, los "desde", el menú, el total de la lista y el mensaje de WhatsApp. Al publicar, pasa `node tools/build.mjs`.

**Cambiar un nombre, lo que incluye un plan o el plazo:** está en `services.families` de **los dos** archivos de textos (`textos-en.js` y `textos-es.js`), con el mismo nombre que en `precios.js`.

**Añadir un plan:** una línea en `precios.js` y su texto en los dos idiomas. **Añadir un grupo de servicios:** lo mismo, más su dibujo en `SERVICE_VISUALS` (`datos.js`).

**Un plan que ya lleva otro dentro:** `includes: ['email']` en `precios.js`. En la lista no se cobra dos veces y el otro sale como "Ya va incluido".

**Quitar un plan:** borra su línea en `precios.js`. Si forma parte de un paquete (`BUNDLES`, al final del archivo), quítalo también de ahí.

**La lista del visitante:** al tocar "Añadir a mi lista" aparece una barra abajo con el total. La lista le acompaña de página en página y sale ya puesta en el formulario de contacto. De las webs y tiendas solo se puede elegir una, porque la tienda ya incluye la web. Los descuentos de `BUNDLES` se aplican solos.

## Subirla a GitHub

- **Solo guardar el código:** sube la carpeta tal cual.
- **Publicarla con GitHub Pages** (gratis, con dirección `usuario.github.io/...`). En *Settings → Pages → Deploy from a branch*, elige *main / docs*.
- **Cuando tengáis dominio:** cambia `SITE_URL` en `js/contenido/config.js` y ejecuta `node tools/build.mjs`. El mapa del sitio y la vista previa al compartir usan esa dirección.

## Cómo está construida

- **Intro:** "hola" en varios idiomas y paneles que suben en escalera (`js/app/loader.js`). Se salta con un clic, una tecla o el scroll.
- **"Close your eyes" / "Cierra los ojos":** una secuencia ligada al scroll (`js/app/hero.js`).
  - Los párpados se cierran, las ideas flotan en la oscuridad y una chispa naranja forma el símbolo de AFC en 3D.
  - Al abrir los ojos aparece el eslogan, con el símbolo dentro de una ventana en la frase.
- **En el teléfono** (pantallas táctiles, clase `lite` en la página): mismo diseño con menos trabajo para el aparato.
  - La historia del inicio se reproduce sola con el primer deslizón, en lugar de ir atada al dedo: el teléfono mueve la página por su cuenta y lo atado siempre llega tarde y tiembla.
  - El terciopelo se pinta pequeño y se amplía (es suave, no se nota), y el resto del 3D va al doble de nitidez. Si el teléfono no llega, baja la nitidez solo.
  - Sin desenfoques: el cristal es un tinte casi opaco del mismo color.
  - Los planes se pasan de lado. Todo esto está en `css/movil.css`.
- **Las páginas:** `js/app/pages.js` (lo propio de cada una), `js/app/services.js` (planes, precios y lista) y `js/app/chrome.js` (menú y pie).
- **3D:** un único lienzo detrás de toda la página (`js/app/3d/`). En el teléfono solo lo cargan la portada y Cómo trabajamos; las demás llevan una foto del terciopelo:
  - el terciopelo (shader);
  - el logo en 3D, reconstruido con la geometría exacta del Logo Kit;
  - las partículas del proceso (esfera, wireframe, capas y logo).
- **Creador en vivo:** el visitante elige negocio, estilo, color y nombre, ve un boceto de su web y lo envía por WhatsApp (`js/app/builder.js`).
- **Accesibilidad:** con "reducir movimiento" activado en el sistema, la historia se convierte en páginas quietas. Hay navegación por teclado y foco visible.

## Recursos y licencias

- **Logo:** `AFC Logo Kit/` (los favicons están copiados en `brand/`).
- **Tipografía:** Sentient, de Indian Type Foundry vía Fontshare (ITF Free Font License, gratuita para uso comercial). Va incrustada en `css/fonts.css`.
- **Librerías en `js/vendor/`:**
  - **Three.js r187** (licencia MIT). Es una versión a medida con solo las piezas que usa la web, más `RoomEnvironment`, expuesta como `window.THREE`.
  - **GSAP 3.15.1** con ScrollTrigger (licencia estándar de GSAP, gratuita).
  - **Lenis 1.3.30** (licencia MIT).
