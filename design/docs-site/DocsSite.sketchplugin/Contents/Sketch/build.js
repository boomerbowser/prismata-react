// The Prismata React docs site: the approved mockup and the draft stage. Builds design/docs-site/docs-site.sketch.
//
// Every value that changes how Prismata looks comes from the Sketch baseline's record, drawn by the
// baseline builder's own functions, which this file loads and never copies. Numbers typed here are
// layout (positions, and the sizes of frames and text blocks). The look is the design-system site's
// approved direction A, "The prism" (16 December 2026).
//
// Run:  sketchtool run DocsSite.sketchplugin build --without-activating
// Log:  design/docs-site/build-log.json, with a timestamp. Read it after every run.
//
// Sketch is shared with the baseline's session: this builder closes only a document whose path is OUT.

const BASE = `${NSHomeDirectory()}/Development/prismata/core/baseline`
const NAMES = 'text,materialPlate,plasticGround,frame,button,overlayPlate,defaultOverlay,dialogPlate,rounded,col,colourRef,solid,cap,clipGroup,buildSwatches,buildTextStyles,buildLayerStyles,inShell,inWell,dippedPatch,selectedTint,hairline,thumb,trackWell,frostPanel,resinPanel,hazePlate,ctl,mono,lbl,cpt,bdy,kbdCap,drawIcon,SPF,IG,G3,BP,GLYPH,ICONFN,IBOX,IPAD,ICTL,FR,IR,TX,MU,progressBar,badgePill,statusBadgeCell,fieldCell,sliderCell,stripCell,alertCell,appBarCell,sparkCell,audioCell,qtyCell,ratingCell,commandBarCell,displayCell,tooltipCell,avatarGroupCell,navEntry,famOf,BLOCK_DRAW,swatchAt'

function readFile(p) { return String(NSString.stringWithContentsOfFile_encoding_error(p, NSUTF8StringEncoding, null)) }
function writeFile(p, t) { NSString.stringWithString(t).writeToFile_atomically_encoding_error(p, true, NSUTF8StringEncoding, null) }

function loadBaseline() {
  const src = readFile(`${BASE}/PrismataBaseline.sketchplugin/Contents/Sketch/build.js`)
  const pick = NAMES.split(',').map((n) => `${n}: typeof ${n} === 'undefined' ? null : ${n}`).join(', ')
  // biome-ignore lint/security/noGlobalEval: loads the baseline builder's functions, a local file
  return eval(`${src}\n;({ init: function (s, g, i, sp) { SEED = s; GRAIN = g; ICONSET = i; if (sp && typeof RS !== 'undefined') RS = sp; }, log: function () { return LOG; }, fontFile: FONT_FILE, ${pick} })`)
}

const sketch = require('sketch')
const { Document, Group, ShapePath, Rectangle } = sketch
let B, SEED, LOG
const P = 'prism' // Prismata's default palette
const MODES = Array.of('light', 'dark')
const W = 1440, PW = 390, PM = 16, GAP = 200 // layout: the desktop, a phone, its margin, the space between boards
const T = (m) => `Type/${B.cap(m)}/`
const ink = (m, role) => B.col(P, m, role).sketch

// ------------------------------------------------------------ text

function para(g, s, style, m, x, y, w, o) {
  const t = B.text(g, s, T(m) + style, new Rectangle(x, y, w, 20), o)
  t.fixedWidth = true
  t.adjustToFit()
  t.frame = new Rectangle(x, y, w, t.frame.height)
  return t
}
function label(g, s, style, m, x, y, o) {
  const t = B.text(g, s, T(m) + style, new Rectangle(x, y, 900, 20), o)
  t.fixedWidth = false
  t.adjustToFit()
  return t
}
const bottom = (t) => t.frame.y + t.frame.height
// Display type above the record's 32pt: a stand-in size, the record's weight, leading and tracking.
function display(g, s, m, x, y, w, size) {
  const D = SEED.typography.scale.find((q) => q.name === 'display')
  const t = B.text(g, s, `${T(m)}display`, new Rectangle(x, y, w, 20), { name: `Display ${size} (stand-in size)` })
  t.style.fontSize = size
  t.style.lineHeight = Math.round(size * D.leading)
  t.style.kerning = size * D.tracking
  t.fixedWidth = true
  t.adjustToFit()
  t.frame = new Rectangle(x, y, w, t.frame.height)
  return t
}
// Code in the record's code face. A line is a list of pairs: the text, and its ink.
const CH = 7.83 // layout: one character of the 13pt code face
const LH = 24 // layout: the record's code line
const INKS = { tag: 'primary', attr: 'text', str: 'secondary', dim: 'muted', plain: 'text' }
function codeLine(g, m, all, x, y, room) {
  let cx = x, left = room ? Math.floor(room / CH) : 999
  const segs = Array.of()
  all.forEach((s) => { if (left > 0) segs.push(Array.of(s[0].slice(0, left), s[1])); left -= s[0].length }) // a longer line scrolls sideways: only what shows is drawn
  segs.forEach((s) => {
    const kind = s[1], role = INKS[kind] // an inner index first: CocoaScript misreads nested ones
    const t = B.mono(B.cpt(g, s[0], m, cx, y, s[0].length * CH + 8, { name: 'Code line', color: ink(m, role) })) // no weight: setting one swaps the code face for Manrope
    t.index = g.layers.length - 1
    cx += s[0].length * CH
  })
  return cx - x
}

// ------------------------------------------------------------ shared parts

// Draws on a plate that must sit under what it holds, whose height is known only afterwards.
function under(plate, first) { plate.index = first.index; return plate }

function btnRight(g, m, variant, state, right, y, str, o) {
  const b = B.button(g, P, m, variant, state, 0, y, str, null, o)
  const f = b.group.frame
  b.group.frame = new Rectangle(right - b.w - (f.width - b.w) / 2, f.y, f.width, f.height)
  return b
}
function iconBtn(g, m, icon, x, y, variant, state, name) {
  return B.button(g, P, m, variant || 'quiet', state || 'default', x, y, null, null, { w: 48, h: 48, icon: B.ICONFN(icon), iconSize: 18, name })
}

const NAV = Array.of('Get started', 'Components', 'Blocks', 'Surfaces', 'Guides', 'Platforms')
function header(f, m, active, themeOpen) {
  const g = new Group({ name: 'Site header (Frost bar, as the app bar)', parent: f })
  const x = 24, y = 16, w = W - 48, h = 72 // layout, as the approved site
  B.materialPlate(g, 'Frost', P, m, x, y, w, h)
  B.drawIcon(g, 'prismata', x + 24, y + 24, 24, B.col(P, m, 'primary'))
  const wm = label(g, 'Prismata React', 'heading', m, x + 60, y + 23, { weight: 800 })
  let nx = wm.frame.x + wm.frame.width + 40
  NAV.forEach((n) => {
    const on = n === active
    const t = label(g, n, 'body', m, nx, y + 24, { weight: on ? 750 : 500, color: ink(m, on ? 'text' : 'muted') })
    if (on) under(B.hazePlate(g, P, m, 'Haze raised', nx - 16, y + 14, t.frame.width + 32, 44, 'Current section', 22), t)
    nx += t.frame.width + 32
  })
  const r = x + w - 16
  iconBtn(g, m, m === 'dark' ? 'sun' : 'moon', r - 48, y + 12, 'quiet', 'default', 'Light or dark')
  iconBtn(g, m, 'colour', r - 48 - 8 - 48, y + 12, 'quiet', themeOpen ? 'pressed' : 'default', 'Theme')
  btnRight(g, m, 'neutral', 'default', r - 48 - 8 - 48 - 16, y + 12, 'Search', { icon: B.GLYPH.search, iconSize: 16, name: 'Search' })
  return y + h
}
function phoneHeader(f, m, open) {
  const g = new Group({ name: 'Site header (phone)', parent: f })
  B.materialPlate(g, 'Frost', P, m, 12, 12, PW - 24, 72)
  B.drawIcon(g, 'prismata', 32, 36, 24, B.col(P, m, 'primary'))
  label(g, 'Prismata React', 'subheading', m, 66, 36, { weight: 800 })
  iconBtn(g, m, 'search', PW - 12 - 12 - 48 - 8 - 48, 24, 'quiet', 'default', 'Search')
  iconBtn(g, m, open ? 'close' : 'bars', PW - 12 - 12 - 48, 24, 'quiet', open ? 'pressed' : 'default', 'Menu')
  return 84
}

// The code recipe with its copy button: canvas fill, an edge rim, never feathered.
function commandLine(g, m, segs, x, y, w) { // one line of code
  B.rounded(new ShapePath({ name: 'Code / canvas', parent: g, frame: new Rectangle(x, y, w, 76), style: { fills: Array.of(B.solid(B.colourRef(P, m, 'canvas'))), borders: Array.of({ color: B.colourRef(P, m, 'edge'), thickness: 1, position: 'Inside', fillType: 'Color' }) } }), SEED.shape.radius)
  codeLine(g, m, segs, x + 24, y + 29)
  B.ctl(g, P, m, 'quiet', 'default', x + w - 16 - B.ICTL(), y + 16, null, { h: B.ICTL(), w: B.ICTL(), icon: B.GLYPH.copy, iconSize: 16, name: 'Copy' })
  return 76
}

