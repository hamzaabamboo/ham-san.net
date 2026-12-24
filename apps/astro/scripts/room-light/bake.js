(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 300 && !document.querySelector('[data-room-tour-ready]'); i++)
    await wait(100);
  document.querySelector('button[data-room-enter]').click();
  await wait(6000);
  const url = performance
    .getEntriesByType('resource')
    .map((e) => e.name)
    .find((n) => /deps\/three\.js/.test(n));
  const THREE = await import(url);
  const list = window.seen.list;
  const renderer = list.find((d) => typeof d.render === 'function' && d.info);
  const scene = list
    .filter((d) => d.isScene)
    .sort((a, b) => b.children.length - a.children.length)[0];
  const shoot = () => {
    const hidden = [];
    scene.traverse((o) => {
      if (
        o.visible &&
        (o.isPoints ||
          (o.material?.isShaderMaterial && o.material.blending === THREE.AdditiveBlending))
      ) {
        o.visible = false;
        hidden.push(o);
      }
    });
    const cube = new THREE.WebGLCubeRenderTarget(128, {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter
    });
    const eye = new THREE.CubeCamera(0.05, 12, cube);
    eye.position.set(0.75, 1.25, 0.1);
    eye.update(renderer, scene);
    hidden.forEach((o) => (o.visible = true));
    const flat = new THREE.WebGLRenderTarget(128, 64, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter
    });
    const quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: { map: { value: cube.texture } },
        depthTest: false,
        toneMapped: false,
        vertexShader:
          'varying vec2 c; void main(){ c = uv; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader:
          'varying vec2 c; uniform samplerCube map; void main(){ float a = (c.x - .5) * 6.2831853, b = (c.y - .5) * 3.14159265; gl_FragColor = vec4(textureLod(map, vec3(cos(a) * cos(b), sin(b), sin(a) * cos(b)), 1.).rgb, 1.); }'
      })
    );
    const s = new THREE.Scene();
    s.add(quad);
    const c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    renderer.setRenderTarget(flat);
    renderer.render(s, c);
    renderer.setRenderTarget(null);
    flat.texture.mapping = THREE.EquirectangularReflectionMapping;
    const soft = new THREE.PMREMGenerator(renderer).fromEquirectangular(flat.texture);
    const half = new Uint16Array(soft.width * soft.height * 4);
    renderer.readRenderTargetPixels(soft, 0, 0, soft.width, soft.height, half);
    const px = Array.from(half, (value) => THREE.DataUtils.fromHalfFloat(value));
    const out = new Uint8Array(px.length);
    let sum = 0;
    for (let i = 0; i < px.length; i += 4) {
      const m = Math.max(px[i], px[i + 1], px[i + 2], 1e-6);
      const e = Math.ceil(Math.log2(m) + 1e-6);
      const k = 256 / 2 ** e;
      for (let j = 0; j < 3; j++) out[i + j] = Math.min(255, Math.max(0, px[i + j]) * k);
      out[i + 3] = e + 128;
      sum += m;
    }
    let t = '';
    for (const b of out) t += String.fromCharCode(b);
    return { mean: (sum * 4) / px.length, size: [soft.width, soft.height], data: btoa(t) };
  };
  const phase = () => document.querySelector('[data-room-home]').dataset.roomPhase;
  const first = [phase(), shoot()];
  document.querySelector('[data-room-light-toggle]').click();
  await wait(2500);
  const second = [phase(), shoot()];
  window.bakeResult = JSON.stringify(Object.fromEntries([first, second]));
})().catch((e) => (window.bakeResult = 'ERR ' + e.stack));
('started');
