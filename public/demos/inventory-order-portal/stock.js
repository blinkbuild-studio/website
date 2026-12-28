// Stock rules for the inventory demo. No page code, so it can be tested on its own.
// The one rule everything rests on: an item's stock always equals the sum of its movements.

export const SLOTS = 16, PER_ROW = 8
const DAY = 864e5
export const uid = () => Math.random().toString(36).slice(2, 9)
export const clone = (v) => JSON.parse(JSON.stringify(v))

export function parseBin(b) {
  const m = /^\s*([A-F])\s*-?\s*(\d{1,2})\s*$/i.exec(b || '')
  const slot = m && Number(m[2])
  return m && slot >= 1 && slot <= SLOTS ? { aisle: m[1].toUpperCase(), slot, id: `${m[1].toUpperCase()}-${String(slot).padStart(2, '0')}` } : null
}
export const aislesOf = (skus) => { const last = Math.max(3, ...skus.map((s) => { const b = parseBin(s.bin); return b ? 'ABCDEF'.indexOf(b.aisle) : 0 })); return [...'ABCDEF'.slice(0, last + 1)] }

/** Rupees to whole paise, reading the digits so nothing is lost to floating point. Null if it is not an amount. */
export function toPaise(v) {
  const m = /^(\d*)(?:\.(\d*))?$/.exec(String(v ?? '').replace(/[₹,\s]/g, ''))
  if (!m || (!m[1] && !m[2])) return null
  const f = (m[2] || '').padEnd(3, '0'), n = Number(BigInt((m[1] || '0') + f.slice(0, 2)) + (f[2] >= '5' ? 1n : 0n))
  return Number.isSafeInteger(n) ? n : null
}
export function money(p) {
  const w = String(Math.floor(Math.abs(p) / 100)), c = Math.abs(p) % 100, last = w.slice(-3), rest = w.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',')
  return `${p < 0 ? '-' : ''}₹${rest ? rest + ',' : ''}${last}${c ? '.' + String(c).padStart(2, '0') : ''}`
}
export const valueOf = (s) => s.stock * (toPaise(s.price) ?? 0)
export const linesOf = (o) => (o.lines?.length ? o.lines : [{ skuId: o.skuId, qty: o.qty }])

export const onOrder = (pos, id) => pos.filter((p) => p.status === 'Ordered' || p.status === 'Part received').reduce((n, p) => n + p.lines.filter((l) => l.skuId === id).reduce((m, l) => m + l.qty - l.got, 0), 0)

/** Min and max reordering: once stock plus what is already on order falls to the low level, order enough to reach the full level. */
export function suggest(s, pos) {
  const coming = onOrder(pos, s.id), have = s.stock + coming
  return { coming, have, qty: have <= s.min ? Math.max(0, s.max - have) : 0 }
}
/** Average units picked per day over a window, and how long the stock lasts at that pace. */
export function usage(moves, s, days = 30, now = Date.now()) {
  const since = now - days * DAY, mine = moves.filter((m) => m.sku === s.id && Date.parse(m.at) >= since)
  const out = -mine.filter((m) => m.type === 'Pick' || m.type === 'Sale' || m.type === 'Returned').reduce((n, m) => n + m.qty, 0)
  return { out: Math.max(0, out), perDay: Math.max(0, out) / days, left: out > 0 ? Math.floor(s.stock / (out / days)) : null }
}
/** Stock at the end of each of the last n days, worked back from today's figure. */
export function trail(moves, s, days = 30, now = new Date()) {
  const mine = moves.filter((m) => m.sku === s.id), end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime(), first = Math.min(...mine.map((m) => Date.parse(m.at)))
  return Array.from({ length: days }, (_, i) => { const t = end - (days - 1 - i) * DAY; return t < first ? null : s.stock - mine.filter((m) => Date.parse(m.at) >= t).reduce((n, m) => n + m.qty, 0) })
}

