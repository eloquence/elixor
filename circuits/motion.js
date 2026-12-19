// Face coordinates are (3u, u + 2v). One step in u advances the address
// by 247, one in v by 497. The face at (0,0) is one past the anchor.
const shapes = [
  { name: 'A', color: '#67ffce', ports: '021210202101', dx: -3, dy: -1, cx: 0 },
  { name: 'B', color: '#ffac62', ports: '020210102121', dx: 0, dy: 2, cx: -2 },
];
const ex = [-2, 1, 1],
  ey = [0, 1, -1];
const address = (x, y) => (497 * y - x) / 2;
for (const shape of shapes) {
  let x = 0,
    y = 0;
  shape.points = [];
  shape.bits = Array.from(shape.ports, (k, j) => {
    const sign = j % 2 ? -1 : 1;
    shape.points.push([x, y]);
    const bit = 1 + address(x, y) - (j % 2 ? [1, 249, 0] : [0, 1, 249])[k];
    x += sign * ex[k];
    y += sign * ey[k];
    return bit;
  });
  if (x || y) throw Error('Open shape');
}
const scenes = {
  flight: { at: 4914046n, type: 1 },
  left: { at: 4442582n, pair: true },
  right: { at: 4081559n, pair: true },
  neither: { at: 4016972n, pair: true },
  custom: {},
  // Reproduced by persistence.py, earliest bit in the low position.
  longA: { row: 0x1d0001b9735cb972e472e472e472e5cb96972fe5ca2e5cb972e5cb972e5cb97n, type: 0 },
  longB: { row: 0x4d3a74e9d3a7774e9d3a74e9d3a74e9d3a74e9d3a74e9d3a4d3a74e9d3a777n, type: 1 },
};
const $ = (id) => document.getElementById(id);
const canvas = $('sky'),
  ctx = canvas.getContext('2d'),
  root = Math.sqrt(3);
let scene, base, rows, tick, timer, drag, selected, camera, scale, visible;
const match = (b, a, shape) => shape.bits.every((i) => b[a + i]);

