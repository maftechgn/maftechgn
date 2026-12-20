// Formes calculées en direct. Code écrit pour MAF TECH.

const head = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uDark;
`;

// Héros : trois rubans de verre (les trois fondateurs) qui n'en font plus qu'un.
const flow = `
float center(float i, float x) {
  float l = 0.27 - 0.065 * i;
  float r = i < 0.5 ? 1.04 : (i < 1.5 ? 0.66 : 0.04);
  float k = smoothstep(0.36, 1.05, x);
  return mix(l, r, k) + 0.022 * sin(x * 5.0 + uTime * 0.45 + i * 2.1);
}

vec3 rings(float q) {
  vec3 c = vec3(1.0);
  c = mix(c, vec3(1.0, 0.93, 0.68), smoothstep(0.34, 0.50, q));
  c = mix(c, vec3(1.0, 0.68, 0.72), smoothstep(0.50, 0.66, q));
  c = mix(c, vec3(0.70, 0.87, 1.0), smoothstep(0.66, 0.82, q));
  return c;
}

void main() {
  vec2 p = gl_FragCoord.xy / uRes;
  float a = uRes.x / uRes.y;
  float px = 1.5 / uRes.y;
  vec4 acc = vec4(0.0);

  for (int n = 2; n >= 0; n--) {
    float i = float(n);
    float c = center(i, p.x);
    float slope = (center(i, p.x + 0.003) - c) / (0.003 * a);
    float rad = (0.078 - 0.008 * i) * (1.0 + 0.2 * sin(p.x * 4.2 - uTime * 0.33 + i * 1.7));
    float d = (p.y - c) / sqrt(1.0 + slope * slope);
    float u = d / rad;
    float au = abs(u);
    float alpha = 1.0 - smoothstep(1.0 - px / rad * 2.0, 1.0, au);
    if (alpha <= 0.0) continue;

    float belly = abs(u - 0.18 * sin(p.x * 3.0 + i * 2.0 + uTime * 0.2));
    vec3 col = mix(vec3(0.55, 0.56, 0.66), vec3(0.87, 0.88, 0.93), smoothstep(0.0, 0.72, belly));
    col = mix(col, vec3(0.99), smoothstep(0.52, 0.68, au) * (1.0 - smoothstep(0.74, 0.84, au)));
    col = mix(col, vec3(0.57, 0.58, 0.68), smoothstep(0.82, 0.88, au));
    col += vec3(0.14, 0.01, -0.05) * exp(-pow((au - 0.905) * 38.0, 2.0));
    col = mix(col, vec3(0.95, 0.96, 0.99), smoothstep(0.93, 0.98, au));

    float hx = 0.66 - 0.07 * i + 0.09 * sin(uTime * 0.17 + i * 2.4);
    vec2 e = vec2((p.x - hx) * a / 0.34, (u + 0.12 - 0.2 * i) / 0.62);
    float q = length(e);
    col = mix(col, rings(q), 0.92 * (1.0 - smoothstep(0.55, 1.0, q)));

    float o = alpha * 0.97;
    acc = vec4(col * o, o) + acc * (1.0 - o);
  }
  gl_FragColor = acc;
}
`;

// Services : un tourbillon de lames claires.
const vortex = `
void main() {
  vec2 p = (gl_FragCoord.xy - uRes * vec2(0.58, 0.48)) / uRes.y;
  float r = length(p);
  float s = atan(p.y, p.x) * 17.0 / 6.2831853 + log(r + 0.04) * 4.6 - uTime * 0.16;
  float id = mod(floor(s), 17.0);
  float h = fract(sin(id * 12.9898) * 43758.5453);
  float f = fract(s);
  float w = 0.16 + 0.42 * h;
  float blade = smoothstep(0.0, w, f) * (1.0 - smoothstep(w, w + 0.08, f));
  float fade = smoothstep(0.04, 0.42, r) * (1.0 - smoothstep(0.55, 1.25, r));
  float a = blade * fade * mix(0.10, 0.08, uDark);
  vec3 ink = mix(vec3(0.09), vec3(1.0), uDark);
  gl_FragColor = vec4(ink * a, a);
}
`;

// Solutions et section sombre : traînées de lumière chaude et froide.
const light = `
float streak(vec2 p, float base, float bend, float x0, float phase) {
  float y = base + bend * (p.x - x0) * (p.x - x0) + 0.025 * sin(p.x * 3.0 + uTime * 0.3 + phase);
  float d = p.y - y;
  float g = d > 0.0 ? exp(-d * d * 7000.0) : exp(d * 16.0);
  return g * smoothstep(0.0, 0.5, p.x) * (1.0 - smoothstep(0.85, 1.05, p.x));
}

void main() {
  vec2 p = gl_FragCoord.xy / uRes;
  vec4 acc = vec4(0.0);
  vec3 blue = vec3(0.36, 0.72, 1.0);
  vec3 warm = vec3(1.0, 0.62, 0.28);
  float k = mix(0.34, 0.75, uDark);

  float a = streak(p, 0.12, 1.5, 0.45, 0.0) * k;
  acc = vec4(blue * a, a) + acc * (1.0 - a);
  a = streak(p, 0.34, -0.55, 0.20, 2.0) * k * 0.9;
  acc = vec4(warm * a, a) + acc * (1.0 - a);
  a = streak(p, 0.55, 0.75, 0.30, 4.0) * k * 0.6;
  acc = vec4(blue * a, a) + acc * (1.0 - a);
  gl_FragColor = acc;
}
`;

export const shaders = {
  flow: head + flow,
  vortex: head + vortex,
  light: head + light,
};