// ---- Changes. Each takes the whole state, edits it, and leaves stock and movements in step.
export function move(S, skuId, type, qty, note = '', ref = '') {
  const s = S.skus.find((x) => x.id === skuId)
  if (!s || !Number.isInteger(qty)) throw new Error('Bad movement')
  if (s.stock + qty < 0) throw new Error(`Only ${s.stock} of ${s.id} in stock.`)
  s.stock += qty
  S.moves.unshift({ id: uid(), at: new Date().toISOString(), sku: skuId, type, qty, after: s.stock, note, ref })
}
export function placeOrder(S, client, lines) {
  const need = new Map(); lines.forEach((l) => need.set(l.skuId, (need.get(l.skuId) || 0) + l.qty))
  const short = [...need].map(([id, q]) => [S.skus.find((s) => s.id === id), q]).filter(([s, q]) => !s || s.stock < q)
  if (short.length) throw new Error(short.map(([s]) => (s ? `Only ${s.stock} of ${s.id} in stock` : 'Item not found')).join('. ') + '.')
  const id = 'ORD-' + (Math.max(8840, ...S.orders.map((o) => Number(o.id.slice(4)) || 0)) + 1)
  const total = lines.reduce((n, l) => n + l.qty * toPaise(S.skus.find((s) => s.id === l.skuId).price), 0)
  lines.forEach((l) => move(S, l.skuId, 'Sale', -l.qty, client, id))
  S.orders.unshift({ id, client, lines, skuId: lines[0].skuId, qty: lines[0].qty, total: total / 100, stage: 'New', at: new Date().toISOString() })
  return id
}
export function cancelOrder(S, id) {
  const o = S.orders.find((x) => x.id === id)
  if (!o || o.stage === 'Dispatched' || o.stage === 'Cancelled') throw new Error('This order can no longer be cancelled.')
  linesOf(o).forEach((l) => { if (S.skus.some((s) => s.id === l.skuId)) move(S, l.skuId, 'Returned', l.qty, `${id} cancelled`, id) })
  o.stage = 'Cancelled'
}
export function draftPos(S, picks) {
  const by = new Map(), made = []
  picks.filter((p) => p.qty > 0).forEach((p) => { const s = S.skus.find((x) => x.id === p.skuId); by.set(s.sup, [...(by.get(s.sup) || []), { skuId: s.id, qty: p.qty, got: 0, price: toPaise(s.price) ?? 0 }]) })
  let n = Math.max(1000, ...S.pos.map((p) => Number(p.id.slice(3)) || 0))
  by.forEach((lines, sup) => { const p = { id: `PO-${++n}`, sup, lines, status: 'Draft', at: new Date().toISOString() }; S.pos.unshift(p); made.push(p.id) })
  return made
}
export function receive(S, poId, got) {
  const p = S.pos.find((x) => x.id === poId)
  if (!p || !(p.status === 'Ordered' || p.status === 'Part received')) throw new Error('This order is not waiting for delivery.')
  p.lines.forEach((l, i) => { const q = got[i] || 0; if (!Number.isInteger(q) || q < 0 || q > l.qty - l.got) throw new Error(`${l.skuId}: receive between 0 and ${l.qty - l.got}.`) })
  let total = 0
  p.lines.forEach((l, i) => { const q = got[i] || 0; if (q) { move(S, l.skuId, 'Received', q, p.sup, p.id); l.got += q; total += q } })
  if (!total) throw new Error('Enter at least one unit.')
  p.status = p.lines.every((l) => l.got >= l.qty) ? 'Received' : 'Part received'
  return total
}

/** Walks each aisle once, front to back, visiting bins from left to right. Same order the drawn path follows. */
export function pickRoute(S, order) {
  const stops = linesOf(order).map((l) => { const s = S.skus.find((x) => x.id === l.skuId), b = s && parseBin(s.bin); return b && { ...b, skuId: l.skuId, qty: l.qty, name: s.name, col: (b.slot - 1) % PER_ROW } }).filter(Boolean)
  return stops.sort((a, b) => a.aisle.localeCompare(b.aisle) || a.col - b.col)
}

