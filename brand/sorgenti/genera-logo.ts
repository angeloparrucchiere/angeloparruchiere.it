// Generatore del sistema logo "Sigillo" di Angelo Parrucchiere.
// Uso: npm run logo
// Costruisce ogni versione da geometria + font (testi convertiti in tracciati),
// poi esporta SVG, PNG, icone del sito e copertine social.

import opentype from 'opentype.js'
import { Resvg } from '@resvg/resvg-js'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const brandDir = join(here, '..')
const rootDir = join(brandDir, '..')

// ---------- Colori ----------

const COLORS = { ink: '#0b0b0b', paper: '#f7f5f0', gold: '#a8852f' } as const

type Scheme = {
  id: string
  label: string
  disc: string | null
  fg: string
  accent: string
  // Versione su fondo chiaro: pesi un filo più pieni. Su fondo scuro il chiaro
  // "irradia" e sembra più spesso, quindi si usa il peso più leggero.
  heavy: boolean
  darkBg: boolean
}

const SCHEMES: Record<string, Scheme> = {
  primario: { id: 'primario', label: 'Primario (disco nero, oro e carta)', disc: COLORS.ink, fg: COLORS.paper, accent: COLORS.gold, heavy: false, darkBg: false },
  positivo: { id: 'positivo', label: 'Positivo (su fondo chiaro)', disc: null, fg: COLORS.ink, accent: COLORS.gold, heavy: true, darkBg: false },
  negativo: { id: 'negativo', label: 'Negativo (su fondo scuro)', disc: null, fg: COLORS.paper, accent: COLORS.gold, heavy: false, darkBg: true },
  nero: { id: 'nero', label: 'Monocromatico nero', disc: null, fg: COLORS.ink, accent: COLORS.ink, heavy: true, darkBg: false },
  bianco: { id: 'bianco', label: 'Monocromatico bianco', disc: null, fg: COLORS.paper, accent: COLORS.paper, heavy: false, darkBg: true },
}

// ---------- Font ----------

function loadFont(file: string): opentype.Font {
  const b = readFileSync(join(here, 'font', file))
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer)
}

const FONTS = {
  serif500: loadFont('cormorant-garamond-latin-500-normal.woff'),
  serif600: loadFont('cormorant-garamond-latin-600-normal.woff'),
  sans500: loadFont('inter-latin-500-normal.woff'),
  sans600: loadFont('inter-latin-600-normal.woff'),
}

const serifFor = (s: Scheme) => (s.heavy ? FONTS.serif600 : FONTS.serif500)

function capRatio(font: opentype.Font): number {
  const os2 = font.tables.os2 as unknown as { sCapHeight: number }
  return os2.sCapHeight / font.unitsPerEm
}
const sizeForCap = (font: opentype.Font, cap: number) => cap / capRatio(font)

// ---------- Geometria di base ----------

type Pt = [number, number]
type Xf = (p: Pt) => Pt
type Cmd = { type: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number }
type Box = { x1: number; y1: number; x2: number; y2: number }
type Shape = { cmds: Cmd[]; box: Box }

const r2 = (n: number) => Math.round(n * 100) / 100

function mapCmds(cmds: Cmd[], xf: Xf): Cmd[] {
  return cmds.map((c) => {
    const o: Cmd = { type: c.type }
    if (c.x !== undefined && c.y !== undefined) [o.x, o.y] = xf([c.x, c.y])
    if (c.x1 !== undefined && c.y1 !== undefined) [o.x1, o.y1] = xf([c.x1, c.y1])
    if (c.x2 !== undefined && c.y2 !== undefined) [o.x2, o.y2] = xf([c.x2, c.y2])
    return o
  })
}

function serialize(cmds: Cmd[]): string {
  const p = (x?: number, y?: number) => `${r2(x ?? 0)} ${r2(y ?? 0)}`
  let d = ''
  for (const c of cmds) {
    if (c.type === 'M') d += `M${p(c.x, c.y)}`
    else if (c.type === 'L') d += `L${p(c.x, c.y)}`
    else if (c.type === 'C') d += `C${p(c.x1, c.y1)} ${p(c.x2, c.y2)} ${p(c.x, c.y)}`
    else if (c.type === 'Q') d += `Q${p(c.x1, c.y1)} ${p(c.x, c.y)}`
    else if (c.type === 'Z') d += 'Z'
  }
  return d
}

