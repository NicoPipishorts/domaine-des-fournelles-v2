// A liquid made of particles, in two dimensions (the FLIP method): the
// particles carry the movement, a grid keeps the liquid from being squeezed.
// Lengths are in grid cells, y goes up. The left, right and bottom cells are
// walls; the top is open.

const RADIUS = 0.3; // of a particle
const BIN = 0.66; // cells used to find the neighbours of a particle
const KEEP = 0.93; // 1: lively and noisy, 0: thick as honey
const DRAG = 3.2; // on what splashes upwards, or it would climb as high as it fell from

export const ROW = RADIUS * Math.sqrt(3); // between two rows of particles
export const PER_CELL = 1 / (2 * RADIUS * ROW); // particles in a full cell

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export const createFluid = (columns, rows, most) => {
  const cells = columns * rows;
  const x = new Float32Array(most);
  const y = new Float32Array(most);
  const vx = new Float32Array(most);
  const vy = new Float32Array(most);

  const u = new Float32Array(cells);
  const v = new Float32Array(cells);
  const oldU = new Float32Array(cells);
  const oldV = new Float32Array(cells);
  const weightU = new Float32Array(cells);
  const weightV = new Float32Array(cells);
  const density = new Float32Array(cells);
  const open = new Float32Array(cells); // 0 for a wall
  const wet = new Uint8Array(cells);

  const binColumns = Math.ceil(columns / BIN) + 1;
  const binRows = Math.ceil(rows / BIN) + 1;
  const binStart = new Int32Array(binColumns * binRows + 1);
  const binned = new Int32Array(most);

  const fluid = { x, y, vx, vy, count: 0, most };

  for (let i = 0; i < columns; i += 1) {
    for (let j = 0; j < rows; j += 1) {
      open[i * rows + j] = i === 0 || i === columns - 1 || j === 0 ? 0 : 1;
    }
  }

  fluid.add = (atX, atY, speedX, speedY) => {
    if (fluid.count === most) return;
    x[fluid.count] = atX;
    y[fluid.count] = atY;
    vx[fluid.count] = speedX;
    vy[fluid.count] = speedY;
    fluid.count += 1;
  };

  // Particles that overlap move away from each other
  const spread = () => {
    const { count } = fluid;
    binStart.fill(0);

    const binOf = (n) => Math.floor(x[n] / BIN) * binRows + Math.floor(y[n] / BIN);
    for (let n = 0; n < count; n += 1) binStart[binOf(n)] += 1;
    for (let bin = 1; bin < binStart.length; bin += 1) binStart[bin] += binStart[bin - 1];
    for (let n = 0; n < count; n += 1) {
      const bin = binOf(n);
      binStart[bin] -= 1;
      binned[binStart[bin]] = n;
    }

    const apart = 2 * RADIUS;

    for (let n = 0; n < count; n += 1) {
      const column = Math.floor(x[n] / BIN);
      const row = Math.floor(y[n] / BIN);

      for (let i = Math.max(0, column - 1); i <= Math.min(binColumns - 1, column + 1); i += 1) {
        const from = binStart[i * binRows + Math.max(0, row - 1)];
        const to = binStart[i * binRows + Math.min(binRows - 1, row + 1) + 1];

        for (let k = from; k < to; k += 1) {
          const other = binned[k];
          const dx = x[other] - x[n];
          const dy = y[other] - y[n];
          const squared = dx * dx + dy * dy;

          if (other !== n && squared < apart * apart && squared > 0) {
            const distance = Math.sqrt(squared);
            const push = (0.5 * (apart - distance)) / distance;
            x[n] -= dx * push;
            y[n] -= dy * push;
            x[other] += dx * push;
            y[other] += dy * push;
          }
        }
      }
    }
  };

  const keepInside = (drained) => {
    const right = columns - 1 - RADIUS;
    const top = rows - 1 - RADIUS;

    for (let n = 0; n < fluid.count; n += 1) {
      if (x[n] < 1 + RADIUS) { x[n] = 1 + RADIUS; vx[n] = 0; }
      if (x[n] > right) { x[n] = right; vx[n] = 0; }
      if (y[n] > top) { y[n] = top; vy[n] = Math.min(0, vy[n]); }

      if (y[n] < 1 + RADIUS) {
        if (drained) {
          // Gone: the last particle takes its place
          fluid.count -= 1;
          x[n] = x[fluid.count];
          y[n] = y[fluid.count];
          vx[n] = vx[fluid.count];
          vy[n] = vy[fluid.count];
          n -= 1;
        } else {
          y[n] = 1 + RADIUS;
          vy[n] = 0;
        }
      }
    }
  };

  // Speeds are kept on the sides of the cells: u on the left, v at the bottom
  const toGrid = (speed, field, weight, shiftX, shiftY) => {
    field.fill(0);
    weight.fill(0);

    for (let n = 0; n < fluid.count; n += 1) {
      const gx = clamp(x[n] - shiftX, 0, columns - 1.001);
      const gy = clamp(y[n] - shiftY, 0, rows - 1.001);
      const i = Math.floor(gx);
      const j = Math.floor(gy);
      const tx = gx - i;
      const ty = gy - j;
      const at = i * rows + j;
      const a = (1 - tx) * (1 - ty);
      const b = tx * (1 - ty);
      const c = tx * ty;
      const d = (1 - tx) * ty;

      field[at] += speed[n] * a; weight[at] += a;
      field[at + rows] += speed[n] * b; weight[at + rows] += b;
      field[at + rows + 1] += speed[n] * c; weight[at + rows + 1] += c;
      field[at + 1] += speed[n] * d; weight[at + 1] += d;
    }

    for (let at = 0; at < cells; at += 1) if (weight[at] > 0) field[at] /= weight[at];
  };

  const toParticles = (speed, field, old, weight, shiftX, shiftY) => {
    for (let n = 0; n < fluid.count; n += 1) {
      const gx = clamp(x[n] - shiftX, 0, columns - 1.001);
      const gy = clamp(y[n] - shiftY, 0, rows - 1.001);
      const i = Math.floor(gx);
      const j = Math.floor(gy);
      const tx = gx - i;
      const ty = gy - j;
      const at = i * rows + j;
      const a = weight[at] > 0 ? (1 - tx) * (1 - ty) : 0;
      const b = weight[at + rows] > 0 ? tx * (1 - ty) : 0;
      const c = weight[at + rows + 1] > 0 ? tx * ty : 0;
      const d = weight[at + 1] > 0 ? (1 - tx) * ty : 0;
      const sum = a + b + c + d;

      if (sum > 0) {
        const now = (a * field[at] + b * field[at + rows] + c * field[at + rows + 1] + d * field[at + 1]) / sum;
        const before = (a * old[at] + b * old[at + rows] + c * old[at + rows + 1] + d * old[at + 1]) / sum;
        speed[n] = now * (1 - KEEP) + (speed[n] + now - before) * KEEP;
      }
    }
  };

  // What flows into a cell has to flow out of it
  const solve = () => {
    density.fill(0);
    wet.fill(0);

    for (let n = 0; n < fluid.count; n += 1) {
      const gx = clamp(x[n] - 0.5, 0, columns - 1.001);
      const gy = clamp(y[n] - 0.5, 0, rows - 1.001);
      const i = Math.floor(gx);
      const j = Math.floor(gy);
      const tx = gx - i;
      const ty = gy - j;
      const at = i * rows + j;
      density[at] += (1 - tx) * (1 - ty);
      density[at + rows] += tx * (1 - ty);
      density[at + rows + 1] += tx * ty;
      density[at + 1] += (1 - tx) * ty;
      wet[Math.floor(x[n]) * rows + Math.floor(y[n])] = 1;
    }

    for (let j = 0; j < rows; j += 1) {
      u[j] = 0;
      u[rows + j] = 0;
      u[(columns - 1) * rows + j] = 0;
    }
    for (let i = 0; i < columns; i += 1) {
      v[i * rows] = 0;
      v[i * rows + 1] = 0;
    }

    oldU.set(u);
    oldV.set(v);

    for (let pass = 0; pass < 36; pass += 1) {
      for (let i = 1; i < columns - 1; i += 1) {
        for (let j = 1; j < rows - 1; j += 1) {
          const at = i * rows + j;

          if (wet[at]) {
            const left = open[at - rows];
            const right = open[at + rows];
            const below = open[at - 1];
            const above = open[at + 1];
            const crowded = Math.max(0, density[at] - PER_CELL);
            const flow = u[at + rows] - u[at] + v[at + 1] - v[at] - crowded * 1.5;
            const fix = (-1.9 * flow) / (left + right + below + above);

            u[at] -= left * fix;
            u[at + rows] += right * fix;
            v[at] -= below * fix;
            v[at + 1] += above * fix;
          }
        }
      }
    }
  };

  // drained: the bottom is open and the liquid falls out of it
  fluid.step = (time, gravity, drained = false) => {
    for (let n = 0; n < fluid.count; n += 1) {
      vy[n] -= (gravity + DRAG * Math.max(0, vy[n])) * time;
      vx[n] -= vx[n] * time;
      x[n] += vx[n] * time;
      y[n] += vy[n] * time;
    }

    keepInside(drained);
    if (drained) return;

    spread();
    keepInside(false);
    toGrid(vx, u, weightU, 0, 0.5);
    toGrid(vy, v, weightV, 0.5, 0);
    solve();
    toParticles(vx, u, oldU, weightU, 0, 0.5);
    toParticles(vy, v, oldV, weightV, 0.5, 0);
  };

  return fluid;
};
