// The look mirror: a mannequin whose hair is about 150 separate locks, rebuilt from four choices
// (length, texture, shade, where the colour goes). Readable source of look3d.js.
// Bundle: /home/claude/brand3d/node_modules/.bin/esbuild look3d.src.js --bundle --minify --format=esm --outfile=look3d.js
import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, SphereGeometry, TorusGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (x) => Math.max(0, Math.min(1, x)), ease = (t) => t * t * (3 - 2 * t)
const HEAD = new Vector3(0, .52, 0), RAD = new Vector3(.66, .84, .76)
const SEG = 46, SIDES = 7

// How far hair falls below the ear, how strongly it waves, how much space it takes up.
const LENGTH = { crop: .02, bob: .62, shoulder: 1.15, long: 1.95 }
const TEXTURE = { straight: { amp: .012, turns: 1.5, body: .03 }, wavy: { amp: .075, turns: 3.2, body: .09 }, curly: { amp: .115, turns: 8, body: .2 } }

const rand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const locks = []
for (let layer = 0; layer < 3; layer++) { const n = [48, 54, 50][layer]; for (let i = 0; i < n; i++) locks.push({ a: ((i + (layer % 2) * .5) / n) * TAU, layer, r: rand(i + layer * 97), q: rand(i * 3 + layer * 31 + 7) }) }

/** One point on one lock. t runs from the parting (0) to the tip (1). */
function point(lock, t, s, out) {
  let a = lock.a > Math.PI ? lock.a - TAU : lock.a // 0 faces forward
  const front = 1 - clamp((Math.abs(a) - .15) / 1.0), side = a < 0 ? -1 : 1
  const cap = 1.72 - front * .1, fall = s.length * (1 - lock.r * .1 - (lock.layer === 0 ? .06 : 0)) * (1 - front * .1)
  const total = cap * .8 + fall, d = t * total, over = Math.min(d / .8, cap)
  // Locks near the face leave the parting forward, then sweep to the side so the face stays open.
  const sweep = ease(clamp(over / 1.25)); a = side * lerp(Math.abs(a), Math.max(Math.abs(a), 1.02 + Math.abs(a) * .12), sweep)
  const lift = .045 + lock.layer * .032 + s.body * (.35 + .65 * clamp(over / 1.2)) * (lock.layer * .32 + .36)
  const sin = Math.sin(over), cos = Math.cos(over), below = Math.max(0, d - cap * .8)
  const drop = clamp(below / 1.0)
  let R = (1 + lift) * sin
  R += drop * (.03 + s.body * .35) - ease(clamp((below - .9) / 1.2)) * .1
  out.set(Math.sin(a) * RAD.x * R, HEAD.y + RAD.y * (1 + lift) * cos - below, Math.cos(a) * RAD.z * R - drop * .1 * Math.cos(a))
  // Long hair rests on the shoulders instead of passing through them.
  const shoulder = clamp((-.62 - out.y) / .35); out.z += shoulder * (Math.cos(a) > -.2 ? .3 : -.22); out.x *= 1 - shoulder * .06
  const w = s.amp * clamp((d - .55) / .7), ph = lock.r * 1.3 + lock.layer * .5 + (s.turns > 6 ? lock.q * 6 : 0), k = d * s.turns * 1.9 + ph
  out.x += Math.cos(a) * Math.sin(k) * w + Math.sin(a) * Math.cos(k) * w * .8; out.z += -Math.sin(a) * Math.sin(k) * w + Math.cos(a) * Math.cos(k) * w * .8
  return out
}