function moveShape(s: Shape, dx: number, dy: number): Shape {
  return {
    cmds: mapCmds(s.cmds, ([x, y]) => [x + dx, y + dy]),
    box: { x1: s.box.x1 + dx, y1: s.box.y1 + dy, x2: s.box.x2 + dx, y2: s.box.y2 + dy },
  }
}

function union(boxes: Box[]): Box {
  return {
    x1: Math.min(...boxes.map((b) => b.x1)),
    y1: Math.min(...boxes.map((b) => b.y1)),
    x2: Math.max(...boxes.map((b) => b.x2)),
    y2: Math.max(...boxes.map((b) => b.y2)),
  }
}

const circleD = (cx: number, cy: number, r: number) =>
  `M${r2(cx - r)} ${r2(cy)}A${r2(r)} ${r2(r)} 0 1 0 ${r2(cx + r)} ${r2(cy)}A${r2(r)} ${r2(r)} 0 1 0 ${r2(cx - r)} ${r2(cy)}Z`

// Anello come forma piena (tratto "espanso"): regge stampa, taglio vinile e ricamo.
const ring = (cx: number, cy: number, rOut: number, rIn: number, fill: string) =>
  `<path fill="${fill}" fill-rule="evenodd" d="${circleD(cx, cy, rOut)}${circleD(cx, cy, rIn)}"/>`

const diamond = (x: number, y: number, h: number, fill: string) =>
  `<path fill="${fill}" d="M${r2(x)} ${r2(y - h)}L${r2(x + h)} ${r2(y)}L${r2(x)} ${r2(y + h)}L${r2(x - h)} ${r2(y)}Z"/>`

const pathEl = (s: Shape, fill: string) => `<path fill="${fill}" d="${serialize(s.cmds)}"/>`

// ---------- Testo ----------

type RunItem = { glyph: opentype.Glyph; x: number; adv: number }
type Run = { font: opentype.Font; size: number; items: RunItem[]; width: number; inkL: number; inkR: number }

// tracking in em. La spaziatura non viene aggiunta dopo l'ultima lettera:
// così la centratura è sull'inchiostro reale, non su uno spazio fantasma.
function run(font: opentype.Font, text: string, size: number, tracking: number): Run {
  const scale = size / font.unitsPerEm
  const glyphs = font.stringToGlyphs(text)
  const items: RunItem[] = []
  let x = 0
  glyphs.forEach((g, i) => {
    const adv = (g.advanceWidth ?? 0) * scale
    items.push({ glyph: g, x, adv })
    x += adv
    if (i < glyphs.length - 1) x += font.getKerningValue(g, glyphs[i + 1]) * scale + tracking * size
  })
  const first = items[0]
  const last = items[items.length - 1]
  const inkL = first.x + (first.glyph.xMin ?? 0) * scale
  const inkR = last.x + (last.glyph.xMax ?? last.glyph.advanceWidth ?? 0) * scale
  return { font, size, items, width: x, inkL, inkR }
}

function textShape(r: Run): Shape {
  const cmds: Cmd[] = []
  const boxes: Box[] = []
  for (const it of r.items) {
    const path = it.glyph.getPath(it.x, 0, r.size)
    cmds.push(...(path.commands as Cmd[]))
    const bb = path.getBoundingBox()
    if (!bb.isEmpty()) boxes.push({ x1: bb.x1, y1: bb.y1, x2: bb.x2, y2: bb.y2 })
  }
  return { cmds, box: union(boxes) }
}

// Testo su cerchio: in alto si legge da sinistra a destra con le lettere verso
// l'esterno, in basso con la base verso l'esterno (come nei timbri classici).
function arcText(r: Run, cx: number, cy: number, radius: number, where: 'top' | 'bottom'): { cmds: Cmd[]; spanDeg: number } {
  const center = (r.inkL + r.inkR) / 2
  const cmds: Cmd[] = []
  for (const it of r.items) {
    const s = it.x + it.adv / 2 - center
    const path = it.glyph.getPath(-it.adv / 2, 0, r.size)
    const theta = where === 'top' ? -Math.PI / 2 + s / radius : Math.PI / 2 - s / radius
    const rot = where === 'top' ? theta + Math.PI / 2 : theta - Math.PI / 2
    const px = cx + radius * Math.cos(theta)
    const py = cy + radius * Math.sin(theta)
    const cos = Math.cos(rot)
    const sin = Math.sin(rot)
    cmds.push(...mapCmds(path.commands as Cmd[], ([x, y]) => [px + x * cos - y * sin, py + x * sin + y * cos]))
  }
  return { cmds, spanDeg: ((r.inkR - r.inkL) / radius) * (180 / Math.PI) }
}