// ---- Saved data ----------------------------------------------------------
/** Data from the first version had no full level and no movements. The current stock becomes the opening movement. */
export function upgrade(raw) {
  const S = { skus: raw.skus || [], orders: raw.orders || [], logs: raw.logs || [], moves: raw.moves || [], pos: raw.pos || [] }, now = new Date().toISOString()
  const seen = new Set()
  S.skus = S.skus.filter((s) => s && s.id && !seen.has(s.id) && seen.add(s.id)).map((s) => { const stock = Math.max(0, Math.round(Number(s.stock) || 0)), min = Math.max(0, Math.round(Number(s.min) || 0)); return { cat: 'Hardware', sup: 'General supplier', bin: '', ...s, stock, min, max: s.max ?? Math.max(min * 4, stock, 10) } })
  S.skus.forEach((s) => { const sum = S.moves.filter((m) => m.sku === s.id).reduce((n, m) => n + m.qty, 0); if (sum !== s.stock) S.moves.push({ id: uid(), at: S.moves.some((m) => m.sku === s.id) ? new Date(Date.now() - 31 * DAY).toISOString() : now, sku: s.id, type: 'Opening', qty: s.stock - sum, after: s.stock - sum, note: 'Stock when tracking began', ref: '' }) })
  return S
}
export const inStep = (S) => S.skus.every((s) => S.moves.filter((m) => m.sku === s.id).reduce((n, m) => n + m.qty, 0) === s.stock && s.stock >= 0)

