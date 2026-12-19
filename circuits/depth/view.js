const $ = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
const number = (k) => (/^\d{1,6}$/.test(query.get(k)) ? Number(query.get(k)) : 0);
const t = /^-?\d{1,120}$/.test(query.get('t')) ? BigInt(query.get('t')) : 0n;
const level = number('level'),
  data = survey(t, level),
  index = Math.min(number('index'), data.loops.length - 1);
const loop = data.loops[index],
  path = data.lift(loop);
const canvas = $('canvas'),
  ctx = canvas.getContext('2d'),
  root = Math.sqrt(3);
const mint = '#70f5d2',
  amber = '#ffb16d',
  pink = '#ff89cf';
const fmt = (n) => n.toLocaleString('en-US');
let eventIndex = number('entry') % loop.count,
  at,
  local,
  mode,
  play,
  drag,
  zoom,
  panX,
  panY,
  yaw,
  pitch,
  close;
let w, h, ratio, splitData, volume, cache, direction;
const stride = () => Number($('stride').value);
const time = () => Number($('time').value);
const range = (min, max, value) => {
  $('time').min = min;
  $('time').max = max;
  $('time').value = value;
};
function locate() {
  at = path[2 * eventIndex].node >> 1;
  local = field(data.bits.slice(at + N, at + 2 * N), inside);
  // A last event near the window boundary may need additional bits.
  if (at + N > lengthBits)
    local = field(stream(data.bits.slice(0, N), at + 2 * N).slice(at + N), inside);
  $('location').textContent =
    'Circuit #' + (index + 1) + ' · event ' + fmt(eventIndex + 1) + ' · bit ' + (t + BigInt(at));
  const params = new URLSearchParams({ t, level, index, entry: eventIndex });
  $('back').href = '../index.html?' + params;
  $('composition').href = '../composition.html?' + params;
  volume = cache = null;
}
function prepareSplit() {
  let row = data.bits.slice(0, N);
  for (let i = 0; i < stride(); i++) row = inside(row);
  const shift = 250 * stride();
  splitData = separate(path, stream(row, lengthBits + N + shift), shift, lengthBits);
  cache = null;
}
function resize() {
  w = canvas.clientWidth;
  h = canvas.clientHeight;
  ratio = devicePixelRatio;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  cache = null;
  draw();
}
function reset() {
  zoom = 1;
  panX = panY = 0;
  yaw = -0.48;
  pitch = 0.94;
  close = false;
  cache = null;
}
function draw() {
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.lineJoin = ctx.lineCap = 'round';
  if (mode === 'split') drawSplit();
  if (mode === 'surface') drawSurface();
  if (mode === 'cylinder') drawCylinder();
  if (mode === 'slice') drawSlice();
}
let cylinderData;
function drawCylinder() {
  cylinderData ??= wrap(path);
  const { points, r, low, high } = cylinderData;
  const front = $('front').checked,
    angle = (time() * Math.PI) / 180,
    tilt = (Number($('tilt').value) * Math.PI) / 180;
  const cs = Math.cos(angle),
    sn = Math.sin(angle),
    ct = Math.cos(tilt),
    st = Math.sin(tilt);
  const s = zoom * Math.min((w - 40) / ((high - low) * ct + 2 * r * st), (h - 40) / (2 * r));
  ctx.translate(w / 2 + panX, h / 2 + panY);
  ctx.scale(s, s);
  const bins = Array.from({ length: 64 }, () => new Path2D());
  let x, y, depth, prev, marker;
  for (let i = 0; i < points.length; i++) {
    const p = points[i],
      a = p[0] - (low + high) / 2,
      b = p[1] * cs - p[2] * sn;
    const px = a * ct - b * st,
      py = p[1] * sn + p[2] * cs,
      pz = a * st + b * ct;
    if (i === 2 * eventIndex) marker = [px, py];
    if (i && (!front || b >= 0)) {
      const bin = Math.max(
        0,
        Math.min(63, Math.floor(32 + (31.999 * (depth + pz)) / ((high - low) * st + 2 * r * ct))),
      );
      if (prev !== bin) bins[bin].moveTo(x, y);
      bins[bin].lineTo(px, py);
      prev = bin;
    } else prev = -1;
    x = px;
    y = py;
    depth = pz;
  }
  ctx.lineWidth = Math.min(3, Math.max(1.05, s * 0.8)) / s;
  for (let i = 0; i < bins.length; i++) {
    ctx.strokeStyle = 'hsl(' + (265 - 1.6 * i) + ' 74% ' + (24 + 0.82 * i) + '%)';
    ctx.stroke(bins[i]);
  }
  ctx.beginPath();
  ctx.arc(...marker, 4 / s, 0, Math.PI * 2);
  ctx.fillStyle = amber;
  ctx.fill();
  $('metrics').textContent =
    fmt(loop.count) + ' events · winding ' + loop.wind + ' · radius ' + r.toFixed(2);
  $('clock').textContent = time() + '°';
}

