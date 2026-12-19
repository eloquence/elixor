const $ = (id) => document.getElementById(id);
const q = new URLSearchParams(location.search);
const chart = $('chart'),
  root = Math.sqrt(3);
let t,
  level = 0,
  data,
  index,
  path,
  entry,
  loop,
  bounds,
  camera,
  drag,
  anim;
function sync() {
  const params = new URLSearchParams({ t, level, index, entry });
  $('slideshow').href = '../bonds/index.html?' + new URLSearchParams({ t, level, index, sequence: index ? 'rank' : 'interiors' });
  $('space').href = 'space/index.html?' + params;
  $('depth').href = 'depth/index.html?' + params;
  $('composition').href = 'composition.html?' + new URLSearchParams({ t, level, index });
  try {
    history.replaceState(null, '', '?' + params);
  } catch {}
}
function context(c) {
  const w = c.clientWidth,
    h = c.clientHeight,
    d = devicePixelRatio;
  c.width = w * d;
  c.height = h * d;
  const ctx = c.getContext('2d');
  ctx.scale(d, d);
  return { ctx, w, h };
}
function fit() {
  const [a, b, c, d] = bounds;
  camera = {
    x: (a + b) / 2,
    y: (c + d) / 2,
    s: Math.min(
      (chart.clientWidth - 48) / (b - a),
      (chart.clientHeight - 48) / (root * (d - c)),
    ),
  };
  draw();
}
function draw() {
  const { ctx, w, h } = context(chart),
    { x, y, s } = camera;
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(s, s);
  ctx.translate(-x, -root * y);
  ctx.lineWidth = Math.min(3.2, Math.max(1, s * 0.85)) / s;
  ctx.lineJoin = 'round';
  const batch = Math.ceil(loop.count / 128) * 2;
  for (let i = 0; i < path.length - 1; i += batch) {
    ctx.strokeStyle = 'hsl(' + (172 + (148 * i) / (path.length - 1)) + ' 75% 69%)';
    ctx.beginPath();
    ctx.moveTo(path[i].x, root * path[i].y);
    for (let j = i + 1; j <= Math.min(i + batch, path.length - 1); j++)
      ctx.lineTo(path[j].x, root * path[j].y);
    ctx.stroke();
  }
  for (const p of [path[0], path.at(-1), path[entry * 2]]) {
    ctx.beginPath();
    ctx.arc(p.x, root * p.y, (p === path[entry * 2] ? 5 : 3) / s, 0, Math.PI * 2);
    ctx.fillStyle = p === path[entry * 2] ? '#ffba66' : 'white';
    ctx.fill();
  }
  ctx.restore();
  closeup();
}
function closeup() {
  const { ctx, w, h } = context($('closeup')),
    s = w / 19;
  const p = path[entry * 2],
    j = p.node >> 1;
  const sign = p.node & 1 ? -1 : 1;
  ctx.translate(w / 2, h / 2);
  ctx.font = '12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Centers of the three adjacent hexagons are (2,0), (-1,±1)
  // on one sheet. Negate on the other. Continue by the center lattice.
  for (let y = -7; y <= 7; y++)
    for (let x = -13; x <= 13; x++) {
      if ((x + y) % 2 || (x - 2 * sign) % 3) continue;
      const b = data.dual[N + j + (497 * y - x) / 2];
      if (b === undefined) continue;
      ctx.beginPath();
      for (const [a, d] of [
        [2, 0],
        [1, 1],
        [-1, 1],
        [-2, 0],
        [-1, -1],
        [1, -1],
      ])
        ctx.lineTo((x + a) * s, root * (y + d) * s);
      ctx.closePath();
      ctx.fillStyle = b ? '#305368' : '#0e1b28';
      ctx.fill();
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = '#496171';
      ctx.stroke();
      ctx.fillStyle = b ? '#f0fcff' : '#8ba5b6';
      ctx.fillText(b, x * s, root * y * s);
    }
  // Draw all boundaries once; only the selected passage is highlighted.
  for (let y = -7; y <= 7; y++)
    for (let x = -13; x <= 13; x++) {
      if ((x + y) % 2 || x % 3) continue;
      const i = N + j + (497 * y - x) / 2;
      for (let k = 0; k < 3; k++) {
        if (!data.bits[i - offset[k] - (sign < 0 ? step[k] : 0)]) continue;
        ctx.beginPath();
        ctx.moveTo(x * s, root * y * s);
        ctx.lineTo((x + sign * (k ? 1 : -2)) * s, (y + sign * [0, 1, -1][k]) * s * root);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#81cfce';
        ctx.stroke();
      }
    }
  ctx.beginPath();
  let x = 0,
    y = 0;
  for (let i = -12; i <= 12; i++) {
    const a = path[(2 * entry + i + 2 * loop.count) % (2 * loop.count)];
    const b = path[((2 * entry + i + 2 * loop.count) % (2 * loop.count)) + 1];
    if (i === -12) {
      x = a.x - p.x;
      y = a.y - p.y;
    }
    if (i === -12 && entry * 2 < 12) {
      x -= path.at(-1).x;
      y -= path.at(-1).y;
    }
    ctx.lineTo(s * x, s * root * y);
    x += b.x - a.x;
    y += b.y - a.y;
  }
  ctx.strokeStyle = '#ffba66';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fillStyle = 'white';
  ctx.fill();
  $('here').textContent = entry + 1 + ' / ' + loop.count;
  const i = N + j;
  $('inspect').textContent =
    'Bit ' +
    (t + BigInt(j)) +
    '\nFace ' +
    [data.bits[i], data.bits[i - 1], data.bits[i - N]].join('') +
    ' · next event Δ ' +
    ((path[2 * entry + 2].node >> 1) - j);
}
function stop() {
  clearInterval(anim);
  anim = null;
  $('follow').textContent = 'Follow';
}
function pick(i, pos = 0) {
  stop();
  index = Math.max(0, Math.min(i, data.loops.length - 1));
  loop = data.loops[index];
  path = data.lift(loop);
  entry = pos >= 0 && pos < loop.count ? pos : 0;
  let a = Infinity,
    b = -Infinity,
    c = Infinity,
    d = -Infinity,
    end = 0;
  for (const p of path) {
    a = Math.min(a, p.x);
    b = Math.max(b, p.x);
    c = Math.min(c, p.y);
    d = Math.max(d, p.y);
    end = Math.max(end, p.node >> 1);
  }
  bounds = [a, b, c, d];
  $('position').max = loop.count - 1;
  $('position').value = entry;
  $('number').textContent = '#' + (index + 1);
  $('prev').disabled = !index;
  $('next').disabled = index === data.loops.length - 1;
  $('size').textContent = loop.count.toLocaleString() + ' events';
  $('winding').textContent = loop.wind
    ? 'This loop winds once around the cylinder. The two endpoints on the unrolled map are the same event.'
    : 'This loop closes without winding around the cylinder.';
  $('extent').textContent =
    'Earliest bit ' + (t + BigInt(loop.start >> 1)) + ' · latest ' + (t + BigInt(end));
  const r = information(path);
  $('rank').textContent =
    r === N
      ? 'This anchored path determines the entire 249-bit seed.'
      : 'This anchored path fixes ' +
        r +
        ' of 249 independent seed constraints. ' +
        (N - r) +
        ' remain free.';
  fit();
  sync();
}
function load(addr, l = 0, i = 0, pos = 0) {
  t = addr;
  level = l;
  $('bit').value = t;
  data = survey(t, l);
  // The original player updates a supplied ring before drawing its first
  // row. The model stores precisely that preceding row as its left margin.
  $('film').href = '../index.html?1l&data=' + data.bits.slice(0, N).join('');
  $('interior').href = '../index.html?1l&data=' + data.dual.slice(0, N).join('');
  $('undo').disabled = !l;
  $('level').textContent = 'Iteration ' + l;
  $('counts').textContent =
    data.loops.length.toLocaleString() +
    ' closed · ' +
    data.loops.filter((v) => v.wind).length +
    ' winding';
  pick(i, pos);
}
function jump() {
  if (/^-?\d{1,120}$/.test($('bit').value)) load(BigInt($('bit').value));
}
$('go').onclick = jump;
$('bit').onkeydown = (e) => {
  if (e.key === 'Enter') jump();
};
$('origin').onclick = () => load(0n);
$('example').onclick = () => load(64n * BigInt(F));
$('far').onclick = () => load(10n ** 70n);
$('undo').onclick = () => load(t, level - 1);
$('iterate').onclick = () => load(t, level + 1);
$('prev').onclick = () => pick(index - 1);
$('next').onclick = () => pick(index + 1);
$('large').onclick = () => pick(0);
$('small').onclick = () => pick(data.loops.length - 1);
$('fit').onclick = fit;
function center() {
  const p = path[entry * 2];
  camera = { x: p.x, y: p.y, s: Math.max(camera.s, 7) };
  draw();
}
$('zoom').onclick = center;
$('position').oninput = (e) => {
  stop();
  entry = Number(e.target.value);
  draw();
  sync();
};
$('follow').onclick = () => {
  if (anim) {
    stop();
    sync();
    return;
  }
  $('follow').textContent = 'Pause';
  anim = setInterval(() => {
    entry = (entry + 1) % loop.count;
    $('position').value = entry;
    center();
  }, 110);
};
chart.onwheel = (e) => {
  e.preventDefault();
  const scale = Math.max(0.08, Math.min(90, camera.s * Math.exp(-e.deltaY * 0.002)));
  camera.x += (e.offsetX - chart.clientWidth / 2) * (1 / camera.s - 1 / scale);
  camera.y += ((e.offsetY - chart.clientHeight / 2) * (1 / camera.s - 1 / scale)) / root;
  camera.s = scale;
  draw();
};
chart.onpointerdown = (e) => {
  stop();
  chart.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, a: camera.x, b: camera.y };
};
chart.onpointermove = (e) => {
  if (!drag) return;
  camera.x = drag.a - (e.clientX - drag.x) / camera.s;
  camera.y = drag.b - (e.clientY - drag.y) / camera.s / root;
  draw();
};
chart.onpointerup = (e) => {
  if (!drag) return;
  if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 5) {
    let best = Infinity;
    for (let i = 0; i < path.length - 1; i += 2) {
      const d =
        (chart.clientWidth / 2 + (path[i].x - camera.x) * camera.s - e.offsetX) ** 2 +
        (chart.clientHeight / 2 + (path[i].y - camera.y) * camera.s * root - e.offsetY) ** 2;
      if (d < best) {
        best = d;
        entry = i / 2;
      }
    }
    $('position').value = entry;
    draw();
    sync();
  }
  drag = null;
};
chart.onpointercancel = () => {
  drag = null;
};
window.onresize = fit;
const param = (key) => (/^\d{1,5}$/.test(q.get(key)) ? Number(q.get(key)) : 0);
load(
  /^-?\d{1,120}$/.test(q.get('t')) ? BigInt(q.get('t')) : 0n,
  param('level'),
  param('index'),
  param('entry'),
);
