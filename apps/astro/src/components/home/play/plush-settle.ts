const inertia = new Float64Array(9);

export const settleTogether = (
  at: Float64Array,
  speed: Float64Array,
  members: number[],
  share: number
) => {
  const total = members.length;
  let cx = 0;
  let cy = 0;
  let cz = 0;
  let vx = 0;
  let vy = 0;
  let vz = 0;
  for (const i of members) {
    cx += at[i * 3] / total;
    cy += at[i * 3 + 1] / total;
    cz += at[i * 3 + 2] / total;
    vx += speed[i * 3] / total;
    vy += speed[i * 3 + 1] / total;
    vz += speed[i * 3 + 2] / total;
  }
  inertia.fill(0);
  let lx = 0;
  let ly = 0;
  let lz = 0;
  for (const i of members) {
    const x = at[i * 3] - cx;
    const y = at[i * 3 + 1] - cy;
    const z = at[i * 3 + 2] - cz;
    const ax = speed[i * 3] - vx;
    const ay = speed[i * 3 + 1] - vy;
    const az = speed[i * 3 + 2] - vz;
    lx += y * az - z * ay;
    ly += z * ax - x * az;
    lz += x * ay - y * ax;
    inertia[0] += y * y + z * z;
    inertia[4] += x * x + z * z;
    inertia[8] += x * x + y * y;
    inertia[1] -= x * y;
    inertia[2] -= x * z;
    inertia[5] -= y * z;
  }
  const [a, b, c, , d, e, , , f] = inertia;
  const p = d * f - e * e;
  const q = c * e - b * f;
  const r = b * e - c * d;
  const whole = a * p + b * q + c * r;
  if (Math.abs(whole) < 1e-18) return;
  const wx = (p * lx + q * ly + r * lz) / whole;
  const wy = (q * lx + (a * f - c * c) * ly + (b * c - a * e) * lz) / whole;
  const wz = (r * lx + (b * c - a * e) * ly + (a * d - b * b) * lz) / whole;
  for (const i of members) {
    const x = at[i * 3] - cx;
    const y = at[i * 3 + 1] - cy;
    const z = at[i * 3 + 2] - cz;
    speed[i * 3] += share * (vx + wy * z - wz * y - speed[i * 3]);
    speed[i * 3 + 1] += share * (vy + wz * x - wx * z - speed[i * 3 + 1]);
    speed[i * 3 + 2] += share * (vz + wx * y - wy * x - speed[i * 3 + 2]);
  }
};
