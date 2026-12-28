// Real, scannable labels: Code 128 (set B) and QR (byte mode, error correction M, versions 1 to 3).
const W = '212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232,2331112'.split(',')
export const code128Widths = (text) => { const v = [104, ...[...text].map((c) => c.charCodeAt(0) - 32)]; v.push(v.reduce((n, x, i) => n + x * (i || 1), 0) % 103, 106); return v.map((x) => W[x]).join('') }
export function barcodeSvg(text, h = 60) {
  let x = 10, d = ''
  ;[...code128Widths(text)].forEach((w, i) => { if (i % 2 === 0) d += `M${x} 0h${w}v${h}h-${w}z`; x += Number(w) })
  return `<svg class="barcode" viewBox="0 0 ${x + 10} ${h}" preserveAspectRatio="none" role="img" aria-label="Barcode for ${text}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${x + 10}v${h}H0z"/><path d="${d}"/></svg>`
}

const EXP = [], LOG = []
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285 }
const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0)
function ecc(data, n) {
  let gen = [1]
  for (let i = 0; i < n; i++) { const next = Array(gen.length + 1).fill(0); gen.forEach((g, j) => { next[j] ^= g; next[j + 1] ^= mul(g, EXP[i]) }); gen = next }
  const rem = [...data, ...Array(n).fill(0)]
  data.forEach((_, i) => { const f = rem[i]; if (f) gen.forEach((g, j) => { rem[i + j] ^= mul(g, f) }) })
  return rem.slice(data.length)
}
const masks = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => ((r * c) % 2) + ((r * c) % 3), (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2]
export function qr(text) {
  const bytes = [...new TextEncoder().encode(text)], ver = [[16, 10], [28, 16], [44, 26]].findIndex(([d]) => bytes.length <= d - 2) + 1
  if (!ver) throw new Error('Too long for this label')
  const [dataLen, ecLen] = [[16, 10], [28, 16], [44, 26]][ver - 1], n = 17 + ver * 4
  const bits = []; const put = (v, k) => { for (let i = k - 1; i >= 0; i--) bits.push((v >> i) & 1) }
  put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8)); put(0, Math.min(4, dataLen * 8 - bits.length)); while (bits.length % 8) bits.push(0)
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0; data.length < dataLen; p++) data.push(p % 2 ? 17 : 236)
  const stream = [...data, ...ecc(data, ecLen)].flatMap((b) => Array.from({ length: 8 }, (_, i) => (b >> (7 - i)) & 1))
  const base = Array.from({ length: n }, () => Array(n).fill(null)), set = (r, c, v) => { if (r >= 0 && c >= 0 && r < n && c < n) base[r][c] = v }
  for (const [r, c] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) set(r + i, c + j, i >= 0 && i < 7 && j >= 0 && j < 7 && (i % 6 === 0 || j % 6 === 0 || (i > 1 && i < 5 && j > 1 && j < 5)) ? 1 : 0)
  if (ver > 1) { const a = n - 7; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(a + i, a + j, Math.max(Math.abs(i), Math.abs(j)) !== 1 ? 1 : 0) }
  for (let i = 8; i < n - 8; i++) { base[6][i] = base[i][6] = i % 2 ? 0 : 1 }
  for (let i = 0; i < 9; i++) { if (base[8][i] === null) base[8][i] = 0; if (base[i][8] === null) base[i][8] = 0 } for (let i = 0; i < 8; i++) { base[8][n - 1 - i] = 0; base[n - 1 - i][8] = 0 }
  const free = base.map((r) => r.map((v) => v === null)); let k = 0, up = true
  for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let s = 0; s < n; s++) { const r = up ? n - 1 - s : s; for (const x of [c, c - 1]) if (free[r][x]) base[r][x] = stream[k++] ?? 0 } up = !up }
  let best = null
  masks.forEach((f, m) => {
    const g = base.map((row, r) => row.map((v, c) => (free[r][c] && !f(r, c) ? v ^ 1 : v)))
    let fmt = m, rem = m; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537); fmt = ((m << 10) | rem) ^ 0x5412 // level M is 00
    const bit = (i) => (fmt >> i) & 1
    for (let i = 0; i < 6; i++) g[i][8] = bit(i); g[7][8] = bit(6); g[8][8] = bit(7); g[8][7] = bit(8); for (let i = 9; i < 15; i++) g[8][14 - i] = bit(i)
    for (let i = 0; i < 8; i++) g[8][n - 1 - i] = bit(i); for (let i = 8; i < 15; i++) g[n - 15 + i][8] = bit(i); g[n - 8][8] = 1
    let p = 0; const lines = [...g, ...g.map((_, c) => g.map((r) => r[c]))]
    lines.forEach((l) => { const s = l.join(''); for (const run of s.match(/0{5,}|1{5,}/g) || []) p += run.length - 2; for (let i = 0; i <= n - 11; i++) if (['10111010000', '00001011101'].includes(s.slice(i, i + 11))) p += 40 })
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) if (g[r][c] === g[r][c + 1] && g[r][c] === g[r + 1][c] && g[r][c] === g[r + 1][c + 1]) p += 3
    p += Math.floor(Math.abs((g.flat().filter(Boolean).length * 20) / (n * n) - 10)) * 10
    if (!best || p < best.p) best = { p, g }
  })
  return best.g
}
export function qrSvg(text) {
  const g = qr(text), n = g.length + 8
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="QR code for ${text}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path d="${g.map((r, y) => r.map((v, x) => (v ? `M${x + 4} ${y + 4}h1v1h-1z` : '')).join('')).join('')}"/></svg>`
}
export const patternTable = W
