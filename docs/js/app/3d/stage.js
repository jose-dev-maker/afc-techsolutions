(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const THREE = window.THREE;
const { RoomEnvironment } = window.THREE;
const { createVelvet } = AFC.velvet;
const { createSymbol, SYMBOL_HEIGHT } = AFC.symbol;
const { createParticles } = AFC.particles;

/**
 * An empty texture to draw into. The bundled Three.js doesn't expose
 * WebGLRenderTarget by name, but the environment map is made with that class or
 * with the cube version that extends it, so it is reached from there.
 */
function flatTarget(env) {
  let Target = env.constructor;
  while (new Target(1, 1).isWebGLCubeRenderTarget) Target = Object.getPrototypeOf(Target);
  return new Target(4, 4, { depthBuffer: false });
}

/**
 * One fixed canvas behind the page. Everything it shows is driven by the
 * shared `state` object, which the scroll timelines write to.
 *
 * `lite` is the phone version: the velvet goes through a small texture (see
 * velvet.js), so the symbol, the particles and every edge can be drawn at
 * twice the pixel density. If the phone still can't keep up, the density drops.
 */
function createStage(canvas, state, { reduce = false, lite = false } = {}) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  // The velvet is soft by nature; a capped pixel ratio keeps the full-screen
  // shader inside the frame budget on laptops and phones.
  let pr = Math.min(window.devicePixelRatio || 1, lite ? 2 : small ? 1.25 : 1.5);
  renderer.setPixelRatio(pr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x09070f, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.95;
  pmrem.dispose();

  const velvet = createVelvet({ split: lite });
  const clothTarget = lite ? flatTarget(room) : null;
  if (clothTarget) velvet.uniforms.tCloth.value = clothTarget.texture;
  const symbol = createSymbol({ lite });
  const particles = createParticles({ count: small ? 3800 : 7600 });
  scene.add(velvet.mesh, symbol.group, particles.points);

  let cssW = 1;
  let cssH = 1;
  let upp = 1; // world units per CSS pixel at z = 0
  let winRadiusRatio = 0.22;

  function measure() {
    docked = null;
    cssW = canvas.clientWidth || window.innerWidth;
    cssH = canvas.clientHeight || window.innerHeight;
    renderer.setSize(cssW, cssH, false);
    camera.aspect = cssW / cssH;
    camera.updateProjectionMatrix();
    const visibleH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    upp = visibleH / cssH;
    const buf = renderer.getDrawingBufferSize(new THREE.Vector2());
    velvet.uniforms.uRes.value.copy(buf);
    if (clothTarget) {
      const scale = 0.6 / renderer.getPixelRatio(); // 0.6 cloth pixels per CSS pixel
      clothTarget.setSize(Math.ceil(buf.x * scale), Math.ceil(buf.y * scale));
      velvet.uniforms.uScale.value = buf.x / clothTarget.width;
    }
    particles.uniforms.uPr.value = renderer.getPixelRatio();
    // Particle cloud fits the narrower axis.
    const fit = Math.min(1, (cssW / cssH) * 1.25);
    particles.points.scale.setScalar(0.92 * fit);
    if (state.winEl) {
      const cs = getComputedStyle(state.winEl);
      const r = parseFloat(cs.borderTopLeftRadius) || 12;
      const h = state.winEl.getBoundingClientRect().height || 1;
      winRadiusRatio = r / h;
    }
  }

  const v3 = new THREE.Vector3();
  const centerPos = new THREE.Vector3();
  const dockPos = new THREE.Vector3();
  let lastRender = -1;
  let flatDrawn = false;
  let odd = false;
  let clothMode = -1;
  let docked = null; // the slogan's window once it has settled (phones)
  let lastLook = '';

  // Phones only: if the average frame stays over budget for a second and a half,
  // step the pixel density down (2 → 1.5 → 1.25) until it fits.
  const pace = { last: 0, sum: 0, n: 0 };
  function keepPace(time) {
    const gap = time - pace.last;
    pace.last = time;
    if (gap <= 0 || gap > 0.12) return; // a pause, not a slow frame
    pace.sum += gap;
    if (++pace.n < 90) return;
    const mean = pace.sum / pace.n;
    pace.sum = pace.n = 0;
    if (mean > 0.0215 && pr > 1.25) {
      pr = pr > 1.5 ? 1.5 : 1.25;
      renderer.setPixelRatio(pr);
      measure();
      clothMode = -1;
    }
  }

  function frame(time) {
    if (!state.glActive) return;
    if (lite) keepPace(time);

    state.mx += (state.tmx - state.mx) * 0.05;
    state.my += (state.tmy - state.my) * 0.05;
    state.morph += (state.morphTarget - state.morph) * 0.085;

    const t = reduce ? 18 : time;
    const u = velvet.uniforms;
    u.uTime.value = t;
    u.uMouse.value.set(state.mx, state.my);
    u.uEye.value = state.eye;
    u.uIntensity.value = Math.max(state.intensity, state.chapter);
    u.uPhos.value = state.phos;
    u.uZoom.value = state.zoom;
    u.uSide.value.set(state.sideA, state.sideB);
    u.uSideAmt.value = state.sideAmt;
    u.uWinAmt.value = state.winAmt;
    u.uWinOpen.value = state.winOpen;
    u.uWinScale.value = state.winScale;

    // Window inside the slogan
    let winVisible = false;
    if (state.winBox || state.winEl) {
      let r = state.winBox || docked;
      if (!r) {
        r = state.winEl.getBoundingClientRect();
        if (lite) {
          // While the hero scrolls away the canvas travels with it (see movil.css),
          // so the window is placed relative to the canvas, not to the screen.
          const c = canvas.getBoundingClientRect();
          r.x -= c.left;
          r.y -= c.top;
          // Once settled it is never measured again: reading positions while the
          // finger moves the page is what makes a picture shake.
          if (state.dock === 1 && state.winScale === 1 && !state.past) docked = r;
        }
      }
      if (state.past) r = new DOMRect(r.x, -2 * cssH, r.width, r.height);
      const p = renderer.getPixelRatio();
      winVisible = r.bottom > -40 && r.top < cssH + 40 && r.width > 0;
      u.uWin.value.set(r.left * p, (cssH - r.bottom) * p, r.width * p, r.height * p);
      u.uWinRadius.value = r.height * winRadiusRatio * p;

      // Symbol: centre of the screen while it forms, then docked in the window
      const fitH = cssH * 0.36 * upp;
      centerPos.set(0, 0.02 * cssH * upp, 0);
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      dockPos.set((cx - cssW / 2) * upp, -(cy - cssH / 2) * upp, 0);
      const dockH = r.height * 0.76 * upp;
      const d = state.dock;
      const k = d * d * (3 - 2 * d);
      v3.lerpVectors(centerPos, dockPos, k);
      symbol.group.position.copy(v3);
      symbol.group.scale.setScalar((fitH + (dockH - fitH) * k) / SYMBOL_HEIGHT);
    }
    symbol.setForm(state.symForm);
    symbol.idle(t, state.mx, state.my, reduce);
    symbol.group.visible = state.symForm > 0.0005 && (state.dock < 0.999 || winVisible);

    // Particles
    const pu = particles.uniforms;
    pu.uMorph.value = state.morph;
    pu.uTime.value = t;
    pu.uOpacity.value = state.particles;
    pu.uStill.value = reduce ? 1 : 0;
    particles.points.visible = state.particles > 0.004;
    if (particles.points.visible) {
      particles.points.rotation.y = Math.sin(t * 0.16) * 0.28 + state.mx * 0.3;
      particles.points.rotation.x = state.my * -0.18;
    }

    // Nothing moving on screen (flat plum ground): draw once, then rest.
    const animated =
      Math.max(state.intensity, state.chapter) > 0.002 ||
      (state.winAmt > 0 && winVisible) ||
      state.eye < 0.999 ||
      particles.points.visible ||
      symbol.group.visible;
    if (!animated && flatDrawn) return;
    flatDrawn = !animated;

    // Still pages on a phone: paint only when what is shown has changed.
    if (reduce && lite) {
      const look = [state.intensity, state.chapter, state.particles, state.morph.toFixed(4), state.winAmt].join();
      if (look === lastLook) return;
      lastLook = look;
      clothMode = -1;
    }

    if (clothTarget) {
      // The folds move slowly: repaint them every other frame, or at once when
      // the view switches between the whole screen and the slogan's window.
      // With nothing but folds moving, the in-between frames are skipped whole,
      // so the phone stays cool.
      const mode = winVisible && state.winAmt > 0 ? 1 : 0;
      odd = !odd;
      const ends = (x) => x === 0 || x === 1;
      const windowStill = state.winAmt === 0 || (state.winOpen === 1 && state.winScale === 1);
      const calm = animated && !particles.points.visible && state.eye === 1 && state.zoom === 1 && ends(state.symForm) && ends(state.dock) && windowStill;
      if (calm && !odd && mode === clothMode) return;
      if (mode !== clothMode || odd) {
        clothMode = mode;
        u.uInside.value = mode;
        renderer.setRenderTarget(clothTarget);
        renderer.render(velvet.cloth, camera);
        renderer.setRenderTarget(null);
      }
    }
    renderer.render(scene, camera);
    lastRender = time;
  }

  function resize() {
    measure();
    flatDrawn = false;
  }
  resize();

  /**
   * Phones with Reduce Motion: paints one picture into an element of the page, so
   * it scrolls with the text instead of being chased by the fixed canvas.
   * `kind` is 'window' (the symbol in the slogan) or 'velvet' (the first screen).
   */
  function still(picture, kind) {
    const w = picture.clientWidth;
    const h = picture.clientHeight;
    if (!w || !h) return;
    const keep = { ...state };
    const box = new DOMRect(Math.max(0, (cssW - w) / 2), Math.max(0, (cssH - h) / 2), w, h);
    Object.assign(
      state,
      { glActive: true, eye: 1, phos: 0, zoom: 1, chapter: 0, sideAmt: 0, particles: 0, past: false },
      kind === 'window'
        ? { winBox: box, winAmt: 1, winOpen: 1, winScale: 1, symForm: 1, dock: 1, intensity: 0 }
        : { winAmt: 0, symForm: 0, intensity: 1 },
    );
    lastLook = '';
    winRadiusRatio = 0; // the page rounds the corners of its own picture
    frame(0);
    const p = renderer.getPixelRatio();
    const at = kind === 'window' ? box : new DOMRect(0, 0, w, Math.min(h, cssH));
    picture.width = Math.round(w * p);
    picture.height = Math.round(h * p);
    picture.getContext('2d').drawImage(canvas, at.x * p, at.y * p, at.width * p, at.height * p, 0, 0, picture.width, picture.height);
    Object.assign(state, keep);
    lastLook = '';
    flatDrawn = false;
  }

  return {
    renderer,
    resize,
    frame,
    still,
    /** Draws everything once behind the hello, so nothing is built mid-scroll. */
    warm() {
      const keep = { ...state };
      Object.assign(state, { symForm: 1, dock: 0, particles: 1 });
      frame(0);
      Object.assign(state, keep);
      flatDrawn = false;
    },
    get lastRender() {
      return lastRender;
    },
  };
}

AFC.stage = { createStage };
})();
