type Context = CanvasRenderingContext2D
type Point = [number, number]

const ink = "#121612"
const amber = "#ff6929"
const pale = "#ffcf85"
const dim = "#a04d25"
const grid = "#492d1d"

// All motion is sampled from a clock so a program can be replayed, paused or
// advanced straight to the outcome without a timer or a running physics loop.
function ease(age: number, start: number, duration: number) {
  if (!Number.isFinite(age)) return 0
  const t = Math.max(0, Math.min(1, (age - start) / duration))
  return t * t * (3 - 2 * t)
}

function box(
  ctx: Context,
  x: number,
  y: number,
  w: number,
  h: number,
  color = amber
) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

function path(ctx: Context, color: string, width: number, ...points: Point[]) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  points.forEach(([x, y]) => ctx.lineTo(x, y))
  ctx.stroke()
}

function label(
  ctx: Context,
  text: string,
  x: number,
  y: number,
  size = 47,
  color = pale
) {
  ctx.fillStyle = color
  ctx.font = `bold ${size}px "IBM Plex Mono", monospace`
  ctx.fillText(text, x, y)
}

function burst(ctx: Context, x: number, y: number, t: number, r: number) {
  if (t <= 0 || t >= 1) return
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * i) / 6
    const point = (d: number): Point => [
      x + Math.cos(angle) * d,
      y + Math.sin(angle) * d,
    ]
    path(ctx, pale, 6, point(r + 42 * t), point(r + 42 * t + 30 * (1 - t)))
  }
}

function pulse(ctx: Context, time: number, age: number) {
  const sent = ease(age, 0, 1.15)
  const live = sent === 1
  const beat = Math.pow(Math.max(0, Math.sin(time * 7.54)), 6)
  box(ctx, 107, 46, 100, 266)
  for (let i = 0; i < 6; i++) box(ctx, 113 + 15 * i, 46, 9, 266, dim)
  box(ctx, 241, 133, 18, 37)
  box(ctx, 72, 96, 170, 166)
  box(ctx, 83, 107, 148, 144, ink)

  const heart = [0x318, 0x7bc, 0xffe, 0xffe, 0x7fc, 0x3f8, 0x1f0, 0xe0, 0x40]
  const size = 7 + 1.5 * beat
  heart.forEach((bits, row) => {
    for (let i = 0; i < 11; i++) {
      if (bits & (2 << i))
        box(
          ctx,
          157 + (i - 5.5) * size,
          159 + (row - 4.5) * size,
          size + 0.5,
          size + 0.5
        )
    }
  })
  label(ctx, "72", 157, 222, 39)

  for (let i = 0; i < 4; i++) {
    const x = 275 + 15 * i
    box(ctx, x, 175, 8, 8, live ? amber : dim)
  }
  if (sent < 1)
    box(ctx, 265 + (age < Infinity ? sent : time % 1) * 68, 172, 14, 14, pale)
  for (let i = 0; i < 6; i++) box(ctx, 350 + i * 44, 92, 2, 176, grid)
  for (let i = 0; i < 5; i++) box(ctx, 350, 92 + i * 44, 220, 2, grid)
  path(ctx, dim, 4, [350, 180], [570, 180])
  const wave: Point[] = []
  const sweep = 220 * ease(age, 1.15, 1.5)
  for (let i = 0; i <= sweep; i += 2) {
    const t = (i / 110 - time * 1.2) * Math.PI * 2
    const peak = Math.pow((1 + Math.cos(t)) / 2, 7)
    wave.push([350 + i, 180 - Math.sin(t + 0.4) * (6 + 125 * peak)])
  }
  path(ctx, pale, 6, ...wave)
  const [x, y] = wave[wave.length - 1]
  box(ctx, x - 6, y - 6, 12, 12)
  label(ctx, live ? "LIVE" : "COACH", 460, 66, 30, amber)
  label(
    ctx,
    age === Infinity ? "WEARABLE" : live ? "PULSE SYNCED" : "SYNCING...",
    320,
    362
  )
}

function route(ctx: Context, time: number, age: number) {
  const progress = ease(age, 0.7, 1.1)
  const sent = progress === 1
  const rows = ["TECH", "BILLING", "ORDERS"]
  rows.forEach((name, i) => {
    const y = 85 + i * 94
    const selected = i === 1 && sent
    const edge = selected ? pale : dim
    path(ctx, edge, 5, [250, 179], [310, 179], [310, y], [365, y])
    box(ctx, 365, y - 34, 211, 68, edge)
    if (!selected) box(ctx, 370, y - 29, 201, 58, ink)
    label(ctx, name, 471, y + 2, 39, selected ? ink : amber)
  })

  const lift = Math.round(4 * Math.sin(time * 2))
  box(ctx, 54, 121 + lift, 210, 112)
  for (let i = 0; i < 5; i++) box(ctx, 86, 233 + lift + i * 7, 35 - 7 * i, 7)
  label(ctx, "REFUND?", 159, 180 + lift, 40, ink)
  if (age < 0.7) box(ctx, 54 + 204 * (age / 0.7), 111 + lift, 6, 133, pale)
  if (age >= 0.7 && age < Infinity && !sent) {
    const x = 285 + 73 * progress
    box(ctx, x - 30, 157, 60, 44, pale)
    path(ctx, ink, 5, [x - 30, 160], [x, 183], [x + 30, 160])
  } else if (sent) {
    box(ctx, 288, 145, 54, 52, ink)
    path(ctx, pale, 8, [296, 167], [310, 181], [337, 151])
    burst(ctx, 315, 178, ease(age, 1.8, 0.8), 26)
  }
  label(
    ctx,
    age === Infinity ? "NEW TICKET" : sent ? "TICKET ROUTED" : "SORTING...",
    320,
    362
  )
}

