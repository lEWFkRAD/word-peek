/** Word Peek: local definitions and contextual chat actions.
 * Host selection, a folder-granted HTML reader, and consent-based web previews.
 * Dictionary data stays local; chat actions are sent as visible user messages.
 * DOM listeners and styles are disposed on plugin disable or reload.
 */

import { host, PALETTE_AREA } from '@hermes/plugin-sdk'
import { capturePassage } from './html-edit.js'
import { configureReadBuild, openReadBuild } from './panel.js'
import { createReader } from './reader.js'

const ID = 'word-peek'

/** ---- Glossary (keys matched case-insensitively; edit freely) ---------- */
const TERMS = {"Anduril":"US defense company (founded 2017, Palmer Luckey) selling software velocity to the Pentagon: the Lattice battle-management OS plus cheap mass-producible hardware (Roadrunner, Bolt, Barracuda, Altius, Dive-LD, FQ-44 Fury). Thesis = cost-exchange dominance: a $250K interceptor killing a $10K drone, built at smartphone rates. Series H $5B at ~$61B valuation, ~$4.3B rev target 2026. Won IBCS Maneuver (Nov '25) and the $20B Counter-UAS IDIQ (Mar '26).","Lattice":"Anduril's software backbone \u2014 an AI battle-management/C2 platform that fuses thousands of sensor streams into one real-time operating picture, ranks threats, and tasks effectors. The human stays in the loop for critical decisions. Everything else in the company is a node that plugs into it.","IBCS Maneuver":"Integrated Battle Command System \u2014 Maneuver: the Army program to put a modern fire-control layer under its air-defense/counter-UAS architecture. Nov 2025: Army selected Anduril's Lattice for it. This is the program people mis-say as 'IOBC.'","IFPC Increment 2":"Indirect Fire Protection Capability Inc 2: the Army's hunt for interceptors that fill the gap between short-range defense and Patriot/THAAD, aimed at cruise missiles \u2014 spelled THAAD: Terminal High Altitude Area Defense. First interceptor (late 2024): Dynetics Enduring Shield launcher + ground-launched AIM-9X from RTX \u2014 Anduril lost that one. Second-interceptor phase 2 (Sep 2026): Lockheed and Boeing+Anduril advanced; Rafael knocked out. Anduril's contribution there = solid rocket motors, not the air vehicle.","IOBC":"Not a real program name \u2014 a mishearing. It blends IBCS Maneuver (the Lattice fire-control win, Nov 2025) with the interceptor competitions (IFPC Inc 2). Use the real names Thursday.","Roadrunner-M":"VTOL twin-jet interceptor that launches vertically, loiters, destroys a threat with a warhead \u2014 or lands and reflies if no threat appears. Reusability is the cost-per-intercept argument. $250M DoD production contract, 500+ rounds, Oct 8 2024; deliveries began Q4-24.","Roadrunner":"The non-explosive twin of Roadrunner-M \u2014 same airframe, ISR/dual-use variant: can watch, escort, or return instead of striking.","Barracuda":"Jet-powered, software-defined, expendable cruise-missile family: -100/-300/-500 by range class. May 13 2026: DoW production agreement, minimum 1,000 surface-launched Barracuda-500M rounds/year. July 2026: 7-year air-launched Barracuda-500 framework \u2014 'thousands per year' at scale.","Altius":"The tube-launched fixed-wing drone family from Area-I (Atlanta, acquired Apr 2021). Sizes = diameter codes: -6, -16, -30, -40 (sub-capable), -600, -700 (33-lb warhead, anti-armor). Launches from tubes, vehicles, C-130s, Black Hawks, MQ-9, XQ-58. The Army's Air-Launched Effects backbone; combat-proven in Ukraine (later defeated by Russian EW in 2024, now iterating).","Area-I":"Atlanta drone company acquired by Anduril April 2021 \u2014 brings the Altius family and the rocket-motor/launcher engineering bench. Why Altius is 'Atlanta-built.'","Bolt-M":"Small hand-launched VTOL loitering munition \u2014 squad-level precision fires. $23.9M USMC contract, 600+ rounds for Organic Precision Fires\u2013Light (OPF-L), deliveries early 2026.","FQ-44":"Fury \u2014 Anduril's Air Force Collaborative Combat Aircraft entry: a large jet-powered semi-autonomous fighter that flies alongside F-35/F-22/F-47. Jun 17 2026: production contract won; ~150 FQ-44+FQ-42A by 2030; production started Mar 2026, months early.","Dive-LD":"Large-Diameter Autonomous Undersea Vehicle (LD-AUV): ~19 ft, ~6,000 m depth, modular payloads \u2014 ISR, mine-hunting, undersea infrastructure defense. Attritable by design. Sep 8 2026: an older unit captured by Iran near the Strait of Hormuz.","Dive-XL":"The bigger AUV in the Dive line \u2014 multiple large payloads for long distance/duration/depth missions.","LD-AUV":"Large Diameter Autonomous Undersea Vehicle \u2014 the category Dive-LD lives in: single-hull ~19 ft, deep-rated, reconfigurable payloads.","Sentry Tower":"The founding product \u2014 autonomous surveillance towers (radar + EO/IR, 24/7, human review) built for CBP border monitoring. The XRST expansion (200+ towers, $363M task, Dec 2025) keeps it alive, but the towers franchise is no longer the growth story.","EagleEye":"Handheld, soldier-carried counter-drone sensor that feeds Lattice \u2014 the eyes at the bottom of the hierarchy.","Aerostat":"A buoyant, tethered lighter-than-air platform (balloon/blimp) for persistent surveillance. Earlier notes called Dive-LD an aerostat \u2014 it isn't; aerostats are the old RF-One-style line.","Kill chain":"Find \u2192 fix \u2192 track \u2192 decide \u2192 engage \u2192 assess. Lattice's whole pitch is squeezing the decide step from minutes to seconds and letting one operator run many engagements.","EW":"Electronic warfare \u2014 jamming and spectrum attack. It's what knocked Altius out of Ukrainian service in 2024 and the recurring antagonist in any autonomy-on-a-datalink story.","MUM-T":"Manned-unmanned teaming \u2014 crewed jets controlling drone wingmen. What FQ-44 exists for.","CCA":"Collaborative Combat Aircraft \u2014 the Air Force's loyal-wingman program. Increment 1 production went to Anduril (FQ-44) and General Atomics (FQ-42A), Jun 17 2026.","Loyal wingman":"Informal name for CCA-type aircraft: autonomous jets that fly with and enlarge the reach of crewed fighters.","C-UAS":"Counter-Unmanned Aircraft Systems \u2014 sensors + jammers + effectors that defeat drone attacks. The $20B Army IDIQ (Mar 2026) is essentially the whole Army C-UAS budget funneled through one contract vehicle.","JIATF-401":"Joint Interagency Task Force 401 \u2014 the DoD cross-service counter-drone organization. The first task order under the $20B IDIQ was placed through it within days of award.","ALE":"Army Air-Launched Effects \u2014 the rapid-fielding program centered on Altius-700-class drones launched from aircraft (Black Hawk rocket-launcher demo, footage Sep 2026).","OPF-L":"Organic Precision Fires\u2013Light \u2014 USMC program putting squad-level loitering fires (Bolt-M) inside infantry units. 'Organic' = the unit's own, not an aviation request.","OTA":"Other Transaction Authority \u2014 flexible prototyping agreements outside normal FAR procurement. Great for speed; not production money. The tell of Anduril's 2026 shift: OTAs \u2192 minimum-quantity production agreements.","IDIQ":"Indefinite Delivery/Indefinite Quantity \u2014 a contract vehicle with a ceiling, not committed revenue. The $20B is a ceiling; Barracuda's 1,000/yr minimum is real contract volume. Keep those separate when talking finance.","Arsenal-1":"Anduril's hyperscale manufacturing megafactory: New Albany/Columbus, Ohio \u2014 ~$1B, 5M sq ft, first products July 2026, 4,000 jobs by 2035. Where the Barracuda/CCA production tempo lives.","DPA Title III":"Defense Production Act Title III \u2014 war-provisioning authorities the government uses to co-fund industrial capacity (rocket-motor plant support). Government money in = government audit machinery attached.","Cost-exchange ratio":"The math of spending $1M of missile to kill a $10K drone. Fixing it is the entire reason Roadrunner (reusable), Barracuda (cheap) and c-UAS towers exist.","Attritable":"Designed to be expendable \u2014 losing the vehicle is a priced-in possibility, not a failure. How Anduril framed the Dive-LD Iran capture.","Series H":"The May 2026 raise: $5B at $61B, led by Thrive Capital + a16z; total raised >$11B over 8 rounds. No S-1 filed; IPO chatter says late-2026/2027, unconfirmed.","Thrive Capital":"Josh Kushner's fund \u2014 co-led Series H, his fund's first notable direct defense bet alongside a16z (an investor since Series A). Silicon Valley's financial coming-of-age for defense tech.","Interceptor":"A defensive munition built to destroy incoming drones/missiles/aircraft rather than strike ground targets. Roadrunner-M, AIM-9X derivatives, and the IFPC entrants are interceptors; Altius/Bolt/Barracuda are strikes.","Revenue recognition":"When contract money can legally be booked as revenue \u2014 on delivery, milestones, % completion. The Barracuda agreement's recognition structure drives 2026-27 reported numbers. Your corner of the field.","Working capital":"Cash trapped in parts/inventory while you ramp production, waiting on milestone payments. Doubling revenue with billion-dollar factories eats working capital \u2014 the finance story hiding inside the growth story.","3C":"Command, Control, Communications \u2014 the plumbing Lattice advertises a '3C picture' over. Common operating picture = the shared real-time battlefield display.","AIM-9X":"The Sidewinder air-to-air missile derivative (ground-launched) chosen for IFPC Inc 2's first interceptor \u2014 RTX supplies it, Dynetics the launcher. Useful contrast: legacy prime + mid-tier integrator vs. Anduril vertical integration.","Enduring Shield":"Dynetics' IFPC Inc 2 launcher that won the first-interceptor competition with the ground-launched AIM-9X \u2014 the program Anduril lost and should be able to discuss without flinching."}

