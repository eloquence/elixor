const $ = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
const t = /^-?\d{1,120}$/.test(query.get('t')) ? BigInt(query.get('t')) : 0n;
let level = /^\d{1,5}$/.test(query.get('level')) ? +query.get('level') : 0;
const map = $('map'),
  root = Math.sqrt(3);
const palette = [
  '#68f3cf',
  '#ffab65',
  '#c493ff',
  '#5bb9ff',
  '#ff779e',
  '#e7de74',
  '#88d87b',
  '#f1b1db',
];
let current, interior, path, parts, index, mode, selection, start, cam, drag, focus, highlighted;
let all, colors, layers;
const stack = [];
const fmt = (n) => n.toLocaleString('en-US');
const color = (g) => (g.id ? palette[g.rank] || '#7997b9' : '#686677');
function segment(line, p, i) {
  line.moveTo(p[i].x, p[i].y * root);
  line.lineTo(p[i + 1].x, p[i + 1].y * root);
}
function fit(p, c) {
  let a = Infinity,
    b = -Infinity,
    d = Infinity,
    e = -Infinity;
  for (const { x, y } of p) {
    a = Math.min(a, x);
    b = Math.max(b, x);
    d = Math.min(d, y * root);
    e = Math.max(e, y * root);
  }
  return {
    x: (a + b) / 2,
    y: (d + e) / 2,
    s: Math.min((c.clientWidth - 32) / (b - a), (c.clientHeight - 32) / (e - d)),
  };
}
function context(c, camera) {
  const w = c.clientWidth,
    h = c.clientHeight,
    r = devicePixelRatio;
  c.width = w * r;
  c.height = h * r;
  const ctx = c.getContext('2d');
  ctx.translate((w * r) / 2, (h * r) / 2);
  ctx.scale(camera.s * r, camera.s * r);
  ctx.translate(-camera.x, -camera.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  return ctx;
}
function stroke(ctx, line, ink, s, width = 1) {
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.min(4, Math.max(width, s * 0.68)) / s;
  ctx.stroke(line);
}
function draw() {
  const ctx = context(map, cam),
    s = cam.s;
  if (mode === 'copies') {
    stroke(ctx, layers[0], palette[0], s);
    stroke(ctx, layers[1], palette[1], s);
    // At a winding seam the incoming and outgoing edges lie one cylinder
    // apart on the unrolled map. Join them in the magnified inspection.
    const end = path.at(-1);
    if (focus != null && end.x && Math.abs(end.x) * s > map.clientWidth) {
      for (const sign of [-1, 1]) {
        ctx.save();
        ctx.translate(sign * end.x, sign * root * end.y);
        stroke(ctx, layers[0], palette[0], s);
        stroke(ctx, layers[1], palette[1], s);
        ctx.restore();
      }
    }
  } else if (mode === 'solo' && selection) {
    stroke(ctx, all, '#23384a', s);
    stroke(ctx, highlighted, color(selection), s, 1.7);
  } else for (const [ink, line] of colors) stroke(ctx, line, ink, s);
  if (focus != null) {
    const p = path[parts.switches[focus]];
    const branch = cancelled(p, parts.switches[focus]);
    ctx.setLineDash([5 / s, 4 / s]);
    stroke(ctx, branch, '#ff9bdf', s, 2.4);
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(p.x, p.y * root, 6 / s, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.7 / s;
    ctx.stroke();
  }
}
// At a change of copy the unused port must be occupied in both fields.
// Follow that shared stretch until the copies separate or leave the crop.
function cancelled(p, i) {
  let { x, y, node } = p,
    k = 3 - p.k - path[(i + path.length - 2) % (path.length - 1)].k;
  const line = new Path2D();
  line.moveTo(x, y * root);
  while (node >= 0 && node < 2 * lengthBits) {
    const sign = node & 1 ? -1 : 1;
    x += sign * (k ? 1 : -2);
    y += sign * [0, 1, -1][k];
    line.lineTo(x, y * root);
    node = (node ^ 1) + 2 * sign * step[k];
    const prev = k;
    k = step.findIndex((d, j) => {
      const bit = N + (node >> 1) - offset[j] - (node & 1 ? d : 0);
      return j !== prev && current.dual[bit] && current.dual[bit + 250];
    });
    if (k < 0) break;
  }
  return line;
}
function preview() {
  const c = $('sourceMap');
  if (!selection) {
    c.width = c.width;
    return;
  }
  const p = interior.lift(interior.loops[selection.id - 1]);
  const camera = fit(p, c),
    ctx = context(c, camera);
  const used = new Set();
  highlighted = new Path2D();
  for (let i = 0; i < parts.ids.length; i++)
    if (parts.ids[i] === selection.id) {
      segment(highlighted, path, i);
      used.add(
        3 * ((path[i].node & 1 ? path[i + 1] : path[i]).node >> 1) +
          750 * parts.copies[i] +
          path[i].k,
      );
    }
  const background = new Path2D(),
    foreground = new Path2D();
  for (let i = 0; i < p.length - 1; i++) {
    const key = 3 * ((p[i].node & 1 ? p[i + 1] : p[i]).node >> 1) + p[i].k;
    segment(used.has(key) ? foreground : background, p, i);
  }
  stroke(ctx, background, '#34485c', camera.s, 0.85);
  stroke(ctx, foreground, color(selection), camera.s, 1.1);
  $('number').textContent = '#' + selection.id + ' · ' + fmt(p.length - 1) + ' edges';
  $('preview').textContent =
    fmt(selection.count) +
    ' supplied · ' +
    ((100 * selection.count) / parts.ids.length).toFixed(2) +
    '% of this path. ' +
    fmt(selection.direct) +
    ' direct, ' +
    fmt(selection.count - selection.direct) +
    ' shifted.';
}
function list() {
  $('key').replaceChildren();
  const end = Math.min(start + 8, parts.ranked.length);
  for (const g of parts.ranked.slice(start, end)) {
    const b = document.createElement('button');
    b.style.color = color(g);
    b.style.setProperty('--share', (100 * g.count) / parts.ranked[start].count + '%');
    b.classList.toggle('active', g === selection);
    b.innerHTML = '<span>● #' + g.id + '</span><span>' + fmt(g.count) + ' edges</span>';
    b.onclick = () => choose(g);
    $('key').append(b);
  }
  $('page').textContent = (end ? start + 1 : 0) + '–' + end + ' of ' + fmt(parts.ranked.length);
  $('less').disabled = !start;
  $('more').disabled = end === parts.ranked.length;
}
function display(next) {
  mode = next;
  for (const id of ['sources', 'copies', 'solo']) $(id).setAttribute('aria-pressed', mode === id);
  $('message').innerHTML =
    mode === 'copies'
      ? '<span class="mint">Mint · direct</span> &nbsp; <span class="amber">Amber · shifted</span> &nbsp; <span class="pink">Pink dashes · cancelled</span>'
      : mode === 'solo'
        ? 'Highlighted edges come from #' +
          selection.id +
          ' in either copy. Select another stretch or enter this contributor.'
        : 'The eight largest contributors have distinct colors. Other complete contributors share a blue tint. Click any edge to isolate its source.';
  if (mode !== 'copies') focus = null;
  $('position').textContent =
    focus == null
      ? fmt(parts.switches.length) + ' switches'
      : 'Switch ' +
        fmt(focus + 1) +
        ' · bit ' +
        (t + BigInt(path[parts.switches[focus]].node >> 1));
  draw();
}
function choose(g) {
  selection = g;
  start = Math.floor(g.rank / 8) * 8;
  list();
  preview();
  display('solo');
}
function openCircuit(data, i) {
  current = data;
  index = Math.max(0, Math.min(i, data.loops.length - 1));
  path = current.lift(current.loops[index]);
  interior = survey(t, level + 1);
  parts = decompose(path, current.dual, interior);
  parts.ranked.forEach((g, j) => (g.rank = j));
  selection = parts.ranked[0];
  start = 0;
  focus = null;
  colors = new Map();
  layers = [new Path2D(), new Path2D()];
  all = new Path2D();
  for (let j = 0; j < parts.ids.length; j++) {
    const ink = color(parts.groups.get(parts.ids[j]));
    if (!colors.has(ink)) colors.set(ink, new Path2D());
    segment(colors.get(ink), path, j);
    segment(layers[parts.copies[j]], path, j);
    segment(all, path, j);
  }
  $('title').textContent = 'Iteration ' + level + ' · #' + (index + 1);
  $('totals').textContent =
    fmt(parts.ids.length) +
    ' edges · ' +
    fmt(parts.ranked.length) +
    ' complete contributors · ' +
    fmt(parts.switches.length) +
    ' changes of copy';
  $('other').textContent = parts.groups.has(0)
    ? fmt(parts.groups.get(0).count) +
      ' gray edges belong to paths cut by the window. Their circuit identities are unknown.'
    : 'All source paths close inside the 16-frame window.';
  $('up').disabled = !stack.length;
  $('enter').disabled = $('solo').disabled = !selection;
  $('jump').disabled = $('prev').disabled = $('next').disabled = !parts.switches.length;
  $('number').textContent = '';
  $('preview').textContent = '';
  const params = new URLSearchParams({ t, level, index });
  $('back').href = 'index.html?' + params;
  $('depth').href = 'depth/index.html?' + params;
  try {
    history.replaceState(null, '', '?' + params);
  } catch {}
  cam = fit(path, map);
  list();
  preview();
  display('sources');
}
function inspect(delta) {
  const n = parts.switches.length;
  focus = focus == null ? (delta < 0 ? n - 1 : 0) : (focus + delta + n) % n;
  const p = path[parts.switches[focus]];
  cam = { x: p.x, y: p.y * root, s: 14 };
  display('copies');
}
$('enter').onclick = () => {
  stack.push(index);
  level++;
  openCircuit(interior, selection.id - 1);
};
$('up').onclick = () => openCircuit(survey(t, --level), stack.pop());
$('less').onclick = () => {
  start -= 8;
  list();
};
$('more').onclick = () => {
  start += 8;
  list();
};
$('prev').onclick = () => inspect(-1);
$('next').onclick = () => inspect(1);
$('jump').onclick = () => inspect(0);
for (const id of ['copies', 'sources', 'solo']) $(id).onclick = () => display(id);
$('fit').onclick = () => {
  cam = fit(path, map);
  focus = null;
  display(mode);
};
function zoom(f, x = 0, y = 0) {
  const s = Math.max(0.005, Math.min(80, cam.s * f));
  cam.x += x * (1 / cam.s - 1 / s);
  cam.y += y * (1 / cam.s - 1 / s);
  cam.s = s;
  draw();
}
$('minus').onclick = () => zoom(0.5);
$('plus').onclick = () => zoom(2);
map.onwheel = (e) => {
  e.preventDefault();
  zoom(
    Math.exp(-e.deltaY * 0.002),
    e.offsetX - map.clientWidth / 2,
    e.offsetY - map.clientHeight / 2,
  );
};
map.onpointerdown = (e) => {
  map.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, a: cam.x, b: cam.y };
};
map.onpointermove = (e) => {
  if (!drag) return;
  cam.x = drag.a - (e.clientX - drag.x) / cam.s;
  cam.y = drag.b - (e.clientY - drag.y) / cam.s;
  draw();
};
map.onpointercancel = () => (drag = null);
map.onpointerup = (e) => {
  if (!drag) return;
  const click = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4;
  drag = null;
  if (!click) return;
  const x = cam.x + (e.offsetX - map.clientWidth / 2) / cam.s,
    y = cam.y + (e.offsetY - map.clientHeight / 2) / cam.s;
  let best = Infinity,
    at;
  for (let i = 0; i < parts.ids.length; i++) {
    const d =
      (x - (path[i].x + path[i + 1].x) / 2) ** 2 +
      (y - (root * (path[i].y + path[i + 1].y)) / 2) ** 2;
    if (d < best) {
      best = d;
      at = i;
    }
  }
  if (mode === 'copies' && parts.switches.length) {
    let j = parts.switches.findIndex((i) => i >= at);
    focus = j < 0 ? 0 : j;
    inspect(0);
  } else if (parts.ids[at]) choose(parts.groups.get(parts.ids[at]));
  else $('message').textContent = 'This source exits the window. Its complete circuit is unknown.';
};
window.onresize = () => {
  cam = fit(path, map);
  preview();
  draw();
};
openCircuit(survey(t, level), Number.parseInt(query.get('index'), 10) || 0);