// A dipped field in its Resin shell. `lead` and `trail` are icon ids.
function field(g, m, lab, value, x, y, w, o) {
  const O = o || {}
  let yy = y
  if (lab) { B.cpt(g, lab, m, x, y, w, { name: 'Field label', color: ink(m, 'text'), weight: 600 }); yy += 24 }
  const rim = B.SPF().nest - SEED.spacingProposal.fieldRim.drop, wh = SEED.inputGeometry.field.minH
  B.inShell(g, P, m, 'rest', x, yy, w, wh + 2 * rim, (wh + 2 * rim) / 2)
  B.inWell(g, P, m, x + rim, yy + rim, w - 2 * rim, wh, wh / 2)
  let tx = x + rim + B.SPF().textEdge
  if (O.lead) { B.drawIcon(g, O.lead, x + rim + 18, yy + rim + (wh - 16) / 2, 16, B.col(P, m, 'muted')); tx = x + rim + 18 + 16 + 16 }
  B.bdy(g, value, m, tx, yy + rim + (wh - 24) / 2, w - (tx - x) - rim - 24, 24, { name: 'Value', color: ink(m, O.placeholder ? 'muted' : 'text') })
  if (O.trail) B.drawIcon(g, O.trail, x + w - rim - 18 - 18, yy + rim + (wh - 18) / 2, 18, B.col(P, m, 'muted'))
  return yy + wh + 2 * rim - y
}
// A segmented control: one Resin plane, the chosen segment dipped with the selected tint.
function segments(g, m, lab, items, sel, x, y, w) {
  let yy = y
  if (lab) { B.cpt(g, lab, m, x, y, w, { name: 'Field label', color: ink(m, 'text'), weight: 600 }); yy += 24 }
  const H = 48, room = items.map((s) => s.length * 8 + 36), sum = room.reduce((a, q) => a + q, 0), wide = room.map((q) => (w * q) / sum)
  B.button(g, P, m, 'neutral', 'default', x, yy, null, null, { w, name: 'Segments / plane', noPad: true })
  let sx0 = x
  items.forEach((s, i) => {
    const sx = sx0, sw = wide[i]
    sx0 += sw
    if (i && i !== sel && i !== sel + 1) B.hairline(g, P, m, sx, yy + 12, H - 24)
    if (i === sel) { B.dippedPatch(g, P, m, sx + 4, yy + 4, sw - 8, H - 8, 20); B.selectedTint(g, P, m, sx + 4, yy + 4, sw - 8, H - 8, 20) }
    B.lbl(g, s, m, sx, yy + 13.5, sw, { name: 'Segment', align: 'center', color: i === sel ? B.col(P, m, B.BP().markInk).sketch : ink(m, 'text'), weight: SEED.control.labelWeight })
  })
  return yy + H - y
}
function slider(g, m, lab, value, at, x, y, w) {
  const S = SEED.inputGeometry.slider, ty = y + 40
  B.cpt(g, lab, m, x, y, w - 60, { name: 'Field label', color: ink(m, 'text'), weight: 600 })
  B.cpt(g, value, m, x + w - 80, y, 80, { name: 'Value', align: 'right', color: ink(m, 'muted') })
  B.trackWell(g, P, m, x, ty - S.track / 2, w, S.track, S.track / 2, Array.of(B.solid(B.colourRef(P, m, 'primary-soft'))))
  B.rounded(new ShapePath({ name: 'Value fill', parent: g, frame: new Rectangle(x, ty - S.track / 2, Math.max(S.track, at * w), S.track), style: { fills: Array.of(B.solid(B.colourRef(P, m, 'primary'))), borders: [] } }), S.track / 2)
  B.thumb(g, P, m, 'rest', x + Math.min(w - S.thumb / 2, Math.max(S.thumb / 2, at * w)), ty, S.thumb)
  return 40 + S.thumb / 2
}
function toggle(g, m, str, on, x, y) {
  const S = SEED.inputGeometry.switch
  B.inShell(g, P, m, 'rest', x, y, S.w, S.h, S.h / 2)
  B.inWell(g, P, m, x + 3, y + 3, S.w - 6, S.h - 6, (S.h - 6) / 2)
  if (on) B.selectedTint(g, P, m, x + 3, y + 3, S.w - 6, S.h - 6, (S.h - 6) / 2)
  const ts = S.h - 8
  new ShapePath({ name: 'Thumb', shapeType: ShapePath.ShapeType.Oval, parent: g, frame: new Rectangle(on ? x + S.w - 4 - ts : x + 4, y + 4, ts, ts), style: { fills: Array.of(B.solid(B.colourRef(P, m, 'surface'))), borders: Array.of({ color: B.colourRef(P, m, 'rim'), thickness: 1, position: 'Inside', fillType: 'Color' }) } })
  B.bdy(g, str, m, x + S.w + 12, y + (S.h - 24) / 2, 200, 24, { name: 'Label', color: ink(m, 'text') })
  return S.h
}
// The eight palettes, each its primary in a Resin shell; the current one is dipped and ringed.
function palettes(g, m, x, y, w, perRow, s) {
  const step = (w - s) / (perRow - 1)
  Object.keys(SEED.palettes).slice(0, 8).forEach((q, i) => {
    const sx = x + (i % perRow) * step, sy = y + Math.floor(i / perRow) * (s + 16)
    B.inShell(g, P, m, q === P ? 'dipped' : 'rest', sx, sy, s, s, s / 2)
    new ShapePath({ name: `Palette / ${q}`, parent: g, shapeType: ShapePath.ShapeType.Oval, frame: new Rectangle(sx + 6, sy + 6 + (q === P ? 1 : 0), s - 12, s - 12), style: { fills: Array.of(B.solid(B.colourRef(q, m, 'primary'))), borders: [] } })
    if (q === P) new ShapePath({ name: 'Current palette', parent: g, shapeType: ShapePath.ShapeType.Oval, frame: new Rectangle(sx - 4, sy - 4, s + 8, s + 8), style: { fills: [], borders: Array.of({ color: ink(m, 'primary'), thickness: 2, position: 'Inside' }) } })
  })
  return Math.ceil(8 / perRow) * (s + 16) - 16
}
// A piece of the reader's own ground for an example to sit on, inside its Frost panel.
function scene(g, m, x, y, w, h, name) {
  // A clip group draws from its parent's corner, so it sits in a group placed at x, y.
  const at = new Group({ name: name || 'Example ground', parent: g, frame: new Rectangle(x, y, w, h) })
  const c = B.clipGroup(at, 'Ground, clipped', new Rectangle(0, 0, w, h), B.IR())
  c.layers[0].style.fills = Array.of({ fillType: 'Color', color: '#FFFFFF00' }) // not a Prismata value: the mask is never painted
  B.plasticGround(c, P, m, w, h)
  return c
}
// Code on raised Haze inside a Frost panel, with its buttons in the plate's own head.
function codePlate(g, m, lines, x, y, w, more) {
  const h = 16 + 44 + 8 + lines.length * LH + 24
  B.hazePlate(g, P, m, 'Haze raised', x, y, w, h, 'Code / Haze', B.IR())
  const c = B.ctl(g, P, m, 'neutral', 'default', 0, y + 16, 'Copy', { h: 44, icon: B.GLYPH.copy, iconSize: 12, name: 'Copy' })
  const cf = c.group.frame
  c.group.frame = new Rectangle(x + w - 16 - c.w - (cf.width - c.w) / 2, cf.y, cf.width, cf.height)
  B.cpt(g, more || 'TSX', m, x + 24, y + 29, w - 200, { name: 'Code file', color: ink(m, 'muted'), weight: 600 })
  lines.forEach((l, i) => codeLine(g, m, l, x + 24, y + 68 + i * LH, w - 48))
  return h
}

const FOOT = 'Code is MIT. Documentation is CC BY 4.0.'
function footer(f, m, y, phone) {
  const x = phone ? 12 : 24, w = (phone ? PW : W) - 2 * x, g = new Group({ name: 'Site footer (Frost)', parent: f })
  const tx = x + 24
  const a = label(g, 'Prismata React', 'heading', m, tx, y + 26, { weight: 800 })
  const c = para(g, FOOT, 'caption', m, tx, y + 58, w - 48, { color: ink(m, 'muted') })
  const links = Array.of('GitHub', 'npm', 'llms.txt', 'Prismata')
  let h
  if (phone) {
    let ly = bottom(c) + 16
    links.forEach((s, i) => B.button(g, P, m, 'quiet', 'default', tx + (i % 2) * 159, ly + Math.floor(i / 2) * 56, s, null, { w: 151 }))
    ly += 2 * 56 - 8
    h = ly + 16 - y
  } else {
    let r = x + w - 16
    links.slice().reverse().forEach((s) => { const b = btnRight(g, m, 'quiet', 'default', r, y + 28, s); r -= b.w + 16 })
    h = 104
  }
  under(B.materialPlate(g, 'Frost', P, m, x, y, w, h), a)
  return y + h + x
}

// ------------------------------------------------------------ home

// The approved card, read as code: each part, and the line of JSX that draws it.
const CARD_CODE = Array.of(
  { key: 'read', segs: Array.of(['<Text', 'tag'], [' tone=', 'attr'], ['"muted"', 'str'], ['>', 'tag']) },
  { key: 'type', segs: Array.of(['<TextInput', 'tag'], [' label=', 'attr'], ['"Invite"', 'str'], [' />', 'tag']) },
  { key: 'press', segs: Array.of(['<Button', 'tag'], [' variant=', 'attr'], ['"primary"', 'str'], ['>', 'tag']) },
)
function inviteCard(f, m, x, y, w, inline) {
  const F = B.SPF(), pad = F.nest, iw = w - 2 * pad, g = new Group({ name: 'Signature / A card, read as code', parent: f }), parts = {}
  let cy = y + pad
  const tag = (i) => { if (inline) { codeLine(g, m, CARD_CODE[i].segs, x + pad + 4, cy); cy += 28 } }
  tag(0)
  const hd = label(g, 'Invite your team', 'heading', m, x + pad + F.textEdge, cy + 22, { weight: 700 })
  const bd = para(g, 'Anyone you add can edit this board.', 'body', m, x + pad + F.textEdge, cy + 54, iw - 2 * F.textEdge, { color: ink(m, 'muted') })
  const hh = bottom(bd) + 22 - cy
  under(B.materialPlate(g, 'Haze raised', P, m, x + pad, cy, iw, hh), hd)
  parts.read = cy + hh / 2
  cy += hh + 24
  tag(1)
  const fh = field(g, m, null, 'Name or email', x + pad, cy, iw, { placeholder: true })
  parts.type = cy + fh / 2
  cy += fh + 24
  tag(2)
  const b1 = B.button(g, P, m, 'neutral', 'hover', x + pad, cy, 'Copy link')
  B.button(g, P, m, 'primary', 'pressed', x + pad + b1.w + F.beside, cy, 'Invite')
  parts.press = cy + 24
  cy += 48 + pad
  const fr = B.materialPlate(g, 'Frost', P, m, x, y, w, cy - y)
  fr.index = 0
  return { h: cy - y, parts }
}

// A working product screen, all Prismata React.
function product(f, m, x, y, w, tall) {
  const g = new Group({ name: 'Working screen', parent: f }), F = B.SPF(), phone = w < 500, tx = x + F.textEdge, iw = w - 2 * F.textEdge
  label(g, 'Northwind launch', 'title', m, tx, y + 26, { weight: 700 })
  let cy = y + 76
  segments(g, m, null, Array.of('Overview', 'Settings', 'Activity'), 0, tx, cy, Math.min(iw, 360))
  cy += 48 + 24
  const n = phone ? 1 : 2, cw = (iw - (n - 1) * 16) / n
  Array.of(['Sign-ups', '1,284', '12% up on last week'], ['Open issues', '17', '5 fewer than yesterday']).forEach((s, i) => {
    const sx = tx + (i % n) * (cw + 16), sy = cy + Math.floor(i / n) * 136
    B.hazePlate(g, P, m, 'Haze raised', sx, sy, cw, 120, 'Stat / Haze', B.IR())
    B.cpt(g, s[0], m, sx + 24, sy + 20, cw - 48, { color: ink(m, 'muted'), weight: 600 })
    B.text(g, s[1], `${T(m)}display`, new Rectangle(sx + 24, sy + 40, cw - 48, 36), { color: ink(m, 'text'), weight: 800 })
    B.cpt(g, s[2], m, sx + 24, sy + 82, cw - 48, { color: ink(m, 'success-ink') })
  })
  cy += (phone ? 2 : 1) * 136 + 8
  if (tall) cy += Math.max(0, tall - (cy - y + 78 + 48 + F.textEdge)) // the same height as the panel beside it
  slider(g, m, 'Rollout', '40%', 0.4, tx, cy, iw)
  cy += 40 + 14 + 24
  toggle(g, m, 'Notify the team', true, tx, cy + 8)
  btnRight(g, m, 'primary', 'default', x + w - F.textEdge, cy, 'Publish')
  cy += 48 + F.textEdge
  B.materialPlate(g, 'Frost', P, m, x, y, w, cy - y).index = 0
  return cy - y
}
function themeControls(g, m, x, y, w, full) {
  let cy = y
  B.cpt(g, 'Palette', m, x, cy, 120, { name: 'Field label', color: ink(m, 'text'), weight: 600 })
  B.cpt(g, 'Prism', m, x + w - 100, cy, 100, { name: 'Value', align: 'right', color: ink(m, 'muted') })
  cy += 28
  cy += palettes(g, m, x + 4, cy + 4, w - 8, 4, 48) + 28
  cy += segments(g, m, 'Appearance', full ? Array.of('Light', 'Dark', 'System') : Array.of('Light', 'Dark'), m === 'dark' ? 1 : 0, x, cy, w) + 20
  cy += field(g, m, 'Overlay', 'Glimmer', x, cy, w, { trail: 'chevron' }) + 20
  cy += slider(g, m, 'Atmosphere', '100', 1, x, cy, w) + 20
  if (full) {
    cy += slider(g, m, 'Elevation', '125%', 0.72, x, cy, w) + 20
    cy += slider(g, m, 'Corner radius', '28', 0.7, x, cy, w) + 20
    cy += segments(g, m, 'Density', Array.of('Compact', 'Comfortable'), 1, x, cy, w) + 20
  }
  return cy - 20 - y
}

