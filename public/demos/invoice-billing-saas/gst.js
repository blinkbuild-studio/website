// Money and GST rules for the billing demo. No page code in here, so it can be tested on its own.
// All money is whole paise. Rates are percentages held as "basis points" (18% = 1800).

export const states = {
  '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', 10: 'Bihar', 11: 'Sikkim', 12: 'Arunachal Pradesh', 13: 'Nagaland', 14: 'Manipur', 15: 'Mizoram', 16: 'Tripura', 17: 'Meghalaya', 18: 'Assam', 19: 'West Bengal', 20: 'Jharkhand', 21: 'Odisha', 22: 'Chhattisgarh', 23: 'Madhya Pradesh', 24: 'Gujarat', 26: 'Dadra and Nagar Haveli and Daman and Diu', 27: 'Maharashtra', 29: 'Karnataka', 30: 'Goa', 31: 'Lakshadweep', 32: 'Kerala', 33: 'Tamil Nadu', 34: 'Puducherry', 35: 'Andaman and Nicobar Islands', 36: 'Telangana', 37: 'Andhra Pradesh', 38: 'Ladakh', 97: 'Other Territory',
}
export const stateList = Object.entries(states).sort((a, b) => a[1].localeCompare(b[1]))
// Union territories without their own legislature charge UTGST in place of SGST.
const unionTerritory = new Set(['04', '26', '31', '35', '38', '97'])

// ---- Exact arithmetic ----------------------------------------------------

/** "1,250.5" or 1250.5 -> 125050 paise. Reads the digits, so 1.005 never turns into 1.00499. Null if not a number. */
export function toPaise(v) { return scaled(v, 2) }
/** Quantity to thousandths: "2.5" -> 2500. */
export function toMilli(v) { return scaled(v, 3) }
/** Percent to basis points: "0.25" -> 25. */
export function toBp(v) { return scaled(v, 2) }
function scaled(v, places) {
  let s = String(v ?? '').replace(/[,\s₹]/g, '')
  if (/e/i.test(s)) s = Number(s).toFixed(places + 2)
  const m = /^(\d*)(?:\.(\d*))?$/.exec(s)
  if (!m || (!m[1] && !m[2])) return null
  const frac = (m[2] || '').padEnd(places + 1, '0')
  const n = Number(BigInt((m[1] || '0') + frac.slice(0, places)) + (frac[places] >= '5' ? 1n : 0n))
  return Number.isSafeInteger(n) ? n : null
}
/** a * b / c, rounded half up, without floating point. */
export function mulDiv(a, b, c) {
  const n = BigInt(a) * BigInt(b), d = BigInt(c), neg = n < 0n, x = neg ? -n : n
  const r = (2n * x + d) / (2n * d)
  return Number(neg ? -r : r)
}

export function money(p, always = true) {
  const neg = p < 0, a = Math.abs(p), whole = String(Math.floor(a / 100)), cents = a % 100
  const last = whole.slice(-3), rest = whole.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',')
  return `${neg ? '-' : ''}₹${rest ? rest + ',' : ''}${last}${always || cents ? '.' + String(cents).padStart(2, '0') : ''}`
}

const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
const under100 = (n) => (n < 20 ? ones[n] : tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : ''))
const under1000 = (n) => [n >= 100 && ones[Math.floor(n / 100)] + ' Hundred', n % 100 && under100(n % 100)].filter(Boolean).join(' ')
function wordsInt(n) {
  if (!n) return 'Zero'
  const out = []
  if (n >= 1e7) out.push(wordsInt(Math.floor(n / 1e7)) + ' Crore')
  n %= 1e7
  if (n >= 1e5) out.push(under100(Math.floor(n / 1e5)) + ' Lakh')
  n %= 1e5
  if (n >= 1e3) out.push(under100(Math.floor(n / 1e3)) + ' Thousand')
  n %= 1e3
  if (n) out.push(under1000(n))
  return out.join(' ')
}
export function inWords(p) {
  const r = Math.floor(p / 100), c = p % 100
  return `Rupees ${wordsInt(r)}${c ? ` and ${under100(c)} Paise` : ''} Only`
}

// ---- GSTIN ---------------------------------------------------------------

const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
/** The 15th character of a GSTIN, worked out from the first 14 (Luhn mod 36). */
export function checkDigit(first14) {
  let total = 0
  for (let i = 0; i < 14; i++) { const p = alphabet.indexOf(first14[i]) * (i % 2 ? 2 : 1); total += Math.floor(p / 36) + (p % 36) }
  return alphabet[(36 - (total % 36)) % 36]
}
export function readGstin(raw) {
  const g = String(raw || '').toUpperCase().replace(/\s/g, '')
  if (!g) return { empty: true, ok: false, value: '' }
  const no = (msg) => ({ ok: false, value: g, msg })
  if (g.length !== 15) return no(`A GSTIN has 15 characters. This has ${g.length}.`)
  if (!states[g.slice(0, 2)]) return no(`${g.slice(0, 2)} is not a state code.`)
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) return no('The pattern is not right. It should look like 08 AAAAA0000A 1 Z and a check character.')
  if (checkDigit(g) !== g[14]) return no('The last character does not match the rest, so there is a typing mistake somewhere.')
  return { ok: true, value: g, state: g.slice(0, 2) }
}

