(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const fmt = n => n.toLocaleString('en-US');
  const scene = renderer($('view'));
  const query = new URLSearchParams(location.search);
  const number = key => /^\d{1,6}$/.test(query.get(key)) ? Number(query.get(key)) : 0;
  let size, sequence, bit, level, seconds;
  let preferred = query.get('sequence') === 'rank' ? 'rank' : 'interiors';
  let worker, pending, current, target, total;
  const cache = new Map();
  let playing = true, elapsed = 0, last = null;

  function message(text) {
    $('status').textContent = text;
    $('status').hidden = !text;
  }

  function timing(value) {
    seconds = Math.max(0.25, Math.min(3600, value));
    $('seconds').value = seconds;
    $('faster').disabled = seconds <= 0.25;
    $('slower').disabled = seconds >= 3600;
    sync();
  }

  function sync() {
    if (current == null) return;
    const params = new URLSearchParams({ size, sequence, seconds, t: bit,
      level: sequence === 'interiors' ? level + current : level,
      index: sequence === 'rank' ? current : 0 });
    $('inspect').href = '../circuits/space/index.html?' + params;
    $('inspect').hidden = size !== 249 || !total;
    try { history.replaceState(null, '', '?' + params); } catch {}
  }

  function playback(run) {
    playing = run;
    $('play').textContent = playing ? 'Pause' : 'Play';
    last = null;
  }

  function controls() {
    const busy = target != null;
    $('prev').disabled = $('reset').disabled = busy || !current;
    $('next').disabled = busy || !total;
    $('fit').disabled = current == null || !total;
  }

  function successor(i) {
    return sequence === 'rank' ? (i + 1) % total : i + 1;
  }

  function request(i) {
    if (pending != null || cache.has(i)) return;
    pending = i;
    worker.postMessage({ position: i });
  }

  function show(i) {
    target = i;
    controls();
    if (!cache.has(i)) {
      message('Folding slide ' + fmt(i + 1) + '…');
      request(i);
      return;
    }
    const slide = cache.get(i);
    current = i;
    total = slide.total;
    target = null;
    elapsed = 0;
    last = null;
    $('elapsed').style.transform = 'scaleX(0)';
    $('slide').textContent = !total ? '' : sequence === 'rank' ? fmt(i+1) + ' / ' + fmt(total) : 'Slide ' + fmt(i+1);
    const iteration = level + (sequence === 'interiors' ? i : 0);
    $('stamp').textContent = '1L · ' + size + '  /  ' + (iteration ? 'Interior ' + fmt(iteration) : 'Original history');
    $('view').style.visibility = total ? 'visible' : 'hidden';
    $('stats').textContent = '';
    if (!total) {
      message('No complete circuit in this window. Try another size, such as 127 or 249.');
      playback(false);
      $('play').disabled = true;
    } else {
      message('');
      scene.show(slide.drawing);
      $('stats').textContent = fmt(slide.events) + ' events · ' + fmt(slide.drawing.edges.u.length) + ' bonds';
      const next = successor(i);
      for (const k of cache.keys()) if (k !== i && k !== i-1 && k !== next) cache.delete(k);
      request(next);
    }
    controls();
    sync();
  }

  function failed(reason) {
    playback(false);
    worker?.terminate();
    $('play').disabled = $('next').disabled = $('prev').disabled = $('reset').disabled = true;
    message(reason + ' Reload the universe to try again.');
  }

  function load(n, start = 0n, iteration = 0, rank = 0) {
    worker?.terminate();
    cache.clear();
    current = pending = null;
    total = 0;
    size = n;
    bit = start;
    level = iteration;
    const unique = size % 3 !== 2;
    sequence = unique ? preferred : 'rank';
    if ($('size').valueAsNumber !== size) $('size').value = size;
    $('sequence').options[0].disabled = !unique;
    $('sequence').value = sequence;
    $('note').hidden = unique;
    $('note').textContent = 'Size ' + n + ' has no unique next interior. Showing circuits by length.';
    const duration = windowRows(n) === 16*n ? '16 frames' : fmt(windowRows(n)) + ' rows';
    $('description').textContent = (sequence === 'rank' ? 'Longest to shortest in one window' :
      'Largest circuit in each interior') + ' · ' + duration + ' from bit ' + bit;
    $('stamp').textContent = '1L · ' + n;
    $('stats').textContent = $('slide').textContent = '';
    $('view').style.visibility = 'hidden';
    $('inspect').hidden = true;
    $('elapsed').style.transform = 'scaleX(0)';
    $('play').disabled = false;
    playback(true);
    target = sequence === 'rank' ? rank : 0;
    controls();
    message('Folding the first molecule…');
    try {
      worker = makeWorker();
    } catch (error) {
      failed(error.message);
      return;
    }
    worker.onerror = event => failed(event.message || 'Unable to prepare the fold.');
    worker.onmessage = ({ data }) => {
      pending = null;
      if (data.error) return failed(data.error);
      const i = sequence === 'rank' && data.total ? data.rank : data.position;
      cache.set(i, data);
      if (target === data.position) {
        show(i);
      } else if (target != null) request(target);
    };
    pending = target;
    worker.postMessage({ config: { size, bit, level, sequence }, position: target });
  }

  function tick(now) {
    if (playing && current != null && target == null && !document.hidden) {
      const dt = last == null ? 0 : (now - last) / 1000;
      last = now;
      elapsed += dt;
      scene.turn(dt * 2 * Math.PI / seconds);
      $('elapsed').style.transform = 'scaleX(' + Math.min(1, elapsed / seconds) + ')';
      if (elapsed >= seconds) {
        const next = successor(current);
        if (cache.has(next)) show(next);
        else $('slide').textContent = 'Folding next…';
      }
    }
    requestAnimationFrame(tick);
  }

  const sizeInput = $('size');
  let sizeTimer;
  function applySize() {
    clearTimeout(sizeTimer);
    if (sizeInput.validity.valid && sizeInput.valueAsNumber !== size) load(sizeInput.valueAsNumber);
  }
  sizeInput.oninput = () => {
    clearTimeout(sizeTimer);
    sizeTimer = setTimeout(applySize, 150);
  };
  sizeInput.onchange = applySize;
  sizeInput.onblur = () => {
    if (!sizeInput.validity.valid) sizeInput.value = size;
  };
  $('settings').onsubmit = e => {
    e.preventDefault();
    applySize();
  };
  $('sequence').onchange = () => {
    const at = level + (sequence === 'interiors' ? current || 0 : 0);
    preferred = $('sequence').value;
    load(size, bit, at);
  };
  $('play').onclick = () => playback(!playing);
  $('prev').onclick = () => show(current - 1);
  $('next').onclick = () => show(successor(current));
  $('reset').onclick = () => show(0);
  $('fit').onclick = scene.fit;
  $('faster').onclick = () => timing(seconds/2);
  $('slower').onclick = () => timing(seconds*2);
  $('seconds').onchange = e => timing(e.target.validity.valid ? +e.target.value : seconds);
  $('seconds').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('screen').hidden = !document.fullscreenEnabled;
  $('screen').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('player').requestFullscreen();
  document.onfullscreenchange = () => { $('screen').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; };
  document.onvisibilitychange = () => { last = null; };
  document.onkeydown = e => {
    if (e.target.closest('input,select,button,summary') || e.altKey || e.ctrlKey || e.metaKey) return;
    const id = { ' ': 'play', ArrowLeft: 'prev', ArrowRight: 'next' }[e.key];
    if (id) { e.preventDefault(); $(id).click(); }
  };

  const n = number('size');
  const initial = n >= 3 && n <= 4096 ? n : 249;
  const start = /^-?\d{1,120}$/.test(query.get('t')) ? BigInt(query.get('t')) : 0n;
  timing(Number(query.get('seconds')) || 10);
  load(initial, start,
    initial % 3 === 2 ? 0 : number('level'), number('index'));
  requestAnimationFrame(tick);
})();
