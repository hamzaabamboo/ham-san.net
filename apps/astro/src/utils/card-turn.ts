const half = Math.PI;
const pull = 46;
const drag = 9.2;
const carry = 0.24;
const steep = 1.05;
const slice = 0.008;

const limit = (value: number, most: number) => Math.min(most, Math.max(-most, value));

export const cardTurn = (still: () => boolean = () => false) => {
  let yaw = 0;
  let pitch = 0;
  let spin = 0;
  let tip = 0;
  let side = 0;
  let leanX = 0;
  let leanY = 0;
  let movedX = 0;
  let movedY = 0;
  let held = false;
  const settle = (dt: number) => {
    const steps = Math.max(1, Math.ceil(dt / slice));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      spin += ((side * half + leanX - yaw) * pull - spin * drag) * h;
      tip += ((leanY - pitch) * pull - tip * drag) * h;
      yaw += spin * h;
      pitch += tip * h;
    }
  };
  return {
    get yaw() {
      return yaw;
    },
    get pitch() {
      return pitch;
    },
    get held() {
      return held;
    },
    get back() {
      return Math.abs(side % 2) === 1;
    },
    flip(way = 1) {
      side += way;
    },
    show(back: boolean) {
      if (this.back !== back) side += 1;
    },
    face(back = false) {
      side = Number(back);
      yaw = side * half;
      pitch = spin = tip = leanX = leanY = 0;
      held = false;
    },
    lean(x: number, y: number) {
      leanX = x;
      leanY = y;
    },
    grab() {
      held = true;
      movedX = movedY = 0;
    },
    drag(x: number, y: number) {
      if (!held) return;
      movedX += x;
      movedY += y;
    },
    release() {
      if (!held) return;
      held = false;
      side = Math.round((yaw + spin * carry) / half);
    },
    step(delta: number) {
      const dt = Math.min(0.05, Math.max(0.001, delta));
      if (held) {
        const blend = 1 - Math.exp(-dt * 22);
        const before = pitch;
        yaw += movedX;
        pitch = limit(pitch + movedY, steep);
        spin += (movedX / dt - spin) * blend;
        tip += ((pitch - before) / dt - tip) * blend;
        movedX = movedY = 0;
        return true;
      }
      if (still()) {
        yaw = side * half;
        pitch = spin = tip = 0;
        return false;
      }
      settle(dt);
      const left = Math.abs(side * half + leanX - yaw) + Math.abs(leanY - pitch);
      if (left > 0.0006 || Math.abs(spin) + Math.abs(tip) > 0.004) return true;
      yaw = side * half + leanX;
      pitch = leanY;
      spin = tip = 0;
      return false;
    }
  };
};

export type CardTurn = ReturnType<typeof cardTurn>;
