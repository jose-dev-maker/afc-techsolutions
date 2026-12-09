(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const THREE = window.THREE;
const { RoomEnvironment } = window.THREE;
const { createVelvet } = AFC.velvet;
const { createSymbol, SYMBOL_HEIGHT } = AFC.symbol;
const { createParticles } = AFC.particles;

/**
 * One fixed canvas behind the page. Everything it shows is driven by the
 * shared `state` object, which the scroll timelines write to.
 */
function createStage(canvas, state, { reduce = false } = {}) {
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
  const pr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
  renderer.setPixelRatio(pr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x09070f, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.95;
  pmrem.dispose();

  const velvet = createVelvet();
  const symbol = createSymbol();
  const particles = createParticles({ count: small ? 3800 : 7600 });
  scene.add(velvet.mesh, symbol.group, particles.points);

  let cssW = 1;
  let cssH = 1;
  let upp = 1; // world units per CSS pixel at z = 0
  let winRadiusRatio = 0.22;

  function measure() {
    cssW = canvas.clientWidth || window.innerWidth;
    cssH = canvas.clientHeight || window.innerHeight;
    renderer.setSize(cssW, cssH, false);
    camera.aspect = cssW / cssH;
    camera.updateProjectionMatrix();
    const visibleH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    upp = visibleH / cssH;
    const buf = renderer.getDrawingBufferSize(new THREE.Vector2());
    velvet.uniforms.uRes.value.copy(buf);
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

  function frame(time) {
    if (!state.glActive) return;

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
    if (state.winEl) {
      const r = state.winEl.getBoundingClientRect();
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

    renderer.render(scene, camera);
    lastRender = time;
  }

  function resize() {
    measure();
    flatDrawn = false;
  }
  resize();
  return {
    renderer,
    resize,
    frame,
    compile: () => renderer.compile(scene, camera),
    get lastRender() {
      return lastRender;
    },
  };
}

AFC.stage = { createStage };
})();