export function samples() {
  const ago = (d, h = 11) => { const t = new Date(Date.now() - d * DAY); t.setHours(h, (d * 17) % 60, 0, 0); return new Date(Math.min(t.getTime(), Date.now() - 6e4)).toISOString() }
  const item = (id, name, cat, stock, min, max, price, bin, sup) => ({ id, name, cat, stock, min, max, price, bin, sup })
  const skus = [
    item('SKU-104', 'Smart LED Panel 40W', 'Electronics', 142, 25, 200, 1450, 'A-01', 'Bhiwadi Tech Lighting'), item('SKU-209', 'Industrial Temp Sensor', 'Hardware', 8, 15, 60, 2800, 'B-04', 'Jaipur Industrial Supply'),
    item('SKU-318', 'Power Supply Module Pro', 'Electronics', 64, 20, 100, 3200, 'A-09', 'Bhiwadi Tech Lighting'), item('SKU-412', 'Corrugated Export Box (L)', 'Packaging', 12, 30, 150, 180, 'C-02', 'PinkCity Packagers'),
    item('SKU-520', 'DIN Rail Relay Switch', 'Hardware', 89, 20, 120, 950, 'B-11', 'Jaipur Industrial Supply'), item('SKU-588', 'Waterproof Junction Box', 'Accessories', 54, 15, 80, 420, 'D-03', 'Apex Hardware Co.'),
    item('SKU-133', 'LED Strip Driver 60W', 'Electronics', 38, 12, 60, 690, 'A-04', 'Bhiwadi Tech Lighting'), item('SKU-231', 'Motion Sensor, Ceiling', 'Electronics', 27, 10, 50, 1125.5, 'A-14', 'Bhiwadi Tech Lighting'),
    item('SKU-246', 'Cable Gland Set', 'Accessories', 210, 60, 240, 38, 'D-10', 'Apex Hardware Co.'), item('SKU-407', 'Bubble Wrap Roll, 100 m', 'Packaging', 19, 8, 24, 540, 'C-13', 'PinkCity Packagers'),
    item('SKU-431', 'Packing Tape, 48 mm', 'Packaging', 96, 40, 180, 42.5, 'C-06', 'PinkCity Packagers'), item('SKU-535', 'Terminal Block, 12-way', 'Hardware', 73, 25, 90, 115, 'B-06', 'Jaipur Industrial Supply'),
    item('SKU-561', 'Mounting Bracket, Steel', 'Hardware', 41, 15, 70, 260, 'B-15', 'Jaipur Industrial Supply'), item('SKU-602', 'Heat Shrink Tube Kit', 'Accessories', 33, 10, 60, 310, 'D-07', 'Apex Hardware Co.'),
  ]
  const orders = [
    { id: 'ORD-8844', client: 'Kiran Electricals', lines: [{ skuId: 'SKU-588', qty: 30 }], stage: 'New', at: ago(0, 9) },
    { id: 'ORD-8841', client: 'Jaipur Retail Co.', lines: [{ skuId: 'SKU-104', qty: 18 }, { skuId: 'SKU-535', qty: 6 }, { skuId: 'SKU-431', qty: 4 }, { skuId: 'SKU-246', qty: 12 }], stage: 'New', at: ago(1, 15) },
    { id: 'ORD-8842', client: 'Apex Logistics India', lines: [{ skuId: 'SKU-318', qty: 15 }], stage: 'Packed', at: ago(2) },
    { id: 'ORD-8843', client: 'Veda Hardware Mart', lines: [{ skuId: 'SKU-520', qty: 24 }], stage: 'Dispatched', at: ago(4) },
  ].map((o) => ({ ...o, skuId: o.lines[0].skuId, qty: o.lines[0].qty, total: o.lines.reduce((n, l) => n + l.qty * toPaise(skus.find((s) => s.id === l.skuId).price), 0) / 100 }))
  const pos = [{ id: 'PO-1001', sup: 'Jaipur Industrial Supply', status: 'Ordered', at: ago(3), lines: [{ skuId: 'SKU-561', qty: 25, got: 0, price: 26000 }] }]
  // A month of sample movements. Openings are worked back so every history ends exactly at today's stock.
  const events = orders.flatMap((o) => o.lines.map((l) => [o.at, l.skuId, 'Sale', -l.qty, o.client, o.id]))
  const add = (sku, list) => list.forEach(([d, qty, type = qty > 0 ? 'Received' : 'Pick', note = '']) => events.push([ago(d, 14), sku, type, qty, note, '']))
  add('SKU-104', [[27, -20], [19, 80], [12, -24], [6, -16]]); add('SKU-209', [[26, -9], [20, -8], [13, -11], [7, -10], [2, -6]]); add('SKU-318', [[24, -10], [16, 40], [9, -12]]); add('SKU-412', [[28, -30], [21, -26], [14, -22], [8, -31], [3, -19]])
  add('SKU-520', [[22, -14], [15, 60], [10, -8]]); add('SKU-588', [[20, -12], [11, 40]]); add('SKU-133', [[18, -9], [5, -7]]); add('SKU-231', [[17, -6], [6, -4]]); add('SKU-246', [[23, -40], [9, 120]]); add('SKU-407', [[12, -3], [4, -2, 'Count', 'Two rolls damaged']]); add('SKU-431', [[25, -36], [13, -30], [5, -14]]); add('SKU-535', [[16, -10]]); add('SKU-561', [[19, -12], [8, -9]]); add('SKU-602', [[21, -8], [7, -5]])
  events.sort((a, b) => a[0].localeCompare(b[0]))
  const moves = []
  skus.forEach((s) => { const mine = events.filter((e) => e[1] === s.id); let now = s.stock - mine.reduce((n, e) => n + e[3], 0); moves.push({ id: uid(), at: ago(30, 8), sku: s.id, type: 'Opening', qty: now, after: now, note: 'Opening count', ref: '' }); mine.forEach(([at, sku, type, qty, note, ref]) => { now += qty; moves.push({ id: uid(), at, sku, type, qty, after: now, note, ref }) }) })
  moves.sort((a, b) => b.at.localeCompare(a.at))
  return { skus, orders, pos, moves, logs: [] }
}

