(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const THREE = window.THREE;

/*
 * Process particles. One cloud morphs through four shapes as the visitor
 * scrolls the four verbs:
 *   Listen  → a breathing sphere (a voice)
 *   Design  → the wireframe of a web page
 *   Build   → the same page pulled apart into its layers
 *   Launch  → the AFC symbol, its node glowing orange
 */

const vertexShader = /* glsl */ `
  attribute vec3 aA;
  attribute vec3 aB;
  attribute vec3 aC;
  attribute vec3 aD;
  attribute float aRnd;
  attribute float aWarm;
  attribute vec3 aDir;
  uniform float uMorph;
  uniform float uTime;
  uniform float uSize;
  uniform float uPr;
  uniform float uOpacity;
  uniform float uStill;
  uniform vec3 cA;
  uniform vec3 cB;
  uniform vec3 cWarm;
  varying vec3 vCol;
  varying float vAlpha;

  float ease(float x) { return x * x * (3.0 - 2.0 * x); }
  float seg(float m, float k) {
    float t = clamp(m - k, 0.0, 1.0);
    return ease(clamp((t - aRnd * 0.38) / 0.62, 0.0, 1.0));
  }

  void main() {
    float s1 = seg(uMorph, 0.0);
    float s2 = seg(uMorph, 1.0);
    float s3 = seg(uMorph, 2.0);
    float time = uTime * (1.0 - uStill);

    vec3 pos = aA;
    float breathe = (1.0 - s1);
    pos += normalize(aA + 1e-4) * sin(aA.y * 3.4 + time * 1.7 + aRnd * 2.0) * 0.075 * breathe;
    pos = mix(pos, aB, s1);
    pos = mix(pos, aC, s2);
    pos = mix(pos, aD, s3);

    float turb = s1 * (1.0 - s1) + s2 * (1.0 - s2) + s3 * (1.0 - s3);
    pos += aDir * turb * 2.2;
    pos += vec3(sin(time * 0.6 + aRnd * 6.283), cos(time * 0.5 + aRnd * 6.283), sin(time * 0.4 + aRnd * 3.1)) * 0.012;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPr * (0.5 + aRnd * 0.95) / -mv.z;

    vec3 base = mix(cA, cB, aRnd);
    vCol = mix(base, cWarm, aWarm * s3);
    vAlpha = uOpacity * (0.45 + 0.55 * aRnd) * (1.0 + aWarm * s3 * 0.6);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vCol;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.04, d);
    gl_FragColor = vec4(vCol, a * vAlpha);
  }
`;

const rand = (a = 0, b = 1) => a + Math.random() * (b - a);

/** Distribute n points along a list of 2D segments [x1,y1,x2,y2], proportional to length. */
function alongSegments(segs, n, out, offset, z = 0, jitter = 0.02) {
  const lens = segs.map(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1));
  const total = lens.reduce((a, b) => a + b, 0);
  let k = 0;
  for (let s = 0; s < segs.length && k < n; s++) {
    const count = s === segs.length - 1 ? n - k : Math.round((lens[s] / total) * n);
    const [x1, y1, x2, y2] = segs[s];
    for (let i = 0; i < count && k < n; i++, k++) {
      const t = Math.random();
      const j = (offset + k) * 3;
      out[j] = x1 + (x2 - x1) * t + rand(-jitter, jitter);
      out[j + 1] = y1 + (y2 - y1) * t + rand(-jitter, jitter);
      out[j + 2] = z + rand(-jitter, jitter);
    }
  }
  return k;
}

function rotate(out, start, count, rx, ry) {
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  for (let i = start; i < start + count; i++) {
    const j = i * 3;
    let x = out[j];
    let y = out[j + 1];
    let z = out[j + 2];
    const y1 = y * cx - z * sx;
    const z1 = y * sx + z * cx;
    y = y1;
    z = z1;
    const x2 = x * cy + z * sy;
    const z2 = -x * sy + z * cy;
    out[j] = x2;
    out[j + 1] = y;
    out[j + 2] = z2;
  }
}