const norm = s => (s || '').replace(/\s+/g, ' ').trim()

let pluginContext
let reader
let glossaryStore
let customEntries = {}
let _context = ''
let passagePending = Promise.resolve(null)
let passageGuest = null
function captureForBuild(view, fallbackText, guest = null, allowFile = true) {
  passageGuest = guest
  try {
    const passage = capturePassage(view)
    if (!allowFile) passage.url = ''
    return pinPassage(passage)
  } catch (err) {
    return pinPassage({selectedText:fallbackText, context:nearby(view), url:'', captureError:err.message})
  }
}
const atomValue = atom => typeof atom?.get === "function" ? atom.get() : atom?.current
function pinPassage(passage) {
  return {...passage,
    sessionId:Object.hasOwn(passage,'sessionId') ? passage.sessionId : atomValue(host.state?.focusedSessionId) || atomValue(host.state?.activeSessionId),
    sessionOwner:Object.hasOwn(passage,'sessionOwner') ? passage.sessionOwner : atomValue(host.state?.focusedSessionOwner)
  }
}
async function explore(selection, question = '') {
  const pending = passagePending
  const guest = passageGuest
  const passage = await pending
  if (!pluginContext) return
  hideCard()
  openReadBuild(passage || pinPassage({selectedText:selection,context:_context,url:''}), guest, question)
}
const entryKey = term => norm(term).toLowerCase()
function entries() {
  const result = new Map(Object.entries(TERMS).map(([term, def]) => [entryKey(term), {term, def, source: '', checked: ''}]))
  for (const [key, entry] of Object.entries(customEntries)) {
    if (entry === null) result.delete(key)
    else if (entry && typeof entry.def === 'string') result.set(key, entry)
  }
  return [...result.values()]
}
function lookup(selection, context = _context) {
  const sel = entryKey(selection)
  if (!sel || sel.length > 200) return null
  const hit = entries().filter(e => entryKey(e.term) === sel || (' ' + sel + ' ').includes(' ' + entryKey(e.term) + ' '))
    .sort((a, b) => b.term.length - a.term.length)[0]
  if (!hit) return null
  // This bundled entry is about Anduril; generic and mathematical uses need the dictionary.
  if (sel === 'lattice' && !Object.hasOwn(customEntries, sel) && !/\banduril\b|\bc2\b|battle.management|sensor.stream|command.and.control/i.test(context)) return null
  return hit
}
function nearby(view) {
  const selection = view.getSelection()
  const active = view.document.activeElement
  if (active && /^(INPUT|TEXTAREA)$/.test(active.tagName)) return ''
  const container = selection?.anchorNode?.parentElement
  const block = container?.closest('p,li,blockquote,td,h1,h2,h3,article') || container
  const text = norm(block?.textContent)
  const index = text.toLowerCase().indexOf(String(selection || '').toLowerCase())
  return text.slice(Math.max(0, index - 300), Math.max(0, index - 300) + 900)
}
function safeSource(value) {
  if (!value.trim()) return ''
  const url = new URL(value)
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Use an http or https source link.')
  return url.href
}
function persistEntries(next) {
  if (!glossaryStore) throw new Error('Glossary storage is unavailable.')
  glossaryStore.set('entries.v1', next)
  if (JSON.stringify(glossaryStore.get('entries.v1', null)) !== JSON.stringify(next)) {
    throw new Error('The glossary could not be saved. Free some application storage and try again.')
  }
  customEntries = next
}
function saveEntry(key, value) { persistEntries({...customEntries, [key]: value}) }
function editGlossary(selection, hit) {
  sequence++
  const card = document.getElementById(CARD_ID)
  const content = card.querySelector('.wp-content')
  const actions = card.querySelector('.wp-actions')
  content.replaceChildren()
  actions.replaceChildren()
  const form = node('form', 'wp-editor')
  const field = (label, tag, value, type) => {
    const wrap = node('label', '', label)
    const input = node(tag)
    if (type) input.type = type
    input.value = value
    wrap.append(input); form.append(wrap)
    return input
  }
  const term = field('Term', 'input', hit?.term || selection)
  term.required = true; term.maxLength = 200
  const definition = field('Definition', 'textarea', hit?.def || '')
  definition.required = true; definition.maxLength = 8000; definition.rows = 6
  const source = field('Source link (optional)', 'input', hit?.source || '', 'url')
  const checked = field('Last checked (optional)', 'input', hit?.checked || '', 'date')
  const error = node('div', 'wp-muted'); error.setAttribute('role', 'alert')
  form.append(error)
  const save = node('button', 'wp-primary', 'Save definition'); save.type = 'submit'; form.append(save)
  const cancel = node('button', '', 'Cancel'); cancel.type = 'button'; cancel.onclick = () => showCard(anchor.x, anchor.y, selection, lookup(selection)); form.append(cancel)
  form.onsubmit = ev => {
    ev.preventDefault()
    try {
      if (!norm(term.value) || !norm(definition.value)) throw new Error('Enter a term and definition.')
      const key = entryKey(term.value)
      if (hit && key !== entryKey(hit.term)) throw new Error('Keep this term name, or add a separate entry.')
      saveEntry(key, {term:norm(term.value), def:definition.value.trim(), source:safeSource(source.value), checked:checked.value})
      showCard(anchor.x, anchor.y, term.value, lookup(term.value))
    } catch (err) { error.textContent = err.message }
  }
  if (hit) {
    const remove = node('button', '', 'Remove entry')
    remove.type = 'button'
    remove.onclick = () => {
      try {
        const key = entryKey(hit.term), previous = customEntries[key]
        const existed = Object.hasOwn(customEntries, key)
        saveEntry(key, null)
        showCard(anchor.x, anchor.y, selection, lookup(selection))
        const undo = node('button', '', 'Undo removal')
        undo.onclick = () => {
          try {
            const next = {...customEntries}
            if (existed) next[key] = previous
            else delete next[key]
            persistEntries(next)
            showCard(anchor.x, anchor.y, selection, lookup(selection))
          } catch (err) {
            host.notify({kind:'warning',message:err.message || 'Could not restore the glossary entry.'})
          }
        }
        card.querySelector('.wp-actions').append(undo)
      } catch (err) { error.textContent = err.message }
    }
    actions.append(remove)
  }
  content.append(form)
  positionCard()
  definition.focus()
}

