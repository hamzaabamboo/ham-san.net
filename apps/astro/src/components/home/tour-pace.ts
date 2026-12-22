export const longJump = 1.2;
const chaptersPerSecond = 1.2;
const fadeMs = 240;
const settleMs = 90;

export const tourPace = (fade: (dark: boolean) => void) => {
  let place = 0;
  let goal = 0;
  let goalMoved = 0;
  let cutting = 0;
  let last = 0;
  const arrive = () => {
    place = goal;
    if (cutting) fade(false);
    cutting = 0;
  };
  return (next: number, motion: boolean, now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    if (next !== goal) goalMoved = now;
    goal = next;
    const gap = goal - place;
    if (!last || !motion || Math.abs(gap) < 0.0005) arrive();
    else if (cutting) {
      if (now - cutting > fadeMs && now - goalMoved > settleMs) arrive();
    } else if (Math.abs(gap) > longJump) {
      cutting = now;
      fade(true);
    } else {
      const step = Math.min(Math.abs(gap) * (1 - Math.exp(-6 * dt)), chaptersPerSecond * dt);
      place += Math.sign(gap) * step;
    }
    last = now;
    return place;
  };
};
