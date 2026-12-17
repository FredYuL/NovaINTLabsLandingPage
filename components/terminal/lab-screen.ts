import { novaPath } from "@/lib/brand"
import { smooth } from "./travel"
import { display } from "./display"

export type LabFrame = {
  progress: number
  direction: number
  variant: number
  completed: number
  over: boolean
  previewing?: boolean
  loading?: number
  ejecting?: boolean
  title: string
  status: string
  output: string
}

type CRT = CanvasRenderingContext2D
const dark = "#101310",
  orange = "#ff6015",
  gold = "#ffb051",
  white = "#ffdb96"
// Keep Path2D creation lazy for server rendering.
const paths = new Map<string, Path2D>()
function shape(path: string) {
  let result = paths.get(path)
  if (!result) {
    result = new Path2D(path)
    paths.set(path, result)
  }
  return result
}

function text(
  c: CRT,
  value: string,
  y: number,
  size: number,
  color = gold,
  x = 320,
  max = 536
) {
  c.fillStyle = color
  c.font = `bold ${size}px "IBM Plex Mono",monospace`
  c.fillText(value, x, y, max)
}

// Integer-grid silhouettes: logbook, checklist, envelope and warning beacon.
const icons = [
  "M2 2h12v13H2z M4 4h8v9H4z M5 6h6v1H5z M5 9h4v1H5z M5 1h1v4H5z M10 1h1v4h-1z",
  "M2 2h12v12H2z M3 3v10h10V3z M4 8h2v1h1V8h1V7h1V6h1V5h2v2h-1v1h-1v1H9v1H8v1H6v-1H5V9H4z",
  "M0 3h16v11H0z M1 5v8h14V5h-1v1h-2v1h-2v1H9v1H7V8H6V7H4V6H2V5z M3 4v1h2v1h2v1h2V6h2V5h2V4z",
  "M1 12h2V6h1V4h2V3h4v1h2v2h1v6h2v2H1z M7 5v4h2V5z M7 10v1h2v-1z",
]
function sprite(
  c: CRT,
  path: string,
  x: number,
  y: number,
  size: number,
  color: string
) {
  c.save()
  c.translate(x - 8 * size, y - 8 * size)
  c.scale(size, size)
  c.fillStyle = color
  c.fill(shape(path), "evenodd")
  c.restore()
}

function nova(c: CRT, f: LabFrame, t: number, age: number, reveal = 1) {
  const loaded = f.direction >= 0 && !f.over
  const pulse = Math.sin(2.6 * t)
  const flash = Math.max(0, 1 - age * 1.5)
  const y = loaded ? 152 : 182
  const spread = ((loaded ? 0.64 : 1) + 0.24 * flash + 0.04 * pulse) * reveal
  for (let i = 0; i < 272; i++) {
    const angle = i * 2.4
    const phase = (i * 0.718 + t * (f.over ? 0.66 : 0.26)) % 1
    const r = (79 + 94 * phase) * spread
    const x = 320 + 1.55 * r * Math.cos(angle)
    const h = y + r * Math.sin(angle)
    const dot = i % 9 ? 5 : 10
    c.globalAlpha = Math.sin(Math.PI * phase) * reveal
    c.fillStyle = i % 4 ? orange : white
    if (!loaded && i % 4 === 0) {
      c.beginPath()
      c.strokeStyle = orange
      c.lineWidth = i % 8 === 0 ? 4 : 2
      c.moveTo(x, h)
      c.lineTo(x + (320 - x) * 0.3, h + (y - h) * 0.3)
      c.stroke()
    }
    c.fillRect(Math.round(x), Math.round(h), dot, dot)
    if (i % 3 === 0) c.fillRect(x + (320 - x) * 0.08, h + (y - h) * 0.08, 3, 3)
  }
  c.globalAlpha = 1
  if (loaded) {
    sprite(c, icons[f.direction], 320, y + Math.round(5 * pulse), 12, orange)
    text(c, f.title.toUpperCase(), 293, 44, white)
    if (f.loading !== undefined) {
      const read = (f.loading - 0.48) / 0.225
      for (let i = 0; i < 16; i++) {
        c.fillStyle = i / 16 < read ? gold : "#442a17"
        c.fillRect(122 + i * 25, 351, 19, 16)
      }
    } else text(c, f.previewing ? "TAP TO LOAD" : "LOADED", 362, 34, orange)
  } else {
    sprite(
      c,
      novaPath,
      320,
      y,
      (10 + Math.round(pulse) + (f.over ? 2 : 0)) * reveal,
      f.over ? white : gold
    )
    if (reveal < 0.6) return
    text(
      c,
      f.ejecting
        ? "EJECTING"
        : f.loading !== undefined
          ? "LOADING"
          : f.over
            ? "RELEASE"
            : "INSERT DISK",
      370,
      42,
      white
    )
  }
}

