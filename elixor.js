var multiverse = []; // made globally visible so we can poke at it
var ECA = {};

(function() {
  'use strict';
  var index = 0; // keeps track of all universes ever made
  const variants = ['1l', '1r', '2l', '2r'];
  const groups = [];
  const frameBuffers = new WeakMap();
  var fps = 30;
  var paused = false;
  var godmode = false;
  var defaultSize = 249; // if no query is specified
  var showECA = false; // whether to show an elementary CA for comparison
  const query = new Uri(window.location.search);
  var settings = getInitialSettings();
  var interiors = settings.interiors;
  var iteration = settings.level;
  var address = settings.address;
  var calculation = null;
  if (interiors) {
    fps = 2;
    $('#interiorStatus').prop('hidden', false);
    $('#solo').prop('hidden', true);
  }

  const viewer = $('.stage')[0] && createViewer($('.stage')[0]);
  makeUniverseGrid();
  restoreSetup();
  setupEvents();
  $('#current').val(settings.size);
  $('#fps').val(fps);
  updateLink();
  if (paused) drawFrame();
  updateMultiverse();

  function validSize(size) {
    // Each frame visits size squared cells per universe.
    return Number.isInteger(size) && size > 0 && size <= 4096;
  }

  function resetECA() {
    ECA.data = new Array(ECA.size).fill(0);
    ECA.data[0] = 1;
  }

  function makeUniverseGrid() {
    var firstNew = multiverse.length;
    // The four quadrants draw in sequence, so they can share one pixel buffer.
    const frame = new ImageData(settings.size, settings.size);

    variants.forEach(function(variant) {

      // Set checkboxes
      $('#' + variant).prop('checked', settings[variant]);

      // Create the universe(s)
      if (settings[variant]) {
        var universe = {};
        frameBuffers.set(universe, frame);
        universe.size = settings.size;
        universe.data = settings.data ? settings.data.slice() : new Array(settings.size).fill(undefined);
        setVariant(universe, variant);
        makeUniverse(universe, variant);
      }
    });

    const rings = multiverse.slice(firstNew);
    if (rings.length) groups.push({size: settings.size, seed: settings.data, rings});
    $('#godmode').prop('disabled', !groups.length);
    if (!godmode && showECA) {
      addComparison();
    }
    if (godmode) updateWall();
    else if (viewer) viewer.refresh();
    resetPeriod();
    if (paused) drawFrame(firstNew);
  }

  function addComparison() {
    ECA.size = settings.size;
    resetECA();
    $('#universes').append('<div class="container comparison"><canvas id="ECA" width="' + settings.size + '" height="' + settings.size + '"></canvas></div>');
  }

  function updateWall() {
    $('#addGroup').prop('disabled', !variants.some(key => settings[key]));
    if (viewer) viewer.compare(groups, removeGroup);
    updateLink();
  }

  function removeGroup(group) {
    if (groups.length <= 1 || !groups.includes(group)) return;
    groups.splice(groups.indexOf(group), 1);
    multiverse = groups.flatMap(item => item.rings);
    updateWall();
    resetPeriod();
  }

  function setGodMode(enabled) {
    godmode = enabled;
    $('#addGroup').prop('hidden', !enabled);
    $('#randomize').prop('textContent', enabled ? 'Randomize all' : 'Randomize');
    $('#reboot').prop('textContent', enabled ? 'Reboot all' : 'Reboot');
    $('#universeLabel').prop('textContent', enabled ? 'New ring size' : 'Ring size');
    if (enabled) {
      $('#modeHint').prop('textContent', 'You can now compare universes of different sizes.');
      $('.comparison').remove();
      // Interior playback uses a different clock. Continue with its current
      // ring under the ordinary rule when joining a comparison.
      if (interiors) {
        interiors = false;
        $('#interiorStatus').prop('hidden', true);
        $('#solo').prop('hidden', false);
        $('#paired').prop('href', 'circuits/index.html?play');
      }
      settings.size = settings.size === 4096 ? 4095 : settings.size + 1;
      settings.data = undefined;
      $('#current').val(settings.size);
      updateWall();
    } else {
      $('#modeHint').prop('textContent', 'Compare multiple sizes side by side.');
      const first = groups[0];
      if (first) {
        groups.length = 1;
        multiverse = first.rings.slice();
        settings.size = first.size;
        settings.data = first.seed;
        $('#current').val(first.size);
        for (const key of variants) {
          settings[key] = first.rings.some(ring => ring.variant === key);
          $('#' + key).prop('checked', settings[key]);
        }
      }
      if (showECA) {
        addComparison();
        if (paused) updateECA();
      }
      if (viewer) viewer.single(first);
      updateLink();
    }
    resetPeriod();
  }

  function addGroup() {
    if (!godmode || !variants.some(key => settings[key])) return;
    const size = Number($('#current').val());
    if (!validSize(size)) return;
    settings.size = size;
    makeUniverseGrid();
  }

  function resetPeriod(message = '') {
    if (calculation) calculation.terminate();
    calculation = null;
    $('#periodPanel').prop('hidden', interiors || !multiverse.length);
    $('#periodResult').prop('textContent', message);
    $('#calculate').prop('textContent', 'Calculate period');
  }

  function calculatePeriod() {
    if (calculation) return resetPeriod('Calculation canceled.');
    // Keep file:// playback working without fetching a worker script.
    const source = moviePeriod.toString() + `
      onmessage = ({ data }) => {
        const frames = moviePeriod(data, progress => postMessage({ progress }));
        postMessage({ frames });
      };`;
    const url = URL.createObjectURL(new Blob([source], {type: 'text/javascript'}));
    const failure = 'Could not calculate the period in this browser.';
    try {
      const worker = new Worker(url);
      calculation = worker;
      $('#calculate').prop('textContent', 'Cancel calculation');
      $('#periodResult').prop('textContent', 'Checking the rings…');
      worker.onmessage = ({ data }) => {
        if (worker !== calculation) return;
        if (data.progress) {
          $('#periodResult').prop('textContent', data.progress);
          return;
        }
        resetPeriod(data.frames + (data.frames === 1n ? ' frame' : ' frames'));
      };
      worker.onerror = () => {
        if (worker === calculation) resetPeriod(failure);
      };
      worker.postMessage(multiverse.map(({ data, compareRight }) => ({ data, compareRight })));
    } catch (error) {
      resetPeriod(failure);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function setVariant(universe, type) {
    switch (type) {
      case '1l':
        universe.moveLeft = false;
        universe.compareRight = false;
        break;
      case '1r':
        universe.moveLeft = true;
        universe.compareRight = true;
        break;
      case '2l':
        universe.moveLeft = true;
        universe.compareRight = false;
        break;
      case '2r':
        universe.moveLeft = false;
        universe.compareRight = true;
        break;
    }
  }

  // The first movie keeps the original Elixor URL format. A comparison
  // adds one size.mask pair per extra movie, in 1L, 1R, 2L, 2R order.
  function movieSpec(size, selected) {
    return size + '.' + variants.map(key => selected(key) ? '1' : '0').join('');
  }

  function applySpec(spec) {
    const match = /^(\d{1,4})\.([01]{4})$/.exec(spec);
    if (!match || !validSize(Number(match[1]))) return false;
    settings.size = Number(match[1]);
    variants.forEach((key, i) => {
      settings[key] = match[2][i] === '1';
      $('#' + key).prop('checked', settings[key]);
    });
    return true;
  }

  function restoreSetup() {
    const draft = query.getQueryParamValue('god');
    if (draft && !interiors && groups.length) {
      setGodMode(true);
      for (const spec of query.getQueryParamValues('add')) {
        if (applySpec(spec) && variants.some(key => settings[key])) makeUniverseGrid();
      }
      applySpec(draft);
      $('#addGroup').prop('disabled', !variants.some(key => settings[key]));
    }
    const speed = query.getQueryParamValue('fps');
    if (speed === 'MAX') fps = speed;
    else if (/^([1-9]|[1-5]\d|60)$/.test(speed)) fps = Number(speed);
    if (query.getQueryParamValue('paused') === null) setPaused(true);
    if (viewer) viewer.restore(query);
  }

  function updateLink() {
    const first = groups[0];
    const size = godmode ? first.size : settings.size;
    const seed = godmode ? first.seed : settings.data;
    $('#bonds').prop('href', 'bonds/index.html?size=' + size);
    const uri = new Uri(window.location.href.split(/[?#]/)[0]);
    uri.addQueryParam('size', size);
    const selected = variants.filter(key => godmode ?
      first.rings.some(ring => ring.variant === key) : settings[key]);
    if (!selected.length) uri.addQueryParam('none', null);
    else if (selected.length < variants.length)
      selected.forEach(key => uri.addQueryParam(key, null));
    if (interiors && settings.address !== undefined) {
      uri.addQueryParam('t', settings.address);
      uri.addQueryParam('level', settings.level);
    } else if (seed) uri.addQueryParam('data', seed.join(''));
    if (interiors) uri.addQueryParam('interiors', null);
    if (showECA) uri.addQueryParam('ECA', settings.rule);
    if (godmode) {
      uri.addQueryParam('god', movieSpec(settings.size, key => settings[key]));
      for (const group of groups.slice(1)) {
        uri.addQueryParam('add', movieSpec(group.size, key => group.rings.some(r => r.variant === key)));
      }
    }
    if (fps !== (interiors ? 2 : 30)) uri.addQueryParam('fps', fps);
    if (paused) uri.addQueryParam('paused', null);
    if (viewer) viewer.save(uri);
    $('#share').prop('href', uri.toString());
  }

  function setPaused(value) {
    paused = value;
    $('#pause').prop('ariaPressed', String(paused));
    $('#pause').prop('textContent', paused ? 'Resume' : 'Pause');
  }

  function setupShortcuts() {
    const actions = new Map([
      ['p', 'pause'], [' ', 'pause'], ['[', 'slower'], [']', 'faster'],
      ['j', 'prev'], ['k', 'next'], ['r', 'randomize'], ['b', 'reboot'],
      ['g', 'godmode'], ['a', 'addGroup'], ['c', 'calculate'],
      ['+', 'zoomIn'], ['=', 'zoomIn'], ['-', 'zoomOut'],
      ['0', 'fit'], ['1', 'scale'], ['f', 'expand']
    ]);
    const repeatable = new Set(['slower', 'faster', 'prev', 'next', 'zoomIn', 'zoomOut']);
    window.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target.isContentEditable || target.matches('input:not([type=checkbox]), textarea, select')) return;
      const key = event.key.toLowerCase();
      // Leave native activation and page scrolling alone when a control has focus.
      if (key === ' ' && (event.shiftKey || target.closest('button, input, summary, a'))) return;
      if (key === '.') {
        event.preventDefault();
        if (!paused) setPaused(true);
        drawFrame();
        return;
      }
      const id = actions.get(key);
      if (!id) return;
      const control = $('#' + id)[0];
      if (control.disabled || control.closest('[hidden]')) return;
      event.preventDefault();
      if (!event.repeat || repeatable.has(id)) control.click();
    });
  }

  function setupEvents() {
    setupShortcuts();
    if (viewer) connectShareLink($('#share')[0], updateLink);
    // History navigation can restore checkbox state without firing a click.
    const syncGodMode = () => $('#godmode').prop('checked', godmode);
    syncGodMode();
    window.addEventListener('pageshow', syncGodMode);

    $('#calculate').click(calculatePeriod);
    $('#addGroup').click(addGroup);
    $('#prev').click(function() {
      var val = Number($('#current').val());
      val--;
      if (val > 0) {
        $('#current').val(val);
        $('#current').blur();
      }
    });
    $('#next').click(function() {
      var val = Number($('#current').val());
      val++;
      $('#current').val(val);
      $('#current').blur();
    });

    $('#current').blur(function(event) {
      var size = Number($(this).val());
      if (size === settings.size && event && event.originalEvent) return;
      if (!validSize(size)) {
        $(this).val(settings.size);
        return;
      }
      if (size !== settings.size)
        settings.data = undefined;
      settings.size = size;
      if (godmode) return;
      if (interiors) {
        iteration = settings.level;
        address = settings.address;
        if (size !== 249 || !settings['1l'] || settings['1r'] || settings['2l'] || settings['2r']) {
          interiors = false;
          $('#interiorStatus').prop('hidden', true);
          $('#solo').prop('hidden', false);
          $('#paired').prop('href', 'circuits/index.html?play');
        }
      }
      cleanUp();
      updateLink();
      makeUniverseGrid();
    });

    $('#current').keyup(function(e) {
      if (e.which == 13) {
        if (godmode) addGroup();
        else $('#current').blur();
      }
    });

    $('#fps').keyup(function(e) {
      if (e.which == 13) {
        $('#fps').blur();
      }
    });

    $('#fps').blur(function() {
      const input = String($(this).val()).trim().toUpperCase();
      const value = Number(input);
      if (input === 'MAX')
        fps = 'MAX';
      else if (Number.isInteger(value) && value >= 1 && value <= 60)
        fps = value;
      $(this).val(fps);
    });

    $('#slower').click(function() {
      fps = fps === 'MAX' ? 60 : Math.max(1, fps - Math.ceil(fps / 3));
      $('#fps').val(fps);
    });
    $('#faster').click(function() {
      fps = fps === 'MAX' || fps === 60 ? 'MAX' : Math.min(60, fps + Math.ceil(fps / 3));
      $('#fps').val(fps);
    });
    $('#pause').click(function() {
      setPaused(!paused);
    });

    $('#randomize').click(function() {
      resetPeriod();
      iteration = 0;
      address = undefined;
      multiverse.forEach(function(universe) {
        universe.data.forEach(function(ele, ind, arr) {
          arr[ind] = Math.round(Math.random());
        });

      });
      if (showECA && !godmode) {
        ECA.data.forEach(function(ele, ind, arr) {
          arr[ind] = Math.round(Math.random());
        });
      }
      if (paused) drawFrame();
    });

    $('#reboot').click(function() {
      resetPeriod();
      iteration = settings.level;
      address = settings.address;
      multiverse.forEach(function(universe) {
        if (interiors)
          universe.data = settings.data.slice();
        else
          universe.data.fill(1);
      });
      if (showECA && !godmode)
        resetECA();
      if (paused) drawFrame();
    });

    $('#godmode').click(function() {
      setGodMode($(this).is(':checked'));
    });

    $('#1l,#1r,#2l,#2r').click(function() {
      settings[$(this).attr('id')] = $(this).is(':checked');
      if (!godmode) $('#current').blur();
      else $('#addGroup').prop('disabled', !variants.some(key => settings[key]));
    });

  }

  function getInitialSettings() {
    var rv = {};
    const uri = query;

    var queryData = uri.getQueryParamValue('data');
    var querySize = Number(uri.getQueryParamValue('size'));
    if (queryData && validSize(queryData.length) && /^[01]+$/.test(queryData)) {
      rv.size = queryData.length;
      rv.data = queryData.split('').map(Number);
    } else if (validSize(querySize)) {
      rv.size = querySize;
    } else {
      rv.size = defaultSize;
    }

    var queryECA = uri.getQueryParamValue('ECA');
    if (/^\d+$/.test(queryECA) && Number(queryECA) <= 255) {
      showECA = true;
      rv.rule = Number(queryECA);
      var rule = rv.rule.toString(2).split('').map(function(ele) { return Number(ele); } );
      while (rule.length < 8)
        rule.unshift(0);
      ECA.rule = rule;
    }

    // Which universes to show, query string has format 1l&2l, etc., without
    // assignment
    var vq = [uri.getQueryParamValue('1l') === null, uri.getQueryParamValue('1r') === null,
      uri.getQueryParamValue('2l') === null, uri.getQueryParamValue('2r') === null
    ];

    // By default we sow all of them
    if (vq.indexOf(true) === -1 && uri.getQueryParamValue('none') !== null)
      vq = [true, true, true, true];

    rv['1l'] = vq[0];
    rv['1r'] = vq[1];
    rv['2l'] = vq[2];
    rv['2r'] = vq[3];
    rv.interiors = uri.getQueryParamValue('interiors') === null && rv.size === 249 &&
      rv['1l'] && !rv['1r'] && !rv['2l'] && !rv['2r'] && !showECA;
    rv.level = 0;
    if (rv.interiors && !rv.data) {
      var t = uri.getQueryParamValue('t');
      var level = uri.getQueryParamValue('level');
      rv.address = /^-?\d{1,120}$/.test(t) ? t : '0';
      rv.level = /^\d{1,5}$/.test(level) ? Number(level) : 0;
      rv.data = startingRow(BigInt(rv.address), rv.level);
    }
    return rv;
  }


  function makeUniverse(universe, variant) {
    index++;
    universe.index = index;
    var size = universe.size;
    universe.variant = variant;
    var row = Number(variant[0]);
    var column = variant[1] === 'l' ? 1 : 2;
    var label = variant.toUpperCase() + ' · ' + size + ' bits';
    $('#universes').append(
      '<div class="container ' + (column === 1 ? 'left' : 'right') + '" id="container' + index + '" style="grid-area: ' + row + ' / ' + column + '" title="' + label + '">' +
      '<canvas id="universe' + index + '" width="' + size + '" height="' + size + '" aria-label="' + label + '"></canvas></div>'
    );
    multiverse.push(universe);
  }

  function cleanUp() {
    groups.length = 0;
    multiverse = [];
    $('.container').remove();
  }

  function updateECA() {
    var ctx = $('#ECA')[0].getContext('2d');
    ctx.clearRect(0, 0, ECA.size, ECA.size);
    var y = 0;
    for (var a = 0; a < ECA.size; a++) {
      ECA.prevData = ECA.data.slice(0);

      for (var i = 0; i < ECA.size; i++) {
        var leftNeighbor = i - 1 < 0 ? ECA.prevData[ECA.size - 1] : ECA.prevData[i - 1];
        var center = ECA.prevData[i];
        var rightNeighbor = i + 1 >= ECA.size ? ECA.prevData[0] : ECA.prevData[i + 1];
        if (leftNeighbor === undefined)
          leftNeighbor = 0;
        if (center === undefined)
          center = 0;
        if (rightNeighbor === undefined)
          rightNeighbor = 0;
        if (leftNeighbor === 1 && center === 1 && rightNeighbor === 1)
          ECA.data[i] = ECA.rule[0];
        else if (leftNeighbor === 1 && center === 1 && rightNeighbor === 0)
          ECA.data[i] = ECA.rule[1];
        else if (leftNeighbor === 1 && center === 0 && rightNeighbor === 1)
          ECA.data[i] = ECA.rule[2];
        else if (leftNeighbor === 1 && center === 0 && rightNeighbor === 0)
          ECA.data[i] = ECA.rule[3];
        else if (leftNeighbor === 0 && center === 1 && rightNeighbor === 1)
          ECA.data[i] = ECA.rule[4];
        else if (leftNeighbor === 0 && center === 1 && rightNeighbor === 0)
          ECA.data[i] = ECA.rule[5];
        else if (leftNeighbor === 0 && center === 0 && rightNeighbor === 1)
          ECA.data[i] = ECA.rule[6];
        else if (leftNeighbor === 0 && center === 0 && rightNeighbor === 0)
          ECA.data[i] = ECA.rule[7];

        if (ECA.data[i])
          ctx.fillRect(i, y, 1, 1);
      }
      y++;
    }
  }

  function updateMultiverse() {
    if (fps === 'MAX')
      requestAnimationFrame(updateMultiverse);
    else
      setTimeout(() => requestAnimationFrame(updateMultiverse), 1000 / fps);

    if (!paused) drawFrame();
  }

  function drawFrame(firstNew = 0) {
    if (showECA && !godmode)
      updateECA();

    multiverse.forEach(function(universe, position) {
      if (position < firstNew) return;

      // Draw the usual 1L frame, but evolve its starting ring independently
      // of the 249 sweeps that render it.
      if (interiors) {
        var nextRow = inside(universe.data);
        $('#ordinary').prop('href', '?1l&data=' + universe.data.join(''));
        $('#paired').prop('href', address === undefined ? 'circuits/index.html?play' :
          'circuits/index.html?play&t=' + address + '&level=' + iteration);
        $('#iteration').prop('textContent', 'Iteration ' + iteration++);
      }
      const ctx = $('#universe' + universe.index)[0].getContext('2d');
      const frame = frameBuffers.get(universe);
      const pixels = frame.data;
      const stride = universe.size * 4;

      for (var i = 0; i < universe.size; i++) {
        var j = universe.moveLeft ? universe.size - 1 : 0;
        var breakCondition = universe.moveLeft ? -1 : universe.size;
        while (1) {
          var val;
          var leftNeighbor, rightNeighbor, chosenNeighbor;
          leftNeighbor = j === 0 ? universe.size - 1 : j - 1;
          rightNeighbor = j === universe.size - 1 ? 0 : j + 1;
          chosenNeighbor = universe.compareRight ? rightNeighbor : leftNeighbor;

          if (universe.data[j] === undefined)
            val = 1;
          else
            val = universe.data[j] ^ universe.data[chosenNeighbor];

          universe.data[j] = val;

          // Black on a white backing. Overwrite every alpha byte each frame.
          pixels[i * stride + j * 4 + 3] = val * 255;

          j = universe.moveLeft ? j - 1 : j + 1;
          if (j === breakCondition)
            break;
        }
      }
      ctx.putImageData(frame, 0, 0);
      if (interiors)
        universe.data = nextRow;
    });
  }

}());
