/**
 * A closed ring on a painted board, in millimetres. For every pixel a ray is followed from the eye
 * to the ring: outer side, upper edge, or through the opening to the inner side. The camera is the
 * same as in the picture of the board behind it.
 */
export const VERTEX = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

export const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uPixels;
uniform vec4 uFrame;     // left, bottom, width, height of the picture
uniform vec3 uEye;
uniform float uInner;    // inner radius
uniform float uTurn;
uniform vec3 uPaint;
uniform float uNeck;     // 1 for the colour of a pigeon's neck
uniform float uPlain;    // 1 for bare metal: dark letters instead of bright ones
uniform float uDay;
uniform sampler2D uText; // the engraving, once around the ring
out vec4 color;

const float WALL = 0.55;
const float HIGH = 8.0;
const float SOFT = 0.32;
const float PI = 3.14159265;

/** Nearest hit of an endless tube, x = first, y = second. */
vec2 tube(vec3 o, vec3 d, float r) {
  float a = dot(d.xz, d.xz), b = dot(o.xz, d.xz), c = dot(o.xz, o.xz) - r * r;
  float q = b * b - a * c;
  if (q < 0.0) return vec2(-1.0);
  q = sqrt(q);
  return vec2(-b - q, -b + q) / a;
}

/** Light around the ring by direction: dark loft, lamp and evening sky, or sun, sky and turquoise boards. */
vec3 room(vec3 r) {
  float a = atan(r.x, r.z);
  float lamp = exp(-pow((a - 0.62) / 0.24, 2.0));
  float window = exp(-pow((a + 0.95) / 0.34, 2.0));
  float back = exp(-pow((abs(a) - 2.5) / 0.55, 2.0));
  float up = smoothstep(-0.5, 0.9, r.y);
  vec3 night = vec3(0.055, 0.06, 0.075) + vec3(1.9, 1.3, 0.72) * lamp + vec3(0.34, 0.44, 0.62) * window + vec3(0.20, 0.17, 0.13) * back + vec3(0.14, 0.11, 0.08) * up;
  vec3 day = vec3(0.16, 0.24, 0.27) + vec3(1.75, 1.65, 1.5) * exp(-pow((a + 0.72) / 0.26, 2.0)) + vec3(0.55, 0.72, 0.84) * exp(-pow((a - 0.8) / 0.5, 2.0)) + vec3(0.3, 0.42, 0.46) * back + vec3(0.42, 0.52, 0.6) * up;
  return mix(night, day, uDay);
}

/** Is this point of the board in the shadow of the ring? */
float shade(vec3 p, vec3 l) {
  float hit = 0.0;
  vec2 outer = tube(p, l, uInner + WALL), inner = tube(p, l, uInner);
  bool inside = length(p.xz) < uInner;
  float y1 = p.y + l.y * (inside ? inner.y : max(outer.x, 0.0));
  if (outer.y > 0.0 && y1 >= 0.0 && y1 < HIGH) hit = 1.0;
  // Through the opening the far wall can still stop the light.
  float y2 = p.y + l.y * inner.y;
  if (!inside && inner.x > 0.0 && y2 < HIGH && y2 > 0.0) hit = 1.0;
  return hit;
}

