function createDepthRenderer() {
  // ---- drawing ----
  // How large to draw: the molecule turning about its vertical axis stays inside these reaches.
  function fitScale(m, W, H, pitch) {
    if (!m.reach) {
      let h = 0, y = 0;
      for (let j = 0; j < m.k; j++) { h = Math.max(h, Math.hypot(m.p[3 * j], m.p[3 * j + 2])); y = Math.max(y, Math.abs(m.p[3 * j + 1])); }
      m.reach = [h || 1, y || 1, Math.hypot(h, y) || 1];
    }
    return pitch ? 0.45 * Math.min(W, H) / m.reach[2] : Math.min(0.45 * W / m.reach[0], 0.42 * H / m.reach[1]);
  }
  // Give every molecule about the same ink: opacity from the length of line drawn per unit of area.
  function opacity(m, W, H, yaw, pitch, sc, width, share) {
    const { p, u, v } = m, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    let ink = 0;
    for (let e = 0; e < u.length; e++) {
      const a = 3 * u[e], b = 3 * v[e], dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
      const x1 = cy * dx + sy * dz, z1 = -sy * dx + cy * dz, y1 = cp * dy - sp * z1;
      ink += Math.hypot(x1, y1);
    }
    return Math.min(0.95, Math.max(0.12, share * W * H / (ink * sc * width + 1)));
  }
  // WebGL: the molecule's sites and bonds go to the GPU once; turning it is a matter of two angles.
  const VS = `#version 300 es
  in vec3 p; in float d;
  uniform vec2 rot, tilt, scale;
  out float vd; out float vnear;
  void main() {
    float x1 = rot.x * p.x + rot.y * p.z, z1 = -rot.y * p.x + rot.x * p.z;
    float y1 = tilt.x * p.y - tilt.y * z1, z2 = tilt.y * p.y + tilt.x * z1;
    gl_Position = vec4(x1 * scale.x, y1 * scale.y, -0.5 * z2, 1.0);
    vd = d; vnear = clamp((z2 + 1.0) / 2.0, 0.0, 1.0);
  }`;
  const FS = `#version 300 es
  precision highp float;
  in float vd; in float vnear;
  uniform float base;
  out vec4 o;
  vec3 hsl(float h, float s, float l) {
    vec3 k = mod(vec3(0.0, 8.0, 4.0) + h / 30.0, 12.0);
    return l - s * min(l, 1.0 - l) * max(vec3(-1.0), min(min(k - 3.0, 9.0 - k), vec3(1.0)));
  }
  void main() {
    o = vec4(hsl(205.0 - 175.0 * vd, (70.0 + 15.0 * vd) / 100.0, (62.0 + 6.0 * vd) / 100.0), base * (0.35 + 0.65 * vnear));
  }`;
  function renderer(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: true });
    if (!gl) return null;
    const prog = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
      gl.attachShader(prog, s);
    }
    gl.bindAttribLocation(prog, 0, 'p'); gl.bindAttribLocation(prog, 1, 'd');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return null; }
    const U = Object.fromEntries(['rot', 'tilt', 'scale', 'base'].map(n => [n, gl.getUniformLocation(prog, n)]));
    return {
      canvas,
      load(m) {
        if (!m.lines) { m.lines = new Uint32Array(2 * m.u.length); for (let e = 0; e < m.u.length; e++) { m.lines[2 * e] = m.u[e]; m.lines[2 * e + 1] = m.v[e]; } }
        const vao = gl.createVertexArray(), bufs = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, bufs[0]); gl.bufferData(gl.ARRAY_BUFFER, m.p, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, bufs[1]); gl.bufferData(gl.ARRAY_BUFFER, m.d, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[2]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.lines, gl.STATIC_DRAW);
        gl.bindVertexArray(null);
        return { vao, bufs, count: m.lines.length };
      },
      free(o) { if (!o) return; gl.deleteVertexArray(o.vao); for (const b of o.bufs) gl.deleteBuffer(b); },
      draw(o, W, H, yaw, pitch, sc, base) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);
        gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform2f(U.rot, Math.cos(yaw), Math.sin(yaw));
        gl.uniform2f(U.tilt, Math.cos(pitch), Math.sin(pitch));
        gl.uniform2f(U.scale, 2 * sc / W, 2 * sc / H);
        gl.uniform1f(U.base, base);
        gl.bindVertexArray(o.vao);
        gl.drawElements(gl.LINES, o.count, gl.UNSIGNED_INT, 0);
        gl.bindVertexArray(null);
      },
    };
  }
  // Thumbnails are drawn once by one shared WebGL canvas and copied, so the grid needs no context per cell.
  const shared = renderer(document.createElement('canvas'));
  function sizeTo(cv) {
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    return [W, H, dpr];
  }
  function thumb(c) {
    c.stale = !c.cv.clientWidth;                     // hidden: draw it when it is shown
    if (c.stale) return;
    if (!shared) return draw(c.cv, c.mol, 0, 0, 1, true);
    const [W, H, dpr] = sizeTo(c.cv), m = c.mol, sc = fitScale(m, W, H, 0);
    shared.canvas.width = c.cv.width; shared.canvas.height = c.cv.height;
    const o = shared.load(m);
    shared.draw(o, W, H, 0, 0, sc, opacity(m, W, H, 0, 0, sc, 1 / dpr, 0.45));
    shared.free(o);
    const g = c.cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.cv.width, c.cv.height);
    g.drawImage(shared.canvas, 0, 0);
  }

  // Canvas 2D, where WebGL 2 is not available: orthographic, far to near, coloured by distance along the bonds.
  const COLORS = 10, DEPTHS = 5;
  const tint = (t, a) => `hsla(${205 - 175 * t},${70 + 15 * t}%,${62 + 6 * t}%,${a})`;
  function draw(cv, m, yaw, pitch, zoom, thumb) {
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const { p, u, v, d, k } = m, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    if (!m.reach) {
      let h = 0, y = 0;
      for (let j = 0; j < k; j++) { h = Math.max(h, Math.hypot(p[3 * j], p[3 * j + 2])); y = Math.max(y, Math.abs(p[3 * j + 1])); }
      m.reach = [h || 1, y || 1, Math.hypot(h, y) || 1];
    }
    const fit = pitch ? 0.45 * Math.min(W, H) / m.reach[2] : Math.min(0.45 * W / m.reach[0], 0.42 * H / m.reach[1]);
    const sc = fit * zoom, X = new Float32Array(k), Y = new Float32Array(k), Z = new Float32Array(k);
    for (let j = 0; j < k; j++) {
      const x = p[3 * j], y = p[3 * j + 1], z = p[3 * j + 2];
      const x1 = cy * x + sy * z, z1 = -sy * x + cy * z, y1 = cp * y - sp * z1, z2 = sp * y + cp * z1;
      X[j] = W / 2 + sc * x1; Y[j] = H / 2 - sc * y1; Z[j] = z2;
    }
    const buckets = Array.from({ length: COLORS * DEPTHS }, () => []);
    for (let e = 0; e < u.length; e++) {
      const a = u[e], b = v[e];
      const t = Math.min(COLORS - 1, ((d[a] + d[b]) / 2 * COLORS) | 0);
      const z = Math.min(DEPTHS - 1, Math.max(0, (((Z[a] + Z[b]) / 2 + 1) / 2 * DEPTHS) | 0));
      buckets[z * COLORS + t].push(a, b);
    }
    // Give every molecule about the same ink: opacity from the length of line drawn per unit of area.
    let ink = 0;
    for (let e = 0; e < u.length; e++) ink += Math.hypot(X[v[e]] - X[u[e]], Y[v[e]] - Y[u[e]]);
    const width = thumb ? 0.8 : 1.3, base = Math.min(0.95, Math.max(0.12, (thumb ? 0.45 : 0.4) * W * H / (ink / zoom * width + 1)) * zoom);   // as for WebGL: opacity goes as zoom
    g.lineCap = 'round';
    for (let z = 0; z < DEPTHS; z++) {                 // the far side first, fainter
      const near = (z + 1) / DEPTHS;
      g.lineWidth = width * (0.5 + 0.5 * near);
      for (let t = 0; t < COLORS; t++) {
        const seg = buckets[z * COLORS + t];
        if (!seg.length) continue;
        g.strokeStyle = tint(t / (COLORS - 1), base * (0.35 + 0.65 * near));
        g.beginPath();
        for (let i = 0; i < seg.length; i += 2) { g.moveTo(X[seg[i]], Y[seg[i]]); g.lineTo(X[seg[i + 1]], Y[seg[i + 1]]); }
        g.stroke();
      }
    }
  }
  return { thumb, renderer, draw, sizeTo, fitScale, opacity };
}
