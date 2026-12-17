#version 300 es
precision highp float;

uniform vec2 uNoiseSize;
uniform vec3 uNoiseOrigin;

out vec3 vNoisePosition;
out vec2 vUv;

void main() {
  // Only interpolate the coordinates. Evaluate the nonlinear field per pixel.
  const vec2 corners[3] = vec2[3](vec2(0, 0), vec2(2, 0), vec2(0, 2));
  vec2 uv = corners[gl_VertexID];
  vUv = uv;
  vNoisePosition = uNoiseOrigin + vec3(uv * uNoiseSize, 0.0);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}
