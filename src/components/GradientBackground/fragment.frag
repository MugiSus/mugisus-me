#version 300 es
precision highp float;

uniform vec3 uColors[4];
uniform vec4 uSpectrum[20];

in vec3 vNoisePosition;
out vec4 fragColor;

void main() {
  // Evaluate the field and its spatial derivatives together. Adding waves
  // directly avoids folding the sampling coordinates back onto themselves.
  float field = 0.0;
  vec2 gradient = vec2(0.0);
  vec3 hessian = vec3(0.0); // xx, xy, yy
  for (int i = 0; i < uSpectrum.length(); i++) {
    vec4 wave = uSpectrum[i];
    float phase = dot(vNoisePosition, wave.xyz) + wave.w;
    float value = 0.12 * sin(phase);
    field += value;
    gradient += 0.12 * cos(phase) * wave.xy;
    hessian -= value * wave.xxy * wave.xyy;
  }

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
  field += 0.5 * radius * radius * (along + weight * average) / (slope2 + weight);

  // Soften only the moment a contour joins or splits at a critical point.
  float pinch = 1.0 - smoothstep(0.0, 0.18 * weight, slope2);
  float edge = max(0.6 * fwidth(field), 0.04 * radius * radius * bend * pinch + 1e-6);
  vec3 levels = vec3(-0.2, 0.2, 0.6);
  vec3 blend = smoothstep(levels - edge, levels + edge, vec3(field));
  vec3 color = mix(uColors[0], uColors[1], blend.x);
  color = mix(color, uColors[2], blend.y);
  color = mix(color, uColors[3], blend.z);
  fragColor = vec4(color, 1.0);
}
