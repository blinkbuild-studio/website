// 3D objects for the services and the project planner.
// They are added to the shared engine's list, so `mount` can draw them like the originals.
import { parts, mount } from './brand3d'
import { CapsuleGeometry, CatmullRomCurve3, ConeGeometry, DoubleSide, Group, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three'

const { build, C, mesh, box, cyl, lathe, extrude, tint } = parts
const tube = (p, r, m, n = 60) => mesh(new TubeGeometry(new CatmullRomCurve3(p.map((q) => new Vector3(...q))), n, r, 14), m)
const ball = (r, m, ...p) => mesh(new SphereGeometry(r, 40, 28), m, ...p)
const shaded = (o, axis = 'y', stops = [C.blue, C.sky]) => { tint(o.geometry, axis, stops); return o }
const poly = (points) => { const s = new Shape(); points.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); s.closePath(); return s }

/** The loose pixels from the logo, around a chosen point. */
function pixels(g, m, x, y, z = 0, k = 1) {
  const list = [[0, 0, 0, .3, 'sky'], [-.46, .26, .2, .24, 'blue'], [-.1, .5, -.15, .18, 'sky'], [-.8, -.08, -.1, .16, 'sky'], [-.66, .68, .1, .12, 'violet']]
  return list.map(([dx, dy, dz, s, c], i) => {
    const o = box(s * k, s * k, s * k, s * k * .14, m[c], x + dx * k, y + dy * k, z + dz)
    o.userData = { home: o.position.clone(), phase: i * 1.7, drift: .05 + s * .12 }
    g.add(o)
    return o
  })
}

/** A browser window that other objects are drawn on. */
function windowFrame(g, m, w = 3.3, h = 2.35) {
  g.add(box(w, h, .2, .12, m.white))
  g.add(shaded(box(w, .36, .23, .1, m.grad, 0, h / 2 - .18, .01), 'x'))
  ;[0, 1, 2].forEach((i) => g.add(ball(.06, m.white, -w / 2 + .22 + i * .2, h / 2 - .18, .13)))
}

function gearShape(teeth, inner, outer) {
  const p = []
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, s = (Math.PI * 2) / teeth
    for (const [r, o] of [[inner, 0], [inner, .26], [outer, .36], [outer, .64], [inner, .74]]) p.push([Math.cos(a + s * o) * r, Math.sin(a + s * o) * r])
  }
  return poly(p)
}

function bubble(w, h, tail) {
  const s = new Shape(), r = h * .34, x = w / 2, y = h / 2
  s.moveTo(-x + r, -y)
  if (tail < 0) { s.lineTo(-x + r + .02, -y - .34); s.lineTo(-x + r + .5, -y) }
  if (tail > 0) { s.lineTo(x - r - .5, -y); s.lineTo(x - r - .02, -y - .34) }
  s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y)
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}

function heart(k) {
  const s = new Shape()
  s.moveTo(0, -.55 * k); s.bezierCurveTo(-.25 * k, -.3 * k, -.68 * k, -.05 * k, -.62 * k, .28 * k); s.bezierCurveTo(-.56 * k, .62 * k, -.14 * k, .62 * k, 0, .3 * k)
  s.bezierCurveTo(.14 * k, .62 * k, .56 * k, .62 * k, .62 * k, .28 * k); s.bezierCurveTo(.68 * k, -.05 * k, .25 * k, -.3 * k, 0, -.55 * k)
  return s
}

const person = (m, c, k = 1) => { const p = new Group(); p.add(ball(.2 * k, m[c], 0, .16 * k)); const b = ball(.34 * k, m[c], 0, -.32 * k); b.scale.set(1, .72, .5); p.add(b); return p }

