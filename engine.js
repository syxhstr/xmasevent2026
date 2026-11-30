'use strict';
/* =====================================================================
   ENJIN: renderer WebGL low-poly + enjin bunyi (tiada library luar)
   ===================================================================== */

const M4 = {
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
    return o;
  },
  perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
    return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
  },
  lookAt(e, t) {
    let zx = e[0] - t[0], zy = e[1] - t[1], zz = e[2] - t[2];
    let l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    let xx = zz, xz = -zx;
    l = Math.hypot(xx, xz) || 1; xx /= l; xz /= l;
    const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    return new Float32Array([
      xx, yx, zx, 0,
      0, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * e[0] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1
    ]);
  },
  /* T * Ry * Rx * Rz * S */
  model(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1, sy = s, sz = s) {
    const a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx), e = Math.cos(rz), f = Math.sin(rz);
    return new Float32Array([
      (a * e + b * d * f) * s, c * f * s, (-b * e + a * d * f) * s, 0,
      (-a * f + b * d * e) * sy, c * e * sy, (b * f + a * d * e) * sy, 0,
      b * c * sz, -d * sz, a * c * sz, 0,
      x, y, z, 1
    ]);
  }
};
const IDENTITY = M4.model();

function rgb(hex) { return [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255]; }

/* ================= PEMBINA MESH ================= */
class MeshBuilder {
  constructor() { this.v = []; }
  tri(a, b, c, col, e = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const k = typeof col === 'number' ? rgb(col) : col;
    for (const p of [a, b, c]) this.v.push(p[0], p[1], p[2], nx, ny, nz, k[0], k[1], k[2], e);
  }
  quad(a, b, c, d, col, e = 0) { this.tri(a, b, c, col, e); this.tri(a, c, d, col, e); }
  /* p: 4 titik bawah (0-3) dan 4 titik atas (4-7) mengikut turutan yang sama */
  hexa(p, col, e = 0) {
    this.quad(p[0], p[3], p[2], p[1], col, e);
    this.quad(p[4], p[5], p[6], p[7], col, e);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(p[i], p[j], p[j + 4], p[i + 4], col, e); }
  }
  box(cx, cy, cz, w, h, d, col, o = {}) {
    const m = M4.model(cx, cy, cz, o.ry || 0, o.rx || 0, o.rz || 0);
    const p = [];
    for (const y of [-h / 2, h / 2]) {
      for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]) {
        p.push([m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]);
      }
    }
    this.hexa(p, col, o.e || 0);
  }
  /* Silinder / kon dari titik a ke titik b */
  cyl(a, b, r, col, o = {}) {
    const seg = o.seg || 7, r2 = o.r2 === undefined ? r : o.r2, e = o.e || 0;
    let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    const hx = Math.abs(dy) < 0.9 ? 0 : 1, hy = Math.abs(dy) < 0.9 ? 1 : 0;
    let ux = hy * dz, uy = -hx * dz, uz = hx * dy - hy * dx;
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    const vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux;
    const ring = (c, rad) => {
      const out = [];
      for (let i = 0; i < seg; i++) {
        const t = i / seg * Math.PI * 2 + (o.twist || 0), cs = Math.cos(t) * rad, sn = Math.sin(t) * rad;
        out.push([c[0] + ux * cs + vx * sn, c[1] + uy * cs + vy * sn, c[2] + uz * cs + vz * sn]);
      }
      return out;
    };
    const A = ring(a, r), B = ring(b, r2), cap = o.cap === undefined ? col : o.cap;
    for (let i = 0; i < seg; i++) {
      const j = (i + 1) % seg;
      if (r2 > 0.001) { this.quad(A[i], A[j], B[j], B[i], col, e); this.tri(b, B[i], B[j], cap, e); }
      else this.tri(A[i], A[j], b, col, e);
      if (!o.noBase) this.tri(a, A[j], A[i], cap, e);
    }
  }
  ball(c, rx, col, o = {}) {
    const ry = o.ry || rx, rz = o.rz || rx, seg = o.seg || 8, rings = o.rings || 5, e = o.e || 0;
    const pt = (i, j) => {
      const ph = j / rings * Math.PI, th = i / seg * Math.PI * 2;
      return [c[0] + Math.sin(ph) * Math.cos(th) * rx, c[1] + Math.cos(ph) * ry, c[2] + Math.sin(ph) * Math.sin(th) * rz];
    };
    for (let j = 0; j < rings; j++) {
      for (let i = 0; i < seg; i++) {
        if (j > 0) this.tri(pt(i, j), pt(i + 1, j), pt(i, j + 1), col, e);
        if (j < rings - 1) this.tri(pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1), col, e);
      }
    }
  }
}

