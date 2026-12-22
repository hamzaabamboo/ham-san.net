import * as THREE from 'three';

export const coarse = () => window.matchMedia('(pointer: coarse)').matches;

export class Mechanism extends THREE.Object3D {
  constructor(private readonly step: (now: number, delta: number) => void) {
    super();
  }

  private last = 0;

  override updateMatrixWorld(force?: boolean) {
    const now = performance.now() / 1000;
    this.step(now, Math.min(0.05, now - this.last));
    this.last = now;
    super.updateMatrixWorld(force);
  }
}