function output(c: CRT, f: LabFrame, t: number, age: number) {
  const mark = ["?↺✓", "?+✓", "✓!?", "?!✓"][Math.max(f.direction, 0)][f.variant]
  const color = mark === "!" ? orange : mark === "✓" ? white : gold
  sprite(c, icons[Math.max(f.direction, 0)], 109, 111, 8, orange)
  // Display a changing state badge on the same icon used by the cartridge.
  c.fillStyle = dark
  c.fillRect(120, 118, 54, 54)
  c.fillStyle = color
  c.fillRect(126, 124, 42, 42)
  text(c, mark, 145, 36, dark, 147)
  c.textAlign = "left"
  text(c, f.title.toUpperCase(), 83, 35, gold, 195, 390)
  text(c, f.status, 139, 32, color, 195, 390)
  c.fillStyle = "#9a4621"
  for (let x = 57; x < 580; x += 18) c.fillRect(x, 192, 11, 4)
  c.fillStyle = color
  c.fillRect(57 + ((t * 140) % 493), 192, 32, 4)

  const lines: string[] = []
  for (const word of f.output.split(" ")) {
    const last = lines.length - 1
    if (last < 0 || lines[last].length + word.length + 1 > 26) lines.push(word)
    else lines[last] += " " + word
  }
  const spacing = Math.min(46, 178 / lines.length)
  lines.forEach((line, i) => {
    const y = 301 + (i - (lines.length - 1) * 0.5) * spacing
    text(c, line, y, Math.min(34, spacing * 0.84), white, 55)
  })
  if (age < 0.4) {
    c.fillStyle = gold
    c.fillRect(56, 213 + age * 440, 526, 4)
  }
}

function stack(c: CRT, f: LabFrame, t: number, age: number) {
  text(c, f.title.toUpperCase(), 56, 36)
  // Four studded layers. An empty socket shows where the next brick lands.
  for (let i = 0; i < 4; i++) {
    const built = i < f.completed
    const floating = i === f.completed
    const fall = i === f.completed - 1 ? 22 * Math.max(0, 1 - age * 3) ** 2 : 0
    const y = 258 - i * 36 - (floating ? 11 + 5 * Math.sin(t * 3) : fall)
    c.save()
    c.translate(320, Math.round(y))
    if (built) {
      c.fillStyle = orange
      c.fill(shape("M-110 0L0 40V72L-110 32Z"))
      c.fillStyle = "#b4410a"
      c.fill(shape("M110 0L0 40V72L110 32Z"))
      c.fillStyle = gold
      c.fill(shape("M-110 0L0 40L110 0L0 -40Z"))
      if (i === f.completed - 1) {
        for (const x of [-1, 1])
          for (const z of [-1, 1]) {
            const a = (x - z) * 27,
              b = (x + z) * 10
            c.fillStyle = orange
            c.fillRect(a - 16, b - 10, 32, 16)
            c.fillStyle = white
            c.fillRect(a - 16, b - 10, 32, 9)
          }
      }
    } else {
      c.strokeStyle = floating ? gold : "#75351e"
      c.lineWidth = 4
      c.setLineDash([8, 6])
      c.stroke(
        shape("M-110 0L0 -40L110 0L0 40ZM-110 0V32L0 72L110 32V0M0 40V72")
      )
    }
    c.restore()
  }
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i < f.completed ? orange : "#713317"
    c.fillRect(102 + 78 * i, 370, 70, 20)
  }
  text(c, f.completed + " / 4", 380, 36, white, 489)
}

