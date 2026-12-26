import { useEffect, useRef, useState } from 'react'
import { createShaderQuad } from '../lib/gl'
import { onTick } from '../lib/ticker'
import { prefersReducedMotion } from '../lib/env'

interface EclipseProps {
  progressRef: React.MutableRefObject<number>
  visibleRef: React.MutableRefObject<boolean>
}

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uP;
uniform float uReduced;

const vec3 ACCENT = vec3(0.890, 0.263, 0.184);
const float PI = 3.14159265;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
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
  for (int i = 0; i < 5; i++) {
    v += a * noise2(p);
    p = p * 2.02 + vec2(7.3, 19.1);
    a *= 0.5;
  }
  return v;
}

vec3 hot(float t) {
  t = clamp(t, 0.0, 2.2);
  vec3 c0 = vec3(0.02, 0.006, 0.005);
  vec3 c1 = vec3(0.36, 0.045, 0.028);
  vec3 c2 = ACCENT;
  vec3 c3 = vec3(1.0, 0.62, 0.46);
  vec3 c4 = vec3(1.0, 0.96, 0.92);
  if (t < 0.35) return mix(c0, c1, t / 0.35);
  if (t < 0.85) return mix(c1, c2, (t - 0.35) / 0.50);
  if (t < 1.35) return mix(c2, c3, (t - 0.85) / 0.50);
  return mix(c3, c4, clamp((t - 1.35) / 0.75, 0.0, 1.0));
}

