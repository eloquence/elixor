const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString('en-US');
const q = new URLSearchParams(location.search);
const param = key => /^\d{1,6}$/.test(q.get(key)) ? Number(q.get(key)) : 0;
const t = /^-?\d{1,120}$/.test(q.get('t')) ? BigInt(q.get('t')) : 0n;
const level = param('level'), data = survey(t, level);
const methods = {
  fold: 'Equal springs pull bonded sites together. Repulsion opens the bends. The calculation relaxes groups of sites first, then individual sites. These forces are drawing choices.',
  spectral: 'Three slowly varying coordinates approximate the lowest nonconstant modes of the graph Laplacian. Neighboring sites favor similar coordinates. The multiscale solver estimates these modes, so fine structure and axis orientation can vary.',
  metric: 'Each axis compares hop distances to a different pair of landmarks. The six landmarks are chosen far apart on the graph. Sites with identical distance differences coincide in this view.'
};
const styles = {
  wire: 'One line per bond. All three pairings have equal weight.',
  strand: 'Two pairings carry each filament. The third still shapes the fold. Open filaments end at the boundary of this selection.',
  weave: 'Three families of filaments share each fold. Each bond carries two families, one for each possible continuation.',
  facets: 'Three bond midpoints define one triangular facet. At incomplete sites the remaining bonds end in simple strokes.',
  parity: 'Each crossing of a closed route flips the pixel. Overlaps cancel. Rotate to see how this binary projection changes.',
  beads: 'A shaded sphere marks each occupied edge of the original circuit.'
};
let style = Object.hasOwn(styles, q.get('style')) ? q.get('style') : 'wire';
let routes;
let index, circuit, anchor, graph, edges, origin, all, chain, max, radius, layouts;
let mode = Object.hasOwn(methods, q.get('mode')) ? q.get('mode') : 'fold';
let spin = false, wave = false, time = 0, last = 0, frame;
const scene = renderer($('view'), measure);

function sync() {
  const params = new URLSearchParams({ t, level, index, entry: Math.floor(anchor/2) });
  $('back').href = '../index.html?' + params;
  params.set('site', anchor);
  params.set('mode', mode);
  params.set('scope', $('scope').value);
  params.set('style', style);
  params.set('color', $('color').value);
  if (style === 'strand' || style === 'parity') params.set('omit', $('omit').value);
  if (!$('traceTools').hidden && $('closed').checked) params.set('closed', '1');
  try { history.replaceState(null, '', '?' + params); } catch {}
}

function select(i, site = 0) {
  index = Math.max(0, Math.min(i, data.loops.length - 1));
  $('rank').value = index + 1;
  $('prev').disabled = index === 0;
  $('next').disabled = index === data.loops.length - 1;
  circuit = circuitSites(data.lift(data.loops[index]));
  anchor = site % circuit.size;
  scope();
  compare();
}

function compare() {
  const across = neighborhood(data.bits, circuit, anchor, 2048, true);
  const within = distances(circuit, anchor).volume;
  $('reference').textContent = 'Starting site · ' + 'XYZ'[circuit.ports[anchor]] +
    ' at bit ' + (t + BigInt(circuit.bits[anchor]));
  $('results').replaceChildren();
  for (let r = 8; r <= 2048; r *= 2) {
    const row = $('results').insertRow();
    const growth = across[r] / across[r/2];
    for (const n of [r, Math.min(2*r+1, circuit.size), count(within,r), across[r]])
      row.insertCell().textContent = fmt(n);
    const bar = row.insertCell();
    bar.style.setProperty('--fill', Math.min(100, 20 * growth) + '%');
    bar.textContent = growth.toFixed(2) + '×';
  }
  $('compare').disabled = true;
  sync();
}