const DOORS = Array.of(['Components', '262 parts, from buttons to charts.'], ['Blocks', '20 whole screens to start from.'], ['Guides', 'Theming, motion and forms.'])
function doors(f, m, x, y, w, phone, short) {
  const g = new Group({ name: 'Where to go next', parent: f }), n = phone ? 1 : 3, h = short ? 84 : 120, cw = (w - (n - 1) * 16) / n
  DOORS.forEach((d, i) => {
    const dx = x + (i % n) * (cw + 16), dy = y + (phone ? i * (h + 16) : 0)
    B.materialPlate(g, 'Resin', P, m, dx, dy, cw, h)
    label(g, d[0], 'heading', m, dx + 24, dy + 28, { weight: 700 })
    if (!short) para(g, d[1], 'body', m, dx + 24, dy + 60, cw - 48 - (phone ? 0 : 40), { color: ink(m, 'muted') })
    B.drawIcon(g, 'arrow-right', dx + cw - 24 - 20, dy + 32, 18, B.col(P, m, 'muted'))
  })
  return phone ? 3 * (h + 16) - 16 : h
}
const INSTALL = Array.of(['npm install', 'dim'], [' @prismata/react@alpha @prismata/core', 'plain'])

function homeDesktop(f, m) {
  B.plasticGround(f, P, m, W, f.frame.height)
  header(f, m, null)
  const hd = display(f, 'React components with real depth.', m, 96, 152, 560, 72)
  const sb = para(f, 'Accessible, themed by one provider, and built on React Aria.', 'subheading', m, 96, bottom(hd) + 24, 500, { color: ink(m, 'muted') })
  let y = bottom(sb) + 32
  const a = B.button(f, P, m, 'primary', 'default', 96, y, 'Get started')
  B.button(f, P, m, 'neutral', 'default', 96 + a.w + 16, y, 'Browse components')
  y += 48 + 32
  commandLine(f, m, INSTALL, 96, y, 484)
  // The card and its code: the code's lines sit level with the parts they draw.
  const cx = W - 96 - 368, cy = 232
  const r = inviteCard(f, m, cx, cy, 368, false)
  codeLine(f, m, Array.of(['<Card>', 'tag']), 704, cy - 4)
  CARD_CODE.forEach((c) => {
    const ly = r.parts[c.key], len = codeLine(f, m, c.segs, 720, ly - 9)
    new ShapePath({ name: 'Leader', parent: f, frame: new Rectangle(720 + len + 12, ly, cx - 12 - (720 + len + 12), 1), style: { fills: Array.of(B.solid(B.colourRef(P, m, 'edge'))), borders: [] } })
  })
  codeLine(f, m, Array.of(['</Card>', 'tag']), 704, cy + r.h - 14)
  // The working screen and its theme.
  y = 760
  const t2 = display(f, 'One provider themes it all', m, 96, y, 900, 40)
  para(f, 'This is a running screen. Change its theme and the page around it stays as it is.', 'subheading', m, 96, bottom(t2) + 12, 800, { color: ink(m, 'muted') })
  y = bottom(t2) + 72
  const pw = 896, tw = W - 192 - pw - 16
  const gc = new Group({ name: 'Theme controls (Frost)', parent: f })
  const th = themeControls(gc, m, 96 + pw + 16 + 24, y + 24, tw - 48, false) + 48
  B.materialPlate(gc, 'Frost', P, m, 96 + pw + 16, y, tw, th).index = 0
  const ph = product(f, m, 96, y, pw, th)
  LOG.home = { product: ph, theme: th }
  y += Math.max(ph, th) + 64
  y += doors(f, m, 96, y, W - 192, false) + 64
  return footer(f, m, y, false)
}
function homePhone(f, m) {
  B.plasticGround(f, P, m, PW, f.frame.height)
  const iw = PW - 2 * PM
  let y = phoneHeader(f, m) + 32
  const hd = display(f, 'React components with real depth.', m, PM, y, iw, 44)
  const sb = para(f, 'Accessible, themed by one provider, and built on React Aria.', 'subheading', m, PM, bottom(hd) + 16, iw, { color: ink(m, 'muted') })
  y = bottom(sb) + 24
  B.button(f, P, m, 'primary', 'default', PM, y, 'Get started', null, { w: iw })
  y += 64
  B.button(f, P, m, 'neutral', 'default', PM, y, 'Browse components', null, { w: iw })
  y += 48 + 24
  commandLine(f, m, Array.of(['npm install', 'dim'], [' @prismata/react@alpha', 'plain']), PM, y, iw)
  y += 76 + 40
  y += inviteCard(f, m, PM, y, iw, true).h + 48
  const t2 = display(f, 'One provider themes it all', m, PM, y, iw, 32)
  y = bottom(t2) + 20
  y += product(f, m, PM, y, iw) + 16
  const gc = new Group({ name: 'Theme controls (Frost)', parent: f })
  const th = themeControls(gc, m, PM + 24, y + 24, iw - 48, false) + 48
  B.materialPlate(gc, 'Frost', P, m, PM, y, iw, th).index = 0
  y += th + 40
  y += doors(f, m, PM, y, iw, true) + 40
  return footer(f, m, y, true)
}

// ------------------------------------------------------------ a component page

const CATS = Array.of(['Actions', 9], ['Inputs and forms', 52], ['Layout', 14], ['Navigation', 16], ['Feedback', 15], ['Data display', 36], ['Overlays', 12], ['Typography', 17], ['Charts', 24], ['Media', 5], ['Commerce', 24], ['Screens', 15], ['Utilities', 23])
const DOUBLE = Array.of('Inputs and forms', 'Data display') // the two largest groups take two columns, so thirteen fill five rows
const ACTIONS = Array.of('Button', 'Icon button', 'Button group', 'Split button', 'Floating action', 'Copy button', 'Close button', 'Action bar', 'Speed dial')
function rail(f, m) {
  const g = new Group({ name: 'Section navigation (Frost)', parent: f }), x = 24, y = 104, w = 272
  let cy = y + 16
  cy += field(g, m, null, 'Filter', x + 16, cy, w - 32, { lead: 'search', placeholder: true }) + 12
  CATS.forEach((c) => {
    const open = c[0] === 'Actions'
    B.lbl(g, c[0], m, x + 24, cy + 11.5, 170, { name: 'Category', color: ink(m, 'text'), weight: open ? 800 : 600 })
    B.cpt(g, String(c[1]), m, x + w - 24 - 24 - 8 - 40, cy + 13, 40, { name: 'Count', align: 'right', color: ink(m, 'muted') })
    B.drawIcon(g, open ? 'chevron' : 'chevron-right', x + w - 24 - 18, cy + 13, 18, B.col(P, m, 'muted'))
    cy += 44
    if (open) {
      ACTIONS.forEach((a, i) => {
        if (!i) B.hazePlate(g, P, m, 'Haze raised', x + 16, cy, w - 32, 44, 'Current page', 22)
        B.lbl(g, a, m, x + 40, cy + 11.5, w - 80, { name: 'Page', color: ink(m, i ? 'muted' : 'text'), weight: i ? 500 : 800 })
        cy += 44
      })
      cy += 8
    }
  })
  cy += 12
  B.materialPlate(g, 'Frost', P, m, x, y, w, cy - y).index = 0
  return cy
}
function contents(f, m, x, y, list) {
  const g = new Group({ name: 'On this page (contents list)', parent: f }), rows = list || Array.of('Playground', 'Variants', 'Card-shaped', 'Toggle', 'Disabled', 'Motion', 'Related'), w = 232, N = B.SPF().nest, rh = 40, h = 2 * N + 16 + rows.length * rh
  B.resinPanel(g, P, m, x, y, w, h, 'Contents / Resin', SEED.shape.radius)
  B.hazePlate(g, P, m, 'Haze', x + N, y + N, w - 2 * N, h - 2 * N, 'Contents / Haze', Math.max(8, SEED.shape.radius - N))
  rows.forEach((r, i) => {
    const ry = y + N + 8 + i * rh
    if (!i) { B.dippedPatch(g, P, m, x + N + 4, ry, w - 2 * N - 8, rh, rh / 2); B.selectedTint(g, P, m, x + N + 4, ry, w - 2 * N - 8, rh, rh / 2) }
    B.lbl(g, r, m, x + N + 24, ry + (rh - 21) / 2, w - 2 * N - 40, { name: 'Entry', color: i ? ink(m, 'text') : B.col(P, m, B.BP().markInk).sketch, weight: i ? 600 : 800 })
  })
}
const PLAY = Array.of(
  Array.of(['import', 'dim'], [' { Button } ', 'plain'], ['from', 'dim'], [" '@prismata/react';", 'str']),
  Array.of([' ', 'plain']),
  Array.of(['<Button', 'tag'], [' variant=', 'attr'], ['"primary"', 'str'], ['>', 'tag'], ['Save changes', 'plain'], ['</Button>', 'tag']),
)
const VARIANTS = Array.of(
  Array.of(['<Button', 'tag'], [' variant=', 'attr'], ['"primary"', 'str'], ['>', 'tag'], ['Publish', 'plain'], ['</Button>', 'tag']),
  Array.of(['<Button', 'tag'], [' variant=', 'attr'], ['"secondary"', 'str'], ['>', 'tag'], ['Save draft', 'plain'], ['</Button>', 'tag']),
  Array.of(['<Button>', 'tag'], ['Duplicate', 'plain'], ['</Button>', 'tag']),
  Array.of(['<Button', 'tag'], [' variant=', 'attr'], ['"quiet"', 'str'], ['>', 'tag'], ['Preview', 'plain'], ['</Button>', 'tag']),
  Array.of(['<Button', 'tag'], [' variant=', 'attr'], ['"danger"', 'str'], ['>', 'tag'], ['Delete', 'plain'], ['</Button>', 'tag']),
)
const FIVE = Array.of(['primary', 'Publish'], ['secondary', 'Save draft'], ['neutral', 'Duplicate'], ['quiet', 'Preview'], ['danger', 'Delete'])