// ---- CSV -----------------------------------------------------------------
export function parseCsv(input) {
  const text = input.replace(/^\uFEFF/, ''), head = text.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, ''), sep = [',', ';', '\t'].sort((a, b) => head.split(b).length - head.split(a).length)[0]
  const rows = []; let row = [], cell = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++ } else q = false } else cell += c }
    else if (c === '"' && !cell.trim()) { q = true; cell = '' } else if (c === sep) { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = '' } else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some(Boolean))
}
export function toCsv(rows) {
  return '\uFEFF' + rows.map((r) => r.map((c) => { let s = String(c ?? ''); if (typeof c === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[",\r\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }).join(',')).join('\r\n')
}
export const columns = { id: ['sku', 'skucode', 'code', 'itemcode'], name: ['name', 'product', 'productname', 'item', 'description'], stock: ['stock', 'quantity', 'qty', 'onhand', 'instock'], cat: ['category', 'cat', 'type'], min: ['minthreshold', 'min', 'lowlevel', 'reorderpoint', 'reorderlevel'], max: ['max', 'fulllevel', 'fillupto', 'maximum'], price: ['unitpriceinr', 'price', 'unitprice', 'rate'], bin: ['bin', 'location', 'shelf'], sup: ['supplier', 'vendor'] }
export const goodCode = (c) => /^[A-Z0-9][A-Z0-9._/-]{0,23}$/.test(c)
/** Checks each row against the current stock list and says what would happen to it. */
export function planImport(rows, S) {
  const head = rows[0].map((h) => h.toLowerCase().replace(/[^a-z]/g, '')), at = Object.fromEntries(Object.entries(columns).map(([k, names]) => [k, head.findIndex((h) => names.includes(h))]))
  const missing = ['id', 'name', 'stock'].filter((k) => at[k] < 0)
  if (missing.length) return { missing, rows: [] }
  const seen = new Set(), bins = new Map(S.skus.map((s) => [parseBin(s.bin)?.id, s.id]))
  return { missing: [], rows: rows.slice(1).map((r, i) => {
    const get = (k) => (at[k] >= 0 ? r[at[k]] || '' : ''), bad = [], id = get('id').toUpperCase(), old = S.skus.find((s) => s.id === id)
    const whole = (k, d, label) => { const v = get(k).replace(/,/g, ''); if (!v) return d; if (!/^\d{1,7}$/.test(v)) { bad.push(`${label} "${get(k)}" is not a whole number`); return d } return Number(v) }
    if (!goodCode(id)) bad.push(id ? `"${id}" is not a usable SKU code` : 'SKU is missing'); else if (seen.has(id)) bad.push(`${id} appears twice in the file`); seen.add(id)
    if (!get('name')) bad.push('Name is missing'); if (!get('stock')) bad.push('Stock is missing')
    const stock = whole('stock', 0, 'Stock'), min = whole('min', old?.min ?? 10, 'Low level'), max = whole('max', old?.max ?? Math.max(min * 4, stock, 10), 'Full level'), paise = get('price') ? toPaise(get('price')) : toPaise(old?.price ?? 0), bin = get('bin') ? parseBin(get('bin')) : old ? parseBin(old.bin) : null
    if (paise === null) bad.push(`Price "${get('price')}" is not an amount`); if (max <= min) bad.push('The full level must be above the low level')
    if (get('bin') && !bin) bad.push(`"${get('bin')}" is not a bin, use A-01 to F-16`); else if (bin && bins.has(bin.id) && bins.get(bin.id) !== id) bad.push(`${bin.id} already holds ${bins.get(bin.id)}`); else if (bin) bins.set(bin.id, id)
    return { line: i + 2, bad, old, item: { id, name: get('name'), cat: get('cat') || old?.cat || 'Hardware', stock, min, max, price: (paise ?? 0) / 100, bin: bin?.id || '', sup: get('sup') || old?.sup || 'General supplier' } }
  }) }
}
