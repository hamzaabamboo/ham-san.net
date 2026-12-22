import * as THREE from 'three';
import { box, button, count, knurl, turned, type Bins } from './camera-tools';
import { dye, sew } from './dye';
import type { Point } from './parts';

export const flange = -25;

const dome = (radius: number, bend: number, apex: number, hollow = false) => {
  const reach = Math.asin(radius / bend);
  const cap = new THREE.SphereGeometry(bend, count(36), count(7), 0, Math.PI * 2, 0, reach);
  cap.translate(0, -bend, 0);
  if (hollow) cap.scale(1, -1, 1);
  return cap.rotateX(-Math.PI / 2).translate(0, 0, -apex);
};

const mark = (tint: number, angle: number, radius: number, depth: number, size: Point) =>
  box(tint, [Math.cos(angle) * radius, Math.sin(angle) * radius, -depth], size, 0.1, [
    0,
    0,
    angle - Math.PI / 2
  ]);

const forward = (piece: THREE.BufferGeometry) => piece.translate(0, 0, flange);

export const zoomLens = (bin: Bins) => {
  const satin = [
    dye(
      turned(
        [
          [29, 0.2],
          [33.4, 0.4],
          [34.4, 2.6],
          [35.4, 11],
          [36.4, 13.4],
          [36.4, 15],
          [35.8, 15.4],
          [35.8, 22.6],
          [37, 23],
          [37.2, 24],
          [37.2, 32.6],
          [36.6, 33.2],
          [36.6, 66.6],
          [37.6, 67],
          [37.8, 68.4],
          [37.8, 77.4],
          [38.6, 79],
          [38.9, 81],
          [38.9, 87.6],
          [38.3, 89],
          [36.8, 89.2],
          [36.1, 88.2]
        ],
        72
      ),
      0x26272a
    ),
    dye(
      turned(
        [
          [36.1, 88.2],
          ...Array.from({ length: 9 }, (_, i): [number, number] => [
            i % 2 ? 35.1 : 36,
            87.6 - i * 0.75
          ]),
          [34, 81],
          [31.6, 79.6],
          [30.8, 77.8],
          [29.4, 77],
          [29, 75.6]
        ],
        64
      ),
      0x17181a
    ),
    dye(
      turned(
        [
          [29, 75.6],
          [28.6, 70],
          [27.2, 69.6],
          [26.9, 64],
          [25, 63.6],
          [24.4, 57],
          [22.6, 56.6],
          [21.4, 50],
          [18.6, 49.4],
          [17.6, 43]
        ],
        40
      ),
      0x0e0f11
    ),
    dye(
      turned([
        [38.3, 76.6],
        [38.75, 77.1],
        [38.75, 78.3],
        [38.3, 78.9]
      ]),
      0xe0a22c
    ),
    dye(
      turned([
        [35.5, 12],
        [36.6, 12.6],
        [36.65, 13.1],
        [36.2, 13.5]
      ]),
      0xc79a4a
    )
  ];
  const top = Math.PI / 2;
  [0.62, 0.42, 0.2, -0.05, -0.34, -0.66].forEach((lean, i) => {
    satin.push(
      mark(0xf0efe9, top + lean, 37.2, 30.8, [0.5, 0.3, 2.2]),
      mark(0xf0efe9, top + lean - 0.02, 37.2, 27, [1.1, 0.3, 2.6]),
      mark(0xf0efe9, top + lean + 0.03, 37.2, 27, [i % 2 ? 1.1 : 0.5, 0.3, 2.6])
    );
  });
  satin.push(
    mark(0xf6f4ee, top, 36.8, 21.6 + 1.9, [1.3, 0.4, 1.3]),
    mark(0xc79a4a, top + 0.3, 34.9, 7.4, [9, 0.3, 0.7]),
    mark(0xc79a4a, top + 0.28, 35.1, 9.4, [6, 0.3, 0.7]),
    mark(0xc79a4a, top - 0.36, 34.9, 8, [6.4, 0.3, 3.2]),
    mark(0x1b1c1f, top - 0.36, 35, 8, [5.4, 0.3, 2.3])
  );
  const panel = Math.PI + 0.34;
  satin.push(mark(0x1f2023, panel, 35.2, 9.4, [15, 3, 17]));
  for (const lean of [-0.11, 0.13])
    satin.push(
      mark(0x0c0d0e, panel + lean, 36.7, 9.4, [4.4, 0.3, 8]),
      mark(0x3a3b40, panel + lean, 37.1, 7.6, [3.6, 1.7, 3.4]),
      mark(0xf0efe9, panel + lean + 0.075, 36.7, 7.4, [0.6, 0.3, 2])
    );
  bin.satin.push(...satin.map(forward));
  bin.rubber.push(
    forward(knurl(36.9, 64, 0.7, 15.6, 22.2)),
    forward(knurl(38.3, 54, 0.95, 33.6, 66.2, [40, 46.6, 53.2, 59.8]))
  );
  return {
    coat: sew([dome(29, 62, 82.4), dome(24.6, 46, 66, true), dome(20, 34, 58)].map(forward)),
    deep: sew([dome(17.8, 26, 50)].map(forward))
  };
};

