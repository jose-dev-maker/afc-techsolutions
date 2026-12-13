(function () {
'use strict';
const AFC = (window.AFC = window.AFC || {});

const THREE = window.THREE;

/*
 * Velvet: a full-screen fragment shader that paints silky folds in the
 * Velvet Fluidity palette. It also draws the eyelids (the screen closing
 * like an eye) and the rounded "window" inside the slogan where the
 * imagined velvet stays alive after the eyes open.
 * Colours are written straight to the canvas as sRGB values.
 *
 * On phones it works in two passes: the cloth, which is soft by nature, is
 * painted small into a texture, and the full-size pass only reads it and draws
 * what has an edge (the eyelids and the window). Same picture, a fraction of
 * the work, so the rest of the canvas can be sharper.
 */

const vertexShader = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const UNIFORMS = /* glsl */ `
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uEye;
  uniform float uIntensity;
  uniform float uPhos;
  uniform vec4 uWin;
  uniform float uWinAmt;
  uniform float uWinOpen;
  uniform float uWinScale;
  uniform float uWinRadius;
  uniform float uZoom;
  uniform vec2 uSide;
  uniform float uSideAmt;
  uniform vec3 cPlum;
  uniform vec3 cIndigo;
  uniform vec3 cOrchid;
  uniform vec3 cDark;
`;

const CLOTH = /* glsl */ `

  // Height of the cloth: a few warped sine folds, slow and large.
  float field(vec2 p, float t) {
    vec2 w = p;
    w += 0.42 * vec2(sin(p.y * 1.21 + t * 0.21), cos(p.x * 0.97 - t * 0.17));
    w += 0.19 * vec2(sin(w.y * 2.45 - t * 0.14 + 1.7), cos(w.x * 2.1 + t * 0.19 + 0.4));
    float h = 0.58 * sin(w.x * 1.05 + w.y * 0.72 + t * 0.12);
    h += 0.29 * sin(-w.x * 0.74 + w.y * 1.52 - t * 0.095 + 1.3);
    h += 0.13 * sin(w.x * 2.3 - w.y * 1.83 + t * 0.16 + 2.1);
    h += 0.05 * sin(w.x * 4.3 + w.y * 3.1 - t * 0.21 + 0.7);
    return h;
  }

  vec3 velvet(vec2 p, float t) {
    float e = 0.01;
    float h = field(p, t);
    float hx = field(p + vec2(e, 0.0), t);
    float hy = field(p + vec2(0.0, e), t);
    // Strong normals: the cloth reads as folds, not as a soft blur.
    vec3 n = normalize(vec3((h - hx) / e * 1.45, (h - hy) / e * 1.45, 1.0));
    vec3 L = normalize(vec3(-0.55, 0.7, 0.45));
    float ndl = dot(n, L);
    float wrap = clamp((ndl + 0.25) / 1.25, 0.0, 1.0);
    float facing = clamp(n.z, 0.0, 1.0);
    float sheen = pow(1.0 - facing, 2.2);
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    float spec = pow(max(dot(n, H), 0.0), 60.0);
    float hh = smoothstep(-1.1, 1.1, h);

    vec3 col = cPlum;
    col = mix(col, cIndigo, smoothstep(0.08, 0.62, wrap));
    col = mix(col, cOrchid, smoothstep(0.5, 0.97, wrap) * 0.78);
    // velvet: light gathers on the edges of every fold
    col += cOrchid * sheen * 1.15 * (0.3 + 0.7 * hh);
    col += vec3(1.0, 0.86, 0.97) * spec * 0.38;
    col *= mix(0.3, 1.0, hh);
    return col;
  }

  vec2 outside(vec2 fc, float minRes) {
    return (fc - 0.5 * uRes) / minRes * 3.1 / uZoom + uMouse * vec2(0.08, 0.06);
  }
  // The window shows a close-up of one fold: larger, brighter, alive.
  vec2 inside(vec2 fc, vec2 wc, float minRes) {
    return (fc - wc) / uWinScale / minRes * 2.2 + vec2(-0.55, 0.35) + uMouse * 0.05;
  }
`;

// The cloth alone, for the small texture. uScale brings its pixels to full-size ones.
const clothShader = /* glsl */ `
  ${UNIFORMS}
  uniform float uScale;
  uniform float uInside;
  ${CLOTH}
  void main() {
    vec2 fc = gl_FragCoord.xy * uScale;
    float minRes = min(uRes.x, uRes.y);
    vec2 p = uInside > 0.5 ? inside(fc, uWin.xy + 0.5 * uWin.zw, minRes) : outside(fc, minRes);
    gl_FragColor = vec4(velvet(p, uTime), 1.0);
  }
`;

const screenShader = (split) => /* glsl */ `
  ${UNIFORMS}
  ${split ? 'uniform sampler2D tCloth;' : CLOTH}

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float sdRoundRect(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 fc = gl_FragCoord.xy;
    float minRes = min(uRes.x, uRes.y);
    float t = uTime;

    // The window inside the slogan
    vec2 wc = uWin.xy + 0.5 * uWin.zw;
    float wd = sdRoundRect(fc - wc, 0.5 * uWin.zw, uWinRadius);
    float inWin = 1.0 - smoothstep(-1.0, 1.0, wd);
    float shutterX = uWin.x + uWin.z * uWinOpen;
    inWin *= 1.0 - smoothstep(shutterX - 1.5, shutterX + 1.5, fc.x);
    inWin *= uWinAmt;

    float useIn = step(0.5, inWin);
    vec2 uv = fc / uRes;
    ${
      split
        ? 'vec3 cloth = texture2D(tCloth, uv).rgb;'
        : 'vec3 cloth = velvet(mix(outside(fc, minRes), inside(fc, wc, minRes), useIn), t);'
    }
    vec3 vel = cloth * mix(1.0, 1.35, useIn);

    float vig = smoothstep(1.25, 0.18, length((uv - 0.5) * vec2(uRes.x / uRes.y, 1.0)));
    vel *= mix(mix(0.5, 1.0, vig), 1.0, useIn);

    float side = mix(1.0, smoothstep(uSide.x, uSide.y, uv.x), uSideAmt);
    float amount = max(uIntensity * side, inWin);
    vec3 open = mix(cPlum, vel, amount);

    // Eyelids: an ellipse 75% of the width wide, closing vertically.
    vec2 c = fc - 0.5 * uRes;
    float rx = 0.75 * uRes.x;
    float ry = max(uEye * 0.75 * uRes.y, 0.5);
    float d = length(vec2(c.x / rx, c.y / ry));
    float feather = mix(0.2, 0.03, uEye);
    float eye = (1.0 - smoothstep(1.0 - feather, 1.0, d)) * step(0.0005, uEye);
    float rim = smoothstep(1.0, 0.78, d);
    open *= mix(1.0, mix(0.55, 1.0, rim), 1.0 - uEye);

    // Behind the lids: darkness, with faint phosphenes of the velvet.
    vec3 closed = cDark + vel * 0.16 * uPhos;
    vec3 col = mix(closed, open, eye);

    col += (hash(fc + fract(t * 7.0) * 91.0) - 0.5) * 0.02;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const rgb = (r, g, b) => new THREE.Vector3(r / 255, g / 255, b / 255);

/**
 * With `split`, also returns `cloth`: the small pass, to render into a texture
 * (its own scene) before the main one, which reads it from uniforms.tCloth.
 */
function createVelvet({ split = false } = {}) {
  const uniforms = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2() },
    uEye: { value: 1 },
    uIntensity: { value: 1 },
    uPhos: { value: 0 },
    uWin: { value: new THREE.Vector4(-100, -100, 1, 1) },
    uWinAmt: { value: 0 },
    uWinOpen: { value: 0 },
    uWinScale: { value: 1.12 },
    uWinRadius: { value: 12 },
    uZoom: { value: 1 },
    uSide: { value: new THREE.Vector2(0.5, 0.8) },
    uSideAmt: { value: 0 },
    cPlum: { value: rgb(9, 7, 15) },
    cIndigo: { value: rgb(37, 44, 72) },
    cOrchid: { value: rgb(168, 59, 137) },
    cDark: { value: rgb(4, 3, 8) },
  };
  const plane = (fragmentShader, extra) => {
    const material = new THREE.ShaderMaterial({
      uniforms: { ...uniforms, ...extra },
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    mesh.frustumCulled = false;
    mesh.renderOrder = -10;
    return mesh;
  };
  if (!split) return { mesh: plane(screenShader(false)), uniforms };

  Object.assign(uniforms, { tCloth: { value: null }, uScale: { value: 1 }, uInside: { value: 0 } });
  const cloth = new THREE.Scene();
  cloth.add(plane(clothShader));
  return { mesh: plane(screenShader(true)), uniforms, cloth };
}

AFC.velvet = { createVelvet };
})();