function playground(f, m, x, y, w, phone) {
  const g = new Group({ name: 'Playground (one Frost panel)', parent: f }), N = 16, cw = phone ? w - 2 * N - 16 : 272
  const controls = (px, py) => {
    let cy = py
    cy += field(g, m, 'variant', 'primary', px, cy, cw, { trail: 'chevron' }) + 16
    cy += segments(g, m, 'shape', Array.of('pill', 'card'), 0, px, cy, cw) + 16
    cy += field(g, m, 'children', 'Save changes', px, cy, cw) + 20
    cy += toggle(g, m, 'isDisabled', false, px, cy)
    return cy - py
  }
  let h
  if (phone) {
    const s = scene(g, m, x + N, y + N, w - 2 * N, 168)
    const b = B.button(s, P, m, 'primary', 'default', 0, 60, 'Save changes')
    b.group.frame = new Rectangle((w - 2 * N - b.group.frame.width) / 2, b.group.frame.y, b.group.frame.width, b.group.frame.height)
    h = N + 168 + 20
    h += controls(x + N + 8, y + h) + 24
  } else {
    const ch = controls(x + w - N - 8 - cw, y + N + 8), sh = ch + 16, sw = w - 3 * N - 16 - cw
    const s = scene(g, m, x + N, y + N, sw, sh)
    const b = B.button(s, P, m, 'primary', 'default', 0, (sh - 48) / 2, 'Save changes')
    b.group.frame = new Rectangle((sw - b.group.frame.width) / 2, b.group.frame.y, b.group.frame.width, b.group.frame.height)
    h = N + sh + N
  }
  const lines = phone ? Array.of(PLAY[2].slice(0, 4), Array.of(['  Save changes', 'plain']), Array.of(['</Button>', 'tag'])) : PLAY
  h += codePlate(g, m, lines, x + N, y + h, w - 2 * N) + N
  B.materialPlate(g, 'Frost', P, m, x, y, w, h).index = 0
  return h
}
// An example: its own ground, and its code below it (Meridian, 26 December 2026).
function example(f, m, x, y, w) {
  const g = new Group({ name: 'Example, code below', parent: f }), N = 16
  const row = (s, px, py, room) => {
    let bx = px, by = py
    FIVE.forEach((v) => {
      const b = B.button(s, P, m, v[0], 'default', bx, by, v[1])
      if (bx + b.w > px + room) { b.group.remove(); bx = px; by += 64; const c = B.button(s, P, m, v[0], 'default', bx, by, v[1]); bx += c.w + 16 } else bx += b.w + 16
    })
    return by + 48
  }
  const sw = w - 2 * N, tmp = new Group({ name: 'measure', parent: f }), sh = row(tmp, 32, 40, sw - 64) + 40
  tmp.remove() // from the board: Sketch deletes a group that loses its last child
  row(scene(g, m, x + N, y + N, sw, sh), 32, 40, sw - 64)
  let h = N + sh + N
  h += codePlate(g, m, VARIANTS, x + N, y + h, sw, 'Variants.tsx') + N
  B.materialPlate(g, 'Frost', P, m, x, y, w, h).index = 0
  return h
}

function themePanel(f, m, x, y, w) {
  const g = new Group({ name: 'Theme panel (Frost)', parent: f }), ix = x + 24, iw = w - 48
  label(g, 'Theme', 'title', m, ix, y + 28, { weight: 700 })
  B.ctl(g, P, m, 'quiet', 'default', x + w - 16 - 44, y + 20, null, { h: 44, w: 44, icon: B.GLYPH.close, iconSize: 14, name: 'Close' })
  let cy = y + 80
  cy += segments(g, m, 'Applies to', Array.of('Whole site', 'This example'), 0, ix, cy, iw) + 24
  cy += themeControls(g, m, ix, cy, iw, true) + 24
  B.button(g, P, m, 'quiet', 'default', ix, cy, 'More: motion, type, direction', null, { w: iw })
  cy += 48 + 16
  B.button(g, P, m, 'neutral', 'disabled', ix, cy, 'Back to Prismata’s defaults', null, { w: iw })
  cy += 48 + 24
  B.materialPlate(g, 'Frost', P, m, x, y, w, cy - y).index = 0
  return cy
}

function buttonDesktop(f, m, theme, tab) {
  B.plasticGround(f, P, m, W, f.frame.height)
  header(f, m, 'Components', theme)
  const railEnd = rail(f, m), x = 328, sideW = theme ? 328 : 232, sx = W - 24 - sideW, w = sx - 32 - x
  B.cpt(f, 'Components  /  Actions', m, x, 116, 400, { name: 'Breadcrumb', color: ink(m, 'muted'), weight: 600 })
  const hd = display(f, 'Button', m, x, 142, w, 56)
  const sb = para(f, 'Starts an action. One primary in each view.', 'subheading', m, x, bottom(hd) + 8, w, { color: ink(m, 'muted') })
  let y = bottom(sb) + 24
  commandLine(f, m, PLAY[0], x, y, 440)
  B.button(f, P, m, 'quiet', 'default', x + 440 + 16, y + 14, 'Source', null, { icon: B.ICONFN('external'), iconSize: 14, name: 'Source' })
  y += 76 + 24
  segments(f, m, null, Array.of('Examples', 'Props', 'Accessibility'), tab || 0, x, y, 408)
  y += 48 + 24
  if (tab) {
    y += (tab === 1 ? propsTable : keysTable)(f, m, x, y, w) + 56
    contents(f, m, sx, 104, tab === 1 ? Array.of('Button props', 'From React Aria') : Array.of('Keyboard', 'For screen readers', 'What you still test'))
    return footer(f, m, Math.max(y, railEnd + 24), false)
  }
  y += playground(f, m, x, y, w, false) + 56
  label(f, 'Variants', 'title', m, x, y, { weight: 700 })
  const d = para(f, 'Primary and secondary take the palette’s tested pairs. Neutral is the default. Quiet steps back beside others, and danger warns before something is lost.', 'body', m, x, y + 40, Math.min(w, 680), { color: ink(m, 'text') })
  y = bottom(d) + 20
  y += example(f, m, x, y, w) + 56
  let sideEnd = 0
  if (theme) sideEnd = themePanel(f, m, sx, 104, sideW)
  else contents(f, m, sx, 104)
  return footer(f, m, Math.max(y, railEnd + 24, sideEnd + 24), false)
}
function buttonPhone(f, m) {
  B.plasticGround(f, P, m, PW, f.frame.height)
  const iw = PW - 2 * PM
  let y = phoneHeader(f, m) + 28
  B.cpt(f, 'Components  /  Actions', m, PM, y, iw, { name: 'Breadcrumb', color: ink(m, 'muted'), weight: 600 })
  const hd = display(f, 'Button', m, PM, y + 26, iw, 44)
  const sb = para(f, 'Starts an action. One primary in each view.', 'body', m, PM, bottom(hd) + 8, iw, { color: ink(m, 'muted') })
  y = bottom(sb) + 20
  commandLine(f, m, Array.of(['import', 'dim'], [' { Button } ', 'plain'], ['from', 'dim'], [" '@prism", 'str']), PM, y, iw)
  y += 76 + 20
  segments(f, m, null, Array.of('Examples', 'Props', 'Accessibility'), 0, PM, y, iw)
  y += 48 + 20
  y += playground(f, m, PM, y, iw, true) + 40
  label(f, 'Variants', 'title', m, PM, y, { weight: 700 })
  const d = para(f, 'Primary and secondary take the palette’s tested pairs. Neutral is the default.', 'body', m, PM, y + 38, iw)
  y = bottom(d) + 20
  y += example(f, m, PM, y, iw) + 40
  return footer(f, m, y, true)
}
// The theme on a phone: a sheet over the page, with the default overlay between them.
function themePhone(f, m) {
  const h = f.frame.height
  B.plasticGround(f, P, m, PW, h)
  phoneHeader(f, m)
  display(f, 'Button', m, PM, 138, 300, 44)
  B.overlayPlate(f, P, m, B.defaultOverlay(), 0, 0, PW, h)
  return themePanel(f, m, 12, 96, PW - 24) + 12
}

// ------------------------------------------------------------ the components index

