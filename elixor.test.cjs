const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Uri = require('./js/Uri.min.js');
const { seed, startingRow, inside } = require('./circuits/model.js');

function load(search, requestAnimationFrame = fn => fn()) {
  const elements = new Map();
  const timers = [];
  const context = {
    ImageData: class {
      constructor(w, h) { this.data = new Uint8ClampedArray(w * h * 4); }
    },
    Uri, $, startingRow, inside, window: {
      location: { search, href: 'https://example.org/' + search },
      addEventListener(name, handler) { this[name] = handler; }
    },
    setTimeout: fn => timers.push(fn),
    requestAnimationFrame
  };
  function $(id) {
    if (typeof id !== 'string') return id;
    if (!elements.has(id)) {
      elements.set(id, {
        val(value) {
          if (!arguments.length) return this.value;
          this.value = value;
        },
        prop(key, value) { this[key] = value; },
        is() { return this.checked; },
        click(fn) { this.handleClick = fn; },
        blur(fn) {
          if (fn) this.handleBlur = fn;
          else this.handleBlur();
        },
        keyup() {},
        remove() { delete $('#ECA')[0]; },
        append(html) {
          const canvas = html.match(/<canvas id="(\w+)"/)[1];
          $('#' + canvas)[0] = { getContext: () => ({
            clearRect() {}, fillRect() {},
            putImageData(frame) { $('#' + canvas).pixels = frame.data.slice(); }
          }) };
        }
      });
    }
    return elements.get(id);
  }
  vm.runInNewContext(fs.readFileSync(__dirname + '/elixor.js', 'utf8'), context);
  return { context, $, tick: () => timers.splice(0).forEach(fn => fn()) };
}

test('shared comparisons restore ordered panes, draft, pause and speed', () => {
  const search = '?size=7&2r&god=42.0110&add=8.1111&add=7.0100&fps=MAX&paused';
  const frames = [];
  const { $, context } = load(search, fn => frames.push(fn));
  assert.equal($('#godmode').checked, true);
  assert.equal($('#current').val(), 42);
  assert.equal($('#1l').checked, false);
  assert.equal($('#1r').checked, true);
  assert.equal($('#fps').val(), 'MAX');
  assert.equal($('#pause').textContent, 'Resume');
  assert.equal($('#share').href, 'https://example.org/' + search);
  assert.deepEqual(Array.from(context.multiverse, r => r.size + r.variant),
    ['72r', '81l', '81r', '82l', '82r', '71r']);
  const frame = $('#universe1').pixels;
  assert.ok(frame);
  frames.shift()();
  assert.equal($('#universe1').pixels, frame);
});

test('shared interior links retain the starting address as playback advances', () => {
  const { $, tick } = load('?1l&interiors&t=-100&level=7&fps=5');
  tick();
  assert.equal($('#share').href, 'https://example.org/?size=249&1l&t=-100&level=7&interiors&fps=5');
});

test('keyboard stepping advances once and keeps playback paused', () => {
  const { $, context, tick } = load('?1l&interiors');
  const target = { matches: () => false, closest: () => null };
  const press = (key, options = {}) => context.window.keydown({
    key, target, preventDefault() {}, ...options
  });
  $('#pause')[0] = { closest: () => null, click: $('#pause').handleClick };
  press('.');
  tick();
  assert.equal($('#iteration').textContent, 'Iteration 1');
  assert.equal($('#pause').textContent, 'Resume');
  press('.', { target: { matches: () => true } });
  press('.', { ctrlKey: true });
  press('p', { repeat: true });
  tick();
  assert.equal($('#iteration').textContent, 'Iteration 1');
  press('.');
  assert.equal($('#iteration').textContent, 'Iteration 2');
  press(' ');
  tick();
  assert.equal($('#iteration').textContent, 'Iteration 3');
});

test('restored checkbox state follows the live God mode on page show', () => {
  const { $, context } = load('?size=7');
  const toggle = $('#godmode');
  assert.equal(toggle.checked, false);
  toggle.checked = true;
  context.window.pageshow();
  assert.equal(toggle.checked, false);

  toggle.checked = true;
  toggle.handleClick();
  $('#addGroup').handleClick();
  toggle.checked = false;
  context.window.pageshow();
  assert.equal(toggle.checked, true);
  assert.equal($('#addGroup').hidden, false);
  assert.equal(context.multiverse.length, 8);
});

test('God mode stages edits, preserves the first movie and adds only on request', () => {
  const { $, context, tick } = load('?data=1101001&1l');
  $('#pause').handleClick();
  const first = context.multiverse[0];
  const original = first.data.join('');
  $('#godmode').checked = true;
  $('#godmode').handleClick();
  $('#current').val(12);
  $('#current').blur();
  $('#next').handleClick();
  assert.equal(context.multiverse.length, 1);
  $('#addGroup').handleClick();
  tick();
  assert.equal(context.multiverse.length, 2);
  assert.equal(context.multiverse[1].size, 13);
  assert.equal(first.data.join(''), original);
  $('#godmode').checked = false;
  $('#godmode').handleClick();
  assert.equal(context.multiverse.length, 1);
  assert.equal(context.multiverse[0], first);
  assert.equal($('#current').val(), 7);
  assert.match($('#share').href, /data=1101001/);
});