function finale(c: CRT, t: number, age: number, look: number) {
  display(c, -1, t, age, look, "PLAN READY")
  const x = 117,
    y = 202 - Math.round(Math.sin(t * 3.5) * 4)
  c.fillStyle = gold
  c.fillRect(x, y, 90, 90)
  c.fillStyle = dark
  c.fillRect(x + 18, y, 54, 32)
  c.fillRect(x + 12, y + 43, 66, 41)
  c.fillStyle = white
  c.fillRect(x + 50, y + 3, 12, 22)
  c.fillRect(x + 20, y + 53, 50, 6)
  c.fillRect(x + 20, y + 67, 36, 6)
}

// A short raster sweep finishes even if scrolling stops exactly between two pages.
const sweeps = new WeakMap<CRT, { position: number; time: number }>()

function rasterPosition(c: CRT, progress: number, t: number) {
  const target = Math.round(progress)
  let sweep = sweeps.get(c)
  if (!sweep) {
    sweep = { position: target, time: t }
    sweeps.set(c, sweep)
  }
  const delta = target - sweep.position
  const dt = t - sweep.time
  // A frozen clock, a direct jump or entering ±0.30 of a stop settles immediately.
  const limit = Math.max(0, (Math.abs(progress - target) - 0.3) * 5)
  const remaining =
    dt > 0 && Math.abs(delta) <= 1
      ? Math.min(limit, Math.max(0, Math.abs(delta) - dt / 0.17))
      : 0
  sweep.position = target - Math.sign(delta) * remaining
  sweep.time = t
  return sweep.position
}

export function drawLab(
  c: CRT,
  frame: LabFrame,
  t: number,
  age: number,
  look: number
) {
  const progress = frame.over ? 1 : Math.min(4, Math.max(0, frame.progress))
  if (progress > 0 && progress < 1 && frame.direction < 0) {
    c.save()
    display(c, -1, t, age, look, "", smooth(progress, 0.17, 0.69))
    const reveal = smooth(progress, 0.38, 0.78)
    if (reveal > 0) {
      c.textAlign = "center"
      c.textBaseline = "middle"
      nova(c, frame, t, age, reveal)
    }
    c.restore()
    return
  }
  const position = rasterPosition(c, progress, t)
  const page = Math.floor(position)
  const line = 4 * Math.round(110 * (position - page))
  // Redraw in place. Only the scan line travels, so the text never slides off the glass.
  for (let offset = line === 440 ? 1 : 0; offset <= (line ? 1 : 0); offset++) {
    c.save()
    c.beginPath()
    c.rect(0, offset ? 0 : line, 640, offset ? line : 440 - line)
    c.clip()
    c.fillStyle = dark
    c.fillRect(0, 0, 640, 440)
    c.textAlign = "center"
    c.textBaseline = "middle"
    switch (page + offset) {
      case 0:
        display(c, -1, t, age, look)
        break
      case 1:
        nova(c, frame, t, age)
        break
      case 2:
        output(c, frame, t, age)
        break
      case 3:
        stack(c, frame, t, age)
        break
      case 4:
        finale(c, t, age, look)
        break
    }
    c.restore()
  }
  if (line > 0 && line < 440) {
    c.save()
    c.fillStyle = orange
    for (let i = -4; i <= 4; i++) {
      c.globalAlpha = 0.65 / (1 + i * i)
      c.fillRect(0, line + i * 5, 640, 3)
    }
    c.fillStyle = gold
    c.globalAlpha = 0.8
    for (let x = (line * 7) % 36; x < 640; x += 36) c.fillRect(x, line, 12, 3)
    c.restore()
  }
}