function auction(ctx: Context, time: number, age: number) {
  const hit = ease(age, 1.5, 0.3)
  const sold = hit === 1
  const active = age !== Infinity
  for (let i = 0; i < 2; i++) {
    const x = i ? 520 : 120
    const y = 177 - 22 * Math.sin(Math.PI * ease(age, i * 0.25, 0.6))
    const color = sold ? (i ? pale : dim) : amber
    box(ctx, x - 72, y - 63, 144, 126, color)
    box(ctx, x - 66, y - 12, 132, 69, ink)
    label(ctx, i ? "BID B" : "BID A", x, y - 36, 31, ink)
    label(ctx, i ? "$260" : "$240", x, y + 25, 44, color)
  }

  box(ctx, 228, 279, 164, 16)
  box(ctx, 244, 267, 132, 9, pale)
  burst(ctx, 310, 267, ease(age, 1.8, 0.7), 62)
  ctx.save()
  ctx.translate(405, 206)
  const windup = active
    ? 0.45 + 0.57 * ease(age, 0, 1.5)
    : 0.45 + 0.05 * Math.sin(time * 2)
  ctx.rotate(
    windup * (1 - hit) + 0.14 * Math.sin(Math.PI * ease(age, 1.8, 0.4))
  )
  box(ctx, -75, -10, 99, 20)
  box(ctx, -9, -15, 36, 30, pale)
  box(ctx, -135, -37, 70, 74)
  box(ctx, -147, -60, 94, 18, pale)
  box(ctx, -147, 42, 94, 18, pale)
  for (let i = 0; i < 3; i++) box(ctx, -127 + i * 9, -37, 4, 74, dim)
  ctx.restore()
  label(
    ctx,
    active ? (sold ? "SOLD TO B" : "BIDDING...") : "BIDS OPEN",
    320,
    362
  )
}

const windows: Point[] = [
  [155, 127],
  [463, 105],
  [165, 246],
  [489, 243],
  [309, 172],
]
const tiles: Point[] = [
  [158, 140],
  [320, 140],
  [158, 249],
  [320, 249],
  [482, 194],
]

function merge(ctx: Context, time: number, age: number) {
  const frame = ease(age, 0.2, 1.1)
  ctx.globalAlpha = frame
  box(ctx, 68, 45, 504, 273)
  box(ctx, 74, 81, 492, 231, ink)
  for (let i = 0; i < 3; i++) box(ctx, 87 + 19 * i, 58, 11, 11, ink)
  ctx.globalAlpha = 1

  windows.forEach(([x, y], i) => {
    const t = ease(age, 0.18 * i, 1.4)
    const [tx, ty] = tiles[i]
    const float = 6 * Math.sin(time * 2 + i * 3)
    ctx.save()
    ctx.translate(x + (tx - x) * t, ty + (y - ty + float) * (1 - t))
    ctx.scale(1.3 - 0.3 * t, 1.3 - 0.3 * t)
    const h = i === 4 ? 49 + 54 * t : 49
    box(ctx, -79, -h - 4, 158, 2 * h + 8, ink)
    box(ctx, -75, -h, 150, h * 2)
    box(ctx, -70, -h + 19 - 14 * t, 140, h * 2 - 24 + 14 * t, ink)
    if (t < 0.7) box(ctx, -66, -h + 6, 8, 8, ink)
    if (i === 0 || i === 4) {
      const count = i === 0 ? 3 : 7
      for (let n = 0; n < count; n++) {
        const y =
          (n - (count - 1) / 2) * (i === 4 ? 11 + 15 * t : 19) + 6 * (1 - t)
        box(ctx, -52, y - 5, 10, 10, pale)
        box(ctx, -34, y - 5, 50 + ((n * 37) % 40), 10)
      }
    } else if (i === 1) {
      path(ctx, pale, 6, [-56, 24], [-24, -8], [-5, 12], [26, -18], [55, -18])
    } else if (i === 2) {
      for (let n = 0; n < 5; n++) {
        const v = 34 + 20 * Math.cos(time * 2 + n)
        box(ctx, 22 * n - 52, 33 - v, 16, v, n === 3 ? pale : amber)
      }
    } else {
      ctx.beginPath()
      ctx.arc(0, 6, 22, 0, Math.PI * 1.65)
      ctx.lineWidth = 13
      ctx.strokeStyle = pale
      ctx.stroke()
    }
    ctx.restore()
  })
  label(
    ctx,
    age === Infinity
      ? "5 DASHBOARDS"
      : age < 2.15
      ? "MERGING..."
      : "1 WORKSPACE",
    320,
    362
  )
}

const programs = [pulse, route, auction, merge]

/** 640 × 440. Both times are seconds. Infinity means the action hasn't run. */
export function drawProgram(
  ctx: Context,
  index: number,
  time: number,
  age: number
): void {
  ctx.save()
  box(ctx, 0, 0, 640, 440, ink)
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  programs[index](ctx, time, age)
  ctx.restore()
}
