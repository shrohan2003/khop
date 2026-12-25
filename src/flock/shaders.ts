/** The same camera as the picture of the wall, so that birds and loft share one space. */
export const VERTEX = `#version 300 es
layout(location = 0) in vec3 aPlace;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aSkin;
uniform mat3 uTurn;
uniform vec3 uAt;
uniform float uSize;
uniform vec3 uEye;
uniform vec4 uPlane; // left, bottom, width and height of the canvas on the wall, in metres
out vec3 vPlace;
out vec3 vWorld;
out vec3 vNormal;
out vec3 vSkin;

void main() {
  vPlace = aPlace;
  vSkin = aSkin;
  vNormal = uTurn * aNormal;
  vWorld = uAt + uTurn * (aPlace * uSize);
  float away = (uEye.z - vWorld.z) / uEye.z;
  vec2 onWall = (uEye.xy - uPlane.xy) * away + vWorld.xy - uEye.xy;
  gl_Position = vec4(onWall * 2.0 / uPlane.zw - away, away * 1.0151 - 0.2415, away);
}`

export const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vPlace;
in vec3 vWorld;
in vec3 vNormal;
in vec3 vSkin;
uniform sampler2D uFeathers; // red: light and shade, green: dark bars, blue: shape
uniform vec3 uEye;
uniform vec3 uBack, uBar, uHead, uBelly, uUnder;
uniform vec2 uExtra;         // white flight feathers, sheen on the neck
uniform vec3 uSunAt, uSun, uSky, uGround, uHaze;
uniform float uAlpha;
out vec4 color;

vec3 bodyPaint(vec3 p, vec3 n, vec3 toEye) {
  float head = smoothstep(0.086, 0.102, p.z);
  float neck = smoothstep(0.036, 0.064, p.z) * (1.0 - smoothstep(0.09, 0.104, p.z));
  float top = smoothstep(-0.014, 0.016, p.y);
  vec3 paint = mix(uBelly, uBack, top);
  paint = mix(paint, uUnder, top * smoothstep(-0.045, -0.07, p.z) * 0.7);
  paint = mix(paint, uHead, max(head, neck));
  // The only place where the shop shows this sheen, besides its rings.
  float turned = 1.0 - abs(dot(n, toEye));
  vec3 sheen = mix(vec3(0.08, 0.50, 0.34), vec3(0.50, 0.22, 0.60), smoothstep(0.2, 0.75, turned + 0.12 * sin(p.y * 190.0)));
  paint = mix(paint, sheen, neck * uExtra.y * 0.7);
  float eye = length(vec2(p.z - 0.1175, p.y - 0.0155));
  float side = step(0.009, abs(p.x));
  paint = mix(paint, vec3(0.85, 0.36, 0.10), side * (1.0 - smoothstep(0.0034, 0.0042, eye)));
  paint = mix(paint, vec3(0.02), side * (1.0 - smoothstep(0.0016, 0.0022, eye)));
  paint = mix(paint, vec3(0.86, 0.84, 0.80), smoothstep(0.1315, 0.133, p.z) * (1.0 - smoothstep(0.137, 0.139, p.z)) * smoothstep(0.0095, 0.011, p.y));
  return mix(paint, vec3(0.16, 0.14, 0.14), smoothstep(0.1335, 0.1375, p.z));
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 toEye = normalize(uEye - vWorld);
  vec3 paint;
  float shape = 1.0;
  float thin = 0.0;
  if (vSkin.z > 1.5) {
    paint = vec3(0.70, 0.27, 0.23);
  } else if (vSkin.z > 0.5) {
    vec3 f = texture(uFeathers, vSkin.xy).rgb;
    shape = smoothstep(0.35, 0.65, f.b);
    bool above = dot(n, toEye) > 0.0;
    if (!above) n = -n;
    float hand = step(vSkin.y, 0.6) * smoothstep(0.40, 0.46, vSkin.x);
    vec3 light = mix(above ? uBack : uUnder, vec3(0.93, 0.92, 0.90), hand * uExtra.x);
    vec3 dark = mix(uBar, vec3(0.90, 0.89, 0.87), hand * uExtra.x);
    paint = mix(light, dark, f.g * (above ? 1.0 : 0.55)) * min(1.0, f.r * 1.12);
    thin = 0.42 * (1.0 - 0.6 * f.g);
  } else {
    paint = bodyPaint(vPlace, n, toEye);
  }
  if (shape < 0.03) discard;
  float facing = dot(n, uSunAt);
  vec3 light = mix(uGround, uSky, 0.5 + 0.5 * n.y) + uSun * (max(facing, 0.0) + thin * max(-facing, 0.0));
  // Like film: bright feathers keep their shading.
  vec3 lit = paint * paint * light;
  vec3 seen = sqrt(min(lit * (1.06 + lit * 0.2) / (1.0 + lit * 0.75), vec3(1.0)));
  seen = mix(seen, uHaze, clamp(-vWorld.z * 0.016, 0.0, 0.45));
  float alpha = shape * uAlpha;
  color = vec4(seen * alpha, alpha);
}`
