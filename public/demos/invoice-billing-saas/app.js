import { calc, checkDigit, gstSummary, goodNumber, inWords, iso, money, nextId, nice, pct, plusDays, readGstin, rule46, standing, stateList, states, taxKind, toBp, toMilli, toPaise, upgrade } from './gst.js'

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const main = $('#main'), today = () => iso(new Date()), uid = () => Math.random().toString(36).slice(2, 9)
const plural = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`

// ---- Sample data. The PAN part of every GSTIN uses serial 0000, which is never issued, so none can belong to a real business.
const gstin = (first14) => first14 + checkDigit(first14)
const sampleSeller = { name: 'blinkbuild.studio (demo seller)', address: 'Sample address. Change it in Seller details.', state: '08', gstin: gstin('08AAAAA0000A1Z'), terms: 'Please pay by the due date and quote the invoice number.' }
const line = (desc, hsn, qty, unit, rate, gst = 18) => ({ desc, hsn, qty, unit, rate, gst })
function samples() {
  const doc = (id, client, code, pos, address, ago, dueIn, items, o = {}) => ({ v: 2, type: 'invoice', id, client, gstin: code, pos, address, date: plusDays(-ago), due: plusDays(dueIn), discount: 0, items, payments: [], ...o })
  return [
    doc('QT-2026-001', 'Rajasthan Solar Tech Pvt Ltd', gstin('08AABCR0000A1Z'), '08', 'Sample address, Jaipur, Rajasthan', 2, 13, [line('Custom web application, first stage', '998314', 1, '', 40000), line('Cloud hosting and database setup', '998315', 1, '', 8000)], { type: 'quote' }),
    doc('INV-2026-105', 'Walk-in customer', '', '08', '', 1, 14, [line('Exercise notebooks, 200 pages', '4820', 24, 'NOS', 62.5, 0), line('LED desk light', '9405', 2, 'NOS', 849.99)]),
    doc('INV-2026-104', 'Seaview Guest House', '', '30', 'Sample address, Panaji, Goa', 8, 7, [line('LED panel light, 40 W', '9405', 72, 'NOS', 1450)]),
    doc('INV-2026-103', 'Jaipur Craft Exports', gstin('08AADCJ0000A1Z'), '08', 'Sample address, Jaipur, Rajasthan', 38, -23, [line('Digital marketing, monthly', '998361', 1, '', 28000)]),
    doc('INV-2026-102', 'Vertex Logistics Pvt Ltd', gstin('27AABCV0000A1Z'), '27', 'Sample address, Pune, Maharashtra', 21, -6, [line('CRM pipeline module', '998314', 1, '', 65000), line('Messaging integration', '998314', 1, '', 20000)], { discount: 5, payments: [{ id: 'p1', date: plusDays(-9), amount: 4000000, mode: 'Bank transfer', note: 'First part' }] }),
    doc('INV-2026-101', 'Kiran Healthcare Clinic', gstin('08AAACK0000A1Z'), '08', 'Sample address, Jaipur, Rajasthan', 30, -15, [line('Website redesign', '998314', 1, '', 35000), line('Local search setup', '998361', 1, '', 10000)], { payments: [{ id: 'p0', date: plusDays(-17), amount: 5310000, mode: 'UPI', note: '' }] }),
  ]
}
// The first version of this demo used made-up GSTINs that fail the check. Swap those three for valid samples.
const oldCodes = { '08AAACK1234F1Z5': gstin('08AAACK0000A1Z'), '27AABCV8901K1Z2': gstin('27AABCV0000A1Z'), '08AADCJ5521L1Z9': gstin('08AADCJ0000A1Z') }

// ---- Storage. 'bc_invoices' is the key the first version used, so nobody loses saved work.
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage off: the demo still works until the tab closes */ } }
let seller = { ...sampleSeller, ...read('bc_seller', {}) }
let docs = read('bc_invoices', null)
docs = Array.isArray(docs) ? docs.filter((d) => d && d.id && Array.isArray(d.items)).map((d) => upgrade({ ...d, gstin: oldCodes[d.gstin] || d.gstin }, seller.state)) : samples()
let past = []
const persist = () => {
  // status and taxType are written too, so the saved shape still reads the way it always did.
  write('bc_invoices', docs.map((d) => { const s = at(d); return { ...d, status: d.type === 'quote' ? s.status : s.balance === 0 ? 'Paid' : s.status === 'Overdue' ? 'Overdue' : 'Pending', taxType: s.kind } }))
}
const at = (d) => standing(d, seller.state, today())
const find = (id) => docs.find((d) => d.id === id)
function change(message, fn) { past.push(JSON.stringify({ docs, seller })); if (past.length > 40) past.shift(); fn(); persist(); write('bc_seller', seller); toast(message, true) }
function undo() { const p = past.pop(); if (!p) return; ({ docs, seller } = JSON.parse(p)); persist(); write('bc_seller', seller); toast('Undone'); route() }

let tt
function toast(msg, canUndo) {
  const html = `<div class="toast"><span>${esc(msg)}</span>${canUndo ? '<button data-act="undo">Undo</button>' : ''}<button data-act="hush" aria-label="Dismiss message">✕</button></div>`
  $('#toast').innerHTML = html; clearTimeout(tt); tt = setTimeout(() => { $('#toast').innerHTML = '' }, 7000)
}
const dialog = $('#dialog')
function openDialog(title, html) { dialog.setAttribute('aria-label', title); dialog.innerHTML = `<div class="d-head"><h2>${esc(title)}</h2><button data-act="close" aria-label="Close">✕</button></div>${html}`; if (!dialog.open) dialog.showModal() }
dialog.addEventListener('pointerdown', (e) => { if (e.target === dialog) dialog.close() })

// ---- Shared pieces
const chip = (s) => `<span class="chip ${s.split(' ')[0]}">${s}</span>`
const options = (list, now) => list.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(now ?? '') ? 'selected' : ''}>${esc(l)}</option>`).join('')
const stateOptions = (now) => options([['', 'Choose a state'], ...stateList.map(([c, n]) => [c, `${n} (${c})`])], now)
const place = (c) => (c ? `${states[c]} (${c})` : 'Not set')
function csv(name, rows) {
  const cell = (c) => { let s = String(c ?? ''); if (typeof c === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  const url = URL.createObjectURL(new Blob(['\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  Object.assign(document.createElement('a'), { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 2000); toast(`Downloaded ${name}`)
}
const rs = (p) => (p / 100).toFixed(2)

// ---- The printed page -----------------------------------------------------
function sheet(d, copy = '') {
  const c = at(d), quote = d.type === 'quote', g = readGstin(d.gstin), half = c.kind === 'CGST+UTGST' ? 'UTGST' : 'SGST', reg = readGstin(seller.gstin)
  const unit = (n) => money(toPaise(n) ?? 0)
  return `<article class="sheet" aria-label="${quote ? 'Quotation' : 'Tax invoice'} ${esc(d.id)}">
    ${d.cancelled ? '<div class="stamp">Cancelled</div>' : ''}
    <div class="s-head"><div class="s-id"><img src="../../logo-512.png" alt="blinkbuild.studio" /><div><strong>${esc(seller.name)}</strong><div class="pre">${esc(seller.address)}</div><div>${place(seller.state)}</div><div>GSTIN ${esc(seller.gstin || 'not set')}${reg.ok ? '' : ' (check this)'}</div></div></div>
      <div class="s-meta"><h2>${quote ? 'Quotation' : 'Tax invoice'}</h2>${copy && !quote ? `<div class="small">${esc(copy)}</div>` : ''}<table><tr><td>Number</td><td><b>${esc(d.id)}</b></td></tr><tr><td>Date</td><td>${nice(d.date)}</td></tr><tr><td>${quote ? 'Valid until' : 'Due'}</td><td>${nice(d.due) || 'On receipt'}</td></tr></table></div></div>
    <div class="s-to"><div><h3>${quote ? 'Prepared for' : 'Billed to'}</h3><strong>${esc(d.client)}</strong><div class="pre">${esc(d.address)}</div><div>${d.gstin ? `GSTIN ${esc(d.gstin)}${g.ok ? '' : ' (check this)'}` : 'Not registered for GST'}</div></div>
      <div><h3>Place of supply</h3><div>${place(d.pos)}</div>${d.shipTo ? `<h3 style="margin-top:8px">Delivered to</h3><div class="pre">${esc(d.shipTo)}</div>` : ''}<h3 style="margin-top:8px">Tax payable on reverse charge</h3><div>${d.reverse ? 'Yes' : 'No'}</div></div></div>
    <table class="s-items"><thead><tr><th>#</th><th>Description</th><th>HSN/SAC</th><th class="r">Qty</th><th class="r">Rate</th>${c.off ? '<th class="r">Discount</th>' : ''}<th class="r">Taxable</th><th class="r">GST</th><th class="r">Tax</th></tr></thead><tbody>
      ${d.items.map((it, i) => { const l = c.lines[i]; return `<tr><td>${i + 1}</td><td style="white-space:pre-line">${esc(it.desc)}</td><td>${esc(it.hsn || '')}</td><td class="r">${esc(it.qty)} ${esc(it.unit || '')}</td><td class="r">${unit(it.rate)}</td>${c.off ? `<td class="r">${money(l.off)}</td>` : ''}<td class="r">${money(l.taxable)}</td><td class="r">${pct(l.bp)}</td><td class="r">${money(l.tax)}</td></tr>` }).join('')}
    </tbody></table>
    <div class="s-sum"><div><h3>Amount in words</h3><b>${inWords(c.total)}</b>
        <table class="s-rates"><tr><th>GST rate</th><th>Taxable</th>${c.inter ? '<th>IGST</th>' : `<th>CGST</th><th>${half}</th>`}</tr>${c.rates.map((r) => `<tr><td>${pct(r.bp)}</td><td>${money(r.taxable)}</td>${c.inter ? `<td>${money(r.igst)}</td>` : `<td>${pct(r.bp / 2)}: ${money(r.cgst)}</td><td>${pct(r.bp / 2)}: ${money(r.sgst)}</td>`}</tr>`).join('')}</table></div>
      <table><tr><td>Total before discount</td><td>${money(c.gross)}</td></tr>${c.off ? `<tr><td>Discount ${pct(toBp(d.discount))}</td><td>${money(-c.off)}</td></tr><tr><td>Taxable value</td><td>${money(c.taxable)}</td></tr>` : ''}
        ${c.inter ? `<tr><td>IGST</td><td>${money(c.igst)}</td></tr>` : `<tr><td>CGST</td><td>${money(c.cgst)}</td></tr><tr><td>${half}</td><td>${money(c.sgst)}</td></tr>`}${d.reverse ? `<tr><td>Tax paid by the buyer</td><td>${money(-c.tax)}</td></tr>` : ''}${c.round ? `<tr><td>Round off</td><td>${money(c.round)}</td></tr>` : ''}
        <tr class="grand"><td>Total</td><td>${money(c.total)}</td></tr>${!quote && c.paid ? `<tr><td>Received</td><td>${money(-c.paid)}</td></tr><tr><td><b>Balance due</b></td><td><b>${money(c.balance)}</b></td></tr>` : ''}</table></div>
    <div class="s-foot"><div><h3>${quote ? 'Notes' : 'Terms'}</h3><div class="pre">${esc(d.notes ?? seller.terms)}</div></div><div class="sign">For ${esc(seller.name)}<i></i>Authorised signatory</div></div>
    <p class="sample">Sample document from a blinkbuild.studio demo. Not a real ${quote ? 'offer' : 'bill'}, and not valid for tax.</p></article>`
}
let fitter
function fit() {
  const box = $('.fit'), page = box && $('.sheet', box)
  fitter?.disconnect()
  if (!page) return
  const go = () => { page.style.zoom = Math.min(1, box.clientWidth / 794) }
  go(); fitter = new ResizeObserver(go); fitter.observe(box)
}

// ---- Documents ------------------------------------------------------------
const look = { q: '', status: '' }
const openId = () => { const id = decodeURIComponent(location.hash.split('/')[2] || ''); return find(id)?.id || (innerWidth > 960 ? docs[0]?.id : undefined) }
let copyName = 'Original for recipient'
function docList(current) {
  const q = look.q.trim().toLowerCase()
  const rows = docs.map((d) => ({ d, s: at(d) })).filter(({ d, s }) => (!look.status || s.status === look.status || (look.status === 'Unpaid' && ['Part paid', 'Overdue'].includes(s.status)) || (look.status === 'Quotations' && d.type === 'quote')) && (!q || `${d.id} ${d.client} ${d.gstin}`.toLowerCase().includes(q)))
  return rows.map(({ d, s }) => `<li><a href="#/doc/${encodeURIComponent(d.id)}" ${d.id === current ? 'aria-current="true"' : ''}><strong>${esc(d.client)}</strong><b class="num r">${money(d.type === 'quote' || !s.balance ? s.total : s.balance, false)}</b><span class="muted small">${esc(d.id)}, ${nice(d.date)}</span><span class="r">${chip(s.status)}</span></a></li>`).join('') || `<li class="empty">${docs.length ? 'Nothing matches.' : 'No documents yet.'}</li>`
}
function aging() {
  const b = [['Not due yet', '#c9cffb', 0], ['Up to 30 days late', '#7cb9f8', 0], ['31 to 60 days', '#2b97f3', 0], ['Over 60 days', '#ffffff', 0]]
  docs.forEach((d) => { const s = at(d); if (d.type === 'quote' || d.cancelled || !s.balance) return; b[s.lateDays === 0 ? 0 : s.lateDays <= 30 ? 1 : s.lateDays <= 60 ? 2 : 3][2] += s.balance })
  return b
}
function strip() {
  const b = aging(), owed = b.reduce((n, x) => n + x[2], 0), late = owed - b[0][2]
  return `<dl class="money-strip"><dt>Waiting to be paid</dt><dd class="big num">${money(owed, false)}</dd><dd class="small" style="color:#c7d2f7">${late ? `${money(late, false)} is late` : 'Nothing is late'}</dd>
    <div class="stage" data-object="billing" aria-hidden="true"><img src="../../images/3d/billing.webp" alt="" width="800" height="720" /></div>
    <dd>${owed ? `<div class="age" aria-hidden="true">${b.filter((x) => x[2]).map(([, c, v]) => `<i style="background:${c};flex:${v}"></i>`).join('')}</div>` : ''}<ul class="age-key">${b.map(([l, c, v]) => `<li><i style="background:${c}"></i>${l}<b class="num">${money(v, false)}</b></li>`).join('')}</ul></dd></dl>`
}
function viewDocs(id) {
  const d = find(id) || (id ? null : docs[0]), reading = !!id && !!d
  main.innerHTML = `<h1 class="sr">Documents</h1><div class="desk ${reading ? 'reading' : ''}">
    <section class="list" aria-label="All documents">${strip()}
      <div class="finder"><input id="q" class="field" type="search" placeholder="Number, buyer or GSTIN" aria-label="Search documents" value="${esc(look.q)}" /><select id="fs" class="field" aria-label="Show">${options([['', 'Everything'], ['Unpaid', 'Unpaid'], ['Overdue', 'Overdue'], ['Paid', 'Paid'], ['Quotations', 'Quotations'], ['Cancelled', 'Cancelled']], look.status)}</select></div>
      <ul class="docs" id="docs">${docList(d?.id)}</ul>
      <div class="side-row" style="margin-top:10px"><button class="btn text" data-act="export">Export list as CSV</button><button class="btn text" data-act="reset">Restore samples</button></div></section>
    <section class="reader" aria-label="Selected document">${d ? reader(d) : `<div class="panel empty"><p>${id ? 'That document is not here any more.' : 'Create your first invoice.'}</p><p style="margin-top:12px"><a class="btn primary" href="#/new">New invoice</a></p></div>`}</section></div>`
  fit(); object3d()
  const now = $('[aria-current]', $('#docs')); if (now && innerWidth > 960) now.scrollIntoView({ block: 'nearest' })
}
function reader(d) {
  const s = at(d), quote = d.type === 'quote', id = esc(d.id)
  return `<div class="act no-print"><a class="btn text back" href="#/docs">← All documents</a>
      <button class="btn primary" data-act="print">Print or save as PDF</button>
      ${quote ? (d.invoiceId ? `<a class="btn quiet" href="#/doc/${encodeURIComponent(d.invoiceId)}">Open ${esc(d.invoiceId)}</a>` : `<button class="btn quiet" data-act="convert" data-id="${id}">Turn into invoice</button>`) : ''}
      ${!quote && s.balance && !d.cancelled ? `<button class="btn quiet" data-act="remind" data-id="${id}">Write a reminder</button>` : ''}
      ${d.cancelled ? '' : `<a class="btn quiet" href="#/edit/${encodeURIComponent(d.id)}">Edit</a>`}<button class="btn quiet" data-act="copy-doc" data-id="${id}">Duplicate</button>
      ${quote ? '' : `<button class="btn text" data-act="cancel-doc" data-id="${id}">${d.cancelled ? 'Restore' : 'Cancel'}</button>`}<button class="btn danger" data-act="delete" data-id="${id}">Delete</button>
      ${quote ? '' : `<label class="small muted" style="margin-left:auto">Copy <select class="field" id="copy" style="display:inline-block;width:auto;font-size:14px">${options(['Original for recipient', 'Duplicate for transporter', 'Duplicate for supplier', 'Triplicate for supplier'].map((x) => [x, x]), copyName)}</select></label>`}</div>
    ${quote || d.cancelled ? '' : `<div class="panel pay no-print"><div class="small muted">Total<b class="num">${money(s.total)}</b></div><div class="small muted">Received<b class="num">${money(s.paid)}</b></div><div class="small muted">Balance<b class="num ${s.status === 'Overdue' ? 'bad' : ''}">${money(s.balance)}</b></div>
      ${s.balance ? `<button class="btn primary" style="justify-self:end" data-act="pay" data-id="${id}">Record a payment</button>` : `<span style="justify-self:end">${chip('Paid')}</span>`}
      ${s.lateDays ? `<p class="small bad" style="grid-column:1/-1">Due ${nice(d.due)}, ${plural(s.lateDays, 'day')} ago.</p>` : ''}
      ${d.payments.length ? `<ul class="pay-list" aria-label="Payments">${d.payments.map((p) => `<li><span>${nice(p.date)}</span><span class="muted">${esc([p.mode, p.note].filter(Boolean).join(', '))}</span><span class="num">${money(p.amount)}</span><button class="btn text" data-act="unpay" data-id="${id}" data-p="${esc(p.id)}" aria-label="Remove payment of ${money(p.amount)}">Remove</button></li>`).join('')}</ul>` : ''}</div>`}
    <div class="fit">${sheet(d, copyName)}</div>`
}

// ---- The editor: typing on the invoice itself -----------------------------
let draft = null, draftFrom = null, touched = false
const blank = (type) => ({ v: 2, type, id: type === 'quote' ? nextId(docs.map((d) => d.id), `QT-${new Date().getFullYear()}-`, 1) : nextId(docs.map((d) => d.id), `INV-${new Date().getFullYear()}-`, 101), client: '', gstin: '', address: '', pos: seller.state, date: today(), due: plusDays(15), discount: 0, items: [{ desc: '', hsn: '', qty: 1, unit: '', rate: '', gst: 18 }], payments: [], reverse: false, roundOff: true })
const rateList = [[0, '0%'], [0.25, '0.25%'], [3, '3%'], [5, '5%'], [18, '18%'], [40, '40%'], [12, '12% (old)'], [28, '28% (old)']]
const units = ['', 'NOS', 'PCS', 'BOX', 'SET', 'KGS', 'MTR', 'LTR', 'HRS'].map((u) => [u, u || 'None'])
const sacs = [['998313', 'IT consulting and support'], ['998314', 'IT design and development'], ['998315', 'Hosting and IT infrastructure'], ['998361', 'Advertising services'], ['4820', 'Notebooks and registers'], ['9405', 'Lights and fittings']]

function viewEdit(type, id) {
  const saved = read('bc_draft', null), key = id || `new-${type}`
  draftFrom = id ? find(id) : null
  if (id && !draftFrom) return viewDocs(id)
  draft = saved?.key === key ? saved.doc : draftFrom ? structuredClone(draftFrom) : blank(type)
  if (!draftFrom && find(draft.id)) draft.id = blank(type).id
  touched = saved?.key === key
  const quote = draft.type === 'quote', clients = [...new Map(docs.map((d) => [d.client, d])).values()]
  main.innerHTML = `<div class="page-head"><h1>${draftFrom ? `Edit ${esc(draftFrom.id)}` : quote ? 'New quotation' : 'New invoice'}</h1><p class="muted small">Type on the paper. Everything else follows.</p></div>
    <form class="edit" id="edit" novalidate>
      <div class="paper">
        <div class="e-head"><div><img src="../../logo-512.png" alt="" width="46" height="46" /><p><b>${esc(seller.name)}</b><br /><span class="muted small">${place(seller.state)}. GSTIN ${esc(seller.gstin || 'not set')}</span><br /><a class="small" href="#/seller">Change seller details</a></p></div>
          <div class="e-meta"><h2 style="grid-column:1/-1">${quote ? 'Quotation' : 'Tax invoice'}</h2>
            <label for="f-id">Number</label><div><input class="ink" id="f-id" data-f="id" value="${esc(draft.id)}" maxlength="20" /></div>
            <label for="f-date">Date</label><input class="ink" id="f-date" type="date" data-f="date" value="${esc(draft.date)}" />
            <label for="f-due">${quote ? 'Valid until' : 'Due'}</label><input class="ink" id="f-due" type="date" data-f="due" value="${esc(draft.due)}" />
            <p class="err" style="grid-column:1/-1" data-err="id"></p><p class="err" style="grid-column:1/-1" data-err="date"></p></div></div>
        <div class="e-to"><div><label for="f-client">Buyer</label><input class="ink name" id="f-client" data-f="client" list="clients" value="${esc(draft.client)}" placeholder="Business or person" autocomplete="off" /><datalist id="clients">${clients.map((c) => `<option value="${esc(c.client)}"></option>`).join('')}</datalist><p class="err" data-err="client"></p>
            <label for="f-address" style="margin-top:8px">Address</label><textarea class="ink" id="f-address" data-f="address" rows="2">${esc(draft.address)}</textarea></div>
          <div><label for="f-gstin">Buyer GSTIN, blank if not registered</label><input class="ink" id="f-gstin" data-f="gstin" value="${esc(draft.gstin)}" maxlength="18" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-describedby="g-note" /><p class="small" id="g-note" role="status"></p>
            <label for="f-pos" style="margin-top:8px">Place of supply</label><select class="ink" id="f-pos" data-f="pos">${stateOptions(draft.pos)}</select><p class="err" data-err="pos"></p></div></div>
        <ol class="e-items" id="lines"></ol><p class="err" data-err="items"></p>
        <button type="button" class="btn text" data-act="add-line">+ Add a line</button>
        <datalist id="hsn">${sacs.map(([c, n]) => `<option value="${c}">${n}</option>`).join('')}</datalist>
        <div class="e-sum"><div><div style="display:grid;grid-template-columns:110px 1fr;gap:12px;align-items:end"><div><label class="lab" for="f-discount">Discount %</label><input class="ink" id="f-discount" data-f="discount" inputmode="decimal" value="${esc(draft.discount || '')}" placeholder="0" /></div><p class="small muted" id="old-rate"></p></div>
            <label class="tick"><input type="checkbox" data-f="roundOff" ${draft.roundOff !== false ? 'checked' : ''} /> Round the total to a whole rupee</label>
            <label class="tick"><input type="checkbox" data-f="reverse" ${draft.reverse ? 'checked' : ''} /> Buyer pays the tax (reverse charge)</label>
            <label class="lab" for="f-notes" style="margin-top:8px">${quote ? 'Notes' : 'Terms'}</label><textarea class="ink" id="f-notes" data-f="notes" rows="2">${esc(draft.notes ?? seller.terms)}</textarea></div>
          <div><table id="sums"></table><p class="small muted" id="words" style="margin-top:8px"></p></div></div>
      </div>
      <aside class="rail"><div class="panel" id="taxcard" aria-live="polite"><h2>Tax</h2><div class="route" id="route" style="margin-top:10px"></div><div class="split" id="split" aria-hidden="true"><span class="a"></span><span class="b"></span><span class="whole"></span></div><p class="small" id="why"></p></div>
        <div class="panel"><h2 id="ck-h"></h2><ul class="checks" id="checks" style="margin-top:8px"></ul></div>
        <div class="side-row" style="grid-column:1/-1"><button class="btn primary" style="flex:1">${draftFrom ? 'Save changes' : quote ? 'Save quotation' : 'Save invoice'}</button><button type="button" class="btn quiet" data-act="discard">Discard</button></div></aside>
    </form>`
  lines(); compute()
}
function lines(focus) {
  $('#lines').innerHTML = draft.items.map((it, i) => { const f = (k, label, extra = '') => `<label for="l${i}-${k}">${label}</label><input class="ink" id="l${i}-${k}" data-i="${i}" data-k="${k}" value="${esc(it[k])}" autocomplete="off" ${extra} />`
    const rates = rateList.some(([v]) => Number(it.gst) === v) ? rateList : [...rateList, [it.gst, `${it.gst}%`]]
    return `<li class="e-item" aria-label="Line ${i + 1}"><div class="d">${f('desc', 'Description', 'placeholder="What you sold"')}</div><div>${f('hsn', 'HSN/SAC', 'list="hsn" inputmode="numeric" maxlength="8"')}</div><div>${f('qty', 'Qty', 'inputmode="decimal"')}</div><div><label for="l${i}-unit">Unit</label><select class="ink" id="l${i}-unit" data-i="${i}" data-k="unit">${options(units, it.unit)}</select></div><div>${f('rate', 'Rate ₹', 'inputmode="decimal" placeholder="0.00"')}</div><div><label for="l${i}-gst">GST</label><select class="ink" id="l${i}-gst" data-i="${i}" data-k="gst">${options(rates, Number(it.gst))}</select></div><div class="amt"><label for="l${i}-amt">Taxable</label><output id="l${i}-amt"></output></div><button type="button" class="x" data-act="drop-line" data-i="${i}" aria-label="Remove line ${i + 1}" ${draft.items.length < 2 ? 'disabled style="visibility:hidden"' : ''}>✕</button></li>` }).join('')
  if (focus) $(focus)?.focus()
}
const okMark = '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="9" fill="#dff5e7"/><path d="m5 9.2 2.7 2.7L13 6.5" fill="none" stroke="#11703a" stroke-width="2"/></svg><span class="sr">Done: </span>'
const noMark = '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="none" stroke="#8f9bc6" stroke-width="2"/></svg><span class="sr">To do: </span>'
function compute() {
  const c = calc(draft, seller.state), g = readGstin(draft.gstin), half = c.kind === 'CGST+UTGST' ? 'UTGST' : 'SGST', row = (a, b, k = '') => `<tr class="${k}"><td>${a}</td><td>${b}</td></tr>`
  c.lines.forEach((l, i) => { const o = $(`#l${i}-amt`); if (o) o.textContent = money(l.taxable) })
  const note = $('#g-note'); note.className = `small ${g.empty ? 'muted' : g.ok ? 'good' : String(draft.gstin).trim().length >= 15 || touched ? 'bad' : 'muted'}`
  note.textContent = g.empty ? 'Treated as an unregistered buyer.' : g.ok ? `Check character is right. Registered in ${states[g.state]}.` : g.msg
  $('#sums').innerHTML = row('Total before discount', money(c.gross)) + (c.off ? row(`Discount ${pct(toBp(draft.discount) ?? 0)}`, money(-c.off)) + row('Taxable value', money(c.taxable)) : '') + (c.inter ? row('IGST', money(c.igst)) : row('CGST', money(c.cgst)) + row(half, money(c.sgst))) + (draft.reverse ? row('Tax paid by the buyer', money(-c.tax)) : '') + (c.round ? row('Round off', money(c.round)) : '') + row('Total', money(c.total), 'grand')
  $('#words').textContent = inWords(c.total)
  // The tax picture: two halves in the same state, one piece across a border
  const top = c.rates.filter((r) => r.bp).at(-1)?.bp ?? 0, kind = taxKind(seller.state, draft.pos)
  $('#route').innerHTML = `<div><span class="muted">Seller</span><b>${states[seller.state]}</b></div><svg width="34" height="12" viewBox="0 0 34 12" fill="none" stroke="#5d14b8" stroke-width="2" aria-hidden="true"><path d="M0 6h31M26 1l5 5-5 5"/></svg><div><span class="muted">Supplied to</span><b>${draft.pos ? states[draft.pos] : 'Not set'}</b></div>`
  $('#split').classList.toggle('one', c.inter); const [a, b, w] = $('#split').children
  a.innerHTML = `CGST ${pct(top / 2)}<small class="num">${money(c.cgst)}</small>`; b.innerHTML = `${half} ${pct(top / 2)}<small class="num">${money(c.sgst)}</small>`; w.innerHTML = `IGST ${pct(top)}<small class="num">${money(c.igst)}</small>`
  $('#why').textContent = !kind ? 'Choose the place of supply to see how the tax splits.' : (c.inter ? 'The supply crosses a state border, so one tax applies: IGST at the full rate.' : `Seller and place of supply are the same, so the tax is split equally into CGST and ${half}.`) + (c.rates.filter((r) => r.bp).length > 1 ? ' Lines use different rates. The largest is shown.' : '')
  const list = rule46(draft, seller, c), left = list.filter((x) => !x[1]).length
  $('#ck-h').textContent = left ? `${plural(left, 'detail')} still to add` : 'Every detail is there'
  $('#checks').innerHTML = list.map(([l, ok, hint]) => `<li>${ok ? okMark : noMark}<span>${l}${ok || !hint ? '' : `<small>${hint}</small>`}</span></li>`).join('') + `<li>${noMark}<span>Signature<small class="muted" style="color:var(--muted)">Sign the printed copy.</small></span></li>`
  $('#old-rate').innerHTML = draft.items.some((i) => [12, 28].includes(Number(i.gst))) && draft.date >= '2025-09-22' ? '<span class="warn">Most 12% and 28% items moved to other rates on 22 September 2025. Check this one.</span>' : ''
  if (touched) { write('bc_draft', { key: draftFrom?.id || `new-${draft.type}`, doc: draft }) }
}
function showErrors(errs) {
  $$('[data-err]').forEach((p) => { p.textContent = errs[p.dataset.err] || '' })
  for (const k of ['id', 'date', 'client', 'gstin', 'pos']) $(`#f-${k}`)?.setAttribute('aria-invalid', String(!!errs[k]))
}
function saveDraft() {
  touched = true; compute()
  const e = {}, g = readGstin(draft.gstin), id = String(draft.id).trim()
  draft.items = draft.items.filter((i, n, all) => String(i.desc).trim() || String(i.rate).trim() || all.length === 1)
  if (!goodNumber(id)) e.id = 'Use 1 to 16 letters, numbers, hyphens or slashes.'
  else if (docs.some((d) => d.id === id && d !== draftFrom)) e.id = `${id} is already used. Each number can be used once.`
  if (!draft.date) e.date = 'Choose the date.'; else if (draft.due && draft.due < draft.date) e.date = `The ${draft.type === 'quote' ? 'last' : 'due'} date is before the document date.`
  if (!String(draft.client).trim()) e.client = 'Enter the buyer.'
  if (!g.empty && !g.ok) e.gstin = g.msg
  if (!draft.pos) e.pos = 'Choose a state.'
  draft.items.forEach((i, n) => {
    if (e.items) return
    const q = toMilli(i.qty), r = toPaise(i.rate)
    if (!String(i.desc).trim()) e.items = `Line ${n + 1} needs a description.`
    else if (!q || q > 1e9) e.items = `Line ${n + 1} needs a quantity between 0.001 and 10,00,000.`
    else if (r === null || r > 1e12) e.items = `Line ${n + 1} needs a rate, in rupees, up to 1,000 crore.`
    else if (i.hsn && !/^(\d{4}|\d{6}|\d{8})$/.test(i.hsn)) e.items = `Line ${n + 1}: an HSN or SAC code has 4, 6 or 8 digits.`
  })
  const paid = draft.payments.reduce((n, p) => n + p.amount, 0)
  if (!e.items && paid > calc(draft, seller.state).total) e.items = `${money(paid)} is already received, which is more than this total.`
  lines(); compute(); showErrors(e)
  const first = Object.keys(e)[0]
  if (first) { ($(`#f-${first}`) || $('#l0-desc')).focus(); return }
  const doc = { ...draft, id, client: draft.client.trim(), gstin: g.value }, old = draftFrom
  change(old ? `Saved ${id}` : `Saved ${id} in this browser`, () => { docs = old ? docs.map((d) => (d === old ? doc : d)) : [doc, ...docs]; if (old && old.id !== id) docs.forEach((d) => { if (d.invoiceId === old.id) d.invoiceId = id }) })
  try { localStorage.removeItem('bc_draft') } catch { /* storage off */ }
  touched = false; location.hash = `#/doc/${encodeURIComponent(id)}`
}

// ---- Clients --------------------------------------------------------------
function viewClients() {
  const by = new Map()
  docs.forEach((d) => { if (d.type === 'quote' || d.cancelled) return; const s = at(d), c = by.get(d.client) || { n: 0, billed: 0, paid: 0, due: 0, late: 0, gstin: d.gstin }; c.n++; c.billed += s.total; c.paid += s.paid; c.due += s.balance; if (s.lateDays) c.late += s.balance; by.set(d.client, c) })
  const rows = [...by].sort((a, b) => b[1].due - a[1].due || a[0].localeCompare(b[0]))
  main.innerHTML = `<div class="page-head"><div><h1>Clients</h1><p class="muted">Those who owe the most come first.</p></div></div><div class="panel scroll" tabindex="0" role="region" aria-label="Clients"><table class="data"><thead><tr><th>Client</th><th class="r">Invoices</th><th class="r">Billed</th><th class="r">Received</th><th class="r">Owed</th><th><span class="sr">Open</span></th></tr></thead><tbody>
    ${rows.map(([n, c]) => `<tr><td><b>${esc(n)}</b><div class="muted small">${esc(c.gstin || 'Not registered')}</div></td><td class="r num">${c.n}</td><td class="r num">${money(c.billed)}</td><td class="r num">${money(c.paid)}</td><td class="r num"><b>${money(c.due)}</b>${c.late ? `<div class="small bad">${money(c.late)} late</div>` : ''}</td><td class="r"><a class="btn quiet" href="#/client/${encodeURIComponent(n)}" aria-label="Statement for ${esc(n)}">Statement</a></td></tr>`).join('') || '<tr><td colspan="6" class="empty">No clients yet. They appear when you save an invoice.</td></tr>'}</tbody></table></div>`
}
function ledger(name) {
  const rows = []
  docs.filter((d) => d.client === name && d.type !== 'quote' && !d.cancelled).forEach((d) => { rows.push({ date: d.date, k: 0, text: `Invoice ${d.id}`, debit: at(d).total, credit: 0, id: d.id }); d.payments.forEach((p) => rows.push({ date: p.date, k: 1, text: `Payment for ${d.id}, ${p.mode}`, debit: 0, credit: p.amount, id: d.id })) })
  rows.sort((a, b) => a.date.localeCompare(b.date) || a.k - b.k)
  let bal = 0; rows.forEach((r) => { bal += r.debit - r.credit; r.bal = bal })
  return { rows, bal }
}
function viewClient(name) {
  const { rows, bal } = ledger(name), last = docs.find((d) => d.client === name)
  if (!last) return viewClients()
  const side = (n) => `${money(Math.abs(n))}${n < 0 ? ' in credit' : ''}`
  main.innerHTML = `<div class="page-head"><div><a href="#/clients">← Clients</a><h1>${esc(name)}</h1></div><div class="side-row"><button class="btn quiet" data-act="ledger-csv" data-name="${esc(name)}">Download CSV</button><button class="btn primary" data-act="print">Print or save as PDF</button></div></div>
    <div class="fit" style="max-width:794px;margin:auto"><article class="sheet"><div class="s-head"><div class="s-id"><img src="../../logo-512.png" alt="blinkbuild.studio" /><div><strong>${esc(seller.name)}</strong><div class="pre">${esc(seller.address)}</div><div>GSTIN ${esc(seller.gstin)}</div></div></div><div class="s-meta"><h2>Statement</h2><div>As of ${nice(today())}</div></div></div>
      <div class="s-to"><div><h3>Client</h3><strong>${esc(name)}</strong><div class="pre">${esc(last.address)}</div><div>${last.gstin ? `GSTIN ${esc(last.gstin)}` : 'Not registered for GST'}</div></div><div><h3>Balance owed</h3><strong style="font-size:24px">${side(bal)}</strong></div></div>
      <table class="s-items"><thead><tr><th>Date</th><th>Entry</th><th class="r">Billed</th><th class="r">Received</th><th class="r">Balance</th></tr></thead><tbody>${rows.map((r) => `<tr><td style="white-space:nowrap">${nice(r.date)}</td><td><a href="#/doc/${encodeURIComponent(r.id)}">${esc(r.text)}</a></td><td class="r">${r.debit ? money(r.debit) : ''}</td><td class="r">${r.credit ? money(r.credit) : ''}</td><td class="r">${side(r.bal)}</td></tr>`).join('')}</tbody></table><p class="sample" style="margin-top:auto">Sample statement from a blinkbuild.studio demo.</p></article></div>`
  fit()
}

// ---- GST summary ----------------------------------------------------------
let period = null
function viewGst() {
  const months = [...new Set(docs.filter((d) => d.type !== 'quote' && d.date).map((d) => d.date.slice(0, 7)))].sort().reverse()
  if (period === null || (period && !months.includes(period))) period = months[0] || ''
  const s = gstSummary(docs, seller.state, period), name = (m) => new Date(m + '-01T00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  const tax = (o) => `<td class="r num">${money(o.taxable)}</td><td class="r num">${money(o.igst)}</td><td class="r num">${money(o.cgst)}</td><td class="r num">${money(o.sgst)}</td>`, th = '<th class="r">Taxable</th><th class="r">IGST</th><th class="r">CGST</th><th class="r">SGST/UTGST</th>'
  const block = (title, sub, head, rows, none) => `<section class="panel"><h2>${title}<small>${sub}</small></h2>${rows.length ? `<div class="scroll" tabindex="0" role="region" aria-label="${title}" style="margin-top:8px"><table class="data"><thead><tr>${head}</tr></thead><tbody>${rows.join('')}</tbody></table></div>` : `<p class="muted" style="margin-top:8px">${none}</p>`}</section>`
  const inv = (r) => `<tr><td><a href="#/doc/${encodeURIComponent(r.d.id)}">${esc(r.d.id)}</a><div class="small muted">${nice(r.d.date)}</div></td><td>${esc(r.d.client)}<div class="small muted">${esc(r.d.gstin || 'Not registered')}</div></td><td>${place(r.d.pos)}</td><td class="r num">${money(r.total)}</td><td class="r">${pct(r.bp)}</td>${tax(r)}</tr>`
  const invHead = `<th>Invoice</th><th>Buyer</th><th>Place of supply</th><th class="r">Invoice value</th><th class="r">Rate</th>${th}`, hsn = (o) => `<tr><td>${esc(o.hsn)}</td><td>${esc(o.unit)}</td><td class="r num">${o.qty / 1000}</td><td class="r">${pct(o.bp)}</td>${tax(o)}</tr>`, hsnHead = `<th>HSN/SAC</th><th>Unit</th><th class="r">Quantity</th><th class="r">Rate</th>${th}`
  main.innerHTML = `<div class="gst"><div class="page-head"><div><h1>GST summary</h1><p class="muted">Your invoices, sorted into the GSTR-1 tables they belong to.</p></div><div class="side-row"><label class="sr" for="period">Period</label><select id="period" class="field" style="width:auto">${options([...months.map((m) => [m, name(m)]), ['', 'All invoices']], period)}</select><button class="btn quiet" data-act="gst-csv">Download CSV</button></div></div>
    <div class="cards"><div class="small muted">Taxable value<b class="num">${money(s.total.taxable)}</b></div><div class="small muted">IGST<b class="num">${money(s.total.igst)}</b></div><div class="small muted">CGST<b class="num">${money(s.total.cgst)}</b></div><div class="small muted">SGST/UTGST<b class="num">${money(s.total.sgst)}</b></div><div class="small muted">Total tax<b class="num">${money(s.total.tax)}</b></div></div>
    ${block('Registered buyers', 'Table 4, listed invoice by invoice', invHead, s.b2b.map(inv), 'No invoices to registered buyers in this period.')}
    ${block('Large sales to other states', 'Table 5, unregistered buyers, invoice value above ₹1 lakh', invHead, s.b2cl.map(inv), 'None in this period.')}
    ${block('Other sales to unregistered buyers', 'Table 7, added up by state and rate', `<th>Place of supply</th><th class="r">Rate</th>${th}`, s.b2cs.map((r) => `<tr><td>${place(r.pos)}</td><td class="r">${pct(r.bp)}</td>${tax(r)}</tr>`), 'None in this period.')}
    ${block('Nil rated sales', 'Table 8', '<th>Kind</th><th class="r">Value</th>', s.nil.map(([k, v]) => `<tr><td>${k}</td><td class="r num">${money(v)}</td></tr>`), 'None in this period.')}
    ${block('HSN summary, registered buyers', 'Table 12, B2B', hsnHead, s.hsnB2B.map(hsn), 'None in this period.')}
    ${block('HSN summary, unregistered buyers', 'Table 12, B2C', hsnHead, s.hsnB2C.map(hsn), 'None in this period.')}
    <section class="panel"><h2>Documents issued<small>Table 13</small></h2><p style="margin-top:8px">${s.issued.count ? `${plural(s.issued.count, 'invoice')}, from ${esc(s.issued.from)} to ${esc(s.issued.to)}. ${s.issued.cancelled} cancelled.` : 'None in this period.'}</p></section>
    <p class="small muted" style="margin-top:16px;max-width:75ch">This is a demo, not a filing tool and not tax advice. It leaves out exports, SEZ supplies, credit notes, advances, cess and e-commerce sales. Check rates and rules with a tax professional before you file.</p></div>`
}

// ---- Seller details -------------------------------------------------------
function viewSeller() {
  const f = (k, l, extra = '') => `<label class="lab" for="s-${k}">${l}</label><input class="field" id="s-${k}" name="${k}" value="${esc(seller[k])}" ${extra} />`
  main.innerHTML = `<div style="max-width:680px;margin:auto"><div class="page-head"><div><h1>Seller details</h1><p class="muted">Printed at the top of every document. Saved only in this browser.</p></div></div><form class="panel form2" id="seller" novalidate>
    <div class="wide">${f('name', 'Business name')}<p class="err" data-err="name"></p></div><div class="wide"><label class="lab" for="s-address">Address</label><textarea class="field" id="s-address" name="address" rows="3">${esc(seller.address)}</textarea></div>
    <div>${f('gstin', 'GSTIN', 'maxlength="18" autocapitalize="characters" spellcheck="false"')}<p class="err" data-err="gstin"></p></div><div><label class="lab" for="s-state">State</label><select class="field" id="s-state" name="state">${stateOptions(seller.state)}</select><p class="err" data-err="state"></p></div>
    <div class="wide"><label class="lab" for="s-terms">Usual payment terms</label><textarea class="field" id="s-terms" name="terms" rows="2">${esc(seller.terms)}</textarea></div>
    <p class="wide small muted">Changing the state changes how tax splits on every saved document, because the split depends on where the seller is.</p><div class="wide"><button class="btn primary">Save details</button></div></form></div>`
}

// ---- Reminders: text to copy, nothing is sent -----------------------------
function reminder(d, tone) {
  const s = at(d), due = nice(d.due), late = s.lateDays, amt = money(s.balance), part = s.paid ? ` We have received ${money(s.paid)} so far, thank you.` : ''
  if (tone === 'firm') return `Hello ${d.client},\n\nInvoice ${d.id} dated ${nice(d.date)} is ${late ? `${plural(late, 'day')} past its due date of ${due}` : `due on ${due}`}. The balance is ${amt}.${part}\n\nPlease tell us the date on which you will pay. If something on the invoice is holding it up, let us know today so we can fix it.\n\n${seller.name}`
  if (tone === 'short') return `${d.id}: ${amt} ${late ? `was due on ${due}` : `is due on ${due}`}. Please let us know when it is paid. ${seller.name}`
  return `Hello ${d.client},\n\n${late ? `A quick reminder that invoice ${d.id} was due on ${due}` : `Invoice ${d.id} is due on ${due}`}. The balance is ${amt}.${part}\n\nIf you have already paid, please send us the reference and ignore this message.\n\nThank you,\n${seller.name}`
}
function remind(d, tone = 'polite') {
  openDialog(`Reminder for ${d.id}`, `<div class="seg" role="group" aria-label="Tone">${[['polite', 'Polite'], ['firm', 'Firm'], ['short', 'Short']].map(([k, l]) => `<button data-act="tone" data-id="${esc(d.id)}" data-tone="${k}" aria-pressed="${k === tone}">${l}</button>`).join('')}</div><label class="sr" for="r-text">Message</label><textarea class="field" id="r-text" rows="11">${esc(reminder(d, tone))}</textarea><p class="small muted" style="margin:8px 0 14px">Copy this into your own email or chat. The demo does not send anything.</p><button class="btn primary" data-act="copy-text" style="width:100%">Copy text</button>`)
}
function payForm(d) {
  const s = at(d)
  openDialog(`Payment for ${d.id}`, `<form id="pay" data-id="${esc(d.id)}" novalidate class="form2"><div class="wide"><label class="lab" for="p-amount">Amount received, in ₹</label><input class="field" id="p-amount" inputmode="decimal" value="${rs(s.balance)}" /><p class="err" data-err="amount"></p><p class="small muted">Balance ${money(s.balance)}. A smaller amount is saved as a part payment.</p></div><div><label class="lab" for="p-date">Date</label><input class="field" type="date" id="p-date" value="${today()}" /></div><div><label class="lab" for="p-mode">How</label><select class="field" id="p-mode">${['Bank transfer', 'UPI', 'Cash', 'Cheque', 'Card'].map((m) => `<option>${m}</option>`).join('')}</select></div><div class="wide"><label class="lab" for="p-note">Reference (optional)</label><input class="field" id="p-note" maxlength="60" /></div><button class="btn primary wide">Record payment</button></form>`)
  $('#p-amount').select()
}

// ---- Events ---------------------------------------------------------------
const acts = {
  undo, hush: () => { $('#toast').innerHTML = '' }, close: () => dialog.close(), print: () => print(),
  export: () => csv('documents.csv', [['Number', 'Type', 'Date', 'Due', 'Buyer', 'GSTIN', 'Place of supply', 'Taxable', 'CGST', 'SGST/UTGST', 'IGST', 'Total', 'Received', 'Balance', 'Status'], ...docs.map((d) => { const s = at(d); return [d.id, d.type === 'quote' ? 'Quotation' : 'Invoice', d.date, d.due, d.client, d.gstin, place(d.pos), rs(s.taxable), rs(s.cgst), rs(s.sgst), rs(s.igst), rs(s.total), rs(s.paid), rs(s.balance), s.status] })]),
  reset: () => { change('Sample documents restored', () => { docs = samples(); seller = { ...sampleSeller } }); go('#/docs') },
  pay: (e) => payForm(find(e.id)), remind: (e) => remind(find(e.id)), tone: (e) => remind(find(e.id), e.tone),
  'copy-text': async () => { const t = $('#r-text'); try { await navigator.clipboard.writeText(t.value); dialog.close(); toast('Reminder copied') } catch { t.select(); t.focus() } },
  unpay: (e) => { change('Payment removed', () => { const d = find(e.id); d.payments = d.payments.filter((p) => p.id !== e.p) }); route() },
  delete: (e) => { change(`Deleted ${e.id}`, () => { docs = docs.filter((d) => d.id !== e.id); docs.forEach((d) => { if (d.invoiceId === e.id) delete d.invoiceId }) }); go('#/docs') },
  'cancel-doc': (e) => { const d = find(e.id); change(d.cancelled ? `Restored ${d.id}` : `Cancelled ${d.id}. Its number stays used.`, () => { d.cancelled = !d.cancelled }); route() },
  'copy-doc': (e) => { const o = find(e.id), n = { ...structuredClone(o), id: blank(o.type).id, date: today(), due: plusDays(15), payments: [], cancelled: false, invoiceId: undefined }; change(`Copied ${o.id} to ${n.id}`, () => { docs = [n, ...docs] }); go(`#/doc/${encodeURIComponent(n.id)}`) },
  convert: (e) => { const q = find(e.id), n = { ...structuredClone(q), type: 'invoice', id: blank('invoice').id, date: today(), due: plusDays(15), quoteId: q.id }; change(`${q.id} became ${n.id}`, () => { q.invoiceId = n.id; docs = [n, ...docs] }); go(`#/doc/${encodeURIComponent(n.id)}`) },
  'add-line': () => { touched = true; draft.items.push({ desc: '', hsn: '', qty: 1, unit: '', rate: '', gst: draft.items.at(-1)?.gst ?? 18 }); lines(`#l${draft.items.length - 1}-desc`); compute() },
  'drop-line': (e) => { touched = true; draft.items.splice(Number(e.i), 1); lines(`#l${Math.max(0, e.i - 1)}-desc`); compute() },
  discard: () => { try { localStorage.removeItem('bc_draft') } catch { /* storage off */ } go(draftFrom ? `#/doc/${encodeURIComponent(draftFrom.id)}` : '#/docs') },
  'ledger-csv': (e) => csv('statement.csv', [['Date', 'Entry', 'Billed', 'Received', 'Balance'], ...ledger(e.name).rows.map((r) => [r.date, r.text, rs(r.debit), rs(r.credit), rs(r.bal)])]),
  'gst-csv': () => { const s = gstSummary(docs, seller.state, period), t = (r) => [rs(r.taxable), rs(r.igst), rs(r.cgst), rs(r.sgst)]
    csv(`gst-summary-${period || 'all'}.csv`, [['Table', 'Document or code', 'Buyer', 'GSTIN', 'Place of supply', 'Rate %', 'Taxable', 'IGST', 'CGST', 'SGST/UTGST'], ...s.b2b.map((r) => ['4 B2B', r.d.id, r.d.client, r.d.gstin, place(r.d.pos), r.bp / 100, ...t(r)]), ...s.b2cl.map((r) => ['5 B2C large', r.d.id, r.d.client, '', place(r.d.pos), r.bp / 100, ...t(r)]), ...s.b2cs.map((r) => ['7 B2C other', '', '', '', place(r.pos), r.bp / 100, ...t(r)]), ...s.nil.map(([k, v]) => ['8 Nil rated', k, '', '', '', 0, rs(v), '', '', '']), ...s.hsnB2B.map((r) => ['12 HSN B2B', r.hsn, '', '', '', r.bp / 100, ...t(r)]), ...s.hsnB2C.map((r) => ['12 HSN B2C', r.hsn, '', '', '', r.bp / 100, ...t(r)])]) },
}
addEventListener('click', (e) => { const b = e.target.closest?.('[data-act]'); if (b && acts[b.dataset.act]) acts[b.dataset.act](b.dataset) })
addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !e.target.matches?.('input, textarea, select')) { e.preventDefault(); undo() } })
addEventListener('input', (e) => {
  const t = e.target
  if (t.id === 'q') { look.q = t.value; $('#docs').innerHTML = docList(openId()); return }
  if (t.dataset.f) {
    const k = t.dataset.f; touched = touched || k !== 'gstin'
    draft[k] = t.type === 'checkbox' ? t.checked : t.value
    if (k === 'gstin') { draft.gstin = t.value.toUpperCase().trim(); const g = readGstin(draft.gstin); if (g.ok && draft.pos !== g.state) { draft.pos = g.state; $('#f-pos').value = g.state } }
    if (k === 'client') { const c = docs.find((d) => d.client === t.value); if (c && !draft.gstin && !draft.address) { Object.assign(draft, { gstin: c.gstin, address: c.address, pos: c.pos || draft.pos }); $('#f-gstin').value = c.gstin; $('#f-address').value = c.address || ''; $('#f-pos').value = draft.pos } }
    compute()
  } else if (t.dataset.k) { touched = true; draft.items[t.dataset.i][t.dataset.k] = t.dataset.k === 'gst' ? Number(t.value) : t.value; compute() }
})
addEventListener('change', (e) => {
  const t = e.target
  if (t.id === 'fs') { look.status = t.value; $('#docs').innerHTML = docList(openId()) }
  if (t.id === 'copy') { copyName = t.value; const d = find(openId()); $('.fit').innerHTML = sheet(d, copyName); fit() }
  if (t.id === 'period') { period = t.value; viewGst(); $('#period').focus() }
  if (t.dataset.f === 'gstin') { touched = true; compute() }
})
addEventListener('submit', (e) => {
  e.preventDefault()
  if (e.target.id === 'edit') saveDraft()
  if (e.target.id === 'pay') {
    const d = find(e.target.dataset.id), s = at(d), a = toPaise($('#p-amount').value), err = !a ? 'Enter an amount above zero.' : a > s.balance ? `That is more than the balance of ${money(s.balance)}.` : !$('#p-date').value ? 'Choose the date.' : ''
    if (err) { $('[data-err=amount]').textContent = err; $('#p-amount').setAttribute('aria-invalid', 'true'); $('#p-amount').focus(); return }
    const p = { id: uid(), date: $('#p-date').value, amount: a, mode: $('#p-mode').value, note: $('#p-note').value.trim() }
    dialog.close(); change(`Recorded ${money(a)} for ${d.id}`, () => { d.payments = [...d.payments, p] }); route()
  }
  if (e.target.id === 'seller') {
    const v = Object.fromEntries(new FormData(e.target)), g = readGstin(v.gstin), err = {}
    if (!v.name.trim()) err.name = 'Enter a business name.'
    if (!g.ok) err.gstin = g.empty ? 'Enter a GSTIN. A tax invoice needs one.' : g.msg
    else if (v.state !== g.state) err.state = `This GSTIN belongs to ${states[g.state]}.`
    $$('[data-err]').forEach((p) => { p.textContent = err[p.dataset.err] || '' })
    const first = Object.keys(err)[0]; if (first) { $(`#s-${first}`).focus(); return }
    change('Seller details saved in this browser', () => { seller = { ...seller, ...v, gstin: g.value } })
  }
})

// ---- Pages ----------------------------------------------------------------
const go = (h) => { if (location.hash === h) route(); else location.hash = h }
let was = null
function route() {
  const [page, ...rest] = location.hash.replace(/^#\/?/, '').split('/'), arg = decodeURIComponent(rest.join('/')), tab = { client: 'clients', gst: 'gst', seller: 'seller', clients: 'clients' }[page] || 'docs'
  $('#nav').innerHTML = [['docs', 'Documents'], ['clients', 'Clients'], ['gst', 'GST summary'], ['seller', 'Seller details']].map(([k, l]) => `<a href="#/${k}" ${k === tab ? 'aria-current="page"' : ''}>${l}</a>`).join('')
  if (dialog.open) dialog.close()
  ;({ doc: () => viewDocs(arg), new: () => viewEdit('invoice'), 'new-quote': () => viewEdit('quote'), edit: () => viewEdit(null, arg), clients: viewClients, client: () => viewClient(arg), gst: viewGst, seller: viewSeller }[page] || (() => viewDocs()))()
  if (was !== null && was !== location.hash) { scrollTo(0, 0); if (page !== 'doc' || innerWidth <= 960) main.focus({ preventScroll: true }) }
  was = location.hash
}
addEventListener('hashchange', route)

// The still picture shows first. Wide screens get the live 3D object once the page is idle.
let stop3d = null
function object3d() {
  stop3d?.(); stop3d = null
  const el = $('.stage')
  if (!el || innerWidth < 960 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const start = () => import('../brand3d.js').then(({ mount }) => { if (el.isConnected) stop3d = mount(el, 'billing', { onReady: () => { $('img', el).style.visibility = 'hidden' } }) }).catch(() => {})
  window.requestIdleCallback ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 800)
}
route()
