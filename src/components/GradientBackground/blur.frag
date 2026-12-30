#version 300 es
precision highp float;

uniform highp sampler2D uSource;
uniform vec2 uStep;

in vec2 vUv;
out vec4 fragColor;

vec3 pairAt(float offset) {
  return texture(uSource, vUv - offset * uStep).rgb
       + texture(uSource, vUv + offset * uStep).rgb;
}

void main() {
  // Gaussian with sigma = 2 texels. Linear sampling combines neighboring
  // weights so each 13-tap pass needs only seven texture lookups.
  vec3 color = texture(uSource, vUv).rgb * 0.199676;
  color += pairAt(1.407333) * 0.297323;
  color += pairAt(3.294215) * 0.091848;
  color += pairAt(5.201813) * 0.010991;
  fragColor = vec4(color, 1.0);
}