const LINES = { 'Layout': 'Shells, grids and stacks.', 'Actions': 'Buttons and their groups.', 'Inputs and forms': 'Fields, choices and pickers.', 'Navigation': 'Tabs, menus and steps.', 'Data display': 'Cards, tables and lists.', 'Feedback': 'Alerts, toasts and progress.', 'Overlays': 'Dialogs, menus and popovers.', 'Typography': 'Titles, prose and code.', 'Charts': 'Lines, bars and gauges.', 'Media': 'Video, audio and galleries.', 'Commerce': 'Products, carts and prices.', 'Screens': 'Whole-page layouts.', 'Utilities': 'Portals, focus and copying.' }
// A live part for each category, drawn by the baseline's own cell and centred on its ground.
const SHOW = {
  'Layout': (g, m) => B.appBarCell(g, 'app-bar', 'default', 'rest', P, m, 0, 0),
  'Actions': (g, m) => { const b = B.button(g, P, m, 'primary', 'default', 0, 0, 'Publish'); B.button(g, P, m, 'neutral', 'hover', b.w + 16, 0, 'Save draft') },
  'Inputs and forms': (g, m, wide) => {
    field(g, m, null, 'Search', 0, 0, 264, { lead: 'search', placeholder: true })
    if (!wide) return
    slider(g, m, 'Volume', '60', 0.6, 312, -14, 240)
    toggle(g, m, 'Notify me', true, 312, 58)
  },
  'Navigation': (g, m) => segments(g, m, null, Array.of('Day', 'Week', 'Month'), 1, 0, 0, 264),
  'Data display': (g, m, wide) => {
    const tw = wide ? 560 : 280, rows = Array.of(['Quarterly report', 'Ana Silva', 'Today'], ['Launch plan', 'Rui Costa', 'Monday'])
    B.resinPanel(g, P, m, 0, 0, tw, 128, 'Table / Resin')
    B.hazePlate(g, P, m, 'Haze', 16, 16, tw - 32, 96, 'Table / Haze', B.IR())
    rows.forEach((q, i) => {
      B.lbl(g, q[0], m, 40, 29 + i * 48, 180, { color: ink(m, 'text'), weight: 700 })
      if (wide) { B.cpt(g, q[1], m, 260, 31 + i * 48, 120, { color: ink(m, 'muted') }); B.cpt(g, q[2], m, tw - 40 - 120, 31 + i * 48, 120, { align: 'right', color: ink(m, 'muted') }) }
    })
    new ShapePath({ name: 'Row line', parent: g, frame: new Rectangle(40, 64, tw - 80, 1), style: { fills: Array.of(B.solid(B.colourRef(P, m, 'edge'))), borders: [] } })
  },
  'Feedback': (g, m) => B.alertCell(g, 'alert', 'success', 'rest', P, m, 0, 0),
  'Overlays': (g, m) => { B.dialogPlate(g, P, m, 0, 0, 264, 116); B.hazePlate(g, P, m, 'Haze', 16, 16, 232, 84, 'Menu / Haze', B.IR()); Array.of('Rename', 'Duplicate').forEach((s, i) => B.lbl(g, s, m, 40, 27 + i * 36, 180, { color: ink(m, 'text'), weight: 600 })) },
  'Typography': (g, m) => { display(g, 'Aa', m, 0, 0, 120, 80); label(g, 'Manrope', 'title', m, 132, 36, { weight: 700 }) },
  'Charts': (g, m) => {
    B.sparkCell(g, 'spark-line', 'default', 'rest', P, m, 0, 0)
    g.layers.filter((l) => l.type === 'Text' && String(l.text).indexOf('fixed') !== -1).forEach((l) => l.remove()) // the board's own caption
    g.adjustToFit()
    g.sketchObject.multiplyBy(1.5)
  },
  'Media': (g, m) => { iconBtn(g, m, 'skip-back', 0, 0, 'neutral'); iconBtn(g, m, 'play', 64, 0, 'primary'); iconBtn(g, m, 'skip-forward', 128, 0, 'neutral') },
  'Commerce': (g, m) => B.qtyCell(g, 'quantity-stepper', 'default', 'rest', P, m, 0, 0),
  'Screens': (g, m) => B.commandBarCell(g, 'command-bar', 'default', 'rest', P, m, 0, 0),
  'Utilities': (g, m) => { B.kbdCap(g, P, m, 0, 0, '⌘', 36); B.kbdCap(g, P, m, 52, 0, 'K', 36) },
}
function indexTiles(f, m, x, y, w, n) {
  const one = (w - (n - 1) * 16) / n, sh = 176, h = 8 + sh + 104
  let slot = 0
  CATS.forEach((c) => {
    const span = n > 1 && DOUBLE.indexOf(c[0]) !== -1 ? 2 : 1, cw = one * span + 16 * (span - 1)
    const g = new Group({ name: `Category / ${c[0]}`, parent: f }), tx = x + (slot % n) * (one + 16), ty = y + Math.floor(slot / n) * (h + 16)
    slot += span
    B.materialPlate(g, 'Frost', P, m, tx, ty, cw, h)
    const s = scene(g, m, tx + 8, ty + 8, cw - 16, sh, 'Specimen ground'), sp = new Group({ name: `Specimen / ${c[0]}`, parent: s })
    const id = c[0], draw = SHOW[id], line = LINES[id]
    try {
      draw(sp, m, span > 1)
      sp.adjustToFit()
      if (sp.frame.width > cw - 48) sp.sketchObject.multiplyBy((cw - 48) / sp.frame.width) // scaled with its styles, never squeezed
      sp.frame = new Rectangle((cw - 16 - sp.frame.width) / 2, (sh - sp.frame.height) / 2, sp.frame.width, sp.frame.height)
    } catch (e) { LOG.warnings.push(`${c[0]}: ${e}`) }
    label(g, c[0], 'heading', m, tx + 24, ty + 8 + sh + 22, { weight: 700 })
    B.cpt(g, String(c[1]), m, tx + cw - 24 - 60, ty + 8 + sh + 27, 60, { name: 'Count', align: 'right', color: ink(m, 'muted'), weight: 700 })
    B.bdy(g, line, m, tx + 24, ty + 8 + sh + 54, cw - 48, 24, { color: ink(m, 'muted') })
  })
  return Math.ceil(slot / n) * (h + 16) - 16
}
function indexDesktop(f, m) {
  B.plasticGround(f, P, m, W, f.frame.height)
  header(f, m, 'Components')
  const hd = display(f, 'Components', m, 96, 136, 700, 56)
  const sb = para(f, '262 components in thirteen groups. Open a group, or type a name.', 'subheading', m, 96, bottom(hd) + 10, 700, { color: ink(m, 'muted') })
  field(f, m, null, 'Find a component', W - 96 - 360, 160, 360, { lead: 'search', placeholder: true })
  let y = bottom(sb) + 40
  y += indexTiles(f, m, 96, y, W - 192, 3) + 64
  return footer(f, m, y, false)
}
function indexPhone(f, m) {
  B.plasticGround(f, P, m, PW, f.frame.height)
  const iw = PW - 2 * PM
  let y = phoneHeader(f, m) + 32
  const hd = display(f, 'Components', m, PM, y, iw, 44)
  y = bottom(hd) + 20
  y += field(f, m, null, 'Find a component', PM, y, iw, { lead: 'search', placeholder: true }) + 24
  y += indexTiles(f, m, PM, y, iw, 1) + 40
  return footer(f, m, y, true)
}

// ------------------------------------------------------------ draft stage: tables, pages, tablet, states

// A reading table: raised Haze on a Frost panel, hairlines between rows.
function readTable(f, m, name, heads, cols, rows, x, y, w) {
  const g = new Group({ name, parent: f }), N = 16, px = x + N
  let cy = y + N + 16
  heads.forEach((h, i) => B.cpt(g, h, m, px + cols[i], cy, 200, { name: 'Column', color: ink(m, 'muted'), weight: 700 }))
  cy += 34
  rows.forEach((q) => {
    new ShapePath({ name: 'Row line', parent: g, frame: new Rectangle(px + 24, cy, w - 2 * N - 48, 1), style: { fills: Array.of(B.solid(B.colourRef(P, m, 'edge'))), borders: [] } })
    let end = cy
    q.forEach((c, i) => {
      const room = (i + 1 < cols.length ? cols[i + 1] : w - 2 * N - 24) - cols[i] - 16, code = c.slice(0, 1) === '`', str = code ? c.slice(1) : c
      if (!str.length) return
      const t = B.text(g, str, `${T(m)}caption`, new Rectangle(px + cols[i], cy + 14, room, 19), { name: code ? 'Code' : 'Cell', color: ink(m, i === 0 ? 'primary' : code ? 'secondary' : 'text') })
      if (code) B.mono(t)
      t.fixedWidth = true
      t.adjustToFit()
      t.frame = new Rectangle(px + cols[i], cy + 14, room, t.frame.height)
      end = Math.max(end, bottom(t))
    })
    cy = end + 14
  })
  cy += 8
  const plate = B.hazePlate(g, P, m, 'Haze raised', px, y + N, w - 2 * N, cy - y - N, 'Table / Haze', B.IR())
  plate.index = 0
  B.materialPlate(g, 'Frost', P, m, x, y, w, cy + N - y).index = 0
  return cy + N - y
}
const PROPS = Array.of(
  Array.of('`variant', "`'neutral' | 'primary' | 'secondary' | 'quiet' | 'danger'", "`'neutral'", 'Sets the fill, never the shape.'),
  Array.of('`shape', "`'pill' | 'card'", "`'pill'", 'Card keeps the content radius.'),
  Array.of('`isSelected', '`boolean', '', 'Makes it a toggle. Leave it out on an ordinary action.'),
  Array.of('`isPending', '`boolean', '', 'Shows the loading ring while work is under way. Never reads as disabled.'),
  Array.of('`iconOnly', '`boolean', '', 'A glyph and no label. Give it an aria-label.'),
  Array.of('`signal', "`'success' | 'attention' | 'danger' | 'info'", '', 'Colours a passing outcome, such as Copied.'),
  Array.of('`children', '`ReactNode', '', 'The label.'),
)
function propsTable(f, m, x, y, w) {
  label(f, 'Button props', 'title', m, x, y + 8, { weight: 700 })
  const d = para(f, 'Read from the source. Button also takes every prop of React Aria’s own Button.', 'body', m, x, y + 46, w, { color: ink(m, 'muted') })
  const ty = bottom(d) + 20
  return ty - y + readTable(f, m, 'Props table', Array.of('Prop', 'Type', 'Default', 'What it does'), Array.of(24, 144, 392, 504), PROPS, x, ty, w)
}
function keysTable(f, m, x, y, w) {
  label(f, 'Keyboard', 'title', m, x, y + 8, { weight: 700 })
  const ty = y + 56
  let h = ty - y + readTable(f, m, 'Keyboard table', Array.of('Key', 'What it does'), Array.of(24, 200), Array.of(Array.of('Enter', 'Presses the button.'), Array.of('Space', 'Presses the button when the key comes up.'), Array.of('Tab', 'Moves to the next control. A disabled button is skipped.')), x, ty, w) + 48
  label(f, 'For screen readers', 'title', m, x, y + h, { weight: 700 })
  const d = para(f, 'A button is read by its label. A toggle also says whether it is pressed. While work is under way it is read as busy, and it keeps its place in the page.', 'body', m, x, y + h + 40, Math.min(w, 680))
  h = bottom(d) - y + 40
  label(f, 'What you still test', 'title', m, x, y + h, { weight: 700 })
  const e = para(f, 'That each label says what will happen, and that the page moves focus somewhere sensible after a press.', 'body', m, x, y + h + 40, Math.min(w, 680))
  return bottom(e) - y
}

// The navigation of the Get started and Guides sections.
function startRail(f, m, active) {
  const g = new Group({ name: 'Section navigation (Frost)', parent: f }), x = 24, y = 104, w = 272
  let cy = y + 20
  Array.of(['Get started', Array.of('Installation', 'Platforms')], ['Guides', Array.of('Motion', 'Theming and tokens', 'Materials', 'Accessibility', 'Forms', 'Server rendering')]).forEach((grp) => {
    const title = grp[0], items = grp[1]
    B.cpt(g, title, m, x + 24, cy, 200, { name: 'Group', color: ink(m, 'muted'), weight: 700 })
    cy += 30
    items.forEach((a) => {
      const on = a === active
      if (on) B.hazePlate(g, P, m, 'Haze raised', x + 16, cy, w - 32, 44, 'Current page', 22)
      B.lbl(g, a, m, x + 40, cy + 11.5, w - 80, { name: 'Page', color: ink(m, on ? 'text' : 'muted'), weight: on ? 800 : 500 })
      cy += 44
    })
    cy += 20
  })
  B.materialPlate(g, 'Frost', P, m, x, y, w, cy - y).index = 0
  return cy
}
function codePanel(f, m, lines, x, y, w, file) {
  const g = new Group({ name: `Code / ${file}`, parent: f }), h = codePlate(g, m, lines, x + 16, y + 16, w - 32, file) + 32
  B.materialPlate(g, 'Frost', P, m, x, y, w, h).index = 0
  return h
}
const STYLES = Array.of('core/theme', 'core/css', 'react/styles.css').map((q) => Array.of(['import', 'dim'], [` '@prismata/${q}';`, 'str']))
const PROVIDER = Array.of(
  Array.of(['<PrismataProvider', 'tag'], [' palette=', 'attr'], ['"prism"', 'str'], [' mode=', 'attr'], ['"system"', 'str'], ['>', 'tag']),
  Array.of(['  <Button', 'tag'], [' variant=', 'attr'], ['"primary"', 'str'], ['>', 'tag'], ['Save', 'plain'], ['</Button>', 'tag']),
  Array.of(['</PrismataProvider>', 'tag']),
)
function startBody(f, m, x, y0, w, phone) {
  let y = y0
  const step = (title, line) => {
    label(f, title, 'title', m, x, y, { weight: 700 })
    const d = para(f, line, 'body', m, x, y + 40, Math.min(w, 680))
    y = bottom(d) + 16
  }
  step('Install', 'The library, and the core package it draws from.')
  y += commandLine(f, m, phone ? Array.of(['npm install', 'dim'], [' @prismata/react@alpha', 'plain']) : INSTALL, x, y, phone ? w : 484) + 48
  step('Import the styles', 'Once, before your own, in this order.')
  y += codePanel(f, m, STYLES, x, y, w, 'Entry file') + 48
  step('Add the provider', 'It themes everything inside it, so part of a page can be dark while the rest is light.')
  y += codePanel(f, m, PROVIDER, x, y, w, 'App.tsx') + 48
  step('Your framework', 'Where the provider goes in the one you use.')
  if (phone) y += field(f, m, 'Framework', 'Next.js', x, y, w, { trail: 'chevron' }) + 16
  else { segments(f, m, null, Array.of('Next.js', 'TanStack', 'React Router', 'Gatsby', 'Redwood', 'None'), 0, x, y, Math.min(w, 700)); y += 64 }
  y += codePanel(f, m, Array.of(Array.of(["'use client';", 'str']), Array.of(['export function', 'dim'], [' Providers({ children }) {', 'plain']), Array.of(['  return', 'dim'], [' <PrismataProvider>', 'tag'], ['{children}', 'plain'], ['</PrismataProvider>', 'tag'], [';', 'plain']), Array.of(['}', 'plain'])), x, y, w, 'app/providers.tsx') + 48
  return y
}
function startDesktop(f, m) {
  B.plasticGround(f, P, m, W, f.frame.height)
  header(f, m, 'Get started')
  const re = startRail(f, m, 'Installation'), x = 328, w = W - 24 - 232 - 32 - x
  const hd = display(f, 'Installation', m, x, 120, w, 56)
  const sb = para(f, 'Three steps. Prismata React is an alpha, so its API can still change.', 'subheading', m, x, bottom(hd) + 8, w, { color: ink(m, 'muted') })
  contents(f, m, W - 24 - 232, 104, Array.of('Install', 'Import the styles', 'Add the provider', 'Your framework'))
  return footer(f, m, Math.max(re + 24, startBody(f, m, x, bottom(sb) + 32, w, false)), false)
}
function startPhone(f, m) {
  B.plasticGround(f, P, m, PW, f.frame.height)
  const iw = PW - 2 * PM, hd = display(f, 'Installation', m, PM, phoneHeader(f, m) + 32, iw, 44)
  const sb = para(f, 'Three steps. Prismata React is an alpha, so its API can still change.', 'body', m, PM, bottom(hd) + 8, iw, { color: ink(m, 'muted') })
  return footer(f, m, startBody(f, m, PM, bottom(sb) + 28, iw, true), true)
}