// ---------- Legatura AM (disegnata a mano, non presa da un font) ----------
// Una M "aperta" (gambe divaricate, come nelle iscrizioni romane): il suo primo
// picco, chiuso da una barra, diventa la A. Un solo segno, due lettere.
// Contrasto da pennino: discendenti spessi, ascendenti sottili.

type Line = { p: Pt; q: Pt }
const xAt = (l: Line, y: number) => l.p[0] + ((l.q[0] - l.p[0]) * (y - l.p[1])) / (l.q[1] - l.p[1])
const shiftX = (l: Line, dx: number): Line => ({ p: [l.p[0] + dx, l.p[1]], q: [l.q[0] + dx, l.q[1]] })
function meet(a: Line, b: Line): Pt {
  const [x1, y1] = a.p, [x2, y2] = a.q, [x3, y3] = b.p, [x4, y4] = b.q
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
  return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)]
}
const poly = (pts: Pt[]) => `M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join('L')}Z`

export const AM = {
  width: 1.3, // larghezza / altezza
  thick: 0.165, // spessore orizzontale dei tratti pieni (in altezze)
  thin: 0.05, // spessore dei filetti
  overshoot: 0.025, // vertici appuntiti oltre la linea: correzione ottica
  bar: 0.37, // altezza della barra della A dalla linea di base
  serif: { slab: 0.028, bracket: 0.06, out: 0.13, in: 0.08 },
}

// Restituisce il segno con linea di base y = 0, da x = 0 a x = larghezza.
function amMark(H: number, fg: string, bar: string, weight = 1, thinBoost = 1): Art {
  const W = AM.width * H
  const tk = AM.thick * H * weight
  const tn = AM.thin * H * weight * thinBoost
  const ov = AM.overshoot * H
  const F1: Pt = [0, 0]
  const P1: Pt = [0.25 * W, -H - ov]
  const Pv: Pt = [0.5 * W, ov]
  const P2: Pt = [0.75 * W, -H - ov]
  const F4: Pt = [W, 0]

  const s1L: Line = { p: F1, q: P1 }
  const s1R = shiftX(s1L, tn)
  const s2L: Line = { p: [P1[0] - tk, P1[1]], q: Pv }
  const s2R = shiftX(s2L, tk)
  const s3R: Line = { p: [P2[0] + tn, P2[1]], q: Pv }
  const s3L = shiftX(s3R, -tn)
  const s4R: Line = { p: P2, q: F4 }
  const s4L = shiftX(s4R, -tk)

  const outline = poly([
    F1, P1, meet(s2R, s3L), P2, F4, [xAt(s4L, 0), 0],
    meet(s3R, s4L), Pv, meet(s1R, s2L), [xAt(s1R, 0), 0],
  ])

  // Grazie a staffa: solo ai due piedi esterni, sottili e raccordate al tratto.
  const sf = AM.serif
  const serif = (l: Line, r: Line, extL: number, extR: number) => {
    const y1 = -sf.slab * H * Math.max(1, thinBoost * 0.8)
    const y2 = y1 - sf.bracket * H
    const xl = xAt(l, 0) - extL * H
    const xr = xAt(r, 0) + extR * H
    return `M${r2(xl)} 0L${r2(xr)} 0L${r2(xr)} ${r2(y1)}Q${r2(xAt(r, y1))} ${r2(y1)} ${r2(xAt(r, y2))} ${r2(y2)}L${r2(xAt(l, y2))} ${r2(y2)}Q${r2(xAt(l, y1))} ${r2(y1)} ${r2(xl)} ${r2(y1)}Z`
  }
  const serifs = serif(s1L, s1R, sf.out, sf.in) + serif(s4L, s4R, sf.in, sf.out)

  // Barra della A: sottile, sotto i tratti (che la coprono ai lati), in oro.
  const yb = -AM.bar * H
  const bh = tn * 0.95
  const bx1 = xAt(s1R, yb) - tn / 2
  const bx2 = xAt(s2L, yb) + tk / 2
  const barD = `M${r2(bx1)} ${r2(yb - bh / 2)}H${r2(bx2)}V${r2(yb + bh / 2)}H${r2(bx1)}Z`

  const body = `<path fill="${bar}" d="${barD}"/><path fill="${fg}" d="${outline}"/><path fill="${fg}" d="${serifs}"/>`
  const ext = AM.serif.out * H
  return { body, box: { x1: -ext, y1: -H - ov, x2: W + ext, y2: ov } }
}

