#version 300 es
precision highp float;
precision highp int;

uniform vec3 uColors[5];
uniform vec4 uSpectrum[20];
uniform vec2 uGlassRotation[20];
uniform sampler2D uBackdrop;
uniform bool uGlass;
uniform float uPixelRatio;
uniform vec2 uResolution;

in vec3 vNoisePosition;
in vec2 vUv;
out vec4 fragColor;

// Map the palette stops from [0, 1] to the signed noise field.
const vec4 levels = vec4(0.25, 0.4, 0.6, 0.75) * 2.0 - 1.0;
const float glassHalfWidth = 0.2;
const vec3 lumaWeights = vec3(0.2126, 0.7152, 0.0722);

float roundContour(float field, vec2 gradient, vec3 hessian) {
  // One regularized curvature-flow step along the tangent of each contour.
  // At a stationary point there is no unique tangent, so average directions.
  const float radius = 0.045;
  float slope2 = dot(gradient, gradient);
  float bend = length(vec3(hessian.x, 1.414214 * hessian.y, hessian.z));
  float weight = 0.75 * radius * radius * bend * bend + 1e-6;
  vec2 tangent = vec2(-gradient.y, gradient.x);
  mat2 H = mat2(hessian.xy, hessian.yz);
  float along = dot(tangent, H * tangent);
  float average = 0.5 * (hessian.x + hessian.z);
  return field + 0.5 * radius * radius * (along + weight * average) / (slope2 + weight);
}

vec2 noiseLayers() {
  vec2 fields = vec2(0.0);
  mat2 gradients = mat2(0.0);
  mat2x3 hessians = mat2x3(0.0); // xx, xy, yy per layer
  for (int i = 0; i < uSpectrum.length(); i++) {
    vec4 wave = uSpectrum[i];
    float phase = dot(vNoisePosition, wave.xyz) + wave.w;
    // sin(phase) for the backdrop, cos(phase + offset) for the moving glass.
    vec2 rotation = uGlassRotation[i];
    float s = 0.12 * sin(phase);
    float c = 0.12 * cos(phase);
    vec2 values = vec2(s, c * rotation.x - s * rotation.y);
    vec2 slopes = vec2(c, -s * rotation.x - c * rotation.y);
    fields += values;
    gradients += outerProduct(wave.xy, slopes);
    hessians -= outerProduct(wave.xxy * wave.xyy, values);
  }
  return vec2(
    roundContour(fields.x, gradients[0], hessians[0]),
    roundContour(fields.y, gradients[1], hessians[1])
  );
}

vec3 palette(float field) {
  float edge = max(0.6 * fwidth(field), 1e-6);
  vec4 blend = smoothstep(levels - edge, levels + edge, vec4(field));
  vec3 color = mix(uColors[0], uColors[1], blend.x);
  color = mix(color, uColors[2], blend.y);
  color = mix(color, uColors[3], blend.z);
  return mix(color, uColors[4], blend.w);
}

// Stable, zero-centered refraction offsets. Noise never changes brightness.
vec2 grainAt(uvec2 pixel) {
  uint seed = pixel.x + (pixel.y << 16u);
  uint state = seed * 747796405u + 2891336453u;
  uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  uint bits = (word >> 22u) ^ word;
  return vec2(bits & 65535u, bits >> 16u) * (2.0 / 65535.0) - 1.0;
}

vec2 glassSurface() {
  // Fine grain plus a softer layer at CSS-pixel scale for high-DPI screens.
  vec2 p = gl_FragCoord.xy / (2.25 * uPixelRatio);
  uvec2 cell = uvec2(p);
  vec2 f = smoothstep(0.0, 1.0, fract(p));
  vec2 a = mix(grainAt(cell), grainAt(cell + uvec2(1, 0)), f.x);
  vec2 b = mix(grainAt(cell + uvec2(0, 1)), grainAt(cell + uvec2(1, 1)), f.x);
  return mix(grainAt(uvec2(gl_FragCoord.xy)), mix(a, b, f.y), 0.5);
}

vec3 glassColor(vec2 uv, float rim) {
  vec3 behind = textureLod(uBackdrop, uv, 0.0).rgb;
  vec3 highlight = behind + (1.0 - behind) * (0.26 * rim);
  // Keep the glass tint halfway between the initial gray (#e6e6ea) and white.
  const vec3 midpoint = mix(vec3(230.0, 230.0, 234.0) / 255.0, vec3(1.0), 0.5);
  vec3 neutral = mix(behind, midpoint, 0.35 + 0.4 * rim);
  float luma = dot(behind, lumaWeights);
  return mix(highlight, neutral, smoothstep(0.85, 0.90, luma));
}

vec3 frostedGlass(vec2 normal, float distancePx) {
  vec2 grain = glassSurface();
  float rim = 1.0 - smoothstep(0.0, 32.0, distancePx);
  vec2 refraction = 6.0 * uPixelRatio / uResolution;
  vec2 uv = vUv + rim * normal * refraction;

  // Scatter the gradient symmetrically, tapering to zero at both ends.
  float scatter = clamp(1.25 * dot(grain, normal), -1.0, 1.0);
  float grainRim = rim - scatter * min(rim, 1.0 - rim);
  vec3 color = glassColor(uv + grain * refraction, grainRim);

  // Pale backdrops have little contrast even when the grain scatters the rim.
  float contrast = length(color - glassColor(uv, rim));
  float backdropGrain = smoothstep(0.004, 0.05, contrast);
  float rimGrain = smoothstep(0.02, 0.28, abs(grainRim - rim));
  float strength = max(backdropGrain, 0.55 * rimGrain);
  if (strength == 0.0) return color;

  // Let nearby grains share a hue that shifts across the curved glass.
  // Squaring the tilt keeps the phase continuous where the normal flips.
  float tilt = dot(normal, vec2(0.6, 0.8));
  float phase = 6.0 * tilt * tilt + 4.5 * rim + 0.8 * grain.x;
  vec3 tint = cos(phase + vec3(0.0, 2.094395, 4.188790));
  tint -= dot(tint, lumaWeights);
  return clamp(color + 0.15 * strength * tint, 0.0, 1.0);
}

void main() {
  vec2 fields = noiseLayers();
  vec3 color = palette(fields.x);
  if (uGlass) {
    float inside = glassHalfWidth - abs(fields.y);
    float edge = max(0.6 * fwidth(fields.y), 1e-6);
    float mask = smoothstep(-edge, edge, inside);
    vec2 gradient = vec2(dFdx(inside), dFdy(inside));
    if (mask > 0.0) {
      float slope = max(length(gradient), 1e-6);
      float distancePx = inside / (slope * uPixelRatio);
      color = mix(color, frostedGlass(gradient / slope, distancePx), mask);
    }
  }
  fragColor = vec4(color, 1.0);
}
