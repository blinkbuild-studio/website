// blinkbuild.studio 3D objects. One source, shared by the main site and every demo.
// Each object uses the same glossy brand materials and the "pixels" from the logo.
import {
  NeutralToneMapping, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry,
  DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Path,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
  CatmullRomCurve3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const C = { sky: '#2b97f3', blue: '#124bd6', deep: '#123a9e', violet: '#5d14b8', navy: '#0b1240', white: '#f4f6ff', lilac: '#c9cffb' }
const mat = (color, o = {}) => new MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.18, envMapIntensity: 0.9, ...o })
const M = () => ({ blue: mat(C.blue), sky: mat(C.sky), violet: mat(C.violet), navy: mat(C.navy), white: mat(C.white, { roughness: 0.42 }), lilac: mat(C.lilac), grad: mat('#ffffff', { vertexColors: true }) })

function tint(geo, axis, stops) {
  geo.computeBoundingBox()
  const b = geo.boundingBox, lo = b.min[axis], hi = b.max[axis], p = geo.attributes.position, out = new Float32Array(p.count * 3), a = new Color(stops[0]), z = new Color(stops[1]), c = new Color()
  const get = { x: 'getX', y: 'getY', z: 'getZ' }[axis]
  for (let i = 0; i < p.count; i++) { c.lerpColors(a, z, (p[get](i) - lo) / (hi - lo || 1)); c.toArray(out, i * 3) }
  geo.setAttribute('color', new BufferAttribute(out, 3)); return geo
}
const mesh = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o }
const box = (w, h, d, r, m, ...p) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, ...p)
const cyl = (r1, r2, h, m, ...p) => mesh(new CylinderGeometry(r1, r2, h, 56), m, ...p)
const lathe = (pts, m, ...p) => mesh(new LatheGeometry(pts.map(q => new Vector2(...q)), 72), m, ...p)
const extrude = (s, d, bevel = 0.05) => { const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 40 }); g.translate(0, 0, -d / 2); return g }

