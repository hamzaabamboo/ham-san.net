import * as THREE from 'three';

const getAttributeComponent = (
  attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
  index: number,
  component: number
) => {
  if (component === 0) return attribute.getX(index);
  if (component === 1) return attribute.getY(index);
  if (component === 2) return attribute.getZ(index);
  return attribute.getW(index);
};

export const cardComponents = (source: THREE.BufferGeometry) => {
  const index = source.index;
  if (!index || index.count % 3 !== 0)
    throw new Error('Card spread must contain indexed triangles');
  const faceCount = index.count / 3;
  const parents = Array.from({ length: faceCount }, (_, face) => face);
  const root = (face: number): number => {
    if (parents[face] !== face) parents[face] = root(parents[face]);
    return parents[face];
  };
  const join = (left: number, rightFace: number) => {
    const leftRoot = root(left);
    const rightRoot = root(rightFace);
    if (leftRoot !== rightRoot) parents[rightRoot] = leftRoot;
  };
  const edgeFaces = new Map<string, number>();
  for (let face = 0; face < faceCount; face += 1) {
    const vertices = [index.getX(face * 3), index.getX(face * 3 + 1), index.getX(face * 3 + 2)];
    for (let edge = 0; edge < 3; edge += 1) {
      const a = vertices[edge];
      const b = vertices[(edge + 1) % 3];
      const key = a < b ? `${a}:${b}` : `${b}:${a}`;
      const previousFace = edgeFaces.get(key);
      if (previousFace === undefined) edgeFaces.set(key, face);
      else join(face, previousFace);
    }
  }
  const components = new Map<number, number[]>();
  for (let face = 0; face < faceCount; face += 1) {
    const key = root(face);
    const faces = components.get(key) ?? [];
    faces.push(face);
    components.set(key, faces);
  }
  return [...components.values()].map((faces) => {
    const geometry = new THREE.BufferGeometry();
    const vertexIndices = [
      ...new Set(faces.flatMap((face) => [0, 1, 2].map((corner) => index.getX(face * 3 + corner))))
    ];
    const vertices = new Map<number, number>(
      vertexIndices.map((sourceIndex, nextIndex): [number, number] => [sourceIndex, nextIndex])
    );
    const attributes: [string, THREE.BufferAttribute][] = Object.entries(source.attributes).map(
      ([name, attribute]) => {
        const values = vertexIndices.flatMap((sourceIndex) =>
          Array.from({ length: attribute.itemSize }, (_, component) =>
            getAttributeComponent(attribute, sourceIndex, component)
          )
        );
        return [
          name,
          new THREE.Float32BufferAttribute(new Float32Array(values), attribute.itemSize)
        ];
      }
    );
    if (!attributes.some(([name]) => name === 'position'))
      throw new Error('Card spread is missing positions');
    attributes.forEach(([name, attribute]) => geometry.setAttribute(name, attribute));
    const indices: number[] = [];
    faces.forEach((face) => {
      for (let corner = 0; corner < 3; corner += 1)
        indices.push(vertices.get(index.getX(face * 3 + corner))!);
    });
    geometry.setIndex(indices);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  });
};

export const spreadCardComponents = (
  sources: { mesh: THREE.Mesh; role: number }[],
  spread: THREE.Object3D
) => {
  type Triangle = { source: THREE.BufferGeometry; role: number; face: number };
  const triangles: Triangle[] = [];
  const transformed: THREE.BufferGeometry[] = [];
  sources.forEach(({ mesh, role }) => {
    const geometry = mesh.geometry.clone();
    transformed.push(geometry);
    geometry.applyMatrix4(spread.matrixWorld.clone().invert().multiply(mesh.matrixWorld));
    if (!geometry.index || geometry.index.count % 3 !== 0)
      throw new Error('Card spread must contain indexed triangles');
    for (let face = 0; face < geometry.index.count / 3; face += 1)
      triangles.push({ source: geometry, role, face });
  });
  const parents = triangles.map((_, index) => index);
  const root = (face: number): number => {
    if (parents[face] !== face) parents[face] = root(parents[face]);
    return parents[face];
  };
  const join = (left: number, right: number) => {
    const leftRoot = root(left);
    const rightRoot = root(right);
    if (leftRoot !== rightRoot) parents[rightRoot] = leftRoot;
  };
  const positionKey = (geometry: THREE.BufferGeometry, index: number) => {
    const position = geometry.getAttribute('position');
    return [position.getX(index), position.getY(index), position.getZ(index)]
      .map((value) => Math.round(value * 100000))
      .join(':');
  };
  const edges = new Map<string, number>();
  triangles.forEach(({ source, face }, triangleIndex) => {
    const index = source.index!;
    const vertices = [index.getX(face * 3), index.getX(face * 3 + 1), index.getX(face * 3 + 2)];
    for (let edge = 0; edge < 3; edge += 1) {
      const a = positionKey(source, vertices[edge]);
      const b = positionKey(source, vertices[(edge + 1) % 3]);
      const key = a < b ? `${a}|${b}` : `${b}|${a}`;
      const previous = edges.get(key);
      if (previous === undefined) edges.set(key, triangleIndex);
      else join(triangleIndex, previous);
    }
  });
  const components = new Map<number, Triangle[]>();
  triangles.forEach((triangle, index) => {
    const key = root(index);
    const component = components.get(key) ?? [];
    component.push(triangle);
    components.set(key, component);
  });
  const names = [...new Set(sources.flatMap(({ mesh }) => Object.keys(mesh.geometry.attributes)))];
  const geometries = [...components.values()].map((component) => {
    const geometry = new THREE.BufferGeometry();
    names.forEach((name) => {
      const itemSize = sources
        .map(({ mesh }) => mesh.geometry.getAttribute(name))
        .find((attribute) => attribute)?.itemSize;
      if (!itemSize) return;
      const values = component.flatMap(({ source, face }) => {
        const index = source.index!;
        const attribute = source.getAttribute(name);
        return [0, 1, 2].flatMap((corner) => {
          const vertex = index.getX(face * 3 + corner);
          return Array.from({ length: itemSize }, (_, part) =>
            attribute ? getAttributeComponent(attribute, vertex, part) : 0
          );
        });
      });
      geometry.setAttribute(
        name,
        new THREE.Float32BufferAttribute(new Float32Array(values), itemSize)
      );
    });
    const indices = Array.from({ length: component.length * 3 }, (_, index) => index);
    geometry.setIndex(indices);
    let groupStart = 0;
    let groupRole = component[0].role;
    component.forEach((triangle, index) => {
      if (triangle.role === groupRole) return;
      geometry.addGroup(groupStart, index * 3 - groupStart, groupRole);
      groupStart = index * 3;
      groupRole = triangle.role;
    });
    geometry.addGroup(groupStart, indices.length - groupStart, groupRole);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  });
  transformed.forEach((geometry) => geometry.dispose());
  return geometries;
};