function hair(m) {
  const per = (SEG + 1) * SIDES, pos = new Float32Array(locks.length * per * 3), col = new Float32Array(pos.length), idx = []
  locks.forEach((_, l) => { for (let i = 0; i < SEG; i++) for (let j = 0; j < SIDES; j++) { const a = l * per + i * SIDES + j, b = l * per + i * SIDES + (j + 1) % SIDES; idx.push(a, b, a + SIDES, b, b + SIDES, a + SIDES) } })
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('color', new BufferAttribute(col, 3)); g.setIndex(idx)
  const mesh = new Mesh(g, m); mesh.frustumCulled = false
  const p = new Vector3(), q = new Vector3(), n = new Vector3(), b = new Vector3(), t = new Vector3(), centre = new Vector3(), c = new Color()
  const build = (s) => {
    let k = 0
    for (const lock of locks) {
      const wide = lerp(.074, .058, clamp(s.length / 2)) * (1 + lock.q * .25) * (s.turns > 6 ? .8 : 1)
      for (let i = 0; i <= SEG; i++) {
        const u = i / SEG; point(lock, u, s, p); point(lock, Math.min(1, u + .012), s, q); if (u > .985) { point(lock, u - .012, s, t); t.subVectors(p, t) } else t.subVectors(q, p); t.normalize()
        centre.set(0, Math.min(HEAD.y, p.y), 0); n.subVectors(p, centre).normalize(); b.crossVectors(t, n).normalize(); n.crossVectors(b, t)
        const taper = Math.min(1, (u + .02) * 12) * (1 - Math.pow(u, 7) * .82), w = wide * taper, h = w * .55
        // Where the colour sits along the lock
        const root = 1 - ease(clamp((u * (s.length * .9 + 1.4) - .55) / .35)), ends = ease(clamp((u - .3 - lock.r * .22) / .34)) * (lock.q > .3 ? 1 : .15)
        const mix = clamp(s.all + s.root * root + s.ends * ends); c.lerpColors(s.base, s.shade, mix).multiplyScalar(.9 + lock.q * .2)
        for (let j = 0; j < SIDES; j++, k++) { const a = j / SIDES * TAU, x = Math.cos(a) * w, y = Math.sin(a) * h; pos[k * 3] = p.x + b.x * x + n.x * y; pos[k * 3 + 1] = p.y + b.y * x + n.y * y; pos[k * 3 + 2] = p.z + b.z * x + n.z * y; c.toArray(col, k * 3) }
      }
    }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals()
  }
  return { mesh, build }
}

function bust(m) {
  const g = new Group(), add = (geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => { const o = new Mesh(geo, mat); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz); g.add(o); return o }
  const skull = new SphereGeometry(1, 72, 56), p = skull.attributes.position
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const low = clamp(-y), front = clamp(z); x *= 1 - low * low * .34; z *= 1 - low * .14; y -= low * front * .1; const chin = Math.exp(-((x * x) / .05 + (y + .93) ** 2 / .05)) * front; z += chin * .1; const nose = Math.exp(-(x * x) / .008 - (y + .18) ** 2 / .035) * front; z += nose * .19 * (y < -.12 ? 1 : 1 - (y + .12) * 1.6 > 0 ? 1 - Math.max(0, y + .12) * 1.6 : 0); const eye = Math.exp(-((Math.abs(x) - .33) ** 2) / .02 - (y + .02) ** 2 / .012) * front; z -= eye * .055; p.setXYZ(i, x, y, z) }
  skull.computeVertexNormals(); add(skull, m.skin, 0, HEAD.y, 0, RAD.x * .985, RAD.y * .985, RAD.z * .985)
  for (const s of [-1, 1]) {
    add(new TorusGeometry(.105, .016, 10, 28, Math.PI * .84), m.line, s * .218, HEAD.y - .02, .676, 1, .55, 1, 0, s * .34, Math.PI * 1.08) // closed eye
    add(new TorusGeometry(.13, .017, 10, 28, Math.PI * .6), m.line, s * .222, HEAD.y + .1, .675, 1, .5, 1, 0, s * .34, Math.PI * .2) // brow
    add(new SphereGeometry(1, 24, 18), m.skin, s * .645, HEAD.y - .08, -.02, .06, .14, .1)
  }
  add(new SphereGeometry(1, 32, 20), m.lip, 0, HEAD.y - .425, .625, .125, .036, .05); add(new SphereGeometry(1, 32, 20), m.lip, 0, HEAD.y - .475, .612, .098, .04, .055)
  add(new LatheGeometry([[.27, .06], [.255, -.2], [.28, -.42], [.42, -.62], [.8, -.76], [1.06, -.92], [1.14, -1.14], [1.1, -1.46], [.98, -1.62], [0, -1.64]].map(q => new Vector2(...q)), 72), m.skin, 0, .02, -.04, 1, 1, .56)
  add(new LatheGeometry([[1.0, -1.02], [1.17, -1.1], [1.165, -1.48], [1.0, -1.66], [0, -1.68]].map(q => new Vector2(...q)), 72), m.cape, 0, .02, -.04, 1, 1, .6)
  return g
}

const glow = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(11,18,64,.4)'); g.addColorStop(1, 'rgba(11,18,64,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new CanvasTexture(c) }