/* A page layout in a W×H box, top-left origin, returned as segments centred on 0. */
function pageSegments(W, H) {
  const segs = [];
  const P = (x, y) => [x - W / 2, H / 2 - y];
  const line = (x1, y1, x2, y2) => segs.push([...P(x1, y1), ...P(x2, y2)]);
  const rect = (x, y, w, h) => {
    line(x, y, x + w, y);
    line(x + w, y, x + w, y + h);
    line(x + w, y + h, x, y + h);
    line(x, y + h, x, y);
  };
  rect(0, 0, W, H);
  line(0, 0.3, W, 0.3);
  rect(0.25, 0.52, 0.62, 0.16);
  line(2.95, 0.6, 3.35, 0.6);
  line(3.55, 0.6, 3.95, 0.6);
  line(4.15, 0.6, 4.55, 0.6);
  for (const [y, w] of [
    [1.08, 2.05],
    [1.3, 1.8],
    [1.52, 1.35],
  ]) {
    line(0.25, y, 0.25 + w, y);
    line(0.25, y + 0.04, 0.25 + w, y + 0.04);
  }
  line(0.25, 1.82, 1.95, 1.82);
  rect(0.25, 2.02, 0.8, 0.24);
  rect(2.62, 0.92, 2.13, 1.42);
  line(2.62, 0.92, 4.75, 2.34);
  line(4.75, 0.92, 2.62, 2.34);
  rect(0.25, 2.55, 1.4, 0.46);
  rect(1.8, 2.55, 1.4, 0.46);
  rect(3.35, 2.55, 1.4, 0.46);
  return segs;
}