// Mette il segno AM centrato sull'inchiostro in (cx, cy), alzato del centro ottico.
function amAt(cx: number, cy: number, H: number, fg: string, bar: string, weight = 1, thinBoost = 1, lift = 0.02): string {
  const m = amMark(H, fg, bar, weight, thinBoost)
  const dx = cx - (m.box.x1 + m.box.x2) / 2
  const dy = cy - lift * H - (m.box.y1 + m.box.y2) / 2
  return `<g transform="translate(${r2(dx)} ${r2(dy)})">${m.body}</g>`
}

// ---------- Sigillo principale (griglia 1000 x 1000) ----------
// Raggi della griglia di costruzione (documentati in costruzione.svg).
export const GRID = {
  disc: 500,
  outerRingOut: 474,
  outerRingW: 12,
  innerRingOut: 446,
  innerRingW: 3.5,
  textTop: 402,
  textMid: 376,
  textBase: 350,
  topCap: 52,
  bottomCap: 24,
  amCap: 270,
}

function seal(s: Scheme, log = false): string {
  const g = GRID
  const k = s.heavy ? 1.08 : 1
  const parts: string[] = []
  if (s.disc) parts.push(`<circle cx="500" cy="500" r="${g.disc}" fill="${s.disc}"/>`)
  parts.push(ring(500, 500, g.outerRingOut, g.outerRingOut - g.outerRingW * k, s.accent))
  parts.push(ring(500, 500, g.innerRingOut, g.innerRingOut - g.innerRingW * k, s.accent))

  const serif = serifFor(s)
  const top = arcText(run(serif, 'PARRUCCHIERE', sizeForCap(serif, g.topCap), 0.26), 500, 500, g.textBase, 'top')
  parts.push(`<path fill="${s.fg}" d="${serialize(top.cmds)}"/>`)

  const sans = FONTS.sans500
  const bottom = arcText(run(sans, 'UOMO · DONNA', sizeForCap(sans, g.bottomCap), 0.55), 500, 500, g.textMid + g.bottomCap / 2, 'bottom')
  parts.push(`<path fill="${s.accent}" d="${serialize(bottom.cmds)}"/>`)

  parts.push(diamond(500 - g.textMid, 500, 13, s.accent), diamond(500 + g.textMid, 500, 13, s.accent))
  parts.push(amAt(500, 500, g.amCap, s.fg, s.accent, k))

  if (log) console.log(`  arco PARRUCCHIERE ${top.spanDeg.toFixed(1)} gradi, arco UOMO · DONNA ${bottom.spanDeg.toFixed(1)} gradi`)
  return parts.join('')
}

// Monogramma: anello + AM, senza testo, per icone e misure piccole.
// La versione micro (favicon) ha filetti e anello più spessi per reggere a 16 px.
function monogram(s: Scheme, micro = false): string {
  const k = s.heavy ? 1.08 : 1
  const parts: string[] = []
  const rOut = s.disc ? 446 : 494
  const w = (micro ? 70 : 34) * k
  if (s.disc) parts.push(`<circle cx="500" cy="500" r="500" fill="${s.disc}"/>`)
  parts.push(ring(500, 500, rOut, rOut - w, s.accent))
  const H = micro ? (s.disc ? 430 : 470) : s.disc ? 390 : 430
  parts.push(amAt(500, 500, H, s.fg, s.accent, micro ? 1.12 : k, micro ? 2 : 1))
  return parts.join('')
}


const place = (body: string, x: number, y: number, size: number) =>
  `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2(size / 1000 * 10000) / 10000})">${body}</g>`

