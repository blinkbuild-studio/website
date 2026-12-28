/* ---------- sample data ---------- */
const TEAM = [
  { id: 'meera', name: 'Meera Kapoor', role: 'Hair', cats: ['Hair'], off: 1 },
  { id: 'kabir', name: 'Kabir Rao', role: 'Hair', cats: ['Hair'], off: 4 },
  { id: 'rohan', name: 'Rohan Verma', role: 'Skin and spa', cats: ['Skin', 'Spa'], off: 3 },
  { id: 'farah', name: 'Farah Khan', role: 'Skin and spa', cats: ['Skin', 'Spa'], off: 0 },
  { id: 'ananya', name: 'Ananya Jain', role: 'Bridal, makeup and hair', cats: ['Bridal', 'Hair'], off: 5 },
]
const CATALOG = [
  { id: 1, cat: 'Hair', name: 'Signature Haircut & Blowdry', dur: 45, price: 1200, text: 'Wash, cut and finish' },
  { id: 8, cat: 'Hair', name: 'Root Touch-up', dur: 45, price: 1500, text: 'Colour on new growth only' },
  { id: 9, cat: 'Hair', name: 'All-over Colour', dur: 90, price: 3200, text: 'One shade from root to tip' },
  { id: 3, cat: 'Hair', name: 'Balayage Color Gloss', dur: 75, price: 3600, text: 'Hand-painted, lighter towards the ends' },
  { id: 2, cat: 'Hair', name: 'Keratin Smooth Therapy', dur: 90, price: 4500, text: 'Smoothing treatment, then blowdry' },
  { id: 4, cat: 'Skin', name: 'Hydra-Glow Facial', dur: 60, price: 2400, text: 'Cleanse, steam, mask and massage' },
  { id: 5, cat: 'Skin', name: 'Vitamin-C Brightening Peel', dur: 45, price: 1900, text: 'Includes a skin check first' },
  { id: 6, cat: 'Spa', name: 'Aromatherapy Deep Massage', dur: 60, price: 2800, text: 'Full body, oil of your choice' },
  { id: 10, cat: 'Spa', name: 'Head & Shoulder Massage', dur: 30, price: 900, text: 'Seated, good while someone else is busy' },
  { id: 7, cat: 'Bridal', name: 'HD Bridal Makeup Trial', dur: 90, price: 5500, text: 'Two looks, photographed for you' },
]
const CATS = ['Hair', 'Skin', 'Spa', 'Bridal']
const NATURAL = { id: 'natural', name: 'Natural black', hex: '#1d1815' }
const SHADES = [NATURAL, { id: 'espresso', name: 'Espresso', hex: '#4a2c1c' }, { id: 'chestnut', name: 'Chestnut', hex: '#7d3f1f' }, { id: 'honey', name: 'Honey', hex: '#b97a3c' }, { id: 'copper', name: 'Copper', hex: '#a8431b' }, { id: 'wine', name: 'Wine', hex: '#6e1433' }, { id: 'midnight', name: 'Midnight blue', hex: '#20327c' }]
const LOOK = {
  length: { label: 'Length', options: { crop: 'Crop', bob: 'Bob', shoulder: 'Shoulder', long: 'Long' } },
  texture: { label: 'Finish', options: { straight: 'Straight', wavy: 'Wavy', curly: 'Curly' } },
  place: { label: 'Where the colour goes', options: { all: 'All over', roots: 'Roots', balayage: 'Balayage' } },
}
const OPEN = 600, CLOSE = 1200, STEP = 30, SHUT_DAY = 2, WEEKS = 6, MAX_PEOPLE = 4, MAX_WAIT = 30

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id)
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const inr = (n) => '₹' + n.toLocaleString('en-IN')
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }
const clock = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'am' : 'pm'}`
const long = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`)
const service = (id) => CATALOG.find((s) => s.id === id)
const person = (id) => TEAM.find((t) => t.id === id)
// Dates are plain YYYY-MM-DD strings in salon (India) time, so they mean the same thing in every browser.
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, p.value]))
const TODAY = `${parts.year}-${parts.month}-${parts.day}`, NOW = Number(parts.hour) * 60 + Number(parts.minute)
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const weekday = (d) => new Date(d + 'T00:00:00Z').getUTCDay()
const say = (d, o) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { timeZone: 'UTC', ...o })
const fullDay = (d) => say(d, { weekday: 'long', day: 'numeric', month: 'long' })
const nearDay = (d) => (d === TODAY ? 'Today' : d === addDays(TODAY, 1) ? 'Tomorrow' : say(d, { weekday: 'short', day: 'numeric', month: 'short' }))

