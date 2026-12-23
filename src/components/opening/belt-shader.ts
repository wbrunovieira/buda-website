export const beltVertex = /* glsl */ `
attribute vec3 aWidthA, aNormalA, aPosB, aWidthB, aNormalB;
uniform float uTime, uFlat, uSway, uHalfWidth, uFlatScale;
uniform vec2 uFlatShift;
uniform vec3 uOffset;
varying float vDepth;
varying vec2 vUv;
varying vec3 vNormal, vView;

void main() {
  vUv = uv;
  // The tip settles last, so the belt whips into place.
  float f = smoothstep(0.0, 1.0, clamp(uFlat * 1.5 - uv.x * 0.5, 0.0, 1.0));
  vec3 p = mix(position, aPosB * uFlatScale + vec3(uFlatShift, 0.0), f);
  vec3 w = normalize(mix(aWidthA, aWidthB, f));
  vec3 n = normalize(mix(aNormalA, aNormalB, f));

  float side = uv.y * 2.0 - 1.0;
  float phase = uv.x * 26.0 - uTime * 0.9;
  float amp = uSway * mix(0.07, 0.035, f);
  p += n * sin(phase) * amp;
  float curl = cos(phase * 0.7) * 0.16 * uSway;
  w = normalize(w + n * curl);
  n = normalize(n - w * curl);
  // Slight crown across the width reads as thick, folded cotton.
  p += w * side * uHalfWidth * mix(1.0, 1.7 * uFlatScale, f);
  p += n * (1.0 - side * side) * 0.05;
  n = normalize(n + w * side * 0.35);

  vDepth = mix(p.z, 1.0, f);
  p += uOffset;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vNormal = normalMatrix * n;
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

export const beltFragment = /* glsl */ `
uniform float uReveal, uRank, uFlat;
uniform sampler2D uName;
varying vec2 vUv;
varying vec3 vNormal, vView;

vec3 rankColor(float i) {
  if (i < 0.5) return vec3(0.86, 0.84, 0.78);
  if (i < 1.5) return vec3(0.02, 0.10, 0.46);
  if (i < 2.5) return vec3(0.17, 0.03, 0.30);
  if (i < 3.5) return vec3(0.13, 0.045, 0.018);
  return vec3(0.012, 0.012, 0.014);
}

void main() {
  if (vUv.x > uReveal) discard;

  // The next colour travels along the belt, from the tail to the tip.
  float base = floor(uRank);
  float front = fract(uRank) * 1.04 - 0.02;
  float weave = sin(vUv.x * 2600.0) * sin(vUv.y * 90.0);
  float edge = smoothstep(front + 0.012, front - 0.012, vUv.x + weave * 0.004);
  vec3 color = mix(rankColor(base), rankColor(min(base + 1.0, 4.0)), edge);

  // Red bar with six degrees: only on the black belt.
  float black = clamp(uRank - 3.0, 0.0, 1.0);
  float bar = step(0.80, vUv.x) * step(vUv.x, 0.955) * step(vUv.x, front + step(4.0, uRank));
  bar *= step(3.0, uRank) * step(0.001, black);
  color = mix(color, vec3(0.55, 0.012, 0.018), bar);
  float k = (vUv.x - 0.822) / 0.0205;
  float degree = step(0.0, k) * step(k, 6.0) * step(0.3, fract(k)) * step(fract(k), 0.7);
  color = mix(color, vec3(0.86, 0.84, 0.78), degree * bar);

  // The master's name, embroidered next to the bar.
  vec2 patch_ = (vUv - vec2(0.645, 0.27)) / vec2(0.13, 0.46);
  vec2 inside = step(vec2(0.0), patch_) * step(patch_, vec2(1.0));
  float thread = texture2D(uName, patch_).a * inside.x * inside.y;
  thread *= smoothstep(0.35, 0.9, uFlat);
  float satin = 0.86 + 0.14 * sin((patch_.x * 4.0 + patch_.y) * 260.0);
  color = mix(color, vec3(0.86, 0.84, 0.78) * satin, thread);

  // Parallel rows of stitching.
  float rows = abs(fract(vUv.y * 9.0) - 0.5);
  float stitch = smoothstep(0.10, 0.0, rows) * (0.65 + 0.35 * sin(vUv.x * 1500.0)) * (1.0 - thread);

  vec3 n = normalize(vNormal);
  vec3 v = normalize(vView);
  if (dot(n, v) < 0.0) n = -n;
  vec3 l = normalize(vec3(-0.45, 0.8, 0.65));
  float diffuse = max(dot(n, l) * 0.75 + 0.25, 0.0);
  float sheen = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  float spec = pow(max(dot(n, normalize(l + v)), 0.0), 22.0);

  color *= 0.30 + diffuse * 0.95;
  color *= 1.0 - stitch * 0.28;
  color *= 0.96 + weave * 0.04;
  color += (sheen * 0.10 + spec * 0.07) * (1.0 - stitch * 0.5);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`;

/**
 * Soft shadow: the same ribbon, wider, offset and faded at the edges.
 * uFront selects the half in front of the fighters, or the half behind.
 */
export const shadowFragment = /* glsl */ `
uniform float uReveal, uFront, uFlat;
varying vec2 vUv;
varying float vDepth;

void main() {
  if (vUv.x > uReveal) discard;
  float inFront = smoothstep(-0.1, 0.3, vDepth);
  float part = mix(1.0 - inFront, inFront, uFront);
  float side = abs(vUv.y * 2.0 - 1.0);
  float alpha = (1.0 - smoothstep(0.1, 1.0, side)) * part * mix(0.6, 0.22, uFlat);
  alpha *= 1.0 - smoothstep(0.985, 1.0, vUv.x);
  gl_FragColor = vec4(0.05, 0.0, 0.0, alpha);
}
`;
