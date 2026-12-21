const test = require('node:test');
const assert = require('node:assert/strict');
const period = require('./period.js');

function replay({data, compareRight, moveLeft}) {
  const row = data.slice(), n = row.length;
  let frames = 0;
  do {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const j = moveLeft ? n - 1 - x : x;
        row[j] ^= row[(j + (compareRight ? 1 : n - 1)) % n];
      }
    }
    frames++;
  } while (row.join('') !== data.join(''));
  return BigInt(frames);
}

test('every seed and direction matches frame-by-frame replay through width 8', () => {
  for (let n = 2; n <= 8; n++) {
    for (let i = 0; i < 2 ** n; i++) {
      const data = Array.from({length: n}, (_, j) => i >> j & 1);
      for (const compareRight of [false, true]) {
        for (const moveLeft of [false, true]) {
          const ring = {data, compareRight, moveLeft};
          assert.equal(period([ring]), replay(ring), JSON.stringify(ring));
        }
      }
    }
  }
});

test('the whole display must repeat together', () => {
  const full = n => ({data: Array(n).fill(1)});
  assert.equal(period([full(1)]), 1n);
  assert.equal(period([full(6), full(2)]), 21n);
  assert.equal(period([full(249)]), 252406723539769189940470967141728550053717827861540678334409587853847991n);
});
