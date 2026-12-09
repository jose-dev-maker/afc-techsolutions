# AFC Tech Solutions: sitio web

Web de una sola página, bilingüe (inglés por defecto, con selector EN/ES) y con animación 3D.

**No necesita instalar nada ni compilar.** Haz doble clic en `index.html` y se abre en el navegador. Para publicarla, súbela tal cual a GitHub Pages o a cualquier hosting.

## Abrirla

- **Ver la web:** doble clic en `index.html`.
- **Verla en español directamente:** añade `?lang=es` al final de la dirección en el navegador.
- **Revisar las animaciones a cámara lenta:** añade `?slowmo=0.2`.

## Qué hay en cada carpeta

```
web/
├── index.html          La página
├── css/                Estilos (fonts.css lleva la tipografía incrustada)
├── brand/              Favicons e imagen para redes
└── js/
    ├── contenido/      ← LO QUE VAS A EDITAR
    │   ├── config.js       WhatsApp, correo, redes e idioma por defecto
    │   ├── datos.js        Proyectos, ejemplos de cada servicio, saludos de la intro
    │   ├── textos-en.js    Todos los textos en inglés
    │   └── textos-es.js    Todos los textos en español
    ├── app/            Funcionamiento de la web (no hace falta tocarlo)
    │   └── 3d/             Terciopelo, símbolo 3D y partículas
    └── vendor/         Librerías: Three.js, GSAP y Lenis
```

Después de editar un archivo, guarda y recarga la página en el navegador. No hay que compilar nada.

## Datos de contacto (pendientes)

En `js/contenido/config.js`:

```js
whatsapp: '34600111222',            // con prefijo de país, solo números
email: 'hola@tudominio.com',
socials: [{ id: 'instagram', label: 'Instagram', url: 'https://instagram.com/...' }, …],
showPendingSocials: false,          // ponlo en false cuando estén las URL reales
```

Mientras no haya número, los botones de WhatsApp llevan a la sección de contacto. En cuanto lo pongas, todos abren WhatsApp con un mensaje ya escrito. El del creador incluye la idea que montó el visitante.

En ese mismo archivo, `DEFAULT_LANG` decide el idioma con el que se abre la web la primera vez (`'en'` o `'es'`).

## Velocidad de la intro

También en `js/contenido/config.js`, `INTRO` marca cuántos segundos se queda cada "hola":

```js
const INTRO = { primera: 0.75, palabra: 0.42, ultima: 0.95, cambio: 0.5 };
```

- **Más despacio:** sube los números.
- **Más rápido:** bájalos.

`primera` es la primera palabra, `palabra` cada una de las siguientes, `ultima` la del idioma del visitante y `cambio` lo que tarda cada transición. El visitante siempre puede saltarse la intro con un clic, una tecla o el scroll.

## Proyectos reales

Ahora la sección muestra **conceptos** (marcados como tales en la página).

Para añadir un trabajo real:

1. Crea la carpeta `web/work/` y guarda ahí una captura (por ejemplo `work/cliente.webp`, de unos 600×400 px).
2. Añádelo a `PROJECTS` en `js/contenido/datos.js`:

```js
{ name: 'Nombre del cliente', type: 'client', url: 'https://web-del-cliente.com', image: 'work/cliente.webp' },
```

Las rutas van **sin barra inicial** (`work/…`, no `/work/…`), para que funcionen igual al abrir el archivo y en GitHub.

Con al menos un proyecto `type: 'client'`, el título cambia solo de "Conceptos:" a "Proyectos:" (en inglés, de "Concepts:" a "Selected work:"). Borra los conceptos cuando ya no los quieras.

## Nuevos servicios

Añade la entrada en `services.items` de **los dos** archivos de textos (`textos-en.js` y `textos-es.js`) y su visual en `SERVICE_VISUALS` (`datos.js`). El orden de las tres listas debe coincidir.

## Subirla a GitHub

- **Solo guardar el código:** sube la carpeta tal cual.
- **Publicarla con GitHub Pages** (gratis, con dirección `usuario.github.io/...`). GitHub Pages solo publica desde la raíz del repositorio o desde una carpeta llamada `docs`. Elige una de estas dos formas:
  1. Haz que el repositorio sea el **contenido de esta carpeta `web/`** (que `index.html` quede en la raíz). Después ve a *Settings → Pages → Deploy from a branch → main / (root)*.
  2. Si subes todo el proyecto, **renombra `web` a `docs`** y elige *main / docs*.
- **Cuando tengáis dominio:** cambia `og:image` en `index.html` por la URL completa (`https://tudominio.com/brand/og-banner.png`), para que la vista previa al compartir la web salga bien.

## Cómo está construida

- **Intro:** "hola" en varios idiomas y paneles que suben en escalera (`js/app/loader.js`). Se salta con un clic, una tecla o el scroll.
- **"Close your eyes" / "Cierra los ojos":** una secuencia ligada al scroll (`js/app/hero.js`).
  - Los párpados se cierran, las ideas flotan en la oscuridad y una chispa naranja forma el símbolo de AFC en 3D.
  - Al abrir los ojos aparece el eslogan, con el símbolo dentro de una ventana en la frase.
- **3D:** un único lienzo detrás de toda la página (`js/app/3d/`):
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
