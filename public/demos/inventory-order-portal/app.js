import { aislesOf, cancelOrder, draftPos, goodCode, inStep, linesOf, money, move, parseBin, parseCsv, pickRoute, placeOrder, planImport, receive, samples, SLOTS, suggest, toCsv, toPaise, trail, upgrade, usage, valueOf } from './stock.js'
import { barcodeSvg, qrSvg } from './codes.js'

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const plural = (n, a, b = a + 's') => `${n.toLocaleString('en-IN')} ${n === 1 ? a : b}`
const opts = (list, now) => list.map(([v, l]) => `<option value="${esc(v)}" ${v === now ? 'selected' : ''}>${esc(l)}</option>`).join('')
const day = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''), clock = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
const cats = ['Electronics', 'Hardware', 'Packaging', 'Accessories']

// ---- Saved data. The first three keys are the ones the first version used.
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage off: works until the tab closes */ } }
const arr = (v) => (Array.isArray(v) ? v : [])
const had = read('sf2_skus')
let S = Array.isArray(had) ? upgrade({ skus: had, orders: arr(read('sf2_orders')), logs: arr(read('sf2_logs')), moves: arr(read('sf2_moves')), pos: arr(read('sf2_pos')) }) : samples()
let past = [], chosen = 'A-01', view3d = true, room = null, routeFor = null, tab = 'stock'
const save = () => { for (const k of ['skus', 'orders', 'logs', 'moves', 'pos']) write(`sf2_${k}`, S[k]) }
const sku = (id) => S.skus.find((s) => s.id === id), inBin = (b) => S.skus.filter((s) => parseBin(s.bin)?.id === b), low = (s) => s.stock <= s.min

