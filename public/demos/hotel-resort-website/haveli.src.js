// The haveli: a small house you can turn, light for morning or night, and pick a room in.
// Readable source for haveli.js. Rebuild from this folder with:
//   NODE_PATH=/home/claude/brand3d/node_modules /home/claude/brand3d/node_modules/.bin/esbuild haveli.src.js \
//     --bundle --format=esm --minify --alias:brand3d=/home/claude/brand3d/brand3d.js --outfile=haveli.js
// It draws only when something changes.
import {
  Color, DirectionalLight, Group, HemisphereLight, NeutralToneMapping, Path, PCFShadowMap, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Raycaster, Scene, Shape, SphereGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { parts } from 'brand3d'

const { C, mat, mesh, box, cyl, lathe, extrude, tint } = parts
const H = 1.55, UP = new Vector3(0, 1, 0)

/** Where each room sits. `turn` is the way its window faces. */
const spots = {
  neem: [-2.2, 0, -2.2, 0], tulsi: [0, 0, -2.2, 0], peepal: [2.2, 0, -2.2, 0], champa: [-3.4, 0, -1, 1], kadamb: [3.4, 0, -1, -1],
  surya: [0, 1, -2.2, 0], chandra: [2.2, 1, -2.2, 0], megh: [-2.2, 1, -2.2, 0], tara: [3.4, 1, -1, -1], hawa: [-3.4, 1, -1, 1],
  anar: [-4.5, 0, 4.9, 0], kamal: [4.5, 0, 4.9, 0],
}
const views = { // target, width to fit, height to fit, tilt, side turn
  house: [[0, 1.2, 0.9], 14.2, 9.6, 0.52, -0.34], courtyard: [[0, 0.8, -0.9], 9.2, 5.6, 0.36, 0], jharokha: [[0, 2.0, -1.3], 9.4, 5.6, 0.34, 0], villa: [[0, 0.6, 4.3], 12.6, 5.4, 0.62, 0],
}
const times = {
  morning: { sky: '#ffffff', ground: '#c9cffb', hemi: 1.0, key: '#fff4ea', power: 2.3, from: [9, 8, 7], env: 0.5, glow: 0.12, lamps: 0.1 },
  afternoon: { sky: '#ffffff', ground: '#dfe6fd', hemi: 1.15, key: '#ffffff', power: 2.8, from: [-4, 13, 7], env: 0.6, glow: 0.08, lamps: 0.05 },
  night: { sky: '#5f73d8', ground: '#2a1c6e', hemi: 0.75, key: '#b9c6ff', power: 1.0, from: [-8, 10, 6], env: 0.16, glow: 1.5, lamps: 2.2 },
}

const wallShape = (w, h, holes) => { const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); for (const [x, hw, b, t] of holes) { const p = new Path(); p.moveTo(x - hw, b); p.lineTo(x - hw, t - hw * 0.9); p.bezierCurveTo(x - hw, t - hw * 0.35, x - hw * 0.5, t - hw * 0.3, x, t); p.bezierCurveTo(x + hw * 0.5, t - hw * 0.3, x + hw, t - hw * 0.35, x + hw, t - hw * 0.9); p.lineTo(x + hw, b); p.closePath(); s.holes.push(p) } return s }

