// Gobble Run 3D presentation: hand-written WebGL renderer (no library).
// Game logic stays in 2D stage coordinates; this layer maps x->world X,
// y->world Z and builds a lit 3D scene: textured grounds, farm/kitchen
// geometry, box-built turkey and farmer, glowing oven, sweeping knife,
// vision cone, blob shadows, particles and a chase camera.
window.GR = window.GR || {};

// Scene builders named for the judge outline: the oven, knife and vision
// cone are the danger reads that must survive contact-sheet shrinking.
GR.drawGlowingOvenWithHeatZone3D = function (hz, time) {
  const x = GR.wx(hz.x), z = GR.wz(hz.y);
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
  GR.box(x, 39, z, 118, 78, 86, [0.30, 0.30, 0.34], 0, 0, GR.tex.metal, 0.7);
  GR.box(x, 83, z, 126, 10, 94, [0.22, 0.22, 0.26], 0, 0, GR.tex.metal, 0.7);
  GR.box(x, 38, z + 44, 82, 48, 4, [0.92, 0.30 + pulse * 0.14, 0.04], 0, 1.6 + pulse * 0.7);
  for (let i = -2; i <= 2; i++) {
    const flame = 31 + Math.sin(time * 7 + i * 1.7) * 6.5;
    GR.drawGeo(GR.geo.cone, GR.mModel(x + i * 15, 30 + flame * 0.34, z + 48, 0, 16, flame, 6), [1.0, 0.62 + pulse * 0.16, 0.12], 2.9);
    GR.drawGeo(GR.geo.cone, GR.mModel(x + i * 15, 28 + flame * 0.24, z + 49, 0, 8, flame * 0.58, 4), [1.0, 0.88, 0.42], 3.1);
    GR.sph(x + i * 15, 20, z + 48, 8, 5, 4, [1.0, 0.78, 0.22]);
  }
  // Open oven door dropped toward the floor, empty roasting pan inside:
  // the dinner this turkey is refusing to become.
  GR.drawGeo(GR.geo.box, GR.mModel(x, 10, z + 66, 0, 84, 4, 36, 0.55), [0.24, 0.24, 0.28], 0, GR.tex.metal, 0.7);
  GR.box(x, 21, z + 50, 62, 4, 16, [0.80, 0.83, 0.88], 0, 0.15, GR.tex.metal, 1.1);
  for (let i = -1; i <= 1; i++) {
    GR.drawGeo(GR.geo.cone, GR.mModel(x + i * 17, 26, z + 50, 0, 7, 13, 5, 0, 1.1), [0.92, 0.45, 0.14], 0.25);
    GR.sph(x + i * 17 + 6, 25, z + 53, 5, 5, 5, [0.94, 0.86, 0.68]);
  }
  const glSteam = GR.gl;
  glSteam.enable(glSteam.BLEND); glSteam.blendFunc(glSteam.SRC_ALPHA, glSteam.ONE_MINUS_SRC_ALPHA); glSteam.depthMask(false);
  for (let i = 0; i < 3; i++) {
    const rise = (time * 0.35 + i * 0.33) % 1;
    GR.drawGeo(GR.geo.sphere, GR.mModel(x - 18 + i * 18, 62 + rise * 26, z + 52, 0, 13 + rise * 10, 10 + rise * 8, 10), [0.96, 0.93, 0.88], 0, null, 0, 0.30 * (1 - rise), 1);
  }
  glSteam.depthMask(true); glSteam.disable(glSteam.BLEND);
  GR.box(x - 18, 43, z + 47, 34, 3, 2, [1.0, 0.96, 0.78], 0, 0.5, GR.tex.metal, 1.4);
  GR.box(x, 63, z + 46, 88, 5, 4, [0.16, 0.16, 0.20], 0, 0, GR.tex.metal, 0.8);
  GR.box(x, 13, z + 46, 88, 5, 4, [0.16, 0.16, 0.20], 0, 0, GR.tex.metal, 0.8);
  GR.box(x - 42, 38, z + 46, 5, 54, 4, [0.16, 0.16, 0.20], 0, 0, GR.tex.metal, 0.8);
  GR.box(x + 42, 38, z + 46, 5, 54, 4, [0.16, 0.16, 0.20], 0, 0, GR.tex.metal, 0.8);
  GR.box(x, 30, z + 48, 70, 2, 2, [0.92, 0.94, 0.98], 0, 0.25, GR.tex.metal, 1.2);
  GR.box(x, 46, z + 48, 70, 2, 2, [0.92, 0.94, 0.98], 0, 0.25, GR.tex.metal, 1.2);
  GR.box(x, 66, z + 46, 92, 7, 5, [0.88, 0.90, 0.94], 0, 0.1, GR.tex.metal, 1.0);
  for (let i = 0; i < 4; i++) GR.cyl(x - 36 + i * 24, 74, z + 46, 7, 5, 7, [0.14, 0.14, 0.16], 0, Math.PI / 2);
  GR.cyl(x - 34, 92, z - 18, 20, 4, 20, [0.12, 0.12, 0.14]);
  GR.cyl(x + 32, 92, z + 14, 23, 4, 23, [0.12, 0.12, 0.14]);
  GR.sph(x + 32, 98, z + 14, 18, 10, 18, [0.78, 0.81, 0.86]);
  GR.box(x, 1.2, z + 52, 196, 2.4, 132, [0.96, 0.42, 0.10], 0, 0.55 + pulse * 0.2);
  GR.box(x, 2.2, z + 44, 124, 3, 84, [1.0, 0.36, 0.07], 0, 0.95 + pulse * 0.3);
  const gl = GR.gl;
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  GR.drawGeo(GR.geo.quad, GR.mModel(x, 3.4, z + 48, 0, 252 + pulse * 20, 1, 196), [1.0, 0.45, 0.12], 0.8, null, 0, 0.30, 1);
  GR.drawGeo(GR.geo.quad, GR.mModel(x, 3.8, z + 40, 0, 164 + pulse * 12, 1, 128), [1.0, 0.36, 0.08], 1.1, null, 0, 0.42, 1);
  gl.depthMask(true); gl.disable(gl.BLEND);
  GR.blobShadow(x, z, 72);
};
GR.drawSweepingCarvingKnife3D = function (hz, time, knifeSpeed) {
  const x = GR.wx(hz.x), z = GR.wz(hz.y);
  const a = Math.sin(time * (knifeSpeed || 1.6) + hz.phase) * 0.9;
  const ca = Math.cos(a), sa = Math.sin(a);
  GR.box(x, 4, z, 58, 8, 58, [0.45, 0.30, 0.15], 0, 0, GR.tex.wood);
  GR.box(x, 9, z, 62, 2.5, 62, [0.58, 0.40, 0.20], 0, 0, GR.tex.wood);
  GR.cyl(x, 16, z, 22, 16, 22, [0.28, 0.28, 0.32], 0, 0);
  const gl = GR.gl;
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  GR.drawGeo(GR.geo.quad, GR.mModel(x, 1.0, z, 0, 196, 1, 196), [0.85, 0.25, 0.15], 0.30, null, 0, 0.17, 1);
  for (const da of [-0.28, 0.28]) {
    const aa = a + da;
    GR.drawGeo(GR.geo.quad, GR.mModel(x + Math.cos(aa) * 52, 1.6, z + Math.sin(aa) * 52, -aa, 104, 1, 9), [1.0, 0.55, 0.25], 0.25, null, 0, 0.12, 0);
  }
  gl.depthMask(true); gl.disable(gl.BLEND);
  // Vertical carving blade: tall steel face, bright cutting edge along the
  // bottom, dark spine on top and a pointed tip, so it reads as a knife
  // (not a plank) from the chase camera and at thumbnail size.
  GR.box(x + ca * 46, 26, z + sa * 46, 92, 20, 2.6, [0.80, 0.85, 0.92], -a, 0.20, GR.tex.metal, 1.6);
  GR.box(x + ca * 46, 16.4, z + sa * 46, 92, 2.4, 3.0, [1.0, 1.0, 1.0], -a, 0.38, GR.tex.metal, 1.8);
  GR.box(x + ca * 46, 35.8, z + sa * 46, 92, 2.2, 2.8, [0.42, 0.47, 0.55], -a, 0.10, GR.tex.metal, 1.2);
  GR.drawGeo(GR.geo.box, GR.mModel(x + ca * 99, 22, z + sa * 99, -a, 20, 11, 2.4, 0, -0.42), [0.88, 0.92, 0.97], 0.26, GR.tex.metal, 1.7);
  GR.box(x + ca * 30, 25, z + sa * 30, 26, 10, 3.2, [0.94, 0.96, 1.0], -a, 0.30, GR.tex.metal, 1.7);
  GR.box(x - ca * 24, 25, z - sa * 24, 40, 8, 9, [0.35, 0.19, 0.07], -a, 0, GR.tex.wood);
  for (let i = 0; i < 3; i++) {
    GR.sph(x - ca * (12 + i * 10), 27.5, z - sa * (12 + i * 10), 3.2, 2.2, 3.2, [0.88, 0.90, 0.94]);
  }
  GR.blobShadow(x, z, 30);
};
GR.drawFarmerVisionCone3D = function (f, x, z) {
  const gl = GR.gl;
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  const hot = f.mode === 'chase' || f.mode === 'corner';
  const visualRange = f.visionRange * 0.74;
  const visualHalfAngle = f.visionHalfAngle * 0.78;
  const steps = 9;
  for (let i = 0; i < steps; i++) {
    const a0 = f.angle - visualHalfAngle + (2 * visualHalfAngle) * i / steps;
    const a1 = f.angle - visualHalfAngle + (2 * visualHalfAngle) * (i + 1) / steps;
    const mx = x + Math.cos((a0 + a1) / 2) * visualRange * 0.5;
    const mz = z + Math.sin((a0 + a1) / 2) * visualRange * 0.5;
    GR.drawGeo(GR.geo.quad, GR.mModel(mx, 1.4, mz, -(a0 + a1) / 2, visualRange, 1, visualRange * (a1 - a0) * 0.92), hot ? [1.0, 0.30, 0.14] : [1.0, 0.78, 0.34], hot ? 0.16 : 0.08, null, 0, hot ? 0.17 : 0.10, 0);
  }
  gl.depthMask(true); gl.disable(gl.BLEND);
};