function scope() {
  const depth = Number($('scope').value);
  graph = depth ? neighborhood(data.bits, circuit, anchor, depth) : circuit;
  edges = bonds(graph);
  routes = [];
  configureStyle(style);
  layouts = {};
  $('stamp').textContent = 'Iteration ' + level + ' · #' + (index + 1) + ' · ' + fmt(graph.size) + ' sites';
  const open = graph.size * 3 - 2 * edges.u.length;
  $('totals').textContent = fmt(edges.u.length) + ' bonds · ' + fmt(open) + ' open';
  $('contacts').textContent = depth ?
    'Open ends lead beyond the chosen radius. Distances from the center are exact in the full graph.' :
    fmt(edges.u.length - graph.size) + ' hexagon bonds stay inside this molecule. Open ends lead to other paths.';
  $('scopeNote').textContent = depth ?
    'All paths follows face, check and hexagon bonds equally from the starting site. Clicking another site measures within this fixed patch. The gold curve follows only its face and check bonds.' :
    'One molecule retains the circuit and every internal hexagon bond. Select All paths to cross its open ends. The gold curve follows the circuit without those shortcuts.';
  measure(depth ? 0 : anchor);
  view(mode);
}

function view(next) {
  mode = next;
  sync();
  for (const id of Object.keys(methods)) $(id).setAttribute('aria-pressed', id === mode);
  $('method').textContent = methods[mode];
  scene.fit();
  const current = layouts;
  $('busy').hidden = !!layouts[mode];
  function render() {
    if (mode !== next || current !== layouts) return;
    layouts[mode] ??= mode === 'metric' ? metricLayout(graph) : embed(edges, mode);
    $('busy').hidden = true;
    draw();
  }
  if (layouts[mode]) render();
  else requestAnimationFrame(() => requestAnimationFrame(render));
}

function measure(i) {
  stopWave();
  origin = i;
  $('compare').disabled = graph !== circuit || i === anchor;
  $('compare').hidden = graph !== circuit;
  all = distances(graph, i);
  chain = distances(graph, i, true);
  max = all.volume.length - 1;
  $('radius').max = max;
  $('source').textContent = 'From ' + 'XYZ'[graph.ports[i]] + ' at bit ' + (t + BigInt(graph.bits[i])) + '. Farthest site · ' + fmt(max) + ' hops.';
  reach(max);
}

function configureStyle(next) {
  style = next;
  for (const id of Object.keys(styles)) $(id).setAttribute('aria-pressed', id === style);
  $('description').textContent = styles[style];
  $('color').disabled = style === 'parity';
  $('traceTools').hidden = !['strand','weave','parity'].includes(style);
  $('routeLabel').hidden = style === 'weave';
  $('closedLabel').hidden = style === 'parity';
  if (!$('traceTools').hidden) {
    const choices = style === 'weave' ? [0,1,2] : [+$('omit').value];
    let loops = 0, paths = 0;
    for (const c of choices) {
      routes[c] ??= tracePairs(graph, c);
      loops += routes[c].loops;
      paths += routes[c].paths;
    }
    $('traceCount').textContent = fmt(loops) + ' closed · ' + fmt(paths) + ' open' +
      (($('closed').checked || style === 'parity') && !loops ? ' · No closed routes in this selection' : '');
  }
}

function draw() {
  const color = $('color').value;
  $('key').textContent = style === 'parity' ? 'Black · odd crossings / White · even crossings / Open paths excluded' : {
    distance: 'Mint → blue → rose · increasing hops from the gold ring',
    pair: style === 'weave' ? 'Mint · check + hexagon / Blue · hexagon + face / Amber · face + check' :
      'Mint · face     /     Blue · check     /     Amber · hexagon',
    ink: 'Single ink · brightness indicates depth',
    cut: 'Amber · a bond leaves the view     /     Mint · all three bonds present'
  }[color];
  if (layouts[mode]) scene.show({ xyz: layouts[mode], graph, edges, origin, distance: all.d, radius, max, color,
    style, routes, omit: +$('omit').value, closed: $('closed').checked });
}

const count = (v, r) => v[Math.min(v.length - 1, r)];
function reach(r) {
  radius = r;
  $('radius').value = r;
  $('hops').textContent = fmt(r) + ' hops';
  $('volume').textContent = fmt(all.volume[r]) + ' sites';
  const half = Math.floor(r/2);
  const exponent = half ? Math.log(all.volume[r] / all.volume[half]) / Math.log(r / half) : 0;
  $('growth').textContent = 'Path alone reaches ' + fmt(count(chain.volume,r)) + ' sites. ' +
    (half ? 'Growth exponent from ' + fmt(half) + ' to ' + fmt(r) + ' hops · ' + exponent.toFixed(2) + '.' : '');
  plot();
  draw();
}

