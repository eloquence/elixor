function startDepth() {
  const { thumb, renderer, draw, sizeTo, fitScale, opacity } = createDepthRenderer();
  const $ = id => document.getElementById(id), fmt = n => n.toLocaleString('en-US');
  const q = new URLSearchParams(location.search);
  // Sizes: numbers and ranges, such as "97, 99-103, 127". At most 24 rows.
  const MAX_ROWS = 24;
  function parseSizes(text) {
    const out = [];
    for (const part of String(text).split(/[\s,;]+/)) {
      const r = part.match(/^(\d+)\s*[-–—]\s*(\d+)$/);
      let [a, b] = r ? [+r[1], +r[2]] : [+part, +part];
      if (!Number.isInteger(a) || !Number.isInteger(b) || !part) continue;
      if (a > b) [a, b] = [b, a];
      for (let n = Math.max(5, a); n <= Math.min(2048, b) && out.length < 4 * MAX_ROWS; n++) out.push(n);
    }
    return [...new Set(out)].slice(0, MAX_ROWS);
  }
  // Written back with runs of three or more as ranges.
  function showSizes(sizes) {
    const out = [];
    for (let i = 0; i < sizes.length; ) {
      let j = i;
      while (j + 1 < sizes.length && sizes[j + 1] === sizes[j] + 1) j++;
      if (j - i >= 2) { out.push(`${sizes[i]}-${sizes[j]}`); i = j + 1; } else out.push(sizes[i++]);
    }
    return out.join(', ');
  }
  const S = {
    sizes: parseSizes(q.get('sizes') || '97,99,100,103'),
    levels: Math.min(16, Math.max(1, Math.round(+q.get('levels')) || 6)),
    layout: q.get('layout') === 'bonds' ? 'bonds' : 'stress',
  };
  if (!S.sizes.length) S.sizes = [100];
  const windowRows = N => Math.min(16 * N, Math.floor(4194304 / N));
  function remember() {
    rememberView({ view: 'depth', sizes: S.sizes.join(','), levels: S.levels, layout: S.layout });
  }

  // ---- the workers ----
  const url = workerURL(depthJob);
  let pool = [], queue = [], cells = new Map(), rows = new Map(), total = 0, finished = 0;
  // Folds kept for this session, by the molecule's bond graph and the layout: the same molecule is folded once.
  const folds = new Map();
  let waiting = new Map();                          // key -> cells waiting for a fold in progress
  function startPool() {
    for (const w of pool) w.terminate();
    waiting = new Map();
    pool = Array.from({ length: Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1)) }, () => {
      const w = new Worker(url);
      w.onmessage = ({ data }) => {
        const c = cells.get(data.id);
        if (data.phase === 'graph') {
          if (c && data.k) { c.hash = data.hash; regroup(c.R); }
          if (!data.k) { w.busy = false; settle(c, null, data); return next(); }
          const key = data.hash + '|' + w.mode;
          if (folds.has(key)) { w.postMessage({ fold: false }); w.busy = false; settle(c, folds.get(key), data); return next(); }
          if (waiting.has(key)) { waiting.get(key).push([c, data]); w.postMessage({ fold: false }); w.busy = false; return next(); }
          waiting.set(key, []); w.key = key; w.info = data;
          return w.postMessage({ fold: true });
        }
        folds.set(w.key, data);
        settle(c, data, w.info);
        for (const [other, info] of waiting.get(w.key) || []) settle(other, data, info);
        waiting.delete(w.key); w.key = null; w.busy = false;
        next();
      };
      w.onerror = e => {
        e.preventDefault(); w.busy = false;
        const c = cells.get(w.job); if (c) none(c, 'could not fold');
        finished++;
        for (const [other] of waiting.get(w.key) || []) { if (other) none(other, 'could not fold'); finished++; }
        waiting.delete(w.key); w.key = null;
        status(); next();
      };
      return w;
    });
  }
  function next() {
    for (const w of pool) {
      if (w.busy || !queue.length) continue;
      const c = queue.shift();
      w.busy = true; w.job = c.id; w.mode = S.layout;
      w.postMessage({ id: c.id, N: c.N, row: c.row, rows: windowRows(c.N), mode: S.layout });
    }
  }
  function status() {
    $('status').classList.toggle('on', finished < total);
    $('status').lastChild.textContent = `folding ${finished + 1 > total ? total : finished + 1} of ${total}`;
  }

  // ---- the grid ----
  let rowKeys = [];
  function build() {
    startPool();
    queue = []; cells = new Map(); total = finished = 0;
    const grid = $('grid');
    grid.innerHTML = '';
    tileSize();
    rows = new Map(); rowKeys = [];
    for (const N of S.sizes) {
      const line = document.createElement('div'), rh = document.createElement('div'), tiles = document.createElement('div');
      line.className = 'row'; rh.className = 'rowhead'; rh.innerHTML = `<b>N = ${N}</b>`; tiles.className = 'tiles';
      line.append(rh, tiles); grid.append(line);
      const R = { key: N, N, cells: [], tiles, open: new Set() };
      rows.set(N, R); rowKeys.push(N);
      let row = null;
      for (let L = 0; L < S.levels; L++) {
        try { row = L === 0 ? startingRow(0n, 0, N) : inside(row); }
        catch { row = null; }
        const el = document.createElement('button');
        el.disabled = true;
        el.className = 'cell';
        tiles.append(el);
        const c = { id: `${N}/${L}`, N, L, el, R, row: row && row.join('') };
        if (!row) { none(c, L ? `no unique interior: ${N} leaves remainder 2 on division by 3` : 'no starting ring'); break; }
        cells.set(c.id, c); R.cells.push(c);
        el.innerHTML = '<span class="dot"></span>';
        el.onclick = () => c.mol && open(c);
        queue.push(c); total++;
      }
    }
    status();
    next();
  }
  // Identical interiors: a universe can repeat a history, as N = 2^k - 1 does. Show the first of each
  // set of identical molecules and fold the rest away behind a note that reveals them.
  function regroup(R) {
    const first = new Map();
    for (const c of R.cells) if (c.hash && (!first.has(c.hash) || first.get(c.hash).L > c.L)) first.set(c.hash, c);
    for (const n of R.tiles.querySelectorAll('.same')) n.remove();
    for (const c of R.cells) {
      const lead = c.hash && first.get(c.hash);
      c.twin = lead && lead !== c ? lead : null;
      c.el.style.display = c.twin && !R.open.has(c.hash) ? 'none' : '';
      c.el.classList.toggle('twin', !!c.twin);
      if (c.mol) { caption(c); if (c.stale && c.el.style.display !== 'none') thumb(c); }
    }
    for (const [hash, lead] of first) {
      const twins = R.cells.filter(c => c.twin === lead);
      if (!twins.length) continue;
      const note = document.createElement('button'), shown = R.open.has(hash), list = twins.map(c => c.L).join(', ');
      note.className = 'same';
      note.textContent = shown ? `hide ${twins.length} identical` : `${twins.length} identical interior${twins.length > 1 ? 's' : ''} hidden (${list})`;
      note.onclick = () => { shown ? R.open.delete(hash) : R.open.add(hash); regroup(R); };
      lead.el.after(note);
    }
  }
  function caption(c) {
    const cap = c.el.querySelector('.cap');
    if (cap) cap.textContent = `interior ${c.L} · ` + (c.twin ? `same as interior ${c.twin.L}` : `${fmt(c.mol.k)} edges`);
  }

  function tileSize() {
    const grid = $('grid');
    const room = grid.clientWidth - 36;
    const columns = Math.min(S.levels, Math.max(1, Math.floor(room / 155)));
    grid.style.setProperty('--tile', Math.min(540, Math.floor((room + 6) / columns) - 6) + 'px');
  }
  function none(c, text) { c.el.className = 'cell none'; c.el.textContent = text; c.el.onclick = null; }
  function settle(c, m, info) {                    // a cell's molecule has arrived (m null: there is none)
    finished++; status();
    if (!c) return;
    if (!m) { none(c, 'no closed molecule'); return; }
    c.el.disabled = false;
    c.mol = m; c.count = info.count;
    c.el.innerHTML = `<canvas></canvas><span class="cap"></span>`;
    caption(c);
    c.el.title = `N = ${c.N} · interior ${c.L} · ${fmt(m.k)} edges, ${fmt(m.bonds)} across bonds · of ${fmt(c.count)} molecules`;
    c.cv = c.el.firstChild;
    thumb(c);
  }

  // ---- one molecule, in full ----
  const full = { c: null, yaw: 0, pitch: 0.25, zoom: 1, drag: null, last: 0, auto: true };
  const dialog = $('full');
  const fc = dialog.querySelector('canvas'), big = renderer(fc);
  function open(c) {
    full.c = c; full.yaw = 0; full.pitch = 0.25; full.zoom = 1; full.auto = true;
    if (!dialog.open) dialog.showModal();
    const m = c.mol;
    if (big) { big.free(full.obj); full.obj = big.load(m); full.ink = null; }
    dialog.querySelector('.cap').innerHTML = `<b>N = ${c.N}</b> · interior <b>${c.L}</b> · its longest molecule: <b>${fmt(m.k)}</b> edges, ${fmt(m.bonds)} across bonds · ${fmt(c.count)} molecules in this history · ${S.layout === 'bonds' ? 'Bonds fold' : 'stress'}`;
  }
  dialog.onclose = () => {
    full.c = full.drag = null;
    if (big) { big.free(full.obj); full.obj = null; }
  };
  function frame(now) {
    requestAnimationFrame(frame);
    if (!full.c) { full.last = now; return; }
    const dt = Math.min(0.1, (now - full.last) / 1000); full.last = now;
    if (full.auto && !full.drag) full.yaw += dt * 0.18;
    if (!big) return draw(fc, full.c.mol, full.yaw, full.pitch, full.zoom, false);
    const [W, H, dpr] = sizeTo(fc), m = full.c.mol, sc = fitScale(m, W, H, full.pitch || 1e-9);
    if (!full.ink || full.ink.W !== W || full.ink.H !== H) full.ink = { W, H, a: opacity(m, W, H, 0, 0.25, sc, 1 / dpr, 0.4) };
    // Zooming in spreads the lines apart and zooming out crowds them: line density goes as 1/zoom,
    // so opacity goes as zoom to keep the molecule equally bright (up to full strength).
    big.draw(full.obj, W, H, full.yaw, full.pitch, sc * full.zoom, Math.min(0.95, full.ink.a * full.zoom));
  }
  requestAnimationFrame(frame);
  fc.onpointerdown = e => { full.drag = [e.clientX, e.clientY]; full.auto = false; fc.setPointerCapture(e.pointerId); };
  fc.onpointermove = e => {
    if (!full.drag) return;
    full.yaw += (e.clientX - full.drag[0]) * 0.006;
    full.pitch = Math.max(-1.5, Math.min(1.5, full.pitch + (e.clientY - full.drag[1]) * 0.006));
    full.drag = [e.clientX, e.clientY];
  };
  fc.onpointerup = fc.onpointercancel = () => { full.drag = null; };
  fc.onwheel = e => { e.preventDefault(); full.zoom = Math.max(0.3, Math.min(12, full.zoom * Math.exp(-e.deltaY * 0.0012))); };
  dialog.querySelector('.close').onclick = () => dialog.close();
  addEventListener('keydown', e => {
    if (!full.c) return;
    const dN = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0, dL = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dN && !dL) return;
    e.preventDefault();
    const seen = R => R ? R.cells.filter(c => c.mol && c.el.style.display !== 'none') : [];
    let c = null;
    if (dL) { const v = seen(full.c.R), i = v.indexOf(full.c); c = v[i + dL]; }
    else { const v = seen(rows.get(rowKeys[rowKeys.indexOf(full.c.R.key) + dN])); c = v.reduce((b, x) => !b || Math.abs(x.L - full.c.L) < Math.abs(b.L - full.c.L) ? x : b, null); }
    if (c && c.mol) { const { yaw, pitch, zoom } = full; open(c); Object.assign(full, { yaw, pitch, zoom }); }
  });

  // ---- controls ----
  $('sizes').value = showSizes(S.sizes);
  $('levels').value = S.levels;
  $('layout').value = S.layout;
  $('sizes').onchange = () => { const s = parseSizes($('sizes').value); if (s.length) S.sizes = s; $('sizes').value = showSizes(S.sizes); remember(); build(); };
  $('levels').onchange = () => { S.levels = Math.min(16, Math.max(1, Math.round(+$('levels').value) || 6)); $('levels').value = S.levels; remember(); build(); };
  $('layout').onchange = () => { S.layout = $('layout').value; remember(); build(); };
  let resizing = 0;
  addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(() => { tileSize(); for (const c of cells.values()) if (c.mol && c.cv) thumb(c); }, 150); });
  remember();
  build();
}
