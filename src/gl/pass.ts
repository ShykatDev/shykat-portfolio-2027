import * as THREE from 'three';
import { view } from '@/motion/state';

export type Uniforms = Record<string, THREE.IUniform>;
/** What a layer gets every frame. px: device pixels for one stage pixel. */
export type Frame = { t: number; dt: number; px: number };

/** One thing drawn on a canvas. */
export interface Layer {
  object: THREE.Object3D;
  /** set the uniforms; return false to leave it out of this frame */
  update(f: Frame): boolean;
  /** draw anything it needs off screen first */
  before?(renderer: THREE.WebGLRenderer): void;
  /** shaders used off screen, prepared ahead of time */
  warm?(renderer: THREE.WebGLRenderer): Promise<unknown>;
  resize?(width: number, height: number): void;
  dispose?(): void;
}

/** The window in stage pixels, shared by every shader. */
export const viewUniform = { value: new THREE.Vector4(0, 0, 1920, 1080) };
export const syncView = () => viewUniform.value.set(view.x, view.y, view.w, view.h);

/** Colours leave the shaders already multiplied by their alpha. */
export const OVER = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
} as const;
export const ADD = { ...OVER, blendDst: THREE.OneFactor } as const;
export const SCREEN = { ...OVER, blendDst: THREE.OneMinusSrcColorFactor } as const;

const triangle = new THREE.BufferGeometry();
triangle.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const square = new THREE.PlaneGeometry(1, 1);

const FULL_VERT = 'in vec3 position; out vec2 v; void main(){ v = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FULL_VERT_UV = 'varying vec2 v_uv; void main(){ v_uv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const RECT_VERT = `in vec3 position; out vec2 vP; uniform vec4 view, rect;
void main(){ vP = rect.xy + vec2(position.x + 0.5, 0.5 - position.y) * rect.zw; vec2 q = (vP - view.xy) / view.zw; gl_Position = vec4(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0); }`;

const bare = (mesh: THREE.Mesh | THREE.Points) => {
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  return mesh;
};

/** A shader over the whole window. legacy: written for WebGL 1. */
export function fullScreen(fragmentShader: string, uniforms: Uniforms, state: object = OVER, legacy = false) {
  const material = legacy
    ? new THREE.ShaderMaterial({ vertexShader: FULL_VERT_UV, fragmentShader, uniforms, ...state })
    : new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULL_VERT, fragmentShader, uniforms, ...state });
  return bare(new THREE.Mesh(triangle, material)) as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
}

/** A shader over a box of the stage. The fragment shader gets its place in stage pixels as vP. */
export function box(fragmentShader: string, uniforms: Uniforms, state: object = OVER) {
  uniforms.view = viewUniform;
  uniforms.rect ??= { value: new THREE.Vector4() };
  const material = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: RECT_VERT, fragmentShader, uniforms, ...state });
  return bare(new THREE.Mesh(square, material)) as THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>;
}

/** A cloud of grains. */
export function grains(
  attributes: Record<string, [Float32Array, number]>,
  vertexShader: string,
  fragmentShader: string,
  uniforms: Uniforms,
  state: object = OVER,
) {
  const geometry = new THREE.BufferGeometry();
  let count = 0;
  Object.entries(attributes).forEach(([name, [data, size]]) => {
    const attribute = new THREE.BufferAttribute(data, size);
    if (!count) geometry.setAttribute('position', attribute); // three counts the grains by this one
    geometry.setAttribute(name, attribute);
    count = data.length / size;
  });
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  uniforms.view = viewUniform;
  const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...state });
  return bare(new THREE.Points(geometry, material)) as THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
}

/** A picture used as numbers, not as colours: no colour conversion, first row at the top. */
export function dataTexture(url: string, ready?: () => void) {
  const texture = new THREE.TextureLoader().load(url, ready);
  texture.colorSpace = THREE.NoColorSpace;
  texture.flipY = false;
  texture.generateMipmaps = false;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  return texture;
}

/** The title font, for words drawn on a canvas. The same weight as .display in globals.css. */
export const titleFont = (size: number) => `300 ${size}px "Lexend Variable", sans-serif`;

/** Runs fn when the title font is there, so words are drawn in the right letters. */
export const withTitleFont = (fn: () => void) =>
  document.fonts.load(titleFont(100)).then(fn, fn);