/* ---------- state ---------- */
const stored = read('vc_bookings', [])
let bookings = Array.isArray(stored) ? stored.filter((b) => b && b.ref) : []
const draft = read('vc_draft', null) || {}
const cleanPeople = (list) => { const p = (Array.isArray(list) ? list : []).slice(0, MAX_PEOPLE).map((x, i) => ({ name: String(x?.name || (i ? `Guest ${i}` : 'You')).slice(0, 30), ids: [...new Set(x?.ids || [])].filter(service) })); return p.length ? p : [{ name: 'You', ids: [1, 4] }] }
const cleanLook = (l) => ({ length: LOOK.length.options[l?.length] ? l.length : 'long', texture: LOOK.texture.options[l?.texture] ? l.texture : 'wavy', place: LOOK.place.options[l?.place] ? l.place : 'balayage', shade: SHADES.some((s) => s.id === l?.shade) ? l.shade : 'chestnut' })
let people = cleanPeople(draft.people), look = cleanLook(draft.look), wants = draft.wants || {}
let current = 0, week = 0, day = TODAY, pick = null, promo = '', moving = null, lookFor = null
const keep = () => write('vc_draft', { people, look, wants })

/* ---------- availability ---------- */
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296 }
const busyCache = new Map()
/** Sample diary: the same person and date always give the same busy times. */
function sampleBusy(id, d) {
  const key = id + d
  if (!busyCache.has(key)) {
    const out = []
    if (person(id).off === weekday(d)) out.push([OPEN, CLOSE])
    else { let t = OPEN + Math.floor(hash(key) * 4) * 30, i = 0; while (t < CLOSE) { const len = 30 + Math.floor(hash(key + i) * 4) * 30; if (hash(key + 'k' + i) < .52) out.push([t, Math.min(CLOSE, t + len)]); t += len + Math.floor(hash(key + 'g' + i) * 4) * 30; i++ } }
    busyCache.set(key, out)
  }
  return busyCache.get(key)
}
function busy(id, d) {
  const own = bookings.filter((b) => b.status === 'Confirmed' && b.date === d && b.ref !== moving?.ref).flatMap((b) => tasksOf(b).filter((t) => t.who === id).map((t) => [t.start, t.end]))
  return [...sampleBusy(id, d), ...own]
}
/**
 * Fits everyone's treatments into the day from a given start. People are looked after side by side when
 * there are enough stylists, nobody has two treatments at once, and nobody waits more than half an hour.
 */
function plan(d, start) {
  if (weekday(d) === SHUT_DAY || d < TODAY || (d === TODAY && start < NOW + 60)) return null
  const diary = Object.fromEntries(TEAM.map((t) => [t.id, [...busy(t.id, d)]]))
  const lanes = people.map((p, i) => ({ i, at: start, left: [...p.ids] })).filter((l) => l.left.length), tasks = []
  if (!lanes.length) return null
  while (lanes.some((l) => l.left.length)) {
    const lane = lanes.filter((l) => l.left.length).sort((a, b) => a.at - b.at)[0]
    let best = null
    for (const id of lane.left) {
      const s = service(id), able = TEAM.filter((t) => t.cats.includes(s.cat) && (!wants[s.cat] || wants[s.cat] === t.id))
      for (const t of able) for (let at = lane.at; at <= lane.at + MAX_WAIT; at += 15) {
        if (best && at >= best.start) break
        if (at + s.dur <= CLOSE && !diary[t.id].some(([a, b]) => at < b && at + s.dur > a)) { best = { person: lane.i, id, who: t.id, start: at, end: at + s.dur }; break }
      }
    }
    if (!best) return null
    tasks.push(best); diary[best.who].push([best.start, best.end]); lane.at = best.end; lane.left.splice(lane.left.indexOf(best.id), 1)
  }
  const from = Math.min(...tasks.map((t) => t.start))
  return from === start ? { date: d, start, end: Math.max(...tasks.map((t) => t.end)), tasks: tasks.sort((a, b) => a.start - b.start || a.person - b.person) } : null
}
const starts = Array.from({ length: (CLOSE - OPEN) / STEP }, (_, i) => OPEN + i * STEP)
const dayPlans = (d) => starts.map((s) => plan(d, s)).filter(Boolean)
const firstDay = addDays(TODAY, -((weekday(TODAY) + 6) % 7)) // Monday of this week
const weekDays = () => Array.from({ length: 7 }, (_, i) => addDays(firstDay, week * 7 + i))
function soonest(n) { const out = []; for (let i = 0; i < 21 && out.length < n; i++) { const p = dayPlans(addDays(TODAY, i)); if (p.length) out.push(p[0]) } return out }

/* ---------- money ---------- */
function totals() {
  const items = people.flatMap((p) => p.ids.map(service)), sub = items.reduce((a, s) => a + s.price, 0)
  const off = promo === 'WELCOME15' ? Math.round(sub * .15) : promo === 'GLOW500' && sub >= 1500 ? 500 : 0
  return { items, sub, off, total: Math.max(0, sub - off), dur: items.reduce((a, s) => a + s.dur, 0) }
}