vec3 aces(vec3 x) {
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float t = uReduced > 0.5 ? 0.0 : uTime;

  float sunR = 0.195;
  float moonR = 0.199;

  // Moon slides from upper-right across the sun; hits totality around uP = 0.80
  float offset = (0.80 - uP) * 0.56;
  vec2 moonC = vec2(offset, offset * 0.18);

  float dSun = length(uv);
  vec2 mVec = uv - moonC;
  float dMoon = length(mVec);
  float angSun = atan(uv.y, uv.x);
  float angMoon = atan(mVec.y, mVec.x);

  // Jagged lunar limb valleys for realistic Baily's beads
  float limbNoise = (fbm(vec2(angMoon * 16.0, 3.1)) - 0.5) * 0.0046
                  + (noise2(vec2(angMoon * 48.0, 11.4)) - 0.5) * 0.0022;
  float moonEdge = moonR + limbNoise;

  // Uncovered fraction proxy drives automatic camera exposure
  float sep = length(moonC);
  float totality = smoothstep(0.085, 0.004, sep);
  float nearContact = exp(-pow((sep - 0.038) / 0.028, 2.0));
  float exposure = mix(0.32, 1.08, totality);

  vec3 col = vec3(0.015, 0.008, 0.008);

  // Stars appear softly during deep totality
  vec2 sGrid = floor(uv * 110.0);
  vec2 sF = fract(uv * 110.0) - 0.5;
  float sh = hash21(sGrid);
  if (sh > 0.985) {
    float s = smoothstep(0.18, 0.03, length(sF)) * (sh - 0.985) / 0.015;
    col += vec3(0.96, 0.88, 0.84) * s * (0.25 + 0.95 * totality);
  }

  // Solar photosphere glare (fades sharply as moon covers the sun)
  float sunDisc = smoothstep(sunR + 0.003, sunR - 0.003, dSun);
  float glare = exp(-max(0.0, dSun - sunR) * (6.2 - 3.0 * totality));
  vec3 sunCol = hot(1.85) * sunDisc * 2.2 + hot(1.05) * glare * (1.0 - totality * 0.94) * 1.1;

  // Streaming solar corona (revealed at totality)
  float coronaDist = max(0.0, dSun - sunR * 0.96);
  float rayNoise = fbm(vec2(angSun * 6.0 + t * 0.05, coronaDist * 2.8 - t * 0.08));
  float fineRays = fbm(vec2(angSun * 18.0 - t * 0.04, coronaDist * 6.0));
  float equatorialStream = 0.55 + 0.65 * pow(abs(cos(angSun)), 2.0);
  float coronaFalloff = exp(-coronaDist * 4.4) * (0.55 + 0.95 * rayNoise) * (0.72 + 0.45 * fineRays) * equatorialStream;
  vec3 coronaCol = mix(ACCENT, vec3(1.0, 0.86, 0.78), exp(-coronaDist * 9.0)) * coronaFalloff * (0.18 + 1.55 * totality);

  // Chromosphere & prominences hugging the solar limb
  float chromo = exp(-abs(dSun - sunR) * 145.0) * totality;
  float promAng = sin(angSun * 5.0 + 1.2) * sin(angSun * 9.0 - 0.4);
  float promMask = smoothstep(0.62, 0.92, promAng) * smoothstep(sunR + 0.036, sunR, dSun) * smoothstep(sunR - 0.002, sunR + 0.004, dSun);
  vec3 chromoCol = (ACCENT * 1.8 + vec3(1.0, 0.35, 0.22)) * (chromo * 0.95 + promMask * 1.6);

  // Diamond ring & Baily's beads along the jagged lunar limb where sun peeks out
  float moonOcc = smoothstep(moonEdge - 0.0028, moonEdge + 0.0024, dMoon);
  float sunPeek = smoothstep(sunR + 0.006, sunR - 0.004, dSun) * moonOcc;
  float beadBoost = sunPeek * nearContact * (1.2 + 2.8 * smoothstep(-0.002, 0.0025, limbNoise));

  // Combine solar layers
  vec3 skyAndSun = (sunCol + coronaCol + chromoCol) * moonOcc;
  // Crisp diamond flash at peak contact
  float diamond = exp(-max(0.0, dSun - sunR) * 26.0) * moonOcc * nearContact * 0.95;
  skyAndSun += hot(1.9) * (beadBoost + diamond);

  col += skyAndSun * exposure;

  // Faint earthshine sheen inside the dark lunar disc during totality
  float earthshine = (1.0 - moonOcc) * totality * 0.035 * (0.4 + 0.6 * smoothstep(moonR, 0.0, dMoon));
  col += vec3(0.42, 0.24, 0.22) * earthshine;

  col = aces(col);
  col = pow(col, vec3(0.92));

  // Vignette & grain
  float vig = 1.0 - smoothstep(0.5, 1.5, length(uv));
  col *= mix(0.62, 1.0, vig);
  col += (hash21(gl_FragCoord.xy + fract(uTime) * 113.0) - 0.5) * 0.025;

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

export default function Eclipse({ progressRef, visibleRef }: EclipseProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const quad = createShaderQuad(canvas, FRAG_SRC, {
      pixelBudget: 1_350_000,
      maxDpr: 1.85,
      minScale: 0.5,
    })
    if (!quad) {
      setFallback(true)
      return
    }

    const { gl, uniform } = quad
    const reduced = prefersReducedMotion() ? 1 : 0
    let smoothP = progressRef.current

    const onResize = () => quad.resize()
    const onLost = (e: Event) => {
      e.preventDefault()
      setFallback(true)
    }
    window.addEventListener('resize', onResize)
    canvas.addEventListener('webglcontextlost', onLost)

    const unsub = onTick((t, dt) => {
      if (!visibleRef.current) return
      quad.tickFrame(dt)
      smoothP += (progressRef.current - smoothP) * Math.min(1, dt * 6.5)

      gl.useProgram(quad.program)
      gl.uniform2f(uniform('uRes'), quad.width, quad.height)
      gl.uniform1f(uniform('uTime'), t)
      gl.uniform1f(uniform('uP'), smoothP)
      gl.uniform1f(uniform('uReduced'), reduced)
      quad.draw()
    })

    return () => {
      unsub()
      window.removeEventListener('resize', onResize)
      canvas.removeEventListener('webglcontextlost', onLost)
      quad.dispose()
    }
  }, [])

  if (fallback) {
    return <div className="ecl ecl--static" aria-hidden="true" />
  }

  return (
    <div className="ecl" aria-hidden="true">
      <canvas ref={canvasRef} className="ecl__canvas" />
    </div>
  )
}
