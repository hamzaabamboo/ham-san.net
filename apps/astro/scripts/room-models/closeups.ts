export type Closeup = {
  yaw: number;
  pitch: number;
  wide: number;
  aim: [number, number, number];
  fov?: number;
};

export const closeups: Record<string, Closeup> = {
  camera: { yaw: 168, pitch: 16, wide: 0.6, aim: [0.45, 0.81, 1.62] },
  typing: { yaw: 78, pitch: 38, wide: 0.56, aim: [-1.33, 0.74, -1.0] },
  music: { yaw: 62, pitch: 34, wide: 1.3, aim: [-1.46, 0.74, 0.55] },
  darts: { yaw: 14, pitch: 4, wide: 0.86, aim: [0.795, 1.5, -1.76] },
  rubiks: { yaw: 304, pitch: 30, wide: 0.3, aim: [2.06, 0.385, -0.53] },
  penspinning: { yaw: 300, pitch: 44, wide: 0.34, aim: [1.96, 0.37, -0.45] },
  kendama: { yaw: 306, pitch: 30, wide: 0.36, aim: [2.2, 0.4, -0.42] },
  cardistry: { yaw: 306, pitch: 46, wide: 0.42, aim: [1.8, 0.365, -0.52] },
  yoyo: { yaw: 300, pitch: 32, wide: 0.3, aim: [1.865, 0.385, -0.335] },
  posture: { yaw: 350, pitch: 20, wide: 0.62, aim: [1.42, 0.17, -1.68] },
  shogi: { yaw: 290, pitch: 14, wide: 0.7, aim: [2.0, 0.06, -0.6] },
  books: { yaw: 284, pitch: 10, wide: 0.62, aim: [3.05, 1.25, -1.22] },
  notebook: { yaw: 304, pitch: 42, wide: 0.6, aim: [1.95, 0.37, -0.73] },
  desk: { yaw: 72, pitch: 18, wide: 1.05, aim: [-1.5, 0.92, -0.95] }
};
