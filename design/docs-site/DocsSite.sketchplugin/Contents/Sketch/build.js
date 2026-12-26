// The Prismata React docs site, mockup stage. Builds design/docs-site/docs-site.sketch.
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
const NAMES = 'text,materialPlate,plasticGround,frame,button,overlayPlate,defaultOverlay,dialogPlate,rounded,col,colourRef,solid,cap,clipGroup,buildSwatches,buildTextStyles,buildLayerStyles,inShell,inWell,dippedPatch,selectedTint,hairline,thumb,trackWell,frostPanel,resinPanel,hazePlate,ctl,mono,lbl,cpt,bdy,kbdCap,drawIcon,SPF,IG,G3,BP,GLYPH,ICONFN,IBOX,IPAD,ICTL,FR,IR,TX,MU,progressBar,badgePill,statusBadgeCell,fieldCell,sliderCell,stripCell,alertCell,appBarCell,sparkCell,audioCell,qtyCell,ratingCell,commandBarCell,displayCell,tooltipCell,avatarGroupCell,toggleSafe'

function readFile(p) { return String(NSString.stringWithContentsOfFile_encoding_error(p, NSUTF8StringEncoding, null)) }
function writeFile(p, t) { NSString.stringWithString(t).writeToFile_atomically_encoding_error(p, true, NSUTF8StringEncoding, null) }

