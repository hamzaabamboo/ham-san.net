import { matte } from './mattes';
import type { Parts, Point } from './parts';
import { surface } from './sculpt';

const droop = (angle: number, radius: number) =>
  0.007 * Math.cos(2 * angle + 0.6) * (radius / 0.115) ** 2;

export const pointedHat = (room: Parts, at: Point, turn: number, tilt: number) => {
  const hat = room.group('Pointed hat', 'nesoberi');
  hat.root.position.set(...at);
  hat.root.rotation.set(tilt, turn, 0);
  const orange = matte(0xf59312, 0.85, true);
  const green = matte(0x14813c, 0.42, true);
  const crown = surface(64, 40, (u, v) => {
    const angle = u * Math.PI * 2;
    const radius = 0.06 * (1 - v) ** 0.82 + 0.0035 * Math.sqrt(Math.max(0, 1 - v));
    const bend = v ** 2.2;
    const wrinkle = 1 + 0.035 * Math.sin(v * 21) * Math.sin(Math.PI * v);
    return [
      Math.cos(angle) * radius * wrinkle + 0.012 * bend,
      0.004 + 0.135 * v - 0.036 * bend * v,
      Math.sin(angle) * radius * wrinkle + 0.062 * bend
    ];
  });
  hat.mesh(crown, orange, [0, 0, 0]);
  const brim = surface(96, 12, (u, v) => {
    const angle = u * Math.PI * 2;
    const radius = 0.056 + 0.059 * v;
    return [Math.cos(angle) * radius, 0.004 + droop(angle, radius), Math.sin(angle) * radius];
  });
  hat.mesh(brim, orange, [0, 0, 0]);
  const band = surface(96, 6, (u, v) => {
    const angle = u * Math.PI * 2;
    const radius = 0.0635 - 0.0075 * v + 0.0012 * Math.sin(Math.PI * v);
    return [Math.cos(angle) * radius, 0.005 + 0.021 * v, Math.sin(angle) * radius];
  });
  hat.mesh(band, green, [0, 0, 0]);
  const folds = 34;
  const frill = surface(folds * 14, 8, (u, v) => {
    const angle = u * Math.PI * 2;
    const wave = Math.sin(angle * folds + 0.9 * Math.sin(angle * 5));
    const radius = 0.112 + 0.02 * v + 0.0015 * wave * v;
    const lean = angle + (0.012 * Math.cos(angle * folds) * v) / 1.4;
    return [
      Math.cos(lean) * radius,
      0.0045 + droop(angle, 0.115) + wave * 0.0062 * v ** 0.8,
      Math.sin(lean) * radius
    ];
  });
  hat.mesh(frill, green, [0, 0, 0]);
};
