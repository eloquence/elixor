// Orthographic software renderer with a depth buffer. Large graphs use
// subpixel-scale sites and fine bonds. Zoom in to see the individual sites.
function renderer(canvas, onPick) {
  const ctx = canvas.getContext('2d');
  let w, h, dpi, frame, depth, camera, drag, state, projected, pending, bound;
  let yaw = 0, pitch = 0, mask;
  function fit() {
    camera = { yaw, pitch, zoom: 1, x: 0, y: 0 };
    request();
  }
  // Avoid opening a flat or elongated object edge-on. Choose the camera
  // that exposes the largest projected covariance ellipse.
  function orient(x) {
    let best = -1;
    for (let a = 0; a < 12; a++) for (let b = -5; b <= 5; b++) {
      const u = a * Math.PI / 12, v = b * Math.PI / 10;
      const ca = Math.cos(u), sa = Math.sin(u), cb = Math.cos(v), sb = Math.sin(v);
      let sumX = 0, sumY = 0, xx = 0, yy = 0, xy = 0, n = 0;
      const stride = 3 * Math.ceil(x.length / 3000);
      for (let i = 0; i < x.length; i += stride) {
        const px = ca*x[i] + sa*x[i+2];
        const py = cb*x[i+1] - sb*(ca*x[i+2] - sa*x[i]);
        sumX += px; sumY += py;
        xx += px*px; yy += py*py; xy += px*py;
        n++;
      }
      const area = (n*xx - sumX**2)*(n*yy - sumY**2) - (n*xy - sumX*sumY)**2;
      if (area > best) { best = area; yaw = u; pitch = v; }
    }
    fit();
  }
  function resize() {
    dpi = Math.min(2, Math.max(1.5, devicePixelRatio));
    w = canvas.width = Math.round(canvas.clientWidth * dpi);
    h = canvas.height = Math.round(canvas.clientHeight * dpi);
    frame = ctx.createImageData(w, h);
    depth = new Float32Array(w * h);
    mask = new Uint8Array(w * h);
    request();
  }
  function request() {
    if (!pending) pending = requestAnimationFrame(paint);
  }
  function project() {
    const { xyz } = state;
    const { pitch, yaw, zoom, x, y } = camera;
    const ca = Math.cos(yaw), sa = Math.sin(yaw), cb = Math.cos(pitch), sb = Math.sin(pitch);
    const scale = 0.447 * Math.min(w, h) * zoom / bound;
    if (projected?.length !== xyz.length) projected = new Float32Array(xyz.length);
    for (let i = 0; i < xyz.length; i += 3) {
      const px = xyz[i], py = xyz[i+1], pz = xyz[i+2];
      const z = -sa * px + ca * pz;
      projected[i] = w/2 + x + scale * (ca * px + sa * pz);
      projected[i+1] = h/2 + y + scale * (cb * py - sb * z);
      projected[i+2] = sb * py + cb * z;
    }
  }
  const colors = [[96,235,203], [134,157,255], [255,170,100]];
  const palette = Array.from({length: 256}, (_, i) => {
    const t = i / 255;
    return [87 + t * 153, 226 - 102 * Math.sin(t * 2.2), 191 + 64 * Math.sin(t * 2.8)];
  });
  function pixel(x, y, z, c, light) {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = x + w * y;
    if (z < depth[p]) return;
    depth[p] = z;
    const a = 4 * p, f = light * Math.max(0.35, 0.88 + 0.36 * z);
    frame.data[a] = f * c[0];
    frame.data[a+1] = f * c[1];
    frame.data[a+2] = f * c[2];
    frame.data[a+3] = 255;
  }
  // All drawing styles use the same projected sites and depth buffer.
  const ink = [210,235,247];
  function stroke(x, y, z, X, Y, Z, c, light, width) {
    if ((x < -width && X < -width) || (x >= w+width && X >= w+width) ||
        (y < -width && Y < -width) || (y >= h+width && Y >= h+width)) return;
    const dx = X-x, dy = Y-y, dz = Z-z;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    const half = Math.floor(width / 2);
    for (let l = 0; l <= n; l++) {
      const t = l/n;
      const px = Math.round(x + dx*t), py = Math.round(y + dy*t);
      const pz = z + dz*t;
      pixel(px, py, pz, c, light);
      for (let k = 1; k <= half; k++) {
        const u = horizontal ? 0 : k, v = horizontal ? k : 0;
        pixel(px+u, py+v, pz, c, light*0.79);
        pixel(px-u, py-v, pz, c, light*0.79);
      }
    }
  }

  // Local coordinates are the three projected midpoints at a site.
  // A missing neighbor brings that endpoint back to the site itself.
  const mid = new Float64Array(9);
  function facet(c) {
    const x = mid[0], y = mid[1], z = mid[2];
    const ux = mid[3]-x, uy = mid[4]-y, uz = mid[5]-z;
    const vx = mid[6]-x, vy = mid[7]-y, vz = mid[8]-z;
    const det = ux*vy - uy*vx;
    if (Math.abs(det) < 0.5) return;
    const minX = Math.max(0, Math.ceil(Math.min(x, mid[3], mid[6])));
    const maxX = Math.min(w-1, Math.floor(Math.max(x, mid[3], mid[6])));
    const minY = Math.max(0, Math.ceil(Math.min(y, mid[4], mid[7])));
    const maxY = Math.min(h-1, Math.floor(Math.max(y, mid[4], mid[7])));
    const light = 0.44 + 0.51 * Math.min(1, 2*Math.abs(det) /
      (ux*ux + uy*uy + vx*vx + vy*vy));
    for (let j = minY; j <= maxY; j++) for (let i = minX; i <= maxX; i++) {
      const u = ((i-x)*vy - (j-y)*vx)/det;
      const v = ((j-y)*ux - (i-x)*uy)/det;
      if (u >= 0 && v >= 0 && u+v <= 1) pixel(i, j, z+u*uz+v*vz, c, light);
    }
  }

  function curves(pos, tint, width) {
    const {graph, color, distance, radius, style, closed, routes, omit} = state;
    const {adj} = graph;
    const tiles = style === 'facets';
    for (let i = 0; i < graph.size; i++) {
      const a = i*3, x = pos[a], y = pos[a+1], z = pos[a+2];
      const lit = distance[i] <= radius;
      const base = tint(i);
      let complete = true;
      for (let k = 0; k < 3; k++) {
        const j = adj[a+k];
        if (j < 0) complete = false;
        const b = j < 0 ? a : 3*j;
        mid[3*k] = (x + pos[b])/2;
        mid[3*k+1] = (y + pos[b+1])/2;
        mid[3*k+2] = lit ? (z + pos[b+2])/2 : -2;
      }
      if (tiles) {
        if (complete && lit) facet(base);
        for (let k = 0; k < 3; k++) {
          const u = k*3, v = (u+3)%9;
          const c = color === 'pair' ? colors[k] : base;
          const sx = complete ? mid[v] : x, sy = complete ? mid[v+1] : y;
          const sz = complete ? mid[v+2] : lit ? z : -2;
          const mx = (sx+mid[u])/2, my = (sy+mid[u+1])/2, mz = (sz+mid[u+2])/2;
          stroke(mid[u], mid[u+1], mid[u+2], mx, my, mz, c, lit ? 1.18 : 0.42, 1);
          const other = complete && color === 'pair' ? colors[(k+1)%3] : c;
          stroke(mx, my, mz, sx, sy, sz, other, lit ? 1.18 : 0.42, 1);
        }
        continue;
      }
      for (let k = 0; k < 3; k++) {
        if (style === 'strand' && k !== omit) continue;
        if (closed && !routes[k].closed[i]) continue;
        const u = (k+1)%3, v = (k+2)%3;
        const A = 3*u, B = 3*v;
        let px = mid[A], py = mid[A+1], pz = mid[A+2];
        // Subdivision changes only the smoothness of a quadratic turn.
        const span = Math.abs(x-px)+Math.abs(y-py)+Math.abs(x-mid[B])+Math.abs(y-mid[B+1]);
        const steps = 2 * Math.min(16, 1 + Math.floor(span/12));
        for (let j = 1; j <= steps; j++) {
          const t = j/steps, s = 1-t;
          const X = s*s*mid[A] + 2*s*t*x + t*t*mid[B];
          const Y = s*s*mid[A+1] + 2*s*t*y + t*t*mid[B+1];
          const Z = lit ? s*s*mid[A+2] + 2*s*t*z + t*t*mid[B+2] : -2;
          const c = color !== 'pair' ? base : style === 'weave' ? colors[k] : colors[j <= steps/2 ? u : v];
          stroke(px, py, pz, X, Y, Z, c, lit ? 1.12 : 0.42, width);
          px = X; py = Y; pz = Z;
        }
      }
    }
  }

  function binary(pos) {
    const { edges, routes, omit, distance, radius, max } = state;
    parityMask(edges, pos, routes[omit].closed, omit, w, h, mask);
    const pixels = new Uint32Array(frame.data.buffer);
    pixels.fill(0xffffffff);
    for (let i = 0; i < mask.length; i++) {
      if (mask[i]) frame.data[4*i] = frame.data[4*i+1] = frame.data[4*i+2] = 0;
    }
    if (radius === max) return;
    for (let i = 0; i < distance.length; i++) {
      if (distance[i] > radius) continue;
      const x = Math.round(pos[3*i]), y = Math.round(pos[3*i+1]);
      const c = distance[i] === radius ? colors[2] : colors[1];
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++)
        pixel(x+j, y+k, 0, c, 1);
    }
  }
  function paint() {
    pending = 0;
    if (!state) return;
    const { graph, edges, origin, distance, radius, max, color, style } = state;
    depth.fill(-Infinity);
    frame.data.fill(0);
    project();
    const pos = projected;
    if (style === 'parity') {
      binary(pos);
      ctx.putImageData(frame, 0, 0);
      return;
    }
    const r = Math.min(10, (color === 'pair' ? 45 : 116) / Math.sqrt(graph.size) * Math.pow(camera.zoom, 0.72)) * dpi;
    const cut = (i) => graph.adj[3*i] < 0 || graph.adj[3*i+1] < 0 || graph.adj[3*i+2] < 0;
    const tint = i => {
      if (distance[i] === radius && radius < max) return colors[2];
      if (color === 'cut') return colors[cut(i) ? 2 : 0];
      if (color !== 'distance') return ink;
      return palette[Math.floor(255 * distance[i] / max)];
    };
    const width = Math.max(1, Math.min(5, r * (style === 'weave' ? 0.4 : 0.84)));
    if (style === 'wire' || style === 'beads') {
      for (let e = 0; e < edges.u.length; e++) {
        const i = edges.u[e], j = edges.v[e], a = i*3, b = j*3;
        const lit = Math.max(distance[i], distance[j]) <= radius;
        const c = color === 'pair' ? colors[edges.kind[e]] : tint(i);
        const z = lit ? pos[a+2] : -2, Z = lit ? pos[b+2] : -2;
        if (color === 'cut' && cut(i) !== cut(j)) {
          const x = (pos[a]+pos[b])/2, y = (pos[a+1]+pos[b+1])/2;
          stroke(pos[a],pos[a+1],z,x,y,(z+Z)/2,c,lit ? 1.1 : 0.42,width);
          stroke(x,y,(z+Z)/2,pos[b],pos[b+1],Z,tint(j),lit ? 1.1 : 0.42,width);
        } else {
          stroke(pos[a],pos[a+1],z,pos[b],pos[b+1],Z,c,lit ? 1.1 : 0.42,width);
        }
      }
    } else curves(pos, tint, width);
    const size = Math.max(1, Math.round(r));
    if (style === 'beads') for (let i = 0; i < graph.size; i++) {
      if (distance[i] > radius) continue;
      const a = 3*i, x = Math.round(pos[a]), y = Math.round(pos[a+1]), z = pos[a+2];
      const c = distance[i] === radius && radius < max ? colors[2] : tint(i);
      if (r < 0.95) { pixel(x, y, z + 0.001, c, 1.2); continue; }
      for (let u = -size; u <= size; u++) for (let v = -size; v <= size; v++) {
        const f = 1 - (u*u + v*v)/(r*r);
        if (f < 0) continue;
        const nz = Math.sqrt(f);
        const light = 0.48 + 0.65*nz - 0.29*(u+v)/r;
        pixel(x+u, y+v, z+0.001+0.008*nz, c, light);
      }
    }
    ctx.putImageData(frame, 0, 0);
    if (origin == null) return;
    const x = pos[3*origin], y = pos[3*origin+1];
    ctx.beginPath();
    ctx.arc(x, y, style === 'beads' ? Math.max(r+4*dpi, 6*dpi) : 6*dpi, 0, 2*Math.PI);
    ctx.strokeStyle = '#ffcb81';
    ctx.lineWidth = 1.5*dpi;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 2*dpi, 0, 2*Math.PI);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }
  function zoom(factor, x = 0, y = 0) {
    const z = Math.max(0.2, Math.min(60, camera.zoom * factor));
    camera.x = x + (camera.x - x) * z / camera.zoom;
    camera.y = y + (camera.y - y) * z / camera.zoom;
    camera.zoom = z;
    request();
  }
  canvas.onwheel = e => {
    e.preventDefault();
    zoom(Math.exp(-0.002 * e.deltaY), e.offsetX*dpi - w/2, e.offsetY*dpi - h/2);
  };
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, pan: e.shiftKey, from: { ...camera } };
  };
  canvas.onpointermove = e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.pan) {
      camera.x = drag.from.x + dx*dpi;
      camera.y = drag.from.y + dy*dpi;
    } else {
      camera.yaw = drag.from.yaw + dx*0.009;
      camera.pitch = drag.from.pitch - dy*0.009;
    }
    request();
  };
  canvas.onpointercancel = () => { drag = null; };
  canvas.onpointerup = e => {
    if (!drag) return;
    const moved = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    drag = null;
    if (!onPick || moved > 4 || !projected || projected.length !== state.xyz.length) return;
    let best = (22*dpi)**2, site = -1;
    for (let i = 0; i < projected.length; i += 3) {
      const d = (projected[i]-e.offsetX*dpi)**2 + (projected[i+1]-e.offsetY*dpi)**2;
      if (d < best) { best = d; site = i/3; }
    }
    if (site >= 0) onPick(site);
  };
  fit();
  resize();
  new ResizeObserver(resize).observe(canvas);
  function show(s) {
    if (state?.xyz !== s.xyz) {
      const x = s.xyz;
      let max = 0;
      for (let i = 0; i < x.length; i += 3)
        max = Math.max(max, x[i]**2 + x[i+1]**2 + x[i+2]**2);
      bound = Math.sqrt(max) || 1;
      orient(x);
    }
    state = s;
    request();
  }
  return { fit, zoom, show,
    turn: angle => { if (!drag) camera.yaw += angle; request(); } };
}
