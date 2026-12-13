import * as T from "three";
import { BeamTracer } from "./beam-trace.js";

const floats = 13; // Exit, entry, path length, outgoing direction, RGB flux.

// Voxelize only the metal, once per fit. Viewed along +Y, each bottom
// crossing subtracts a vertical prefix and each top crossing adds one.
// Four base-4 digits per component encode four 0.25 mm slices, so separated
// prongs and rails can cast shadows without filling the gaps between them.
function heightMaterial() {
  return new T.ShaderMaterial({
    uniforms: { origin: { value: new T.Vector3() } },
    side: T.DoubleSide,
    forceSinglePass: true,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    blending: T.CustomBlending,
    glslVersion: T.GLSL3,
    blendEquation: T.AddEquation,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
    vertexShader: `
      uniform vec3 origin;
      out float height;
      void main(){
        vec4 p=vec4(position,1.);
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
        #endif
        vec3 v=(modelMatrix*p).xyz-origin;
        height=v.y*4.;
        gl_Position=vec4(v.xz/18.,0.,1.);
      }`,
    fragmentShader: `
      in float height;
      layout(location=0) out vec4 layer0;
      layout(location=1) out vec4 layer1;
      layout(location=2) out vec4 layer2;
      layout(location=3) out vec4 layer3;
      vec4 prefix(float h){
        vec4 k=clamp(floor(h+.5)-vec4(0.,4.,8.,12.),0.,4.);
        return round((exp2(2.*k)-1.)/3.)*(gl_FrontFacing?-1.:1.);
      }
      void main(){
        layer0=prefix(height);layer1=prefix(height-16.);
        layer2=prefix(height-32.);layer3=prefix(height-48.);
      }`,
  });
}

function receiverMaterial(heights, pathWeights) {
  return new T.ShaderMaterial({
    uniforms: {
      metal: { value: heights },
      toKey: { value: new T.Vector3() },
      floorY: { value: 0 },
      density: { value: [] },
    },
    side: T.DoubleSide,
    forceSinglePass: true,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    blending: T.CustomBlending,
    blendEquation: T.AddEquation,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
    vertexShader: `
      attribute vec3 entry, travel, flux;
      attribute float distanceMm;
      uniform float floorY;
      varying vec3 start, finish, floorPoint, energy;
      varying float mm;
      void main(){
        start=(modelMatrix*vec4(entry,1.)).xyz;
        finish=(modelMatrix*vec4(position,1.)).xyz;
        vec3 d=normalize(mat3(modelMatrix)*travel);
        floorPoint=finish+d*((floorY-finish.y)/d.y);
        gl_Position=vec4(floorPoint.xz/29.,0.,1.);
        energy=flux;
        mm=distanceMm;
      }`,
    fragmentShader: `
      uniform sampler2D metal[4];
      uniform vec3 toKey,density[4];
      varying vec3 start, finish, floorPoint, energy;
      varying float mm;
      ${pathWeights}
      bool blocked(vec3 a,vec3 d,float lengthMm){
        // Both segments start at the gem and end at the lamp or floor.
        for(int i=0;i<160;i++){
          float t=.10+float(i)*.20;
          if(t>=lengthMm)break;
          vec3 p=a+t*d;
          if(p.y>=16.||p.y<0.||max(abs(p.x),abs(p.z))>=18.)break;
          ivec2 cell=ivec2((p.xz/36.+.5)*512.);
          int k=int(p.y*4.);
          vec4 data=k<16?texelFetch(metal[0],cell,0):
                    k<32?texelFetch(metal[1],cell,0):
                    k<48?texelFetch(metal[2],cell,0):texelFetch(metal[3],cell,0);
          int column=int(abs(data[(k>>2)&3])+.5);
          if(((column >> (2*(k&3))) & 3)!=0)return true;
        }
        return false;
      }
      void main(){
        // With w=1, raster interpolation is the exact inverse affine map
        // from this floor subsample to the exit and entry points.
        vec3 back=finish-floorPoint;
        float len=length(back);
        if(back.y<=0. || blocked(finish,-back/len,len) || blocked(start,toKey,32.)) discard;
        vec4 w=pathWeights(mm);
        vec3 tau=density[0]*w.x+density[1]*w.y+density[2]*w.z+density[3]*w.w;
        gl_FragColor=vec4(energy*exp(-max(tau,vec3(0.))),1.);
      }`,
  });
}