export const irisBlades = () => {
  const leaf = new THREE.Shape();
  leaf.absarc(0, 0, 28, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    if (i) hole.lineTo(Math.cos(a) * 4, Math.sin(a) * 4);
    else hole.moveTo(4, 0);
  }
  hole.closePath();
  leaf.holes.push(hole);
  return dye(new THREE.ShapeGeometry(leaf, 40), 0x050506).translate(0, 0, flange - 68);
};

export const lensCap = (tint = 0x232427) => {
  const face = turned(
    [
      [36.6, 0],
      [36.8, -5],
      [36, -6.4],
      [31, -6.8],
      [29.6, -5.8],
      [0.1, -5.8]
    ],
    52
  );
  const pieces = [
    dye(face, tint),
    dye(
      turned(
        [
          [35, 0.2],
          [34.6, -4.4],
          [0.1, -4.4]
        ],
        48
      ),
      0x131416
    )
  ];
  for (const side of [-1, 1]) {
    pieces.push(box(0x2e2f33, [side * 19, 0, 6.6], [13, 24, 2.4], 1));
    for (let i = 0; i < 5; i++)
      pieces.push(box(0x17181a, [side * (14.6 + i * 2.2), 0, 7.9], [0.8, 20, 0.6], 0.2));
  }
  return sew(pieces);
};

export const teleLens = (bin: Bins, at: Point) => {
  const stand = (piece: THREE.BufferGeometry) => piece.rotateX(Math.PI / 2).translate(...at);
  const satin = [
    dye(
      turned(
        [
          [0.1, 0],
          [31, 0],
          [32.4, 1],
          [32.8, 9.4],
          [31.8, 10.4],
          [32.6, 11],
          [34.4, 14],
          [35.6, 19.6],
          [35, 20.2],
          [35, 53.4],
          [35.8, 54],
          [36.2, 56],
          [36.2, 67],
          [35.6, 67.6],
          [35.6, 88],
          [36.4, 88.6],
          [37.6, 94],
          [38, 97],
          [38, 113],
          [37.4, 114.6],
          [34, 115]
        ],
        54
      ),
      0x232427
    ),
    dye(
      turned([
        [36.4, 62.6],
        [36.6, 63],
        [36.6, 64.4],
        [36.4, 64.8]
      ]),
      0xcfa23f
    )
  ];
  for (let i = 0; i < 6; i++) {
    const angle = -Math.PI * 0.9 + i * 0.24;
    satin.push(
      mark(0xeeede7, angle, 36.2, 58, [0.5, 0.3, 2]),
      mark(0xeeede7, angle, 36.2, 60.6, [i % 2 ? 2 : 1.2, 0.3, 1.2])
    );
  }
  bin.satin.push(
    ...satin.map(stand),
    lensCap()
      .rotateX(-Math.PI / 2)
      .translate(at[0], at[1] + 115, at[2])
  );
  bin.rubber.push(
    stand(knurl(36, 50, 0.95, 20.4, 53.2, [31.4, 42.4])),
    stand(knurl(36.6, 62, 0.7, 67.8, 87.8))
  );
};

export const blower = (bin: Bins, at: Point) => {
  const size = 0.86;
  const profile: [number, number][] = [
    [0.1, 0],
    [17, 0],
    [19, 1.6],
    [19, 5],
    [16, 8],
    [18, 12],
    [25.4, 21],
    [28.4, 34],
    [26.8, 47],
    [19.6, 59],
    [11.6, 66],
    [9.4, 70],
    [9.4, 73]
  ];
  bin.rubber.push(
    new THREE.LatheGeometry(
      new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(count(22)),
      count(36)
    )
      .scale(size, size, size)
      .translate(...at)
  );
  bin.satin.push(
    dye(
      new THREE.LatheGeometry(
        [
          [10.6, 71],
          [11, 72],
          [11, 77],
          [9, 79],
          [5, 82],
          [3.6, 104],
          [3.2, 116],
          [2.2, 116.4],
          [1.8, 113]
        ].map(([r, y]) => new THREE.Vector2(r, y)),
        count(22)
      ),
      0xa04c35,
      { at, scale: [size, size, size] }
    )
  );
  for (let i = 0; i < 3; i++)
    bin.satin.push(
      button(0xa04c35, [at[0], at[1] + 9.6 + i * 0.7, at[2]], 14.4 + i * 0.5, 0.5, [0, 0, 0])
    );
};