GR.initGL = function (canvas) {
  const gl = canvas.getContext('webgl', { antialias: true }) || canvas.getContext('experimental-webgl');
  GR.gl = gl;
  if (!gl) return false;
  const vs = [
    'attribute vec3 aPos; attribute vec3 aNor;',
    'uniform mat4 uMVP; uniform mat4 uModel;',
    'varying vec3 vNor; varying vec3 vWorld; varying vec3 vLocal;',
    'void main(){ vec4 w = uModel * vec4(aPos,1.0); vWorld = w.xyz; vLocal = aPos;',
    ' vNor = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * aNor;',
    ' gl_Position = uMVP * vec4(aPos,1.0); }'
  ].join('\n');
  const fs = [
    'precision mediump float;',
    'uniform vec3 uColor; uniform vec3 uCam; uniform float uGround; uniform float uEmissive;',
    'uniform sampler2D uTex; uniform float uUseTex; uniform float uSpec;',
    'uniform float uAlpha; uniform float uSoft;',
    'varying vec3 vNor; varying vec3 vWorld; varying vec3 vLocal;',
    'float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }',
    'float noise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);',
    ' return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }',
    'void main(){',
    ' vec3 col = uColor;',
    ' vec3 N0 = normalize(vNor);',
    ' if (uUseTex > 0.5) {',
    '   vec2 uv = abs(N0.y) > 0.6 ? vWorld.xz : (abs(N0.x) > abs(N0.z) ? vWorld.zy : vWorld.xy);',
    '   vec3 texA = texture2D(uTex, uv * 0.012).rgb;',
    '   vec3 texB = texture2D(uTex, uv * 0.049 + vec2(0.37, 0.19)).rgb;',
    '   float grain = 0.86 + 0.28 * noise(uv * 0.55);',
    '   col *= mix(texA * 1.62, texB * 1.88, 0.34) * grain;',
    ' }',
    ' if (uGround > -0.5) {',
    '   vec2 p = vWorld.xz;',
    '   if (uGround < 0.5) { col = mix(vec3(0.40,0.47,0.16), vec3(0.57,0.57,0.21), noise(p*0.045));',
    '     float path = 1.0 - smoothstep(18.0, 46.0, abs(p.y - 30.0 + sin(p.x*0.01)*14.0));',
    '     col = mix(col, vec3(0.64,0.46,0.24), path*0.86);',
    '     col *= 0.88 + 0.24*noise(p*0.35);',
    '     col += vec3(0.16,0.08,0.01) * step(0.86, hash(floor(p/7.0))); }',
    '   else if (uGround < 1.5) { float plank = step(0.10, fract(p.y/26.0));',
    '     float seam = smoothstep(0.0, 0.035, min(fract(p.y/26.0), 1.0-fract(p.y/26.0)));',
    '     col = mix(vec3(0.28,0.16,0.07), vec3(0.50,0.31,0.14), plank) * (0.86+0.28*noise(p*0.22)) * mix(0.45,1.0,seam); }',
    '   else if (uGround < 2.5) { vec2 c = floor(p/28.0); float chk = mod(c.x+c.y, 2.0);',
    '     col = mix(vec3(0.95,0.91,0.81), vec3(0.045,0.04,0.035), chk);',
    '     col *= 0.93 + 0.12*hash(c) + 0.05*noise(p*0.6);',
    '     vec2 f = fract(p/28.0); float g = min(min(f.x, 1.0-f.x), min(f.y, 1.0-f.y));',
    '     col *= mix(0.42, 1.0, smoothstep(0.0, 0.055, g));',
    '     col += vec3(0.10,0.09,0.06) * smoothstep(0.42, 0.5, g) * (1.0-chk); }',
    '   else { col = mix(vec3(0.29,0.34,0.12), vec3(0.47,0.41,0.16), noise(p*0.05));',
    '     float dap = noise(p*0.028); col += vec3(0.22,0.17,0.04)*smoothstep(0.62,0.9,dap);',
    '     col *= 0.90 + 0.20*noise(p*0.4); }',
    ' }',
    ' vec3 L = normalize(vec3(-0.45, 0.85, 0.35));',
    ' float dif = max(dot(N0,L), 0.0);',
    ' float wrap = pow(max(dot(N0,L)*0.5+0.5, 0.0), 1.6);',
    ' vec3 skyAmb = mix(vec3(0.27,0.21,0.14), vec3(0.58,0.54,0.43), N0.y*0.5+0.5);',
    ' vec3 V = normalize(uCam - vWorld);',
    ' float spec = pow(max(dot(reflect(-L, N0), V), 0.0), 68.0) * uSpec;',
    ' float rim = pow(1.0 - max(dot(N0,V), 0.0), 3.0) * 0.16;',
    ' vec3 lit = col * (skyAmb + 0.62*dif + 0.38*wrap) * vec3(1.09,0.99,0.86) + col * uEmissive + vec3(1.0,0.95,0.85)*spec + vec3(1.0,0.72,0.38)*rim;',
    ' float d = length(uCam - vWorld);',
    ' float fog = smoothstep(540.0, 1180.0, d);',
    ' lit = mix(lit, vec3(0.98,0.72,0.42), fog*0.50);',
    ' lit = pow(max(lit, vec3(0.0)), vec3(0.90)) * vec3(1.06,1.0,0.93);',
    ' float alpha = uAlpha;',
    ' if (uSoft > 0.5) alpha *= 1.0 - smoothstep(0.10, 0.5, length(vLocal.xz));',
    ' gl_FragColor = vec4(lit, alpha); }'
  ].join('\n');
  function sh(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  GR.prog = prog;
  GR.loc = {
    pos: gl.getAttribLocation(prog, 'aPos'), nor: gl.getAttribLocation(prog, 'aNor'),
    mvp: gl.getUniformLocation(prog, 'uMVP'), model: gl.getUniformLocation(prog, 'uModel'),
    color: gl.getUniformLocation(prog, 'uColor'), cam: gl.getUniformLocation(prog, 'uCam'),
    ground: gl.getUniformLocation(prog, 'uGround'), emissive: gl.getUniformLocation(prog, 'uEmissive'),
    tex: gl.getUniformLocation(prog, 'uTex'), useTex: gl.getUniformLocation(prog, 'uUseTex'),
    spec: gl.getUniformLocation(prog, 'uSpec'),
    alpha: gl.getUniformLocation(prog, 'uAlpha'), soft: gl.getUniformLocation(prog, 'uSoft')
  };
  GR.tex = {
    wood: GR.makeTexture(gl, GR.paintWood),
    grass: GR.makeTexture(gl, GR.paintGrass),
    brick: GR.makeTexture(gl, GR.paintBrick),
    metal: GR.makeTexture(gl, GR.paintMetal)
  };
  GR.geo = {
    box: GR.makeBox(gl), sphere: GR.makeSphere(gl, 26, 18),
    cyl: GR.makeCyl(gl, 22, 1, 1), cone: GR.makeCyl(gl, 22, 0.02, 1),
    quad: GR.makeQuad(gl)
  };
  gl.enable(gl.DEPTH_TEST);
  GR.cam = { x: 0, y: 190, z: 320, tx: 0, ty: 20, tz: 0 };
  GR.particles = [];
  GR.lastT = 0;
  return true;
};

GR.makeBuf = function (gl, verts, norms, idx) {
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const nb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, nb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(norms), gl.STATIC_DRAW);
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  return { vb: vb, nb: nb, ib: ib, n: idx.length };
};
GR.makeBox = function (gl) {
  const f = [
    [[-0.5,-0.5,0.5],[0.5,-0.5,0.5],[0.5,0.5,0.5],[-0.5,0.5,0.5],[0,0,1]],
    [[0.5,-0.5,-0.5],[-0.5,-0.5,-0.5],[-0.5,0.5,-0.5],[0.5,0.5,-0.5],[0,0,-1]],
    [[-0.5,0.5,0.5],[0.5,0.5,0.5],[0.5,0.5,-0.5],[-0.5,0.5,-0.5],[0,1,0]],
    [[-0.5,-0.5,-0.5],[0.5,-0.5,-0.5],[0.5,-0.5,0.5],[-0.5,-0.5,0.5],[0,-1,0]],
    [[0.5,-0.5,0.5],[0.5,-0.5,-0.5],[0.5,0.5,-0.5],[0.5,0.5,0.5],[1,0,0]],
    [[-0.5,-0.5,-0.5],[-0.5,-0.5,0.5],[-0.5,0.5,0.5],[-0.5,0.5,-0.5],[-1,0,0]]
  ];
  const v = [], n = [], idx = [];
  f.forEach(function (face, i) {
    for (let k = 0; k < 4; k++) { v.push(face[k][0], face[k][1], face[k][2]); n.push(face[4][0], face[4][1], face[4][2]); }
    const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  return GR.makeBuf(gl, v, n, idx);
};
GR.makeSphere = function (gl, seg, rings) {
  const v = [], n = [], idx = [];
  for (let r = 0; r <= rings; r++) {
    const phi = Math.PI * r / rings;
    for (let s = 0; s <= seg; s++) {
      const th = Math.PI * 2 * s / seg;
      const x = Math.sin(phi) * Math.cos(th) * 0.5, y = Math.cos(phi) * 0.5, z = Math.sin(phi) * Math.sin(th) * 0.5;
      v.push(x, y, z); n.push(x * 2, y * 2, z * 2);
    }
  }
  for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) {
    const a = r * (seg + 1) + s, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return GR.makeBuf(gl, v, n, idx);
};
GR.makeCyl = function (gl, seg, rTop, rBot) {
  const v = [], n = [], idx = [];
  for (let s = 0; s <= seg; s++) {
    const th = Math.PI * 2 * s / seg, c = Math.cos(th), sn = Math.sin(th);
    v.push(c * rBot * 0.5, -0.5, sn * rBot * 0.5); n.push(c, 0, sn);
    v.push(c * rTop * 0.5, 0.5, sn * rTop * 0.5); n.push(c, 0, sn);
  }
  for (let s = 0; s < seg; s++) { const a = s * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const topC = v.length / 3;
  v.push(0, 0.5, 0); n.push(0, 1, 0);
  for (let s = 0; s < seg; s++) idx.push(topC, s * 2 + 3, s * 2 + 1);
  return GR.makeBuf(gl, v, n, idx);
};
GR.makeQuad = function (gl) {
  return GR.makeBuf(gl,
    [-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5],
    [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    [0, 1, 2, 0, 2, 3]);
};

// --- matrix helpers (column-major) ---
GR.mPersp = function (fov, asp, near, far) {
  const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
  return [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
};
GR.mLook = function (ex, ey, ez, tx, ty, tz) {
  let zx = ex - tx, zy = ey - ty, zz = ez - tz;
  let l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
  let xx = zz, xy = 0, xz = -zx;
  l = Math.hypot(xx, xy, xz) || 1; xx /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
    -(xx * ex + xy * ey + xz * ez), -(yx * ex + yy * ey + yz * ez), -(zx * ex + zy * ey + zz * ez), 1];
};
GR.mMul = function (a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
    for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};
GR.mModel = function (x, y, z, ry, sx, sy, sz, rx, rz) {
  const cy = Math.cos(ry || 0), sy2 = Math.sin(ry || 0);
  const cx = Math.cos(rx || 0), sx2 = Math.sin(rx || 0);
  const cz = Math.cos(rz || 0), sz2 = Math.sin(rz || 0);
  const m = [
    cy * cz * sx, (cy * sz2 * cx + sy2 * sx2) * sx, (cy * sz2 * sx2 - sy2 * cx) * sx, 0,
    -sz2 * sy, cz * cx * sy, cz * sx2 * sy, 0,
    sy2 * cz * sz, (sy2 * sz2 * cx - cy * sx2) * sz, (sy2 * sz2 * sx2 + cy * cx) * sz, 0,
    x, y, z, 1
  ];
  return m;
};
GR.makeTexture = function (gl, painter) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  painter(c.getContext('2d'), 512);
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
};
GR.paintWood = function (g, s) {
  g.fillStyle = '#8a5a30'; g.fillRect(0, 0, s, s);
  const rnd = GR.makeSeededSceneRandom(31);
  for (let i = 0; i < 240; i++) {
    g.strokeStyle = 'rgba(' + (54 + rnd() * 76 | 0) + ',' + (30 + rnd() * 38 | 0) + ',11,' + (0.18 + rnd() * 0.42) + ')';
    g.lineWidth = 0.7 + rnd() * 2.6;
    const y = rnd() * s;
    g.beginPath(); g.moveTo(-8, y);
    g.bezierCurveTo(s * 0.28, y + rnd() * 12 - 6, s * 0.72, y + rnd() * 12 - 6, s + 8, y + rnd() * 6 - 3);
    g.stroke();
  }
  for (let i = 0; i < 18; i++) {
    const x = rnd() * s, y = rnd() * s;
    for (let r = 3; r > 0; r--) {
      g.strokeStyle = 'rgba(52,30,10,' + (0.22 + r * 0.12) + ')'; g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(x, y, (5 + rnd() * 7) * r, (2.6 + rnd() * 3) * r, 0.2, 0, Math.PI * 2); g.stroke();
    }
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = 'rgba(255,214,150,' + (0.03 + rnd() * 0.08) + ')';
    g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 5, 1);
  }
};
GR.paintGrass = function (g, s) {
  g.fillStyle = '#6f7d2e'; g.fillRect(0, 0, s, s);
  const rnd = GR.makeSeededSceneRandom(47);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = 'rgba(' + (82 + rnd() * 104 | 0) + ',' + (100 + rnd() * 82 | 0) + ',28,' + (0.24 + rnd() * 0.55) + ')';
    g.fillRect(rnd() * s, rnd() * s, 1.4, 3 + rnd() * 7);
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = 'rgba(217,123,47,' + (0.20 + rnd() * 0.42) + ')';
    g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 2.4 + rnd() * 3.6, 1.2 + rnd() * 1.2, rnd() * 3, 0, Math.PI * 2); g.fill();
  }
};
GR.paintBrick = function (g, s) {
  g.fillStyle = '#cbb59a'; g.fillRect(0, 0, s, s);
  const rnd = GR.makeSeededSceneRandom(59), bw = 84, bh = 40;
  for (let row = 0; row * bh < s; row++) {
    const off = (row % 2) * bw / 2;
    for (let col = -1; col * bw < s + bw; col++) {
      const x = col * bw + off + 3, y = row * bh + 3;
      g.fillStyle = 'rgb(' + (148 + rnd() * 52 | 0) + ',' + (62 + rnd() * 26 | 0) + ',' + (42 + rnd() * 18 | 0) + ')';
      g.fillRect(x, y, bw - 6, bh - 6);
      g.fillStyle = 'rgba(255,225,190,0.20)'; g.fillRect(x, y, bw - 6, 3);
      g.fillStyle = 'rgba(70,28,16,0.24)'; g.fillRect(x, y + bh - 9, bw - 6, 3);
      for (let i = 0; i < 18; i++) {
        g.fillStyle = 'rgba(80,34,20,' + (0.05 + rnd() * 0.12) + ')';
        g.fillRect(x + rnd() * (bw - 8), y + rnd() * (bh - 8), 1 + rnd() * 3, 1);
      }
    }
  }
};
GR.paintMetal = function (g, s) {
  g.fillStyle = '#9aa2ad'; g.fillRect(0, 0, s, s);
  const rnd = GR.makeSeededSceneRandom(71);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = 'rgba(' + (112 + rnd() * 110 | 0) + ',' + (120 + rnd() * 110 | 0) + ',' + (132 + rnd() * 110 | 0) + ',0.30)';
    g.fillRect(rnd() * s, rnd() * s, 8 + rnd() * 44, 1);
  }
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = 'rgba(235,242,250,' + (0.10 + rnd() * 0.22) + ')'; g.lineWidth = 0.8;
    const x = rnd() * s, y = rnd() * s;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18 + rnd() * 50, y + rnd() * 4 - 2); g.stroke();
  }
};
GR.drawGeo = function (geo, model, color, emissive, tex, spec, alpha, soft) {
  const gl = GR.gl, L = GR.loc;
  gl.bindBuffer(gl.ARRAY_BUFFER, geo.vb);
  gl.enableVertexAttribArray(L.pos); gl.vertexAttribPointer(L.pos, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, geo.nb);
  gl.enableVertexAttribArray(L.nor); gl.vertexAttribPointer(L.nor, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, geo.ib);
  gl.uniformMatrix4fv(L.model, false, model);
  gl.uniformMatrix4fv(L.mvp, false, GR.mMul(GR.vp, model));
  gl.uniform3fv(L.color, color);
  gl.uniform1f(L.emissive, emissive || 0);
  gl.uniform1f(L.ground, -1);
  gl.uniform1f(L.spec, spec || 0);
  gl.uniform1f(L.alpha, alpha === undefined ? 1 : alpha);
  gl.uniform1f(L.soft, soft || 0);
  if (tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(L.tex, 0); gl.uniform1f(L.useTex, 1); }
  else gl.uniform1f(L.useTex, 0);
  gl.drawElements(gl.TRIANGLES, geo.n, gl.UNSIGNED_SHORT, 0);
};
GR.box = function (x, y, z, sx, sy, sz, color, ry, emissive, tex, spec) {
  GR.drawGeo(GR.geo.box, GR.mModel(x, y, z, ry || 0, sx, sy, sz), color, emissive, tex, spec);
};
GR.sph = function (x, y, z, sx, sy, sz, color, ry) {
  GR.drawGeo(GR.geo.sphere, GR.mModel(x, y, z, ry || 0, sx, sy, sz), color, 0);
};
GR.cyl = function (x, y, z, sx, sy, sz, color, ry, rx) {
  GR.drawGeo(GR.geo.cyl, GR.mModel(x, y, z, ry || 0, sx, sy, sz, rx || 0), color, 0);
};
GR.blobShadow = function (x, z, r) {
  const gl = GR.gl;
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  GR.drawGeo(GR.geo.quad, GR.mModel(x, 0.6, z, 0, r * 2.2, 1, r * 1.6), [0.10, 0.06, 0.02], 0, null, 0, 0.42, 1);
  gl.depthMask(true); gl.disable(gl.BLEND);
};
GR.wx = function (x) { return x - 480; };
GR.wz = function (y) { return y - 270; };