function splitImages() {
  let x0 = 0,
    x1 = 0,
    y0 = 0,
    y1 = 0;
  for (const p of path) {
    x0 = Math.min(x0, p.x);
    x1 = Math.max(x1, p.x);
    y0 = Math.min(y0, p.y);
    y1 = Math.max(y1, p.y);
  }
  const point = path[eventIndex * 2];
  const scale = zoom * (close ? 10 : Math.min((w - 45) / (x1 - x0), (h - 50) / ((y1 - y0) * root)));
  const x = close ? point.x : (x0 + x1) / 2,
    y = close ? point.y : (y0 + y1) / 2;
  const lines = [new Path2D(), new Path2D(), new Path2D()];
  for (let i = 0; i < path.length - 1; i++) {
    const line = lines[splitData.copy[i]];
    line.moveTo(path[i].x, path[i].y * root);
    line.lineTo(path[i + 1].x, path[i + 1].y * root);
  }
  for (const branch of splitData.shared) {
    lines[2].moveTo(branch[0], root * branch[1]);
    for (let i = 2; i < branch.length; i += 2) lines[2].lineTo(branch[i], root * branch[i + 1]);
  }
  return lines.map((line, i) => {
    const image = document.createElement('canvas');
    image.width = canvas.width;
    image.height = canvas.height;
    const c = image.getContext('2d');
    c.scale(ratio, ratio);
    c.translate(w / 2 + panX, h / 2 + panY);
    c.scale(scale, scale);
    c.translate(-x, -root * y);
    c.lineWidth = Math.min(4, Math.max(1.1, scale * 0.65)) / scale;
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = [mint, amber, pink][i];
    c.stroke(line);
    if (close) {
      c.beginPath();
      c.arc(x, y * root, 6 / scale, 0, Math.PI * 2);
      c.strokeStyle = '#fff';
      c.lineWidth = 1 / scale;
      c.stroke();
    }
    return image;
  });
}
function drawSplit() {
  cache ??= splitImages();
  const a = time() / 100;
  for (const i of [1, 0]) {
    const sign = i ? 1 : -1;
    ctx.save();
    ctx.translate(w / 2 + sign * w * 0.18 * a, h / 2 + sign * h * 0.22 * a);
    ctx.scale(1 - 0.35 * a, 1 - 0.49 * a);
    if ($('common').checked && a > 0) {
      ctx.globalAlpha = Math.min(1, a * 3) * 0.84;
      ctx.drawImage(cache[2], -w / 2, -h / 2, w, h);
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(cache[i], -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  $('clock').textContent = time() + '% apart';
  $('metrics').textContent =
    fmt(path.length - 1) +
    ' edges · ' +
    fmt(splitData.changes) +
    ' switches · ' +
    fmt(splitData.shared.length) +
    ' shared stretches' +
    (splitData.clipped ? ' · ' + splitData.clipped + ' cut' : '');
}
function getVolume() {
  if (!volume) volume = patch(local, Number($('radius').value), Number($('depth').value), stride());
  return volume;
}
function drawSurface() {
  const { cells, seams, walls, caps } = getVolume(),
    radius = Number($('radius').value),
    depth = Number($('depth').value);
  const s =
    zoom *
    Math.min(
      w / (radius * 7.7 + 6),
      h / ((radius * 7.7 + 6) * Math.cos(pitch) + depth * 3 * Math.sin(pitch)),
    );
  const cs = Math.cos(yaw),
    sn = Math.sin(yaw),
    ct = Math.cos(pitch),
    st = Math.sin(pitch);
  const across = (x, y) => x * cs - y * root * sn;
  const near = (x, y) => x * sn + y * root * cs;
  ctx.translate(w / 2 + panX, h / 2 + panY - depth * 1.5 * st * s);
  ctx.scale(s, s);
  const points = corners.map(([x, y]) => [across(x, y), near(x, y) * ct]);
  const wire = $('wire').checked,
    junction = $('junction').checked;
  const start = time(),
    dz = 3 * st;
  const ordered = cells
    .filter((c) => c.z >= start && c.b)
    .map((c) => ({ ...c, q: near(c.x, c.y) }))
    .sort((a, b) => b.z - a.z || a.q - b.q);
  function polygon(vertices, fill, edge) {
    ctx.beginPath();
    for (const [x, y] of vertices) ctx.lineTo(x, y);
    ctx.closePath();
    if (!wire) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = edge;
    ctx.lineWidth = (wire ? 0.85 : 0.65) / s;
    ctx.stroke();
  }
  for (const c of ordered) {
    const x = across(c.x, c.y),
      y = c.q * ct + c.z * dz;
    const light = 1 - c.z / (depth * 1.5);
    ctx.save();
    ctx.translate(x, y);
    if (c.cap) {
      ctx.save();
      ctx.translate(0, dz);
      polygon(points, 'hsl(32 58% ' + light * 42 + '%)', wire ? '#ffbf7399' : '#493845');
      ctx.restore();
    }
    for (let j = 0; j < 6; j++) {
      if (!(c.sides & (1 << j))) continue;
      const [a, b] = points[j],
        [g, f] = points[(j + 1) % 6];
      const side = near(
        corners[j][0] + corners[(j + 1) % 6][0],
        corners[j][1] + corners[(j + 1) % 6][1],
      );
      const ink = 'hsl(' + (164 + (76 * c.z) / depth) + ' 60% ' + light * (30 + side * 3) + '%)';
      polygon(
        [
          [a, b],
          [g, f],
          [g, f + dz],
          [a, b + dz],
        ],
        ink,
        wire ? '#57a5bba0' : '#092331',
      );
    }
    const cut = c.z === start;
    if (cut || !local(1 + (c.z - 1) * stride(), 497 * (radius + 2))((497 * c.y - c.x) / 2)) {
      polygon(
        points,
        cut ? '#266658' : 'hsl(32 78% ' + light * 62 + '%)',
        cut ? '#468779' : wire ? '#ffbf7399' : '#493845',
      );
    }
    if (cut)
      for (let j = 0; j < 6; j++)
        if (c.sides & (1 << j)) {
          ctx.beginPath();
          ctx.moveTo(...points[j]);
          ctx.lineTo(...points[(j + 1) % 6]);
          ctx.strokeStyle = mint;
          ctx.lineWidth = 1.8 / s;
          ctx.stroke();
        }
    ctx.restore();
  }
  if (junction)
    for (const { x, y, z, j } of seams) {
      if (z <= start) continue;
      ctx.beginPath();
      for (const k of [j, (j + 1) % 6])
        ctx.lineTo(across(x, y) + points[k][0], near(x, y) * ct + z * dz + points[k][1]);
      ctx.strokeStyle = pink;
      ctx.lineWidth = 2 / s;
      ctx.stroke();
    }
  $('clock').textContent = 'Cut ' + (start + 1) + ' / ' + depth;
  $('metrics').textContent =
    fmt(walls) +
    ' walls · ' +
    fmt(caps) +
    ' caps · ' +
    fmt(seams.length) +
    ' junctions in full patch';
}
function drawSlice() {
  const plane = $('plane').value,
    d = stride(),
    links = $('links').checked;
  ctx.translate(w / 2 + panX, h / 2 + panY);
  if (plane === 'uv') {
    const s = zoom * Math.min(w / 122, h / 100);
    ctx.scale(s, s);
    const read = local(1 + time() * d, 14000);
    for (let u = -24; u <= 24; u++)
      for (let v = -24; v <= 24; v++) {
        const x = 2 + 3 * (u - v),
          y = u + v;
        if (Math.abs(x) > 62 || Math.abs(y) > 29 || !read(cellBit(u, v))) continue;
        ctx.beginPath();
        for (const [a, b] of corners) ctx.lineTo(x + a, (y + b) * root);
        ctx.closePath();
        ctx.fillStyle = '#17505a';
        ctx.fill();
        if (links)
          neighbors.forEach(([a, b], j) => {
            if (read(cellBit(u + a, v + b))) return;
            ctx.beginPath();
            for (const k of [j, (j + 1) % 6])
              ctx.lineTo(x + corners[k][0], (y + corners[k][1]) * root);
            ctx.strokeStyle = mint;
            ctx.lineWidth = 1.6 / s;
            ctx.stroke();
          });
      }
    $('clock').textContent = 'Depth ' + time() * d;
    $('metrics').textContent = 'Hexagon field · interior ' + (level + 1 + time() * d);
    return;
  }
  const [gap, drift, transverse] = axes[plane],
    offset = time() * transverse;
  const s = zoom * Math.min(w / 90, h / 44),
    rows = 48;
  ctx.scale(s, s);
  const reach = 5000 + gap * 72 * d + Math.abs(drift) * rows * d;
  let count = 0;
  for (let z = 0; z < rows; z++) {
    const read = local(1 + z * d, reach),
      next = local(1 + (z + 1) * d, reach);
    for (let i = -43; i <= 43; i++) {
      const j = i + Math.floor(z / 2),
        x = j - z / 2,
        y = ((z - rows / 2) * root) / 2;
      const b = -1 + offset + (j * gap + z * drift) * d;
      const a = read(b),
        left = next(b + d * drift),
        right = next(b + d * (drift + gap));
      if (a !== (left ^ right)) throw Error('Section parity');
      if (!a && !left) continue;
      if (links) {
        ctx.beginPath();
        if (a) ctx.moveTo(x, y);
        if (left) ctx.lineTo(x - 0.5, y + root / 2);
        if (right) ctx.lineTo(x + 0.5, y + root / 2);
        ctx.strokeStyle = a ? (left ? mint : '#82baff') : amber;
        ctx.lineWidth = 0.16;
        ctx.stroke();
      }
      if (a) {
        count++;
        ctx.beginPath();
        ctx.arc(x, y, links ? 0.14 : 0.31, 0, Math.PI * 2);
        ctx.fillStyle = links ? '#d7f3ff' : mint;
        ctx.fill();
      }
    }
  }
  $('metrics').textContent =
    fmt(count) + ' active sites · ' + gap * d + ' bits across · ' + drift * d + ' drift per row';
  $('clock').textContent = 'Section ' + time();
}
function stop() {
  clearInterval(play);
  play = null;
  $('play').textContent = 'Play';
}
function select(m) {
  stop();
  mode = m;
  reset();
  direction = 1;
  for (const id of ['split', 'cylinder', 'surface', 'slice'])
    $(id).setAttribute('aria-pressed', mode === id);
  $('legend').hidden = false;
  $('strideLabel').hidden = m === 'cylinder';
  $('cylinderTools').hidden = m !== 'cylinder';
  $('splitTools').hidden = m !== 'split';
  $('volumeTools').hidden = m !== 'surface';
  $('planeTools').hidden = m !== 'slice';
  $('hint').textContent =
    m === 'surface' ? 'Drag to orbit · Scroll to zoom' : 'Drag to pan · Scroll to zoom';
  if (m === 'split') {
    if (!splitData) prepareSplit();
    range(0, 100, 66);
    $('legend').innerHTML =
      '<span class="mint">Direct</span> · <span class="amber">Shifted</span> · <span class="pink">Shared</span>';
    $('caption').textContent =
      'Slide left to join the two contributions. Pink stretches occur in both copies and vanish when they coincide. At zero the entire original folded circuit remains.';
    $('notes').textContent =
      'Only edges feeding this circuit and shared stretches incident to it are shown. Separation is an exploded view. The slider changes the display, not the history.';
  } else if (m === 'cylinder') {
    range(0, 359, 0);
    $('legend').innerHTML =
      '<span class="mint">Near</span> · violet far · <span class="amber">selected event</span>';
    $('caption').textContent =
      'Turn the cylinder to see the folded circuit close. Tilt to 90° for an end view. Near half hides the back of the cylinder.';
    $('notes').textContent =
      'The cylinder identifies points separated by the period (1491, 3) in lattice coordinates. Rotation changes the viewpoint only. The marker stays visible through the surface.';
  } else if (m === 'surface') {
    range(0, Number($('depth').value) - 1, 0);
    $('legend').innerHTML =
      '<span class="mint">Cut</span> · <span class="amber">Change</span> · <span class="pink">Four faces</span>';
    $('caption').textContent =
      'Drag to turn the patch. Peel away layers with the slider. Each exposed mint contour is a circuit boundary in that section. Wire reveals the interior.';
    $('notes').textContent =
      'Each layer uses the hexagon bits of an interior. Unlike neighbors create walls. Changed bits create horizontal caps. Pink lines mark four faces meeting, even when hidden behind a wall. The outside of the patch is open. Layer height is a display choice.';
  } else {
    $('legend').innerHTML =
      '<span class="mint">Left</span> · <span style="color:#82baff">Right</span> · <span class="amber">Across</span>';
    planeChanged();
    return;
  }
  draw();
}
function planeChanged() {
  stop();
  reset();
  direction = 1;
  const flat = $('plane').value === 'uv';
  if (flat) range(0, 48, 0);
  else range(-8, 8, 0);
  $('legend').hidden = flat;
  $('caption').textContent = flat
    ? 'Move through the circuit planes. Filled hexagons are ones. The contours separate unlike bits.'
    : 'Each row steps deeper into the same patch. Every active triangle joins exactly two occupied corners. Slide between parallel sections or change direction.';
  $('notes').textContent = flat
    ? 'Depth zero uses the interior bits of the selected circuit.'
    : 'The top row passes through the local hexagon field at section zero. Rows are staggered to make the triangles equilateral. The 247 and 497 directions include the address drift shown above. The same identity holds at each offered power of two.';
  draw();
}
function advance(amount) {
  const max = Number($('time').max),
    min = Number($('time').min);
  if (mode === 'cylinder') {
    $('time').value = (time() + amount + 360) % 360;
    draw();
    return;
  }
  $('time').value = Math.max(min, Math.min(max, time() + amount));
  if (time() === max || time() === min) direction = time() === max ? -1 : 1;
  draw();
}
$('play').onclick = () => {
  if (play) return stop();
  $('play').textContent = 'Pause';
  play = setInterval(() => advance(direction), mode === 'split' || mode === 'cylinder' ? 40 : 350);
};
$('prev').onclick = () => {
  stop();
  advance(mode === 'split' ? -5 : -1);
};
$('next').onclick = () => {
  stop();
  advance(mode === 'split' ? 5 : 1);
};
$('time').oninput = () => {
  stop();
  draw();
};
for (const id of ['split', 'cylinder', 'surface', 'slice']) $(id).onclick = () => select(id);
$('stride').onchange = () => {
  splitData = volume = null;
  locate();
  select(mode);
};
$('plane').onchange = planeChanged;
$('front').onchange = draw;
$('tilt').oninput = draw;
$('radius').onchange = () => {
  volume = null;
  draw();
};
$('depth').onchange = () => {
  volume = null;
  select(mode);
};
for (const id of ['common', 'junction', 'wire', 'links']) $(id).onchange = draw;
$('detail').onclick = () => {
  reset();
  close = true;
  draw();
};
function moveEvent(n) {
  eventIndex = (eventIndex + n + loop.count) % loop.count;
  locate();
  if (mode === 'split') {
    close = true;
    panX = panY = 0;
  }
  draw();
}
$('earlier').onclick = () => moveEvent(-1);
$('later').onclick = () => moveEvent(1);
$('fit').onclick = () => {
  reset();
  draw();
};
function magnify(factor) {
  zoom = Math.min(100, Math.max(0.15, zoom * factor));
  cache = null;
  draw();
}
$('minus').onclick = () => magnify(0.75);
$('plus').onclick = () => magnify(4 / 3);
canvas.onwheel = (e) => {
  e.preventDefault();
  magnify(Math.exp(-e.deltaY * 0.002));
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, yaw, pitch, panX, panY };
};
canvas.onpointermove = (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (mode === 'surface') {
    yaw = drag.yaw + dx * 0.009;
    pitch = Math.max(0.02, Math.min(1.55, drag.pitch + dy * 0.008));
  } else {
    panX = drag.panX + dx;
    panY = drag.panY + dy;
    cache = null;
  }
  draw();
};
canvas.onpointercancel = canvas.onpointerup = () => (drag = null);
window.onresize = resize;
locate();
w = canvas.clientWidth;
h = canvas.clientHeight;
ratio = devicePixelRatio;
canvas.width = w * ratio;
canvas.height = h * ratio;
select(['surface', 'slice', 'cylinder'].includes(query.get('mode')) ? query.get('mode') : 'split');