export function mountHaveli(el, { labels, onPick, onReady }) {
  let renderer; try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }) } catch { return null }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = renderer.domElement
  renderer.toneMapping = NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false
  cv.setAttribute('aria-hidden', 'true'); Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block', touchAction: 'pan-y', cursor: 'grab' }); el.appendChild(cv)
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, 0.5, 120), pm = new PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.035); pm.dispose(); scene.environment = env.texture
  const hemi = new HemisphereLight('#fff', '#fff', 1), key = new DirectionalLight('#fff', 2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.05; key.shadow.bias = -0.0004; key.shadow.radius = 4; Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 36 }); scene.add(hemi, key)

  const soft = (c, o) => mat(c, { roughness: 0.65, clearcoat: 0.2, ...o })
  const m = {
    wall: soft('#ffffff', { vertexColors: true }), pick: mat('#ffffff', { vertexColors: true, emissive: '#124bd6', emissiveIntensity: 0.25 }), trim: soft('#f4f6ff'), blue: mat(C.blue), sky: mat(C.sky), violet: mat(C.violet), navy: soft('#141c5c'), lilac: soft('#b9c1f8'),
    stone: soft('#d3d8fb'), path: soft('#eef0ff'), leaf: mat('#2b97f3', { roughness: 0.6 }), leaf2: mat('#124bd6', { roughness: 0.6 }), water: mat('#2b97f3', { roughness: 0.06, clearcoat: 1, emissive: '#124bd6', emissiveIntensity: 0.25 }),
    glass: soft('#c4d8ff', { emissive: '#bcd2ff', emissiveIntensity: 1 }), shut: soft('#7f89cf'), lamp: soft('#ffffff', { emissive: '#d8e4ff', emissiveIntensity: 1 }), spa: soft('#d9c2ff', { emissive: '#a35cf5', emissiveIntensity: 1 }),
  }
  const house = new Group(); scene.add(house)
  
  const geo = {
    ground: tint(extrude(wallShape(2.2, H, [[0, 0.56, 0.02, 1.22]]), 0.14, 0.015), 'y', ['#c3cafa', '#f6f7ff']),
    upper: tint(extrude(wallShape(2.2, H, [[0, 0.42, 0.42, 1.24]]), 0.14, 0.015), 'y', ['#d5daff', '#ffffff']),
    villa: tint(extrude(wallShape(2.9, 1.5, [[-0.85, 0.3, 0.02, 1.02], [0, 0.42, 0.02, 1.2], [0.85, 0.3, 0.02, 1.02]]), 0.14, 0.015), 'y', ['#c3cafa', '#ffffff']),
    pane: new PlaneGeometry(1.5, 1.3), paneS: new PlaneGeometry(1.1, 1.0), paneW: new PlaneGeometry(2.5, 1.25),
    bay: tint(extrude(wallShape(1.24, 0.94, [[-0.36, 0.14, 0.26, 0.76], [0, 0.17, 0.26, 0.82], [0.36, 0.14, 0.26, 0.76]]), 0.05, 0.01), 'y', ['#c3cafa', '#ffffff']),
  }
  const dome = (k, c, slim = 1) => { const d = new Group(); d.add(lathe([[0, 0.74], [0.05, 0.6], [0.2, 0.47], [0.35, 0.28], [0.38, 0.12], [0.33, 0], [0, 0]], m[c])); d.add(cyl(0.012, 0.03, 0.2, m.trim, 0, 0.8)); d.scale.set(k * slim, k, k * slim); return d }
  const chhatri = (x, y, z, k, c) => { const g = new Group(); for (let i = 0; i < 6; i++) { const a = i * 1.047; g.add(cyl(0.035, 0.04, 0.5, m.trim, Math.cos(a) * 0.32, 0.25, Math.sin(a) * 0.32)) } g.add(cyl(0.47, 0.47, 0.06, m.trim, 0, 0.53)); const d = dome(1, c); d.position.y = 0.56; g.add(d); g.scale.setScalar(k); g.position.set(x, y, z); house.add(g) }

  // Ground: plinth, courtyard, path to the gate
  house.add(box(14, 0.4, 11.6, 0.18, m.stone, 0, -0.2, 0.9), box(6.7, 0.05, 5.6, 0.02, m.path, 0, 0.02, 0.5), box(1.7, 0.05, 3.5, 0.02, m.path, 0, 0.025, 4.9))

  // One bay of the house. Rooms keep hold of the parts that change with them.
  const rooms = new Map(), hits = []
  const bay = (id, [x, floor, z, turn], kind) => {
    const g = new Group(), upper = floor === 1; g.position.set(x, floor * H, z); g.rotation.y = (turn * Math.PI) / 2
    const wall = mesh(upper ? geo.upper : geo.ground, m.wall, 0, 0, -0.07), pane = mesh(geo.pane, m.glass, 0, 0.68, -0.26)
    g.add(wall, pane, box(2.2, H, 1.4, 0.03, m.lilac, 0, H / 2, -1.0), box(2.3, 0.1, 0.42, 0.03, m.trim, 0, H - 0.03, 0.0))
    let front = pane
    if (upper) { // the jharokha, an enclosed balcony
      pane.visible = false; const j = new Group(); j.position.set(0, 0.22, 0.16); const face = mesh(geo.bay, m.wall, 0, 0, 0.3); front = mesh(geo.paneS, m.glass, 0, 0.5, 0.2)
      j.add(face, front, box(0.06, 0.94, 0.5, 0.02, m.trim, -0.6, 0.47, 0.05), box(0.06, 0.94, 0.5, 0.02, m.trim, 0.6, 0.47, 0.05), box(1.42, 0.1, 0.78, 0.03, m.trim, 0, -0.03, 0.05), box(1.46, 0.07, 0.8, 0.03, m.trim, 0, 0.96, 0.05), lathe([[0, 0], [0.18, 0.02], [0.44, 0.16], [0.5, 0.22], [0, 0.22]], m.blue, 0, -0.29, 0.08))
      const cap = dome(0.82, 'violet', 1.35); cap.position.set(0, 0.99, 0.02); cap.scale.z = 0.75; j.add(cap); g.add(j); g.userData.face = face
    } else g.add(cyl(0.05, 0.05, 0.3, m.trim, -0.86, 0.15, 0.2), cyl(0.05, 0.05, 0.3, m.trim, 0.86, 0.15, 0.2), box(1.9, 0.06, 0.4, 0.02, m.trim, 0, 0.03, 0.2))
    house.add(g); if (id) keep(id, g, wall, front, floor, turn, kind); return { g, wall, pane }
  }
  const keep = (id, g, wall, pane, floor, turn) => {
    const at = new Vector3(0, floor ? 0.72 : 0.66, floor ? 0.6 : 0.3), face = new Vector3(0, 0, 1).applyAxisAngle(UP, g.rotation.y); g.updateMatrixWorld(); at.applyMatrix4(g.matrixWorld)
    const w = id === 'anar' || id === 'kamal' ? 2.9 : 2.2, hit = mesh(box(w, H, 0.7, 0.01, m.trim).geometry, m.trim, 0, H / 2, 0.2); hit.visible = false; hit.userData.id = id; g.add(hit); hits.push(hit)
    rooms.set(id, { g, wall, pane, at, face, floor, turn, open: true, extra: g.userData.face })
  }
  for (const id of ['neem', 'tulsi', 'peepal', 'champa', 'kadamb', 'surya', 'chandra', 'megh', 'tara', 'hawa']) bay(id, spots[id])
  const spa = bay(null, [-3.4, 0, 1.2, 1]), hall = bay(null, [3.4, 0, 1.2, -1]); hall.pane.material = m.lamp

  // Corners, parapets and roof
  for (const s of [-1, 1]) {
    house.add(box(1.72, H * 2 + 0.25, 1.72, 0.05, m.stone, s * 4.26, H + 0.12, -3.06), box(1.95, 0.12, 1.95, 0.04, m.trim, s * 4.26, H * 2 + 0.28, -3.06)); chhatri(s * 4.26, H * 2 + 0.34, -3.06, 1.5, 'violet')
    house.add(box(1.6, 0.26, 0.1, 0.03, m.trim, s * 4.2, H + 0.12, 2.28), box(0.1, 0.26, 2.2, 0.03, m.trim, s * 4.98, H + 0.12, 1.2), box(0.1, 0.24, 2.2, 0.03, m.trim, s * 3.42, H + 0.12, 1.2)) // open terraces over the spa and the hall
    house.add(box(0.1, 0.2, 2.2, 0.03, m.trim, s * 3.42, H * 2 + 0.1, -1)); chhatri(s * 1.55, H * 2 + 0.02, -3.0, 0.78, 'blue')
  }
  house.add(box(6.6, 0.2, 0.1, 0.03, m.trim, 0, H * 2 + 0.1, -2.18)); chhatri(0, H * 2 + 0.02, -3.0, 1.25, 'blue')
  const cord = (a, b) => { const p = new CatmullRomCurve3([new Vector3(...a), new Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.45, (a[2] + b[2]) / 2), new Vector3(...b)]); house.add(mesh(new TubeGeometry(p, 30, 0.012, 6), m.navy)); for (let i = 1; i < 10; i++) { const q = p.getPoint(i / 10); house.add(mesh(new SphereGeometry(0.055, 12, 8), m.lamp, q.x, q.y - 0.05, q.z)) } }
  cord([-3.4, 3.3, -1.9], [3.4, 3.3, -1.9]); cord([-3.4, 3.1, -0.1], [3.4, 3.1, -0.1])

  // Fountain and trees
  house.add(lathe([[0, 0], [0.95, 0], [1.0, 0.06], [1.0, 0.26], [0.88, 0.26], [0.86, 0.16], [0, 0.16]], m.trim, 0, 0.04, 0.6), cyl(0.86, 0.86, 0.03, m.water, 0, 0.23, 0.6), lathe([[0, 0], [0.12, 0], [0.07, 0.42], [0.4, 0.56], [0.42, 0.62], [0.1, 0.56], [0.06, 0.8], [0, 0.86]], m.blue, 0, 0.2, 0.6))
  const tree = (x, z, k) => { const g = new Group(); g.add(cyl(0.05, 0.08, 0.8, m.violet, 0, 0.4), cyl(0.3, 0.34, 0.12, m.trim, 0, 0.06)); [[0, 1.05, 0, 0.42], [0.28, 0.86, 0.1, 0.28], [-0.27, 0.9, -0.06, 0.3], [0.02, 0.86, 0.3, 0.26]].forEach(([a, b, c, r], i) => g.add(mesh(new SphereGeometry(r, 22, 16), i % 2 ? m.leaf2 : m.leaf, a, b, c))); g.position.set(x, 0.02, z); g.scale.setScalar(k); house.add(g) }
  tree(-2.0, 1.7, 1); tree(2.0, 1.7, 0.92); tree(-6.1, 0.2, 1.2); tree(6.2, -0.6, 1.3); tree(6.1, 1.7, 0.9); tree(-6.1, -2.4, 0.9)
  for (const s of [-1, 1]) house.add(cyl(0.14, 0.18, 1.0, m.trim, s * 1.15, 0.5, 6.2), mesh(new SphereGeometry(0.19, 20, 14), m.lamp, s * 1.15, 1.12, 6.2))

  // Pool villas
  for (const id of ['anar', 'kamal']) {
    const [x, , z] = spots[id], s = Math.sign(x), g = new Group(); g.position.set(x, 0, z - 1.05); g.rotation.y = -s * 0.0
    const wall = mesh(geo.villa, m.wall, 0, 0, -0.07), pane = mesh(geo.paneW, m.glass, 0, 0.64, -0.24); g.add(wall, pane, box(2.9, 1.5, 0.9, 0.03, m.lilac, 0, 0.75, -0.72), box(3.15, 0.12, 1.4, 0.04, m.trim, 0, 1.55, -0.5)); const d = dome(1.15, 'violet'); d.position.set(0, 1.6, -0.55); g.add(d)
    g.add(box(2.7, 0.1, 1.55, 0.05, m.trim, 0, 0.05, 1.25), box(2.4, 0.06, 1.25, 0.05, m.water, 0, 0.09, 1.25), box(0.6, 0.1, 0.24, 0.04, m.violet, -s * 1.75, 0.16, 1.0), box(0.6, 0.1, 0.24, 0.04, m.violet, -s * 1.75, 0.16, 1.45)); house.add(g); g.updateMatrixWorld(); keep(id, g, wall, pane, 0, 0)
  }

  // Extras you add to the stay show up in the house
  const extras = { air: new Group(), din: new Group(), fort: new Group(), spa: new Group() }
  { const g = extras.air; g.position.set(0, 0.05, 5.6); g.add(box(0.72, 0.26, 1.35, 0.1, m.blue, 0, 0.26), box(0.6, 0.26, 0.74, 0.1, m.sky, 0, 0.46, -0.05)); for (const x of [-0.34, 0.34]) for (const z of [-0.42, 0.42]) g.add(cyl(0.14, 0.14, 0.1, m.navy, x, 0.16, z, 0, 0, Math.PI / 2)); g.add(box(0.5, 0.07, 0.03, 0.01, m.lamp, 0, 0.3, 0.68)) }
  { const g = extras.din; g.position.set(4.2, H + 0.02, 1.2); g.add(cyl(0.42, 0.42, 0.05, m.violet, 0, 0.42), cyl(0.05, 0.08, 0.4, m.navy, 0, 0.2)); for (const z of [-0.62, 0.62]) g.add(box(0.3, 0.32, 0.3, 0.06, m.sky, 0, 0.16, z)); for (const [x, z] of [[-0.1, -0.08], [0.1, 0.08], [0, 0.0]]) g.add(cyl(0.03, 0.03, 0.18, m.trim, x, 0.53, z), mesh(new SphereGeometry(0.05, 12, 8), m.lamp, x, 0.67, z)) }
  { const g = extras.fort; g.position.set(-0.55, 0.05, 3.7); g.add(lathe([[0, 0], [0.2, 0], [0.24, 0.12], [0.12, 0.5], [0, 0.52]], m.violet), mesh(new SphereGeometry(0.14, 20, 14), m.trim, 0, 0.63), cyl(0.015, 0.015, 1.0, m.navy, 0.26, 0.5), box(0.36, 0.22, 0.03, 0.01, m.sky, 0.45, 0.88)) }
  for (const g of Object.values(extras)) { g.visible = false; house.add(g) }

  // The logo's loose cubes, off the top left
  const cubes = [[-5.9, 4.9, 0.44, 'sky'], [-6.6, 5.4, 0.34, 'blue'], [-6.0, 5.8, 0.24, 'sky'], [-7.1, 4.8, 0.2, 'violet'], [-6.9, 6.0, 0.15, 'blue']].map(([x, y, s, c], i) => { const o = box(s, s, s, s * 0.14, m[c], x, y, -2.6, 0.2 * i, 0.4 * i, 0); house.add(o); return o })
  scene.traverse((o) => { if (o.isMesh) { o.castShadow = ![m.glass, m.lamp, m.water].includes(o.material); o.receiveShadow = true } }); cubes.forEach((o) => { o.castShadow = false })

  // State
  let view = 'house', selected = null, spin = 0, spinTo = 0, raf = 0, last = 0, dead = false, seen = true, first = true, pad = 0
  const now = { ...times.night }, from = new Vector3(...times.night.from), colors = ['sky', 'ground', 'key'].map((k) => new Color(times.night[k])); let goal = times.night
  const pos = new Vector3(), tgt = new Vector3(), posTo = new Vector3(), tgtTo = new Vector3(), v = new Vector3(), w = new Vector3()

  const aim = () => {
    const [t, fw, fh, tilt, side] = views[view], half = Math.tan((cam.fov * Math.PI) / 360), usable = Math.max(0.4, 1 - pad), d = Math.max(fw / (2 * half * cam.aspect * usable), fh / (2 * half)), a = side * (cam.aspect < 1 ? 0.7 : 1) + spin
    tgtTo.set(...t); const r = selected && view !== 'house' ? rooms.get(selected) : null; if (r) tgtTo.lerp(r.at, 0.22)
    v.set(Math.sin(a) * Math.cos(tilt), Math.sin(tilt), Math.cos(a) * Math.cos(tilt)); posTo.copy(tgtTo).addScaledVector(v, d)
  }
  const paint = () => {
    const W = el.clientWidth, Hh = el.clientHeight
    for (const [id, node] of labels()) { const r = rooms.get(id); if (!r) continue; w.copy(cam.position).sub(r.at).normalize(); const front = w.dot(r.face) > 0.08; v.copy(r.at).project(cam); node.style.transform = `translate(${(((v.x + 1) / 2) * W).toFixed(1)}px, ${(((1 - v.y) / 2) * Hh).toFixed(1)}px) translate(-50%, -50%)`; node.style.visibility = front && Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.95 ? '' : 'hidden' }
  }
  const tick = (n) => {
    raf = 0; if (dead) return; const d = Math.min(0.05, (n - last) / 1000 || 0.016); last = n; const snap = reduce || first, f = snap ? 1 : 1 - Math.exp(-d * 3.6), l = snap ? 1 : 1 - Math.exp(-d * 4)
    spin += (spinTo - spin) * (snap ? 1 : 1 - Math.exp(-d * 9)); aim(); pos.lerp(posTo, f); tgt.lerp(tgtTo, f)
    for (const k of ['hemi', 'power', 'env', 'glow', 'lamps']) now[k] += (goal[k] - now[k]) * l
    ;['sky', 'ground', 'key'].forEach((k, i) => colors[i].lerp(v2(goal[k]), l)); from.lerp(v.set(...goal.from), l)
    hemi.color.copy(colors[0]); hemi.groundColor.copy(colors[1]); hemi.intensity = now.hemi; key.color.copy(colors[2]); key.intensity = now.power; key.position.copy(from); scene.environmentIntensity = now.env
    m.glass.emissiveIntensity = now.glow; m.lamp.emissiveIntensity = now.lamps; m.spa.emissiveIntensity = now.glow * 1.1 + 0.3; m.pick.emissiveIntensity = 0.12 + now.glow * 0.35
    cam.position.copy(pos); cam.lookAt(tgt); if (pad) cam.setViewOffset(el.clientWidth, el.clientHeight, -el.clientWidth * pad * 0.5, 0, el.clientWidth, el.clientHeight); else cam.clearViewOffset(); cam.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam); paint()
    if (first) { first = false; onReady?.() }
    if (pos.distanceTo(posTo) > 0.02 || Math.abs(spinTo - spin) > 0.002 || Math.abs(goal.glow - now.glow) > 0.01 || from.distanceTo(v.set(...goal.from)) > 0.05) wake()
  }
  const temp = new Color(), v2 = (c) => temp.set(c)
  const wake = () => { if (!raf && !dead && seen && !document.hidden) raf = requestAnimationFrame(tick) }
  const nudge = () => { last = performance.now(); wake() }
  const dress = () => { for (const [id, r] of rooms) { const mine = id === selected; r.wall.material = mine ? m.pick : m.wall; r.wall.geometry = mine ? lit(r.wall) : base(r.wall); if (r.extra) { r.extra.material = mine ? m.pick : m.wall; r.extra.geometry = mine ? lit(r.extra) : base(r.extra) } r.pane.material = r.open ? m.glass : m.shut } }
  const blues = new Map(), base = (o) => (o.userData.geo ??= o.geometry), lit = (o) => { const g = base(o); if (!blues.has(g)) blues.set(g, tint(g.clone(), 'y', [C.blue, C.sky])); return blues.get(g) }

  let drag = null; const ray = new Raycaster(), pt = new Vector2()
  const down = (e) => { drag = { x: e.clientX, y: e.clientY, s: spinTo, id: e.pointerId, moved: false } }
  const move = (e) => { if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x; if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing' } if (drag.moved) { spinTo = Math.max(-1.2, Math.min(1.2, drag.s - dx * 0.005)); nudge() } }
  const up = (e) => { const d = drag; drag = null; cv.style.cursor = 'grab'; if (!d || d.moved || e.type === 'pointercancel' || Math.abs(e.clientY - d.y) > 8) return; const b = cv.getBoundingClientRect(); pt.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); ray.setFromCamera(pt, cam); hits.forEach((h) => { h.visible = true }); const hit = ray.intersectObjects(hits, false)[0]; hits.forEach((h) => { h.visible = false }); if (hit) onPick(hit.object.userData.id) }
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)

  const size = () => { const W = el.clientWidth || 1, Hh = el.clientHeight || 1; pad = W > 1000 ? 0.3 : 0; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix(); aim(); pos.copy(posTo); tgt.copy(tgtTo) }
  const ro = new ResizeObserver(() => { size(); nudge() }); ro.observe(el); const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) nudge() }); io.observe(el); document.addEventListener('visibilitychange', nudge)
  size(); dress(); nudge()

  return {
    setView(n) { if (n === view) return; view = n; spinTo = 0; nudge() },
    setTime(n) { goal = times[n]; nudge() },
    setOpen(ids) { for (const [id, r] of rooms) r.open = ids.has(id); dress(); nudge() },
    select(id) { selected = id; dress(); nudge() },
    setExtras(ids) { for (const [id, g] of Object.entries(extras)) g.visible = ids.includes(id); spa.pane.material = ids.includes('spa') ? m.spa : m.shut; nudge() },
    turn(by) { spinTo = Math.max(-1.2, Math.min(1.2, spinTo + by)); nudge() },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', nudge); scene.traverse((o) => o.geometry?.dispose()); blues.forEach((g) => g.dispose()); Object.values(m).forEach((x) => x.dispose()); env.dispose(); renderer.dispose(); cv.remove() },
  }
}