// A guide: prose on the page, and each thing it explains live in a Frost panel.
function guideDesktop(f, m) {
  B.plasticGround(f, P, m, W, f.frame.height)
  header(f, m, 'Guides')
  const re = startRail(f, m, 'Theming and tokens'), x = 328, w = W - 24 - 232 - 32 - x, F = B.SPF()
  const hd = display(f, 'Theming and tokens', m, x, 120, w, 56)
  const sb = para(f, 'One provider sets the palette, the mode and every other choice for what it wraps.', 'subheading', m, x, bottom(hd) + 8, w, { color: ink(m, 'muted') })
  contents(f, m, W - 24 - 232, 104, Array.of('Palettes', 'Overlays', 'Every choice', 'Your brand', 'Tokens'))
  let y = bottom(sb) + 32
  label(f, 'Palettes', 'title', m, x, y, { weight: 700 })
  const d = para(f, 'Eight, each drawn for light and for dark. Every pair of text and ground in them is tested.', 'body', m, x, y + 40, 680)
  y = bottom(d) + 20
  const g = new Group({ name: 'Palettes, live', parent: f }), names = Object.keys(SEED.palettes).slice(0, 8), cw = (w - 32 - 3 * 16) / 4
  names.forEach((q, i) => {
    const px = x + 16 + (i % 4) * (cw + 16), py = y + 16 + Math.floor(i / 4) * 152
    const at = new Group({ name: `Palette / ${q}`, parent: g, frame: new Rectangle(px, py, cw, 136) }), c = B.clipGroup(at, 'Ground, clipped', new Rectangle(0, 0, cw, 136), B.IR())
    c.layers[0].style.fills = Array.of({ fillType: 'Color', color: '#FFFFFF00' }) // not a Prismata value: the mask is never painted
    B.plasticGround(c, q, m, cw, 136)
    B.button(c, q, m, 'primary', 'default', 20, 20, 'Button')
    B.lbl(c, B.cap(q), m, 24, 94, cw - 48, { name: 'Palette name', color: B.col(q, m, 'text').sketch, weight: 700 })
  })
  B.materialPlate(g, 'Frost', P, m, x, y, w, 320).index = 0
  y += 320 + 48
  label(f, 'Overlays', 'title', m, x, y, { weight: 700 })
  const e = para(f, 'What a dialog draws over the page behind it. Glimmer is the default, and each has an opaque form for people who ask for less transparency.', 'body', m, x, y + 40, 680)
  y = bottom(e) + 20
  const o = new Group({ name: 'Overlays, live', parent: f }), list = overlays(), ow = (w - 32 - (list.length - 1) * 16) / list.length
  list.forEach((O, i) => {
    const s = scene(o, m, x + 16 + i * (ow + 16), y + 16, ow, 136, `Overlay / ${O.name}`)
    B.button(s, P, m, 'primary', 'default', 16, 16, 'Page')
    B.overlayPlate(s, P, m, O, 0, 0, ow, 136)
    B.lbl(s, O.name, m, 20, 96, ow - 40, { name: 'Overlay name', color: ink(m, 'text'), weight: 700 })
  })
  B.materialPlate(o, 'Frost', P, m, x, y, w, 168).index = 0
  y += 168 + 48
  label(f, 'Every choice', 'title', m, x, y, { weight: 700 })
  y += 48
  y += readTable(f, m, 'Choices table', Array.of('Prop', 'Values', 'Default', 'What it changes'), Array.of(24, 160, 384, 520), Array.of(
    Array.of('`palette', '`prism … fog', '`prism', 'Every colour, in both modes.'),
    Array.of('`mode', '`light | dark | system', '`light', 'Light, dark, or the reader’s own setting.'),
    Array.of('`overlay', '`glimmer … sky', '`glimmer', 'What sits between a dialog and the page.'),
    Array.of('`atmosphere', '`15 to 100', '`100', 'How much of the palette colours the page.'),
    Array.of('`density', '`compact | comfortable', '`comfortable', 'The room between parts. Never the size of a target.'),
  ), x, y, w) + 56
  return footer(f, m, Math.max(re + 24, y), false)
}
function overlays() {
  const all = SEED.explorations.overlays, want = Array.of('Glimmer', 'Reverie', 'Oasis', 'Aura', 'Sky')
  return want.map((n) => all.filter((O) => O.name === n)[0]).filter((O) => O)
}

// The five materials, then every other surface as a link.
const MATERIALS = Array.of(['Plastic', 'The coloured ground.'], ['Frost', 'Holds panels, and diffuses what is behind.'], ['Resin', 'What you press.'], ['Haze', 'What you read, and what you type into.'], ['Stone', 'A backing for small labels.'], ['Overlay', 'Between a dialog and the page.'])
const SURFACES = Array.of('Haze reading surface', 'Resin plane', 'Resin panel', 'Resin control', 'Field shell', 'Compact display', 'Static frame', 'Stone label backing', 'Dialog', 'Indicator', 'Status badge', 'Authored bubble', 'Table', 'Dock', 'Group', 'Navigation entry', 'Bare control', 'Drag handle', 'Selection control', 'Native control furniture')
function material(s, m, id, w, h) {
  const bx = (w - 220) / 2, by = (h - 104) / 2
  if (id === 'Frost') B.materialPlate(s, 'Frost', P, m, bx, by, 220, 104)
  if (id === 'Resin') B.materialPlate(s, 'Resin', P, m, bx, by, 220, 104)
  if (id === 'Haze' || id === 'Stone') {
    B.materialPlate(s, 'Frost', P, m, bx, by, 220, 104)
    if (id === 'Haze') B.hazePlate(s, P, m, 'Haze raised', bx + 16, by + 16, 188, 72, 'Haze', B.IR())
    else B.materialPlate(s, 'Stone raised', P, m, bx + 46, by + 34, 128, 36)
  }
  if (id === 'Overlay') { B.button(s, P, m, 'primary', 'default', bx + 40, by + 28, 'Behind it'); B.overlayPlate(s, P, m, B.defaultOverlay(), 0, 0, w, h) }
}
function surfacesDesktop(f, m) {
  B.plasticGround(f, P, m, W, f.frame.height)
  header(f, m, 'Surfaces')
  const hd = display(f, 'Surfaces', m, 96, 136, 700, 56)
  const sb = para(f, 'What every component is made of, and which one to choose for your own.', 'subheading', m, 96, bottom(hd) + 10, 800, { color: ink(m, 'muted') })
  let y = bottom(sb) + 40
  const cw = (W - 192 - 32) / 3, h = 296
  MATERIALS.forEach((q, i) => {
    const g = new Group({ name: `Material / ${q[0]}`, parent: f }), tx = 96 + (i % 3) * (cw + 16), ty = y + Math.floor(i / 3) * (h + 16)
    B.materialPlate(g, 'Frost', P, m, tx, ty, cw, h)
    material(scene(g, m, tx + 8, ty + 8, cw - 16, 184), m, q[0], cw - 16, 184)
    label(g, q[0], 'heading', m, tx + 24, ty + 214, { weight: 700 })
    B.bdy(g, q[1], m, tx + 24, ty + 246, cw - 48, 24, { color: ink(m, 'muted') })
  })
  y += 2 * (h + 16) + 40
  label(f, 'Made from them', 'title', m, 96, y, { weight: 700 })
  y += 48
  const g = new Group({ name: 'Other surfaces', parent: f }), n = 4, lw = (W - 192 - 32) / n
  SURFACES.forEach((q, i) => B.navEntry(g, P, m, i === 0 ? 'convex' : 'rest', 96 + 16 + (i % n) * lw, y + 16 + Math.floor(i / n) * 52, lw - 16, q, {}))
  const gh = Math.ceil(SURFACES.length / n) * 52 - 8 + 32
  B.materialPlate(g, 'Frost', P, m, 96, y, W - 192, gh).index = 0
  return footer(f, m, y + gh + 64, false)
}

// The blocks: every one drawn by the baseline's own cell, shrunk to its tile.
const BLOCKS = Array.of('dashboard-shell', 'metrics-row', 'analytics-panel', 'data-table-block', 'crud-form-block', 'settings-block', 'auth-block', 'profile-block', 'activity-feed', 'notification-centre', 'player-shell', 'playlist-block', 'storefront-block', 'product-detail-block', 'checkout-block', 'cart-drawer', 'pricing-block', 'onboarding-block', 'search-block', 'editor-block')
const BLOCK_NAME = { 'crud-form-block': 'CRUD form' }
function blocksDesktop(f, m) {
  B.plasticGround(f, P, m, W, f.frame.height)
  header(f, m, 'Blocks')
  const hd = display(f, 'Blocks', m, 96, 136, 700, 56)
  const sb = para(f, '20 whole pieces of a product. Copy one and make it yours.', 'subheading', m, 96, bottom(hd) + 10, 700, { color: ink(m, 'muted') })
  field(f, m, null, 'Find a block', W - 96 - 360, 160, 360, { lead: 'search', placeholder: true })
  let y = bottom(sb) + 40
  const n = 4, cw = (W - 192 - (n - 1) * 16) / n, sh = 232, h = 8 + sh + 72
  BLOCKS.forEach((id, i) => {
    const g = new Group({ name: `Block / ${id}`, parent: f }), tx = 96 + (i % n) * (cw + 16), ty = y + Math.floor(i / n) * (h + 16)
    B.materialPlate(g, 'Frost', P, m, tx, ty, cw, h)
    const s = scene(g, m, tx + 8, ty + 8, cw - 16, sh, 'Preview ground'), sp = new Group({ name: `Preview / ${id}`, parent: s })
    const draw = B.BLOCK_DRAW[id], map = SEED.stateMap.filter((q) => q.id === id)[0], all = Object.keys(map.states), open = all.filter((q) => q === 'open' || q === 'results' || q === 'with-results')[0], st = open || all[0], given = BLOCK_NAME[id]
    try {
      draw(sp, id, st, B.famOf(id, st), P, m, 0, 0)
      sp.adjustToFit()
      const k = Math.min((cw - 48) / sp.frame.width, (sh - 32) / sp.frame.height, 1)
      if (k < 1) sp.sketchObject.multiplyBy(k)
      sp.frame = new Rectangle((cw - 16 - sp.frame.width) / 2, (sh - sp.frame.height) / 2, sp.frame.width, sp.frame.height)
    } catch (e) { LOG.warnings.push(`${id}: ${e}`) }
    label(g, given || B.cap(id.replace('-block', '').split('-').join(' ')), 'heading', m, tx + 24, ty + 8 + sh + 22, { weight: 700 })
  })
  y += Math.ceil(BLOCKS.length / n) * (h + 16) - 16 + 64
  return footer(f, m, y, false)
}