function plot() {
  const canvas = $('plot'), ratio = devicePixelRatio;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * ratio; canvas.height = h * ratio;
  const c = canvas.getContext('2d');
  c.scale(ratio, ratio);
  const x = r => 9 + Math.log(Math.max(1,r)) / Math.log(max) * (w - 18);
  const y = n => h - 18 - Math.log(n) / Math.log(graph.size) * (h - 30);
  c.font = '11px monospace';
  c.fillStyle = '#9bb1c4';
  c.strokeStyle = '#2c4050';
  for (let r = 1; r <= max; r *= max > 256 ? 10 : 4) {
    c.fillText(r, Math.min(w-32,x(r)-3), h-3);
    c.beginPath(); c.moveTo(x(r),8); c.lineTo(x(r),h-18); c.stroke();
  }
  for (const [v, color] of [[chain.volume, '#ffbf78'],[all.volume, '#83ebcf']]) {
    c.strokeStyle = color;
    c.lineWidth = 1.8;
    c.beginPath();
    for (let r = 1; r <= max; r++) c.lineTo(x(r), y(count(v,r)));
    c.stroke();
    c.fillStyle = color;
    c.beginPath(); c.arc(x(radius), y(count(v,radius)), 3.5, 0, 2*Math.PI); c.fill();
  }
}

function stopWave() {
  wave = false;
  $('wave').textContent = 'Send wave';
}
function animate(now) {
  frame = null;
  const dt = Math.min(120, now - last);
  last = now;
  if (spin) scene.turn(dt * 0.00036);
  if (wave) {
    time += dt;
    const r = Math.min(max, Math.floor(max * (time / 7000) ** 2));
    if (r !== radius) reach(r);
    if (r === max) stopWave();
  }
  if (wave || spin) start();
}
function start() { frame ??= requestAnimationFrame(animate); }
$('wave').onclick = () => {
  if (wave) return stopWave();
  if (radius === max) reach(0);
  time = Math.sqrt(radius / max) * 7000;
  wave = true;
  $('wave').textContent = 'Pause wave';
  start();
};
$('spin').onclick = () => {
  spin = !spin;
  $('spin').textContent = spin ? 'Stop rotation' : 'Rotate';
  if (spin) start();
};
$('full').onclick = () => { stopWave(); reach(max); };
$('radius').oninput = e => { stopWave(); reach(+e.target.value); };
$('plot').onpointerdown = e => {
  stopWave();
  reach(Math.round(max ** Math.max(0, Math.min(1, (e.offsetX-9)/($('plot').clientWidth-18)))));
};
$('home').onclick = () => measure(graph === circuit ? anchor : 0);
$('compare').onclick = () => { anchor = origin; compare(); };
$('fit').onclick = scene.fit;
$('plus').onclick = () => scene.zoom(1.5);
$('minus').onclick = () => scene.zoom(1/1.5);
$('scope').onchange = () => {
  if (graph === circuit && origin !== anchor) { anchor = origin; compare(); }
  scope();
};
function restyle(next) {
  configureStyle(next);
  sync();
  draw();
}
for (const id of Object.keys(styles)) $(id).onclick = () => restyle(id);
for (const id of ['color','omit','closed']) $(id).onchange = () => restyle(style);
$('rank').max = data.loops.length;
$('rank').onchange = () => select(Math.round(Number($('rank').value) || 1) - 1);
$('prev').onclick = () => select(index - 1);
$('next').onclick = () => select(index + 1);
$('largest').onclick = () => select(0);
$('small').onclick = () => select(data.loops.length - 1);
$('example').onclick = () => select(39);
for (const id of Object.keys(methods)) $(id).onclick = () => view(id);
window.onresize = plot;
if (['16','32','64','128'].includes(q.get('scope'))) $('scope').value = q.get('scope');
if (['pair','cut','ink'].includes(q.get('color'))) $('color').value = q.get('color');
if (['0','1','2'].includes(q.get('omit'))) $('omit').value = q.get('omit');
$('closed').checked = q.get('closed') === '1';
select(param('index'), /^\d{1,7}$/.test(q.get('site')) ? Number(q.get('site')) : 2 * param('entry'));
