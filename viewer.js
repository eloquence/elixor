// Display only. The canvas bitmap always stays at the ring's resolution.
function createViewer(stage) {
  const panel = stage.closest('.viewer');
  const get = id => panel.querySelector('#' + id);
  const wall = get('wall');
  const levels = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256, 384, 512];
  let auto = true;
  const main = makeView(stage, get('universes'));
  let views = [main];
  let focus = null;

  function makeView(port, grid) {
    const view = {port, grid, zoom: 1};
    port.ondblclick = event => change(event.shiftKey ? -1 : 1, view, event);
    // Touch uses native scrolling. Capture mouse drags outside the viewport.
    let drag;
    port.onpointerdown = event => {
      if (event.pointerType === 'touch' || event.button !== 0 || !port.classList.contains('pannable')) return;
      port.setPointerCapture(event.pointerId);
      drag = {x: event.clientX + port.scrollLeft, y: event.clientY + port.scrollTop};
    };
    port.onpointermove = event => {
      if (!drag) return;
      port.scrollLeft = drag.x - event.clientX;
      port.scrollTop = drag.y - event.clientY;
    };
    port.onlostpointercapture = () => { drag = null; };
    return view;
  }

  function visible() {
    return focus ? [focus] : views;
  }

  // Anchor zoom at a point in the grid, even when it changes from centered
  // to scrollable. Use layout dimensions rather than scaling the bitmap.
  function render(view, anchor) {
    const {grid, port, width, height} = view;
    const ratio = window.devicePixelRatio;
    if (auto && width && height) {
      const padding = view.tile ? 14 : 24;
      const fit = Math.min((port.clientWidth - padding) / width, (port.clientHeight - padding) / height);
      view.zoom = Math.min(levels.at(-1), Math.max(1, Math.floor(ratio * fit)));
    }
    for (const canvas of grid.querySelectorAll('canvas')) {
      canvas.style.width = canvas.width * view.zoom / ratio + 'px';
      canvas.style.height = canvas.height * view.zoom / ratio + 'px';
    }
    const box = grid.getBoundingClientRect();
    const rect = port.getBoundingClientRect();
    const {u, v, x, y} = anchor || {
      u: 0.5, v: 0.5, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2
    };
    port.scrollLeft += box.left + box.width * u - x;
    port.scrollTop += box.top + box.height * v - y;
    port.classList.toggle('pannable', port.scrollWidth > port.clientWidth || port.scrollHeight > port.clientHeight);
    if (view.tile) view.tile.querySelector('.magnification').textContent = view.zoom + '×';
  }

  function controls() {
    const scales = visible().map(view => view.zoom);
    get('scale').textContent = new Set(scales).size === 1 ? scales[0] + '×' : '1:1';
    get('fit').setAttribute('aria-pressed', auto);
    get('zoomOut').disabled = scales.every(z => z === 1);
    get('zoomIn').disabled = scales.every(z => z >= levels.at(-1));
  }

  function layout() {
    if (!wall.hidden) {
      // Prefer square panes, with a scrollable second page for large collections.
      const ideal = Math.round(Math.sqrt(views.length * wall.clientWidth / wall.clientHeight));
      const cols = Math.max(1, Math.min(views.length, Math.floor(wall.clientWidth / 255),
        views.length <= 3 ? views.length : ideal));
      wall.style.setProperty('--columns', focus ? 1 : cols);
    }
    for (const view of visible()) render(view);
    controls();
  }

  function refresh() {
    for (const canvas of main.grid.querySelectorAll('canvas')) {
      canvas.style.width = canvas.style.height = '';
    }
    main.width = main.grid.offsetWidth;
    main.height = main.grid.offsetHeight;
    layout();
  }

  function change(direction, target, pointer) {
    auto = false;
    for (const view of target ? [target] : visible()) {
      const next = direction > 0 ? levels.find(k => k > view.zoom) : levels.findLast(k => k < view.zoom);
      if (!next) continue;
      const box = view.grid.getBoundingClientRect();
      const rect = view.port.getBoundingClientRect();
      const x = pointer?.clientX ?? rect.left + rect.width / 2;
      const y = pointer?.clientY ?? rect.top + rect.height / 2;
      view.zoom = next;
      render(view, box.width && box.height ? {u: (x - box.left) / box.width, v: (y - box.top) / box.height, x, y} : null);
    }
    controls();
  }

  function setFocus(selected) {
    focus = selected;
    for (const view of views) {
      view.tile.hidden = !!focus && focus !== view;
      const button = view.tile.querySelector('.inspect');
      button.title = focus ? 'Back to comparison' : 'Focus on this movie';
      button.setAttribute('aria-pressed', String(view === focus));
      button.querySelector('.action').textContent = focus ? '← All' : 'Focus';
    }
    layout();
    if (selected) selected.tile.querySelector('.inspect').focus();
  }

  function makeTile(group, remove) {
    const tile = document.createElement('div');
    tile.className = 'movie';
    tile.innerHTML = `
      <div class="caption">
        <button class="inspect"><strong></strong><span class="modes"></span><span class="action"></span></button>
        <span class="magnification"></span>
        <button class="remove" title="Remove from comparison">×</button>
      </div>
      <div class="stage" role="region" tabindex="0"><div class="matrix"></div></div>`;
    const port = tile.querySelector('.stage');
    const view = makeView(port, port.firstElementChild);
    const variants = group.rings.map(ring => ring.variant.toUpperCase());
    const label = group.size + ' bits';
    tile.querySelector('strong').textContent = label;
    tile.querySelector('.modes').textContent = variants.length === 4 ? 'All four' : variants.join(' ');
    port.setAttribute('aria-label', label + ' ' + variants.join(' '));
    tile.querySelector('.inspect').onclick = () => setFocus(focus ? null : view);
    tile.querySelector('.remove').onclick = () => remove(group);
    tile.querySelector('.remove').setAttribute('aria-label', 'Remove ' + label);
    for (const ring of group.rings) view.grid.append(get('container' + ring.index));
    view.width = group.size * new Set(variants.map(v => v[1])).size;
    view.height = group.size * new Set(variants.map(v => v[0])).size;
    view.zoom = views[0]?.zoom ?? 1;
    return Object.assign(view, {group, tile});
  }

  function compare(groups, remove) {
    const previous = new Map(views.map(view => [view.group, view]));
    const added = groups.length && !previous.has(groups.at(-1));
    views = groups.map(group => previous.get(group) || makeTile(group, remove));
    for (const view of views) {
      view.tile.querySelector('.remove').hidden = views.length < 2;
      view.tile.querySelector('.action').hidden = views.length < 2;
    }
    stage.hidden = true;
    wall.hidden = false;
    wall.replaceChildren(...views.map(view => view.tile));
    setFocus(null);
    if (added) wall.scrollTop = wall.scrollHeight;
  }

  function single(group) {
    if (group) {
      for (const ring of group.rings) main.grid.append(get('container' + ring.index));
    }
    main.zoom = views[0]?.zoom ?? 1;
    views = [main];
    focus = null;
    wall.replaceChildren();
    wall.hidden = true;
    stage.hidden = false;
    refresh();
  }

  get('zoomOut').onclick = () => change(-1);
  get('zoomIn').onclick = () => change(1);
  get('scale').onclick = () => {
    auto = false;
    for (const view of visible()) view.zoom = 1;
    layout();
  };
  get('fit').onclick = () => { auto = true; layout(); };
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.target.matches('input')) return;
    if (event.key === 'Escape' && focus) setFocus(null);
  });

  const expand = get('expand');
  expand.hidden = !document.fullscreenEnabled;
  expand.onclick = () => document.fullscreenElement ? document.exitFullscreen() : panel.requestFullscreen();
  document.addEventListener('fullscreenchange', () => {
    expand.title = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    expand.setAttribute('aria-label', expand.title);
  });
  // The initial layout is synchronous. Avoid centering a second time after
  // restoring a shared viewport.
  let lastSize = [panel.clientWidth, panel.clientHeight];
  new ResizeObserver(() => {
    if (panel.clientWidth === lastSize[0] && panel.clientHeight === lastSize[1]) return;
    lastSize = [panel.clientWidth, panel.clientHeight];
    layout();
  }).observe(panel);
  function watchRatio() {
    const query = window.matchMedia('(resolution: ' + window.devicePixelRatio + 'dppx)');
    query.addEventListener('change', () => { layout(); watchRatio(); }, {once: true});
  }
  watchRatio();

  function save(uri) {
    if (!auto) uri.addQueryParam('zoom', views.map(view => view.zoom).join('.'));
    if (focus) uri.addQueryParam('focus', views.indexOf(focus) + 1);
    // Store fractions of the scroll range so the view adapts to other screens.
    for (const {port} of visible()) {
      const dx = port.scrollWidth - port.clientWidth;
      const dy = port.scrollHeight - port.clientHeight;
      if (Math.abs(port.scrollLeft - dx / 2) <= 1 && Math.abs(port.scrollTop - dy / 2) <= 1) continue;
      const x = dx ? port.scrollLeft / dx : 0.5;
      const y = dy ? port.scrollTop / dy : 0.5;
      uri.addQueryParam('pan' + (views.findIndex(v => v.port === port) + 1),
        x.toFixed(6) + ',' + y.toFixed(6));
    }
    if (wall.scrollHeight > wall.clientHeight)
      uri.addQueryParam('scroll', (wall.scrollTop / (wall.scrollHeight - wall.clientHeight)).toFixed(5));
  }

  function restore(uri) {
    const scales = (uri.getQueryParamValue('zoom') || '').split('.').map(Number);
    if (scales.length === views.length && scales.every(z => Number.isInteger(z) && z >= 1 && z <= levels.at(-1))) {
      auto = false;
      views.forEach((view, i) => { view.zoom = scales[i]; });
    }
    const selected = views[Number(uri.getQueryParamValue('focus')) - 1];
    if (selected?.tile) setFocus(selected);
    else layout();
    views.forEach(({port}, i) => {
      const pan = uri.getQueryParamValue('pan' + (i + 1));
      if (!pan) return;
      const coords = pan.split(',').map(Number);
      if (coords.length !== 2 || !coords.every(n => n >= 0 && n <= 1)) return;
      port.scrollLeft = coords[0] * (port.scrollWidth - port.clientWidth);
      port.scrollTop = coords[1] * (port.scrollHeight - port.clientHeight);
    });
    const scroll = Number(uri.getQueryParamValue('scroll'));
    if (scroll >= 0 && scroll <= 1) wall.scrollTop = scroll * (wall.scrollHeight - wall.clientHeight);
  }
  return {refresh, compare, single, save, restore};
}