// Tapered ribbon, like the swoosh in the logo
function swoosh(rx, rz, from, to, thick, colors) {
  const N = 140, K = 18, pos = [], idx = [], col = [], a = new Color(colors[0]), b = new Color(colors[1]), c = new Color()
  for (let i = 0; i <= N; i++) {
    const t = i / N, th = from + (to - from) * t, w = Math.pow(Math.sin(Math.PI * t), 0.9) * thick + 0.001
    const cx = Math.cos(th) * rx, cz = Math.sin(th) * rz, ox = Math.cos(th), oz = Math.sin(th); c.lerpColors(a, b, t)
    for (let j = 0; j < K; j++) { const q = j / K * Math.PI * 2, u = Math.cos(q) * w * 0.42, v = Math.sin(q) * w; pos.push(cx + ox * u, v, cz + oz * u); col.push(c.r, c.g, c.b) }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const p = i * K + j, q = i * K + (j + 1) % K; idx.push(p, q, p + K, q, q + K, p + K) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}

// Pixels breaking away from the top left, the way they do in the logo
function pixels(g, m, list) {
  return list.map(([x, y, z, s, c = 'sky'], i) => { const o = box(s, s, s, s * 0.14, m[c], x, y, z); o.userData = { home: o.position.clone(), phase: i * 1.7, drift: 0.05 + s * 0.12 }; g.add(o); return o })
}
const PX = (x, y, z = 0, k = 1) => [[x, y, z, .34 * k], [x - .5 * k, y + .28 * k, z + .2, .26 * k, 'blue'], [x - .12 * k, y + .55 * k, z - .15, .2 * k], [x - .85 * k, y - .12 * k, z - .1, .18 * k], [x - .72 * k, y + .72 * k, z + .1, .13 * k, 'violet'], [x - 1.2 * k, y + .3 * k, z, .1 * k, 'blue']]

const build = {
  logo(g, m) {
    const s = new Shape(); s.moveTo(-1, -1.4); s.lineTo(.42, -1.4); s.absarc(.42, -.66, .74, -Math.PI / 2, Math.PI / 2, false); s.lineTo(.34, .08); s.absarc(.34, .72, .64, -Math.PI / 2, Math.PI / 2, false)
    s.lineTo(-.42, 1.36); s.lineTo(-.42, .98); s.lineTo(-.72, .98); s.lineTo(-.72, .62); s.lineTo(-1, .62); s.closePath()
    const hole = (cx, cy, r, l) => { const h = new Path(); h.moveTo(l, cy - r); h.lineTo(l, cy + r); h.lineTo(cx, cy + r); h.absarc(cx, cy, r, Math.PI / 2, -Math.PI / 2, true); h.closePath(); s.holes.push(h) }
    hole(.42, -.66, .3, -.36); hole(.34, .72, .23, -.36)
    g.add(mesh(tint(extrude(s, .62, .07), 'y', [C.blue, C.sky]), m.grad))
    const ring = mesh(swoosh(2.0, 1.3, Math.PI * .95, Math.PI * .03, .2, [C.violet, C.blue]), m.grad, .1, -.62, .1, .16, 0, .3); g.add(ring)
    return { px: pixels(g, m, [[-.86, 1.2, 0, .3], [-1.36, 1.0, .1, .32, 'blue'], [-1.12, 1.68, -.05, .24], [-1.72, 1.46, .12, .2], [-1.62, .52, 0, .2, 'blue'], [-.62, 1.78, .05, .16], [-2.05, 1.02, -.1, .13, 'violet'], [-1.5, 1.98, .1, .11]]), spin: ring }
  },
  restaurant(g, m) {
    g.add(lathe([[0, 0], [1.0, 0], [1.15, .05], [1.75, .22], [1.82, .27], [1.76, .29], [1.15, .13], [0, .1]], m.white, 0, -1.15, 0))
    g.add(lathe([[0, 0], [.55, .02], [.95, .3], [1.05, .62], [1.0, .62], [.88, .34], [.5, .1], [0, .08]], m.navy, 0, -1.03, 0))
    ;[[0, .1, .0, .36, 'violet'], [.42, .03, .24, .27, 'blue'], [-.42, .02, .22, .28, 'sky'], [.2, .02, -.42, .27, 'sky'], [-.3, .03, -.36, .26, 'violet'], [.02, .1, .5, .22, 'blue']].forEach(([x, y, z, r, c]) => g.add(mesh(new SphereGeometry(r, 36, 24), m[c], x, y - .5, z)))
    const lid = new Group(), dome = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; dome.push([Math.cos(a) * 1.32, Math.sin(a) * 1.08]) } for (let i = 20; i >= 0; i--) { const a = i / 20 * Math.PI / 2; dome.push([Math.cos(a) * 1.27, Math.sin(a) * 1.03]) }
    const dg = new LatheGeometry(dome.map(q => new Vector2(...q)), 72); m.grad.side = DoubleSide; lid.add(mesh(tint(dg, 'y', [C.blue, C.sky]), m.grad)); lid.add(mesh(new TorusGeometry(1.33, .06, 16, 90), m.violet, 0, 0, 0, Math.PI / 2)); lid.add(cyl(.06, .08, .16, m.white, 0, 1.14)); lid.add(mesh(new SphereGeometry(.15, 32, 24), m.white, 0, 1.3))
    lid.position.set(.62, .42, -.1); lid.rotation.z = -.5; g.add(lid)
    return { px: pixels(g, m, PX(-.95, .55, .2)), bob: lid }
  },
  store(g, m) {
    const s = new Shape(); s.moveTo(-.98, -1.25); s.lineTo(.98, -1.25); s.lineTo(1.12, .85); s.lineTo(-1.12, .85); s.closePath()
    g.add(mesh(tint(extrude(s, .85, .07), 'y', [C.blue, C.sky]), m.grad)); g.add(box(2.0, .1, .72, .03, m.navy, 0, .9, 0))
    for (const z of [.5, -.5]) g.add(mesh(new TubeGeometry(new CatmullRomCurve3([[-.52, .5], [-.52, 1.05], [-.36, 1.5], [0, 1.66], [.36, 1.5], [.52, 1.05], [.52, .5]].map(([x, y]) => new Vector3(x, y, z))), 70, .06, 14), m.white))
    for (const x of [-.52, .52]) g.add(cyl(.11, .11, .05, m.white, x, .5, .53, Math.PI / 2))
    g.add(box(1.0, .72, .8, .06, m.violet, 1.35, -.93, .7, 0, -.35)); g.add(box(1.02, .74, .16, .04, m.lilac, 1.35, -.93, .7, 0, -.35)); g.add(box(.6, .5, .6, .05, m.white, -1.35, -1.04, .75, 0, .4))
    return { px: pixels(g, m, PX(-1.15, 1.25, .1, .9)) }
  },
  clinic(g, m) {
    const s = new Shape(), a = .46, b = 1.3, r = .2, P = [[-a, b], [a, b], [a, a], [b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a]]
    const rr = [r, r, .06, r, r, .06, r, r, .06, r, r, .06]; P.forEach((p, i) => { const q = P[(i + 11) % 12], n = P[(i + 1) % 12], v = (t) => { const l = Math.hypot(t[0] - p[0], t[1] - p[1]); return [p[0] + (t[0] - p[0]) / l * rr[i], p[1] + (t[1] - p[1]) / l * rr[i]] }, A = v(q), B = v(n); i ? s.lineTo(...A) : s.moveTo(...A); s.quadraticCurveTo(...p, ...B) }); s.closePath()
    g.add(mesh(tint(extrude(s, .6, .09), 'y', [C.blue, C.sky]), m.grad))
    const cap = (x, y, z, k, c, rx, rz) => { const u = new Group(), h = .5 * k, r2 = .24 * k; u.add(mesh(new CapsuleGeometry(r2, h, 14, 36), m.white)); u.add(mesh(new CylinderGeometry(r2 * 1.012, r2 * 1.012, h / 2, 40), m[c], 0, h / 4)); u.add(mesh(new SphereGeometry(r2 * 1.012, 36, 18, 0, 6.3, 0, Math.PI / 2), m[c], 0, h / 2)); u.position.set(x, y, z); u.rotation.set(rx, 0, rz); g.add(u); return u }
    const u = cap(1.45, .95, .55, 1.15, 'violet', .3, -.7); cap(-1.35, -1.1, .7, .95, 'blue', .2, .9); cap(1.35, -1.05, -.3, .75, 'navy', 0, .4)
    g.add(mesh(swoosh(1.95, 1.25, Math.PI * .95, Math.PI * .04, .13, [C.violet, C.blue]), m.grad, 0, -.2, 0, .2, 0, .28))
    return { px: pixels(g, m, PX(-.98, 1.05, 0, .95)), bob: u }
  },
  learning(g, m) {
    const book = (w, h, d, c, y, ry) => { const b = new Group(); b.add(box(w, .07, d, .03, m[c], 0, h / 2)); b.add(box(w, .07, d, .03, m[c], 0, -h / 2)); b.add(box(.1, h, d, .04, m[c], -w / 2 + .04)); b.add(box(w - .16, h - .06, d - .12, .02, m.white, .03)); b.position.y = y; b.rotation.y = ry; g.add(b) }
    book(2.7, .42, 1.9, 'blue', -1.2, .12); book(2.45, .34, 1.75, 'violet', -.77, -.14); book(2.25, .38, 1.6, 'sky', -.36, .2)
    const cap = new Group(); cap.add(lathe([[0, 0], [.62, 0], [.68, .4], [0, .42]], m.navy, 0, 0)); const top = box(1.95, .09, 1.95, .03, m.grad, 0, .47, 0, 0, Math.PI / 4); tint(top.geometry, 'x', [C.blue, C.deep]); cap.add(top); cap.add(cyl(.08, .08, .07, m.violet, 0, .55))
    cap.add(mesh(new TubeGeometry(new CatmullRomCurve3([[0, .56, 0], [.6, .57, .35], [1.0, .5, .6], [1.05, .1, .63]].map(p => new Vector3(...p))), 40, .028, 10), m.violet)); cap.add(cyl(.05, .11, .34, m.violet, 1.05, -.04, .63)); cap.position.set(.05, .28, 0); cap.rotation.set(.1, .2, -.12); g.add(cap)
    return { px: pixels(g, m, PX(-1.05, 1.15, .3, .95)), bob: cap }
  },
  crm(g, m) {
    g.add(box(4.2, .16, 1.5, .08, m.white, 0, -1.35, 0))
    ;[[.7, 'lilac'], [1.15, 'sky'], [1.0, 'violet'], [1.75, 'grad'], [2.45, 'grad']].forEach(([h, c], i) => { const b = box(.56, h, .56, .1, m[c], -1.6 + i * .8, -1.27 + h / 2, 0); if (c === 'grad') tint(b.geometry, 'y', [C.blue, C.sky]); g.add(b) })
    const pts = [[-1.6, -.25], [-.8, .2], [0, .1], [.8, .85], [1.6, 1.55]].map(([x, y]) => new Vector3(x, y, .55)); g.add(mesh(new TubeGeometry(new CatmullRomCurve3(pts), 90, .045, 12), m.lilac)); pts.forEach(p => g.add(mesh(new SphereGeometry(.13, 28, 20), m.white, p.x, p.y, p.z)))
    return { px: pixels(g, m, PX(-.95, 1.1, 0, .9)) }
  },
  hotel(g, m) {
    const arch = (h, w, top) => { h.moveTo(-w, -1.3); h.lineTo(-w, top - .55); h.bezierCurveTo(-w, top - .2, -w * .5, top - .16, 0, top + .1); h.bezierCurveTo(w * .5, top - .16, w, top - .2, w, top - .55); h.lineTo(w, -1.3); h.closePath() }
    const wall = new Shape(); wall.moveTo(-1.65, -1.3); wall.lineTo(1.65, -1.3); wall.lineTo(1.65, .75); wall.lineTo(-1.65, .75); wall.closePath(); const h = new Path(); arch(h, .52, .35); wall.holes.push(h)
    for (const x of [-1.1, 1.1]) { const q = new Path(); q.moveTo(x - .27, -.95); q.lineTo(x - .27, -.12); q.bezierCurveTo(x - .27, .06, x - .12, .1, x, .22); q.bezierCurveTo(x + .12, .1, x + .27, .06, x + .27, -.12); q.lineTo(x + .27, -.95); q.closePath(); wall.holes.push(q) }
    g.add(mesh(tint(extrude(wall, .5, .04), 'y', [C.blue, C.sky]), m.grad)); g.add(box(2.9, 1.9, .06, .02, m.navy, 0, -.35, -.3)); g.add(box(3.65, .14, .82, .05, m.white, 0, .84)); g.add(box(3.8, .14, 1.15, .05, m.white, 0, -1.37)); g.add(box(1.5, .1, .6, .04, m.lilac, 0, -1.25, .55))
    const dome = (x, k, c) => { const d = new Group(); for (let i = 0; i < 4; i++) d.add(cyl(.04, .04, .42, m.white, (i % 2 ? 1 : -1) * .24, .21, (i < 2 ? 1 : -1) * .16)); d.add(cyl(.4, .4, .07, m.white, 0, .45)); d.add(lathe([[0, .72], [.05, .6], [.2, .46], [.34, .28], [.37, .12], [.33, 0], [0, 0]], m[c], 0, .48)); d.add(cyl(.012, .03, .2, m.white, 0, 1.27)); d.scale.setScalar(k); d.position.set(x, .9, 0); g.add(d) }
    dome(0, 1.15, 'violet'); dome(1.3, .78, 'blue'); g.scale.setScalar(.92)
    return { px: pixels(g, m, PX(-1.2, 1.25, 0, .85)) }
  },
  salon(g, m) {
    g.add(mesh(new TorusGeometry(1.12, .13, 24, 100), m.violet, .1, .22, -.35)); g.add(cyl(1.08, 1.08, .05, mat('#dfe6ff', { roughness: .06, metalness: .55 }), .1, .22, -.38, Math.PI / 2)); g.add(cyl(.09, .12, .5, m.violet, .1, -1.1, -.35)); g.add(cyl(.62, .7, .12, m.violet, .1, -1.35, -.35))
    const b = box(.78, 1.25, .5, .14, m.grad, -.82, -.78, .55); tint(b.geometry, 'y', [C.blue, C.sky]); g.add(b); g.add(cyl(.17, .17, .16, m.white, -.82, -.08, .55)); g.add(box(.44, .34, .36, .06, m.navy, -.82, .16, .55)); g.add(box(.5, .4, .02, .01, m.white, -.82, -.8, .81))
    g.add(cyl(.27, .27, .62, m.white, .98, -1.1, .6)); g.add(cyl(.21, .21, .3, m.lilac, .98, -.66, .6)); g.add(mesh(new CapsuleGeometry(.165, .34, 14, 32), m.blue, .98, -.4, .6)); g.add(lathe([[0, 0], [.4, 0], [.44, .06], [.44, .3], [0, .3]], m.sky, .12, -1.41, .85)); g.add(cyl(.46, .46, .13, m.white, .12, -1.04, .85))
    return { px: pixels(g, m, PX(-1.2, 1.2, 0, .9)) }
  },
  billing(g, m) {
    const sheet = new PlaneGeometry(2.0, 2.65, 1, 40), p = sheet.attributes.position; const bend = (y) => .16 * Math.sin((y + 1.3) * 1.25); for (let i = 0; i < p.count; i++) p.setZ(i, bend(p.getY(i))); sheet.computeVertexNormals()
    const doc = new Group(); doc.add(mesh(sheet, mat('#ffffff', { side: DoubleSide, roughness: .55, clearcoat: .3 }))); const ln = (x, y, w, h, c) => doc.add(box(w, h, .035, .015, m[c], x, y, bend(y) + .02))
    ln(-.52, 1.02, .6, .2, 'blue'); ln(.6, 1.02, .4, .1, 'lilac'); [.55, .28, .01, -.26].forEach((y, i) => { ln(-.42, y, .85 - i * .08, .085, 'lilac'); ln(.66, y, .32, .085, 'lilac') }); ln(.42, -.85, .82, .24, 'violet'); doc.position.set(-.25, .1, 0); doc.rotation.set(0, .22, .08); g.add(doc)
    const coin = (x, y, z, k = 1, face = 0) => { const c = new Group(); c.add(cyl(.46, .46, .14, m.blue)); for (const s of [1, -1]) { c.add(mesh(new TorusGeometry(.4, .035, 12, 60), m.sky, 0, s * .07, 0, Math.PI / 2)) } if (face) { const r = new Group(); r.add(box(.34, .045, .05, .015, m.white, 0, .17)); r.add(box(.34, .045, .05, .015, m.white, 0, .06)); r.add(mesh(new TorusGeometry(.11, .024, 10, 30, Math.PI), m.white, .01, .06, 0, 0, 0, -Math.PI / 2)); r.add(box(.3, .045, .05, .015, m.white, .0, -.14, 0, 0, 0, -.85)); r.position.y = .085; r.rotation.x = -Math.PI / 2; c.add(r) } c.position.set(x, y, z); c.scale.setScalar(k); g.add(c); return c }
    for (let i = 0; i < 4; i++) coin(1.15 + (i % 2) * .05, -1.35 + i * .155, .55); for (let i = 0; i < 2; i++) coin(.35, -1.35 + i * .155, 1.0, .9); const c = coin(1.35, .55, .6, 1.15, 1); c.rotation.set(1.25, .2, -.25)
    return { px: pixels(g, m, PX(-1.2, 1.35, 0, .85)), bob: c }
  },
  inventory(g, m) {
    const crate = (x, y, z, s, c, ry) => { const b = new Group(), q = box(s, s * .82, s, .06, m[c]); if (c === 'grad') tint(q.geometry, 'y', [C.blue, C.sky]); b.add(q); b.add(box(s * .2, s * .83 + .012, s + .015, .01, m.white)); b.add(box(s * .3, s * .2, .02, .008, m.white, s * .28, -s * .2, s / 2 + .005)); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); return b }
    for (const z of [-.6, 0, .6]) g.add(box(3.0, .1, .36, .03, m.lilac, 0, -1.2, z)); for (const x of [-1.25, 0, 1.25]) g.add(box(.22, .2, 1.6, .03, m.navy, x, -1.36, 0))
    crate(-.68, -.62, .05, 1.25, 'grad', .06); crate(.7, -.66, .02, 1.15, 'violet', -.07); crate(-.05, .37, -.02, 1.1, 'grad', .24); const b = crate(1.02, .28, .25, .72, 'sky', -.3)
    return { px: pixels(g, m, PX(-1.0, .95, .1, .95)), bob: b }
  },
}

