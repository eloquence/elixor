const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Uri = require('./js/Uri.min.js');

function load(search) {
  const elements = new Map();
  const timers = [];
  const context = {
    Uri, $, window: { location: { search, href: 'https://example.org/' + search } },
    setTimeout: fn => timers.push(fn),
    requestAnimationFrame: fn => fn()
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
        wrap(html) { this.html = html; },
        unwrap() {},
        remove() { delete $('#ECA')[0]; },
        append(html) {
          const canvas = html.match(/<canvas id="(\w+)"/)[1];
          $('#' + canvas)[0] = { getContext: () => ({ clearRect() {}, fillRect() {} }) };
        }
      });
    }
    return elements.get(id);
  }
  vm.runInNewContext(fs.readFileSync(__dirname + '/elixor.js', 'utf8'), context);
  return { context, $, tick: () => timers.splice(0).forEach(fn => fn()) };
}

test('each variant owns exactly one ring of the requested size', () => {
  const { context: { multiverse }, $ } = load('?data=0101&ECA=0');
  assert.equal(new Set(multiverse.map(u => u.data)).size, 4);
  for (const u of multiverse) assert.equal(u.data.length, 4);
  assert.match($('#universeLabel').html, /data=0101/);
  assert.match($('#universeLabel').html, /ECA=0/);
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
  assert.doesNotMatch($('#universeLabel').html, /data=/);
  assert.match($('#universeLabel').html, /ECA=60/);
  $('#randomize').handleClick();
  for (const u of context.multiverse) assert.match(u.data.join(''), /^[01]{4}$/);
});