function createParticles({ count = 7000 } = {}) {
  const N = count;
  const A = new Float32Array(N * 3);
  const B = new Float32Array(N * 3);
  const C = new Float32Array(N * 3);
  const D = new Float32Array(N * 3);
  const rnd = new Float32Array(N);
  const warm = new Float32Array(N);
  const dir = new Float32Array(N * 3);

  // A: sphere (Fibonacci)
  const R = 1.9;
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const r = Math.sqrt(1 - y * y);
    const th = i * 2.399963229728653;
    A[i * 3] = Math.cos(th) * r * R;
    A[i * 3 + 1] = y * R;
    A[i * 3 + 2] = Math.sin(th) * r * R;
  }

  // B: wireframe page, slightly tilted
  alongSegments(pageSegments(5, 3.2), N, B, 0, 0, 0.018);
  rotate(B, 0, N, -0.16, 0.22);

  // C: the page's layers pulled apart
  {
    const W = 4.4;
    const H = 2.8;
    const nBack = Math.floor(N * 0.32);
    const nMid = Math.floor(N * 0.34);
    const nFront = N - nBack - nMid;
    let k = 0;
    for (let i = 0; i < nBack; i++, k++) {
      C[k * 3] = rand(-W / 2, W / 2);
      C[k * 3 + 1] = rand(-H / 2, H / 2);
      C[k * 3 + 2] = -1.05 + rand(-0.02, 0.02);
    }
    const blocks = [
      [-2.0, 0.85, 1.7, 0.35],
      [-2.0, -0.05, 1.2, 0.65],
      [0.3, 0.95, 1.7, 1.2],
      [-2.0, -1.25, 1.25, 0.5],
      [-0.6, -1.25, 1.25, 0.5],
      [0.8, -1.25, 1.25, 0.5],
    ];
    for (let i = 0; i < nMid; i++, k++) {
      const [x, y, w, h] = blocks[i % blocks.length];
      C[k * 3] = x + Math.random() * w;
      C[k * 3 + 1] = y - Math.random() * h;
      C[k * 3 + 2] = rand(-0.02, 0.02);
    }
    const front = [];
    const box = (x, y, w, h) =>
      front.push([x, y, x + w, y], [x + w, y, x + w, y - h], [x + w, y - h, x, y - h], [x, y - h, x, y]);
    box(-2.0, 1.25, 0.55, 0.16);
    box(1.15, 1.25, 0.9, 0.16);
    box(-2.0, -0.95, 0.75, 0.22);
    front.push([-2.0, 0.42, 0.1, 0.42], [-2.0, 0.22, -0.4, 0.22], [-2.0, 0.02, -0.8, 0.02]);
    alongSegments(front, nFront, C, k, 1.05, 0.015);
    rotate(C, 0, N, -0.52, 0.62);
  }

  // D: the AFC symbol in points (logo geometry, larger scale)
  {
    const s = 1 / 12;
    const P = (x, y) => [(x - 30) * s, -(y - 28) * s];
    const nNode = Math.floor(N * 0.15);
    const nHalo = Math.floor(N * 0.07);
    const nBars = Math.floor(N * 0.3);
    const nRings = N - nNode - nHalo - nBars;
    let k = 0;
    const [nx, ny] = P(30, 10);
    for (let i = 0; i < nNode; i++, k++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const rr = 8 * s * Math.cbrt(Math.random());
      const q = Math.sqrt(1 - u * u);
      D[k * 3] = nx + q * Math.cos(th) * rr;
      D[k * 3 + 1] = ny + u * rr;
      D[k * 3 + 2] = q * Math.sin(th) * rr;
      warm[k] = 1;
    }
    for (let i = 0; i < nHalo; i++, k++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const rr = rand(9.5, 15) * s;
      const q = Math.sqrt(1 - u * u);
      D[k * 3] = nx + q * Math.cos(th) * rr;
      D[k * 3 + 1] = ny + u * rr;
      D[k * 3 + 2] = q * Math.sin(th) * rr;
      warm[k] = 1;
    }
    const bars = [
      [25.5, 18, 15.5, 36],
      [34.5, 18, 44.5, 36],
      [20, 45, 40, 45],
    ].map(([ax, ay, bx, by]) => [...P(ax, ay), ...P(bx, by)]);
    for (let i = 0; i < nBars; i++, k++) {
      const [x1, y1, x2, y2] = bars[i % 3];
      const t = Math.random();
      const dx = x2 - x1;
      const dy = y2 - y1;
      const l = Math.hypot(dx, dy);
      const px = -dy / l;
      const py = dx / l;
      const th = Math.random() * Math.PI * 2;
      const r = 1.5 * s;
      D[k * 3] = x1 + dx * t + px * Math.cos(th) * r;
      D[k * 3 + 1] = y1 + dy * t + py * Math.cos(th) * r;
      D[k * 3 + 2] = Math.sin(th) * r;
    }
    const rings = [P(11, 45), P(49, 45)];
    for (let i = 0; i < nRings; i++, k++) {
      const [cx, cy] = rings[i % 2];
      const ph = Math.random() * Math.PI * 2;
      const th = Math.random() * Math.PI * 2;
      const Rr = 7 * s;
      const r = 1.75 * s;
      D[k * 3] = cx + (Rr + r * Math.cos(th)) * Math.cos(ph);
      D[k * 3 + 1] = cy + (Rr + r * Math.cos(th)) * Math.sin(ph);
      D[k * 3 + 2] = r * Math.sin(th);
    }
  }

  for (let i = 0; i < N; i++) {
    rnd[i] = Math.random();
    const u = Math.random() * 2 - 1;
    const th = Math.random() * Math.PI * 2;
    const q = Math.sqrt(1 - u * u);
    dir[i * 3] = q * Math.cos(th);
    dir[i * 3 + 1] = u;
    dir[i * 3 + 2] = q * Math.sin(th);
  }

  // Shuffle the symbol's points so particles travel to random places in it
  // (the node points are not all the same particles that formed the sphere top).
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    for (let c = 0; c < 3; c++) {
      const t = D[i * 3 + c];
      D[i * 3 + c] = D[j * 3 + c];
      D[j * 3 + c] = t;
    }
    const w = warm[i];
    warm[i] = warm[j];
    warm[j] = w;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(A.slice(), 3));
  geo.setAttribute('aA', new THREE.BufferAttribute(A, 3));
  geo.setAttribute('aB', new THREE.BufferAttribute(B, 3));
  geo.setAttribute('aC', new THREE.BufferAttribute(C, 3));
  geo.setAttribute('aD', new THREE.BufferAttribute(D, 3));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));
  geo.setAttribute('aWarm', new THREE.BufferAttribute(warm, 1));
  geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));

  const uniforms = {
    uMorph: { value: 0 },
    uTime: { value: 0 },
    uSize: { value: 34 },
    uPr: { value: 1 },
    uOpacity: { value: 0 },
    uStill: { value: 0 },
    cA: { value: new THREE.Vector3(0.82, 0.74, 0.95) },
    cB: { value: new THREE.Vector3(0.9, 0.55, 0.82) },
    cWarm: { value: new THREE.Vector3(0.95, 0.45, 0.2) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  points.visible = false;
  return { points, uniforms };
}

AFC.particles = { createParticles };
})();