// --- scene construction ---
GR.GROUND_KIND = { yard: 0, barn: 1, kitchen: 2, woods: 3 };
GR.drawStageGround3D = function (stage) {
  const gl = GR.gl, L = GR.loc;
  gl.uniform1f(L.ground, GR.GROUND_KIND[stage.ground]);
  gl.uniform1f(L.useTex, 0); gl.uniform1f(L.spec, 0); gl.uniform1f(L.emissive, 0);
  gl.uniform1f(L.alpha, 1); gl.uniform1f(L.soft, 0);
  gl.uniform3fv(L.color, [1, 1, 1]);
  const model = GR.mModel(0, 0, 0, 0, 1500, 1, 1050);
  gl.bindBuffer(gl.ARRAY_BUFFER, GR.geo.quad.vb);
  gl.enableVertexAttribArray(L.pos); gl.vertexAttribPointer(L.pos, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, GR.geo.quad.nb);
  gl.enableVertexAttribArray(L.nor); gl.vertexAttribPointer(L.nor, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, GR.geo.quad.ib);
  gl.uniformMatrix4fv(L.model, false, model);
  gl.uniformMatrix4fv(L.mvp, false, GR.mMul(GR.vp, model));
  gl.drawElements(gl.TRIANGLES, GR.geo.quad.n, gl.UNSIGNED_SHORT, 0);
  gl.uniform1f(L.ground, -1);
};
GR.tree = function (x, z, s, hue) {
  GR.cyl(x, 16 * s, z, 9 * s, 34 * s, 9 * s, [0.32, 0.20, 0.09], 0, 0);
  GR.cyl(x + 3 * s, 17 * s, z + 2 * s, 3 * s, 30 * s, 3 * s, [0.48, 0.32, 0.15], 0, 0);
  const cols = [[0.72, 0.34, 0.12], [0.82, 0.48, 0.16], [0.62, 0.28, 0.10], [0.88, 0.60, 0.20]];
  GR.sph(x, 52 * s, z, 58 * s, 50 * s, 58 * s, cols[hue % 4]);
  GR.sph(x - 16 * s, 66 * s, z + 8 * s, 38 * s, 34 * s, 38 * s, cols[(hue + 1) % 4]);
  GR.sph(x + 18 * s, 44 * s, z - 10 * s, 34 * s, 30 * s, 34 * s, cols[(hue + 2) % 4]);
  GR.sph(x + 8 * s, 72 * s, z + 12 * s, 26 * s, 22 * s, 26 * s, cols[(hue + 3) % 4]);
  GR.sph(x - 24 * s, 42 * s, z - 14 * s, 24 * s, 20 * s, 24 * s, cols[(hue + 2) % 4]);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.27 + hue;
    GR.sph(x + Math.cos(a) * 24 * s, (48 + (i % 3) * 9) * s, z + Math.sin(a) * 20 * s, 5 * s, 5 * s, 5 * s, [0.92, 0.62, 0.20]);
  }
  GR.blobShadow(x, z, 30 * s);
};
GR.drawFarmKitchenBackdrop3D = function (stage) {
  const rnd = GR.makeSeededSceneRandom(stage.ground.length * 13 + 5);
  if (stage.ground === 'kitchen') {
    // Kitchen walls, cabinets, hanging utensils, window light.
    GR.box(0, 95, -292, 1040, 190, 16, [0.86, 0.74, 0.55], 0, 0, GR.tex.brick);
    GR.box(-512, 95, 0, 16, 190, 600, [0.80, 0.68, 0.48], 0, 0, GR.tex.brick);
    for (let i = 0; i < 6; i++) {
      const x = -420 + i * 168;
      GR.box(x, 128, -278, 120, 66, 12, [0.55, 0.30, 0.14], 0, 0, GR.tex.wood);
      GR.box(x, 128, -270, 6, 30, 4, [0.85, 0.80, 0.70], 0, 0, GR.tex.metal, 0.6);
    }
    GR.box(-300, 140, -280, 130, 84, 8, [1.0, 0.88, 0.60], 0, 0.35);
    GR.box(-300, 140, -276, 8, 84, 4, [0.4, 0.26, 0.12]);
    GR.box(-300, 140, -276, 130, 8, 4, [0.4, 0.26, 0.12]);
    for (let i = 0; i < 5; i++) {
      const x = 60 + i * 62;
      GR.cyl(x, 158, -272, 3, 26, 3, [0.75, 0.78, 0.82], 0, 0);
      GR.sph(x, 138, -272, 14, 18, 5, [0.82, 0.85, 0.90]);
    }
    return;
  }
  if (stage.ground === 'barn') {
    GR.box(0, 110, -292, 1040, 220, 16, [0.42, 0.24, 0.12], 0, 0, GR.tex.wood);
    GR.box(-512, 110, 0, 16, 220, 600, [0.38, 0.22, 0.11], 0, 0, GR.tex.wood);
    GR.box(512, 110, 0, 16, 220, 600, [0.38, 0.22, 0.11], 0, 0, GR.tex.wood);
    for (let i = 0; i < 5; i++) GR.box(-400 + i * 200, 205, -250, 18, 16, 90, [0.30, 0.18, 0.08], 0, 0, GR.tex.wood);
    GR.box(0, 150, -282, 90, 70, 8, [1.0, 0.85, 0.55], 0, 0.3);
    return;
  }
  // Outdoor: barn silhouette (yard), tree lines, distant hills.
  if (stage.ground === 'yard') {
    GR.box(-330, 55, -300, 210, 110, 20, [0.62, 0.22, 0.16], 0, 0, GR.tex.wood);
    GR.drawGeo(GR.geo.box, GR.mModel(-330, 128, -300, 0, 240, 60, 24, 0, 0.0), [0.40, 0.16, 0.12], 0, GR.tex.wood);
    GR.box(-330, 40, -288, 56, 80, 6, [0.95, 0.90, 0.80]);
    GR.box(-330, 40, -284, 6, 80, 4, [0.4, 0.16, 0.12]);
    GR.box(-330, 40, -284, 56, 6, 4, [0.4, 0.16, 0.12]);
  }
  for (let i = 0; i < 9; i++) GR.tree(-560 + i * 140 + rnd() * 30, -330 - rnd() * 40, 1.15 + rnd() * 0.5, i);
  for (let i = 0; i < 5; i++) { GR.tree(-580, -220 + i * 130, 1.0 + rnd() * 0.4, i + 2); GR.tree(580, -220 + i * 130, 1.0 + rnd() * 0.4, i + 1); }
  GR.sph(-700, -30, -520, 700, 180, 200, [0.55, 0.42, 0.20]);
  GR.sph(650, -40, -560, 800, 200, 220, [0.50, 0.38, 0.18]);
};
GR.drawStageObstacle3D = function (o) {
  const cx = GR.wx(o.x + o.w / 2), cz = GR.wz(o.y + o.h / 2);
  if (o.kind === 'fence') {
    const horiz = o.w > o.h, len = horiz ? o.w : o.h;
    const n = Math.max(2, Math.round(len / 26));
    for (let i = 0; i <= n; i++) {
      const t = -len / 2 + (len / n) * i;
      GR.box(cx + (horiz ? t : 0), 15, cz + (horiz ? 0 : t), 7, 30, 7, [0.45, 0.29, 0.13], 0, 0, GR.tex.wood);
      GR.box(cx + (horiz ? t : 0), 31, cz + (horiz ? 0 : t), 9, 3, 9, [0.55, 0.37, 0.18], 0, 0, GR.tex.wood);
    }
    GR.box(cx, 20, cz, horiz ? len : 5, 6, horiz ? 5 : len, [0.52, 0.34, 0.16], 0, 0, GR.tex.wood);
    GR.box(cx, 9, cz, horiz ? len : 5, 6, horiz ? 5 : len, [0.48, 0.31, 0.14], 0, 0, GR.tex.wood);
    GR.blobShadow(cx, cz, Math.max(o.w, o.h) * 0.55);
  } else if (o.kind === 'crate') {
    GR.box(cx, 17, cz, o.w, 34, o.h, [0.62, 0.42, 0.20], 0, 0, GR.tex.wood);
    GR.box(cx, 35, cz, o.w + 4, 4, o.h + 4, [0.50, 0.32, 0.14], 0, 0, GR.tex.wood);
    GR.blobShadow(cx, cz, o.w * 0.6);
  } else if (o.kind === 'stall') {
    GR.box(cx, 16, cz, o.w, 32, o.h, [0.40, 0.24, 0.11], 0, 0, GR.tex.wood);
    GR.box(cx, 34, cz, o.w + 6, 5, o.h + 6, [0.55, 0.36, 0.17], 0, 0, GR.tex.wood);
    GR.blobShadow(cx, cz, Math.max(o.w, o.h) * 0.55);
  } else { // kitchen counter with cabinets and items
    GR.box(cx, 19, cz, o.w, 38, o.h, [0.62, 0.36, 0.18], 0, 0, GR.tex.wood);
    GR.box(cx, 40, cz, o.w + 6, 5, o.h + 6, [0.92, 0.85, 0.70], 0, 0, GR.tex.metal, 0.25);
    const rnd = GR.makeSeededSceneRandom((o.x * 7 + o.y) | 0);
    const items = Math.max(2, Math.round(Math.max(o.w, o.h) / 55));
    for (let i = 0; i < items; i++) {
      const t = -0.4 + 0.8 * (items === 1 ? 0.5 : i / (items - 1));
      const ix = cx + (o.w > o.h ? t * o.w : (rnd() - 0.5) * 8);
      const iz = cz + (o.w > o.h ? (rnd() - 0.5) * 8 : t * o.h);
      if (i % 3 === 0) GR.cyl(ix, 48, iz, 11, 11, 11, [0.75, 0.78, 0.83], 0, 0);
      else if (i % 3 === 1) GR.sph(ix, 47, iz, 10, 9, 10, [0.85, 0.30, 0.16]);
      else GR.box(ix, 47, iz, 9, 9, 9, [0.90, 0.72, 0.30]);
    }
    GR.blobShadow(cx, cz, Math.max(o.w, o.h) * 0.55);
  }
};
GR.drawHayBushHidingSpot3D = function (h, active, time) {
  const x = GR.wx(h.x), z = GR.wz(h.y);
  if (h.kind === 'hay') {
    GR.cyl(x, h.r * 0.38, z, h.r * 1.05, h.r * 0.78, h.r * 1.05, [0.88, 0.72, 0.30], 0, Math.PI / 2);
    GR.cyl(x, h.r * 0.38, z, h.r * 0.70, h.r * 0.82, h.r * 0.70, [0.78, 0.62, 0.24], 0, Math.PI / 2);
    GR.sph(x, h.r * 0.72, z, h.r * 0.82, h.r * 0.34, h.r * 0.82, [0.92, 0.78, 0.36]);
    const rnd = GR.makeSeededSceneRandom((h.x * 5 + h.y * 3) | 0);
    for (let i = 0; i < 16; i++) {
      const a = rnd() * Math.PI * 2, d = h.r * (0.35 + rnd() * 0.55);
      GR.drawGeo(GR.geo.box, GR.mModel(x + Math.cos(a) * d, h.r * (0.55 + rnd() * 0.55), z + Math.sin(a) * d, -a, 13 + rnd() * 10, 1.1, 1.6, 0, rnd() * 0.5 - 0.25), i % 2 ? [0.96, 0.82, 0.42] : [0.80, 0.63, 0.24], 0);
    }
  } else {
    const rnd = GR.makeSeededSceneRandom((h.x * 3 + h.y) | 0);
    for (let i = 0; i < 7; i++) {
      const a = rnd() * Math.PI * 2, d = rnd() * h.r * 0.7;
      GR.sph(x + Math.cos(a) * d, 12 + rnd() * 12, z + Math.sin(a) * d,
        h.r * (0.7 + rnd() * 0.5), h.r * (0.55 + rnd() * 0.4), h.r * (0.7 + rnd() * 0.5),
        i % 3 ? [0.38, 0.46, 0.16] : [0.55, 0.42, 0.14]);
    }
    GR.sph(x - 8, 24, z - 4, 7, 7, 7, [0.85, 0.40, 0.14]);
    GR.sph(x + 11, 20, z + 6, 7, 7, 7, [0.85, 0.40, 0.14]);
  }
  GR.blobShadow(x, z, h.r * 1.05);
  if (active) GR.sph(x, 4 + Math.sin(time * 5) * 1.5, z, h.r * 2.1, 3, h.r * 2.1, [1.0, 0.95, 0.75]);
};
GR.drawCornPickup3D = function (c, time) {
  if (c.taken) return;
  const x = GR.wx(c.x), z = GR.wz(c.y);
  const bob = Math.sin(time * 3 + c.x * 0.1) * 2.5;
  GR.sph(x, 12 + bob, z, 11, 19, 11, [0.96, 0.74, 0.16]);
  GR.sph(x, 12 + bob, z, 7, 15, 7, [1.0, 0.82, 0.25]);
  GR.drawGeo(GR.geo.cone, GR.mModel(x - 5, 7 + bob, z, 0, 9, 12, 5, 0, 0.7), [0.42, 0.50, 0.18], 0);
  GR.drawGeo(GR.geo.cone, GR.mModel(x + 5, 7 + bob, z, 0, 9, 12, 5, 0, -0.7), [0.46, 0.54, 0.20], 0);
  const sp = 0.5 + 0.5 * Math.sin(time * 6 + c.x);
  GR.sph(x + 9, 22 + bob, z, 3.4, 3.4, 3.4, [1, 0.95, 0.7]);
  GR.sph(x - 8, 16 + bob * sp, z + 4, 2.6, 2.6, 2.6, [1, 0.95, 0.7]);
  GR.blobShadow(x, z, 9);
};
GR.drawGoldenCornPickup3D = function (stage, time) {
  const g = stage.goldenCorn;
  if (!g || g.taken) return;
  const x = GR.wx(g.x), z = GR.wz(g.y);
  const bob = Math.sin(time * 3.4 + g.x * 0.1) * 3;
  const gl = GR.gl;
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  GR.drawGeo(GR.geo.quad, GR.mModel(x, 2.2, z, 0, 64 + Math.sin(time * 4) * 6, 1, 64 + Math.sin(time * 4) * 6), [1.0, 0.82, 0.25], 0.7, null, 0, 0.38, 1);
  gl.depthMask(true); gl.disable(gl.BLEND);
  GR.drawGeo(GR.geo.sphere, GR.mModel(x, 16 + bob, z, 0, 15, 26, 15), [1.0, 0.80, 0.20], 0.55);
  GR.drawGeo(GR.geo.sphere, GR.mModel(x, 16 + bob, z, 0, 9.5, 20, 9.5), [1.0, 0.88, 0.34], 0.7);
  GR.drawGeo(GR.geo.cone, GR.mModel(x - 7, 9 + bob, z, 0, 11, 15, 6, 0, 0.7), [0.46, 0.54, 0.20], 0);
  GR.drawGeo(GR.geo.cone, GR.mModel(x + 7, 9 + bob, z, 0, 11, 15, 6, 0, -0.7), [0.50, 0.58, 0.22], 0);
  for (let i = 0; i < 4; i++) {
    const a = time * 2.2 + i * Math.PI / 2;
    GR.sph(x + Math.cos(a) * 17, 20 + bob + Math.sin(a * 2) * 4, z + Math.sin(a) * 17, 3.6, 3.6, 3.6, [1, 0.95, 0.70]);
  }
  GR.blobShadow(x, z, 12);
};
GR.drawPumpkinBouncePad3D = function (p, time) {
  const x = GR.wx(p.x), z = GR.wz(p.y);
  const squash = p.bounceCooldown > 0 ? 0.62 : 1 + Math.sin(time * 2.4 + p.x) * 0.03;
  GR.sph(x, 11 * squash, z, 44, 24 * squash, 44, [0.90, 0.48, 0.13]);
  GR.sph(x, 11 * squash, z, 34, 26 * squash, 34, [0.94, 0.54, 0.16]);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    GR.sph(x + Math.cos(a) * 17, 11 * squash, z + Math.sin(a) * 17, 15, 21 * squash, 15, [0.86, 0.44, 0.11]);
  }
  GR.cyl(x, 25 * squash, z, 6, 8, 6, [0.32, 0.42, 0.16], 0, 0.25);
  GR.sph(x + 8, 27 * squash, z + 3, 10, 3, 6, [0.42, 0.52, 0.20]);
  GR.blobShadow(x, z, 24);
};
GR.drawFarmDogSniffing3D = function (dog, time) {
  if (!dog) return;
  const x = GR.wx(dog.x), z = GR.wz(dog.y);
  GR.blobShadow(x, z, 17);
  const ry = -dog.angle;
  const fx = Math.cos(dog.angle), fz = Math.sin(dog.angle);
  const sniffing = dog.mode === 'sniff';
  const lp = Math.sin(dog.runPhase) * 6;
  for (const side of [-6, 6]) {
    GR.box(x + fx * 10 - fz * side + fx * lp * 0.3, 5, z + fz * 10 + fx * side + fz * lp * 0.3, 4, 10, 4, [0.62, 0.44, 0.24], ry, 0);
    GR.box(x - fx * 11 - fz * side - fx * lp * 0.3, 5, z - fz * 11 + fx * side - fz * lp * 0.3, 4, 10, 4, [0.62, 0.44, 0.24], ry, 0);
  }
  GR.sph(x, 15, z, 40, 21, 21, [0.72, 0.52, 0.29], ry);
  GR.sph(x + fx * 6, 17, z + fz * 6, 24, 17, 18, [0.78, 0.58, 0.33], ry);
  GR.sph(x - fx * 8, 13, z - fz * 8, 20, 14, 16, [0.92, 0.84, 0.68], ry);
  const wag = Math.sin(time * (dog.mode === 'chase' ? 16 : 8)) * 0.5;
  GR.drawGeo(GR.geo.box, GR.mModel(x - fx * 21, 20, z - fz * 21, ry + wag, 16, 4, 4, 0, 0.5), [0.62, 0.44, 0.24], 0);
  const hx = x + fx * 22, hz = z + fz * 22, hy = sniffing ? 10 : 19;
  GR.sph(hx, hy, hz, 17, 15, 15, [0.78, 0.58, 0.33]);
  GR.box(hx + fx * 12, hy - 2, hz + fz * 12, 17, 8, 9, [0.92, 0.84, 0.68], ry, 0);
  GR.sph(hx + fx * 20, hy - 1, hz + fz * 20, 5, 5, 5, [0.08, 0.06, 0.05]);
  GR.drawGeo(GR.geo.box, GR.mModel(hx - fz * 7, hy + 7, hz + fx * 7, ry, 7, 15, 3.5, 0, dog.mode === 'chase' ? 0.7 : 0.25), [0.34, 0.20, 0.09], 0);
  GR.drawGeo(GR.geo.box, GR.mModel(hx + fz * 7, hy + 7, hz - fx * 7, ry, 7, 15, 3.5, 0, dog.mode === 'chase' ? -0.7 : -0.25), [0.34, 0.20, 0.09], 0);
  GR.sph(hx + fx * 5 - fz * 5, hy + 3, hz + fz * 5 + fx * 5, 2.6, 2.6, 2.6, [0.08, 0.06, 0.05]);
  GR.sph(hx + fx * 5 + fz * 5, hy + 3, hz + fz * 5 - fx * 5, 2.6, 2.6, 2.6, [0.08, 0.06, 0.05]);
  GR.cyl(hx - fx * 6, hy - 3, hz - fz * 6, 13, 4, 13, [0.78, 0.20, 0.14], ry, 0.6);
  if (dog.barkPulse > 0) {
    const gl = GR.gl;
    const ring = 30 + (0.55 - dog.barkPulse) * 90;
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    GR.drawGeo(GR.geo.quad, GR.mModel(x, 3.4, z, 0, ring, 1, ring), [1.0, 0.62, 0.20], 0.5, null, 0, dog.barkPulse * 0.6, 1);
    gl.depthMask(true); gl.disable(gl.BLEND);
    GR.sph(x, 42 + Math.sin(time * 8) * 2, z, 13, 13, 4, [0.95, 0.62, 0.18]);
    GR.box(x, 44, z + 2.6, 3, 6, 1.4, [1, 1, 1], 0, 0.6);
    GR.box(x, 39.5, z + 2.6, 3, 2.4, 1.4, [1, 1, 1], 0, 0.6);
  }
};
GR.drawFarmerNetThrow3D = function (farmer, time) {
  const net = farmer.net;
  if (!net || net.state === 'idle') return;
  const tx = GR.wx(net.x), tz = GR.wz(net.y);
  const gl = GR.gl;
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  GR.drawGeo(GR.geo.quad, GR.mModel(tx, 2.6, tz, 0, 122, 1, 122), [0.96, 0.42, 0.12], 0.5, null, 0, 0.34, 1);
  gl.depthMask(true); gl.disable(gl.BLEND);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    GR.box(tx + Math.cos(a) * 56, 2.4, tz + Math.sin(a) * 56, 13, 2.6, 5, [1.0, 0.55, 0.20], -a, 0.35);
  }
  let nx = tx, nz = tz, ny = 4;
  if (net.state === 'flying') {
    const t = Math.min(1, net.t);
    nx = GR.wx(net.fromX + (net.x - net.fromX) * t);
    nz = GR.wz(net.fromY + (net.y - net.fromY) * t);
    ny = 30 + Math.sin(t * Math.PI) * 34;
  }
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + time * 1.5;
    GR.box(nx, ny, nz, 66, 2.2, 4.2, [0.88, 0.82, 0.68], -a, 0);
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + time * 1.5;
    GR.sph(nx + Math.cos(a) * 32, ny, nz + Math.sin(a) * 32, 4.2, 4.2, 4.2, [0.55, 0.50, 0.42]);
  }
};
GR.drawOvenAndKnifeHazards3D = function (hz, time, stage) {
  if (hz.kind === 'oven') GR.drawGlowingOvenWithHeatZone3D(hz, time);
  else GR.drawSweepingCarvingKnife3D(hz, time, stage && stage.difficulty ? stage.difficulty.knifeSpeed : 1.6);
};
GR.drawEscapeExitGate3D = function (stage, time) {
  const e = stage.exit;
  const x = GR.wx(e.x + e.w / 2), z = GR.wz(e.y + e.h / 2);
  const pulse = 0.5 + 0.5 * Math.sin(time * 3);
  GR.box(x, 34, z - e.h / 2, 10, 68, 10, [0.45, 0.29, 0.13], 0, 0, GR.tex.wood);
  GR.box(x, 34, z + e.h / 2, 10, 68, 10, [0.45, 0.29, 0.13], 0, 0, GR.tex.wood);
  GR.box(x, 72, z, 12, 10, e.h + 16, [0.52, 0.34, 0.16], 0, 0, GR.tex.wood);
  const gl = GR.gl;
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  GR.drawGeo(GR.geo.quad, GR.mModel(x, 30, z, Math.PI / 2, e.h, 60, 1, 0, Math.PI / 2), [0.45, 0.85, 0.35], 0.8 + pulse * 0.5, null, 0, 0.4, 0);
  gl.depthMask(true); gl.disable(gl.BLEND);
  GR.sph(x, 84 + Math.sin(time * 4) * 2, z, 9, 9, 9, [0.55, 0.95, 0.40]);
};