test('each canvas matches in-place XOR sweeps across successive frames', () => {
  const { $, context, tick } = load('?data=1011001');
  const rows = context.multiverse.map(() => Array.from('1011001', Number));
  for (let frame = 0; frame < 5; frame++) {
    context.multiverse.forEach((ring, i) => {
      const row = rows[i], bits = [];
      const order = Array.from(row.keys());
      if (ring.moveLeft) order.reverse();
      for (let y = 0; y < row.length; y++) {
        for (const x of order) row[x] ^= row[(x + (ring.compareRight ? 1 : 6)) % 7];
        bits.push(...row);
      }
      const pixels = $('#universe' + ring.index).pixels;
      assert.deepEqual(Array.from(pixels.filter((_, n) => n % 4 === 3)), bits.map(bit => bit * 255));
      assert.deepEqual(Array.from(ring.data), row);
    });
    tick();
  }
});

test('MAX follows 60, skips the delay and steps back to 60', () => {
  const { $, context, tick } = load('?size=7');
  const frames = [];
  context.requestAnimationFrame = fn => frames.push(fn);
  for (const speed of [40, 54, 60, 'MAX', 'MAX']) {
    $('#faster').handleClick();
    assert.equal($('#fps').val(), speed);
  }
  tick();
  frames.shift()();
  assert.equal(frames.length, 1);
  $('#slower').handleClick();
  assert.equal($('#fps').val(), 60);
  frames.shift()();
  assert.equal(frames.length, 0);
  tick();
  assert.equal(frames.length, 1);
  $('#fps').val('max');
  $('#fps').blur();
  assert.equal($('#fps').val(), 'MAX');
});

test('1L interior playback advances starting rings independently of rendering', () => {
  const { $, tick, context } = load('?1l&interiors');
  let row = seed(249, -249n);
  for (let i = 0; i < 4; i++) {
    assert.equal($('#iteration').textContent, 'Iteration ' + i);
    assert.equal($('#ordinary').href, '?1l&data=' + row.join(''));
    row = inside(row);
    tick();
  }
  $('#reboot').handleClick();
  tick();
  assert.equal($('#iteration').textContent, 'Iteration 0');
  assert.equal($('#ordinary').href, '?1l&data=' + seed(249, -249n).join(''));
  $('#next').handleClick();
  tick();
  assert.equal($('#interiorStatus').hidden, true);
  assert.equal(context.multiverse[0].data.length, 250);
});

test('switching players preserves the interior and starting address', () => {
  const { $, tick } = load('?1l&interiors&t=-100&level=7');
  tick();
  assert.equal($('#ordinary').href, '?1l&data=' + startingRow(-100n, 8).join(''));
  assert.equal($('#paired').href, 'circuits/index.html?play&t=-100&level=8');
});

test('each variant owns exactly one ring of the requested size', () => {
  const { context: { multiverse }, $ } = load('?data=0101&ECA=0');
  assert.equal(new Set(multiverse.map(u => u.data)).size, 4);
  for (const u of multiverse) assert.equal(u.data.length, 4);
  assert.match($('#share').href, /data=0101/);
  assert.match($('#share').href, /ECA=0/);
});

test('comparison survives toggling God mode and reboots to a single live cell', () => {
  const { context, $, tick } = load('?size=4&ECA=255');
  $('#godmode').checked = true;
  $('#godmode').handleClick();
  tick();
  $('#godmode').checked = false;
  $('#godmode').handleClick();
  tick();
  assert.equal(context.ECA.data.join(''), '1111');
  $('#reboot').handleClick();
  assert.equal(context.ECA.data.join(''), '1000');
});

test('invalid URL settings and control values keep usable defaults', () => {
  const { $, context } = load('?data&size=2.5&ECA=1.5&1l');
  assert.equal(context.multiverse[0].size, 249);
  assert.equal(context.ECA.rule, undefined);
  for (const [id, value, expected] of [['#current', 'Infinity', 249], ['#fps', '0', 30]]) {
    $(id).val(value);
    $(id).blur();
    assert.equal($(id).val(), expected);
  }
});

test('rebuilding preserves the seed until the size changes', () => {
  const { context, $ } = load('?data=001&ECA=60');
  $('#current').blur();
  for (const u of context.multiverse) assert.equal(u.data.join(''), '001');
  $('#next').handleClick();
  assert.doesNotMatch($('#share').href, /data=/);
  assert.match($('#share').href, /ECA=60/);
  $('#randomize').handleClick();
  for (const u of context.multiverse) assert.match(u.data.join(''), /^[01]{4}$/);
});
