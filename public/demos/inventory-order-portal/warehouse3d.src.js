// The interactive 3D warehouse. Readable source; the page loads the bundle, warehouse3d.js. To rebuild it:
// npm i three@0.187 esbuild && npx esbuild warehouse3d.src.js --bundle --minify --format=esm --outfile=warehouse3d.js
// It draws only when something changes, so it costs nothing while you read.
import {
  AmbientLight, BoxGeometry, CanvasTexture, CatmullRomCurve3, Color, DirectionalLight, DynamicDrawUsage, EdgesGeometry, Group, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  NeutralToneMapping, OrthographicCamera, PlaneGeometry, PMREMGenerator, Quaternion, Raycaster, Scene, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
// The same colors and glossy finish as the shared brand3d objects.
const C = { sky: '#2b97f3', blue: '#124bd6', violet: '#5d14b8', navy: '#0b1240', white: '#f4f6ff', lilac: '#c9cffb' }
const mat = (color, o = {}) => new MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.18, envMapIntensity: 0.9, ...o })

const COLS = 8, BW = 1.3, BH = 1.12, BD = 1.15, GAP = 3.15, PER = 6 // up to six crates in a bin
const W = COLS * BW
const tones = { Electronics: C.blue, Hardware: C.violet, Packaging: '#8fa4f5', Accessories: C.sky }
const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), UP = new Vector3(0, 1, 0)

function letter(t) {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d'); x.fillStyle = '#0b1240'; x.beginPath(); x.roundRect(4, 4, 120, 120, 28); x.fill(); x.fillStyle = '#fff'; x.font = "800 82px 'Red Hat Display', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 64, 70)
  const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; return tex
}

