const $ = (id) => document.getElementById(id);
const green = '#74f6d2',
  orange = '#ffb16d',
  pink = '#ff90ce',
  violet = '#ba9eff',
  blue = '#78c9ff',
  dim = '#263749';
const root = Math.sqrt(3),
  fmt = (n) => n.toLocaleString('en-US');
let r, mode, cam, drag;
const offsets = [0, 1, 249],
  ports = [249, 0, 1];
const key = (e) => 3 * (e.bit + offsets[e.k]) + e.k;
// The three face vertices around the chosen center have x = 1 mod 3.
// Choose the lift nearest the contact. All examples fit in one period.
function line(e) {
  const i = e.bit + offsets[e.k] - r.gate;
  let y = Math.round((2 * i) / 497);
  while ((497 * y - 2 * i - 1) % 3) y++;
  let x = 497 * y - 2 * i;
  if (x > 745) {
    x -= 1491;
    y -= 3;
  }
  return [x, y * root, x + [-2, 1, 1][e.k], (y + [0, 1, -1][e.k]) * root];
}
function context(id) {
  const c = $(id),
    ctx = c.getContext('2d'),
    d = devicePixelRatio;
  c.width = c.clientWidth * d;
  c.height = c.clientHeight * d;
  ctx.scale(d, d);
  ctx.translate(c.clientWidth / 2, c.clientHeight / 2);
  ctx.lineCap = ctx.lineJoin = 'round';
  return ctx;
}
function drawPath(ctx, path, color, width = 1.6) {
  if (!path.length) return;
  ctx.beginPath();
  for (const e of path) {
    const [a, b, x, y] = line(e);
    ctx.moveTo(a, b);
    ctx.lineTo(x, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.min(5, Math.max(width, 0.62 * cam.s)) / cam.s;
  ctx.stroke();
}
function contact(ctx, flip, scale) {
  const points = [];
  ports.forEach((v, k) => {
    const bit = r.gate - v;
    if (!(flip ? r.value(bit, false) : r.observed(bit))) return;
    const [x, y, a, b] = line({ k, bit });
    points.push([(x + a) / 2, (y + b) / 2]);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(a, b);
    ctx.strokeStyle = bit === r.locked ? green : orange;
    ctx.lineWidth = Math.min(6, Math.max(3, scale * 0.32)) / scale;
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  ctx.lineTo(...points[1]);
  ctx.strokeStyle = pink;
  ctx.lineWidth = 2.5 / scale;
  ctx.stroke();
}
function magnifier() {
  const ctx = context('gate'),
    scale = 16;
  ctx.scale(scale, scale);
  ctx.beginPath();
  for (let i = 0; i < 6; i++)
    ctx.lineTo(2 * Math.cos((i * Math.PI) / 3), 2 * Math.sin((i * Math.PI) / 3));
  ctx.closePath();
  ctx.strokeStyle = '#455a6b';
  ctx.lineWidth = 0.09;
  ctx.stroke();
  contact(ctx, mode !== 'real', scale);
}
function fit() {
  let x0 = 0,
    x1 = 0,
    y0 = 0,
    y1 = 0;
  const paths =
    mode === 'both'
      ? [...r.C, ...r.altC.map((p) => p.edges)]
      : [r.A, r.B, ...r.C, ...r.altC.map((p) => p.edges)];
  for (const path of paths)
    for (const e of path) {
      const [x, y] = line(e);
      x0 = Math.min(x, x0);
      x1 = Math.max(x, x1);
      y0 = Math.min(y, y0);
      y1 = Math.max(y, y1);
    }
  cam = {
    x: (x0 + x1) / 2,
    y: (y0 + y1) / 2,
    s: Math.min(
      ($('left').clientWidth - 46) / (x1 - x0 + 4),
      ($('left').clientHeight - 46) / (y1 - y0 + 4),
    ),
  };
  draw();
}
function map(id, outcome, flip) {
  const ctx = context(id);
  ctx.scale(cam.s, cam.s);
  ctx.translate(-cam.x, -cam.y);
  if (!outcome) {
    drawPath(ctx, r.A, green);
    if (flip) {
      if ($('ghost').checked) drawPath(ctx, r.B, dim);
      for (const path of r.altB) drawPath(ctx, path.edges, orange);
    } else drawPath(ctx, r.B, orange);
    contact(ctx, flip, cam.s);
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(3.2, 10 / cam.s), 0, Math.PI * 2);
    ctx.strokeStyle = pink;
    ctx.lineWidth = 1.2 / cam.s;
    ctx.stroke();
    return;
  }
  if ($('ghost').checked) {
    if (mode !== 'both') drawPath(ctx, r.A.concat(r.B), dim, 1);
    if (flip) drawPath(ctx, r.C.flat(), '#424667', 1.2);
  }
  if (!flip) {
    r.C.forEach((path, j) => drawPath(ctx, path, j ? violet : blue, 2.1));
  } else {
    for (const path of r.altC) {
      if (path.closed) drawPath(ctx, path.edges, path === r.largest ? green : violet, 2);
      else if ($('tails').checked || !r.largest) drawPath(ctx, path.edges, blue, 1.5);
    }
    if (!r.largest) {
      for (const e of r.C.flat())
        if (!r.value(e.bit, true)) {
          const [x, y, a, b] = line(e);
          ctx.beginPath();
          ctx.arc((x + a) / 2, (y + b) / 2, Math.max(2, 7 / cam.s), 0, Math.PI * 2);
          ctx.strokeStyle = pink;
          ctx.lineWidth = 2 / cam.s;
          ctx.stroke();
        }
    }
  }
}
function draw() {
  map('left', mode === 'both', mode === 'flip');
  map('right', true, mode !== 'real');
  magnifier();
}
function show(next) {
  const refit = (mode === 'both') !== (next === 'both');
  mode = next;
  for (const id of ['real', 'flip', 'both']) $(id).setAttribute('aria-pressed', mode === id);
  const lengths = r.C.map((p) => p.length).join(' + ') + ' edges';
  $('leftTitle').textContent = mode === 'both' ? 'Original outcome' : 'Current history';
  $('leftCount').textContent = mode === 'both' ? lengths : fmt(r.A.length) + ' fixed edges';
  $('leftKey').innerHTML =
    mode === 'both'
      ? 'The original closed paths, one interior step later.'
      : '<span class="mint">Fixed circuit</span> · <span class="amber">' +
        (mode === 'real' ? 'Neighbor' : 'Forced parts of the alternate route') +
        '</span> · <span class="pink">Contact</span>';
  $('rightTitle').textContent = mode === 'real' ? 'Next interior' : 'Switched outcome';
  $('rightCount').textContent =
    mode === 'real'
      ? lengths
      : r.largest
        ? r.largest.edges.length + ' edges · largest closure'
        : 'One edge lost';
  $('rightKey').innerHTML =
    mode === 'real'
      ? 'Closed paths guaranteed by the original contact and controls.'
      : r.largest
        ? '<span class="mint">Largest forced loop</span> · other closures in violet.'
        : '<span class="pink">Missing edge</span> · the blue route remains open under the constraints.';
  $('result').textContent =
    mode === 'real'
      ? 'The two circuits meet at ' +
        r.contacts.length +
        ' contacts. Switch the circled one to test what it changes.'
      : r.stats.map((s) => s.missing + ' of ' + s.length + ' edges').join(' and ') +
        ' must disappear. ' +
        (r.largest
          ? 'A different ' + r.largest.edges.length + '-edge circuit must close.'
          : 'The new route has more than one possible completion.');
  $('focus').disabled = mode === 'both';
  $('tails').disabled = mode === 'real' || !r.largest;
  if (refit || !cam) fit();
  else draw();
}
function load(n) {
  r = encounter(examples[n], survey);
  r.largest = r.altC.filter((p) => p.closed).sort((a, b) => b.edges.length - a.edges.length)[0];
  const link = (level, index) => '../index.html?' + new URLSearchParams({ t: r.t, level, index });
  $('one').href = $('back').href = link(0, r.i);
  $('two').href = link(0, r.j);
  $('target').href = link(1, r.targets[0]);
  $('address').textContent = 'Contact at bit ' + (r.t + BigInt(r.gate));
  $('counts').textContent =
    fmt(r.centers.size - 1) +
    ' other contact sites and 2 interior bits fixed · 2^' +
    (249 - r.rank) +
    ' compatible seeds per choice';
  $('control').textContent =
    'We fix the entire first circuit, every other incident pairing and the next interior bits at offsets ' +
    fmt(r.phase - 1) +
    ' and ' +
    fmt(r.phase) +
    ' from the window start. Including the chosen contact, the constraints have rank ' +
    r.rank +
    ' of 249.';
  $('explain').textContent =
    'Both maps use the same coordinates. The switch compares two families of valid histories. It tests a constraint on what can form in the next interior. It does not establish a force or a collision in physical time.';
  cam = null;
  show('real');
}
for (const id of ['real', 'flip', 'both']) $(id).onclick = () => show(id);
$('example').onchange = (e) => load(e.target.selectedIndex);
$('ghost').onchange = $('tails').onchange = draw;
$('reset').onclick = fit;
$('focus').onclick = () => {
  cam = { x: 0, y: 0, s: 12 };
  draw();
};
for (const id of ['left', 'right']) {
  const c = $(id);
  c.onwheel = (e) => {
    e.preventDefault();
    const s = Math.min(60, Math.max(0.15, cam.s * Math.exp(-0.002 * e.deltaY)));
    cam.x += (e.offsetX - c.clientWidth / 2) * (1 / cam.s - 1 / s);
    cam.y += (e.offsetY - c.clientHeight / 2) * (1 / cam.s - 1 / s);
    cam.s = s;
    draw();
  };
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, a: cam.x, b: cam.y };
  };
  c.onpointermove = (e) => {
    if (drag) {
      cam.x = drag.a - (e.clientX - drag.x) / cam.s;
      cam.y = drag.b - (e.clientY - drag.y) / cam.s;
      draw();
    }
  };
  c.onpointercancel = c.onpointerup = () => (drag = null);
}
window.onresize = fit;
load(0);