// ---- One document --------------------------------------------------------

/** Same state means CGST and SGST (UTGST in some union territories). Another state means IGST. */
export function taxKind(sellerState, pos) {
  if (!sellerState || !pos) return null
  return sellerState !== pos ? 'IGST' : unionTerritory.has(pos) ? 'CGST+UTGST' : 'CGST+SGST'
}

export function calc(doc, sellerState) {
  const kind = taxKind(sellerState, doc.pos) || 'CGST+SGST', inter = kind === 'IGST'
  const disc = Math.min(10000, toBp(doc.discount || 0) ?? 0)
  const lines = doc.items.map((it) => {
    const bp = toBp(it.gst ?? doc.gstRate ?? 0) ?? 0
    const gross = mulDiv(toMilli(it.qty) ?? 0, toPaise(it.rate) ?? 0, 1000)
    const off = mulDiv(gross, disc, 10000), taxable = gross - off
    const igst = inter ? mulDiv(taxable, bp, 10000) : 0, half = inter ? 0 : mulDiv(taxable, bp, 20000)
    return { bp, gross, off, taxable, igst, cgst: half, sgst: half, tax: igst + half * 2 }
  })
  const add = (k) => lines.reduce((n, l) => n + l[k], 0)
  const t = { kind, inter, lines, gross: add('gross'), off: add('off'), taxable: add('taxable'), igst: add('igst'), cgst: add('cgst'), sgst: add('sgst'), tax: add('tax') }
  // Under reverse charge the buyer pays the tax to the government, so it is shown but not billed.
  const exact = t.taxable + (doc.reverse ? 0 : t.tax)
  t.total = doc.roundOff === false ? exact : mulDiv(exact, 1, 100) * 100
  t.round = t.total - exact
  const rates = new Map()
  lines.forEach((l) => { const r = rates.get(l.bp) || { bp: l.bp, taxable: 0, igst: 0, cgst: 0, sgst: 0, tax: 0 }; for (const k of ['taxable', 'igst', 'cgst', 'sgst', 'tax']) r[k] += l[k]; rates.set(l.bp, r) })
  t.rates = [...rates.values()].sort((a, b) => a.bp - b.bp)
  return t
}
export const pct = (bp) => `${bp / 100}%`

export function standing(doc, sellerState, today) {
  const c = calc(doc, sellerState), paid = (doc.payments || []).reduce((n, p) => n + p.amount, 0), balance = Math.max(0, c.total - paid)
  let status
  if (doc.cancelled) status = 'Cancelled'
  else if (doc.type === 'quote') status = doc.invoiceId ? 'Invoiced' : doc.due && doc.due < today ? 'Expired' : 'Open'
  else if (balance === 0) status = 'Paid'
  else if (doc.due && doc.due < today) status = 'Overdue'
  else status = paid > 0 ? 'Part paid' : 'Unpaid'
  const lateDays = status === 'Overdue' ? Math.round((Date.parse(today) - Date.parse(doc.due)) / 864e5) : 0
  return { ...c, paid, balance, status, lateDays }
}

/** Next number in a series: one more than the highest used, keeping the prefix and the padding. */
export function nextId(ids, prefix, first) {
  const used = ids.filter((i) => i.startsWith(prefix)).map((i) => Number(i.slice(prefix.length))).filter(Number.isFinite)
  return prefix + String(Math.max(first - 1, ...used) + 1).padStart(3, '0')
}
/** Rule 46(b): up to 16 characters, using letters, numbers, hyphen and slash. */
export const goodNumber = (id) => /^[A-Za-z0-9/-]{1,16}$/.test(id)