function loadBaseline() {
  const src = readFile(`${BASE}/PrismataBaseline.sketchplugin/Contents/Sketch/build.js`)
  const pick = NAMES.split(',').map((n) => `${n}: typeof ${n} === 'undefined' ? null : ${n}`).join(', ')
  // biome-ignore lint/security/noGlobalEval: loads the baseline builder's functions, a local file
  return eval(`${src}\n;({ init: function (s, g, i) { SEED = s; GRAIN = g; ICONSET = i; }, log: function () { return LOG; }, fontFile: FONT_FILE, ${pick} })`)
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
function phoneHeader(f, m) {
  const g = new Group({ name: 'Site header (phone)', parent: f })
  B.materialPlate(g, 'Frost', P, m, 12, 12, PW - 24, 72)
  B.drawIcon(g, 'prismata', 32, 36, 24, B.col(P, m, 'primary'))
  label(g, 'Prismata React', 'subheading', m, 66, 36, { weight: 800 })
  iconBtn(g, m, 'search', PW - 12 - 12 - 48 - 8 - 48, 24, 'quiet', 'default', 'Search')
  iconBtn(g, m, 'bars', PW - 12 - 12 - 48, 24, 'quiet', 'default', 'Menu')
  return 84
}

// The code recipe with its copy button: canvas fill, an edge rim, never feathered.
function commandLine(g, m, segs, x, y, w) {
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
function codePlate(g, m, lines, x, y, w, more, tall) {
  const h = Math.max(tall || 0, 16 + 44 + 8 + lines.length * LH + 24)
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
function doors(f, m, x, y, w, phone) {
  const g = new Group({ name: 'Where to go next', parent: f }), n = phone ? 1 : 3, h = 120, cw = (w - (n - 1) * 16) / n
  DOORS.forEach((d, i) => {
    const dx = x + (i % n) * (cw + 16), dy = y + (phone ? i * (h + 16) : 0)
    B.materialPlate(g, 'Resin', P, m, dx, dy, cw, h)
    label(g, d[0], 'heading', m, dx + 24, dy + 28, { weight: 700 })
    para(g, d[1], 'body', m, dx + 24, dy + 60, cw - 48 - (phone ? 0 : 40), { color: ink(m, 'muted') })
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
function contents(f, m, x, y) {
  const g = new Group({ name: 'On this page (contents list)', parent: f }), rows = Array.of('Playground', 'Variants', 'Card-shaped', 'Toggle', 'Disabled', 'Motion', 'Related'), w = 232, N = B.SPF().nest, rh = 40, h = 2 * N + 16 + rows.length * rh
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
// An example: its own ground and its code. `beside` puts the code at the example's side.
function example(f, m, x, y, w, beside) {
  const g = new Group({ name: beside ? 'Example, code beside' : 'Example, code below', parent: f }), N = 16
  const row = (s, px, py, room) => {
    let bx = px, by = py
    FIVE.forEach((v) => {
      const b = B.button(s, P, m, v[0], 'default', bx, by, v[1])
      if (bx + b.w > px + room) { b.group.remove(); bx = px; by += 64; const c = B.button(s, P, m, v[0], 'default', bx, by, v[1]); bx += c.w + 16 } else bx += b.w + 16
    })
    return by + 48
  }
  let h
  if (beside) {
    const cw = Math.round(w * 0.56), sw = w - 3 * N - cw, tmp = new Group({ name: 'measure', parent: f }), ch = row(tmp, 24, 32, sw - 48) + 32
    tmp.remove()
    row(scene(g, m, x + N, y + N, sw, ch), 24, 32, sw - 48)
    codePlate(g, m, VARIANTS, x + 2 * N + sw, y + N, cw, 'Variants.tsx', ch)
    h = ch + 2 * N
  } else {
    const sw = w - 2 * N, tmp = new Group({ name: 'measure', parent: f }), sh = row(tmp, 32, 40, sw - 64) + 40
    tmp.remove() // from the board: Sketch deletes a group that loses its last child
    row(scene(g, m, x + N, y + N, sw, sh), 32, 40, sw - 64)
    h = N + sh + N
    h += codePlate(g, m, VARIANTS, x + N, y + h, sw, 'Variants.tsx') + N
  }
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

function buttonDesktop(f, m, theme, beside) {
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
  segments(f, m, null, Array.of('Examples', 'Props', 'Accessibility'), 0, x, y, 408)
  y += 48 + 24
  y += playground(f, m, x, y, w, false) + 56
  label(f, 'Variants', 'title', m, x, y, { weight: 700 })
  const d = para(f, 'Primary and secondary take the palette’s tested pairs. Neutral is the default. Quiet steps back beside others, and danger warns before something is lost.', 'body', m, x, y + 40, Math.min(w, 680), { color: ink(m, 'text') })
  y = bottom(d) + 20
  y += example(f, m, x, y, w, beside) + 56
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
  y += example(f, m, PM, y, iw, false) + 40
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

// ------------------------------------------------------------ build

// biome-ignore lint/correctness/noUnusedVariables: Sketch calls this handler by name (manifest.json)
function onBuild(context) {
  const ROOT = String(context.scriptPath).replace(new RegExp('/DocsSite\\.sketchplugin/.*$'), ''), ONLYP = `${ROOT}/build-only.txt`, HP = `${ROOT}/build-heights.json`, has = (q) => NSFileManager.defaultManager().fileExistsAtPath(q)
  const ONLY = has(ONLYP) ? readFile(ONLYP).split(String.fromCharCode(10)).filter((q) => q.length) : Array.of() // a quick build of named boards, into a scratch file
  const LAST = has(HP) ? JSON.parse(readFile(HP)) : {}
  const OUT = ONLY.length ? `${ROOT}/quick.sketch` : `${ROOT}/docs-site.sketch`, LOGP = `${ROOT}/build-log.json`
  LOG = { at: new Date().toISOString(), ok: false, stage: 'mockup', boards: [], warnings: [] }
  try {
    B = loadBaseline()
    SEED = JSON.parse(readFile(`${BASE}/record/seed.json`))
    B.init(SEED, NSImage.alloc().initWithContentsOfFile(`${BASE}/assets/grain.png`), JSON.parse(readFile(`${BASE}/${SEED.icon.set}`)))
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
      ['Button / Desktop', W, (f, m) => buttonDesktop(f, m, false, false)], ['Button / Phone', PW, buttonPhone],
      ['Theme / Desktop', W, (f, m) => buttonDesktop(f, m, true, false)], ['Theme / Phone', PW, themePhone],
      ['Components / Desktop', W, indexDesktop], ['Components / Phone', PW, indexPhone],
      ['Option B code beside / Desktop', W, (f, m) => buttonDesktop(f, m, false, true)],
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
