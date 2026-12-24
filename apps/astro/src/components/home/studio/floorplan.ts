import type { Navigation } from './world';

export const floorplan: Navigation = {
  entry: [-1.1, 1.45, 1.35],
  lookAt: [0.3, 1.0, -1.4],
  bounds: { minX: -1.78, maxX: 3.27, minZ: -3.3, maxZ: 1.85 },
  targets: {
    hobbies: { position: [3.0775, 1.0675, -0.495], camera: [1.4636, 1.4175, -0.1518] },
    photos: { position: [0.4, 0.82, 1.7034], camera: [0.52, 0.93, 1.0] },
    events: { position: [3.0588, 1.3375, 1.2309], camera: [1.6878, 1.6875, 0.5] },
    closet: { position: [2.31, 1.075, 1.8059], camera: [1.15, 1.47, 0.35] },
    darts: { position: [0.795, 1.54, -1.72], camera: [0.7688, 1.8299, -0.6974] },
    juggling: { position: [0.9448, 0.2867, -1.6265], camera: [0.8697, 0.95, -0.9999] },
    kendama: { position: [2.1599, 0.4013, -0.4044], camera: [1.5104, 0.95, -0.2181] },
    typing: { position: [-1.28, 0.738, -0.961], camera: [-0.4389, 1.1845, -0.4897] },
    piano: { position: [-1.48, 0.795, 0.58], camera: [-0.4367, 1.145, 0.3087] },
    projects: { position: [-1.66, 1.15, -0.84], camera: [-0.456, 1.377, -0.4549] },
    nesoberi: { position: [0.64, 0.5798, -1.75], camera: [0.682, 0.95, -1.0825] },
    dog: { position: [2.27, 0.42, -1.46], camera: [1.6, 1.0, -0.7] },
    penlight: { position: [3.209, 1.651, 1.1561], camera: [2.2634, 2.001, 0.7115] },
    notes: { position: [1.95, 0.395, -0.752], camera: [1.46, 0.98, -0.2] },
    rubik: { position: [2.0594, 0.3885, -0.5356], camera: [1.5205, 0.95, -0.3152] },
    cardistry: { position: [1.79, 0.3695, -0.522], camera: [1.1188, 0.95, -0.1851] },
    penspinning: { position: [1.951, 0.3785, -0.44], camera: [1.3304, 0.95, -0.2126] },
    yoyo: { position: [1.8535, 0.3965, -0.3434], camera: [1.2503, 0.95, -0.1557] },
    namecard: { position: [-1.17, 0.731, -0.234], camera: [-0.94, 0.987, -0.143] },
    light: { position: [-0.257, 1.17, 1.785] },
    balcony: { position: [-0.45, 1.3, -1.93] }
  },
  colliders: [
    { id: 'balcony-window', minX: -1.95, maxX: -0.66, minZ: -2.06, maxZ: -1.9 },
    { id: 'balcony-door', minX: -0.66, maxX: 0.27, minZ: -2.06, maxZ: -1.9 },
    { id: 'window-wall', minX: 0.27, maxX: 3.4, minZ: -3.5, maxZ: -1.9 },
    { id: 'washing-machine', minX: -1.95, maxX: -1.4, minZ: -3.02, maxZ: -2.42 },
    { id: 'outdoor-unit', minX: 0.14, maxX: 0.45, minZ: -3.04, maxZ: -2.2 },
    { id: 'desk', minX: -1.81, maxX: -1.04, minZ: -1.58, maxZ: 0.01 },
    { id: 'chair', minX: -0.8709, maxX: -0.2799, minZ: -1.0736, maxZ: -0.4864 },
    { id: 'shelf', minX: 2.875, maxX: 3.28, minZ: -1.7, maxZ: 0.71 },
    { id: 'floor-table', minX: 1.645, maxX: 2.325, minZ: -0.95, maxZ: -0.27 },
    { id: 'darts-stand', minX: 0.46, maxX: 1.3556, minZ: -1.86, maxZ: -1.2831 },
    { id: 'piano', minX: -1.7, maxX: -1.26, minZ: 0.07, maxZ: 1.09 },
    { id: 'beanbag', minX: 1.4834, maxX: 2.4958, minZ: 0.0455, maxZ: 1.0707 },
    { id: 'penlight-rack', minX: 3.2127, maxX: 3.2772, minZ: 0.6545, maxZ: 1.6456 },
    { id: 'closet', minX: 1.39, maxX: 3.23, minZ: 1.7418, maxZ: 1.87 },
    { id: 'photo-shelf', minX: 0.2, maxX: 0.66, minZ: 1.43, maxZ: 1.83 }
  ]
};