/** Which of the Rule 46 particulars this document already carries. */
export function rule46(doc, seller, c) {
  const reg = readGstin(doc.gstin), real = doc.items.filter((i) => String(i.desc).trim())
  const big = c.taxable >= 5000000
  return [
    ['Seller name, address and GSTIN', !!(seller.name && seller.address && readGstin(seller.gstin).ok), 'Add these in Seller details.'],
    ['Serial number, 16 characters or fewer', goodNumber(doc.id), 'Use letters, numbers, hyphen or slash.'],
    ['Date of issue', !!doc.date, 'Choose a date.'],
    ['Buyer name', !!String(doc.client).trim(), 'Add the buyer.'],
    reg.empty ? ['Buyer address', !!String(doc.address || '').trim() || !big, 'Needed for an unregistered buyer from ₹50,000.'] : ['Buyer GSTIN and address', reg.ok && !!String(doc.address || '').trim(), reg.ok ? 'Add the address.' : 'Correct the GSTIN.'],
    ['HSN or SAC code on each line', real.length > 0 && real.every((i) => /^(\d{4}|\d{6}|\d{8})$/.test(i.hsn || '')), 'Use 4, 6 or 8 digits.'],
    ['Description, quantity and value', real.length > 0 && real.length === doc.items.length, 'Describe each line.'],
    ['Place of supply', !!doc.pos, 'Choose a state.'],
    ['Tax rate and amount, split correctly', !!doc.pos, 'Set by the place of supply.'],
    ['Reverse charge, yes or no', true, ''],
  ]
}

// ---- GSTR-1 style summary ------------------------------------------------

/** Sorts a period's invoices into the GSTR-1 tables they would belong to. */
export function gstSummary(docs, sellerState, month) {
  const zero = () => ({ taxable: 0, igst: 0, cgst: 0, sgst: 0, tax: 0 })
  const into = (o, l) => { for (const k of ['taxable', 'igst', 'cgst', 'sgst', 'tax']) o[k] += l[k] }
  const all = docs.filter((d) => d.type !== 'quote' && (!month || (d.date || '').startsWith(month))), live = all.filter((d) => !d.cancelled)
  const b2b = [], b2cl = [], b2cs = new Map(), nil = new Map(), hsn = { B2B: new Map(), B2C: new Map() }, total = zero()
  for (const d of live) {
    const c = calc(d, sellerState), reg = readGstin(d.gstin).ok
    into(total, c)
    c.rates.filter((r) => r.bp === 0).forEach((r) => { const k = `${c.inter ? 'Inter-state' : 'Intra-state'}, ${reg ? 'registered' : 'unregistered'}`; nil.set(k, (nil.get(k) || 0) + r.taxable) })
    const taxed = c.rates.filter((r) => r.bp > 0)
    if (reg) taxed.forEach((r) => b2b.push({ d, total: c.total, ...r }))
    else if (c.inter && c.total > 10000000) taxed.forEach((r) => b2cl.push({ d, total: c.total, ...r }))
    else taxed.forEach((r) => { const k = `${d.pos}|${r.bp}`, o = b2cs.get(k) || { pos: d.pos, bp: r.bp, ...zero() }; into(o, r); b2cs.set(k, o) })
    c.lines.forEach((l, i) => { const it = d.items[i], k = `${it.hsn || 'Missing'}|${l.bp}|${it.unit || 'NA'}`, m = hsn[reg ? 'B2B' : 'B2C'], o = m.get(k) || { hsn: it.hsn || 'Missing', bp: l.bp, unit: it.unit || 'NA', qty: 0, ...zero() }; o.qty += toMilli(it.qty) ?? 0; into(o, l); m.set(k, o) })
  }
  const ids = all.map((d) => d.id).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  return { b2b, b2cl, b2cs: [...b2cs.values()].sort((a, b) => a.pos.localeCompare(b.pos) || a.bp - b.bp), nil: [...nil], hsnB2B: [...hsn.B2B.values()], hsnB2C: [...hsn.B2C.values()], total, issued: { from: ids[0], to: ids.at(-1), count: all.length, cancelled: all.length - live.length } }
}

// ---- Dates and old saves -------------------------------------------------

export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const plusDays = (n, from = new Date()) => iso(new Date(from.getFullYear(), from.getMonth(), from.getDate() + n))
export function toIso(v) { if (/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return v; const d = new Date(v); return v && !isNaN(d) ? iso(d) : '' }
export const nice = (v) => (v ? new Date(v + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

/** Invoices saved by the first version had a typed status, one GST rate and loose dates. Bring them up to date without losing anything. */
export function upgrade(inv, sellerState) {
  if (inv.v === 2) return inv
  const due = toIso(inv.due), g = readGstin(inv.gstin), code = String(inv.gstin || '').slice(0, 2)
  const pos = inv.pos || (g.ok ? g.state : states[code] ? code : inv.taxType === 'IGST' ? '' : sellerState)
  const doc = { ...inv, v: 2, type: 'invoice', id: String(inv.id), due, date: toIso(inv.date) || (due ? plusDays(-15, new Date(due + 'T00:00')) : plusDays(0)), pos, address: inv.address || '', items: (inv.items || []).map((i) => ({ hsn: '', unit: '', ...i, gst: i.gst ?? inv.gstRate ?? 18 })), payments: inv.payments || [] }
  if (inv.status === 'Paid' && !doc.payments.length) doc.payments = [{ id: 'old', date: due || doc.date, amount: calc(doc, sellerState).total, mode: 'Marked as paid', note: '' }]
  return doc
}