/** Returns { set(look), turn(radians), destroy() }, or null without WebGL. look: { length, texture, shade, base, place } with colours as hex. */
export function mountLook(el, look, { still = false, onReady } = {}) {
  let renderer; try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: still }) } catch { return null }
  const reduce = still || matchMedia('(prefers-reduced-motion: reduce)').matches, cv = renderer.domElement
  cv.setAttribute('aria-hidden', 'true'); Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' }); el.appendChild(cv); renderer.toneMapping = NeutralToneMapping
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 40), pm = new PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), .035); pm.dispose(); scene.environment = env.texture; scene.environmentIntensity = .6
  const key = new DirectionalLight('#fff', 2.1); key.position.set(2.5, 4, 6); const rim = new DirectionalLight('#9a86ff', 2.2); rim.position.set(-4, 3, -4); scene.add(key, rim)
  const mat = (color, o) => new MeshPhysicalMaterial({ color, roughness: .5, clearcoat: .5, clearcoatRoughness: .4, ...o })
  const m = { skin: mat('#cfd4fb', { roughness: .55 }), line: mat('#39418a'), lip: mat('#8f86ea', { roughness: .3 }), cape: mat('#124bd6', { roughness: .35, clearcoat: 1 }), hair: mat('#fff', { vertexColors: true, roughness: .36, clearcoat: .55, clearcoatRoughness: .3, side: DoubleSide }) }
  const root = new Group(), h = hair(m.hair); root.add(bust(m), h.mesh); scene.add(root)
  const tex = glow(), sh = new Mesh(new PlaneGeometry(3.4, 1.8), new MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = -1.7; scene.add(sh)
  const plan = (l) => ({ length: LENGTH[l.length], ...TEXTURE[l.texture], base: new Color(l.base), shade: new Color(l.shade), all: l.place === 'all' ? 1 : 0, root: l.place === 'roots' ? 1 : 0, ends: l.place === 'balayage' ? 1 : 0 })
  const now = plan(look); let to = plan(look), yaw = -.42, goal = -.42, raf = 0, last = 0, seen = true, dead = false, t = 0, dragging = false, idle = 9, px = 0
  h.build(now)
  const size = () => { const w = el.clientWidth || 1, H = el.clientHeight || 1; renderer.setPixelRatio(still ? 1 : Math.min(devicePixelRatio || 1, 1.6)); renderer.setSize(w, H, false); cam.aspect = w / H; const v = Math.tan(cam.fov * Math.PI / 360) * 2, z = Math.max(3.5 / v, 2.75 / (v * cam.aspect)); cam.position.set(0, .25, z); cam.lookAt(0, -.1, 0); cam.updateProjectionMatrix() }
  const draw = () => { root.rotation.y = yaw + (reduce || dragging || idle < 2 ? 0 : Math.sin(t * .5) * .16); renderer.render(scene, cam) }
  const step = (f) => { let left = 0; for (const k of ['length', 'amp', 'turns', 'body', 'all', 'root', 'ends']) { const d = to[k] - now[k]; now[k] += d * f; left = Math.max(left, Math.abs(d)) } for (const k of ['base', 'shade']) { left = Math.max(left, Math.abs(now[k].r - to[k].r) + Math.abs(now[k].g - to[k].g) + Math.abs(now[k].b - to[k].b)); now[k].lerp(to[k], f) } return left }
  let morph = false
  const tick = (n) => {
    raf = 0; if (dead) return; const d = Math.min(.05, (n - (last || n)) / 1000); last = n; t += d; idle += d
    if (morph) { morph = step(reduce ? 1 : 1 - Math.exp(-d * 8)) > .004; h.build(now) }
    yaw += (goal - yaw) * (reduce ? 1 : 1 - Math.exp(-d * 9)); draw()
    if (seen && !document.hidden && (!reduce || morph || dragging)) raf = requestAnimationFrame(tick); else last = 0
  }
  const wake = () => { if (!raf && !dead && seen && !document.hidden) raf = requestAnimationFrame(tick) }
  const down = (e) => { if (e.button) return; dragging = true; px = e.clientX; el.setPointerCapture?.(e.pointerId) }, move = (e) => { if (!dragging) return; goal += (e.clientX - px) * .009; px = e.clientX; idle = 0; wake() }, up = () => { dragging = false; idle = 0; wake() }
  const ro = new ResizeObserver(() => { size(); draw() }), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake() })
  if (!still) { el.style.touchAction = 'pan-y'; el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); ro.observe(el); io.observe(el); document.addEventListener('visibilitychange', wake) }
  size(); draw(); onReady?.(); if (!still) wake()
  return {
    set(l) { to = plan(l); morph = true; if (still) { step(1); h.build(now); draw() } else wake() },
    turn(r) { goal += r; idle = 0; wake() },
    canvas: cv,
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', wake); renderer.dispose(); cv.remove() },
  }
}