// One dynamic mesh per principal stone. The triangle fan is the tight
// footprint of the path, even when it has more or fewer than four corners.
class Footprints {
  constructor(heights, weights) {
    this.mesh = new T.Mesh(
      new T.BufferGeometry(),
      receiverMaterial(heights, weights),
    );
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.allocate(4096);
  }
  allocate(vertices) {
    const g = new T.BufferGeometry();
    const data = new Float32Array(vertices * floats);
    if (this.buffer) data.set(this.buffer.array);
    this.buffer = new T.InterleavedBuffer(data, floats).setUsage(
      T.DynamicDrawUsage,
    );
    for (const [name, count, offset] of [
      ["position", 3, 0],
      ["entry", 3, 3],
      ["distanceMm", 1, 6],
      ["travel", 3, 7],
      ["flux", 3, 10],
    ])
      g.setAttribute(
        name,
        new T.InterleavedBufferAttribute(this.buffer, count, offset),
      );
    this.mesh.geometry.dispose();
    this.mesh.geometry = g;
  }
  build(tracer, stone, origin, incident) {
    const mesh = this.mesh;
    mesh.matrix.copy(stone.matrixWorld);
    mesh.matrix.setPosition(
      new T.Vector3().setFromMatrixPosition(mesh.matrix).sub(origin),
    );
    mesh.matrixWorldNeedsUpdate = true;
    const e = mesh.matrix.elements;
    const scale = new T.Vector3().setFromMatrixScale(mesh.matrix).x;
    const local = incident
      .clone()
      .transformDirection(mesh.matrix.clone().invert());
    const center = stone.userData.role === "center";
    // Bound CPU work on large stones. Cull beams carrying less than
    // roughly one floor texel of incident flux at the default carat weight.
    const options = {
      scale,
      minFlux: Math.max(center ? 0.012 : 0.017, scale * scale * 0.0014),
      bounces: center ? 7 : 5,
    };
    mesh.material.uniforms.density.value =
      stone.material.uniforms.density.value;
    let size = 0;
    tracer.trace(
      stone.userData.planes,
      local,
      stone.material.userData.gem,
      options,
      (poly, x, y, z, power, band) => {
        const dy = (e[1] * x + e[5] * y + e[9] * z) / scale;
        if (dy >= -1e-4) return;
        const energy = (power * dy) / incident.y;
        if (energy < 1e-5) return;
        const end = size + (poly.size / 7 - 2) * 3 * floats;
        if (end > this.buffer.array.length)
          this.allocate(2 * this.buffer.count);
        const data = this.buffer.array;
        for (let i = 14; i < poly.size; i += 7) {
          for (let k = 0; k < 3; k++) {
            const j = k === 0 ? 0 : k === 1 ? i - 7 : i;
            for (let t = 0; t < 6; t++) data[size++] = poly[j + t];
            data[size++] = poly[j + 6] * scale;
            data[size++] = x;
            data[size++] = y;
            data[size++] = z;
            data[size++] = energy * band[1];
            data[size++] = energy * band[2];
            data[size++] = energy * band[3];
          }
        }
      },
    );
    mesh.geometry.setDrawRange(0, size / floats);
    this.buffer.clearUpdateRanges();
    if (size) this.buffer.addUpdateRange(0, size);
    this.buffer.needsUpdate = true;
  }
}

export class LiveCaustics {
  constructor(weights) {
    this.weights = weights;
    this.heights = new T.WebGLRenderTarget(512, 512, {
      count: 4,
      type: T.HalfFloatType,
      depthBuffer: false,
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter,
    });
    this.height = heightMaterial();
    this.metalDirty = true;
    this.target = new T.WebGLRenderTarget(1024, 1024, {
      depthBuffer: false,
      type: T.HalfFloatType,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    this.scene = new T.Scene();
    this.camera = new T.OrthographicCamera(-24, 24, 24, -24, 0.1, 80);
    this.tracer = new BeamTracer();
    this.patches = [];
  }
  dispose() {
    this.heights.dispose();
    this.height.dispose();
    this.target.dispose();
    for (const { mesh } of this.patches) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }
  prepare({ assembly, key, ground, stones }) {
    assembly.updateWorldMatrix(true, true);
    const origin = assembly.position;
    const incident = origin.clone().sub(key.position).normalize();
    const active = stones.filter((m) => m.visible && !m.userData.bandHidden);
    // The legacy atlas has only two separable roles. Replace the accent
    // role as a unit or keep it in full for a dense pavé setting.
    const all = active.length <= 3;
    const selected = active.filter((m) => all || m.userData.role === "center");
    if (
      !selected.length ||
      selected.some((m) => !m.userData.planes || !m.material.userData.gem)
    )
      return 0;
    this.patches.forEach((p) => (p.mesh.visible = false));
    selected.forEach((stone, i) => {
      if (!this.patches[i]) {
        const p = new Footprints(this.heights.textures, this.weights);
        this.patches.push(p);
        this.scene.add(p.mesh);
      }
      const patch = this.patches[i];
      patch.mesh.visible = true;
      const u = patch.mesh.material.uniforms;
      u.toKey.value.copy(incident).negate();
      u.floorY.value = ground.position.y - origin.y;
      patch.build(this.tracer, stone, origin, incident);
    });
    return all ? 2 : 1;
  }
  update(studio) {
    const roles = this.prepare(studio);
    if (!roles) return 0;
    const { renderer, assembly, scene } = studio;
    const origin = assembly.position;
    const oldColor = renderer.getClearColor(new T.Color()),
      alpha = renderer.getClearAlpha();
    const oldBackground = scene.background,
      override = scene.overrideMaterial;
    const shadow = renderer.shadowMap.enabled;
    const hidden = [];
    try {
      this.camera.position.copy(origin).y += 36;
      this.camera.up.set(0, 0, -1);
      this.camera.lookAt(origin);

      renderer.shadowMap.enabled = false;
      renderer.setClearColor(0, 0);
      if (this.metalDirty) {
        this.height.uniforms.origin.value.copy(origin);
        scene.overrideMaterial = this.height;
        scene.background = null;
        scene.traverseVisible((m) => {
          if (
            m.isMesh &&
            m.userData.role !== "head" &&
            m.userData.role !== "band"
          ) {
            hidden.push(m);
            m.visible = false;
          }
        });
        renderer.setRenderTarget(this.heights);
        renderer.render(scene, this.camera);
        this.metalDirty = false;
      }
      renderer.setRenderTarget(this.target);
      renderer.render(this.scene, this.camera);
    } finally {
      hidden.forEach((m) => (m.visible = true));
      scene.background = oldBackground;
      scene.overrideMaterial = override;
      renderer.shadowMap.enabled = shadow;
      renderer.setClearColor(oldColor, alpha);
    }
    return roles;
  }
}