// Blocco "ANGELO / PARRUCCHIERE": la riga piccola ha spaziatura fissa 0,5 em e
// viene dimensionata finché la sua larghezza d'inchiostro coincide con quella
// di ANGELO (blocco giustificato senza spaziature esagerate).
function wordBlock(s: Scheme): { shapes: Shape[]; box: Box; cap: number } {
  const cap = 100
  const serif = serifFor(s)
  const ang = textShape(run(serif, 'ANGELO', sizeForCap(serif, cap), 0.14))
  const inkW = ang.box.x2 - ang.box.x1

  const sans = FONTS.sans500
  const text = 'PARRUCCHIERE'
  const probe = textShape(run(sans, text, sizeForCap(sans, 24), 0.5))
  const subCap = (24 * inkW) / (probe.box.x2 - probe.box.x1)
  const sub0 = textShape(run(sans, text, sizeForCap(sans, subCap), 0.5))
  const sub = moveShape(sub0, ang.box.x1 - sub0.box.x1, 0.42 * cap + subCap)
  return { shapes: [ang, sub], box: union([ang.box, sub.box]), cap }
}

type Art = { body: string; box: Box }

function lockupVertical(s: Scheme): Art {
  const wb = wordBlock(s)
  const w = wb.box.x2 - wb.box.x1
  const d = w * 0.62
  const cx = (wb.box.x1 + wb.box.x2) / 2
  const top = wb.box.y1 - 0.5 * wb.cap - d
  const [ang, sub] = wb.shapes
  const body = place(monogram(s), cx - d / 2, top, d) + pathEl(ang, s.fg) + pathEl(sub, s.accent)
  return { body, box: union([wb.box, { x1: cx - d / 2, y1: top, x2: cx + d / 2, y2: top + d }]) }
}

function lockupHorizontal(s: Scheme): Art {
  const wb = wordBlock(s)
  const h = wb.box.y2 - wb.box.y1
  const d = h * 1.5
  const cy = (wb.box.y1 + wb.box.y2) / 2
  const x0 = wb.box.x1 - 0.3 * d - d
  const [ang, sub] = wb.shapes
  const body = place(monogram(s), x0, cy - d / 2, d) + pathEl(ang, s.fg) + pathEl(sub, s.accent)
  return { body, box: union([wb.box, { x1: x0, y1: cy - d / 2, x2: x0 + d, y2: cy + d / 2 }]) }
}

function lockupLong(s: Scheme): Art {
  const cap = 100
  const serif = serifFor(s)
  const ang = textShape(run(serif, 'ANGELO', sizeForCap(serif, cap), 0.2))
  const gap = cap * 0.62
  const dia = 13
  const diaX = ang.box.x2 + gap
  const par0 = textShape(run(serif, 'PARRUCCHIERE', sizeForCap(serif, cap), 0.2))
  const par = moveShape(par0, diaX + gap - par0.box.x1, 0)
  const d = cap * 1.9
  const cy = -cap / 2
  const x0 = ang.box.x1 - 0.42 * d - d
  const body =
    place(monogram(s), x0, cy - d / 2, d) + pathEl(ang, s.fg) + diamond(diaX, cy, dia, s.accent) + pathEl(par, s.fg)
  return { body, box: union([ang.box, par.box, { x1: x0, y1: cy - d / 2, x2: x0 + d, y2: cy + d / 2 }]) }
}

// ---------- Esportazione ----------

function svgDoc(box: Box, body: string, title: string, pad = 4): string {
  const x = r2(box.x1 - pad)
  const y = r2(box.y1 - pad)
  const w = r2(box.x2 - box.x1 + pad * 2)
  const h = r2(box.y2 - box.y1 + pad * 2)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t"><title id="t">${title}</title>${body}</svg>\n`
}

const SQUARE: Box = { x1: 4, y1: 4, x2: 996, y2: 996 }

function png(svg: string, width: number, background?: string): Buffer {
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: width }, background, font: { loadSystemFonts: false } })
  return r.render().asPng()
}

function ico(images: { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  const dir = Buffer.alloc(16 * images.length)
  let offset = 6 + 16 * images.length
  images.forEach(({ size, data }, i) => {
    const o = i * 16
    dir.writeUInt8(size >= 256 ? 0 : size, o)
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1)
    dir.writeUInt16LE(1, o + 4)
    dir.writeUInt16LE(32, o + 6)
    dir.writeUInt32LE(data.length, o + 8)
    dir.writeUInt32LE(offset, o + 12)
    offset += data.length
  })
  return Buffer.concat([header, dir, ...images.map((i) => i.data)])
}

