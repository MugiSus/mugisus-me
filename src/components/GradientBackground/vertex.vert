#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform vec2 uDrift;
uniform float uTime;
uniform float uScroll;

out vec3 vNoisePosition;
out vec2 vUv;

void main() {
  // Only interpolate the coordinates. Evaluate the nonlinear field per pixel.
  const vec2 corners[3] = vec2[3](vec2(0, 0), vec2(2, 0), vec2(0, 2));
  vec2 uv = corners[gl_VertexID];
  vUv = uv;
  vec2 pixelPosition = uv * uResolution;
  // Scrolling translates the field and moves through its depth independently.
  vec2 pos = pixelPosition / 2400.0 + uTime * uDrift - vec2(0.0, uScroll / 9600.0);
  vNoisePosition = vec3(pos, uTime * 0.002 + uScroll / 6400.0);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}
