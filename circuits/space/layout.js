// Coordinates are illustrations. Only distances from graph traversal are exact.
const { distances: walk } = require('./graph.js');
const { box, embed } = require('../../molecules/layouts.js');

// Choose remote landmarks by farthest-first traversal. Subtract the
// distances to opposing landmarks to give three signed coordinates.
function metricLayout(graph) {
  const x = new Float32Array(3 * graph.size);
  const nearest = new Int32Array(graph.size).fill(2147483647);
  let p = walk(graph, 0).last;
  for (let k = 0; k < 6; k++) {
    const { d } = walk(graph, p);
    for (let i = 0; i < graph.size; i++) {
      nearest[i] = Math.min(nearest[i], d[i]);
      x[3 * i + (k >> 1)] += (k % 2 ? -1 : 1) * d[i];
    }
    for (let i = 0; i < graph.size; i++) if (nearest[i] > nearest[p]) p = i;
  }
  return box(x);
}

module.exports = { embed, metricLayout };