Object.assign(build, {
  web(g, m) {
    const w = new Group(); windowFrame(w, m)
    w.add(box(1.35, .2, .06, .05, m.navy, -.72, .42, .12)); w.add(box(1.0, .2, .06, .05, m.navy, -.9, .14, .12)); w.add(box(1.2, .09, .05, .03, m.lilac, -.8, -.14, .12))
    w.add(box(.72, .28, .1, .1, m.violet, -1.04, -.5, .13)); w.add(shaded(box(1.12, 1.18, .1, .08, m.grad, .85, -.02, .13)))
    w.add(ball(.2, m.white, 1.08, .28, .16)); w.add(mesh(extrude(poly([[-.44, 0], [-.12, .44], [.08, .2], [.2, .34], [.46, 0]]), .03, .02), m.lilac, .85, -.52, .2))
    w.position.y = .1; g.add(w)
    const c = mesh(extrude(poly([[0, .55], [0, -.28], [.2, -.1], [.33, -.4], [.47, -.33], [.35, -.05], [.62, -.03]]), .12, .04), m.violet, .55, -.75, .75, 0, 0, .12); c.scale.setScalar(1.25); g.add(c)
    return { px: pixels(g, m, -1.62, 1.3, .1), bob: c }
  },
  webapp(g, m) {
    const w = new Group(); windowFrame(w, m, 3.4, 2.5)
    w.add(box(.62, 1.9, .06, .06, m.navy, -1.28, -.18, .12)); [.5, .2, -.1].forEach((y, i) => w.add(box(.36, .1, .05, .04, i ? m.lilac : m.sky, -1.28, y, .17)))
    ;[-.55, .28, 1.1].forEach((x, i) => w.add(box(.68, .44, .08, .07, m[['lilac', 'sky', 'violet'][i]], x, .45, .13)))
    ;[.3, .55, .42, .78, .95].forEach((h, i) => w.add(shaded(box(.26, h, .16, .05, m.grad, -.66 + i * .46, -.98 + h / 2, .16))))
    w.position.y = .05; g.add(w)
    const t = new Group(); t.add(box(1.15, .56, .2, .26, m.violet)); t.add(ball(.21, m.white, .29, 0, .06)); t.position.set(1.35, -1.05, .7); g.add(t)
    return { px: pixels(g, m, -1.62, 1.42, .1), bob: t }
  },
  mobile(g, m) {
    const p = new Group(); p.add(box(1.62, 3.0, .22, .2, m.navy)); p.add(shaded(box(1.44, 2.8, .06, .15, m.grad, 0, 0, .11))); p.add(box(.44, .09, .04, .04, m.navy, 0, 1.24, .15))
    ;[[-.4, .72, 'white'], [.02, .72, 'lilac'], [.44, .72, 'white'], [-.4, .28, 'lilac'], [.02, .28, 'white'], [.44, .28, 'violet']].forEach(([x, y, c]) => p.add(box(.32, .32, .12, .08, m[c], x - .02, y, .17)))
    p.add(box(1.18, .5, .08, .09, m.white, 0, -.35, .16)); p.add(box(1.18, .32, .1, .14, m.violet, 0, -.98, .17)); p.rotation.z = -.1; p.position.set(-.1, .02, 0); g.add(p)
    const n = new Group(); n.add(box(1.5, .58, .2, .16, m.white)); n.add(ball(.17, m.violet, -.48, 0, .08)); n.add(box(.72, .1, .05, .04, m.navy, .16, .09, .11)); n.add(box(.5, .08, .05, .03, m.lilac, .05, -.1, .11)); n.position.set(1.0, .95, .62); g.add(n)
    return { px: pixels(g, m, -1.25, .95, .1), bob: n }
  },
  custom(g, m) {
    const a = new Group(); a.add(mesh(tint(extrude(gearShape(10, 1.0, 1.34), .42, .06), 'y', [C.blue, C.sky]), m.grad)); a.add(cyl(.62, .62, .62, m.white, 0, 0, 0, Math.PI / 2)); a.position.set(-.42, .1, -.1); g.add(a)
    const v = m.navy, z = .37; a.add(tube([[-.2, .2, z], [-.42, 0, z], [-.2, -.2, z]], .055, v, 30)); a.add(tube([[.2, .2, z], [.42, 0, z], [.2, -.2, z]], .055, v, 30)); a.add(tube([[.08, .26, z], [-.08, -.26, z]], .055, v, 10))
    const b = new Group(); b.add(mesh(extrude(gearShape(8, .52, .76), .34, .05), m.violet)); b.add(cyl(.24, .24, .5, m.white, 0, 0, 0, Math.PI / 2)); b.position.set(1.28, -.78, .3); b.rotation.z = .2; g.add(b)
    return { px: pixels(g, m, -1.35, 1.35, .1) }
  },
  saas(g, m) {
    ;[['violet', -1.3], ['blue', -.95], ['sky', -.6]].forEach(([c, y], i) => g.add(box(2.5 - i * .12, .2, 1.7 - i * .1, .1, m[c], 0, y, 0, 0, .1 * (i - 1))))
    const c = new Group(); [[-.72, 0, .48], [-.18, .36, .62], [.5, .16, .54], [.95, -.08, .38]].forEach(([x, y, r]) => c.add(ball(r, m.white, x, y))); c.add(mesh(new CapsuleGeometry(.42, 1.5, 14, 36), m.white, .08, -.14, 0, 0, 0, Math.PI / 2)); c.position.set(0, .72, 0); g.add(c)
    ;[-.55, .1, .75].forEach((x, i) => g.add(cyl(.045, .045, .5, m[['sky', 'violet', 'blue'][i]], x, -.18)))
    return { px: pixels(g, m, -1.35, 1.35, .1), bob: c }
  },
  people(g, m) {
    const card = (x, y, z, r, c, k = 1) => { const u = new Group(); u.add(box(1.5, 1.9, .14, .14, m.white)); u.add(shaded(box(1.5, .82, .16, .13, c === 'grad' ? m.grad : m[c], 0, .54, .01))); const p = person(m, c === 'grad' ? 'violet' : 'white', .95); p.position.set(0, .42, .2); u.add(p); u.add(box(.9, .12, .05, .04, m.navy, 0, -.2, .09)); u.add(box(1.1, .09, .05, .03, m.lilac, 0, -.45, .09)); u.add(box(.7, .09, .05, .03, m.lilac, 0, -.64, .09)); u.position.set(x, y, z); u.rotation.set(0, -r * .6, r); u.scale.setScalar(k); g.add(u); return u }
    card(-1.12, -.22, -.35, .2, 'violet', .92); card(1.12, -.22, -.35, -.2, 'blue', .92); const c = card(0, 0, .35, 0, 'grad', 1.12)
    return { px: pixels(g, m, -1.45, 1.35, .1, .9), bob: c }
  },
  automation(g, m) {
    g.add(box(4.0, .26, 1.1, .13, m.navy, 0, -1.05)); [-1.6, -.8, 0, .8, 1.6].forEach((x) => g.add(cyl(.17, .17, 1.16, m.lilac, x, -1.05, 0, Math.PI / 2)))
    for (const x of [-1.5, 1.5]) g.add(box(.16, .4, .8, .04, m.white, x, -1.38))
    for (const z of [-.62, .62]) { const o = box(1.5, 1.5, .12, .1, m.grad, 0, -.15, z); shaded(o); g.add(o) }
    g.add(shaded(box(1.75, .7, 1.5, .2, m.grad, 0, .8), 'x')); g.add(ball(.13, m.white, -.32, .82, .76)); g.add(ball(.13, m.violet, .02, .82, .76)); g.add(ball(.13, m.sky, .36, .82, .76))
    const flat = box(.62, .56, .62, .05, m.lilac, -1.45, -.62, .05); g.add(flat); g.add(box(.64, .1, .64, .02, m.white, -1.45, -.62, .05))
    const done = new Group(); done.add(box(.68, .62, .68, .06, m.violet)); done.add(box(.7, .12, .7, .02, m.white)); done.add(ball(.13, m.sky, 0, .38)); done.position.set(1.4, -.6, .05); g.add(done)
    return { px: pixels(g, m, -1.2, .75, .1, .85) }
  },
  design(g, m) {
    g.add(box(3.5, .12, 2.2, .08, m.white, 0, -1.4))
    const p = new Group(); p.add(shaded(cyl(.3, .3, 2.0, m.grad))); p.add(cyl(.31, .31, .22, m.white, 0, 1.05)); p.add(mesh(new CapsuleGeometry(.28, .2, 12, 32), m.violet, 0, 1.25)); p.add(mesh(new ConeGeometry(.3, .6, 48), m.white, 0, -1.3, 0, Math.PI)); p.add(mesh(new ConeGeometry(.11, .22, 32), m.navy, 0, -1.52, 0, Math.PI)); p.position.set(.75, .22, .2); p.rotation.z = -.5; g.add(p)
    g.add(tube([[-1.75, -.55, .1], [-1.35, .55, .1], [-.6, .3, .1], [-.35, -.65, .15], [.02, -1.12, .2]], .065, m.sky)); g.add(tube([[-1.75, .55, .1], [-1.35, .55, .1], [-.75, .95, .1]], .03, m.violet)); for (const [x, y, c] of [[-1.75, -.55, 'blue'], [-1.2, .6, 'violet'], [-.35, -.65, 'blue']]) g.add(box(.26, .26, .26, .05, m[c], x, y, .1)); for (const [x, y] of [[-1.78, .55], [-.72, .97]]) g.add(ball(.1, m.violet, x, y, .1))
    return { px: pixels(g, m, -1.25, 1.45, .1, .75), bob: p }
  },
  marketing(g, m) {
    m.grad.side = DoubleSide
    const h = new Group(), cone = lathe([[.3, 0], [.42, .5], [.75, 1.15], [1.18, 1.62], [1.1, 1.64], [.66, 1.17], [.34, .5], [.22, 0]], m.grad); shaded(cone); h.add(cone); h.add(mesh(new TorusGeometry(1.15, .07, 16, 90), m.white, 0, 1.62, 0, Math.PI / 2)); h.add(cyl(.36, .42, .75, m.white, 0, -.3)); h.add(mesh(new CapsuleGeometry(.36, .1, 12, 32), m.violet, 0, -.68)); h.add(ball(.26, m.violet, 0, 1.15)); h.position.set(-.55, -.15, 0); h.rotation.set(.12, 0, -1.2); g.add(h)
    const grip = box(.3, .95, .34, .13, m.violet, -.42, -.98, 0, 0, 0, -.14); g.add(grip)
    ;[.5, .85].forEach((r, i) => g.add(mesh(new TorusGeometry(r, .065, 14, 50, 1.25), m[i ? 'sky' : 'violet'], 1.32, .5, .15, 0, 0, -.25)))
    return { px: pixels(g, m, -1.2, 1.1, .1) }
  },
  social(g, m) {
    const a = new Group(); a.add(mesh(tint(extrude(bubble(2.3, 1.5, -1), .32, .07), 'y', [C.blue, C.sky]), m.grad)); a.add(mesh(extrude(heart(.72), .12, .05), m.white, 0, .02, .28)); a.position.set(-.5, .55, 0); g.add(a)
    const b = new Group(); b.add(mesh(extrude(bubble(1.75, 1.05, 1), .3, .06), m.violet)); [-.42, 0, .42].forEach((x) => b.add(ball(.13, m.white, x, 0, .22))); b.position.set(.95, -.72, .55); g.add(b)
    return { px: pixels(g, m, -1.6, 1.62, .1, .8), bob: b }
  },
  camera(g, m) {
    const b = box(2.7, 2.0, .9, .34, m.grad, -.1, -.12); shaded(b); g.add(b); g.add(box(.7, .26, .5, .1, m.navy, -.75, .98)); g.add(cyl(.17, .2, .18, m.violet, .72, .95))
    g.add(cyl(.76, .76, .4, m.white, -.1, -.15, .5, Math.PI / 2)); g.add(cyl(.58, .58, .1, m.navy, -.1, -.15, .72, Math.PI / 2)); g.add(mesh(new TorusGeometry(.42, .07, 16, 70), m.sky, -.1, -.15, .77)); g.add(ball(.11, m.white, .08, .06, .78)); g.add(ball(.12, m.white, .9, .5, .45))
    const p = new Group(); p.add(shaded(box(1.0, 1.3, .16, .14, m.white))); const t = mesh(extrude(poly([[-.18, -.26], [-.18, .26], [.28, 0]]), .08, .05), m.violet, 0, .06, .1); p.add(t); p.position.set(1.45, -.72, .85); p.rotation.z = -.12; g.add(p)
    return { px: pixels(g, m, -1.45, 1.3, .1, .9), bob: p }
  },
  target(g, m) {
    const t = new Group(); [[1.35, 'grad', 0], [1.02, 'white', .1], [.7, 'violet', .2], [.36, 'white', .3]].forEach(([r, c, z]) => { const o = cyl(r, r, .2, m[c], 0, 0, z, Math.PI / 2); if (c === 'grad') shaded(o, 'z'); t.add(o) }); t.position.set(-.2, .05, -.1); g.add(t)
    for (const x of [-.75, .4]) g.add(cyl(.07, .09, 1.0, m.navy, x, -1.2, -.35, .12, 0, x < -.2 ? -.18 : .18))
    const a = new Group(); a.add(cyl(.055, .055, 1.9, m.navy, 0, .95)); a.add(mesh(new ConeGeometry(.13, .3, 28), m.sky, 0, .05, 0, Math.PI)); for (const r of [0, Math.PI / 2]) a.add(box(.5, .5, .05, .02, m.sky, 0, 1.75, 0, 0, r)); a.position.set(-.18, .06, .3); a.rotation.set(.95, 0, -.85); g.add(a)
    return { px: pixels(g, m, -1.5, 1.4, .1, .85) }
  },
  calendar(g, m) {
    const b = new Group(); b.add(box(2.7, 2.5, .3, .18, m.white)); b.add(shaded(box(2.7, .68, .34, .16, m.grad, 0, .92, .01), 'x')); for (const x of [-.75, .75]) b.add(cyl(.1, .1, .5, m.navy, x, 1.28, .05))
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (!(r === 1 && c === 2)) b.add(box(.4, .36, .1, .07, m.lilac, -.9 + c * .6, .22 - r * .52, .16))
    const d = new Group(); d.add(box(.62, .58, .24, .12, m.violet)); d.add(tube([[-.15, 0, .15], [-.04, -.12, .15], [.17, .13, .15]], .045, m.white, 24)); d.position.set(.3, -.3, .36); b.add(d); b.position.y = -.05; g.add(b)
    return { px: pixels(g, m, -1.55, 1.35, .1, .85), bob: d }
  },
})

