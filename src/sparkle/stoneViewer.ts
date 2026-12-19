// A single loose stone, ray traced through its real facet planes, for the Cuts page.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { MAX_PLANES, stoneFragment, stoneVertex } from "./hullDiamond";
import { fitRenderer, lifecycle, rendererFor } from "./common";

export type CutData = { cut: string; pos: number[]; idx: number[]; planes: number[][]; mmPerUnit: number; carats: number };
export type StoneLook = { ior: number; dispersion: number; tint: string };

export function createStoneViewer(canvas: HTMLCanvasElement, onReady: () => void, onError: () => void) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = rendererFor(canvas);
  } catch {
    onError();
    return null;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e1e2da");
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
  camera.position.set(0, 2.6, 3.6);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  controls.autoRotateSpeed = 1.4;

  const uniforms = {
    uEnvironment: { value: null as THREE.Texture | null },
    uLocalCam: { value: new THREE.Vector3() },
    uEnvRot: { value: new THREE.Matrix3() },
    uIor: { value: 2.417 },
    uDispersion: { value: 0.65 },
    uExposure: { value: 1.25 },
    uContrast: { value: 1.1 },
    uHighlight: { value: 1.2 },
    uPlaneCount: { value: 0 },
    uPlanes: { value: new Float32Array(MAX_PLANES * 4) },
    uTint: { value: new THREE.Color(1, 1, 1) },
  };
  const material = new THREE.ShaderMaterial({ vertexShader: stoneVertex, fragmentShader: stoneFragment, uniforms });
  const holder = new THREE.Group();
  scene.add(holder);
  let mesh: THREE.Mesh | null = null;
  const inv = new THREE.Matrix4();
  const beforeRender = () => {
    if (!mesh) return;
    inv.copy(mesh.matrixWorld).invert();
    uniforms.uLocalCam.value.copy(camera.position).applyMatrix4(inv);
    const m = uniforms.uEnvRot.value.setFromMatrix4(mesh.matrixWorld).elements;
    for (let c = 0; c < 9; c += 3) {
      const l = Math.hypot(m[c], m[c + 1], m[c + 2]) || 1;
      m[c] /= l;
      m[c + 1] /= l;
      m[c + 2] /= l;
    }
  };

  let envReady = false;
  new RGBELoader().load(
    import.meta.env.BASE_URL + "sparkle/afrikaans-church-interior-2k.hdr",
    (tex) => {
      tex.mapping = THREE.EquirectangularReflectionMapping;
      uniforms.uEnvironment.value = tex;
      envReady = true;
      if (mesh) onReady();
    },
    undefined,
    onError,
  );

  // HDR render -> soft bloom on the brightest glints -> tone mapping and sRGB output
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.22, 0.2, 1.6);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const frame = () => {
    controls.update();
    composer.render();
  };
  const resize = () => {
    const { w, h, dpr } = fitRenderer(renderer, canvas);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
  };
  resize();
  const stop = lifecycle(renderer, canvas, frame, resize, onError);

  return {
    setCut(data: CutData) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(data.pos, 3));
      g.setIndex(data.idx);
      g.computeBoundingSphere();
      const planes = new Float32Array(MAX_PLANES * 4);
      const n = Math.min(data.planes.length, MAX_PLANES);
      for (let i = 0; i < n; i++) planes.set(data.planes[i], i * 4);
      uniforms.uPlanes.value.set(planes);
      uniforms.uPlaneCount.value = n;
      if (mesh) {
        holder.remove(mesh);
        mesh.geometry.dispose();
      }
      mesh = new THREE.Mesh(g, material);
      mesh.onBeforeRender = beforeRender;
      // fit the stone, tipped towards the viewer so the table and outline both show
      const r = g.boundingSphere!.radius;
      mesh.scale.setScalar(1 / r);
      mesh.position.set(0, -g.boundingSphere!.center.y / r, 0);
      holder.rotation.set(-0.35, 0, 0);
      holder.add(mesh);
      if (envReady) onReady();
    },
    setLook(look: StoneLook) {
      uniforms.uIor.value = look.ior;
      // dispersion slider of the tracer is relative to diamond (0.044)
      uniforms.uDispersion.value = Math.min(1.2, (look.dispersion / 0.044) * 0.65);
      const c = new THREE.Color(look.tint);
      // keep colourless stones bright; colour the rest with a softened body tint
      const lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
      uniforms.uTint.value.copy(lum > 0.92 ? new THREE.Color(1, 1, 1) : c.lerp(new THREE.Color(1, 1, 1), 0.12));
    },
    dispose: stop,
  };
}