function shadowTexture() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(11,18,64,.42)'); g.addColorStop(.45, 'rgba(11,18,64,.16)'); g.addColorStop(1, 'rgba(11,18,64,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new CanvasTexture(c) }

export const kinds = Object.keys(build)
export const parts = { build, C, mat, mesh, box, cyl, lathe, extrude, tint }

/** Draws one brand object inside `el` (which must be position:relative). Returns a cleanup function, or null if WebGL is missing. */
export function mount(el, kind = 'logo', { onReady, still = false } = {}) {
  let renderer; try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }) } catch { return null }
  const reduce = still || matchMedia('(prefers-reduced-motion: reduce)').matches, cv = renderer.domElement
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1; cv.setAttribute('aria-hidden', 'true'); Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }); el.appendChild(cv)
  const scene = new Scene(), cam = new PerspectiveCamera(28, 1, .1, 60), pm = new PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), .035); scene.environment = env.texture; scene.environmentIntensity = .62; pm.dispose()
  const key = new DirectionalLight('#ffffff', 1.9); key.position.set(3, 5, 6); const rim = new DirectionalLight('#8f7bff', 1.8); rim.position.set(-5, 2, -3); scene.add(key, rim)
  const root = new Group(), g = new Group(), info = build[kind](g, M()); root.add(g); scene.add(root)
  const st = shadowTexture(), sh = new Mesh(new PlaneGeometry(4.5, 2.7), new MeshBasicMaterial({ map: st, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = -1.62; root.add(sh)
  let raf = 0, seen = true, px = 0, py = 0, tx = 0, ty = 0, t0 = 0, last = 0, dead = false; const base = -.34, bobY = info.bob ? info.bob.position.y : 0
  const size = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 600 ? 1.5 : 1.75)); renderer.setSize(w, h, false); cam.aspect = w / h; const need = 4.75, v = Math.tan(cam.fov * Math.PI / 360) * 2, z = Math.max(4.35 / v, need / (v * cam.aspect)); cam.position.set(0, .75, z + .6); cam.lookAt(0, .02, 0); cam.updateProjectionMatrix() }
  const pose = (t) => {
    const k = reduce ? 1 : Math.min(1, t / 1.5), e = 1 - Math.pow(1 - k, 4), scroll = reduce ? 0 : Math.max(-1, Math.min(1, -el.getBoundingClientRect().top / innerHeight))
    root.rotation.set(py * .16 + scroll * .12, base + px * .42 + (reduce ? 0 : Math.sin(t * .45) * .1) + (1 - e) * -.5 + scroll * .5, 0); g.position.y = reduce ? 0 : Math.sin(t * .9) * .035
    for (const o of info.px) { const { home, phase, drift } = o.userData, far = (1 - e) * 2.6 + Math.max(0, scroll) * 1.3; o.position.set(home.x - far * (.5 + (phase % 1)), home.y + far * .6 + (reduce ? 0 : Math.sin(t * 1.1 + phase) * drift), home.z + far * Math.sin(phase)); o.rotation.set(reduce ? 0 : Math.sin(t * .5 + phase) * .25 + far, reduce ? .3 : t * .22 + phase, 0) }
    if (info.bob && !reduce) info.bob.position.y = bobY + Math.sin(t * 1.2) * .07; renderer.render(scene, cam)
  }
  const tick = (n) => { raf = 0; if (dead) return; if (!t0) t0 = n; const d = Math.min(.05, (n - last) / 1000); last = n; const f = 1 - Math.exp(-d * 5); px += (tx - px) * f; py += (ty - py) * f; pose((n - t0) / 1000); if (seen && !document.hidden) raf = requestAnimationFrame(tick) }
  const wake = () => { if (!raf && !reduce && !dead && seen && !document.hidden) raf = requestAnimationFrame(tick) }
  const move = (e) => { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2 }
  const ro = new ResizeObserver(() => { size(); if (reduce || !raf) pose(reduce ? 9 : (last - t0) / 1000 || 9) }); ro.observe(el); const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake() }); io.observe(el)
  if (!reduce && matchMedia('(hover: hover)').matches) addEventListener('pointermove', move, { passive: true }); document.addEventListener('visibilitychange', wake)
  size(); pose(reduce ? 9 : 0); onReady?.(); wake()
  return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', wake); scene.traverse(o => { o.geometry?.dispose(); if (o.material) o.material.dispose() }); st.dispose(); env.dispose(); renderer.dispose(); cv.remove() }
}