function write(rel: string, data: string | Buffer) {
  const p = join(brandDir, rel)
  mkdirSync(dirname(p), { recursive: true })
  writeFileSync(p, data)
}

function main() {
  for (const d of ['svg', 'png', 'social', 'icone']) rmSync(join(brandDir, d), { recursive: true, force: true })

  const files: { name: string; svg: string; kind: 'quadrato' | 'composizione'; dark: boolean; label: string }[] = []
  const add = (name: string, svg: string, kind: 'quadrato' | 'composizione', s: Scheme, label: string) => {
    write(`svg/${name}.svg`, svg)
    files.push({ name, svg, kind, dark: s.darkBg, label: `${label} - ${s.label}` })
  }

  console.log('Sigillo')
  for (const s of Object.values(SCHEMES)) {
    add(`sigillo-${s.id}`, svgDoc(SQUARE, seal(s, s.id === 'primario'), 'Angelo Parrucchiere'), 'quadrato', s, 'Sigillo')
    add(`monogramma-${s.id}`, svgDoc(SQUARE, monogram(s), 'Angelo Parrucchiere'), 'quadrato', s, 'Monogramma')
  }
  for (const s of Object.values(SCHEMES).filter((x) => !x.disc)) {
    const v = lockupVertical(s)
    add(`verticale-${s.id}`, svgDoc(v.box, v.body, 'Angelo Parrucchiere'), 'composizione', s, 'Verticale')
    const h = lockupHorizontal(s)
    add(`orizzontale-${s.id}`, svgDoc(h.box, h.body, 'Angelo Parrucchiere'), 'composizione', s, 'Orizzontale')
    const l = lockupLong(s)
    add(`lungo-${s.id}`, svgDoc(l.box, l.body, 'Angelo Parrucchiere'), 'composizione', s, 'Orizzontale lungo')
  }

  console.log('PNG')
  for (const f of files) {
    const widths = f.kind === 'quadrato' ? [256, 512, 1024, 2048] : [800, 1600, 3200]
    for (const w of widths) write(`png/${f.name}-${w}.png`, png(f.svg, w))
  }

  console.log('Icone e social')
  const micro = svgDoc(SQUARE, monogram(SCHEMES.primario, true), 'Angelo Parrucchiere')
  const favicon = ico([16, 32, 48].map((size) => ({ size, data: png(micro, size) })))
  write('icone/favicon.ico', favicon)
  write('icone/icon.svg', svgDoc(SQUARE, monogram(SCHEMES.primario), 'Angelo Parrucchiere'))

  // Icona app quadrata, piena: il simbolo sta nell'80% centrale (zona sicura
  // per le icone "maskable" di Android e per gli angoli arrotondati di iPhone).
  const appIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><rect width="1000" height="1000" fill="${COLORS.ink}"/>${place(monogram({ ...SCHEMES.negativo }), 150, 150, 700)}</svg>`
  write('icone/apple-icon.png', png(appIcon, 180))
  write('icone/icona-app-192.png', png(appIcon, 192))
  write('icone/icona-app-512.png', png(appIcon, 512))

  const profile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080"><rect width="1080" height="1080" fill="${COLORS.ink}"/>${place(seal(SCHEMES.primario), 40, 40, 1000)}</svg>`
  write('social/profilo-1080.png', png(profile, 1080))

  const h = lockupHorizontal(SCHEMES.negativo)
  const hw = h.box.x2 - h.box.x1
  const hh = h.box.y2 - h.box.y1
  const scale = 720 / hw
  const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="${COLORS.ink}"/><g transform="translate(${r2(600 - (hw * scale) / 2 - h.box.x1 * scale)} ${r2(315 - (hh * scale) / 2 - h.box.y1 * scale)}) scale(${r2(scale * 10000) / 10000})">${h.body}</g></svg>`
  write('social/copertina-1200x630.png', png(og, 1200))

  writeConstruction()
  writePreview(files)

  // Copie per il sito pubblico.
  const app = join(rootDir, 'app')
  cpSync(join(brandDir, 'icone/favicon.ico'), join(app, 'favicon.ico'))
  cpSync(join(brandDir, 'icone/icon.svg'), join(app, 'icon.svg'))
  cpSync(join(brandDir, 'icone/apple-icon.png'), join(app, 'apple-icon.png'))
  cpSync(join(brandDir, 'social/copertina-1200x630.png'), join(app, 'opengraph-image.png'))
  writeFileSync(join(app, 'opengraph-image.alt.txt'), 'Angelo Parrucchiere, salone per uomo e donna')
  rmSync(join(rootDir, 'public/brand'), { recursive: true, force: true })
  cpSync(join(brandDir, 'svg'), join(rootDir, 'public/brand'), { recursive: true })
  for (const f of ['icona-app-192.png', 'icona-app-512.png']) cpSync(join(brandDir, 'icone', f), join(rootDir, 'public/brand', f))

  console.log(`Fatto: ${files.length} SVG e relative versioni PNG in brand/`)
}

function writeConstruction() {
  const g = GRID
  const guide = '#c2410c'
  const radii = [g.disc, g.outerRingOut, g.outerRingOut - g.outerRingW, g.innerRingOut, g.textTop, g.textMid, g.textBase]
  const lines = [
    `<rect x="-60" y="-60" width="1120" height="1240" fill="${COLORS.paper}"/>`,
    seal(SCHEMES.positivo),
    `<g fill="none" stroke="${guide}" stroke-width="1" opacity=".8">`,
    ...radii.map((r) => `<circle cx="500" cy="500" r="${r}" stroke-dasharray="${r === g.textMid ? '6 6' : '0'}"/>`),
    '<path d="M0 500H1000M500 0V1000M146 146L854 854M854 146L146 854"/>',
    `<rect x="${r2(500 - (g.amCap * AM.width) / 2)}" y="${r2(500 - g.amCap * 0.52)}" width="${r2(g.amCap * AM.width)}" height="${g.amCap}" stroke-dasharray="3 5"/>`,
    '</g>',
    `<g font-family="Inter, sans-serif" font-size="16" fill="${guide}">`,
    `<text x="0" y="1040">Griglia 1000 x 1000. Raggi: disco ${g.disc}, anello esterno ${g.outerRingOut}-${g.outerRingOut - g.outerRingW}, anello interno ${g.innerRingOut}-${g.innerRingOut - g.innerRingW}.</text>`,
    `<text x="0" y="1066">Fascia testo ${g.textBase}-${g.textTop} (asse ${g.textMid}). Maiuscole: PARRUCCHIERE ${g.topCap}, UOMO · DONNA ${g.bottomCap}. Legatura AM alta ${g.amCap}, larga ${AM.width} volte l'altezza.</text>`,
    `<text x="0" y="1092">Pieni ${AM.thick}, filetti ${AM.thin}, barra a ${AM.bar}, vertici oltre la linea di ${AM.overshoot} (in altezze). Centro ottico +2%.</text>`,
    `<text x="0" y="1118">Area di rispetto: x = spessore della fascia testo (60) su ogni lato. Minimo: sigillo 120 px / 30 mm, sotto usare il monogramma.</text>`,
    '</g>',
  ]
  write('costruzione.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 1120 1240">${lines.join('')}</svg>\n`)
}

