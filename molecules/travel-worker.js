function travelJob(model, { embed, stressLayout }) {
  self.onmessage = ({ data: { id, gen, size, u, v, mode } }) => {
    const x = mode === 'stress' ? stressLayout(size, u, v) : embed({ size, u, v }, mode);
    let L = 0;                                     // scale so the mean bond is 1
    for (let e = 0; e < u.length; e++) {
      const a = 3 * u[e], b = 3 * v[e];
      L += Math.hypot(x[b] - x[a], x[b + 1] - x[a + 1], x[b + 2] - x[a + 2]);
    }
    const k = L ? u.length / L : 1;
    for (let i = 0; i < x.length; i++) x[i] *= k;
    postMessage({ id, gen, x }, [x.buffer]);
  };
}