/** Every change goes through here: it either happens completely, with a log line and an undo step, or not at all. */
function change(message, fn) {
  const before = JSON.stringify(S)
  try { const r = fn(S); if (!inStep(S)) throw new Error('Stock and movements do not agree.'); message = typeof r === 'string' ? r : message } catch (e) { S = JSON.parse(before); throw e }
  past.push(before); if (past.length > 40) past.shift()
  S.logs = [{ time: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }), msg: message }, ...S.logs].slice(0, 200)
  save(); draw(); toast(message, true)
}
const attempt = (message, fn, where) => { try { change(message, fn); return true } catch (e) { if (where) { where.textContent = e.message; return false } toast(e.message); return false } }
function undo() { const p = past.pop(); if (!p) return; S = JSON.parse(p); if (routeFor && !S.orders.some((o) => o.id === routeFor)) routeFor = null; save(); draw(); toast('Undone') }
let tt
function toast(msg, u) { $('#toast').innerHTML = `<div class="toast"><span>${esc(msg)}</span>${u ? '<button data-act="undo">Undo</button>' : ''}<button data-act="hush" aria-label="Dismiss message">✕</button></div>`; clearTimeout(tt); tt = setTimeout(() => { $('#toast').innerHTML = '' }, 7000) }
const dialog = $('#dialog')
function open(title, html, wide) { dialog.className = wide ? 'wide' : ''; dialog.setAttribute('aria-label', title); dialog.innerHTML = `<div class="d-head"><h2>${esc(title)}</h2><button data-act="close" aria-label="Close">✕</button></div>${html}`; if (!dialog.open) dialog.showModal() }
dialog.addEventListener('pointerdown', (e) => { if (e.target === dialog) dialog.close() })
function download(name, rows) { const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' })); Object.assign(document.createElement('a'), { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 2000); toast(`Downloaded ${name}`) }

// ---- The room -------------------------------------------------------------
const binData = () => S.skus.map((s) => ({ s, b: parseBin(s.bin) })).filter((x) => x.b).map(({ s, b }) => ({ ...b, fill: Math.min(1, s.stock / s.max), cat: s.cat, low: low(s) }))
let shape = ''
async function startRoom() {
  if (!view3d) return
  try {
    const { mountWarehouse } = await import('./warehouse3d.js')
    if (!view3d) return
    room?.dispose(); shape = aislesOf(S.skus).join('')
    room = mountWarehouse($('#room'), { aisles: aislesOf(S.skus), bins: binData(), onPick: (id) => pick(id), onHover: hover })
    if (!room) throw new Error('No WebGL')
    $('#room').classList.add('live'); room.select(chosen); drawRoute()
  } catch { view3d = false; drawMap() }
}
function hover(id, e) {
  const t = $('#tip'); if (!id) { t.hidden = true; return }
  const r = $('#room').getBoundingClientRect(), s = inBin(id)[0]
  t.textContent = s ? `${id}, ${s.name}: ${s.stock} of ${s.max}` : `${id}, empty`; t.hidden = false
  t.style.left = `${Math.max(90, Math.min(r.width - 90, e.clientX - r.left))}px`; t.style.top = `${Math.max(46, e.clientY - r.top)}px`
}
function drawMap() {
  $$('[data-act=view]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.v === '3d') === view3d)))
  $('#room').hidden = !view3d; $('#grid').hidden = view3d
  const aisles = aislesOf(S.skus)
  if (view3d) { if (room && shape !== aisles.join('')) { startRoom() } else { room?.setBins(binData()); room?.select(chosen) } return }
  const stops = new Set(routeStops().map((s) => s.id))
  $('#grid').innerHTML = aisles.map((a) => `<div class="aisle" role="group" aria-label="Aisle ${a}"><b aria-hidden="true">${a}</b>${Array.from({ length: SLOTS }, (_, i) => { const n = (i + SLOTS / 2) % SLOTS + 1, id = `${a}-${String(n).padStart(2, '0')}`, s = inBin(id)[0]; return `<button class="cell ${s ? 'full' : ''} ${stops.has(id) ? 'stop' : ''}" data-act="pick-bin" data-b="${id}" aria-pressed="${id === chosen}" aria-label="${id}, ${s ? `${esc(s.name)}, ${s.stock} of ${s.max}${low(s) ? ', low' : ''}` : 'empty'}">${id.slice(2)}${s ? `<b class="num">${s.stock}</b><i style="width:${Math.min(100, (s.stock / s.max) * 100)}%;${low(s) ? 'background:var(--amber)' : ''}"></i>${low(s) ? '<span class="flag"></span>' : ''}` : ''}</button>` }).join('')}</div>`).join('')
}
const routeStops = () => { const o = S.orders.find((x) => x.id === routeFor); return o ? pickRoute(S, o) : [] }
function drawRoute() {
  const stops = routeStops(), box = $('#route'); box.hidden = !stops.length; room?.setRoute(stops)
  if (stops.length) box.innerHTML = `<strong>Pick path for ${esc(routeFor)}</strong><ol>${stops.map((s, i) => `<li><button data-act="pick-bin" data-b="${s.id}">${i + 1}. ${s.id}, take ${s.qty}</button></li>`).join('')}</ol><button class="btn text" data-act="route-off">Hide path</button>`
}
function pick(id, item) { chosen = id; shownItem = item || null; drawMap(); drawBin(); if (innerWidth <= 900) $('#bin').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
let shownItem = null
function chart(s) {
  const t = trail(S.moves, s), top = Math.max(s.max, ...t.map((v) => v ?? 0)), X = (i) => 2 + i * (296 / 29), Y = (v) => 70 - (v / top) * 62
  let d = '', prev = null; t.forEach((v, i) => { if (v === null) return; d += prev === null ? `M${X(i)} ${Y(v)}` : `H${X(i)}V${Y(v)}`; prev = v })
  return `<svg class="trail" viewBox="0 0 300 76" preserveAspectRatio="none" role="img" aria-label="Stock over the last 30 days, ending at ${s.stock}. Low level ${s.min}."><path d="M0 ${Y(s.min)}H300" stroke="#b9741a" stroke-width="1.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="#124bd6" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><p class="small muted">Last 30 days. The dashed line is the low level.</p>`
}
function drawBin() {
  const all = inBin(chosen), s = (shownItem && sku(shownItem)) || all[0], box = $('#bin')
  if (!s) { box.innerHTML = `<p class="muted">Bin ${chosen}</p><h2>Empty</h2><p style="margin:10px 0 14px">Nothing is stored here.</p><button class="btn primary" data-act="add" data-b="${chosen}">Add an item here</button>`; return }
  const g = suggest(s, S.pos), u = usage(S.moves, s), hist = S.moves.filter((m) => m.sku === s.id).slice(0, 6), id = esc(s.id)
  box.innerHTML = `<p class="muted">${s.bin ? `Bin ${esc(s.bin)}` : 'No bin set'}, ${esc(s.cat)}</p><h2>${esc(s.name)}</h2><p class="muted small">${id}</p>
    ${all.length > 1 ? `<div class="acts">${all.map((x) => `<button class="btn quiet" data-act="pick-item" data-id="${esc(x.id)}" aria-pressed="${x === s}">${esc(x.id)}</button>`).join('')}</div>` : ''}
    <div style="display:flex;align-items:end;gap:10px;margin-top:14px"><span class="big num">${s.stock}</span><span class="muted" style="padding-bottom:3px">of ${s.max} when full</span>${low(s) ? '<span class="chip low" style="margin:0 0 5px auto">Low stock</span>' : ''}</div>
    <div class="gauge ${low(s) ? 'low' : ''}"><i style="width:${Math.min(100, (s.stock / s.max) * 100)}%"></i><u style="left:${Math.min(100, (s.min / s.max) * 100)}%"></u></div><p class="small muted">Low at ${s.min} or fewer.${g.coming ? ` ${g.coming} on order.` : ''}</p>
    <div class="acts"><button class="btn primary" data-act="qty" data-t="Received" data-id="${id}">Receive</button><button class="btn quiet" data-act="qty" data-t="Pick" data-id="${id}">Pick</button><button class="btn quiet" data-act="qty" data-t="Count" data-id="${id}">Count</button></div>
    <div class="acts" role="group" aria-label="Quick changes">${[-5, -1, 1, 10].map((n) => `<button class="btn quiet num" data-act="quick" data-n="${n}" data-id="${id}" ${s.stock + n < 0 ? 'disabled' : ''} aria-label="${n > 0 ? 'Add' : 'Take'} ${Math.abs(n)}">${n > 0 ? '+' : '−'}${Math.abs(n)}</button>`).join('')}</div>
    <dl class="facts"><div><dt>Worth</dt><dd class="num">${money(valueOf(s))}</dd></div><div><dt>Unit price</dt><dd class="num">${money(toPaise(s.price) ?? 0)}</dd></div><div><dt>Picked in 30 days</dt><dd>${u.out ? `${u.out}, about ${(u.perDay).toFixed(1)} a day` : 'None'}</dd></div><div><dt>Will last</dt><dd>${u.left === null ? 'No use to judge by' : `About ${plural(u.left, 'day')}`}</dd></div><div style="grid-column:1/-1"><dt>Supplier</dt><dd>${esc(s.sup)}</dd></div></dl>
    ${chart(s)}
    <h3 style="margin:14px 0 4px">Latest movements</h3><ul class="hist">${hist.map((m) => `<li><span class="muted">${day(m.at)}</span><span>${m.type}${m.ref || m.note ? `<span class="muted">, ${esc(m.ref || m.note)}</span>` : ''}</span><b class="num">${m.qty > 0 ? '+' : ''}${m.qty}</b></li>`).join('')}</ul>
    <div class="acts"><button class="btn quiet" data-act="label" data-id="${id}">Print label</button><button class="btn quiet" data-act="edit" data-id="${id}">Edit</button><button class="btn danger" data-act="remove" data-id="${id}">Remove</button></div>`
}

// ---- Tabs ------------------------------------------------------------------
const find = { q: '', cat: '', only: '', type: '', item: '' }
const waiting = () => S.skus.filter((s) => suggest(s, S.pos).qty > 0)
function drawTabs() {
  const n = waiting().length, open = S.orders.filter((o) => o.stage === 'New' || o.stage === 'Packed').length, po = S.pos.filter((p) => ['Draft', 'Ordered', 'Part received'].includes(p.status)).length
  $('#tabs').innerHTML = [['stock', 'Stock', S.skus.length], ['reorder', 'Reorder', n, n > 0], ['purchases', 'Purchase orders', po], ['orders', 'Sales orders', open], ['movements', 'Movements', '']].map(([k, l, c, hot]) => `<a href="#/${k}" ${k === tab ? 'aria-current="page"' : ''}>${l}${c === '' ? '' : `<span class="${hot ? 'hot' : ''}">${c}</span>`}</a>`).join('')
  const total = S.skus.reduce((a, s) => a + valueOf(s), 0), lows = S.skus.filter(low).length
  $('#figures').innerHTML = `<div><dt>Stock value</dt><dd class="num">${money(Math.round(total / 100) * 100)}</dd></div><div><dt>Units</dt><dd class="num">${S.skus.reduce((a, s) => a + s.stock, 0).toLocaleString('en-IN')}</dd></div><div><dt>Low stock</dt><dd class="num">${lows} of ${S.skus.length}</dd></div><div><dt>Orders to send</dt><dd class="num">${open}</dd></div>`
  $('#undo').disabled = !past.length; $('#scan-list').innerHTML = S.skus.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}, ${esc(s.bin)}</option>`).join('')
}
function stockRows() {
  const q = find.q.trim().toLowerCase()
  return S.skus.filter((s) => (!find.cat || s.cat === find.cat) && (!find.only || (find.only === 'low') === low(s)) && (!q || `${s.id} ${s.name} ${s.bin} ${s.sup}`.toLowerCase().includes(q))).map((s) => `<tr><td><button class="link" data-act="pick-item" data-id="${esc(s.id)}">${esc(s.name)}<span class="muted small" style="display:block;font-weight:400">${esc(s.id)}, ${esc(s.sup)}</span></button></td><td><b>${esc(s.bin || 'None')}</b></td><td>${esc(s.cat)}</td><td class="r num"><b>${s.stock}</b> <span class="muted">of ${s.max}</span></td><td><span class="mini ${low(s) ? 'low' : ''}"><i style="width:${Math.min(100, (s.stock / s.max) * 100)}%"></i></span>${low(s) ? `<span class="small warn">Low, at ${s.min} or fewer</span>` : ''}</td><td class="r num">${money(valueOf(s))}</td></tr>`).join('') || `<tr><td colspan="6" class="empty">${S.skus.length ? 'Nothing matches.' : 'No items yet. Add one or import a CSV file.'}</td></tr>`
}
const moveRows = () => { const m = S.moves.filter((x) => (!find.type || x.type === find.type) && (!find.item || x.sku === find.item)); return m.slice(0, 200).map((x) => `<tr><td style="white-space:nowrap">${day(x.at)}, ${clock(x.at)}</td><td>${sku(x.sku) ? `<button class="link" data-act="pick-item" data-id="${esc(x.sku)}">${esc(sku(x.sku).name)}</button>` : esc(x.sku)}<div class="muted small">${esc(x.sku)}</div></td><td>${x.type}</td><td class="r num"><b>${x.qty > 0 ? '+' : ''}${x.qty}</b></td><td class="r num">${x.after}</td><td>${esc([x.ref, x.note].filter(Boolean).join(', '))}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">No movements match.</td></tr>' }
const views = {
  stock: () => `<div class="bar"><input class="field grow" id="f-q" type="search" placeholder="Name, SKU, bin or supplier" aria-label="Search stock" value="${esc(find.q)}" /><select class="field" id="f-cat" aria-label="Category">${opts([['', 'All categories'], ...cats.map((c) => [c, c])], find.cat)}</select><select class="field" id="f-only" aria-label="Level">${opts([['', 'Any level'], ['low', 'Low only'], ['ok', 'Above low']], find.only)}</select><div class="end"><button class="btn quiet" data-act="add">Add item</button><button class="btn quiet" data-act="import">Import CSV</button><button class="btn quiet" data-act="export">Export CSV</button><button class="btn quiet" data-act="labels">Print all labels</button></div></div>
    <div class="scroll"><table class="stock"><thead><tr><th>Item</th><th>Bin</th><th>Category</th><th class="r">In stock</th><th>Level</th><th class="r">Worth</th></tr></thead><tbody id="rows">${stockRows()}</tbody></table></div>`,
  reorder: () => {
    const list = waiting()
    return `<div class="why"><h2 style="font-size:17px;margin-bottom:6px">How the quantity is worked out</h2><p>When stock plus what is already on order falls to the low level: <code>order = full level − (in stock + on order)</code></p></div>
    ${list.length ? `<form id="reorder"><div class="scroll"><table><thead><tr><th><span class="sr">Include</span></th><th>Item</th><th>Working</th><th class="r">Will last</th><th>Order</th><th class="r">Cost</th></tr></thead><tbody>${list.map((s) => { const g = suggest(s, S.pos), u = usage(S.moves, s), id = esc(s.id); return `<tr><td><label style="display:grid;place-items:center;width:44px;height:44px"><input type="checkbox" name="on" value="${id}" checked style="width:20px;height:20px;accent-color:var(--blue)" aria-label="Include ${esc(s.name)}" /></label></td><td><button type="button" class="link" data-act="pick-item" data-id="${id}">${esc(s.name)}<span class="muted small" style="display:block;font-weight:400">${id}, ${esc(s.sup)}</span></button></td><td class="num">${s.max} − (${s.stock} + ${g.coming}) = <b>${g.qty}</b></td><td class="r">${u.left === null ? 'No recent use' : plural(u.left, 'day')}</td><td><input class="field num" style="width:96px" inputmode="numeric" name="q-${id}" data-price="${toPaise(s.price)}" value="${g.qty}" aria-label="Quantity to order, ${esc(s.name)}" /></td><td class="r num" data-cost="${id}">${money(g.qty * (toPaise(s.price) ?? 0))}</td></tr>` }).join('')}</tbody></table></div><p class="err" id="re-err"></p><div class="bar" style="margin-top:14px"><button class="btn primary">Create draft purchase orders</button><span class="muted small">One draft for each supplier. Cost uses the unit price on file.</span></div></form>` : '<p class="empty">Nothing needs ordering. Every item is above its low level, or enough is already on its way.</p>'}`
  },
  purchases: () => S.pos.length ? `<div class="po">${S.pos.map((p) => { const id = esc(p.id), left = p.lines.reduce((n, l) => n + l.qty - l.got, 0); return `<article class="card"><header><span>${id}</span><span class="chip ${p.status.split(' ')[0]}">${p.status}</span></header><p class="muted small">${esc(p.sup)}, ${day(p.at)}</p><ul>${p.lines.map((l) => `<li><span>${esc(sku(l.skuId)?.name || l.skuId)}</span><b class="num">${l.got ? `${l.got} of ` : ''}${l.qty}</b></li>`).join('')}</ul><p class="num">Total <b>${money(p.lines.reduce((n, l) => n + l.qty * l.price, 0))}</b></p><div class="acts">${p.status === 'Draft' ? `<button class="btn primary" data-act="po-order" data-id="${id}">Mark as ordered</button><button class="btn danger" data-act="po-cancel" data-id="${id}">Delete draft</button>` : ['Ordered', 'Part received'].includes(p.status) ? `<button class="btn primary" data-act="po-receive" data-id="${id}">Receive ${left} units</button><button class="btn quiet" data-act="po-cancel" data-id="${id}">Cancel the rest</button>` : ''}</div></article>` }).join('')}</div><p class="small muted" style="margin-top:14px">Marking an order here only changes its status in this demo. Nothing goes to a supplier.</p>` : '<p class="empty">No purchase orders. The Reorder tab suggests what to buy.</p>',
  orders: () => {
    const cancelled = S.orders.filter((o) => o.stage === 'Cancelled')
    return `<div class="bar"><p class="muted">Stock is taken off when an order is created, and put back if it is cancelled.</p></div><div class="cols">${[['New', 'To pick'], ['Packed', 'Packed'], ['Dispatched', 'Sent']].map(([st, label]) => { const l = S.orders.filter((o) => o.stage === st); return `<section class="col" aria-label="${label}"><h2>${label} <span class="muted" style="font-weight:600">${l.length}</span></h2>${l.map((o) => { const id = esc(o.id); return `<article class="card"><header><span>${esc(o.client)}</span><span class="num">${money(toPaise(o.total) ?? 0)}</span></header><p class="muted small">${id}, ${o.at ? day(o.at) : esc(o.date || '')}</p><ul>${linesOf(o).map((x) => `<li><span>${esc(sku(x.skuId)?.name || x.skuId)}</span><b class="num">${x.qty}</b></li>`).join('')}</ul><div class="acts">${st === 'New' ? `<button class="btn quiet" data-act="route" data-id="${id}" aria-pressed="${routeFor === o.id}">Show pick path</button><button class="btn primary" data-act="stage" data-s="Packed" data-id="${id}">Mark packed</button><button class="btn danger" data-act="cancel-order" data-id="${id}">Cancel</button>` : st === 'Packed' ? `<button class="btn quiet" data-act="stage" data-s="New" data-id="${id}">Back to pick</button><button class="btn primary" data-act="stage" data-s="Dispatched" data-id="${id}">Mark sent</button>` : `<button class="btn quiet" data-act="stage" data-s="Packed" data-id="${id}">Back to packed</button>`}</div></article>` }).join('') || '<p class="empty">None</p>'}</section>` }).join('')}</div>${cancelled.length ? `<p class="small muted" style="margin-top:12px">Cancelled: ${cancelled.map((o) => esc(o.id)).join(', ')}</p>` : ''}`
  },
  movements: () => `<div class="bar"><select class="field grow" id="f-item" aria-label="Item">${opts([['', 'All items'], ...S.skus.map((s) => [s.id, `${s.id}, ${s.name}`])], find.item)}</select><select class="field" id="f-type" aria-label="Kind">${opts([['', 'Every kind'], ...['Opening', 'Received', 'Pick', 'Sale', 'Returned', 'Count'].map((t) => [t, t])], find.type)}</select><div class="end"><button class="btn quiet" data-act="export-moves">Export CSV</button></div></div><div class="scroll" tabindex="0" role="region" aria-label="Movements"><table style="min-width:680px"><thead><tr><th>When</th><th>Item</th><th>Kind</th><th class="r">Change</th><th class="r">Stock after</th><th>Reference</th></tr></thead><tbody id="rows">${moveRows()}</tbody></table></div>${S.logs.length ? `<h2 style="margin:26px 0 8px;font-size:18px">Activity log</h2><ul class="hist">${S.logs.slice(0, 40).map((l) => `<li style="grid-template-columns:1fr auto"><span>${esc(l.msg)}</span><span class="muted">${esc(l.time)}</span></li>`).join('')}</ul>` : ''}`,
}
function drawView() { $('#view').innerHTML = views[tab]() }
function draw() { drawTabs(); drawMap(); drawBin(); drawView(); drawRoute() }

// ---- Forms -----------------------------------------------------------------
function itemForm(s, bin) {
  const f = (k, l, v, extra = '', cls = '') => `<div class="${cls}"><label class="lab" for="i-${k}">${l}</label><input class="field" id="i-${k}" name="${k}" value="${esc(v)}" ${extra} /></div>`, n = Math.max(600, ...S.skus.map((x) => Number(/^SKU-(\d+)$/.exec(x.id)?.[1]) || 0)) + 1
  open(s ? `Edit ${s.id}` : 'Add an item', `<form id="item" class="form2" data-id="${esc(s?.id || '')}" novalidate>${f('name', 'Name', s?.name || '', 'autocomplete="off"', 'wide')}${s ? '' : f('id', 'SKU code', `SKU-${n}`, 'maxlength="24"')}<div><label class="lab" for="i-cat">Category</label><select class="field" id="i-cat" name="cat">${opts([...new Set([...cats, s?.cat].filter(Boolean))].map((c) => [c, c]), s?.cat)}</select></div>${f('bin', 'Bin, A-01 to F-16', s ? s.bin : bin || freeBin(), 'maxlength="5"')}${s ? '' : f('stock', 'In stock now', 40, 'inputmode="numeric"')}${f('min', 'Low level', s?.min ?? 15, 'inputmode="numeric"')}${f('max', 'Full level', s?.max ?? 60, 'inputmode="numeric"')}${f('price', 'Unit price, ₹', s?.price ?? '', 'inputmode="decimal"')}${f('sup', 'Supplier', s?.sup || '', 'list="sups"', 'wide')}<datalist id="sups">${[...new Set(S.skus.map((x) => x.sup))].map((x) => `<option value="${esc(x)}"></option>`).join('')}</datalist><p class="err wide" id="i-err" role="alert"></p><button class="btn primary wide">${s ? 'Save changes' : 'Add item'}</button></form>`)
}
const freeBin = () => { for (const a of aislesOf(S.skus)) for (let i = 1; i <= SLOTS; i++) { const id = `${a}-${String(i).padStart(2, '0')}`; if (!inBin(id).length) return id } return '' }
function saveItem(form) {
  const v = Object.fromEntries(new FormData(form)), old = form.dataset.id ? sku(form.dataset.id) : null, err = $('#i-err'), int = (x) => (/^\d{1,7}$/.test(String(x).trim()) ? Number(x) : null)
  const bin = parseBin(v.bin), min = int(v.min), max = int(v.max), stock = old ? old.stock : int(v.stock), price = toPaise(v.price), id = old ? old.id : v.id.trim().toUpperCase()
  const fail = (k, m) => { err.textContent = m; $$('[aria-invalid]', form).forEach((x) => x.removeAttribute('aria-invalid')); const el = $(`#i-${k}`); el?.setAttribute('aria-invalid', 'true'); el?.focus() }
  if (!v.name.trim()) return fail('name', 'Enter a name.')
  if (!goodCode(id)) return fail('id', 'Use up to 24 letters, numbers and - . _ / for the SKU code.')
  if (!old && sku(id)) return fail('id', `${id} is already in use.`)
  if (!bin) return fail('bin', 'Use a bin from A-01 to F-16.')
  if (inBin(bin.id).some((x) => x.id !== id)) return fail('bin', `${bin.id} already holds ${inBin(bin.id)[0].name}. ${freeBin()} is free.`)
  if (stock === null) return fail('stock', 'Enter a whole number for stock.')
  if (min === null) return fail('min', 'Enter a whole number for the low level.')
  if (max === null || max <= min) return fail('max', 'The full level must be a whole number above the low level.')
  if (price === null) return fail('price', 'Enter a price in rupees.')
  const body = { name: v.name.trim(), cat: v.cat, bin: bin.id, min, max, price: price / 100, sup: v.sup.trim() || 'General supplier' }
  if (attempt(old ? `Updated ${id}` : `Added ${body.name} to ${bin.id}`, (T) => { if (old) Object.assign(T.skus.find((x) => x.id === id), body); else { T.skus.unshift({ id, stock: 0, ...body }); move(T, id, 'Opening', stock, 'Added') } }, err)) { dialog.close(); pick(bin.id) }
}
function qtyForm(s, type) {
  const word = { Received: ['Receive', 'How many came in?', ''], Pick: ['Pick', 'How many were taken?', ''], Count: ['Count', 'How many are really there?', s.stock] }[type]
  open(`${word[0]} ${s.name}`, `<form id="qty" data-id="${esc(s.id)}" data-t="${type}" novalidate><p class="muted" style="margin-bottom:12px">${s.stock} in ${esc(s.bin || 'stock')} now.</p><label class="lab" for="q-n">${word[1]}</label><input class="field" id="q-n" inputmode="numeric" value="${word[2]}" autocomplete="off" /><label class="lab" for="q-note" style="margin-top:12px">Note (optional)</label><input class="field" id="q-note" maxlength="80" /><p class="err" id="q-err" role="alert"></p><button class="btn primary" style="width:100%;margin-top:16px">${{ Received: 'Add to stock', Pick: 'Take from stock', Count: 'Save count' }[type]}</button></form>`); $('#q-n').focus(); $('#q-n').select()
}
let olines = []
function orderForm(first = true) {
  if (first) olines = [{ skuId: (sku(shownItem) || inBin(chosen)[0] || S.skus[0])?.id, qty: 1 }]
  const keep = $('#o-client')?.value || ''
  if (!S.skus.length) return toast('Add an item first.')
  open('New order', `<form id="order" novalidate><label class="lab" for="o-client">Customer</label><input class="field" id="o-client" autocomplete="off" value="${esc(keep)}" /><p class="lab" style="margin-top:14px">Items</p>${olines.map((l, i) => `<div class="oline"><select class="field" data-o="${i}" data-k="skuId" aria-label="Item ${i + 1}">${opts(S.skus.map((s) => [s.id, `${s.name} (${s.stock} in stock)`]), l.skuId)}</select><input class="field" inputmode="numeric" data-o="${i}" data-k="qty" value="${esc(l.qty)}" aria-label="Quantity ${i + 1}" /><button type="button" class="btn text" data-act="o-drop" data-i="${i}" aria-label="Remove item ${i + 1}" ${olines.length < 2 ? 'disabled' : ''}>✕</button></div>`).join('')}<button type="button" class="btn text" data-act="o-add">+ Add another item</button><p id="o-total" class="num" style="margin-top:8px"></p><p class="err" id="o-err" role="alert"></p><button class="btn primary" style="width:100%;margin-top:14px">Create order</button></form>`); orderTotal()
}
const orderTotal = () => { const t = olines.reduce((n, l) => n + (/^\d+$/.test(l.qty) ? Number(l.qty) : 0) * (toPaise(sku(l.skuId)?.price) ?? 0), 0); $('#o-total').innerHTML = `Total <b>${money(t)}</b>` }
const label = (s) => `<div class="label"><strong>${esc(s.id)}</strong>${qrSvg(s.id)}<span>${esc(s.name)}<br /><b>${esc(s.bin || '')}</b></span>${barcodeSvg(s.id)}</div>`
const printLabels = (list) => { $('#print').innerHTML = list.map(label).join(''); print() }
let plan = null
function importForm(text) {
  if (text === undefined) return open('Import stock from CSV', `<label class="drop"><strong>Choose a CSV file</strong><span class="muted small">It is read in your browser and goes nowhere else.</span><input class="sr" type="file" id="csv" accept=".csv,.txt,text/csv" /></label><p class="small muted" style="margin:12px 0">The first row needs headings: SKU, Name and Stock. Category, Low level, Full level, Price, Bin and Supplier are optional. Rows with a SKU you already have update it.</p><p class="err" id="im-err" role="alert"></p><button class="btn quiet" data-act="import-sample">Try a sample file</button>`)
  const rows = parseCsv(text), fail = (m) => { $('#im-err').textContent = m }
  if (rows.length < 2) return fail('The file needs a heading row and at least one item.')
  if (rows.length > 1001) return fail('This demo takes up to 1,000 rows at a time.')
  const p = planImport(rows, S); if (p.missing.length) return fail(`Heading not found: ${p.missing.map((m) => ({ id: 'SKU', name: 'Name', stock: 'Stock' })[m]).join(', ')}.`)
  plan = p.rows; const good = plan.filter((r) => !r.bad.length), bad = plan.filter((r) => r.bad.length)
  open('Check the rows', `<p><b>${plural(good.filter((r) => !r.old).length, 'new item')}</b>, <b>${plural(good.filter((r) => r.old).length, 'update')}</b>${bad.length ? `, <span class="bad"><b>${plural(bad.length, 'row')}</b> with problems, left out</span>` : ''}</p><div class="scroll" tabindex="0" role="region" aria-label="Rows" style="max-height:46vh;overflow:auto;margin:12px 0"><table style="min-width:600px"><thead><tr><th>Line</th><th>Item</th><th>Bin</th><th class="r">Stock</th><th>What happens</th></tr></thead><tbody>${[...bad, ...good].map((r) => `<tr><td>${r.line}</td><td><b>${esc(r.item.name)}</b><div class="muted small">${esc(r.item.id)}</div></td><td>${esc(r.item.bin)}</td><td class="r num">${r.old ? `${r.old.stock} to ` : ''}${r.item.stock}</td><td>${r.bad.length ? `<span class="bad">${esc(r.bad.join('. '))}</span>` : r.old ? 'Updates this item' : '<span class="good">New item</span>'}</td></tr>`).join('')}</tbody></table></div><div class="bar"><button class="btn primary" data-act="import-go" ${good.length ? '' : 'disabled'}>Import ${plural(good.length, 'row')}</button><button class="btn quiet" data-act="import">Use another file</button></div>`, true)
}
const sampleCsv = 'SKU,Name,Category,Stock,Low level,Full level,Price,Bin,Supplier\nSKU-209,Industrial Temp Sensor,Hardware,40,15,60,"2,800",B-04,Jaipur Industrial Supply\nSKU-710,Smart Plug 16A,Electronics,55,20,80,649.50,A-06,Bhiwadi Tech Lighting\nSKU-711,"Label Roll, 100 x 50",Packaging,30,10,40,210,C-09,PinkCity Packagers\nSKU-712,Door Contact,Electronics,many,5,20,390,A-07,Bhiwadi Tech Lighting\nSKU-713,Wall Plug Pack,Accessories,80,20,100,55,D-03,Apex Hardware Co.'.replace('Low level', 'Min').replace('Full level', 'Max')

// ---- Events ----------------------------------------------------------------
const acts = {
  undo, hush: () => { $('#toast').innerHTML = '' }, close: () => dialog.close(), 'pick-bin': (d) => { pick(d.b); if (!view3d) $(`.cell[data-b="${d.b}"]`)?.focus() },
  'pick-item': (d) => { const s = sku(d.id); pick(parseBin(s.bin)?.id || chosen, s.id); $('.floor').scrollIntoView({ block: 'start' }) },
  view: (d) => { view3d = d.v === '3d'; if (!view3d) { room?.dispose(); room = null; $('#room').classList.remove('live') } drawMap(); if (view3d) startRoom() }, turn: (d) => room?.turn(Number(d.by)),
  add: (d) => itemForm(null, d.b), edit: (d) => itemForm(sku(d.id)), qty: (d) => qtyForm(sku(d.id), d.t), quick: (d) => { const n = Number(d.n); attempt(`${n > 0 ? 'Added' : 'Took'} ${Math.abs(n)} of ${d.id}`, (T) => move(T, d.id, n > 0 ? 'Received' : 'Pick', n, 'Quick change')); $(`[data-act=quick][data-n="${n}"]`)?.focus() },
  remove: (d) => { const used = S.orders.some((o) => o.stage === 'New' && linesOf(o).some((l) => l.skuId === d.id)); if (used) return toast('This item is in an order that still has to be picked.'); shownItem = null; attempt(`Removed ${d.id}`, (T) => { T.skus = T.skus.filter((s) => s.id !== d.id) }) },
  label: (d) => { const s = sku(d.id); open(`Label for ${s.id}`, `${label(s)}<p class="small muted" style="margin:12px 0">Both codes hold ${esc(s.id)}. Scan one into the box at the top of the page to jump to this bin.</p><button class="btn primary" data-act="print-label" data-id="${esc(s.id)}" style="width:100%">Print label</button>`) }, 'print-label': (d) => printLabels([sku(d.id)]), labels: () => printLabels(S.skus),
  'new-order': () => orderForm(), 'o-add': () => { olines.push({ skuId: S.skus.find((s) => !olines.some((l) => l.skuId === s.id))?.id || S.skus[0].id, qty: 1 }); orderForm(false); $(`[data-o="${olines.length - 1}"]`).focus() }, 'o-drop': (d) => { olines.splice(Number(d.i), 1); orderForm(false) },
  stage: (d) => { if (routeFor === d.id) routeFor = null; attempt(`${d.id}: ${{ New: 'back to pick', Packed: 'packed', Dispatched: 'marked as sent' }[d.s]}`, (T) => { T.orders.find((o) => o.id === d.id).stage = d.s }) }, 'cancel-order': (d) => { if (routeFor === d.id) routeFor = null; attempt(`Cancelled ${d.id}. Its stock is back in the bins.`, (T) => cancelOrder(T, d.id)) },
  route: (d) => { routeFor = routeFor === d.id ? null : d.id; drawRoute(); drawMap(); drawView(); if (routeFor) $('.floor').scrollIntoView({ block: 'start' }) }, 'route-off': () => { routeFor = null; drawRoute(); drawMap(); drawView() },
  'po-order': (d) => attempt(`${d.id} marked as ordered in this demo`, (T) => { T.pos.find((p) => p.id === d.id).status = 'Ordered' }),
  'po-cancel': (d) => attempt(`${d.id} closed`, (T) => { const p = T.pos.find((x) => x.id === d.id); if (p.status === 'Draft') T.pos = T.pos.filter((x) => x !== p); else p.status = 'Cancelled' }),
  'po-receive': (d) => { const p = S.pos.find((x) => x.id === d.id); open(`Receive ${p.id}`, `<form id="receive" data-id="${esc(p.id)}" novalidate><p class="muted" style="margin-bottom:12px">Change a number if only part of it came.</p>${p.lines.map((l, i) => `<div class="oline" style="grid-template-columns:1fr 100px;align-items:center"><label for="rc-${i}">${esc(sku(l.skuId)?.name || l.skuId)}<span class="muted small" style="display:block">${l.qty - l.got} still to come</span></label><input class="field num" id="rc-${i}" inputmode="numeric" value="${l.qty - l.got}" ${sku(l.skuId) ? '' : 'disabled'} /></div>`).join('')}<p class="err" id="rc-err" role="alert"></p><button class="btn primary" style="width:100%;margin-top:12px">Add to stock</button></form>`) },
  export: () => download('stock.csv', [['SKU', 'Name', 'Category', 'Stock', 'MinThreshold', 'Max', 'UnitPriceINR', 'Bin', 'Supplier'], ...S.skus.map((s) => [s.id, s.name, s.cat, s.stock, s.min, s.max, s.price, s.bin, s.sup])]),
  'export-moves': () => download('movements.csv', [['When', 'SKU', 'Kind', 'Change', 'StockAfter', 'Reference', 'Note'], ...S.moves.map((m) => [m.at, m.sku, m.type, m.qty, m.after, m.ref || '', m.note || ''])]),
  import: () => importForm(), 'import-sample': () => importForm(sampleCsv),
  'import-go': () => { const good = plan.filter((r) => !r.bad.length); if (attempt(`Imported ${plural(good.length, 'row')}`, (T) => good.forEach(({ item }) => { const { stock, ...rest } = item, s = T.skus.find((x) => x.id === item.id); if (s) { Object.assign(s, rest); if (stock !== s.stock) move(T, s.id, 'Count', stock - s.stock, 'From CSV') } else { T.skus.push({ ...rest, stock: 0 }); move(T, item.id, 'Opening', stock, 'From CSV') } }))) dialog.close() },
  reset: () => { routeFor = null; shownItem = null; attempt('Sample data restored', (T) => { const n = samples(); for (const k of Object.keys(n)) T[k] = n[k] }) },
}
addEventListener('click', (e) => { const b = e.target.closest?.('[data-act]'); if (b && !b.disabled && acts[b.dataset.act]) acts[b.dataset.act](b.dataset) })
addEventListener('input', (e) => {
  const t = e.target
  if (t.id === 'f-q') { find.q = t.value; $('#rows').innerHTML = stockRows() }
  if (t.dataset.o) { olines[t.dataset.o][t.dataset.k] = t.value; orderTotal() }
  if (t.name?.startsWith('q-')) { const c = $(`[data-cost="${CSS.escape(t.name.slice(2))}"]`); c.textContent = /^\d+$/.test(t.value) ? money(Number(t.value) * Number(t.dataset.price)) : '' }
})
addEventListener('change', async (e) => {
  const t = e.target
  if (t.id === 'f-cat' || t.id === 'f-only') { find[t.id.slice(2)] = t.value; $('#rows').innerHTML = stockRows() }
  if (t.id === 'f-item' || t.id === 'f-type') { find[t.id.slice(2)] = t.value; $('#rows').innerHTML = moveRows() }
  if (t.id === 'csv' && t.files[0]) { if (t.files[0].size > 2e6) $('#im-err').textContent = 'This demo takes files up to 2 MB.'; else importForm(await t.files[0].text()) }
})
addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target, fid = f.getAttribute('id')
  if (fid === 'scan') { const q = $('#scan-in').value.trim(), b = parseBin(q), s = S.skus.find((x) => x.id.toLowerCase() === q.toLowerCase()) || (!b && q && S.skus.find((x) => x.name.toLowerCase().includes(q.toLowerCase()))); if (s) acts['pick-item']({ id: s.id }); else if (b && aislesOf(S.skus).includes(b.aisle)) pick(b.id); else if (q) return toast(`Nothing found for "${q}".`); $('#scan-in').value = '' }
  if (fid === 'item') saveItem(f)
  if (fid === 'qty') { const s = sku(f.dataset.id), n = $('#q-n').value.trim(), err = $('#q-err'); if (!/^\d{1,7}$/.test(n) || (f.dataset.t !== 'Count' && Number(n) === 0)) { err.textContent = f.dataset.t === 'Count' ? 'Enter a whole number.' : 'Enter a whole number above zero.'; $('#q-n').focus(); return }
    const t = f.dataset.t, d = t === 'Received' ? Number(n) : t === 'Pick' ? -Number(n) : Number(n) - s.stock; if (t === 'Count' && d === 0) { dialog.close(); return toast('The count matches. Nothing changed.') }
    if (attempt(`${{ Received: 'Received', Pick: 'Picked', Count: 'Count changed by' }[t]} ${t === 'Count' ? d : n} of ${s.name}`, (T) => move(T, s.id, t, d, $('#q-note').value.trim()), err)) dialog.close() }
  if (fid === 'order') { const err = $('#o-err'), client = $('#o-client').value.trim(); if (!client) { err.textContent = 'Enter the customer.'; $('#o-client').focus(); return } if (olines.some((l) => !/^[1-9]\d{0,6}$/.test(String(l.qty).trim()))) { err.textContent = 'Each quantity must be a whole number above zero.'; return }
    if (attempt('', (T) => `Created ${placeOrder(T, client, olines.map((l) => ({ skuId: l.skuId, qty: Number(l.qty) })))} for ${client}`, err)) { dialog.close(); location.hash = '#/orders' } }
  if (fid === 'reorder') { const on = $$('[name=on]:checked', f).map((x) => x.value), picks = on.map((id) => ({ skuId: id, qty: $(`[name="q-${CSS.escape(id)}"]`, f).value.trim() })), err = $('#re-err'); if (!on.length) { err.textContent = 'Choose at least one item.'; return } if (picks.some((p) => !/^[1-9]\d{0,6}$/.test(p.qty))) { err.textContent = 'Each quantity must be a whole number above zero.'; return }
    if (attempt('', (T) => `Created ${draftPos(T, picks.map((p) => ({ ...p, qty: Number(p.qty) }))).join(', ')}`, err)) location.hash = '#/purchases' }
  if (fid === 'receive') { const p = S.pos.find((x) => x.id === f.dataset.id), got = p.lines.map((_, i) => { const x = $(`#rc-${i}`); return x.disabled ? 0 : /^\d+$/.test(x.value.trim()) ? Number(x.value) : NaN }); if (attempt('', (T) => `Received ${plural(receive(T, p.id, got), 'unit')} from ${p.id}`, $('#rc-err'))) dialog.close() }
})
addEventListener('keydown', (e) => {
  const typing = e.target.matches?.('input, select, textarea')
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !typing) { e.preventDefault(); undo() }
  if (e.key === '/' && !typing && !dialog.open) { e.preventDefault(); $('#scan-in').focus() }
  if (e.target.id === 'room' || e.target.classList?.contains('cell')) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!step) return
    e.preventDefault(); const b = parseBin(chosen), aisles = aislesOf(S.skus); let a = aisles.indexOf(b.aisle), col = (b.slot - 1) % 8, row = b.slot > 8 ? 1 : 0
    col += step[0]; if (col < 0 || col > 7) col = Math.max(0, Math.min(7, col)); row += step[1]; if (row > 1 && a > 0) { a--; row = 0 } else if (row < 0 && a < aisles.length - 1) { a++; row = 1 } row = Math.max(0, Math.min(1, row))
    chosen = `${aisles[a]}-${String(row * 8 + col + 1).padStart(2, '0')}`; shownItem = null; drawMap(); drawBin(); if (!view3d) $(`.cell[data-b="${chosen}"]`)?.focus()
  }
})
function route() { const h = location.hash.replace(/^#\/?/, ''); tab = views[h] ? h : 'stock'; drawTabs(); drawView() }
addEventListener('hashchange', () => { route(); if ($('.work').getBoundingClientRect().top < 0) $('.work').scrollIntoView() })
save(); tab = views[location.hash.slice(2)] ? location.hash.slice(2) : 'stock'; draw()
window.requestIdleCallback ? requestIdleCallback(startRoom, { timeout: 1200 }) : setTimeout(startRoom, 300)