function writePreview(files: { name: string; svg: string; dark: boolean; label: string }[]) {
  const cards = files
    .map(
      (f) =>
        `<figure class="${f.dark ? 'dark' : ''}"><div class="art"><img src="svg/${f.name}.svg" alt=""></div><figcaption>${f.label}<br><code>svg/${f.name}.svg</code></figcaption></figure>`,
    )
    .join('\n')
  const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Angelo Parrucchiere - sistema logo</title>
<style>body{margin:0;background:#ece8df;font:14px/1.5 system-ui,sans-serif;color:#0b0b0b}h1{font:600 26px Georgia,serif;margin:24px 20px 4px}p{margin:0 20px;color:#635f57}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;padding:20px}figure{margin:0;background:#f7f5f0;border:1px solid #e2ddd2;border-radius:12px;overflow:hidden}
figure.dark{background:#0b0b0b;color:#f7f5f0}.art{height:220px;display:flex;align-items:center;justify-content:center;padding:24px}.art img{max-width:100%;max-height:100%}
figcaption{padding:10px 14px;border-top:1px solid rgba(128,128,128,.25);font-size:12.5px}code{opacity:.7}</style></head><body>
<h1>Angelo Parrucchiere: sistema logo</h1><p>Tutte le versioni generate da <code>npm run logo</code>. Costruzione in <a href="costruzione.svg">costruzione.svg</a>.</p>
<main>${cards}</main></body></html>\n`
  write('anteprima.html', html)
}

main()
