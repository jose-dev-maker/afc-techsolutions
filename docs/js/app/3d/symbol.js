(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const THREE = window.THREE;

/*
 * The AFC symbol in 3D, built from the logo's own geometry
 * (AFC Logo Kit/svg/afc-symbol-*.svg, viewBox units):
 *   node   circle (30,10) r8          → orange sphere, the spark
 *   bars   (25.5,18)→(15.5,36), (34.5,18)→(44.5,36), (20,45)→(40,45), stroke 3
 *   rings  circles (11,45) and (49,45) r7, stroke 3.5
 * setForm(f) assembles it: spark → bars grow → rings turn in → base bar.
 */

const S = 1 / 30;
const W = (x, y) => new THREE.Vector3((x - 30) * S, -(y - 28) * S, 0);
const SYMBOL_HEIGHT = 52 * S; // from the top of the node to the bottom of the rings

const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeOutBack = (x) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

function makeGlowTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(255,255,255,0.55)');
  grd.addColorStop(0.45, 'rgba(255,255,255,0.12)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * `lite` (phones) keeps the gloss and the colours but leaves out the two
 * costliest layers of the pearl, sheen and iridescence, and half the triangles.
 */
function createSymbol({ lite = false } = {}) {
  const group = new THREE.Group();
  const inner = new THREE.Group();
  group.add(inner);

  const pearl = new THREE.MeshPhysicalMaterial({
    color: 0xf2ecf6,
    roughness: 0.2,
    metalness: 0.05,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    ...(lite
      ? {}
      : {
          iridescence: 1,
          iridescenceIOR: 1.38,
          iridescenceThicknessMinimum: 160,
          iridescenceThicknessMaximum: 520,
          sheen: 1,
          sheenColor: new THREE.Color(0xa83b89),
          sheenRoughness: 0.35,
        }),
  });
  const ember = new THREE.MeshPhysicalMaterial({
    color: 0xe9672b,
    emissive: 0xe9672b,
    emissiveIntensity: 0.5,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });

  const node = new THREE.Mesh(new THREE.SphereGeometry(8 * S, lite ? 44 : 64, lite ? 32 : 48), ember);
  node.position.copy(W(30, 10));
  inner.add(node);

  const capGeo = new THREE.SphereGeometry(1.5 * S, 20, 14);
  const bars = [
    [25.5, 18, 15.5, 36],
    [34.5, 18, 44.5, 36],
    [20, 45, 40, 45],
  ].map(([ax, ay, bx, by]) => {
    const a = W(ax, ay);
    const b = W(bx, by);
    const dir = b.clone().sub(a);
    const len = dir.length();
    dir.normalize();
    const geo = new THREE.CylinderGeometry(1.5 * S, 1.5 * S, len, 28, 1, true);
    geo.translate(0, len / 2, 0);
    const mesh = new THREE.Mesh(geo, pearl);
    mesh.position.copy(a);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const capA = new THREE.Mesh(capGeo, pearl);
    capA.position.copy(a);
    const capB = new THREE.Mesh(capGeo, pearl);
    capB.position.copy(b);
    inner.add(mesh, capA, capB);
    return { mesh, capA, capB, a, b };
  });

  const ringGeo = new THREE.TorusGeometry(7 * S, 1.75 * S, lite ? 20 : 32, lite ? 80 : 128);
  const rings = [
    [11, 45],
    [49, 45],
  ].map(([x, y]) => {
    const m = new THREE.Mesh(ringGeo, pearl);
    m.position.copy(W(x, y));
    inner.add(m);
    return m;
  });

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture(),
      color: 0xff8a4c,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0,
    }),
  );
  glow.position.copy(node.position).add(new THREE.Vector3(0, 0, -0.05));
  inner.add(glow);

  const light = new THREE.PointLight(0xff7a3d, 0, 3.2, 1.6);
  light.position.copy(node.position).add(new THREE.Vector3(0, -0.15, 0.55));
  inner.add(light);

  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(-2, 3, 4);
  const rim = new THREE.DirectionalLight(0xc75fb0, 1.4);
  rim.position.set(3, -2, -1.5);
  group.add(key, rim);

  let form = -1;
  function setForm(f) {
    if (f === form) return;
    form = f;
    inner.visible = f > 0.0005;

    const tn = clamp01(f / 0.22);
    node.scale.setScalar(Math.max(0.0001, easeOutBack(tn)));

    const burst = clamp01(f / 0.16) * (1 - 0.65 * clamp01((f - 0.22) / 0.35));
    glow.material.opacity = 0.85 * burst + 0.22 * clamp01(f / 0.2);
    glow.scale.setScalar((0.9 + 2.6 * burst) * 0.9);
    light.intensity = 3.2 * clamp01(f / 0.2);
    ember.emissiveIntensity = 0.35 + 0.9 * burst;

    for (let i = 0; i < 2; i++) {
      const b = bars[i];
      const t = easeOutCubic(clamp01((f - 0.2) / 0.3));
      b.mesh.scale.set(1, Math.max(t, 0.0001), 1);
      b.capB.position.lerpVectors(b.a, b.b, t);
      b.mesh.visible = b.capA.visible = b.capB.visible = t > 0.001;
    }
    rings.forEach((r, i) => {
      const t = clamp01((f - 0.44 - i * 0.04) / 0.3);
      r.scale.setScalar(Math.max(0.0001, easeOutBack(t)));
      r.rotation.y = (1 - easeOutCubic(t)) * Math.PI * (i ? -1 : 1);
      r.visible = t > 0.001;
    });
    const base = bars[2];
    const tb = easeOutCubic(clamp01((f - 0.68) / 0.26));
    base.mesh.scale.set(1, Math.max(tb, 0.0001), 1);
    base.capB.position.lerpVectors(base.a, base.b, tb);
    base.mesh.visible = base.capA.visible = base.capB.visible = tb > 0.001;
  }

  function idle(time, mx, my, still) {
    const t = still ? 0 : time;
    inner.rotation.y = Math.sin(t * 0.42) * 0.38 + mx * 0.45;
    inner.rotation.x = Math.sin(t * 0.31) * 0.08 - my * 0.28;
    inner.position.y = Math.sin(t * 0.8) * 0.025;
  }

  setForm(0);
  return { group, setForm, idle };
}

AFC.symbol = { SYMBOL_HEIGHT, createSymbol };
})();