vec4 look(vec2 pixel, float scatter) {
  vec3 at = vec3(uFrame.xy + pixel / uPixels * uFrame.zw, 0.0);
  vec3 d = normalize(at - uEye);
  vec3 o = uEye - vec3(0.0, 0.0, -uInner - 2.2);
  float R = uInner + WALL;
  vec2 outer = tube(o, d, R);
  float yOut = o.y + d.y * outer.x;
  float tTop = (HIGH - o.y) / d.y;
  vec3 top = o + d * tTop;
  float rTop = length(top.xz);
  vec2 inner = tube(o, d, uInner);
  float yIn = o.y + d.y * inner.y;

  vec3 p, n;
  float text = 0.0;
  float dark = 1.0;
  if (outer.x > 0.0 && yOut >= 0.0 && yOut <= HIGH) {
    p = o + d * outer.x;
    n = vec3(p.x, 0.0, p.z) / R;
    float u = fract((atan(p.x, p.z) + uTurn) / (2.0 * PI) + 0.5);
    vec2 uv = vec2(u, p.y / HIGH);
    text = textureLod(uText, uv, 0.0).r;
    // The walls of the letters catch the light.
    float dx = textureLod(uText, uv + vec2(0.0022, 0.0), 1.5).r - textureLod(uText, uv - vec2(0.0022, 0.0), 1.5).r;
    float dy = textureLod(uText, uv + vec2(0.0, 0.009), 1.5).r - textureLod(uText, uv - vec2(0.0, 0.009), 1.5).r;
    vec3 along = vec3(n.z, 0.0, -n.x);
    n = normalize(n + along * dx * 0.55 + vec3(0.0, dy * 0.55, 0.0));
    float edge = min(p.y, HIGH - p.y);
    n = normalize(n + vec3(0.0, sign(p.y - HIGH * 0.5) * pow(1.0 - clamp(edge / SOFT, 0.0, 1.0), 2.0) * 1.5, 0.0));
    dark = mix(0.45, 1.0, smoothstep(0.0, 1.3, p.y));
  } else if (rTop <= R && rTop >= uInner) {
    p = top;
    float across = (rTop - uInner) / WALL * 2.0 - 1.0;
    n = normalize(vec3(p.x / rTop * across * 1.3, 1.0, p.z / rTop * across * 1.3));
  } else if (rTop < uInner && yIn >= 0.0 && yIn <= HIGH) {
    p = o + d * inner.y;
    n = -vec3(p.x, 0.0, p.z) / uInner;
    dark = mix(0.10, 0.62, smoothstep(0.0, HIGH, p.y));
  } else {
    // The board: only the shadow of the ring is drawn, the board itself is a picture.
    if (d.y >= 0.0) return vec4(0.0);
    vec3 g = o + d * (-o.y / d.y);
    float far = length(g.xz);
    float near = far > R ? exp(-(far - R) / 0.75) * 0.62 : 0.5;
    vec3 l = normalize(mix(vec3(0.42, 0.62, 0.40), vec3(-0.50, 0.62, 0.42), uDay));
    // Lamp and sun are small discs: six points on them, turned a little in every pixel.
    float disc = mix(0.085, 0.06, uDay);
    float s = 0.0;
    for (int i = 0; i < 6; i++) {
      float t = float(i) * 2.39996 + scatter * 2.0 * PI;
      float r = disc * sqrt((float(i) + fract(scatter * 7.0)) / 6.0);
      s += shade(g + vec3(0.0, 0.001, 0.0), normalize(l + vec3(cos(t) * r, 0.0, sin(t) * r)));
    }
    float a = 1.0 - (1.0 - near) * (1.0 - s / 6.0 * 0.6);
    return vec4(vec3(0.03, 0.03, 0.035) * a, a);
  }

  vec3 paint = uPaint;
  float turned = 1.0 - abs(dot(n, d));
  if (uNeck > 0.5) paint = mix(vec3(0.05, 0.42, 0.27), vec3(0.36, 0.13, 0.52), smoothstep(0.12, 0.72, turned + 0.22 * sin(p.y * 0.55 + 0.6)));
  // The laser takes the colour away: bright metal in a painted ring, dark letters in a plain one.
  paint = mix(paint, uPlain > 0.5 ? vec3(0.10) : vec3(0.84, 0.85, 0.86), text);
  // Fine lines from the lathe.
  float line = 0.94 + 0.06 * sin(p.y * 58.0) * sin(p.y * 23.0 + 1.0);
  vec3 r = reflect(d, n);
  vec3 light = room(r) * 0.92 + room(n) * 0.42;
  vec3 c = paint * light * line * dark;
  c += room(r) * pow(turned, 4.0) * 0.22 * dark;
  c = c * (1.0 + c * 0.16) / (1.0 + c * 0.62);
  return vec4(pow(clamp(c, 0.0, 1.0), vec3(0.4545)), 1.0);
}

void main() {
  // An even scatter from pixel to pixel: few points of light give a soft shadow without steps.
  float scatter = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))));
  // Four looks for each pixel give smooth edges.
  vec4 sum = vec4(0.0);
  sum += look(gl_FragCoord.xy + vec2(-0.125, -0.375), scatter);
  sum += look(gl_FragCoord.xy + vec2(0.375, -0.125), fract(scatter + 0.25));
  sum += look(gl_FragCoord.xy + vec2(0.125, 0.375), fract(scatter + 0.5));
  sum += look(gl_FragCoord.xy + vec2(-0.375, 0.125), fract(scatter + 0.75));
  // The page expects colours that are not yet multiplied with their cover.
  color = vec4(sum.rgb / max(sum.a, 0.001), sum.a * 0.25);
}`
