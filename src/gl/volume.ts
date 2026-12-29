import * as THREE from 'three';
import { VOLUME_SLICE } from './shaders/volume';
import { fullScreen } from './pass';

const N = 96;

/** Bakes the block of noise once, slice by slice, on the graphics card. */
export function bakeVolume(renderer: THREE.WebGLRenderer) {
  const target = new THREE.WebGL3DRenderTarget(N, N, N, { depthBuffer: false });
  const tex = target.texture;
  tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = false;
  const z = { value: 0 },
    mesh = fullScreen(VOLUME_SLICE, { z }, { depthTest: false, depthWrite: false }),
    scene = new THREE.Scene().add(mesh),
    camera = new THREE.Camera();
  for (let i = 0; i < N; i++) {
    z.value = (i + 0.5) / N;
    tex.generateMipmaps = i === N - 1; // the smaller sizes are made once, at the end
    renderer.setRenderTarget(target, i);
    renderer.render(scene, camera);
  }
  renderer.setRenderTarget(null);
  mesh.material.dispose();
  return target;
}