/* ================= SHADER ================= */
const MAX_LIGHTS = 12, MAX_HOUSES = 6;

const VS_MESH = `
attribute vec3 aPos; attribute vec3 aNrm; attribute vec3 aCol; attribute float aEm;
uniform mat4 uVP; uniform mat4 uModel;
varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vE;
void main(){
  vec4 w = uModel * vec4(aPos, 1.0);
  vW = w.xyz; vN = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * aNrm; vC = aCol; vE = aEm;
  gl_Position = uVP * w;
}`;

const FS_MESH = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vE;
uniform vec3 uEye, uSky, uBounce, uSunDir, uSunCol, uFog, uTint, uIndoor;
uniform vec2 uFogRange;
uniform float uEmis, uAlpha, uFlat;
uniform vec4 uLPos[${MAX_LIGHTS}];
uniform vec4 uLCol[${MAX_LIGHTS}];
uniform vec4 uHouse[${MAX_HOUSES}];
uniform vec2 uRoof[${MAX_HOUSES}];
float hash(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.71))) * 43758.55); }
void main(){
  vec3 n = normalize(vN);
  vec3 V = uEye - vW;
  if (dot(n, V) < 0.0) n = -n;
  vec3 pr = vW + n * 0.13;
  float inside = 0.0;
  for (int i = 0; i < ${MAX_HOUSES}; i++) {
    vec4 h = uHouse[i];
    if (pr.x > h.x && pr.x < h.y && pr.z > h.z && pr.z < h.w) {
      float half_ = (h.y - h.x) * 0.5;
      float top = uRoof[i].y - (uRoof[i].y - uRoof[i].x) * abs(pr.x - (h.x + half_)) / half_;
      if (pr.y < top) inside = 1.0;
    }
  }
  vec3 light = mix(mix(uBounce, uSky, n.y * 0.5 + 0.5) + uSunCol * max(dot(n, uSunDir), 0.0),
                   uIndoor * (0.85 + 0.15 * n.y), inside);
  for (int i = 0; i < ${MAX_LIGHTS}; i++) {
    vec3 d = uLPos[i].xyz - vW;
    float dist = length(d);
    float a = clamp(1.0 - dist / max(uLPos[i].w, 0.01), 0.0, 1.0);
    a *= a;
    if (abs(uLCol[i].w - inside) > 0.5) a *= 0.12;
    light += uLCol[i].rgb * a * (max(dot(n, d / max(dist, 0.001)), 0.0) * 0.75 + 0.25);
  }
  vec3 base = vC * uTint;
  float grain = 0.945 + 0.11 * hash(floor((vW - n * 0.02) * 5.0));
  vec3 col = base * light * grain;
  col = col / (1.0 + max(col - 0.75, 0.0) * 0.55);
  float em = clamp(vE * uEmis, 0.0, 1.0);
  col = mix(col, base * 1.15, em);
  col = mix(col, base, uFlat);
  float f = smoothstep(uFogRange.x, uFogRange.y, length(V)) * (1.0 - inside * 0.85) * (1.0 - em * 0.65) * (1.0 - uFlat);
  gl_FragColor = vec4(mix(col, uFog, f), uAlpha);
}`;

const VS_SPRITE = `
attribute vec2 aUV;
uniform mat4 uVP; uniform vec3 uPos, uRight; uniform vec2 uSize; uniform float uRoll;
varying vec2 vUV; varying vec3 vW;
void main(){
  vec2 p = vec2((aUV.x - 0.5) * uSize.x, aUV.y * uSize.y);
  float c = cos(uRoll), s = sin(uRoll);
  p = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  vec3 w = uPos + uRight * p.x + vec3(0.0, p.y, 0.0);
  vUV = vec2(aUV.x, 1.0 - aUV.y); vW = w;
  gl_Position = uVP * vec4(w, 1.0);
}`;

const FS_SPRITE = `
precision mediump float;
uniform sampler2D uTex; uniform vec3 uTint, uFog, uEye; uniform vec2 uFogRange; uniform float uAlpha;
varying vec2 vUV; varying vec3 vW;
void main(){
  vec4 t = texture2D(uTex, vUV);
  if (t.a < 0.35) discard;
  float f = smoothstep(uFogRange.x, uFogRange.y, length(uEye - vW)) * 0.8;
  gl_FragColor = vec4(mix(t.rgb * uTint, uFog, f), t.a * uAlpha);
}`;

const VS_POINT = `
attribute vec3 aPos; attribute vec4 aCol; attribute float aSize;
uniform mat4 uVP; uniform float uScale;
varying vec4 vC;
void main(){
  gl_Position = uVP * vec4(aPos, 1.0);
  gl_PointSize = clamp(aSize * uScale / max(gl_Position.w, 0.1), 1.0, 48.0);
  vC = aCol;
}`;

const FS_POINT = `
precision mediump float;
varying vec4 vC;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  gl_FragColor = vec4(vC.rgb, vC.a * (1.0 - smoothstep(0.45, 1.0, d)));
}`;

/* ================= RENDERER ================= */
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL tidak disokong');
    this.gl = gl;
    this.mesh_ = this.program(VS_MESH, FS_MESH);
    this.sprite_ = this.program(VS_SPRITE, FS_SPRITE);
    this.point_ = this.program(VS_POINT, FS_POINT);
    this.quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW);
    this.pointBuf = gl.createBuffer();
    this.resize();
  }
  program(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Link: ' + gl.getProgramInfoLog(p));
    const u = {}, a = {};
    const nu = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < nu; i++) {
      const name = gl.getActiveUniform(p, i).name.replace('[0]', '');
      u[name] = gl.getUniformLocation(p, name);
    }
    const na = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES);
    for (let i = 0; i < na; i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); }
    return { p, u, a };
  }
  use(prog) {
    const gl = this.gl;
    gl.useProgram(prog.p);
    for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    for (const k in prog.a) gl.enableVertexAttribArray(prog.a[k]);
    this.current = prog;
  }
  mesh(builder) {
    const gl = this.gl, buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(builder.v), gl.STATIC_DRAW);
    return { buf, count: builder.v.length / 10 };
  }
  texture(source) {
    const gl = this.gl;
    let w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
    const k = Math.min(1, 1024 / Math.max(w, h));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
    cv.getContext('2d').drawImage(source, 0, 0, cv.width, cv.height);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { tex, aspect: w / h };
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(window.innerWidth * dpr), h = Math.round(window.innerHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
  }
  /* cam: {eye, target, fov}; env: warna & kabus; lights: senarai {p, c, r, inside} */
  begin(cam, env, lights, houses) {
    const gl = this.gl, w = this.canvas.width, h = this.canvas.height;
    gl.viewport(0, 0, w, h);
    gl.clearColor(env.fog[0], env.fog[1], env.fog[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    let fov = (cam.fov || 70) * Math.PI / 180;
    if (w / h < 1.5) fov = Math.min(1.75, 2 * Math.atan(Math.tan(fov / 2) * 1.5 / Math.max(w / h, 0.6)));
    this.proj = M4.perspective(fov, w / h, 0.08, 160);
    this.vp = M4.mul(this.proj, M4.lookAt(cam.eye, cam.target));
    this.eye = cam.eye; this.env = env;
    const dx = cam.target[0] - cam.eye[0], dz = cam.target[2] - cam.eye[2], l = Math.hypot(dx, dz) || 1;
    this.right = [-dz / l, 0, dx / l];
    this.pointScale = h / (2 * Math.tan(fov / 2));

    const sorted = lights.map((L) => ({ L, s: Math.hypot(L.p[0] - cam.eye[0], L.p[2] - cam.eye[2]) - L.r }))
      .sort((a, b) => a.s - b.s);
    this.lp = new Float32Array(MAX_LIGHTS * 4); this.lc = new Float32Array(MAX_LIGHTS * 4);
    sorted.slice(0, MAX_LIGHTS).forEach(({ L }, i) => {
      this.lp.set([L.p[0], L.p[1], L.p[2], L.r], i * 4);
      this.lc.set([L.c[0], L.c[1], L.c[2], L.inside ? 1 : 0], i * 4);
    });
    this.hs = new Float32Array(MAX_HOUSES * 4); this.hr = new Float32Array(MAX_HOUSES * 2);
    houses.forEach((q, i) => { this.hs.set([q.x0, q.x1, q.z0, q.z1], i * 4); this.hr.set([q.wall, q.ridge], i * 2); });
    this.meshSetup(this.vp);
  }
  meshSetup(vp) {
    const gl = this.gl, P = this.mesh_, e = this.env;
    this.use(P);
    gl.uniformMatrix4fv(P.u.uVP, false, vp);
    gl.uniform3fv(P.u.uEye, this.eye);
    gl.uniform3fv(P.u.uSky, e.sky); gl.uniform3fv(P.u.uBounce, e.bounce);
    gl.uniform3fv(P.u.uSunDir, e.sunDir); gl.uniform3fv(P.u.uSunCol, e.sun);
    gl.uniform3fv(P.u.uFog, e.fog); gl.uniform2fv(P.u.uFogRange, e.range);
    gl.uniform3fv(P.u.uIndoor, e.indoor);
    gl.uniform4fv(P.u.uLPos, this.lp); gl.uniform4fv(P.u.uLCol, this.lc);
    gl.uniform4fv(P.u.uHouse, this.hs); gl.uniform2fv(P.u.uRoof, this.hr);
  }
  draw(mesh, model = IDENTITY, o = {}) {
    const gl = this.gl;
    if (this.current !== this.mesh_) this.use(this.mesh_);
    const P = this.mesh_;
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf);
    gl.vertexAttribPointer(P.a.aPos, 3, gl.FLOAT, false, 40, 0);
    gl.vertexAttribPointer(P.a.aNrm, 3, gl.FLOAT, false, 40, 12);
    gl.vertexAttribPointer(P.a.aCol, 3, gl.FLOAT, false, 40, 24);
    gl.vertexAttribPointer(P.a.aEm, 1, gl.FLOAT, false, 40, 36);
    gl.uniformMatrix4fv(P.u.uModel, false, model);
    gl.uniform3fv(P.u.uTint, o.tint || [1, 1, 1]);
    gl.uniform1f(P.u.uEmis, o.emis === undefined ? 1 : o.emis);
    gl.uniform1f(P.u.uFlat, o.flat || 0);
    const alpha = o.alpha === undefined ? 1 : o.alpha;
    gl.uniform1f(P.u.uAlpha, alpha);
    if (alpha < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); }
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    if (alpha < 1) { gl.disable(gl.BLEND); gl.depthMask(true); }
  }
  sprite(t, pos, height, o = {}) {
    const gl = this.gl, P = this.sprite_, e = this.env;
    this.use(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.vertexAttribPointer(P.a.aUV, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniform1i(P.u.uTex, 0);
    gl.uniformMatrix4fv(P.u.uVP, false, this.vp);
    gl.uniform3fv(P.u.uPos, pos); gl.uniform3fv(P.u.uRight, this.right);
    const w = Math.min(height * t.aspect, height * 1.5);
    gl.uniform2f(P.u.uSize, w * (o.sx || 1), (w / t.aspect) * (o.sy || 1));
    gl.uniform1f(P.u.uRoll, o.roll || 0);
    gl.uniform3fv(P.u.uTint, o.tint || [1, 1, 1]);
    gl.uniform3fv(P.u.uFog, e.fog); gl.uniform3fv(P.u.uEye, this.eye); gl.uniform2fv(P.u.uFogRange, e.range);
    gl.uniform1f(P.u.uAlpha, 1);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disable(gl.BLEND);
  }
  /* data: [x,y,z,r,g,b,a,size] x count */
  points(data, count, additive) {
    if (!count) return;
    const gl = this.gl, P = this.point_;
    this.use(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pointBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * 8), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(P.a.aPos, 3, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(P.a.aCol, 4, gl.FLOAT, false, 32, 12);
    gl.vertexAttribPointer(P.a.aSize, 1, gl.FLOAT, false, 32, 28);
    gl.uniformMatrix4fv(P.u.uVP, false, this.vp);
    gl.uniform1f(P.u.uScale, this.pointScale);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.disable(gl.BLEND); gl.depthMask(true);
  }
  /* Item yang dipegang: dilukis dalam ruang kamera, sentiasa di hadapan */
  beginViewModel() {
    this.gl.clear(this.gl.DEPTH_BUFFER_BIT);
    const eye = this.eye;
    this.eye = [0, 0, 0];
    this.meshSetup(this.proj);
    const P = this.mesh_, gl = this.gl;
    gl.uniform4fv(P.u.uLPos, new Float32Array(MAX_LIGHTS * 4));
    gl.uniform4fv(P.u.uHouse, new Float32Array(MAX_HOUSES * 4));
    gl.uniform3f(P.u.uSky, 0.95, 0.92, 0.9); gl.uniform3f(P.u.uBounce, 0.5, 0.45, 0.4);
    gl.uniform3f(P.u.uSunDir, 0.4, 0.8, 0.45); gl.uniform3f(P.u.uSunCol, 0.35, 0.3, 0.25);
    gl.uniform2f(P.u.uFogRange, 100, 200);
    this.eye = eye;
  }
}

/* ================= BUNYI (SEMUA DIJANA SENDIRI) ================= */
const NOTE = (() => {
  const m = {}, names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  for (let o = 1; o < 8; o++) names.forEach((n, i) => { m[n + o] = 440 * Math.pow(2, ((o + 1) * 12 + i - 69) / 12); });
  return m;
})();

/* Melodi domain awam: Silent Night (1818) & Jingle Bells (1857) */
const SONGS = {
  silent: { bpm: 84, wave: 'sine', vol: 0.11, notes:
    'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 ' +
    'A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 ' +
    'D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:5' },
  jingle: { bpm: 190, wave: 'triangle', vol: 0.13, notes:
    'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 ' +
    'E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 ' +
    'F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4' },
  chase: { bpm: 230, wave: 'sawtooth', vol: 0.045, bass: true, notes:
    'D#4:1 D#4:1 D#4:2 D#4:1 D#4:1 D#4:2 D#4:1 F#4:1 B3:1.5 C#4:.5 D#4:4 E4:1 E4:1 E4:1.5 E4:.5 E4:1 D#4:1 D#4:1 D#4:.5 D#4:.5 F#4:1 F#4:1 E4:1 C#4:1 C4:4' }
};

const Sound = {
  ctx: null, master: null, muted: false, song: null, songName: null, loops: {},
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { return; }
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 2;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.loops.wind = this.noiseLoop('bandpass', 420, 0.7);
    this.loops.fire = this.noiseLoop('lowpass', 520, 0.6);
    this.musicTimer = setInterval(() => this.tickMusic(), 60);
  },
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.9; },
  noiseLoop(type, freq, q) {
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(this.master); s.start();
    return { f, g };
  },
  setLoop(name, vol, freq) {
    const l = this.loops[name];
    if (!l) return;
    l.g.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.2);
    if (freq) l.f.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.4);
  },
  tone(freq, dur, o = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + (o.at || 0), osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + dur);
    const v = o.vol === undefined ? 0.15 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.master); osc.start(t); osc.stop(t + dur + 0.05);
  },
  noise(dur, o = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + (o.at || 0), s = this.ctx.createBufferSource();
    const f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noiseBuf;
    f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.freq || 800, t); f.Q.value = o.q || 0.8;
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(o.vol || 0.2, 0.0002), t + (o.attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  stepSnow() { this.noise(0.14, { type: 'bandpass', freq: 1500 + Math.random() * 600, q: 0.9, vol: 0.09 }); },
  stepWood() { this.noise(0.08, { freq: 380, vol: 0.2 }); this.tone(95 + Math.random() * 25, 0.09, { vol: 0.07 }); },
  ui() { this.tone(660, 0.07, { type: 'triangle', vol: 0.1, to: 440 }); },
  pickup() { [660, 880, 1320].forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', vol: 0.12, at: i * 0.06 })); },
  drop() { this.noise(0.18, { freq: 300, vol: 0.25 }); },
  deny() { this.tone(180, 0.16, { type: 'square', vol: 0.06 }); this.tone(140, 0.2, { type: 'square', vol: 0.06, at: 0.1 }); },
  unlock() { this.noise(0.05, { type: 'highpass', freq: 2500, vol: 0.25 }); this.noise(0.05, { type: 'highpass', freq: 1800, vol: 0.3, at: 0.13 }); },
  creak() { this.tone(130, 0.9, { type: 'sawtooth', vol: 0.05, to: 240, at: 0.15 }); this.tone(137, 0.8, { type: 'sawtooth', vol: 0.035, to: 205, at: 0.2 }); },
  slam() { this.noise(0.5, { freq: 700, to: 80, vol: 0.7 }); this.tone(80, 0.45, { vol: 0.45, to: 35 }); },
  smash() { for (let i = 0; i < 5; i++) { this.noise(0.16, { type: 'bandpass', freq: 500 + Math.random() * 900, vol: 0.4, at: i * 0.07 }); } this.tone(110, 0.25, { vol: 0.3, to: 50 }); },
  shovel() { for (let i = 0; i < 3; i++) this.noise(0.3, { type: 'bandpass', freq: 2400, to: 700, vol: 0.22, at: i * 0.34 }); },
  place(n) { const s = [523, 587, 659, 784, 880, 1047][n % 6]; [1, 1.25, 1.5, 2].forEach((k, i) => this.tone(s * k, 0.5, { type: 'triangle', vol: 0.12, at: i * 0.09 })); this.jingle(0.12); },
  whoosh() { this.noise(0.25, { type: 'bandpass', freq: 600, to: 2200, vol: 0.2 }); },
  splat() { this.noise(0.22, { freq: 1600, to: 200, vol: 0.4 }); },
  stun() { this.tone(520, 0.7, { type: 'square', vol: 0.07, to: 90 }); },
  jingle(vol = 0.08, at = 0) { for (let i = 0; i < 5; i++) { this.noise(0.09, { type: 'bandpass', freq: 5200 + Math.random() * 2200, q: 9, vol: vol * 2.2, at: at + i * 0.028 }); this.tone(2600 + Math.random() * 900, 0.12, { vol: vol * 0.25, at: at + i * 0.03 }); } },
  bell() { [392, 523, 785, 1046, 1568].forEach((f, i) => this.tone(f, 3.2 - i * 0.4, { vol: 0.22 / (i + 1) })); },
  sting() { [98, 104, 147].forEach((f) => this.tone(f, 1.8, { type: 'sawtooth', vol: 0.12, to: f * 0.8, attack: 0.08 })); this.noise(1.2, { freq: 300, to: 60, vol: 0.25 }); },
  alert() { this.tone(300, 0.5, { type: 'sawtooth', vol: 0.16, to: 920 }); this.tone(311, 0.5, { type: 'square', vol: 0.07, to: 940 }); },
  jumpscare() {
    this.noise(1.3, { type: 'bandpass', freq: 1100, to: 200, vol: 0.9 });
    [220, 233, 466, 740].forEach((f) => this.tone(f, 1.3, { type: 'sawtooth', vol: 0.2, to: f * 0.45 }));
  },
  heartbeat() { this.tone(62, 0.16, { vol: 0.4, to: 40 }); this.tone(55, 0.18, { vol: 0.3, to: 38, at: 0.19 }); },
  blip(pitch) { this.tone(pitch * (0.94 + Math.random() * 0.12), 0.05, { type: 'triangle', vol: 0.055 }); },
  confetti() { for (let i = 0; i < 8; i++) this.noise(0.07, { type: 'highpass', freq: 2000, vol: 0.18, at: i * 0.05 + Math.random() * 0.04 }); this.pickup(); },
  crackle(vol) { this.noise(0.025, { type: 'highpass', freq: 1500 + Math.random() * 2500, vol }); },
  music(name) {
    if (this.songName === name) return;
    this.songName = name; this.song = null;
    if (!name || !this.ctx) return;
    const s = SONGS[name];
    this.song = { s, i: 0, next: this.ctx.currentTime + 0.1, list: s.notes.trim().split(/\s+/).map((n) => n.split(':')) };
  },
  tickMusic() {
    if (this.songName && !this.song && this.ctx) { const n = this.songName; this.songName = null; this.music(n); }
    const m = this.song;
    if (!m || this.ctx.state !== 'running') return;
    if (m.next < this.ctx.currentTime - 0.5) m.next = this.ctx.currentTime;
    while (m.next < this.ctx.currentTime + 0.2) {
      const [name, beats] = m.list[m.i % m.list.length];
      const dur = parseFloat(beats) * 60 / m.s.bpm, at = Math.max(0, m.next - this.ctx.currentTime), f = NOTE[name];
      this.tone(f, dur * 1.6, { type: m.s.wave, vol: m.s.vol, at });
      this.tone(f * 2, dur * 0.9, { vol: m.s.vol * 0.3, at });
      if (m.s.bass) { this.tone(f / 4, 0.14, { type: 'square', vol: 0.06, at }); this.noise(0.05, { type: 'highpass', freq: 6000, vol: 0.07, at: at + dur / 2 }); }
      m.next += dur;
      m.i++;
      if (m.i % m.list.length === 0) m.next += 1.2;
    }
  }
};
