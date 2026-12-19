// The same circuit finder and fold as Molecular space. Keep the current
// ring in the worker so the cost per tick doesn't depend on slide number.
function createDeck(size, sequence, bit, level) {
  const rows = windowRows(size);
  const interiors = sequence === 'interiors';
  if (size % 3 === 2 && (interiors || level)) throw Error('This ring has no unique interior.');
  let row = startingRow(bit, level, size);
  let current = 0, field;

  return function prepare(position) {
    if (interiors) {
      while (current < position) {
        row = inside(row);
        current++;
      }
      while (current > position) {
        const h = stream(row, 2 * size + 1);
        row = row.map((v, i) => v ^ h[i + size + 1]);
        current--;
      }
      field = null;
    }
    field ??= circuitWindow(row, rows * size);
    const total = field.loops.length;
    if (!total) return { position, total };
    const rank = interiors ? 0 : position % total;
    const loop = field.loops[rank];
    const graph = circuitSites(field.lift(loop), size);
    const edges = bonds(graph);
    const xyz = embed(edges, 'fold');
    const { d: distance, last } = distances(graph, 0);
    return {
      position, total, rank, events: loop.count, first: bit + BigInt(loop.start >> 1),
      drawing: {
        graph: { size: graph.size, adj: graph.adj }, edges, xyz, distance,
        radius: distance[last], max: distance[last], style: 'wire', color: 'distance'
      }
    };
  };
}

function windowRows(size) {
  // Retain every site. Limit the duration of a survey for large rings.
  return Math.min(16 * size, Math.floor(4194304 / size));
}

function deckWorker() {
  let prepare;
  self.onmessage = ({ data }) => {
    try {
      if (data.config) {
        const { size, sequence, bit, level } = data.config;
        prepare = createDeck(size, sequence, bit, level);
      }
      const result = prepare(data.position);
      const d = result.drawing;
      const buffers = d ? [d.graph.adj, d.edges.u, d.edges.v, d.edges.kind, d.xyz, d.distance] : [];
      self.postMessage(result, buffers.map(a => a.buffer));
    } catch (error) {
      self.postMessage({ error: error.message, position: data.position });
    }
  };
}

// A self-contained worker keeps the offline file:// player functional too.
// Only static functions from the bundled scripts go into its source.
function makeWorker() {
  const functions = [seed, stream, inside, startingRow, circuitWindow,
    circuitSites, bonds, distances, box, hierarchy, fold, embed,
    windowRows, createDeck, deckWorker];
  const url = URL.createObjectURL(new Blob([functions.join('\n'), '\ndeckWorker();'], { type: 'text/javascript' }));
  try { return new Worker(url); }
  finally { URL.revokeObjectURL(url); }
}