const LIBS = Array.of(['Web', 'Prismata React', 'Alpha, on npm', 'Read the installation'], ['Web', 'Prismata Vue', 'Planned'], ['Web', 'Prismata Svelte', 'Planned'], ['Web', 'Prismata Angular', 'Planned'], ['Web', 'Prismata Web Components', 'Planned'], ['Windows and Linux', 'Prismata Rust', 'In development'], ['iPhone, iPad, Mac', 'Prismata SwiftUI', 'Planned'], ['Android', 'Prismata Compose', 'Planned'], ['iOS and Android', 'Prismata React Native', 'Planned'])
function platformsDesktop(f, m) {
  B.plasticGround(f, P, m, W, f.frame.height)
  header(f, m, 'Platforms')
  const hd = display(f, 'Platforms', m, 96, 136, 900, 56)
  const sb = para(f, 'The same design, built for each platform in its own way.', 'subheading', m, 96, bottom(hd) + 10, 800, { color: ink(m, 'muted') })
  const y = bottom(sb) + 40, cw = (W - 192 - 32) / 3, h = 232
  LIBS.forEach((L, i) => {
    const g = new Group({ name: `Library / ${L[1]}`, parent: f }), tx = 96 + (i % 3) * (cw + 16), ty = y + Math.floor(i / 3) * (h + 16)
    B.materialPlate(g, 'Frost', P, m, tx, ty, cw, h)
    B.hazePlate(g, P, m, 'Haze raised', tx + 16, ty + 16, cw - 32, 128, 'Library / Haze', B.IR())
    label(g, L[1], 'heading', m, tx + 40, ty + 38, { weight: 700 })
    B.bdy(g, L[0], m, tx + 40, ty + 70, cw - 80, 24, { color: ink(m, 'text') })
    B.cpt(g, L[2], m, tx + 40, ty + 102, cw - 80, { color: ink(m, 'muted') })
    B.button(g, P, m, i ? 'neutral' : 'primary', i ? 'disabled' : 'default', tx + 16, ty + h - 16 - 48, L[3] || 'Coming soon')
  })
  return footer(f, m, y + 3 * (h + 16) - 16 + 64, false)
}

// Search, over the page and the default overlay.
function searchDesktop(f, m) {
  indexDesktop(f, m)
  B.overlayPlate(f, P, m, B.defaultOverlay(), 0, 0, W, f.frame.height)
  const g = new Group({ name: 'Search (command palette)', parent: f }), w = 640, x = (W - w) / 2, y = 120
  const RES = Array.of(['Components', Array.of(['Button', 'Starts an action'], ['Button group', 'Three actions on one plane'], ['Copy button', 'Copies, then says so']), 0], ['Guides', Array.of(['Forms', 'Buttons that submit']), 9])
  let cy = y + 16
  B.inWell(g, P, m, x + 16, cy, w - 32, 52, 26)
  B.drawIcon(g, 'search', x + 40, cy + 18, 16, B.col(P, m, 'muted'))
  B.bdy(g, 'butt', m, x + 76, cy + 14, 300, 24, { name: 'Query', color: ink(m, 'text') })
  cy += 52 + 20
  RES.forEach((grp) => {
    const title = grp[0], items = grp[1], on = grp[2]
    B.cpt(g, title, m, x + 40, cy, 200, { name: 'Group', color: ink(m, 'muted'), weight: 700 })
    cy += 28
    items.forEach((q, i) => {
      if (i === on) B.hazePlate(g, P, m, 'Haze raised', x + 16, cy, w - 32, 48, 'Result, highlighted', 24)
      B.lbl(g, q[0], m, x + 40, cy + 13.5, 200, { name: 'Result', color: ink(m, 'text'), weight: 700 })
      B.cpt(g, q[1], m, x + 240, cy + 15, w - 240 - 40, { name: 'About it', align: 'right', color: ink(m, 'muted') })
      cy += 48
    })
    cy += 16
  })
  B.cpt(g, 'Arrow keys to move, Enter to open, Esc to close', m, x + 40, cy, w - 80, { name: 'Keyboard hints', color: ink(m, 'muted') })
  cy += 18 + 24
  B.dialogPlate(g, P, m, x, y, w, cy - y).index = 0
  return 1000 // layout: a desktop's first screen
}
function menuPhone(f, m) {
  const h = Math.max(844, f.frame.height)
  B.plasticGround(f, P, m, PW, h)
  phoneHeader(f, m, true)
  const g = new Group({ name: 'Menu (Frost sheet)', parent: f })
  let cy = 100 + 16
  NAV.forEach((n) => {
    const on = n === 'Components'
    if (on) B.hazePlate(g, P, m, 'Haze raised', 12 + 16, cy, PW - 24 - 32, 48, 'Current section', 24)
    B.lbl(g, n, m, 12 + 40, cy + 13.5, 240, { name: 'Section', color: ink(m, 'text'), weight: on ? 800 : 600 })
    cy += 52
    if (on) CATS.forEach((c) => {
      B.lbl(g, c[0], m, 12 + 64, cy + 11.5, 200, { name: 'Category', color: ink(m, 'muted'), weight: 500 })
      B.drawIcon(g, 'chevron-right', PW - 12 - 40 - 18, cy + 13, 18, B.col(P, m, 'muted'))
      cy += 44
    })
  })
  cy += 12
  B.button(g, P, m, 'neutral', 'default', 12 + 16, cy, 'Theme', null, { w: 159, icon: B.ICONFN('colour'), iconSize: 18 })
  B.button(g, P, m, 'neutral', 'default', 12 + 16 + 159 + 16, cy, m === 'dark' ? 'Light' : 'Dark', null, { w: 159, icon: B.ICONFN(m === 'dark' ? 'sun' : 'moon'), iconSize: 18 })
  cy += 48 + 16
  B.materialPlate(g, 'Frost', P, m, 12, 100, PW - 24, cy - 100).index = 0
  return Math.max(844, cy + 24)
}

// ------------------------------------------------------------ tablet

const TW = 768, TM = 40 // layout: a tablet held upright, its margin
function tabletHeader(f, m) {
  const g = new Group({ name: 'Site header (tablet)', parent: f })
  B.materialPlate(g, 'Frost', P, m, 16, 16, TW - 32, 72)
  B.drawIcon(g, 'prismata', 40, 40, 24, B.col(P, m, 'primary'))
  label(g, 'Prismata React', 'heading', m, 76, 39, { weight: 800 })
  const r0 = TW - 16 - 12
  iconBtn(g, m, 'bars', r0 - 48, 28, 'quiet', 'default', 'Menu')
  iconBtn(g, m, m === 'dark' ? 'sun' : 'moon', r0 - 104, 28, 'quiet', 'default', 'Light or dark')
  iconBtn(g, m, 'colour', r0 - 160, 28, 'quiet', 'default', 'Theme')
  btnRight(g, m, 'neutral', 'default', r0 - 176, 28, 'Search', { icon: B.GLYPH.search, iconSize: 16, name: 'Search' })
  return 88
}
function tabletFooter(f, m, y) {
  const g = new Group({ name: 'Site footer (Frost)', parent: f }), a = label(g, 'Prismata React', 'heading', m, 40, y + 26, { weight: 800 })
  B.cpt(g, FOOT, m, 40, y + 58, 300, { color: ink(m, 'muted') })
  let rx = TW - 16 - 16
  Array.of('Prismata', 'npm', 'GitHub').forEach((s) => { const b = btnRight(g, m, 'quiet', 'default', rx, y + 28, s); rx -= b.w + 12 })
  under(B.materialPlate(g, 'Frost', P, m, 16, y, TW - 32, 104), a)
  return y + 104 + 16
}
function homeTablet(f, m) {
  B.plasticGround(f, P, m, TW, f.frame.height)
  const iw = TW - 2 * TM, hd = display(f, 'React components with real depth.', m, TM, tabletHeader(f, m) + 48, iw, 64)
  const sb = para(f, 'Accessible, themed by one provider, and built on React Aria.', 'subheading', m, TM, bottom(hd) + 20, iw, { color: ink(m, 'muted') })
  let y = bottom(sb) + 28
  const a = B.button(f, P, m, 'primary', 'default', TM, y, 'Get started')
  B.button(f, P, m, 'neutral', 'default', TM + a.w + 16, y, 'Browse components')
  y += 48 + 28
  commandLine(f, m, INSTALL, TM, y, 484)
  y += 76 + 48
  const cx = TW - TM - 368, q = inviteCard(f, m, cx, y, 368, false)
  CARD_CODE.forEach((c) => {
    const ly = q.parts[c.key], len = codeLine(f, m, c.segs, TM, ly - 9)
    new ShapePath({ name: 'Leader', parent: f, frame: new Rectangle(TM + len + 12, ly, Math.max(8, cx - 12 - (TM + len + 12)), 1), style: { fills: Array.of(B.solid(B.colourRef(P, m, 'edge'))), borders: [] } })
  })
  y += q.h + 64
  const t2 = display(f, 'One provider themes it all', m, TM, y, iw, 40)
  y = bottom(t2) + 24
  y += product(f, m, TM, y, iw) + 16
  // The theme's controls in two columns: colour, then the rest.
  const g = new Group({ name: 'Theme controls (Frost)', parent: f }), hw = (iw - 48 - 32) / 2, lx = TM + 24, rx = lx + hw + 32
  B.cpt(g, 'Palette', m, lx, y + 24, 120, { name: 'Field label', color: ink(m, 'text'), weight: 600 })
  const ph = palettes(g, m, lx + 4, y + 56, hw - 8, 4, 48)
  const sh = 28 + ph + 28 + slider(g, m, 'Atmosphere', '100', 1, lx, y + 56 + ph + 24, hw)
  const s1 = segments(g, m, 'Appearance', Array.of('Light', 'Dark'), m === 'dark' ? 1 : 0, rx, y + 24, hw) + 20
  const th = Math.max(sh, s1 + field(g, m, 'Overlay', 'Glimmer', rx, y + 24 + s1, hw, { trail: 'chevron' })) + 48
  B.materialPlate(g, 'Frost', P, m, TM, y, iw, th).index = 0
  y += th + 48
  y += doors(f, m, TM, y, iw, false, true) + 48
  return tabletFooter(f, m, y)
}
function buttonTablet(f, m) {
  B.plasticGround(f, P, m, TW, f.frame.height)
  const iw = TW - 2 * TM
  let y = tabletHeader(f, m) + 32
  B.cpt(f, 'Components  /  Actions', m, TM, y, 400, { name: 'Breadcrumb', color: ink(m, 'muted'), weight: 600 })
  const hd = display(f, 'Button', m, TM, y + 26, iw, 56)
  const sb = para(f, 'Starts an action. One primary in each view.', 'subheading', m, TM, bottom(hd) + 8, iw, { color: ink(m, 'muted') })
  y = bottom(sb) + 24
  commandLine(f, m, PLAY[0], TM, y, 440)
  B.button(f, P, m, 'quiet', 'default', TM + 456, y + 14, 'Source', null, { icon: B.ICONFN('external'), iconSize: 14, name: 'Source' })
  y += 100
  segments(f, m, null, Array.of('Examples', 'Props', 'Accessibility'), 0, TM, y, 408)
  y += 72
  y += playground(f, m, TM, y, iw, false) + 48
  label(f, 'Variants', 'title', m, TM, y, { weight: 700 })
  const d = para(f, 'Primary and secondary take the palette’s tested pairs. Neutral is the default. Quiet steps back beside others, and danger warns before something is lost.', 'body', m, TM, y + 40, iw)
  y = bottom(d) + 20
  y += example(f, m, TM, y, iw) + 48
  return tabletFooter(f, m, y)
}