/** @returns null when WebGL is missing. `bins` items: { id, aisle, slot, fill 0..1, cat, low } */
export function mountWarehouse(el, { aisles, bins, onPick, onHover }) {
  let renderer
  try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }) } catch { return null }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = renderer.domElement
  renderer.toneMapping = NeutralToneMapping
  cv.setAttribute('aria-hidden', 'true'); Object.assign(cv.style, { position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'pan-y' }); el.appendChild(cv)
  const scene = new Scene(), pm = new PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.04); pm.dispose()
  scene.environment = env.texture; scene.environmentIntensity = 0.55
  const sun = new DirectionalLight('#fff', 2.1); sun.position.set(5, 9, 7); scene.add(sun, new AmbientLight('#aab6ff', 0.55))
  const cam = new OrthographicCamera(-1, 1, 1, -1, -60, 120), world = new Group(); scene.add(world)
  const n = aisles.length, zOf = (a) => (aisles.indexOf(a) - (n - 1) / 2) * GAP, depth = n * GAP
  const binAt = (b) => { const col = (b.slot - 1) % COLS, row = b.slot > COLS ? 1 : 0; return new Vector3((col + 0.5) * BW - W / 2, row * BH + 0.14, zOf(b.aisle)) }

  // Floor, racks and signs never change.
  const floor = new Mesh(new RoundedBoxGeometry(W + 4.2, 0.3, depth + 1.4, 3, 0.12), new MeshStandardMaterial({ color: '#eef1ff', roughness: 0.75 })); floor.position.set(-0.5, -0.17, 0.35); world.add(floor)
  const lane = new Mesh(new PlaneGeometry(W + 0.4, 0.07), new MeshBasicMaterial({ color: '#b9c5f3' }))
  aisles.forEach((a) => { const l = lane.clone(); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.005, zOf(a) + GAP / 2 + 0.2); world.add(l) })
  const put = (mesh, i, x, y, z, sx, sy, sz) => mesh.setMatrixAt(i, M.compose(P.set(x, y, z), Q.identity(), S.set(sx, sy, sz)))
  const posts = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: C.navy, roughness: 0.5 }), n * 10), decks = new InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.02), mat(C.lilac, { roughness: 0.4 }), n * 2)
  aisles.forEach((a, i) => {
    for (let k = 0; k < 5; k++) for (const s of [0, 1]) put(posts, i * 10 + k * 2 + s, -W / 2 + k * 2 * BW, BH + 0.05, zOf(a) + (s ? 1 : -1) * BD / 2, 0.075, BH * 2 + 0.1, 0.075)
    for (const s of [0, 1]) put(decks, i * 2 + s, 0, s * BH + 0.08, zOf(a), W + 0.1, 0.1, BD + 0.06)
    const sign = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: letter(a), transparent: true, toneMapped: false })); sign.position.set(-W / 2 - 1.15, 0.9, zOf(a) + 0.2); sign.userData.sign = true; world.add(sign)
  })
  world.add(posts, decks)

  // Crates, tape and the invisible boxes that catch the pointer.
  const slots = aisles.flatMap((aisle) => Array.from({ length: 16 }, (_, i) => ({ aisle, slot: i + 1, id: `${aisle}-${String(i + 1).padStart(2, '0')}` })))
  const crates = new InstancedMesh(new RoundedBoxGeometry(0.36, 0.4, 0.74, 2, 0.05), mat('#ffffff'), slots.length * PER), tape = new InstancedMesh(new BoxGeometry(0.09, 0.407, 0.747), new MeshStandardMaterial({ color: '#f4f6ff', roughness: 0.6 }), slots.length * PER)
  crates.instanceMatrix.setUsage(DynamicDrawUsage); tape.instanceMatrix.setUsage(DynamicDrawUsage); crates.frustumCulled = tape.frustumCulled = false
  const catcher = new InstancedMesh(new BoxGeometry(BW * 0.98, BH * 0.98, BD), new MeshBasicMaterial({ visible: false }), slots.length)
  slots.forEach((s, i) => { const p = binAt(s); put(catcher, i, p.x, p.y + BH / 2 - 0.05, p.z, 1, 1, 1) }); catcher.computeBoundingSphere()
  world.add(crates, tape, catcher)
  const flags = new InstancedMesh(new SphereGeometry(0.13, 20, 14), mat('#e08a00', { emissive: '#7a3d00', emissiveIntensity: 0.4 }), slots.length); flags.frustumCulled = false; world.add(flags)
  const frame = (color) => { const f = new LineSegments(new EdgesGeometry(new BoxGeometry(BW, BH, BD + 0.1)), new LineBasicMaterial({ color })); const g = new Mesh(new BoxGeometry(BW, BH, BD + 0.1), new MeshBasicMaterial({ color, transparent: true, opacity: 0.16, depthWrite: false })); f.add(g); f.visible = false; world.add(f); return f }
  const chosen = frame(C.violet), hovered = frame(C.sky)

  const size = new Float32Array(slots.length * PER), want = new Float32Array(slots.length * PER)
  let data = new Map(), yaw = -0.62, yawTo = -0.62, raf = 0, last = 0, seen = true, dead = false, route = null, walk = 0
  const setBins = (list, now = false) => {
    data = new Map(list.map((b) => [b.id, b])); const col = new Color()
    slots.forEach((s, i) => { const b = data.get(s.id), k = b ? (b.fill <= 0 ? 0 : Math.max(1, Math.round(b.fill * PER))) : 0; col.set(tones[b?.cat] || C.sky); for (let j = 0; j < PER; j++) { want[i * PER + j] = j < k ? 1 : 0; crates.setColorAt(i * PER + j, col); if (now || calm) size[i * PER + j] = want[i * PER + j] } })
    crates.instanceColor.needsUpdate = true; wake()
  }
  const layout = () => {
    slots.forEach((s, i) => {
      const p = binAt(s), b = data.get(s.id)
      for (let j = 0; j < PER; j++) { const q = i * PER + j, k = Math.max(0.0001, size[q]), x = p.x + ((j % 3) - 1) * 0.39, y = p.y + 0.2 * k + (j > 2 ? 0.41 : 0) + (1 - k) * 0.5; put(crates, q, x, y, p.z, k, k, k); put(tape, q, x, y, p.z, k, k, k) }
      const on = b?.low ? 1 : 0.0001; put(flags, i, p.x + BW / 2 - 0.2, p.y + BH - 0.2, p.z + BD / 2, on, on, on)
    })
    crates.instanceMatrix.needsUpdate = tape.instanceMatrix.needsUpdate = flags.instanceMatrix.needsUpdate = true
  }

  const frameCam = () => {
    const w = el.clientWidth || 1, h = el.clientHeight || 1
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false)
    // Fit the whole floor at every turn, so nothing slides out of view.
    const r = Math.hypot(W + 4.2, depth + 1.4) / 2, tilt = 0.68, wide = r * 1.86, tall = r * 2 * Math.sin(tilt) * 0.97 + 1.7, k = Math.max(wide / w, tall / h)
    cam.left = -w * k / 2; cam.right = w * k / 2; cam.top = h * k / 2; cam.bottom = -h * k / 2
    cam.position.set(0, Math.sin(tilt) * 30, Math.cos(tilt) * 30); cam.lookAt(-0.2, 0.55, 0); cam.updateProjectionMatrix(); wake()
  }
  const paint = () => { world.rotation.y = yaw; world.traverse((o) => { if (o.userData.sign) o.rotation.y = -yaw }); renderer.render(scene, cam) }
  const tick = (t) => {
    raf = 0; if (dead || !seen) return
    const d = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; let busy = false
    const f = 1 - Math.exp(-d * 10); yaw += (yawTo - yaw) * f; if (Math.abs(yawTo - yaw) > 0.001) busy = true; else yaw = yawTo
    let moved = false; for (let i = 0; i < size.length; i++) if (size[i] !== want[i]) { moved = true; const v = size[i] + Math.sign(want[i] - size[i]) * d * 3.4; size[i] = want[i] > size[i] ? Math.min(want[i], v) : Math.max(want[i], v) }
    if (moved || !layout.done) { layout(); layout.done = true; busy = busy || moved }
    if (route) { walk = calm ? 1 : Math.min(1, walk + d / route.time); route.line.geometry.setDrawRange(0, Math.floor(walk * route.count / 6) * 6); route.dot.position.copy(route.curve.getPointAt(Math.min(0.9999, walk))); if (walk < 1) busy = true }
    paint(); if (busy) raf = requestAnimationFrame(tick)
  }
  function wake() { if (!raf && !dead && seen) { last = performance.now(); raf = requestAnimationFrame(tick) } }

  // Pointer: a tap picks a bin, a sideways drag turns the room.
  const ray = new Raycaster(), v = new Vector2(); let down = null
  const hit = (e) => { const r = cv.getBoundingClientRect(); v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); world.updateMatrixWorld(); ray.setFromCamera(v, cam); const h = ray.intersectObject(catcher)[0]; return h ? slots[h.instanceId] : null }
  const mark = (f, id) => { const s = slots.find((x) => x.id === id); f.visible = !!s; if (s) { const p = binAt(s); f.position.set(p.x, p.y + BH / 2 - 0.05, p.z) } wake() }
  const clamp = (a) => Math.max(-1.25, Math.min(1.25, a))
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY, yaw: yawTo, moved: false } }
  const onMove = (e) => {
    if (down) { const dx = e.clientX - down.x; if (Math.abs(dx) > 6) { if (!down.moved) { down.moved = true; cv.setPointerCapture?.(e.pointerId) } yawTo = clamp(down.yaw + dx * 0.006); if (calm) yaw = yawTo; wake() } return }
    if (e.pointerType === 'touch') return
    const s = hit(e); if (s?.id !== onMove.id) { onMove.id = s?.id; mark(hovered, s?.id); cv.style.cursor = s ? 'pointer' : 'grab' } onHover?.(s?.id ?? null, e)
  }
  const onUp = (e) => { const d = down; down = null; if (d && !d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) { const s = hit(e); if (s) onPick(s.id) } }
  const onOut = () => { if (!down) { onMove.id = undefined; mark(hovered, null); onHover?.(null) } }
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', () => { down = null }); cv.addEventListener('pointerleave', onOut)

  const dropRoute = () => { if (route) { world.remove(route.group); route.group.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }); route = null } }
  /** Draws the walk from the packing desk, along the front of each rack, and back. */
  const setRoute = (stops) => {
    dropRoute(); if (!stops?.length) return wake()
    const side = -W / 2 - 0.35, home = new Vector3(side, 0.08, depth / 2 + 0.55), pts = [home], by = new Map()
    stops.forEach((s) => by.set(s.aisle, [...(by.get(s.aisle) || []), s]))
    ;[...by.keys()].sort().reverse().forEach((a) => { const z = zOf(a) + BD / 2 + 0.62; pts.push(new Vector3(side, 0.08, z)); by.get(a).forEach((s) => pts.push(new Vector3((s.col + 0.5) * BW - W / 2, 0.08, z))); pts.push(new Vector3(side, 0.08, z)) })
    pts.push(home.clone())
    const clean = pts.filter((p, i) => !i || p.distanceTo(pts[i - 1]) > 0.01), curve = new CatmullRomCurve3(clean, false, 'catmullrom', 0.02), group = new Group(), geo = new TubeGeometry(curve, clean.length * 26, 0.075, 8)
    const lineMesh = new Mesh(geo, mat(C.violet, { emissive: C.violet, emissiveIntensity: 0.35 })), dot = new Mesh(new SphereGeometry(0.24, 24, 18), mat(C.sky)); group.add(lineMesh, dot)
    stops.forEach((s) => { const m = new Mesh(new SphereGeometry(0.17, 20, 14), mat(C.white)); m.position.set((s.col + 0.5) * BW - W / 2, 0.12, zOf(s.aisle) + BD / 2 + 0.62); group.add(m) })
    world.add(group); route = { group, line: lineMesh, dot, curve, count: geo.index.count, time: Math.min(6, 1.6 + curve.getLength() / 14) }; walk = 0; wake()
  }

  const ro = new ResizeObserver(frameCam); ro.observe(el)
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake() }); io.observe(el)
  frameCam(); setBins(bins, true); layout(); layout.done = true; yaw = calm ? yawTo : yawTo - 0.35; paint(); wake()
  return {
    setBins, setRoute, select: (id) => mark(chosen, id), turn: (by) => { yawTo = clamp(yawTo + by); if (calm) yaw = yawTo; wake() },
    dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); dropRoute(); scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose() } }); env.dispose(); renderer.dispose(); cv.remove() },
  }
}