/* ---------- drawing the page ---------- */
const shade = () => SHADES.find((s) => s.id === look.shade)
const coloured = () => look.shade !== 'natural'
const lookIds = () => (coloured() ? [1, { all: 9, roots: 8, balayage: 3 }[look.place]] : [1])
const lookText = (l) => { const s = SHADES.find((x) => x.id === l.shade) || NATURAL; const cut = `${LOOK.length.options[l.length]}, ${LOOK.texture.options[l.texture].toLowerCase()}`; return s === NATURAL ? `${cut}, natural colour` : `${cut}, ${s.name.toLowerCase()} ${{ all: 'all over', roots: 'at the roots', balayage: 'balayage' }[l.place]}` }
const choice = (group, value, label, on, extra = '') => `<label class="opt"><input type="radio" name="${group}" value="${value}" ${on ? 'checked' : ''}/><span>${extra}${esc(label)}</span></label>`

function drawLook() {
  $('lookControls').innerHTML = ['length', 'texture'].map((k) => `<fieldset><legend>${LOOK[k].label}</legend><div class="opts">${Object.entries(LOOK[k].options).map(([v, l]) => choice(k, v, l, look[k] === v)).join('')}</div></fieldset>`).join('')
    + `<fieldset><legend>Colour</legend><div class="opts shades">${SHADES.map((s) => choice('shade', s.id, s.name, look.shade === s.id, `<i style="background:${s.hex}"></i>`)).join('')}</div></fieldset>`
    + `<fieldset id="placeSet" ${coloured() ? '' : 'disabled'}><legend>${LOOK.place.label}</legend><div class="opts">${Object.entries(LOOK.place.options).map(([v, l]) => choice('place', v, l, look.place === v)).join('')}</div></fieldset>`
  drawLookNotes()
}
function drawLookNotes() {
  const items = lookIds().map(service)
  $('placeSet').disabled = !coloured()
  $('lookLine').textContent = lookText(look)
  $('lookNeeds').innerHTML = `<strong>${items.map((s) => esc(s.name)).join(' + ')}</strong><span>${long(items.reduce((a, s) => a + s.dur, 0))}, ${inr(items.reduce((a, s) => a + s.price, 0))}. Real results depend on your hair, so a stylist would confirm first.</span>`
}
function drawPeople() {
  $('people').innerHTML = people.map((p, i) => `<div class="who ${i === current ? 'on' : ''}"><button type="button" data-do="person" data-i="${i}" aria-pressed="${i === current}"><strong>${esc(p.name)}</strong><span>${p.ids.length ? `${p.ids.length} ${p.ids.length === 1 ? 'treatment' : 'treatments'}` : 'Nothing yet'}</span></button>${i ? `<button type="button" class="round" data-do="drop" data-i="${i}" aria-label="Remove ${esc(p.name)}">&#10005;</button>` : ''}</div>`).join('')
    + (people.length < MAX_PEOPLE ? `<button type="button" class="btn ghost" data-do="guest">Add a person</button>` : '')
    + (current ? `<div class="rename"><label for="guestName">Guest name</label><input id="guestName" maxlength="30" value="${esc(people[current].name)}" /></div>` : '')
  $('menuFor').textContent = people.length > 1 ? `for ${current ? people[current].name : 'you'}` : ''
}
function drawMenu() {
  const mine = people[current].ids
  $('menu').innerHTML = CATS.map((c) => `<div class="menu-cat"><h3>${c}</h3><ul>${CATALOG.filter((s) => s.cat === c).map((s) => { const on = mine.includes(s.id); return `<li><label class="${on ? 'on' : ''}"><input type="checkbox" data-service="${s.id}" ${on ? 'checked' : ''}/><span class="nm">${esc(s.name)}<small>${esc(s.text)}</small></span><span class="mins">${s.dur} min</span><span class="cost">${inr(s.price)}</span></label></li>` }).join('')}</ul></div>`).join('')
}
function drawTeam() {
  const used = CATS.filter((c) => people.some((p) => p.ids.some((id) => service(id).cat === c)))
  $('team').innerHTML = used.length ? used.map((c) => `<fieldset class="team-row"><legend>${c}</legend><div class="opts">${choice('want-' + c, '', 'Anyone free', !wants[c])}${TEAM.filter((t) => t.cats.includes(c)).map((t) => choice('want-' + c, t.id, t.name, wants[c] === t.id)).join('')}</div></fieldset>`).join('') + '<p class="small">“Anyone free” gives you the most times to choose from. The team is sample data.</p>' : '<p class="empty">Choose a treatment first and the people who do it will show here.</p>'
}
const same = (p) => pick && p && pick.date === p.date && pick.start === p.start
const withWhom = (p) => [...new Set(p.tasks.map((t) => person(t.who).name.split(' ')[0]))].join(' and ')
function drawWeek() {
  const some = people.some((p) => p.ids.length), days = weekDays()
  $('weekLabel').textContent = `${say(days[0], { day: 'numeric', month: 'short' })} to ${say(days[6], { day: 'numeric', month: 'short' })}`
  $('prevWeek').disabled = week === 0; $('nextWeek').disabled = week === WEEKS - 1
  if (!some) { $('soonest').innerHTML = ''; $('week').innerHTML = '<p class="empty">Add at least one treatment to see times that fit.</p>'; return }
  const early = soonest(3)
  $('soonest').innerHTML = early.length ? `<div class="soon"><span>Soonest</span>${early.map((p) => `<button type="button" class="btn ghost ${same(p) ? 'picked' : ''}" data-do="time" data-d="${p.date}" data-s="${p.start}">${nearDay(p.date)}, ${clock(p.start)}</button>`).join('')}</div>` : '<p class="empty">No time in the next three weeks fits everyone. Try “Anyone free”, or split the visit.</p>'
  if (!days.includes(day)) day = days.find((d) => d >= TODAY) || days[0]
  const plans = Object.fromEntries(days.map((d) => [d, dayPlans(d)]))
  const label = (p) => `${fullDay(p.date)}, ${clock(p.start)} to ${clock(p.end)}, with ${withWhom(p)}`
  let first = true
  const cell = (d, s) => { const p = plans[d].find((x) => x.start === s); if (!p) return '<i></i>'; const on = same(p), tab = on || (first && !days.some((x) => plans[x].some(same))); if (tab) first = false; return `<button type="button" data-do="time" data-d="${d}" data-s="${s}" data-e="${p.end}" tabindex="${tab ? 0 : -1}" aria-pressed="${!!on}" aria-label="${label(p)}">${clock(s).replace(/ .m/, '')}</button>` }
  const why = (d) => (d < TODAY ? 'Past' : weekday(d) === SHUT_DAY ? 'Closed' : plans[d].length ? `${plans[d].length} times` : 'Full')
  $('week').innerHTML = `
    <div class="grid" role="group" aria-label="Times this week. Use the arrow keys to move between times.">
      <div class="hours" aria-hidden="true"><b></b>${starts.map((s) => `<span>${s % 60 ? '' : clock(s).replace(':00', '')}</span>`).join('')}</div>
      ${days.map((d) => `<div class="day ${d < TODAY || weekday(d) === SHUT_DAY ? 'shut' : ''}" data-day="${d}"><b class="${d === TODAY ? 'today' : ''}">${say(d, { weekday: 'short' })}<em>${say(d, { day: 'numeric' })}</em><small>${why(d)}</small></b><div class="cells">${starts.map((s) => cell(d, s)).join('')}${pick?.date === d ? block(pick) : ''}<div class="ghost" hidden></div></div></div>`).join('')}
    </div>
    <div class="phone">
      <div class="strip" role="group" aria-label="Day">${days.map((d) => `<button type="button" data-do="day" data-d="${d}" aria-pressed="${d === day}" ${plans[d].length ? '' : 'disabled'} aria-label="${fullDay(d)}, ${why(d)}">${say(d, { weekday: 'short' })}<em>${say(d, { day: 'numeric' })}</em><small>${why(d)}</small></button>`).join('')}</div>
      <div class="times" role="group" aria-label="Times on ${fullDay(day)}">${plans[day].map((p) => `<button type="button" data-do="time" data-d="${p.date}" data-s="${p.start}" aria-pressed="${!!same(p)}" aria-label="${label(p)}"><strong>${clock(p.start)}</strong><small>until ${clock(p.end)}</small></button>`).join('') || '<p class="empty">Nothing free on this day.</p>'}</div>
    </div>`
}
/** The chosen visit, drawn to scale over the day: one lane for each person. */
function block(p) {
  const who = [...new Set(p.tasks.map((t) => t.person))], pc = (m) => ((m - OPEN) / (CLOSE - OPEN)) * 100
  return `<div class="block" aria-hidden="true">${p.tasks.map((t) => `<span class="c-${service(t.id).cat}" style="top:${pc(t.start)}%;height:${((t.end - t.start) / (CLOSE - OPEN)) * 100}%;left:${(who.indexOf(t.person) / who.length) * 100}%;width:${100 / who.length}%">${t.start === p.start && t.person === p.tasks[0].person ? clock(p.start).replace(/ .m/, '') : ''}</span>`).join('')}</div>`
}
function drawVisit() {
  const t = totals(), any = t.items.length > 0
  const lane = (p, i) => {
    if (!p.ids.length) return people.length > 1 ? `<div class="lane"><h3>${esc(p.name)}</h3><p class="small">Nothing chosen yet.</p></div>` : ''
    const rows = pick ? pick.tasks.filter((x) => x.person === i) : p.ids.map((id) => ({ id, start: null }))
    let last = null
    const html = rows.map((x) => { const s = service(x.id), gap = last !== null && x.start > last ? `<li class="gap">${x.start - last} min break</li>` : ''; last = x.end ?? null; return `${gap}<li class="c-${s.cat}" style="--m:${s.dur}"><div><strong>${esc(s.name)}</strong><span>${x.start !== null ? `${clock(x.start)}, ${esc(person(x.who).name)}` : `${s.dur} min`}</span></div><button type="button" class="round" data-do="remove" data-i="${i}" data-s="${s.id}" aria-label="Remove ${esc(s.name)}${people.length > 1 ? ` for ${esc(p.name)}` : ''}">&#10005;</button></li>` }).join('')
    return `<div class="lane">${people.length > 1 ? `<h3>${esc(p.name)}</h3>` : ''}<ol>${html}</ol></div>`
  }
  $('visit').innerHTML = any ? `<p class="visit-time">${pick ? `<strong>${fullDay(pick.date)}</strong><span>${clock(pick.start)} to ${clock(pick.end)}, ${long(pick.end - pick.start)}</span>` : `<strong>No time chosen yet</strong><span>${long(t.dur)} of treatments</span>`}</p>${lookFor !== null && people[lookFor] ? `<p class="look-chip"><i style="background:${shade().hex}"></i>${esc(lookText(look))}<button type="button" class="round" data-do="unlook" aria-label="Remove the look note">&#10005;</button></p>` : ''}<div class="lanes">${people.map(lane).join('')}</div>` : '<p class="empty">Your treatments will line up here, drawn to the length of time they take.</p>'
  $('totals').innerHTML = any ? `<dl><dt>Treatments</dt><dd>${inr(t.sub)}</dd>${t.off ? `<dt>${promo}</dt><dd>&minus;${inr(t.off)}</dd>` : ''}<dt class="t">Total</dt><dd class="t">${inr(t.total)}</dd></dl><p class="small">You would pay at the salon.</p>` : ''
  $('dock').innerHTML = any ? `<div><strong>${inr(t.total)}</strong><span>${pick ? `${nearDay(pick.date)}, ${clock(pick.start)}` : long(t.dur)}</span></div><a class="btn violet" href="${pick ? '#h-you' : '#when'}">${pick ? 'Your details' : 'Choose a time'}</a>` : ''
  $('confirm').textContent = moving ? 'Save the new time' : 'Save booking'
  promoNote()
}
function promoNote() {
  if (!promo) return
  const t = totals(), m = $('promoMsg'); m.className = 'small'
  m.innerHTML = promo === 'GLOW500' && t.sub < 1500 ? `GLOW500 starts working when treatments reach ₹1,500. You are at ${inr(t.sub)}.` : `${promo === 'WELCOME15' ? '15% off' : '₹500 off'} applied. <button type="button" class="link" data-do="nopromo">Remove code</button>`
}
function drawCount() { $('bkCount').textContent = bookings.filter((b) => b.status === 'Confirmed').length }
/** Redraws after a change. The chosen time stays if the new plan still fits there. */
function refresh() {
  if (pick) pick = plan(pick.date, pick.start)
  drawPeople(); drawMenu(); drawTeam(); drawWeek(); drawVisit(); drawCount(); keep()
}

/* ---------- saved bookings ---------- */
const slotMinutes = (s) => { const m = /(\d+):(\d+)\s*(AM|PM)/i.exec(s || ''); return m ? (Number(m[1]) % 12 + (/pm/i.test(m[3]) ? 12 : 0)) * 60 + Number(m[2]) : OPEN }
/** Works for bookings made by the first version of this demo too, which stored names only. */
function tasksOf(b) {
  if (Array.isArray(b.tasks)) return b.tasks.filter((t) => service(t.id) && person(t.who))
  let at = slotMinutes(b.slot); const who = TEAM.find((t) => t.name === b.specialist)?.id || TEAM[0].id
  return (b.services || []).map((n) => CATALOG.find((s) => s.name === n)).filter(Boolean).map((s) => { const t = { person: 0, id: s.id, who, start: at, end: at + s.dur }; at += s.dur; return t })
}
const span = (b) => { const t = tasksOf(b); return t.length ? [Math.min(...t.map((x) => x.start)), Math.max(...t.map((x) => x.end))] : [slotMinutes(b.slot), slotMinutes(b.slot) + (b.dur || 30)] }
const peopleOf = (b) => b.people || [{ name: 'You', ids: tasksOf(b).map((t) => t.id) }]

function save() {
  const t = totals(), old = moving
  const b = {
    ref: old?.ref || 'BB-' + Math.floor(1000 + Math.random() * 9000), uid: old?.uid || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, seq: old ? (old.seq || 0) + 1 : 0,
    name: $('cname').value.trim(), phone: $('cphone').value.trim(), note: $('cnote').value.trim(), date: pick.date, slot: clock(pick.start).toUpperCase(),
    specialist: withWhom(pick), services: t.items.map((s) => s.name), dur: pick.end - pick.start, total: t.total, promo: t.off ? promo : '', status: 'Confirmed',
    people: people.map((p) => ({ ...p })), tasks: pick.tasks, look: lookFor !== null ? { ...look, person: lookFor } : null,
  }
  bookings = old ? bookings.map((x) => (x.ref === old.ref ? b : x)) : [b, ...bookings]
  const kept = write('vc_bookings', bookings)
  moving = null; pick = null; promo = ''; lookFor = null; $('promoInput').value = ''; $('cnote').value = ''
  $('promoMsg').textContent = 'Try WELCOME15 for 15% off, or GLOW500 for ₹500 off visits from ₹1,500.'; $('promoMsg').className = 'small'
  drawMoving(); refresh(); showDone(b, !!old, kept)
}
const summary = (b) => { const list = peopleOf(b); return `<ul class="tasks">${tasksOf(b).map((t) => `<li class="c-${service(t.id).cat}"><span>${clock(t.start)}</span><div><strong>${esc(service(t.id).name)}</strong><small>${list.length > 1 ? esc(list[t.person]?.name || '') + ', ' : ''}with ${esc(person(t.who).name)}</small></div></li>`).join('')}</ul>${b.look ? `<p class="small">Look: ${esc(lookText(b.look))}</p>` : ''}` }
function showDone(b, moved, kept) {
  const [s, e] = span(b)
  $('done').innerHTML = `<h2 id="doneTitle">${moved ? 'New time saved in this demo' : 'Saved in this demo'}</h2><p class="when-big">${fullDay(b.date)}<br />${clock(s)} to ${clock(e)}</p>${summary(b)}<p><strong>${inr(b.total)}</strong> for ${esc(b.name)}, reference <strong>${b.ref}</strong></p><p class="small">${kept ? 'It is stored in this browser only.' : 'This browser blocks storage, so it will be gone when you close the page.'} No salon has received it.</p><div class="row"><button type="button" class="btn violet" data-do="ics" data-ref="${b.ref}">Add to my calendar</button><button type="button" class="btn ghost" data-do="close">Done</button></div>`
  $('done').showModal()
}
function drawBookings(message = '') {
  const card = (b) => {
    const [s, e] = span(b), on = b.status === 'Confirmed', past = b.date < TODAY
    return `<article class="${on ? '' : 'off'}"><header><strong>${say(b.date, { weekday: 'short', day: 'numeric', month: 'short' })}, ${clock(s)} to ${clock(e)}</strong><span>${on ? (past ? 'Past' : 'Booked') : 'Cancelled'}</span></header>${summary(b)}<p class="small">${esc(b.name)}, ${b.ref}, ${inr(b.total)}</p><div class="row">${on && !past ? `<button type="button" class="btn ghost" data-do="move" data-ref="${b.ref}">Change time</button><button type="button" class="btn ghost" data-do="ics" data-ref="${b.ref}">Calendar file</button><button type="button" class="btn ghost" data-do="cancel" data-ref="${b.ref}">Cancel</button>` : `<button type="button" class="btn ghost" data-do="again" data-ref="${b.ref}">Book this again</button>`}</div></article>`
  }
  const sorted = [...bookings].sort((a, b) => (b.status === 'Confirmed') - (a.status === 'Confirmed') || (a.date + span(a)[0]).localeCompare(b.date + span(b)[0]))
  $('bookings').innerHTML = `<div class="side-head"><h2 id="bookingsTitle">My bookings</h2><button type="button" class="round" data-do="close" aria-label="Close my bookings">&#10005;</button></div><div role="status">${message}</div>${sorted.map(card).join('') || '<p class="empty">Nothing saved yet. Bookings you make in this demo are kept here, in this browser.</p>'}`
}
function load(b, move) {
  people = cleanPeople(peopleOf(b)); current = 0; wants = {}; moving = move ? b : null; lookFor = null
  if (b.look) { look = cleanLook(b.look); lookFor = people[b.look.person] ? b.look.person : null; drawLook(); mirror?.set(lookColours()) }
  promo = b.promo || ''; $('promoInput').value = promo; $('cname').value = b.name || ''; $('cphone').value = b.phone || ''; $('cnote').value = b.note || ''
  pick = null; week = move ? Math.max(0, Math.min(WEEKS - 1, Math.floor((Date.parse(b.date) - Date.parse(firstDay)) / 6048e5))) : 0; day = move && b.date >= TODAY ? b.date : TODAY
  $('bookings').close(); drawMoving(); refresh(); $('when').scrollIntoView({ block: 'start' }); $('h-when').tabIndex = -1; $('h-when').focus({ preventScroll: true })
}
function drawMoving() {
  $('moving').hidden = !moving
  if (moving) $('moving').innerHTML = `<p><strong>Changing ${moving.ref}.</strong> It stays at ${say(moving.date, { weekday: 'short', day: 'numeric', month: 'short' })}, ${clock(span(moving)[0])} until you save a new time.</p><button type="button" class="btn ghost" data-do="stopmove">Keep the old time</button>`
}

/* ---------- calendar file ---------- */
function ics(b) {
  const [s, e] = span(b), t = (m) => `${b.date.replace(/-/g, '')}T${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`, text = (v) => String(v).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1')
  const list = peopleOf(b), about = tasksOf(b).map((x) => `${clock(x.start)} ${service(x.id).name}${list.length > 1 ? ` (${list[x.person]?.name})` : ''} with ${person(x.who).name}`).join('\n')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//blinkbuild.studio//Salon demo//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE', 'BEGIN:VEVENT',
    `UID:${b.uid || b.ref}@salon-demo.blinkbuild-studio.github.io`, `SEQUENCE:${b.seq || 0}`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;TZID=Asia/Kolkata:${t(s)}`, `DTEND;TZID=Asia/Kolkata:${t(e)}`,
    `SUMMARY:${text('Salon visit (demo booking)')}`, `DESCRIPTION:${text(`${about}\nReference ${b.ref}. Made in a demo by blinkbuild.studio, no real salon is booked.`)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Salon visit (demo booking)', 'TRIGGER:-PT2H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR']
  const enc = new TextEncoder(), fold = (l) => { let out = '', n = 0; for (const c of l) { const w = enc.encode(c).length; if (n + w > 73) { out += '\r\n '; n = 1 } out += c; n += w } return out }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' })); a.download = `salon-visit-${b.ref}.ics`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

/* ---------- actions ---------- */
/** Puts focus back on the same control after a section has been redrawn. */
function refocus(sel) { document.querySelector(sel)?.focus({ preventScroll: true }) }
const actions = {
  person(d) { current = Number(d.i); drawPeople(); drawMenu(); refocus(`[data-do="person"][data-i="${d.i}"]`) },
  guest() { people.push({ name: `Guest ${people.length}`, ids: [] }); current = people.length - 1; refresh(); refocus('#guestName') },
  drop(d) { const i = Number(d.i); people.splice(i, 1); if (lookFor === i) lookFor = null; else if (lookFor > i) lookFor--; current = Math.min(current, people.length - 1); refresh(); refocus('[data-do="guest"]') },
  remove(d) { const p = people[d.i]; p.ids = p.ids.filter((x) => x !== Number(d.s)); refresh(); refocus('#visit [data-do="remove"]') },
  time(d) { pick = plan(d.d, Number(d.s)); if (!pick) return refresh(); day = d.d; week = Math.max(0, Math.floor((Date.parse(d.d) - Date.parse(firstDay)) / 6048e5)); $('formErr').textContent = ''; drawWeek(); drawVisit(); refocus(`${innerWidth > 760 ? '.grid' : '.times'} [data-d="${d.d}"][data-s="${d.s}"]`) },
  day(d) { day = d.d; drawWeek(); refocus(`.strip [data-d="${d.d}"]`) },
  unlook() { lookFor = null; drawVisit() },
  nopromo() { promo = ''; $('promoInput').value = ''; $('promoMsg').textContent = 'Code removed.'; drawVisit(); $('promoInput').focus() },
  ics(d) { const b = bookings.find((x) => x.ref === d.ref); if (b) ics(b) },
  close(_, el) { el.closest('dialog').close() },
  move(d) { load(bookings.find((x) => x.ref === d.ref), true) },
  again(d) { load(bookings.find((x) => x.ref === d.ref), false) },
  cancel(d) { set(d.ref, 'Cancelled'); drawBookings(`<p class="undo">${d.ref} cancelled. <button type="button" class="link" data-do="uncancel" data-ref="${d.ref}">Undo</button></p>`); refocus('[data-do="uncancel"]') },
  uncancel(d) { set(d.ref, 'Confirmed'); drawBookings('<p class="undo">Booking restored.</p>'); refocus('#bookings [data-do="close"]') },
  stopmove() { moving = null; pick = null; drawMoving(); refresh() },
}
function set(ref, status) { const b = bookings.find((x) => x.ref === ref); if (b) b.status = status; write('vc_bookings', bookings); refresh() }

document.addEventListener('click', (e) => { const el = e.target.closest('[data-do]'); if (el && !el.disabled) actions[el.dataset.do]?.(el.dataset, el); if (e.target.nodeName === 'DIALOG') e.target.close() })
document.addEventListener('change', (e) => {
  const t = e.target
  if (t.dataset.service) { const p = people[current], id = Number(t.dataset.service); p.ids = t.checked ? [...p.ids, id] : p.ids.filter((x) => x !== id); refresh(); refocus(`[data-service="${id}"]`) }
  else if (t.name?.startsWith('want-')) { const c = t.name.slice(5); if (t.value) wants[c] = t.value; else delete wants[c]; refresh(); refocus(`[name="${t.name}"][value="${t.value}"]`) }
  else if (['length', 'texture', 'shade', 'place'].includes(t.name)) { look[t.name] = t.value; drawLookNotes(); mirror?.set(lookColours()); if (lookFor !== null) drawVisit(); keep() }
  else if (t.id === 'guestName') { people[current].name = t.value.trim() || `Guest ${current}`; refresh() }
})
$('addLook').onclick = () => {
  const p = people[current], ids = lookIds(); p.ids = [...ids, ...p.ids.filter((id) => ![1, 3, 8, 9].includes(id))]; lookFor = current; refresh()
  $('h-who').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
}
$('prevWeek').onclick = () => { week = Math.max(0, week - 1); drawWeek() }
$('nextWeek').onclick = () => { week = Math.min(WEEKS - 1, week + 1); drawWeek() }
$('openBookings').onclick = () => { drawBookings(); $('bookings').showModal() }
$('promoForm').onsubmit = (e) => {
  e.preventDefault(); const code = $('promoInput').value.trim().toUpperCase()
  if (code === 'WELCOME15' || code === 'GLOW500') { promo = code; drawVisit() } else { promo = ''; drawVisit(); $('promoMsg').className = 'err'; $('promoMsg').textContent = code ? `${code} is not a code we know. Try WELCOME15 or GLOW500.` : 'Type a code first.' }
}
$('details').onsubmit = (e) => {
  e.preventDefault(); const name = $('cname'), phone = $('cphone'), digits = phone.value.replace(/\D/g, '')
  const bad = [[name, name.value.trim().length < 2 ? 'Enter a name for the booking.' : ''], [phone, phone.value.trim() && (digits.length < 10 || digits.length > 13) ? 'Enter at least 10 digits, or leave this empty.' : '']]
  bad.forEach(([el, m]) => { el.setAttribute('aria-invalid', !!m); $(el.id + '-err').textContent = m })
  const idle = people.find((p) => !p.ids.length)
  const top = !totals().items.length ? 'Add at least one treatment first.' : idle && people.length > 1 ? `${idle.name} has no treatments yet. Add one, or remove them.` : !pick ? 'Choose a time in the week above.' : ''
  $('formErr').textContent = top
  const wrong = bad.find(([, m]) => m); if (wrong) return wrong[0].focus(); if (top) return
  const still = plan(pick.date, pick.start); if (!still) { pick = null; refresh(); $('formErr').textContent = 'That time has just passed. Choose another.'; return }
  pick = still; save()
}
// Week grid: arrow keys move between free times, hovering shows how long the visit would run.
$('week').addEventListener('keydown', (e) => {
  const b = e.target.closest('.grid [data-do="time"]'), dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!b || !dir) return; e.preventDefault()
  const all = [...document.querySelectorAll('.grid [data-do="time"]')], s = Number(b.dataset.s); let to
  if (dir[1]) { const col = all.filter((x) => x.dataset.d === b.dataset.d); to = col[col.indexOf(b) + dir[1]] }
  else { const ds = [...new Set(all.map((x) => x.dataset.d))], d = ds[ds.indexOf(b.dataset.d) + dir[0]]; to = all.filter((x) => x.dataset.d === d).sort((x, y) => Math.abs(x.dataset.s - s) - Math.abs(y.dataset.s - s))[0] }
  if (to) { b.tabIndex = -1; to.tabIndex = 0; to.focus() }
})
const ghost = (e) => { document.querySelectorAll('.ghost').forEach((g) => { g.hidden = true }); const b = e.target.closest?.('.grid [data-do="time"]'); if (!b || e.type === 'pointerout' || e.type === 'focusout') return; const g = b.parentElement.querySelector('.ghost'), H = CLOSE - OPEN; g.hidden = false; g.style.top = `${((b.dataset.s - OPEN) / H) * 100}%`; g.style.height = `${((b.dataset.e - b.dataset.s) / H) * 100}%`; g.textContent = `to ${clock(Number(b.dataset.e))}` }
for (const n of ['pointerover', 'pointerout', 'focusin', 'focusout']) $('week').addEventListener(n, ghost)

/* ---------- the mirror ---------- */
let mirror = null
const lookColours = () => ({ length: look.length, texture: look.texture, place: look.place, shade: shade().hex, base: NATURAL.hex })
$('mirror').addEventListener('keydown', (e) => { const r = { ArrowLeft: -.4, ArrowRight: .4 }[e.key]; if (r && mirror) { e.preventDefault(); mirror.turn(r) } })
drawLook(); refresh()
import('./look3d.js').then(({ mountLook }) => { mirror = mountLook($('mirror'), lookColours(), { onReady: () => { $('mirrorStill').hidden = true } }); mirror?.set(lookColours()) }).catch(() => {})
