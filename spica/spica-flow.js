/*
 * Spica Flow: a soft, slowly moving colour field for Spica backgrounds.
 * Written for Spica. WebGL2, one full-screen triangle, no dependencies.
 *
 * How it works
 *   1. Pixel coordinates are centred and corrected for the canvas shape.
 *   2. "Flow": three passes nudge each point along a sine-based current,
 *      so straight lines turn into gently drifting curves.
 *   3. Two smooth "mixers" are read from the flowed coordinates: "layers"
 *      (broad bands along the chosen direction) and "tongues" (long soft
 *      shapes that repeat across it).
 *   4. The four brand colours sit at the corners of a square and the two
 *      mixers pick a point inside it, so colours always blend smoothly.
 *   5. Gloss: the mixers are read as a satin surface lit from the upper
 *      left, with glints on the crests and a lift that makes bright areas glow.
 *
 *   const f = SpicaFlow.create(canvas, SpicaFlow.presets.hero, { colors: [...] });
 *   f.update({ colors: [...] });   // change palette or any setting
 *   f.pause(); f.play(); f.stop();
 */
(() => {
  const VERTEX = `#version 300 es
out vec2 vPos;
void main() {
  // one triangle that covers the whole canvas
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vPos = corner;
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

  const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vPos;
out vec4 outColor;

uniform vec2  uSize;
uniform float uClock;
uniform vec3  uInk[4];
uniform float uVariant;   // changes the starting pattern
uniform float uPace;      // how fast it moves
uniform float uZoom;      // size of the shapes (higher = smaller shapes)
uniform float uRipple;    // how many streaks run across the field
uniform float uHeading;   // direction of the streaks, in degrees
uniform float uFlow;      // how strongly the field bends
uniform float uEdge;      // softness of the colour edges (higher = softer)
uniform float uTurn;      // how much the whole field slowly turns
uniform float uBias;      // shifts the bands toward the first two colours
uniform float uStack;     // how many broad bands are stacked along the direction
uniform float uLean;      // fades from the second colour to the first along the direction
uniform float uRidge;     // holds the third colour in a band across the middle
uniform float uSink;      // lets the third and fourth colours settle toward the far end
uniform float uGloss;     // strength of the glossy light (0 = matte)

vec2 turn(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }

// small integer-free hash (fract-multiply), used only for start offsets
float jitter(float n) { n = fract(n * 0.1031 + uVariant * 0.0173); n *= n + 33.33; n *= n + n; return fract(n); }

void main() {
  float aspect = uSize.x / uSize.y;
  vec2 p = vPos - 0.5;
  p.x *= aspect;

  float clock = uClock * uPace;
  vec2 start = vec2(jitter(3.0), jitter(7.0)) * 6.2832;

  // the whole field drifts round slowly
  p = turn(p, uTurn * sin(clock * 0.21 + start.x) + uTurn * 0.6 * cos(clock * 0.13 + start.y));

  // flow: three passes of a sine current, each finer and weaker
  vec2 q = p * uZoom;
  for (int i = 1; i <= 3; i++) {
    float k = float(i);
    q += (uFlow * 0.22 / k) * vec2(
      sin(q.y * (1.35 * k) + clock * 0.80 + start.x * k),
      sin(q.x * (1.10 * k) - clock * 0.65 + start.y * k)
    );
  }

  // read the field along and across the chosen direction
  vec2 dir = vec2(cos(radians(uHeading)), sin(radians(uHeading)));
  float along  = dot(q, dir);
  float across = dot(q, vec2(-dir.y, dir.x));

  // tongues: long soft shapes that run along the direction and repeat across it
  // a slow wobble in the phase makes neighbouring tongues different widths
  float wobble = 1.3 * sin(across * 0.62 + clock * 0.17 + start.x) + 0.7 * sin(across * 1.37 - clock * 0.11 + start.y);
  float tongue = sin(across * uRipple + wobble + 0.25 * sin(along * 1.25 + clock * 0.55 + start.x) + clock * 0.45 + start.y);
  // a second, offset set of tongues so the two colour pickers do not line up
  float tongue2 = sin(across * uRipple * 0.77 + wobble * 1.3 - 0.35 * sin(along * 1.6 - clock * 0.4) + clock * 0.38 + start.x + 2.0);
  // layers: broad bands stacked along the direction
  float layer = sin(along * uStack + 0.7 * sin(across * 0.9 - clock * 0.3 + start.y) - clock * 0.22 + start.x);
  float tilt = sin(across * 0.75 + clock * 0.33 + start.x * 0.5);

  float pickA = mix(tilt, tongue, clamp(uRipple * 0.25, 0.0, 0.8)) + uLean * along;
  float centre = along / max(uZoom, 0.001);
  float pickB = layer * (1.0 - 0.5 * min(uRidge, 1.0)) + 0.8 * tongue2 * step(0.01, uRipple) - uBias
              + uRidge * (0.45 - 6.0 * centre * centre) + uSink * centre;
  float a = smoothstep(-uEdge, uEdge, pickA);
  float b = smoothstep(-uEdge * 0.75, uEdge * 0.75, pickB);

  // four colours on the corners of a square
  // the fourth colour only shows where the field is strongest, as a highlight
  vec3 col = mix(mix(uInk[0], uInk[1], a), mix(uInk[2], uInk[3], 0.5 * smoothstep(0.94, 1.0, a)), b);

  // gloss, step 1: treat the two mixers as the height of a satin surface
  // and light it from the upper left; the slope of the surface gives the normal
  float height = 0.55 * pickA + 0.35 * pickB;
  float px = 1.0 / uSize.y;
  vec3 normal = normalize(vec3(-dFdx(height) / px * 0.012, -dFdy(height) / px * 0.012, 1.0));
  // the light circles slowly, so the shine slides across the surface on its own
  float orbit = clock * 0.9 + start.y;
  vec3 toLight = normalize(vec3(-0.35 + 0.30 * cos(orbit), 0.55 + 0.25 * sin(orbit * 1.3), 0.75));
  vec3 halfway = normalize(toLight + vec3(0.0, 0.0, 1.0));
  // only slopes catch the light: subtract what a flat surface would reflect
  float still = pow(halfway.z, 24.0);
  float spec = max(pow(max(dot(normal, halfway), 0.0), 24.0) - still, 0.0) / (1.0 - still);

  // gloss, step 2: glints along the crests of the tongues
  float crest = pow(smoothstep(0.55, 1.0, tongue), 3.0) * step(0.01, uRipple)
              + pow(smoothstep(0.7, 1.0, a), 2.0) * 0.6;
  // the glints run along the tongues as travelling pulses of light
  crest *= 0.45 + 0.55 * (0.5 + 0.5 * sin(along * 1.8 + across * 0.5 - clock * 2.2));

  // gloss, step 3: a luminance lift, so bright areas glow and gain richness
  // while shadows stay put; channels may pass 1.0 and clip toward warm white
  float lum = dot(col, vec3(0.30, 0.59, 0.11));
  col *= 1.0 + uGloss * 0.19 * lum * lum;
  float glint = uGloss * (0.36 * spec + 0.09 * crest);
  col = mix(col, vec3(1.0), clamp(glint, 0.0, 0.48));
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

  // Two looks used on the Spica site
  const presets = {
    hero: { variant: 28, pace: 2.2, zoom: 1.2, ripple: 0.0, heading: 272, flow: 0.4, edge: 0.7, turn: 0.1, bias: 0.35, stack: 3.2, lean: -1.4, ridge: 1.0, sink: 0 },
    step: { variant: 28, pace: 1.4, zoom: 1.3, ripple: 5.6, heading: 282, flow: 0.6, edge: 1.1, turn: 0.08, bias: 0.55, stack: 1.15, lean: 0, ridge: 0, sink: 0.9 },
  };

  const BASE = {
    colors: ["#7856FF", "#C956FF", "#FF7366", "#E29EFF"],
    variant: 1, pace: 1, zoom: 1.5, ripple: 0, heading: 90, flow: 1, edge: 1, turn: 0.5, bias: 0, stack: 1.15, lean: 0, ridge: 0, sink: 0, gloss: 1,
    quality: 0.5, // render at half size: the field is soft, so this looks the same and costs less
  };

  function toRgb(c) {
    const s = String(c).trim();
    const m = s.match(/rgba?\(([^)]+)\)/i);
    if (m) return m[1].split(",").slice(0, 3).map((v) => Number(v) / 255);
    let h = s.replace("#", "");
    if (h.length === 3) h = [...h].map((x) => x + x).join("");
    const n = parseInt(h, 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }

  function build(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error("SpicaFlow: " + gl.getShaderInfoLog(sh));
    return sh;
  }

  function create(canvas, ...settings) {
    let cfg = Object.assign({}, BASE, ...settings);
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) { // no WebGL2: a static CSS blend of the same colours
      const c = cfg.colors;
      canvas.style.background = `linear-gradient(135deg, ${c[0]}, ${c[1] || c[0]} 45%, ${c[2] || c[0]} 75%, ${c[3] || c[2] || c[0]})`;
      return { update() {}, pause() {}, play() {}, stop() {} };
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, build(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(prog, build(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("SpicaFlow: " + gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindVertexArray(gl.createVertexArray());

    const loc = {};
    ["uSize", "uClock", "uInk", "uVariant", "uPace", "uZoom", "uRipple", "uHeading", "uFlow", "uEdge", "uTurn", "uBias", "uStack", "uLean", "uRidge", "uSink", "uGloss"]
      .forEach((n) => { loc[n] = gl.getUniformLocation(prog, n); });

    function send() {
      const list = cfg.colors.slice(0, 4);
      while (list.length < 4) list.push(list[list.length - 1]); // fewer than 4 colours: repeat the last
      gl.uniform3fv(loc.uInk, new Float32Array(list.flatMap(toRgb)));
      gl.uniform1f(loc.uVariant, cfg.variant);
      gl.uniform1f(loc.uPace, cfg.pace);
      gl.uniform1f(loc.uZoom, cfg.zoom);
      gl.uniform1f(loc.uRipple, cfg.ripple);
      gl.uniform1f(loc.uHeading, cfg.heading);
      gl.uniform1f(loc.uFlow, cfg.flow);
      gl.uniform1f(loc.uEdge, cfg.edge);
      gl.uniform1f(loc.uTurn, cfg.turn);
      gl.uniform1f(loc.uBias, cfg.bias);
      gl.uniform1f(loc.uStack, cfg.stack);
      gl.uniform1f(loc.uLean, cfg.lean);
      gl.uniform1f(loc.uRidge, cfg.ridge);
      gl.uniform1f(loc.uSink, cfg.sink);
      gl.uniform1f(loc.uGloss, cfg.gloss);
    }
    send();

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let elapsed = 0, last = 0, running = true, onScreen = true, live = true, frame = 0;

    function draw(now) {
      if (!live) return;
      frame = requestAnimationFrame(draw);
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      if (!onScreen) return;
      if (running && !still) elapsed += dt;
      const scale = Math.min(window.devicePixelRatio || 1, 2) * cfg.quality;
      const w = Math.max(1, Math.round(canvas.clientWidth * scale));
      const h = Math.max(1, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(loc.uSize, w, h);
      gl.uniform1f(loc.uClock, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    frame = requestAnimationFrame(draw);

    const watch = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    watch.observe(canvas);

    return {
      update(next) { cfg = Object.assign({}, cfg, next); send(); },
      pause() { running = false; },
      play() { running = true; },
      stop() { live = false; cancelAnimationFrame(frame); watch.disconnect(); },
    };
  }

  window.SpicaFlow = { create, presets };
})();
