import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Vector3 } from "three";
import { bands, indexAt, BeamTracer } from "../src/beam-trace.js";

const diamond = { ior: 2.417, dispersion: 0.044 };
const cube = [
  [1, 0, 0, 1],
  [-1, 0, 0, 1],
  [0, 1, 0, 1],
  [0, -1, 0, 1],
  [0, 0, 1, 1],
  [0, 0, -1, 1],
];
const options = { minFlux: 1e-9, scale: 1, bounces: 16 };
const near = (a, b, eps = 1e-7) =>
  assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

test("eight bands reconstruct white and follow catalog dispersion", () => {
  assert.equal(bands.length, 8);
  for (let k = 1; k < 4; k++)
    near(
      bands.reduce((s, b) => s + b[k], 0),
      1,
    );
  for (let i = 1; i < 8; i++)
    assert.ok(
      indexAt(diamond, bands[i - 1][0]) > indexAt(diamond, bands[i][0]),
    );
  near(indexAt(diamond, 0.5893), diamond.ior);
  near(indexAt(diamond, 0.4308) - indexAt(diamond, 0.6867), diamond.dispersion);
});

test("normal incidence conserves energy per band through repeated Fresnel splits", () => {
  const totals = new Map(bands.map((b) => [b, 0]));
  new BeamTracer().trace(
    cube,
    new Vector3(0, -1, 0),
    diamond,
    options,
    (p, x, y, z, power, band) => {
      near(Math.abs(y), 1);
      near(p[6] % 2, 0);
      near(p[0], p[3]);
      near(p[2], p[5]);
      totals.set(band, totals.get(band) + power);
    },
  );
  for (const sum of totals.values()) near(sum, 1, 2e-5);
});

function cutPlanes(cut) {
  const b = readFileSync(
    new URL(
      "../public/assets/rings/solitaire-" + cut + ".glb",
      import.meta.url,
    ),
  );
  const data = JSON.parse(b.toString("utf8", 20, 20 + b.readUInt32LE(12)));
  return data.nodes.find((n) => n.extras?.role === "center").extras.planes;
}

// Independently follow a single ray in reverse using a full plane scan.
function reverse(planes, exit, entry, outgoing, mm, n, incident) {
  function surface(p) {
    return planes.reduce((f, g) =>
      g.normal.dot(p) - g.w > f.normal.dot(p) - f.w ? g : f,
    );
  }
  const face = surface(exit);
  near(face.normal.dot(exit), face.w, 2e-6);
  function refract(d, m, eta) {
    const c = -m.dot(d);
    return d
      .clone()
      .multiplyScalar(eta)
      .addScaledVector(
        m,
        eta * c - Math.sqrt(Math.max(0, 1 - eta * eta * (1 - c * c))),
      );
  }
  let d = refract(outgoing.negate(), face.normal, 1 / n),
    p = exit;
  for (let k = 0; k < 10; k++) {
    let t = Infinity,
      hit;
    for (const f of planes) {
      const den = f.normal.dot(d);
      if (den < 1e-7) continue;
      const dist = (f.w - f.normal.dot(p)) / den;
      if (dist > 1e-7 && dist < t) {
        hit = f;
        t = dist;
      }
    }
    p.addScaledVector(d, t);
    mm -= t;
    if (mm < 1e-5) {
      near(mm, 0, 1e-5);
      near(p.distanceTo(entry), 0, 1e-5);
      near(
        refract(d, hit.normal.clone().negate(), n).add(incident).length(),
        0,
        1e-5,
      );
      return;
    }
    d.reflect(hit.normal);
  }
  assert.fail("missed entry");
}

test("inverse footprint rays return to the lamp on production cuts", () => {
  const library = JSON.parse(
    readFileSync(new URL("../public/assets/library.json", import.meta.url)),
  );
  for (const { id: cut } of library.cuts) {
    const raw = cutPlanes(cut),
      planes = raw.map((v) => {
        const normal = new Vector3().fromArray(v),
          w = v[3] / normal.length();
        return { normal: normal.normalize(), w };
      });
    const incident = new Vector3(0.57, -0.74, 0.1).normalize();
    let verified = 0;
    new BeamTracer().trace(
      raw,
      incident,
      diamond,
      { scale: 3, minFlux: 0.015, bounces: 7 },
      (p, x, y, z, power, band) => {
        if (!p[6]) return;
        assert.ok(Number.isFinite(power) && power > 0);
        const exit = new Vector3(),
          entry = new Vector3();
        let mm = 0;
        for (let i = 0; i < p.size; i += 7) {
          exit.add(new Vector3().fromArray(p, i));
          entry.add(new Vector3().fromArray(p, i + 3));
          mm += p[i + 6];
        }
        const weight = 7 / p.size;
        reverse(
          planes,
          exit.multiplyScalar(weight),
          entry.multiplyScalar(weight),
          new Vector3(x, y, z),
          mm * weight,
          indexAt(diamond, band[0]),
          incident,
        );
        verified++;
      },
    );
    assert.ok(verified > 50, cut);
  }
});