// ------------------------------------------------------------ states: every part the site adds, in each state

const COLS = Array.of(['At rest', 'default', 'rest'], ['Hovered', 'hover', 'convex'], ['Pressed', 'pressed', 'dipped'], ['Keyboard focus', 'focus', 'focus'], ['Current or on', 'on', 'on'], ['Not available', 'disabled', 'quiet'])
function statesBoard(f, m) {
  B.plasticGround(f, P, m, W, f.frame.height)
  const x0 = 48, lw = 184, cw = (W - 96 - lw - 32) / COLS.length
  display(f, 'States', m, x0, 40, 600, 40)
  let y = 112
  COLS.forEach((c, i) => B.cpt(f, c[0], m, x0 + lw + 16 + i * cw, y, cw, { name: 'State', color: ink(m, 'muted'), weight: 700 }))
  y += 32
  const row = (name, h, draw) => {
    const g = new Group({ name: `States / ${name}`, parent: f })
    para(g, name, 'body', m, x0 + 24, y + (h + 40) / 2 - 13, lw - 32, { weight: 700 })
    COLS.forEach((c, i) => draw(g, c[1], c[2], x0 + lw + 16 + i * cw, y + 20))
    B.materialPlate(g, 'Frost', P, m, x0, y, W - 96, h + 40).index = 0
    y += h + 40 + 16
  }
  const none = (g, x, yy) => B.cpt(g, 'Has none', m, x, yy + 13, cw - 16, { name: 'None', color: ink(m, 'muted') })
  const iw = cw - 24
  row('Section link', 44, (g, st, fam, x, yy) => {
    if (st === 'disabled') { none(g, x, yy); return }
    if (st === 'on') { B.hazePlate(g, P, m, 'Haze raised', x, yy, iw, 44, 'Current', 22); B.lbl(g, 'Components', m, x, yy + 11.5, iw, { align: 'center', color: ink(m, 'text'), weight: 800 }); return }
    B.navEntry(g, P, m, fam, x, yy, iw, 'Components', { align: 'center' })
  })
  row('Navigation page', 44, (g, st, fam, x, yy) => {
    if (st === 'disabled') { none(g, x, yy); return }
    if (st === 'on') { B.hazePlate(g, P, m, 'Haze raised', x, yy, iw, 44, 'Current', 22); B.lbl(g, 'Button', m, x + 24, yy + 11.5, iw - 48, { color: ink(m, 'text'), weight: 800 }); return }
    B.navEntry(g, P, m, fam, x, yy, iw, 'Button', { muted: fam === 'rest' })
  })
  row('Category', 44, (g, st, fam, x, yy) => {
    if (st === 'disabled') { none(g, x, yy); return }
    B.navEntry(g, P, m, st === 'on' ? 'rest' : fam, x, yy, iw, 'Actions', {})
    B.drawIcon(g, st === 'on' ? 'chevron' : 'chevron-right', x + iw - 16 - 18, yy + 13 + (st === 'pressed' ? 1 : 0), 18, B.col(P, m, 'muted'))
  })
  row('Theme button', 48, (g, st, fam, x, yy) => iconBtn(g, m, 'colour', x, yy, 'quiet', st === 'on' ? 'pressed' : st, 'Theme'))
  row('Copy button', 44, (g, st, fam, x, yy) => {
    if (st === 'disabled') { none(g, x, yy); return }
    if (st === 'on') B.ctl(g, P, m, 'neutral', 'default', x, yy, 'Copied', { h: 44, icon: B.GLYPH.check, iconSize: 12, signal: 'success', name: 'Copied' })
    else B.ctl(g, P, m, 'neutral', st, x, yy, 'Copy', { h: 44, icon: B.GLYPH.copy, iconSize: 12, name: 'Copy' })
  })
  row('Palette', 48, (g, st, fam, x, yy) => {
    if (st === 'disabled') { none(g, x, yy); return }
    const S = B.inShell(g, P, m, st === 'on' ? 'dipped' : fam, x, yy, 48, 48, 24), dy = S.dy || 0
    new ShapePath({ name: 'Palette colour', parent: g, shapeType: ShapePath.ShapeType.Oval, frame: new Rectangle(x + 6, yy + 6 + dy, 36, 36), style: { fills: Array.of(B.solid(B.colourRef('cobalt', m, 'primary'))), borders: [] } })
    if (st === 'on') new ShapePath({ name: 'Chosen', parent: g, shapeType: ShapePath.ShapeType.Oval, frame: new Rectangle(x - 4, yy - 4, 56, 56), style: { fills: [], borders: Array.of({ color: ink(m, 'primary'), thickness: 2, position: 'Inside' }) } })
  })
  row('Tile', 88, (g, st, fam, x, yy) => {
    if (st === 'on' || st === 'disabled') { none(g, x, yy + 20); return }
    const S = B.inShell(g, P, m, fam, x, yy, iw, 88, 32), dy = S.dy || 0
    B.lbl(g, 'Blocks', m, x + 24, yy + 22 + dy, iw - 80, { color: ink(m, 'text'), weight: 700 })
    B.cpt(g, '20 to start from', m, x + 24, yy + 47 + dy, iw - 40, { color: ink(m, 'muted') })
  })
  return y + 32
}

// ------------------------------------------------------------ build

// biome-ignore lint/correctness/noUnusedVariables: Sketch calls this handler by name (manifest.json)
function onBuild(context) {
  const ROOT = String(context.scriptPath).replace(new RegExp('/DocsSite\\.sketchplugin/.*$'), ''), ONLYP = `${ROOT}/build-only.txt`, HP = `${ROOT}/build-heights.json`, has = (q) => NSFileManager.defaultManager().fileExistsAtPath(q)
  const ONLY = has(ONLYP) ? readFile(ONLYP).split(String.fromCharCode(10)).filter((q) => q.length) : Array.of() // a quick build of named boards, into a scratch file
  const LAST = has(HP) ? JSON.parse(readFile(HP)) : {}
  const OUT = ONLY.length ? `${ROOT}/quick.sketch` : `${ROOT}/docs-site.sketch`, LOGP = `${ROOT}/build-log.json`
  LOG = { at: new Date().toISOString(), ok: false, stage: 'draft', boards: [], warnings: [] }
  try {
    B = loadBaseline()
    SEED = JSON.parse(readFile(`${BASE}/record/seed.json`))
    const SP = `${BASE}/record/spacing.json` // the spacing steps and rooms, which the baseline's builder reads from core 5.12.0 on
    B.init(SEED, NSImage.alloc().initWithContentsOfFile(`${BASE}/assets/grain.png`), JSON.parse(readFile(`${BASE}/${SEED.icon.set}`)), NSFileManager.defaultManager().fileExistsAtPath(SP) ? JSON.parse(readFile(SP)) : null)
    LOG.record = { core: SEED.core }
    framework('CoreText')
    CTFontManagerRegisterFontsForURL(NSURL.fileURLWithPath(B.fontFile), 1, null)
    Document.getDocuments().forEach((d) => { if (d.path && String(d.path) === OUT) d.close() })
    const doc = new Document()
    B.buildSwatches(doc)
    B.buildTextStyles(doc)
    B.buildLayerStyles(doc)
    const page = doc.selectedPage
    page.name = 'Docs site'
    const BOARDS = Array.of(
      ['Home / Desktop', W, homeDesktop], ['Home / Phone', PW, homePhone],
      ['Button / Desktop', W, (f, m) => buttonDesktop(f, m, false, 0)], ['Button / Phone', PW, buttonPhone],
      ['Theme / Desktop', W, (f, m) => buttonDesktop(f, m, true, 0)], ['Theme / Phone', PW, themePhone],
      ['Components / Desktop', W, indexDesktop], ['Components / Phone', PW, indexPhone],
      ['Home / Tablet', TW, homeTablet], ['Button / Tablet', TW, buttonTablet],
      ['Props / Desktop', W, (f, m) => buttonDesktop(f, m, false, 1)], ['Accessibility / Desktop', W, (f, m) => buttonDesktop(f, m, false, 2)],
      ['Installation / Desktop', W, startDesktop], ['Installation / Phone', PW, startPhone],
      ['Guide / Desktop', W, guideDesktop], ['Surfaces / Desktop', W, surfacesDesktop],
      ['Blocks / Desktop', W, blocksDesktop], ['Platforms / Desktop', W, platformsDesktop],
      ['Search / Desktop', W, searchDesktop], ['Menu / Phone', PW, menuPhone], ['States / Desktop', W, statesBoard],
    )
    // A board is drawn at the height it had last time, and again only if it now measures another.
    MODES.forEach((m, mi) => {
      let x = 0
      BOARDS.forEach((b) => {
        const name = `${b[0]} / ${B.cap(m)}`, draw = b[2]
        if (ONLY.length && !ONLY.some((q) => name.indexOf(q) !== -1)) return
        let h = LAST[name] || 1800, f = B.frame(page, name, x, mi * 6000, b[1], h)
        const need = Math.ceil(draw(f, m))
        if (need !== h) { f.remove(); h = need; f = B.frame(page, name, x, mi * 6000, b[1], h); draw(f, m) }
        LAST[name] = h
        LOG.boards.push({ name: f.name, id: String(f.id), w: b[1], h })
        x += b[1] + GAP
      })
    })
    writeFile(HP, JSON.stringify(LAST))
    LOG.baselineWarnings = B.log().warnings
    writeFile(LOGP, JSON.stringify(LOG, null, 1))
    doc.save(OUT, {}, (err) => { LOG.saved = err ? String(err) : OUT; LOG.ok = !err; writeFile(LOGP, JSON.stringify(LOG, null, 1)) })
  } catch (e) {
    LOG.error = `${String(e)}\n${e.stack || ''}`
    writeFile(LOGP, JSON.stringify(LOG, null, 1))
  }
}
