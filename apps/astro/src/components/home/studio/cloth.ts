import * as THREE from 'three';

const thread = 0.0042;

export const cloth = (mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>) => {
  const { x, y, z } = mesh.getWorldScale(new THREE.Vector3());
  const material = mesh.material.clone();
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grain = {
      value: new THREE.Vector3(x, y, z).multiplyScalar((Math.PI * 2) / thread)
    };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 grain;
        varying vec3 yarn, yarnFacing;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        yarn = position * grain;
        yarnFacing = normal;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 yarn, yarnFacing;
        float woven(vec2 at) {
          vec2 near = 1. - smoothstep(.9, 2.4, fwidth(at));
          float over = step(0., sin(at.x * .5) * sin(at.y * .5));
          return mix(abs(sin(at.x)), abs(sin(at.y)), over) * near.x * near.y;
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 side = pow(abs(normalize(yarnFacing)), vec3(6.));
        side /= side.x + side.y + side.z;
        float weft = woven(yarn.zy) * side.x + woven(yarn.xz) * side.y + woven(yarn.xy) * side.z;
        diffuseColor.rgb *= .91 + .14 * weft;`
      );
  };
  mesh.material = material;
};