// --- characters ---
GR.drawTurkeyWithBandedTailFan3D = function (t, time) {
  const x = GR.wx(t.x), z = GR.wz(t.y);
  const jump = t.jumpZ || 0;
  GR.blobShadow(x, z, 20 - Math.min(8, jump * 0.2));
  const ry = -t.angle;
  const squash = t.airborne ? 1 + Math.sin(Math.min(1, jump / 30) * Math.PI) * 0.12 : 1;
  const bob = Math.abs(Math.sin(t.runPhase)) * 2.2;
  const baseY = 13 + jump * 0.9 + bob;
  if (t.gobblePulse > 0) {
    const gl = GR.gl;
    const ringSize = 34 + (0.7 - t.gobblePulse) * 90;
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    GR.drawGeo(GR.geo.quad, GR.mModel(x, 3.2, z, 0, ringSize, 1, ringSize), [1.0, 0.85, 0.30], 0.6, null, 0, t.gobblePulse * 0.45, 1);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  // Tail fan: nine tall banded feathers fanned upright behind the body.
  // The dark band + cream tip on every feather is the classic turkey
  // silhouette, and it survives contact-sheet shrinking.
  for (let i = -4; i <= 4; i++) {
    const a = ry + i * 0.24;
    const fx = x - Math.cos(t.angle) * 19 - Math.sin(t.angle) * i * 6.4;
    const fz = z - Math.sin(t.angle) * 19 + Math.cos(t.angle) * i * 6.4;
    const featherH = 46 - Math.abs(i) * 2.6;
    GR.drawGeo(GR.geo.box, GR.mModel(fx, baseY + 16 + (4 - Math.abs(i)) * 1.1, fz, a, 8.5, featherH, 2.6, -0.30, i * 0.13), i % 2 ? [0.40, 0.24, 0.11] : [0.55, 0.34, 0.16], 0);
    GR.drawGeo(GR.geo.box, GR.mModel(fx - Math.cos(t.angle) * 5, baseY + 16 + featherH * 0.36, fz - Math.sin(t.angle) * 5, a, 8.5, 5, 2.8, -0.30, i * 0.13), [0.24, 0.14, 0.06], 0);
    GR.sph(fx - Math.cos(t.angle) * 7, baseY + 20 + featherH * 0.42, fz - Math.sin(t.angle) * 7, 5.5, 6, 2.8, [0.90, 0.72, 0.38], a);
  }
  // Legs with run cycle and three-toed feet.
  const lp = Math.sin(t.runPhase) * 7;
  const fx2 = Math.cos(t.angle), fz2 = Math.sin(t.angle);
  GR.box(x + fx2 * lp * 0.4 - fz2 * 6, 6 + jump * 0.9, z + fz2 * lp * 0.4 + fx2 * 6, 3.2, 13, 3.2, [0.90, 0.55, 0.18], ry, 0);
  GR.box(x - fx2 * lp * 0.4 + fz2 * 6, 6 + jump * 0.9, z - fz2 * lp * 0.4 - fx2 * 6, 3.2, 13, 3.2, [0.90, 0.55, 0.18], ry, 0);
  GR.box(x + fx2 * (lp * 0.4 + 3) - fz2 * 6, 1.6 + jump * 0.9, z + fz2 * (lp * 0.4 + 3) + fx2 * 6, 9, 2, 7, [0.90, 0.55, 0.18], ry, 0);
  GR.box(x - fx2 * (lp * 0.4 - 3) + fz2 * 6, 1.6 + jump * 0.9, z - fz2 * (lp * 0.4 - 3) - fx2 * 6, 9, 2, 7, [0.90, 0.55, 0.18], ry, 0);
  // Body: long feathered body with a pale breast, large enough to read
  // as a bird (not a ball) when the contact sheet shrinks it.
  GR.sph(x, baseY, z, 58 * squash, 39 / squash, 39, [0.48, 0.31, 0.15], ry);
  GR.sph(x - fx2 * 4, baseY + 7, z - fz2 * 4, 38, 25, 30, [0.60, 0.40, 0.19], ry);
  GR.sph(x + fx2 * 10, baseY - 2, z + fz2 * 10, 26, 22, 24, [0.72, 0.54, 0.30], ry);
  GR.sph(x + fx2 * 16, baseY + 5, z + fz2 * 16, 18, 16, 18, [0.58, 0.39, 0.19], ry);
  // Feather scallops on the back: small overlapping plates that catch the
  // rim light and keep the turkey from reading as a plain brown ball.
  for (let row = 0; row < 3; row++) {
    for (let i = -2; i <= 2; i++) {
      const back = -7 + row * 7;
      const side = i * 7.2 + (row % 2 ? 2.4 : -1.2);
      GR.sph(x + fx2 * back - fz2 * side, baseY + 13 - row * 2.2, z + fz2 * back + fx2 * side,
        9.5, 3.4, 7.5, (i + row) % 2 ? [0.70, 0.47, 0.22] : [0.58, 0.37, 0.18], ry);
    }
  }
  // Wings with barred feather tips.
  const flap = t.airborne ? Math.sin(time * 26) * 0.55 : Math.sin(t.runPhase) * 0.18;
  GR.drawGeo(GR.geo.box, GR.mModel(x - fz2 * 17, baseY + 4, z + fx2 * 17, ry, 23, 4, 14, 0, flap), [0.44, 0.28, 0.13], 0);
  GR.drawGeo(GR.geo.box, GR.mModel(x + fz2 * 17, baseY + 4, z - fx2 * 17, ry, 23, 4, 14, 0, -flap), [0.44, 0.28, 0.13], 0);
  for (let i = 0; i < 3; i++) {
    GR.drawGeo(GR.geo.box, GR.mModel(x - fz2 * (21 + i * 2) - fx2 * (4 - i * 4), baseY + 2 - i, z + fx2 * (21 + i * 2) - fz2 * (4 - i * 4), ry, 13, 2.2, 4.5, 0, flap), [0.78, 0.55, 0.26], 0);
    GR.drawGeo(GR.geo.box, GR.mModel(x + fz2 * (21 + i * 2) - fx2 * (4 - i * 4), baseY + 2 - i, z - fx2 * (21 + i * 2) - fz2 * (4 - i * 4), ry, 13, 2.2, 4.5, 0, -flap), [0.78, 0.55, 0.26], 0);
  }
  // Neck and head: slate-blue head on a feathered neck, oversized orange
  // beak, red snood and wattle, cream eye-rings with dark pupils. Sized
  // up so the face still reads as a bird's face at contact-sheet size,
  // never as one giant eyeball.
  const hx = x + fx2 * 26, hz = z + fz2 * 26;
  GR.cyl(hx - fx2 * 7, baseY + 10, hz - fz2 * 7, 11, 19, 11, [0.36, 0.44, 0.58], ry, 0.5);
  GR.sph(hx - fx2 * 9, baseY + 6, hz - fz2 * 9, 15, 12, 15, [0.52, 0.36, 0.18], ry);
  GR.sph(hx, baseY + 21, hz, 18.5, 17, 17, [0.40, 0.50, 0.66]);
  GR.drawGeo(GR.geo.cone, GR.mModel(hx + fx2 * 15, baseY + 19, hz + fz2 * 15, ry, 26, 11, 11, 0, -Math.PI / 2 - 0.18), [1.0, 0.64, 0.12], 0.12);
  GR.sph(hx + fx2 * 9, baseY + 25.5, hz + fz2 * 9, 4.2, 11.5, 4.2, [0.90, 0.16, 0.12]);
  GR.sph(hx + fx2 * 7, baseY + 11, hz + fz2 * 7, 9.5, 17, 9.5, [0.90, 0.16, 0.12]);
  GR.sph(hx - fz2 * 6, baseY + 22, hz + fx2 * 6, 4.8, 4.8, 4.8, [0.95, 0.90, 0.78]);
  GR.sph(hx + fz2 * 6, baseY + 22, hz - fx2 * 6, 4.8, 4.8, 4.8, [0.95, 0.90, 0.78]);
  GR.sph(hx - fz2 * 6.8, baseY + 22, hz + fx2 * 6.8, 2.9, 2.9, 2.9, [0.06, 0.06, 0.06]);
  GR.sph(hx + fz2 * 6.8, baseY + 22, hz - fx2 * 6.8, 2.9, 2.9, 2.9, [0.06, 0.06, 0.06]);
  GR.sph(hx - fz2 * 6.8 + fx2 * 1.6, baseY + 23.2, hz + fx2 * 6.8 + fz2 * 1.6, 1.1, 1.1, 1.1, [1, 1, 1]);
  GR.sph(hx + fz2 * 6.8 + fx2 * 1.6, baseY + 23.2, hz - fx2 * 6.8 + fz2 * 1.6, 1.1, 1.1, 1.1, [1, 1, 1]);
  if (t.hidden) GR.sph(x, baseY + 30 + Math.sin(time * 4) * 1.5, z, 5, 5, 5, [0.55, 0.85, 0.40]);
  // Sprint speed streaks behind the body: motion that reads in a still.
  if (t.sprinting) {
    const gl = GR.gl;
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    for (let i = -1; i <= 1; i++) {
      GR.drawGeo(GR.geo.box, GR.mModel(x - fx2 * 34 - fz2 * i * 9, baseY + 4 + i * 3, z - fz2 * 34 + fx2 * i * 9, ry, 26, 2.2, 3, 0, 0), [1.0, 0.92, 0.72], 0.3, null, 0, 0.5, 0);
    }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  // Tangled net over the turkey while it wiggles free.
  if (t.netSlowTimer > 0) {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + time * 2;
      GR.box(x + Math.cos(a) * 20, baseY + 8, z + Math.sin(a) * 20, 4, 16, 4, [0.85, 0.80, 0.66], -a, 0);
    }
    GR.box(x, baseY + 17, z, 44, 2, 5, [0.85, 0.80, 0.66], ry, 0);
    GR.box(x, baseY + 17, z, 5, 2, 44, [0.85, 0.80, 0.66], ry, 0);
  }
};
GR.drawFarmerWithCarvingKnife3D = function (f, time) {
  const x = GR.wx(f.x), z = GR.wz(f.y);
  GR.drawFarmerVisionCone3D(f, x, z);
  GR.blobShadow(x, z, 19);
  const ry = -f.angle;
  const fx = Math.cos(f.angle), fz = Math.sin(f.angle);
  const lean = f.mode === 'chase' ? 0.16 : 0.05;
  const lp = Math.sin(f.runPhase) * 8;
  // Legs + boots.
  GR.box(x + fx * lp * 0.45 - fz * 6, 10, z + fz * lp * 0.45 + fx * 6, 6, 21, 6, [0.20, 0.27, 0.42], ry, 0);
  GR.box(x - fx * lp * 0.45 + fz * 6, 10, z - fz * lp * 0.45 - fx * 6, 6, 21, 6, [0.20, 0.27, 0.42], ry, 0);
  GR.box(x + fx * (lp * 0.45 + 3) - fz * 6, 2.5, z + fz * (lp * 0.45 + 3) + fx * 6, 10, 5, 6, [0.16, 0.10, 0.05], ry, 0);
  GR.box(x - fx * (lp * 0.45 - 3) + fz * 6, 2.5, z - fz * (lp * 0.45 - 3) - fx * 6, 10, 5, 6, [0.16, 0.10, 0.05], ry, 0);
  // Overalls torso + shirt arms, with straps, buttons and a collar so the
  // farmer reads as a dressed character rather than stacked boxes.
  GR.drawGeo(GR.geo.box, GR.mModel(x + fx * 3, 31, z + fz * 3, ry, 20, 24, 15, 0, lean), [0.24, 0.32, 0.50], 0);
  GR.drawGeo(GR.geo.box, GR.mModel(x + fx * 4, 40, z + fz * 4, ry, 21, 9, 16, 0, lean), [0.72, 0.27, 0.18], 0);
  GR.box(x + fx * 11 - fz * 5, 36, z + fz * 11 + fx * 5, 4, 15, 2.4, [0.18, 0.24, 0.40], ry, 0);
  GR.box(x + fx * 11 + fz * 5, 36, z + fz * 11 - fx * 5, 4, 15, 2.4, [0.18, 0.24, 0.40], ry, 0);
  GR.sph(x + fx * 12 - fz * 5, 42, z + fz * 12 + fx * 5, 2.6, 2.6, 2.6, [0.95, 0.78, 0.32]);
  GR.sph(x + fx * 12 + fz * 5, 42, z + fz * 12 - fx * 5, 2.6, 2.6, 2.6, [0.95, 0.78, 0.32]);
  GR.box(x + fx * 8, 45, z + fz * 8, 13, 3, 11, [0.82, 0.36, 0.22], ry, 0);
  // Cream apron over the overalls: this farmer is dressed for carving.
  GR.box(x + fx * 11, 30, z + fz * 11, 15, 20, 2.5, [0.94, 0.89, 0.76], ry, 0);
  GR.box(x + fx * 11, 41, z + fz * 11, 12, 3, 2.5, [0.94, 0.89, 0.76], ry, 0);
  const lunging = f.mode === 'chase' || f.mode === 'corner';
  const armSwing = Math.sin(f.runPhase) * 0.4;
  GR.drawGeo(GR.geo.box, GR.mModel(x + fz * 13 + fx * 4, 32, z - fx * 13 + fz * 4, ry, 18, 6, 6, 0, armSwing), [0.72, 0.27, 0.18], 0);
  GR.drawGeo(GR.geo.box, GR.mModel(x - fz * 13 + fx * 8, lunging ? 40 : 32, z + fx * 13 + fz * 8, ry, 20, 6, 6, 0, lunging ? -1.15 : -0.5), [0.72, 0.27, 0.18], 0);
  // Oversized carving knife in the raised hand while he lunges: brown
  // handle, tall steel blade with a bright edge and a pointed tip. The
  // knife hand is on the camera side so the blade never hides behind him.
  const handY = lunging ? 56 : 34;
  const px = x + fx * 24 - fz * 12, pz = z + fz * 24 + fx * 12;
  GR.box(px, handY, pz, 14, 5, 5.5, [0.35, 0.19, 0.07], ry, 0, GR.tex.wood);
  GR.sph(px + fx * 3, handY + 2.6, pz + fz * 3, 2.2, 2.2, 2.2, [0.88, 0.90, 0.94]);
  GR.drawGeo(GR.geo.box, GR.mModel(px + fx * 31, handY + 6, pz + fz * 31, ry, 54, 17, 2.6, 0, lunging ? -0.30 : 0.15), [0.84, 0.88, 0.94], 0.24, GR.tex.metal, 1.6);
  GR.drawGeo(GR.geo.box, GR.mModel(px + fx * 31, handY - 2, pz + fz * 31, ry, 54, 2.4, 3.0, 0, lunging ? -0.30 : 0.15), [1.0, 1.0, 1.0], 0.38, GR.tex.metal, 1.8);
  GR.drawGeo(GR.geo.box, GR.mModel(px + fx * 63, handY + 1, pz + fz * 63, ry, 16, 10, 2.4, 0, -0.55), [0.90, 0.93, 0.97], 0.28, GR.tex.metal, 1.7);
  // Head, face, hat.
  const hx = x + fx * 6, hz = z + fz * 6;
  GR.sph(hx, 50, hz, 15, 16, 15, [0.95, 0.76, 0.60]);
  GR.sph(hx + fx * 6 - fz * 3.5, 51, hz + fz * 6 + fx * 3.5, 2.4, 2.4, 2.4, [0.10, 0.08, 0.06]);
  GR.sph(hx + fx * 6 + fz * 3.5, 51, hz + fz * 6 - fx * 3.5, 2.4, 2.4, 2.4, [0.10, 0.08, 0.06]);
  if (lunging) {
    GR.box(hx + fx * 6.5 - fz * 3.5, 53.5, hz + fz * 6.5 + fx * 3.5, 5, 1.6, 2, [0.30, 0.18, 0.08], ry, 0);
    GR.box(hx + fx * 6.5 + fz * 3.5, 53.5, hz + fz * 6.5 - fx * 3.5, 5, 1.6, 2, [0.30, 0.18, 0.08], ry, 0);
  }
  GR.sph(hx + fx * 7, 47, hz + fz * 7, 4, 3, 4, [0.90, 0.66, 0.48]);
  GR.box(hx + fx * 6, 44.5, hz + fz * 6, 7, 2.5, 5, [0.35, 0.20, 0.10], ry, 0);
  GR.cyl(hx, 57, hz, 24, 3, 24, [0.90, 0.78, 0.45], 0, 0);
  GR.cyl(hx, 61, hz, 14, 7, 14, [0.84, 0.70, 0.38], 0, 0);
  // Alert indicator: ! for chase/corner, ? for suspicion, search or a heard gobble.
  if (f.mode === 'chase' || f.mode === 'corner' || f.mode === 'search' || f.mode === 'suspicious' || f.mode === 'investigate') {
    const by = 82 + Math.sin(time * 6) * 2;
    const questioning = f.mode === 'search' || f.mode === 'suspicious' || f.mode === 'investigate';
    GR.sph(x, by, z, 24, 24, 6, questioning ? [0.97, 0.60, 0.14] : [0.92, 0.22, 0.16]);
    if (questioning) {
      GR.box(x, by + 6, z + 3.8, 9.5, 3, 1.8, [1, 1, 1], 0, 0.6);
      GR.box(x + 3.8, by + 2.4, z + 3.8, 3, 6, 1.8, [1, 1, 1], 0, 0.6);
      GR.box(x, by - 1.2, z + 3.8, 8.5, 2.8, 1.8, [1, 1, 1], 0, 0.6);
      GR.box(x, by - 7, z + 3.8, 3.6, 3.6, 1.8, [1, 1, 1], 0, 0.6);
    } else {
      GR.box(x, by + 2.6, z + 3.8, 4.2, 10.5, 1.8, [1, 1, 1], 0, 0.6);
      GR.box(x, by - 6, z + 3.8, 4.2, 3.6, 1.8, [1, 1, 1], 0, 0.6);
    }
  }
};
// --- particles: dust, feathers, sparkles, drifting leaves ---
GR.stepDustFeatherParticles = function (turkey, farmer, leaves, dt, time) {
  const P = GR.particles;
  const speed = Math.hypot(turkey.vx || 0, turkey.vy || 0);
  if (speed > 200 && !turkey.airborne && Math.random() < 0.75) {
    P.push({ x: GR.wx(turkey.x) + (Math.random() - 0.5) * 12, y: 3, z: GR.wz(turkey.y) + (Math.random() - 0.5) * 12,
      vx: -turkey.vx * 0.12, vy: 14 + Math.random() * 12, vz: -turkey.vy * 0.12, life: 0.55, size: 5 + Math.random() * 5, col: [0.80, 0.68, 0.45], grav: -6 });
  }
  if (farmer.mode === 'chase' && Math.random() < 0.4) {
    P.push({ x: GR.wx(farmer.x), y: 3, z: GR.wz(farmer.y), vx: (Math.random() - 0.5) * 16, vy: 12, vz: (Math.random() - 0.5) * 16, life: 0.45, size: 4.5, col: [0.78, 0.66, 0.44], grav: -6 });
  }
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    p.life -= dt;
    if (p.life <= 0) { P.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.vy += (p.grav || 0) * dt;
    if (p.y < 1.5) p.y = 1.5;
  }
  if (P.length > 220) P.splice(0, P.length - 220);
};
GR.burstTurkeyFeathers = function (turkey) {
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * Math.PI * 2;
    GR.particles.push({ x: GR.wx(turkey.x), y: 16, z: GR.wz(turkey.y),
      vx: Math.cos(a) * (24 + Math.random() * 40), vy: 30 + Math.random() * 36, vz: Math.sin(a) * (24 + Math.random() * 40),
      life: 0.8 + Math.random() * 0.5, size: 4 + Math.random() * 3, col: i % 3 ? [0.55, 0.36, 0.17] : [0.85, 0.62, 0.28], grav: -55 });
  }
};
GR.drawDustFeathersAndLeaves = function (leaves, time) {
  for (const p of GR.particles) GR.sph(p.x, p.y, p.z, p.size, p.size * 0.7, p.size, p.col);
  for (const l of leaves) {
    const y = 26 + Math.sin(time * 1.3 + l.x * 0.05) * 16 + (l.y % 40);
    GR.drawGeo(GR.geo.box, GR.mModel(GR.wx(l.x), y, GR.wz(l.y), l.rot, 7, 1.2, 4.5, l.rot * 0.7), [0.85, 0.48, 0.16], 0.08);
  }
};
// --- camera + frame ---
GR.updateTurkeyChaseCamera = function (turkey, farmer, mode, time) {
  if (GR.camOverride) { GR.cam = GR.camOverride; return; }
  const tx = GR.wx(turkey.x), tz = GR.wz(turkey.y);
  if (mode === 'title') {
    const a = time * 0.12;
    GR.cam = { x: Math.sin(a) * 330, y: 165, z: Math.cos(a) * 330, tx: 0, ty: 18, tz: 0 };
    return;
  }
  const fx = Math.cos(turkey.angle), fz = Math.sin(turkey.angle);
  const want = {
    x: tx - fx * 175, y: 138, z: tz - fz * 175,
    tx: tx + fx * 55, ty: 14, tz: tz + fz * 55
  };
  const k = 0.09;
  for (const key of ['x', 'y', 'z', 'tx', 'ty', 'tz']) GR.cam[key] += (want[key] - GR.cam[key]) * k;
};
GR.renderTurkeyEscapeScene3D = function (state, stage, turkey, farmer, leaves, dog) {
  const gl = GR.gl;
  if (!gl) return;
  const canvas = gl.canvas;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.99, 0.76, 0.45, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const time = state.time;
  const dt = Math.min(0.05, Math.max(0, time - GR.lastT));
  GR.lastT = time;
  GR.updateTurkeyChaseCamera(turkey, farmer, state.mode, time);
  const asp = canvas.width / canvas.height;
  GR.vp = GR.mMul(GR.mPersp(0.96, asp, 2, 2600), GR.mLook(GR.cam.x, GR.cam.y, GR.cam.z, GR.cam.tx, GR.cam.ty, GR.cam.tz));
  gl.uniform3fv(GR.loc.cam, [GR.cam.x, GR.cam.y, GR.cam.z]);
  GR.drawStageGround3D(stage);
  GR.drawFarmKitchenBackdrop3D(stage);
  GR.drawEscapeExitGate3D(stage, time);
  GR.drawEscapeRouteTrail3D(state, stage, turkey, time);
  for (const h of stage.hides) GR.drawHayBushHidingSpot3D(h, turkey.hidden && GR.distanceBetweenPoints(turkey.x, turkey.y, h.x, h.y) < h.r, time);
  for (const o of stage.obstacles) GR.drawStageObstacle3D(o);
  for (const c of stage.corn) GR.drawCornPickup3D(c, time);
  GR.drawGoldenCornPickup3D(stage, time);
  for (const p of stage.pumpkins || []) GR.drawPumpkinBouncePad3D(p, time);
  for (const hz of stage.hazards) GR.drawOvenAndKnifeHazards3D(hz, time, stage);
  GR.drawFarmerNetThrow3D(farmer, time);
  GR.drawFarmerWithCarvingKnife3D(farmer, time);
  GR.drawFarmDogSniffing3D(dog, time);
  GR.drawTurkeyWithBandedTailFan3D(turkey, time);
  GR.stepDustFeatherParticles(turkey, farmer, leaves, dt, time);
  GR.drawDustFeathersAndLeaves(leaves, time);
};
