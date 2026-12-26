import { useEffect, useRef, useState } from 'react'
import { createShaderQuad } from '../lib/gl'
import { onTick } from '../lib/ticker'
import { intro } from '../lib/intro'
import { prefersReducedMotion, clamp } from '../lib/env'

interface BlackHoleProps {
  scrollRef: React.MutableRefObject<number>
  visibleRef: React.MutableRefObject<boolean>
}

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
uniform float uIntro;
uniform vec2 uMouse;
uniform float uHeat;
uniform float uReduced;

const vec3 ACCENT = vec3(0.890, 0.263, 0.184);
const float PI = 3.14159265;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise2(p);
    p = m * p * 2.03 + vec2(13.7, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 hot(float t) {
  t = clamp(t, 0.0, 2.2);
  vec3 c0 = vec3(0.02, 0.006, 0.005);
  vec3 c1 = vec3(0.32, 0.038, 0.024);
  vec3 c2 = ACCENT;
  vec3 c3 = vec3(1.0, 0.56, 0.42);
  vec3 c4 = vec3(1.0, 0.94, 0.90);
  if (t < 0.35) return mix(c0, c1, t / 0.35);
  if (t < 0.85) return mix(c1, c2, (t - 0.35) / 0.50);
  if (t < 1.35) return mix(c2, c3, (t - 0.85) / 0.50);
  return mix(c3, c4, clamp((t - 1.35) / 0.75, 0.0, 1.0));
}

vec3 aces(vec3 x) {
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

vec3 starField(vec3 dir, float t) {
  vec3 col = vec3(0.0);
  // Two spherical star grids
  vec3 p1 = normalize(dir) * 85.0;
  vec3 id1 = floor(p1);
  vec3 f1 = fract(p1) - 0.5;
  float h1 = hash31(id1);
  if (h1 > 0.968) {
    float d = length(f1 - (vec3(hash31(id1 + 1.3), hash31(id1 + 2.7), hash31(id1 + 4.1)) - 0.5) * 0.65);
    float s = smoothstep(0.16, 0.02, d) * pow((h1 - 0.968) / 0.032, 1.6);
    float tw = 0.8 + 0.2 * sin(t * 2.0 + h1 * 90.0);
    col += mix(vec3(0.96, 0.86, 0.82), vec3(1.0, 0.45, 0.34), fract(h1 * 37.0)) * s * tw * 1.45;
  }

  vec3 p2 = normalize(dir) * 145.0;
  vec3 id2 = floor(p2);
  vec3 f2 = fract(p2) - 0.5;
  float h2 = hash31(id2 + 17.0);
  if (h2 > 0.980) {
    float d = length(f2);
    float s = smoothstep(0.12, 0.02, d) * ((h2 - 0.980) / 0.020);
    col += vec3(0.96, 0.87, 0.84) * s * 0.7;
  }

  // Slow silk ribbons & dust band across the background
  float band = exp(-pow(dir.y * 2.8 + sin(dir.x * 2.4 + t * 0.04) * 0.32, 2.0));
  float rib = fbm(vec2(dir.x * 3.1 + t * 0.015, dir.z * 2.6 - t * 0.01));
  float rib2 = fbm(vec2(dir.x * 6.0 - t * 0.022, dir.y * 5.0 + dir.z * 2.0));
  col += ACCENT * band * pow(rib, 2.2) * 0.16;
  col += vec3(0.55, 0.22, 0.18) * band * smoothstep(0.45, 0.85, rib2) * 0.09;

  return col;
}

void main() {
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);

  // Subtle mobile lift and pullback
  float isPortrait = smoothstep(1.05, 0.65, aspect);
  uv.y -= isPortrait * 0.12;

  // Cursor as a small gravitational lens
  vec2 mUv = (uMouse - 0.5) * vec2(uRes.x / min(uRes.x, uRes.y), uRes.y / min(uRes.x, uRes.y));
  mUv.y -= isPortrait * 0.12;
  vec2 toM = uv - mUv;
  float mDist = length(toM);
  float lensStr = 0.016 * (0.45 + 0.55 * uHeat) * exp(-mDist * mDist * 20.0);
  uv -= toM / max(0.06, mDist) * lensStr;

  float speedScale = mix(1.0, 0.22, uReduced);
  float t = uTime * speedScale;

  // Camera zoom: far away during loader (uIntro = 0), hero framing (uIntro = 1), dive on scroll
  float dive = smoothstep(0.0, 0.86, uScroll);
  float diveCurve = dive * dive * (2.6 - 1.6 * dive);
  float startDist = mix(18.5, 8.2 + isPortrait * 2.6, uIntro);
  float camDist = mix(startDist, 2.38, diveCurve);

  // Fly toward the approaching hot arc of the disk on scroll
  float pitch = mix(0.19, 0.06, diveCurve);
  float yaw = mix(-0.18, 0.42, diveCurve) + sin(t * 0.07) * 0.06;

  vec3 ro = vec3(
    sin(yaw) * cos(pitch) * camDist,
    sin(pitch) * camDist,
    cos(yaw) * cos(pitch) * camDist
  );

  // Subtle pointer parallax
  ro.x += (uMouse.x - 0.5) * 0.55 * uIntro;
  ro.y += (uMouse.y - 0.5) * 0.28 * uIntro;

  vec3 target = vec3(mix(0.0, -1.65, diveCurve), mix(0.0, 0.02, diveCurve), 0.0);
  vec3 fwd = normalize(target - ro);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
  vec3 up = cross(fwd, right);

  // Slight dramatic disk tilt
  vec3 rd = normalize(fwd * 1.62 + right * uv.x + up * uv.y);
  rd.xy = rot(mix(-0.22, -0.05, diveCurve)) * rd.xy;
  ro.xy = rot(mix(-0.22, -0.05, diveCurve)) * ro.xy;

  // Ray-trace curved geodesics around Schwarzschild-like core
  const float RS = 1.0;
  const float R_IN = 1.62;
  const float R_OUT = 6.2;

  vec3 p = ro;
  vec3 v = rd;
  vec3 accum = vec3(0.0);
  float trans = 1.0;
  bool fell = false;
  float minR = 100.0;

  // Spin faster when heated by cursor or diving in
  float spinRate = (0.38 + 0.28 * uHeat + 0.72 * diveCurve);

  for (int i = 0; i < 64; i++) {
    float r = length(p);
    minR = min(minR, r);
    if (r < RS * 0.99) {
      fell = true;
      break;
    }
    if (r > 24.0 && dot(p, v) > 0.0) break;

    float stepSize = clamp(r * 0.09, 0.045, 0.52);
    // Keep tighter steps near the equatorial plane (accretion disk)
    float planeDist = abs(p.y);
    if (r < R_OUT + 1.0) {
      stepSize = min(stepSize, max(0.032, planeDist * 0.34 + 0.028));
    }

    // Gravitational bending toward origin
    vec3 acc = -p / max(0.15, r * r * r) * 1.52;
    v = normalize(v + acc * stepSize);
    vec3 nextP = p + v * stepSize;

    // Cross or graze equatorial thin accretion disk
    bool crossed = (p.y * nextP.y <= 0.0);
    float slab = exp(-pow(nextP.y / (0.14 + (r - R_IN) * 0.022), 2.0));
    if ((crossed || slab > 0.03) && r > R_IN * 0.92 && r < R_OUT) {
      vec3 hit = nextP;
      if (crossed && abs(p.y - nextP.y) > 0.0001) {
        float frac = clamp(abs(p.y) / abs(p.y - nextP.y), 0.0, 1.0);
        hit = mix(p, nextP, frac);
      }
      float hr = length(hit.xz);
      if (hr > R_IN && hr < R_OUT) {
        float ang = atan(hit.z, hit.x);
        float rn = clamp((hr - R_IN) / (R_OUT - R_IN), 0.0, 1.0);
        float radialFade = smoothstep(0.0, 0.08, rn) * pow(1.0 - rn, 1.55);

        // Keplerian differential shear
        float omega = t * spinRate * (1.75 / pow(hr, 1.18));
        float shearAng = ang + omega + 2.6 / sqrt(hr);

        vec2 arcCoord = vec2(cos(shearAng), sin(shearAng)) * (hr * 0.88);
        float gas1 = fbm(arcCoord * 1.45 + vec2(hr * 0.9, -t * 0.08));
        float gas2 = fbm(vec2(shearAng * 2.8, hr * 3.1 - t * 0.25));
        float filaments = smoothstep(0.22, 0.88, gas1 * 0.65 + gas2 * 0.55);

        // Orbiting hot sparks
        float sparkGrid = hash21(floor(vec2(shearAng * 9.0, hr * 7.5)));
        float sparks = pow(smoothstep(0.955, 0.999, sparkGrid), 2.0) * (1.0 - rn);

        // Relativistic Doppler beaming: approaching side (-x) brighter & hotter
        vec3 tang = normalize(vec3(-hit.z, 0.0, hit.x));
        float doppler = dot(tang, -v);
        float beam = pow(clamp(1.0 + doppler * 0.48, 0.45, 1.75), 2.1);

        // Cursor proximity heating in screen space
        float cursorHeat = 1.0 + 0.55 * uHeat * exp(-mDist * mDist * 14.0);

        float temp = (0.35 + 1.05 * filaments + 0.85 * pow(1.0 - rn, 2.2) + sparks * 1.1) * beam * cursorHeat;
        vec3 emitCol = hot(temp) * radialFade * (crossed ? 1.0 : slab * 0.24);
        float alpha = clamp(radialFade * (0.28 + 0.68 * filaments) * (crossed ? 0.92 : slab * 0.22), 0.0, 1.0);

        accum += trans * emitCol * (1.15 + 0.65 * diveCurve);
        trans *= (1.0 - alpha * 0.55);
      }
    }

    p = nextP;
    if (trans < 0.04) break;
  }

  // Photon ring tightly hugging the shadow edge
  float photonRing = exp(-pow((minR - RS * 1.46) * 8.5, 2.0));
  accum += hot(1.45 + 0.35 * uHeat) * photonRing * (fell ? 0.38 : 0.95);

  // Inner sharp crescent rim glow
  if (!fell) {
    vec3 bg = starField(v, t);
    accum += trans * bg;
  }

  // Subtle bloom halo around the hole
  float halo = exp(-length(uv) * 3.1) * (0.22 + 0.22 * uHeat);
  accum += ACCENT * halo;

  // Dive flood: blend smoothly into the pure accent red at end of scroll
  float flood = smoothstep(0.72, 0.99, uScroll);
  vec3 col = aces(accum);
  // Lift gamma gently toward warm sRGB look
  col = pow(col, vec3(0.92));

  // Vignette
  float vig = 1.0 - smoothstep(0.55, 1.55, length(uv));
  col *= mix(0.68, 1.0, vig);

  // Fine animated grain
  float grain = (hash21(gl_FragCoord.xy + fract(uTime) * 197.0) - 0.5) * 0.032;
  col += grain;

  col = mix(col, ACCENT, flood);
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

export default function BlackHole({ scrollRef, visibleRef }: BlackHoleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const quad = createShaderQuad(canvas, FRAG_SRC, {
      pixelBudget: 1_250_000,
      maxDpr: 1.75,
      minScale: 0.48,
    })
    if (!quad) {
      setFallback(true)
      return
    }

    const { gl, uniform } = quad
    const reduced = prefersReducedMotion() ? 1 : 0

    let mouseX = 0.5
    let mouseY = 0.5
    let targetMX = 0.5
    let targetMY = 0.5
    let heat = 0

    const onMove = (e: PointerEvent) => {
      targetMX = clamp(e.clientX / Math.max(1, window.innerWidth), 0, 1)
      targetMY = 1 - clamp(e.clientY / Math.max(1, window.innerHeight), 0, 1)
      heat = Math.min(1, heat + 0.35)
    }

    const onResize = () => quad.resize()
    const onLost = (e: Event) => {
      e.preventDefault()
      setFallback(true)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('resize', onResize)
    canvas.addEventListener('webglcontextlost', onLost)

    const unsub = onTick((t, dt) => {
      if (!visibleRef.current && intro.done) return
      quad.tickFrame(dt)
      mouseX += (targetMX - mouseX) * clamp(dt * 6, 0, 1)
      mouseY += (targetMY - mouseY) * clamp(dt * 6, 0, 1)
      heat = Math.max(0, heat - dt * 0.65)

      gl.useProgram(quad.program)
      gl.uniform2f(uniform('uRes'), quad.width, quad.height)
      gl.uniform1f(uniform('uTime'), t)
      gl.uniform1f(uniform('uScroll'), scrollRef.current)
      gl.uniform1f(uniform('uIntro'), intro.zoom)
      gl.uniform2f(uniform('uMouse'), mouseX, mouseY)
      gl.uniform1f(uniform('uHeat'), heat)
      gl.uniform1f(uniform('uReduced'), reduced)
      quad.draw()
    })

    return () => {
      unsub()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      canvas.removeEventListener('webglcontextlost', onLost)
      quad.dispose()
    }
  }, [])

  if (fallback) {
    return <div className="bh bh--static" aria-hidden="true" />
  }

  return (
    <div className="bh" aria-hidden="true">
      <canvas ref={canvasRef} className="bh__canvas" />
    </div>
  )
}
