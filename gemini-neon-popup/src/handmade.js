// src/handmade.js — Stop-motion craft layer: held-frame cadence (TIME), seeded per-frame jitter (SPACE),
// and the GLSL post-pass (FORM boil · MATTER grain · LIGHT flicker · 16-tap Poisson DOF · tone map).
import * as THREE from "three";

// ---------- deterministic randomness ----------
export function h32(n) {
  n |= 0;
  n ^= n >>> 16;
  n = Math.imul(n, 0x7feb352d);
  n ^= n >>> 15;
  n = Math.imul(n, 0x846ca68b);
  n ^= n >>> 16;
  return n >>> 0;
}

export function rnd(...keys) {
  let h = 0x9e3779b1;
  for (const k of keys) h = h32(h ^ Math.imul((k | 0) + 0x632be5ab, 0x85ebca6b));
  return h / 4294967296;
}

export const srnd = (...keys) => rnd(...keys) * 2 - 1;

export function stream(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- TIME: irregular hand-held 12fps stop-motion cadence on a 24-unit second ----------
const CADENCES = {
  8: [3, 3, 4, 2, 3, 4, 3, 2],
  12: [2, 2, 3, 1, 2, 2, 2, 3, 1, 2, 2, 2],
  24: new Array(24).fill(1),
};

export function makeClock(fps = 12) {
  const holds = CADENCES[fps] || CADENCES[12];
  const u = 1 / 24;
  return function frameAt(t) {
    const tc = Math.max(0, t);
    const cycle = Math.floor(tc);
    const rem = tc - cycle;
    let acc = 0;
    for (let i = 0; i < holds.length; i++) {
      const end = (acc + holds[i]) * u;
      if (rem < end - 1e-9) return { frame: cycle * holds.length + i, t: cycle + acc * u };
      acc += holds[i];
    }
    return {
      frame: cycle * holds.length + holds.length - 1,
      t: cycle + (acc - holds[holds.length - 1]) * u,
    };
  };
}

// ---------- GLSL Post-Pass (DOF + boil + paper grain + flicker + subtle neon halation) ----------
const POISSON = [
  [0.0, 0.0], [0.527, -0.085], [-0.04, 0.536], [-0.67, -0.179],
  [-0.419, -0.616], [0.44, -0.639], [-0.757, 0.349], [0.574, 0.685],
  [0.976, 0.143], [-0.2, -0.975], [0.302, 0.954], [-0.974, -0.195],
  [0.786, -0.588], [-0.566, 0.822], [0.137, -0.39], [-0.307, 0.231],
];

export function createPost(renderer, W, H) {
  const depthTexture = new THREE.DepthTexture(W, H);
  depthTexture.type = THREE.UnsignedIntType;
  const rt = new THREE.WebGLRenderTarget(W, H, {
    samples: 4,
    type: THREE.HalfFloatType,
    depthTexture,
    depthBuffer: true,
  });

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      tColor: { value: rt.texture },
      tDepth: { value: depthTexture },
      resolution: { value: new THREE.Vector2(W, H) },
      cameraNear: { value: 0.4 },
      cameraFar: { value: 80 },
      focusDist: { value: 9.8 },
      focusRange: { value: 3.4 },
      maxBlur: { value: 3.6 },
      seed: { value: 0 },
      boil: { value: 0.0 },
      grain: { value: 0.016 },
      flicker: { value: 1.0 },
      exposure: { value: 1.05 },
      vignette: { value: 0.48 },
      neonBloom: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D tColor;
      uniform sampler2D tDepth;
      uniform vec2 resolution;
      uniform float cameraNear, cameraFar, focusDist, focusRange, maxBlur;
      uniform float seed, boil, grain, flicker, exposure, vignette, neonBloom;
      varying vec2 vUv;

      const vec2 P[16] = vec2[16](${POISSON.map((p) => `vec2(${p[0].toFixed(3)},${p[1].toFixed(3)})`).join(",")});

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float linDepth(float z) {
        float n = z * 2.0 - 1.0;
        return (2.0 * cameraNear * cameraFar) / (cameraFar + cameraNear - n * (cameraFar - cameraNear));
      }
      vec3 neutralTone(vec3 c) {
        const float s = 0.78, d = 0.16;
        float x = min(c.r, min(c.g, c.b));
        float off = x < 0.08 ? x - 6.25 * x * x : 0.04;
        c -= off;
        float pk = max(c.r, max(c.g, c.b));
        if (pk < s) return c;
        float d2 = 1.0 - s;
        float np = 1.0 - d2 * d2 / (pk + d2 - s);
        c *= np / pk;
        float g = 1.0 - 1.0 / (d * (pk - np) + 1.0);
        return mix(c, np * vec3(1.0), g);
      }
      vec3 toSRGB(vec3 c) {
        c = clamp(c, 0.0, 1.0);
        return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
      }

      void main() {
        vec2 uv = vUv;
        // FORM: subtle organic edge boil per held frame
        vec2 dn = vec2(
          vnoise(uv * vec2(6.5, 6.5) + seed * 3.17),
          vnoise(uv * vec2(6.5, 6.5) + seed * 5.71 + 17.0)
        ) - 0.5;
        uv += dn * (boil / resolution);

        // Shallow miniature Depth-of-Field
        float z0 = linDepth(texture2D(tDepth, uv).r);
        float coc = clamp((abs(z0 - focusDist) - focusRange * 0.5) / focusRange, 0.0, 1.0) * maxBlur;
        vec2 texel = 1.0 / resolution;
        vec3 col = vec3(0.0);
        float wsum = 0.0;
        for (int i = 0; i < 16; i++) {
          vec2 off = P[i] * coc * texel;
          vec3 s = texture2D(tColor, clamp(uv + off, 0.001, 0.999)).rgb;
          col += s;
          wsum += 1.0;
        }
        col /= wsum;

        // Subtle optical halation around bright cyan/violet lightbox areas when lit
        if (neonBloom > 0.01) {
          vec3 glow = vec3(0.0);
          for (int i = 0; i < 12; i++) {
            vec2 off = P[i] * 14.0 * texel;
            vec3 s = texture2D(tColor, clamp(uv + off, 0.001, 0.999)).rgb;
            float lum = max(s.b * 0.9 + s.g * 0.65 - s.r * 0.25, 0.0);
            glow += s * smoothstep(0.65, 1.6, lum);
          }
          col += (glow / 12.0) * neonBloom * 0.42;
        }

        // LIGHT: subtle exposure flicker + tone map + vignette
        col *= exposure * flicker;
        col = toSRGB(neutralTone(col));

        vec2 q = vUv - 0.5;
        float vig = 1.0 - dot(q, q) * 1.45 * vignette;
        col *= clamp(vig, 0.35, 1.04);

        // MATTER: fine tactile paper/film grain
        col += (hash(vUv * resolution + seed * 13.7) - 0.5) * grain;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const postScene = new THREE.Scene();
  postScene.add(quad);
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  return {
    uniforms: mat.uniforms,
    render(worldScene, worldCam) {
      renderer.setRenderTarget(rt);
      renderer.render(worldScene, worldCam);
      renderer.setRenderTarget(null);
      mat.uniforms.cameraNear.value = worldCam.near;
      mat.uniforms.cameraFar.value = worldCam.far;
      renderer.render(postScene, postCam);
    },
  };
}