// ── The planner's shelf: every part a visitor picks lands on it ──
const layout = (n) => (n <= 1 ? { cols: 1, k: .8 } : n === 2 ? { cols: 2, k: .56 } : n <= 4 ? { cols: 2, k: .47 } : n <= 6 ? { cols: 3, k: .4 } : { cols: 4, k: .31 })

/** Draws the planner shelf in `el`. Call `set([...kinds])` whenever the choice changes. */
export function mountShelf(el, options = {}) {
  const pieces = new Map(), boards = []
  let root, mats, raf = 0, dead = false
  build.shelf = (g, m) => {
    root = g; mats = m
    for (let i = 0; i < 3; i++) { const b = box(1, .1, 1.25, .05, m.white, 0, -1.4 + i * .1, 0); b.visible = false; g.add(b); boards.push({ mesh: b, w: 0, y: 0, tw: 0, ty: 0 }) }
    return { px: pixels(g, m, -1.75, 1.6, -.4, .7) }
  }
  const stop = mount(el, 'shelf', options)
  if (!stop) return null

  const step = () => {
    raf = 0
    if (dead) return
    let moving = false
    for (const [id, p] of pieces) {
      p.s += (p.ts - p.s) * .14
      p.g.position.lerp(p.to, .14); p.g.scale.setScalar(Math.max(p.s, .001)); p.g.rotation.y = (p.ts - p.s) * 5
      if (Math.abs(p.ts - p.s) > .002 || p.g.position.distanceTo(p.to) > .004) moving = true
      else if (p.ts === 0) { root.remove(p.g); p.g.traverse((o) => o.geometry?.dispose()); pieces.delete(id) }
    }
    for (const b of boards) {
      b.w += (b.tw - b.w) * .16; b.y += (b.ty - b.y) * .16
      b.mesh.visible = b.w > .03; b.mesh.scale.x = Math.max(b.w, .001); b.mesh.position.y = b.y
      if (Math.abs(b.tw - b.w) > .003 || Math.abs(b.ty - b.y) > .003) moving = true
    }
    if (moving) raf = requestAnimationFrame(step)
  }

  return {
    set(kinds) {
      const n = kinds.length, { cols, k } = layout(n), rows = Math.max(1, Math.ceil(n / cols)), dx = cols === 1 ? 0 : 3.9 / cols, dy = rows === 1 ? 0 : 3.45 * k
      for (const [id, p] of pieces) if (!kinds.includes(id)) p.ts = 0
      kinds.forEach((id, i) => {
        const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), x = (i % cols - (inRow - 1) / 2) * dx, y = ((rows - 1) / 2 - r) * dy + .02
        let p = pieces.get(id)
        if (!p) {
          p = { g: new Group(), s: 0, ts: 0, to: new Vector3() }
          const info = build[id](p.g, mats); info.px.forEach((o) => { p.g.remove(o); o.geometry.dispose() })
          p.g.position.set(x, y + 1.8, .4); root.add(p.g); pieces.set(id, p)
        }
        p.ts = k; p.to.set(x, y, 0)
      })
      boards.forEach((b, r) => { const inRow = Math.min(cols, n - r * cols); b.tw = r < rows && inRow > 0 ? Math.max(1.5, inRow * dx || 2.6) : 0; b.ty = ((rows - 1) / 2 - r) * dy - 1.52 * k })
      if (!raf) raf = requestAnimationFrame(step)
    },
    stop() { dead = true; cancelAnimationFrame(raf); stop() },
  }
}

export { mount }
