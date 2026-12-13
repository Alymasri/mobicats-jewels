import { Vector3 } from "three";

// Equal incident white power after RGB reconstruction. Overlapping, nonnegative
// display bands keep the catalog's RGB optical densities meaningful.
export const bands = [
  [0.43, 0.04, 0, 0.26],
  [0.46, 0, 0.02, 0.46],
  [0.49, 0, 0.13, 0.25],
  [0.52, 0, 0.32, 0.03],
  [0.55, 0.08, 0.34, 0],
  [0.58, 0.26, 0.17, 0],
  [0.615, 0.4, 0.02, 0],
  [0.66, 0.22, 0, 0],
];

export function indexAt(gem, wavelength) {
  const b = gem.dispersion / (1 / 0.4308 ** 2 - 1 / 0.6867 ** 2);
  return gem.ior + b * (1 / wavelength ** 2 - 1 / 0.5893 ** 2);
}

function reflectance(c, t, n) {
  const s = (c - n * t) / (c + n * t);
  const p = (n * c - t) / (n * c + t);
  return 0.5 * (s * s + p * p);
}

// Vertices carry the current point, original entry point and internal distance.
// All seven coordinates vary affinely for a parallel beam on a fixed facet path.
const stride = 7;
function split(src, a, b, c, w, inside, outside) {
  let ni = 0,
    no = 0,
    j = src.size - stride;
  let prev = a * src[j] + b * src[j + 1] + c * src[j + 2] - w;
  for (let i = 0; i < src.size; i += stride) {
    const d = a * src[i] + b * src[i + 1] + c * src[i + 2] - w;
    if ((d > 0 && prev <= 0) || (prev > 0 && d <= 0)) {
      const t = prev / (prev - d);
      for (let k = 0; k < stride; k++)
        inside[ni++] = outside[no++] =
          src[j + k] + t * (src[i + k] - src[j + k]);
    }
    if (d > 0) {
      for (let k = 0; k < stride; k++) outside[no++] = src[i + k];
    } else {
      for (let k = 0; k < stride; k++) inside[ni++] = src[i + k];
    }
    j = i;
    prev = d;
  }
  inside.size = ni;
  outside.size = no;
}

// Asset coordinates are normalized to a unit-radius girdle.
const cuts = new WeakMap();
function cutFor(planes) {
  if (cuts.has(planes)) return cuts.get(planes);
  const faces = planes.map(([x, y, z, w]) => {
    const length = Math.hypot(x, y, z);
    return {
      x: x / length,
      y: y / length,
      z: z / length,
      w: w / length,
      edges: [],
    };
  });
  // Recover convex facet polygons just once. No light paths are cached.
  for (const f of faces) {
    const n = new Vector3(f.x, f.y, f.z);
    const u = new Vector3(1, 0, 0);
    if (Math.abs(f.x) > 0.9) u.set(0, 1, 0);
    u.cross(n).normalize();
    const v = new Vector3().crossVectors(n, u);
    let poly = [],
      tmp = [];
    for (const [s, t] of [
      [-8, -8],
      [8, -8],
      [8, 8],
      [-8, 8],
    ]) {
      const p = n
        .clone()
        .multiplyScalar(f.w)
        .addScaledVector(u, s)
        .addScaledVector(v, t);
      poly.push(p.x, p.y, p.z, p.x, p.y, p.z, 0);
    }
    poly.size = poly.length;
    for (const g of faces) {
      if (g === f || !poly.size) continue;
      split(poly, g.x, g.y, g.z, g.w, tmp, []);
      [poly, tmp] = [tmp, poly];
    }
    f.poly = poly.slice(0, poly.size);
    f.poly.size = poly.size;
    // Only adjacent half spaces bound a projected patch on this plane.
    for (const g of faces) {
      if (g === f) continue;
      let hits = 0;
      for (let i = 0; i < poly.size; i += stride)
        if (
          Math.abs(
            g.x * poly[i] + g.y * poly[i + 1] + g.z * poly[i + 2] - g.w,
          ) < 1e-8
        )
          hits++;
      if (hits >= 2) f.edges.push(g);
    }
  }
  cuts.set(planes, faces);
  return faces;
}

// Twice the area perpendicular to the current ray, in local units.
function crossSection(p, x, y, z) {
  let area = 0;
  for (let i = stride, j = 2 * stride; j < p.size; i = j, j += stride) {
    const a = p[i] - p[0],
      b = p[i + 1] - p[1],
      c = p[i + 2] - p[2];
    const d = p[j] - p[0],
      e = p[j + 1] - p[1],
      f = p[j + 2] - p[2];
    area += x * (b * f - c * e) + y * (c * d - a * f) + z * (a * e - b * d);
  }
  return Math.abs(area);
}