/** ---- WordNet data files (same folder; loaded on first use, cached) ------ */
const WN_PATHS = { dict: 'wn-dict.json', thes: 'wn-thes.json' }
const _wn = { dict: null, thes: null, dictP: null, thesP: null }

async function readData(name) {
  if (!pluginContext?.files?.readText) throw new Error('Plugin file access is unavailable.')
  const result = await pluginContext.files.readText('data', name)
  if (!result?.ok || typeof result.text !== 'string') throw new Error(result?.message || 'Optional dictionary data is not installed.')
  return result.text
}

function wnDict() {
  if (!_wn.dictP) {
    _wn.dictP = readData(WN_PATHS.dict).then(JSON.parse).then(d => { _wn.dict = d; return d })
  }
  return _wn.dictP
}
function wnThes() {
  if (!_wn.thesP) {
    _wn.thesP = readData(WN_PATHS.thes).then(JSON.parse).then(t => { _wn.thes = t; return t })
  }
  return _wn.thesP
}

/** Dictionary lookup for a single word (glossary stays king for phrases). */
async function dictLookup(word, context = _context) {
  const w = norm(word).toLowerCase()
  if (!w || w.includes(' ') || w.length > 24) return null
  const d = await wnDict()
  const idx = (d.w || {})[w]
  if (!idx) return null
  // Hermes' runtime import scanner also scans string literals. Keep stop words
  // in one space-delimited string so a quoted `from` cannot look like an import.
  const stopWords = new Set('this that with from have into there their'.split(' '))
  const tokens = new Set((context.toLowerCase().match(/[a-z]{4,}/g) || []).filter(t => !stopWords.has(t) && t !== w))
  const preferred = {piece: 'a separate part of a whole'}
  return idx.map(i => d.s[i]).filter(Boolean).map((sense, order) => {
    const words = new Set((sense.slice(1).join(' ').toLowerCase().match(/[a-z]{4,}/g) || []))
    const overlap = [...tokens].filter(t => words.has(t)).length
    return {sense, score: overlap * 10 + (sense[1] === preferred[w] ? 3 : 0), order}
  }).sort((a, b) => b.score - a.score || a.order - b.order).slice(0, 4).map(item => item.sense)
}