// Extend just the visible address range in both directions. No sampling.
function windowAt(row, lo, hi) {
  const b = new Uint8Array(hi - lo);
  b.set(row, -lo);
  for (let i = -lo - 1; i >= 0; i--) b[i] = b[i + 249] ^ b[i + 248];
  for (let i = 249 - lo; i < b.length; i++) b[i] = b[i - 1] ^ b[i - 249];
  return b;
}
function draw() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    ratio = devicePixelRatio;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.translate(w / 2 - camera.x * scale, h / 2 - camera.y * root * scale);
  ctx.scale(scale, scale);
  ctx.lineJoin = ctx.lineCap = 'round';
  const rx = w / (2 * scale) + 10,
    ry = h / (2 * root * scale) + 6;
  const mid = address(camera.x, camera.y),
    span = address(-rx, ry) + 1800;
  const lo = Math.min(-249, Math.floor(mid - span)),
    hi = Math.max(1000, Math.ceil(mid + span));
  const b = windowAt(rows[tick], lo, hi);
  const old = tick && $('trail').checked ? windowAt(rows[tick - 1], lo, hi) : null;
  const chords = new Map(),
    paths = new Path2D();
  visible = [];
  for (let u = Math.ceil((camera.x - rx) / 3); u <= (camera.x + rx) / 3; u++) {
    const x = 3 * u;
    for (let y = u + 2 * Math.ceil((camera.y - ry - u) / 2); y <= camera.y + ry; y += 2) {
      const a = address(x, y);
      for (let k = 0; k < 3; k++) {
        if (!b[a - lo + 1 - [0, 1, 249][k]]) continue;
        paths.moveTo(x, root * y);
        paths.lineTo(x + ex[k], root * (y + ey[k]));
        if ($('contacts').checked) {
          const key = x + [-1, 2, -1][k] + ',' + (y + [1, 0, -1][k]);
          const p = [x + ex[k] / 2, root * (y + ey[k] / 2)];
          if (!chords.has(key)) chords.set(key, []);
          chords.get(key).push(p);
        }
      }
      for (const shape of shapes) if (match(b, a - lo, shape)) visible.push({ shape, x, y, a });
    }
  }
  if ($('field').checked) {
    ctx.strokeStyle = '#446785';
    ctx.lineWidth = Math.max(0.9 / scale, 0.12);
    ctx.stroke(paths);
  }
  if (chords.size) {
    ctx.strokeStyle = '#d598ff';
    ctx.lineWidth = Math.max(0.8 / scale, 0.105);
    ctx.beginPath();
    for (const pair of chords.values())
      if (pair.length === 2) {
        ctx.moveTo(...pair[0]);
        ctx.lineTo(...pair[1]);
      }
    ctx.stroke();
  }
  function outline(s, x, y, ghost) {
    ctx.beginPath();
    for (const [px, py] of s.points) ctx.lineTo(x + px, root * (y + py));
    ctx.closePath();
    ctx.strokeStyle = s.color;
    ctx.globalAlpha = ghost ? 0.35 : 1;
    ctx.lineWidth = ghost ? 0.19 : Math.max(1.6 / scale, 0.32);
    ctx.stroke();
    if (!ghost) {
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = s.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (old)
    for (const { shape: s, x, y, a } of visible) {
      if (match(old, a - lo - address(s.dx, s.dy), s)) outline(s, x - s.dx, y - s.dy, true);
    }
  for (const { shape, x, y } of visible) outline(shape, x, y, false);
  const info = [];
  for (const track of selected) {
    if (tick < track.start) continue;
    const s = track.shape;
    const age = Math.min(tick, track.end) - track.start;
    const x = track.x + age * s.dx,
      y = track.y + age * s.dy;
    const active = tick <= track.end;
    if (active || tick === track.end + 1) {
      ctx.strokeStyle = active ? '#fff' : '#8291a3';
      ctx.lineWidth = Math.max(1.2 / scale, 0.14);
      ctx.beginPath();
      ctx.arc(x + s.cx, root * (y + 2), 5.25, 0, Math.PI * 2);
      ctx.stroke();
    }
    info.push(
      s.name +
        ' · ' +
        (active ? 'bit ' + (base + BigInt(address(x, y))) : 'ended after ' + age + ' steps'),
    );
  }
  $('status').textContent = info.join('    /    ') || 'Select a mint or amber loop';
  $('film').href = '../index.html?1l&data=' + b.slice(-lo - 249, -lo).join('');
}
function track(shape, x, y, start) {
  let end = start;
  const a = address(x, y),
    d = address(shape.dx, shape.dy);
  for (let i = start + 1; i < rows.length; i++) {
    const addr = a + (i - start) * d;
    const lo = Math.min(0, addr);
    if (!match(windowAt(rows[i], lo, Math.max(249, addr + 996)), addr - lo, shape)) break;
    end = i;
  }
  return { shape, x, y, start, end };
}
function center() {
  const targets = selected.filter((p) => tick >= p.start);
  camera = { x: 0, y: 0 };
  for (const p of targets) {
    const age = Math.min(tick, p.end) - p.start;
    camera.x += (p.x + p.shape.cx + age * p.shape.dx) / targets.length;
    camera.y += (p.y + 2 + age * p.shape.dy) / targets.length;
  }
}
function stop() {
  clearInterval(timer);
  timer = null;
  $('play').textContent = 'Play';
}
function show(i) {
  tick = i;
  $('time').value = i;
  $('clock').textContent = 'Step ' + i;
  $('prev').disabled = i === 0;
  $('next').disabled = i === 100;
  if (i === 100) stop();
  if ($('follow').checked) center();
  draw();
}
function load(key, at = 0n) {
  stop();
  scene = scenes[key];
  base = scene.at ?? at;
  const query = key === 'custom' ? '?t=' + base : '?scene=' + key;
  try {
    history.replaceState(null, '', query);
  } catch {
    // Local file URLs may disallow history changes.
  }
  $('scene').value = key;
  $('bit').value = base;
  $('source').textContent = scene.row
    ? 'Constructed seed · relative bits'
    : 'Original orbit · ' + base;
  $('guide').textContent = scene.pair
    ? 'Step forward once. These two touching loops cannot both continue. Compare the three encounters at step zero. The purple chords show contacts, including one between A and B.'
    : scene.row
      ? 'A constructed history holds this shape for 80 moves. Step 81 breaks the run. Turn off Follow to watch it cross the field.'
      : key === 'flight'
        ? 'In the original orbit this amber loop continues for four steps. Play slowly or step through the changes. Turn off Follow to keep the lattice still.'
        : 'This patch is centered near the chosen address in the all-ones history. Select a colored loop before stepping to follow its copies.';
  rows = [
    scene.row
      ? Array.from({ length: 249 }, (_, i) => Number((scene.row >> BigInt(i)) & 1n))
      : seed(249, base),
  ];
  while (rows.length <= 100) rows.push(inside(rows.at(-1)));
  selected = scene.pair
    ? [track(shapes[0], 0, 0, 0), track(shapes[1], 12, 0, 0)]
    : scene.type === undefined
      ? []
      : [track(shapes[scene.type], 0, 0, 0)];
  $('contacts').checked = !!scene.pair;
  $('follow').checked = false;
  scale = Math.min(scene.pair ? 14 : 9, canvas.clientWidth / (scene.pair ? 32 : 40));
  tick = 0;
  center();
  if (scene.row) $('follow').checked = true;
  show(0);
}
function play() {
  if (timer) return stop();
  if (tick === 100) show(0);
  $('play').textContent = 'Pause';
  timer = setInterval(() => show(tick + 1), 1000 / Number($('speed').value));
}
$('scene').onchange = (e) => load(e.target.value);
$('jump').onsubmit = (e) => {
  e.preventDefault();
  load('custom', BigInt($('bit').value));
};
$('time').oninput = (e) => {
  stop();
  show(Number(e.target.value));
};
$('prev').onclick = () => {
  stop();
  show(tick - 1);
};
$('next').onclick = () => {
  stop();
  show(tick + 1);
};
$('play').onclick = play;
$('speed').onchange = () => {
  if (timer) {
    stop();
    play();
  }
};
for (const id of ['field', 'contacts', 'trail']) $(id).onchange = draw;
$('follow').onchange = () => show(tick);
$('reset').onclick = () => {
  center();
  draw();
};
function zoom(factor) {
  scale = Math.max(2, Math.min(32, scale * factor));
  draw();
}
$('minus').onclick = () => zoom(0.75);
$('plus').onclick = () => zoom(4 / 3);
canvas.onwheel = (e) => {
  e.preventDefault();
  zoom(Math.exp(-e.deltaY * 0.002));
};
canvas.onpointerdown = (e) => {
  stop();
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, cx: camera.x, cy: camera.y };
};
canvas.onpointermove = (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) < 4) return;
  $('follow').checked = false;
  camera.x = drag.cx - dx / scale;
  camera.y = drag.cy - dy / (root * scale);
  draw();
};
canvas.onpointerup = (e) => {
  if (!drag) return;
  const clicked = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4;
  drag = null;
  if (!clicked) return;
  const x = camera.x + (e.offsetX - canvas.clientWidth / 2) / scale;
  const y = camera.y + (e.offsetY - canvas.clientHeight / 2) / (scale * root);
  let nearest,
    dist = 5;
  for (const p of visible) {
    const d = Math.hypot(p.x + p.shape.cx - x, root * (p.y + 2 - y));
    if (d < dist) {
      dist = d;
      nearest = p;
    }
  }
  if (nearest) {
    selected = [track(nearest.shape, nearest.x, nearest.y, tick)];
    $('guide').textContent =
      'Tracking your selection from step ' + tick + '. Turn on Follow to keep it centered.';
    show(tick);
  }
};
canvas.onpointercancel = () => {
  drag = null;
};
window.onresize = draw;
const params = new URLSearchParams(location.search);
const addr = params.get('t');
if (/^-?\d{1,120}$/.test(addr)) load('custom', BigInt(addr));
else load(Object.hasOwn(scenes, params.get('scene')) ? params.get('scene') : 'flight');