// Partition a wavefront by first exit face. For fixed d the distance to
// a plane is affine in p. Split wherever the winning plane changes, then
// refract/reflect once for the entire surviving polygon.
export class BeamTracer {
  constructor() {
    this.pool = [];
    this.used = 0;
  }
  take() {
    return (this.pool[this.used++] ??= []);
  }
  trace(planes, direction, gem, options, emit) {
    this.faces = cutFor(planes);
    this.minArea = (2 * options.minFlux) / options.scale ** 2;
    this.limit = options.bounces;
    this.emit = emit;
    const { x, y, z } = direction;
    for (const band of bands) {
      this.band = band;
      this.n = indexAt(gem, band[0]);
      const eta = 1 / this.n;
      for (const f of this.faces) {
        const c = -(f.x * x + f.y * y + f.z * z);
        if (c < 1e-6 || f.poly.size < 3 * stride) continue;
        const t = Math.sqrt(1 - eta * eta * (1 - c * c));
        const r = reflectance(c, t, this.n);
        emit(
          f.poly,
          x + 2 * c * f.x,
          y + 2 * c * f.y,
          z + 2 * c * f.z,
          r,
          band,
        );
        const k = eta * c - t;
        this.advance(
          f.poly,
          eta * x + k * f.x,
          eta * y + k * f.y,
          eta * z + k * f.z,
          ((1 - r) * c) / t,
          0,
          0,
        );
      }
    }
  }
  advance(p, x, y, z, power, depth, splits, hint = null) {
    if (
      p.size < 3 * stride ||
      splits > 32 ||
      power * crossSection(p, x, y, z) < this.minArea
    )
      return;
    let a = 0,
      b = 0,
      c = 0;
    for (let i = 0; i < p.size; i += stride) {
      a += p[i];
      b += p[i + 1];
      c += p[i + 2];
    }
    const count = p.size / stride;
    // A split piece starts beyond the clipped edge. Walk along adjacent
    // planes toward the first intersection instead of rescanning the cut.
    // Every step strictly reduces the positive distance along the ray.
    let face = hint;
    let best = Infinity,
      den = 1;
    if (hint) {
      den = x * hint.x + y * hint.y + z * hint.z;
      best = count * hint.w - a * hint.x - b * hint.y - c * hint.z;
      if (den <= 1e-7 || best <= 1e-9 * den) {
        face = null;
        best = Infinity;
        den = 1;
      }
    }
    let previous;
    do {
      previous = face;
      const list = face ? face.edges : this.faces;
      for (const f of list) {
        const d = x * f.x + y * f.y + z * f.z;
        if (d <= 1e-7) continue;
        const num = count * f.w - a * f.x - b * f.y - c * f.z;
        if (num > 1e-9 * d && num * den < best * d) {
          best = num;
          den = d;
          face = f;
        }
      }
    } while (previous && previous !== face);
    if (!face) return;
    const start = this.used;
    let patch = p;
    for (const edge of face.edges) {
      const slope = (edge.x * x + edge.y * y + edge.z * z) / den;
      if (slope <= 0) continue;
      const nx = edge.x - slope * face.x,
        ny = edge.y - slope * face.y,
        nz = edge.z - slope * face.z;
      const w = edge.w - slope * face.w;
      let exceeds = false;
      for (let i = 0; i < patch.size; i += stride)
        if (nx * patch[i] + ny * patch[i + 1] + nz * patch[i + 2] > w + 1e-8) {
          exceeds = true;
          break;
        }
      if (!exceeds) continue;
      const inside = this.take(),
        outside = this.take();
      split(patch, nx, ny, nz, w, inside, outside);
      this.advance(outside, x, y, z, power, depth, splits + 1, edge);
      patch = inside;
    }
    const q = this.take();
    q.size = patch.size;
    for (let i = 0; i < q.size; i += stride) {
      const t =
        (face.w -
          face.x * patch[i] -
          face.y * patch[i + 1] -
          face.z * patch[i + 2]) /
        den;
      q[i] = patch[i] + x * t;
      q[i + 1] = patch[i + 1] + y * t;
      q[i + 2] = patch[i + 2] + z * t;
      q[i + 3] = patch[i + 3];
      q[i + 4] = patch[i + 4];
      q[i + 5] = patch[i + 5];
      q[i + 6] = patch[i + 6] + t;
    }
    const n = this.n,
      t2 = 1 - n * n * (1 - den * den);
    let r = 1;
    if (t2 > 1e-8 && q.size >= 3 * stride) {
      const t = Math.sqrt(t2),
        k = t - n * den;
      r = reflectance(t, den, n);
      // Flux density changes by cos(in)/cos(out) at each transmission.
      this.emit(
        q,
        n * x + k * face.x,
        n * y + k * face.y,
        n * z + k * face.z,
        (power * (1 - r) * den) / t,
        this.band,
      );
    }
    if (depth + 1 < this.limit && r * power > 1e-5)
      this.advance(
        q,
        x - 2 * den * face.x,
        y - 2 * den * face.y,
        z - 2 * den * face.z,
        power * r,
        depth + 1,
        0,
      );
    this.used = start;
  }
}