/** ---- Floating card (one instance, plain DOM, theme vars only) --------- */
const CARD_ID = 'word-peek-card'

let anchor = { x: 20, y: 20 }
let sequence = 0
let _lastSourcePath = ''
const disposers = []
const listen = (target, type, handler, capture = true) => {
  if (typeof pluginContext?.addEventListener === 'function') {
    const off = pluginContext.addEventListener(target, type, handler, capture)
    if (typeof off === 'function') {
      disposers.push(off)
      return off
    }
  }
  target.addEventListener(type, handler, capture)
  const off = () => target.removeEventListener(type, handler, capture)
  disposers.push(off)
  return off
}
function ensureStyle() {
  let st = document.getElementById('word-peek-style')
  if (!st) { st = document.createElement('style'); st.id = 'word-peek-style'; st.dataset.hermesPlugin = 'word-peek'; document.head.appendChild(st) }
  st.textContent = `
#word-peek-card{box-sizing:border-box;position:fixed;z-index:2147483647;width:390px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);display:none;flex-direction:column;overflow:hidden;border:1px solid var(--portal-stroke-floating,var(--ui-stroke-secondary,currentColor));border-radius:var(--portal-radius-floating,12px);background:var(--portal-surface-elevated,var(--ui-bg-elevated,Canvas));color:var(--ui-text-primary,CanvasText);font:13px/1.6 system-ui,sans-serif;box-shadow:var(--portal-shadow-floating,0 8px 24px color-mix(in srgb,CanvasText 20%,transparent))}
#word-peek-card *{box-sizing:border-box}
#word-peek-card .wp-header{padding:18px 20px 12px;position:relative;border-bottom:1px solid var(--portal-stroke-hairline,var(--ui-stroke-tertiary,var(--ui-stroke-secondary)));flex-shrink:0}
#word-peek-card .wp-label{font-size:10px;font-weight:650;letter-spacing:.12em;text-transform:uppercase;color:var(--ui-text-tertiary)}
#word-peek-card .wp-term{margin-top:4px;padding-right:25px;font-size:21px;line-height:1.3;font-weight:600;overflow-wrap:anywhere}
#word-peek-card .wp-content{padding:16px 20px;overflow:auto;min-height:0;overscroll-behavior:contain}
#word-peek-card .wp-section+.wp-section{margin-top:16px;padding-top:14px;border-top:1px solid var(--portal-stroke-hairline,var(--ui-stroke-tertiary,var(--ui-stroke-secondary)))}
#word-peek-card .wp-section>.wp-label{margin-bottom:7px}
#word-peek-card .wp-sense{margin:0 0 12px}
#word-peek-card .wp-pos{font-size:11px;color:var(--ui-text-tertiary);margin-right:7px}
#word-peek-card .wp-ex{color:var(--ui-text-secondary);font-size:12px;margin-top:4px}
#word-peek-card .wp-muted{color:var(--ui-text-secondary)}
#word-peek-card .wp-syn{margin-top:10px;font-size:12px}
#word-peek-card .wp-actions{padding:12px 16px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--portal-stroke-hairline,var(--ui-stroke-tertiary,var(--ui-stroke-secondary)));flex-shrink:0}
#word-peek-card button,#word-peek-card select{font:500 12px/1.4 system-ui,sans-serif;border:1px solid var(--portal-stroke-control,var(--ui-stroke-secondary));border-radius:var(--portal-radius-control,6px);background:var(--portal-surface-control,var(--portal-surface-stage,var(--ui-editor-surface-background,var(--ui-bg-editor))));color:var(--ui-text-primary,inherit);padding:7px 10px;cursor:pointer}
#word-peek-card button:hover,#word-peek-card select:hover{background:var(--portal-surface-control-hover,var(--portal-surface-card,var(--ui-bg-card)))}
#word-peek-card button:focus-visible,#word-peek-card select:focus-visible,#word-peek-card input:focus-visible,#word-peek-card textarea:focus-visible{outline:var(--portal-focus-ring-width,2px) solid var(--portal-focus-ring-color,var(--ui-accent));outline-offset:var(--portal-focus-ring-outset,2px)}
#word-peek-card .wp-primary{background:var(--portal-surface-brand,var(--ui-accent));color:var(--portal-text-on-brand,var(--ui-base));border-color:transparent}
#word-peek-card .wp-primary:hover{background:var(--portal-surface-brand-hover,var(--portal-surface-brand,var(--ui-accent)))}
#word-peek-card .wp-close{position:absolute;right:12px;top:12px;border:0;background:transparent;color:var(--ui-text-secondary,inherit);font-size:19px;padding:2px 8px}
#word-peek-card .wp-close:hover{color:var(--ui-text-primary,inherit);background:var(--portal-surface-control-hover,var(--portal-surface-card,var(--ui-bg-card)))}
#word-peek-card select{max-width:125px}
#word-peek-card .wp-editor label{display:block;font-size:12px;margin-bottom:12px;color:var(--ui-text-secondary)}
#word-peek-card .wp-editor input,#word-peek-card .wp-editor textarea{display:block;width:100%;margin-top:5px;border:1px solid var(--portal-stroke-field,var(--ui-stroke-secondary));border-radius:var(--portal-radius-control,6px);background:var(--portal-surface-field,var(--portal-surface-stage,var(--ui-editor-surface-background,var(--ui-bg-editor))));color:var(--ui-text-primary,inherit);padding:9px;font:13px/1.5 system-ui}
#word-peek-card .wp-editor textarea{resize:vertical}
#word-peek-card .wp-editor button{margin:6px 8px 0 0}
#word-peek-card a{color:var(--portal-text-brand,var(--ui-accent))}
#word-peek-card .wp-ask{display:flex;gap:8px;padding:10px 16px;border-top:1px solid var(--portal-stroke-hairline,var(--ui-stroke-tertiary,var(--ui-stroke-secondary)))}
#word-peek-card .wp-ask input{min-width:0;flex:1;background:var(--portal-surface-field,var(--portal-surface-stage,var(--ui-editor-surface-background,var(--ui-bg-editor))));color:var(--ui-text-primary,inherit);border:1px solid var(--portal-stroke-field,var(--ui-stroke-secondary));border-radius:var(--portal-radius-control,6px);padding:8px;font:13px system-ui}
#word-peek-card .wp-meta{margin-top:10px;font-size:11px;color:var(--ui-text-secondary)}

`
}
function node(tag, cls, text) {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (text != null) el.textContent = text
  return el
}
function hideCard() {
  sequence++
  const el = document.getElementById(CARD_ID)
  if (el) el.style.display = 'none'
}
function positionCard() {
  const el = document.getElementById(CARD_ID)
  if (!el || el.style.display === 'none') return
  const r = el.getBoundingClientRect()
  el.style.left = Math.max(12, Math.min(anchor.x, window.innerWidth - r.width - 12)) + 'px'
  el.style.top = Math.max(12, Math.min(anchor.y, window.innerHeight - r.height - 12)) + 'px'
}

