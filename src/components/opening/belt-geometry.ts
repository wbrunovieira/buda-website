import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Vector3,
} from "three";

type Knot = { p: [number, number, number]; w: [number, number, number] };

/** Path around the fighters (they stand on z = 0). `w` is the width direction. */
const WRAPPED: Knot[] = [
  { p: [-8.5, 1.0, -1.6], w: [0, 1, 0.2] },
  { p: [-4.6, 1.2, -1.7], w: [0.1, 1, 0.5] },
  { p: [-1.4, 0.9, -1.5], w: [0, 1, 0] },
  { p: [1.4, 1.35, -1.2], w: [0, 1, -0.3] },
  { p: [3.1, 0.9, 0.1], w: [0.3, 1, 0.1] },
  { p: [2.5, -0.7, 1.3], w: [0.5, 1, 0.5] },
  { p: [0.4, -1.75, 1.7], w: [0.1, 1, 0.3] },
  { p: [-2.1, -1.75, 1.2], w: [-0.2, 1, 0.1] },
  { p: [-3.5, -0.9, 0], w: [-0.6, 1, 0] },
  { p: [-2.7, 0.1, -1.2], w: [-0.2, 1, -0.4] },
  { p: [0.2, -0.5, -1.7], w: [0, 1, -0.2] },
  { p: [3.6, -1.4, -0.6], w: [0.3, 1, 0.3] },
  { p: [8.5, -0.8, 0.8], w: [0, 1, 0.4] },
];

/** Where the flat belt ends, before scaling. */
export const FLAT_TIP_X = 3.9;

/** Final pose: the belt laid across the screen, tip pointing right. */
const FLAT: Knot[] = [
  { p: [-9, 0.17, 0], w: [0, 1, 0.1] },
  { p: [-4.5, -0.13, 0.15], w: [0, 1, -0.15] },
  { p: [0, 0.06, 0], w: [0, 1, 0.1] },
  { p: [FLAT_TIP_X, -0.05, 0.1], w: [0, 1, 0] },
];

function sample(t: number, curves: CatmullRomCurve3[]) {
  const [path, widths] = curves;
  // Same parameter for both curves so widths stay attached to their knots.
  const p = path.getPoint(t);
  const tangent = path.getTangent(t);
  const w = widths.getPoint(t);
  w.addScaledVector(tangent, -w.dot(tangent)).normalize();
  const n = new Vector3().crossVectors(tangent, w).normalize();
  return { p, w, n };
}

const toCurves = (knots: Knot[]) => [
  new CatmullRomCurve3(knots.map((k) => new Vector3(...k.p)), false, "centripetal"),
  new CatmullRomCurve3(knots.map((k) => new Vector3(...k.w)), false, "centripetal"),
];

/** A ribbon carrying both poses, blended in the vertex shader. */
export function createBeltGeometry(length = 420, across = 8) {
  const count = (length + 1) * (across + 1);
  const attrs = {
    position: new Float32Array(count * 3),
    aWidthA: new Float32Array(count * 3),
    aNormalA: new Float32Array(count * 3),
    aPosB: new Float32Array(count * 3),
    aWidthB: new Float32Array(count * 3),
    aNormalB: new Float32Array(count * 3),
  };
  const uv = new Float32Array(count * 2);
  const index: number[] = [];
  const a = toCurves(WRAPPED);
  const b = toCurves(FLAT);

  let v = 0;
  for (let i = 0; i <= length; i++) {
    const t = i / length;
    const A = sample(t, a);
    const B = sample(t, b);
    for (let j = 0; j <= across; j++, v++) {
      A.p.toArray(attrs.position, v * 3);
      A.w.toArray(attrs.aWidthA, v * 3);
      A.n.toArray(attrs.aNormalA, v * 3);
      B.p.toArray(attrs.aPosB, v * 3);
      B.w.toArray(attrs.aWidthB, v * 3);
      B.n.toArray(attrs.aNormalB, v * 3);
      uv[v * 2] = t;
      uv[v * 2 + 1] = j / across;
      if (i < length && j < across) {
        const n = v + across + 1;
        index.push(v, n, v + 1, v + 1, n, n + 1);
      }
    }
  }

  const geometry = new BufferGeometry();
  for (const [name, data] of Object.entries(attrs)) {
    geometry.setAttribute(name, new BufferAttribute(data, 3));
  }
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}
