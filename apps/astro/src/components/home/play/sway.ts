const beat = 1 / 240;

export type SwayMake = { stiff: number; drag: number; low?: number; high?: number };

export const createSway = ({ stiff, drag, low = -Infinity, high = Infinity }: SwayMake) => {
  let at = 0;
  let speed = 0;
  let due = 0;
  return {
    get at() {
      return at;
    },
    get still() {
      return Math.abs(speed) < 1e-4 && Math.abs(at) < 1e-5;
    },
    push(kick: number) {
      speed += kick;
    },
    step(goal: number, dt: number) {
      due = Math.min(0.1, due + dt);
      while (due >= beat) {
        due -= beat;
        speed += (stiff * (goal - at) - drag * speed) * beat;
        at += speed * beat;
        if (at < low || at > high) {
          at = Math.min(high, Math.max(low, at));
          speed *= -0.25;
        }
      }
      return at;
    }
  };
};

export type Sway = ReturnType<typeof createSway>;