function showCard(x, y, selection, hit) {
  ensureStyle()
  const sel = norm(selection)
  let el = document.getElementById(CARD_ID)
  if (!el) { el = node('section'); el.id = CARD_ID; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Word Peek'); document.body.appendChild(el) }
  el.replaceChildren()
  const head = node('div', 'wp-header')
  head.append(node('div', 'wp-label', 'Word Peek'), node('div', 'wp-term', hit ? hit.term : sel.slice(0, 100)))
  const close = node('button', 'wp-close', '×')
  close.setAttribute('aria-label', 'Close Word Peek')
  close.onclick = hideCard
  head.append(close)
  const content = node('div', 'wp-content')
  content.setAttribute('aria-live', 'polite')
  if (hit) {
    const section = node('div', 'wp-section')
    section.append(node('div', 'wp-label', 'Personal glossary'), node('div', '', hit.def))
    const meta = node('div', 'wp-meta', hit.checked ? 'Last checked · ' + hit.checked : 'Not yet checked')
    if (hit.source) {
      try {
        const link = node('a', '', 'Source')
        link.href = safeSource(hit.source); link.target = '_blank'; link.rel = 'noopener noreferrer'
        meta.append(document.createTextNode(' · '), link)
      } catch {}
    }
    section.append(meta)
    content.append(section)
  }
  const status = node('div', 'wp-muted', 'Looking up definition…')
  content.append(status)
  const row = node('div', 'wp-actions')
  const button = (label, action, cls) => { const b = node('button', cls, label); b.onclick = action; row.append(b); return b }
  let askDraft = () => ''
  button('Ask Hermes', () => explore(sel, askDraft() || 'Explain this passage with a concrete example.'), 'wp-primary')
  button('Copy', async () => {
    try { await navigator.clipboard.writeText(sel); hideCard() }
    catch { host.notify({ kind: 'warning', message: 'Could not copy the selection.' }) }
  })
  const more = node('select')
  more.setAttribute('aria-label', 'More actions')
  for (const [value, label] of [['', 'More…'], ['define', 'Define with Hermes'], ['expand', 'Expand'], ['glossary', hit ? 'Edit glossary' : 'Add to glossary']]) {
    const option = node('option', '', label); option.value = value; more.append(option)
  }
  more.onchange = () => { const kind = more.value; more.value = ''; if (kind === 'glossary') { editGlossary(sel, hit); return } if (kind && askHermes(sel, kind)) hideCard() }
  row.append(more)
  const questionForm = node('form', 'wp-ask')
  const questionInput = node('input')
  questionInput.placeholder = 'Ask about this passage…'
  questionInput.setAttribute('aria-label', 'Ask about this passage')
  questionInput.maxLength = 2000
  const askButton = node('button', 'wp-primary', 'Ask')
  askButton.type = 'submit'
  questionForm.append(questionInput, askButton)
  questionForm.onsubmit = e => { e.preventDefault(); if (questionInput.value.trim()) explore(sel, questionInput.value.trim()) }
  askDraft = () => questionInput.value.trim()
  el.append(head, content, questionForm, row)
  el.style.display = 'flex'
  anchor = { x, y }
  positionCard()
  const token = ++sequence
  const word = sel.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
  if (!word || /\s/.test(word) || word.length > 24) {
    status.textContent = hit ? '' : 'Select Explore or ask a question about this passage.'
    return
  }
  Promise.all([dictLookup(word), wnThes().catch(() => null)]).then(([defs, thes]) => {
    if (sequence !== token) return
    status.remove()
    if (defs?.length) renderWordNet(content, word, defs, thes)
    else if (!hit) content.append(node('div', 'wp-muted', 'No local definition. Ask a question to explore this passage.'))
    positionCard()
  }).catch(err => {
    _wn.dictP = _wn.thesP = null
    console.error('[word-peek]', err)
    if (sequence === token) { status.textContent = 'Dictionary unavailable. You can still ask Hermes.'; positionCard() }
  })
}
function renderWordNet(content, word, defs, thes) {
  const section = node('div', 'wp-section')
  section.append(node('div', 'wp-label', 'WordNet dictionary'))
  const posNames = { n: 'noun', v: 'verb', a: 'adjective', s: 'adjective', r: 'adverb' }
  for (const [pos, definition, example] of defs) {
    const sense = node('div', 'wp-sense')
    sense.append(node('span', 'wp-pos', posNames[pos] || pos), document.createTextNode(definition))
    if (example) sense.append(node('div', 'wp-ex', '“' + example + '”'))
    section.append(sense)
  }
  const t = thes && thes[word]
  if (t?.s?.length) section.append(node('div', 'wp-syn', 'Similar · ' + t.s.slice(0, 8).join(', ')))
  if (t?.a?.length) section.append(node('div', 'wp-syn', 'Opposite · ' + t.a.slice(0, 4).join(', ')))
  content.append(section)
}
function askHermes(text, kind) {
  const instructions = {
    define: 'Give a plain-English definition with one concrete example.',
    explain: 'Explain this in depth, with context and concrete examples.',
    expand: 'Expand this passage with the missing detail and background.',
    edit: 'Suggest a clearer rewrite of this passage in the same voice.'
  }
  if (!instructions[kind]) return false
  explore(text, instructions[kind]).catch(error => host.notify({kind:'error',message:error.message}))
  return true
}

function selected(view) {
  const el = view.document.activeElement
  if (el && /^(INPUT|TEXTAREA)$/.test(el.tagName)) {
    if (el.type === 'password') return ''
    try { return norm(el.value.slice(el.selectionStart, el.selectionEnd)) } catch { return '' }
  }
  return norm(String(view.getSelection() || ''))
}
function onContextMenu(event) {
  if (event.target.closest?.('#' + CARD_ID + ',#word-peek-build')) return
  const sel = selected(window)
  if (!sel) return
  event.preventDefault()
  event.stopImmediatePropagation()
  _lastSourcePath = ''
  _context = nearby(window)
  passagePending = Promise.resolve(captureForBuild(window, sel, null, false))
  showCard(event.clientX + 6, event.clientY + 6, sel, lookup(sel))
}
function acceptPassage(passage, guest, x=80, y=80) {
  _lastSourcePath = passage.url || ''
  _context = passage.context || passage.blockText || ''
  passageGuest = guest
  passagePending = Promise.resolve(pinPassage(passage))
  showCard(x+6,y+6,passage.selectedText,lookup(passage.selectedText))
}
async function capturePreview() {
  if (!pluginContext.preview?.executeJavaScript) throw new Error('This Hermes build has no consent-based preview access.')
  const context = pluginContext
  const owner = pinPassage({})
  const passage = await pluginContext.preview.executeJavaScript('(' + capturePassage.toString() + ')(window)')
  if (pluginContext !== context) return
  if (!passage || typeof passage.selectedText !== 'string') throw new Error('Select a passage in the browser preview first.')
  // Web pages are read-only; editing uses a folder-granted local document.
  acceptPassage({...passage,...owner,url:''},null)
}
function install() {
  listen(document, 'contextmenu', onContextMenu)
  listen(window, 'pointerdown', e => { const card = document.getElementById(CARD_ID); if (card && !card.contains(e.target)) hideCard() })
  listen(window, 'keydown', e => { if (e.key === 'Escape') hideCard() })
  listen(window, 'resize', positionCard)
  return () => {
    disposers.splice(0).forEach(off => off())
    hideCard()
    document.getElementById(CARD_ID)?.remove()
    document.getElementById('word-peek-style')?.remove()
  }
}

export default {
  id: ID,
  name: 'Word Peek',
  capabilities: ['preview.executeJavaScript'],
  register(ctx) {
    pluginContext = ctx
    glossaryStore = ctx.storage
    const saved = glossaryStore?.get('entries.v1', {})
    customEntries = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
    const cleanup = install()
    reader = createReader(ctx, acceptPassage)
    const buildCleanup = configureReadBuild(host, ctx, reader.adapter)
    ctx.onDispose?.(() => { cleanup(); buildCleanup(); reader.dispose(); pluginContext=null; glossaryStore=null; _wn.dictP=_wn.thesP=null })
    ctx.register({
      id:'open-document',area:PALETTE_AREA,
      data:{id:'open-document',label:'Word Peek: open HTML document',keywords:['html','read','document'],
        run:()=>reader.open().catch(error=>host.notify({kind:'error',message:error.message}))}
    })
    ctx.register({
      id:'preview-selection',area:PALETTE_AREA,
      data:{id:'preview-selection',label:'Word Peek: explore browser selection',keywords:['preview','selection','explore'],
        run:()=>capturePreview().catch(error=>host.notify({kind:'error',message:error.message}))}
    })
    ctx.register({
      id: 'lookup', area: PALETTE_AREA,
      data: { id: 'lookup', label: 'Word Peek: define current selection', keywords: ['define', 'glossary', 'selection'],
        run: () => {
          const sel = selected(window)
          if (!sel) { host.notify({ kind: 'info', message: 'Select text, then right-click to open Word Peek.' }); return }
          _lastSourcePath = ''
          _context = nearby(window)
          passagePending = Promise.resolve(captureForBuild(window, sel, null, false))
          showCard(window.innerWidth / 2 - 195, 80, sel, lookup(sel))
        }
      }
    })
  }
}
