import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  MoveHorizontal,
  Pause,
  Play,
  Printer,
  RotateCcw,
} from "lucide-react"
import { novaPath } from "@/lib/brand"
import type { playEffect } from "./foley"
import { smooth } from "./travel"
import styles from "./finale.module.css"

type Props = {
  paused: boolean
  onReturn: () => void
  onPrint: () => void
  effect: (name: Parameters<typeof playEffect>[1]) => void
}

const inks = ["#bfc2b4", "#ff642d", "#56c2b4", "#ffbc38"]
const tau = 2 * Math.PI
const impact = 1.36
const settled = 2.74

function field() {
  return { x: 0, y: 0, pull: 0, target: 0, startX: 0, startY: 0 }
}

// The same four floppy colors as the desk, abstracted down to a 12px sprite.
function disk(c: CanvasRenderingContext2D, ink: string, size: number) {
  c.save()
  c.scale(size / 12, size / 12)
  c.fillStyle = ink
  c.fillRect(-6, -6, 11, 12)
  c.fillRect(5, -5, 1, 11)
  c.fillStyle = "#ffe3ad"
  c.fillRect(-3, -6, 6, 4)
  c.fillRect(-4, 0, 8, 5)
  c.fillStyle = "#301c12"
  c.fillRect(1, -6, 1, 3)
  c.fillRect(-3, 1, 6, 1)
  c.fillRect(-3, 3, 4, 1)
  c.restore()
}

function makeSky(
  c: CanvasRenderingContext2D,
  gravity: ReturnType<typeof field>
) {
  // Use the real mark as a particle map. Each cell has a permanent home
  // and a unique outbound trajectory, so the final frame closes perfectly.
  const mark = new Path2D(novaPath)
  const cells: {
    x: number
    y: number
    dx: number
    dy: number
    delay: number
  }[] = []
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (c.isPointInPath(mark, x + 0.5, y + 0.5, "evenodd")) {
        const angle = (x * 16 + y) * 2.4
        const r = 0.55 + ((x * 23 + y * 7) % 17) / 14
        cells.push({
          x: (x - 7.5) / 16,
          y: (y - 7.5) / 16,
          dx: Math.cos(angle) * r,
          dy: Math.sin(angle) * r,
          delay: r * 0.15,
        })
      }
    }
  }
  // Resume on the exact same patch of sky after pausing.
  let seed = 1977
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const dust = Array.from({ length: 750 }, (_, n) => ({
    angle: n * 2.4,
    depth: random(),
    speed: 0.018 + random() * 0.13,
    phase: random() * tau,
    size: random() ** 3,
    color: n % 23 === 0 ? inks[2] : n % 4 ? "#ff8b34" : "#ffe9b8",
  }))

  return function paint(
    t: number,
    w: number,
    h: number,
    cy: number,
    size: number
  ) {
    const cx = w / 2
    const y = cy + (h / 2 - cy) * (1 - smooth(t, 0.86, 1.94))
    const collapse = smooth(t, 0.1, impact)
    const blast = smooth(t, impact, 1.72)
    const flash = smooth(t, 1.21, impact) * (1 - smooth(t, impact, 1.97))
    const drift = 1 - smooth(t, 1.53, 3)
    const radius = Math.min(w * 0.342, h * 0.29)
    const count = Math.min(dust.length, 248 + Math.floor((w * h) / 2400))
    const gx = gravity.x - cx,
      gy = gravity.y - y
    c.clearRect(0, 0, w, h)
    c.save()
    c.translate(cx, y)

    // Orange bloom with an uneven, gently expanding corona.
    const glow = size * (1.96 + 0.07 * Math.sin(t * 1.5) + flash)
    const halo = c.createRadialGradient(0, 0, 0, 0, 0, glow)
    halo.addColorStop(0, "#ff721189")
    halo.addColorStop(0.24, "#ed550e61")
    halo.addColorStop(0.55, "#d533081e")
    halo.addColorStop(1, "#ff500000")
    c.fillStyle = halo
    c.fillRect(-glow, -glow, 2 * glow, 2 * glow)

    const spread = Math.hypot(w, h) * 0.58
    for (let i = 0; i < count; i++) {
      const p = dust[i]
      const far = size * 0.58 + spread * p.depth ** 1.7
      const a = p.angle + t * p.speed + collapse * p.speed * 9
      const outward =
        1 - Math.exp(-Math.max(0, t - impact) * (3.2 + p.speed * 23))
      const pulse = 1 - collapse + outward
      const r = far * pulse + outward * drift * p.speed * size
      let x = r * Math.cos(a),
        y = r * Math.sin(a)
      let pull = 0
      if (gravity.pull > 0.005) {
        const dx = gx - x,
          dy = gy - y
        pull = gravity.pull / (1 + (dx * dx + dy * dy) / (size * size))
        x += pull * (dx - dy * 0.18)
        y += pull * (dy + dx * 0.18)
      }
      const dot = 0.9 + p.size * 2 + pull
      c.fillStyle = p.color
      c.globalAlpha = Math.min(
        1,
        0.42 + 0.3 * Math.sin(p.phase + 2 * t) + pull + flash
      )
      c.fillRect(Math.round(x), Math.round(y), dot, dot)
      if (p.size > 0.91) {
        c.fillRect(x - dot, y, dot * 3, 1)
        c.fillRect(x, y - dot, 1, dot * 3)
      }
      if (flash > 0.01 && i % 3 === 0) {
        c.strokeStyle = p.color
        c.globalAlpha = flash * 0.68
        c.lineWidth = 1
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x * 0.64, y * 0.64)
        c.stroke()
      }
    }
    if (t < impact) {
      // Sample the same orbit at progressively earlier times for the trails.
      for (let i = 0; i < 4; i++) {
        for (let n = 21; n >= 0; n--) {
          const age = t - n * 0.013
          const q = smooth(age, 0.24, impact)
          const a = ((i + 0.5) * tau) / 4 + age * 0.91 + 2.5 * q ** 2
          const r = radius * (1 - q ** 1.65)
          const x = Math.cos(a) * r,
            y = Math.sin(a) * r
          c.globalAlpha = (1 - n / 22) * (1 - smooth(t, 1.17, impact))
          if (n) {
            c.fillStyle = inks[i]
            c.fillRect(x, y, 1 + (22 - n) * 0.2, 1 + (22 - n) * 0.2)
          } else {
            c.save()
            c.translate(x, y)
            c.rotate(0.19 * Math.sin(a * 2) + q * q * 2)
            disk(c, inks[i], Math.min(72, radius * 0.42) * (1 - q * 0.54))
            c.restore()
          }
        }
      }
    }
    if (flash > 0) {
      c.globalAlpha = flash
      const flare = size * (0.36 + blast * 0.95)
      const hot = c.createRadialGradient(0, 0, 0, 0, 0, flare)
      hot.addColorStop(0, "#fffadc")
      hot.addColorStop(0.28, "#ffdc89")
      hot.addColorStop(1, "#ff702500")
      c.fillStyle = hot
      c.fillRect(-flare, -flare, flare * 2, flare * 2)
      c.fillStyle = "#fffde1"
      c.fillRect(-cx * flash, -1.5, w * flash, 3)
      c.strokeStyle = "#ffdb91"
      c.lineWidth = 1 + flash * 2
      c.beginPath()
      c.arc(0, 0, blast * size * 1.65, 0, tau)
      c.stroke()
    }
    // An eight-point ring of slowly streaming ejecta around the resolved star.
    c.globalAlpha = 1
    c.fillStyle = "#ff9a3b"
    for (let i = 0; i < 190; i++) {
      const a = (i * tau) / 190 + 0.056 * t
      const wave = Math.cos(a * 8) * 0.055 + Math.cos(a * 16) * 0.024
      const r = size * (0.74 + wave + Math.sin(0.95 * t + i * 1.68) * 0.06)
      const s = 0.9 + (i % 4) * 0.5
      c.globalAlpha =
        smooth(t, 1.8, settled) * (0.38 + 0.3 * Math.cos(t * 2 + i))
      c.fillRect(
        Math.cos(a) * r + gx * gravity.pull * 0.05,
        Math.sin(a) * r + gy * gravity.pull * 0.05,
        s,
        s
      )
    }
    if (t > impact && t < settled) {
      c.globalAlpha = 1
      for (const cell of cells) {
        const lock = smooth(t, 1.68 + cell.delay, 2.46 + cell.delay)
        const d = size * (0.022 + lock * 0.041)
        const x = cell.dx * blast * (1 - lock) + cell.x * lock
        const y = cell.dy * blast * (1 - lock) + cell.y * lock
        c.fillStyle = lock > 0.84 ? "#ffd07a" : "#ff8d29"
        c.fillRect(x * size - d / 2, y * size - d / 2, d, d)
      }
    }
    c.restore()
  }
}

export function Finale({ paused, effect, onPrint, onReturn }: Props) {
  const stage = useRef<HTMLElement>(null)
  const sky = useRef<HTMLCanvasElement>(null)
  const emblem = useRef<SVGSVGElement>(null)
  const gravity = useRef(field())
  const elapsed = useRef(paused ? settled : 0)
  const cue = useRef(effect)
  const [frozen, freeze] = useState(false)
  const [staticArt, setStaticArt] = useState(paused)
  const [take, replay] = useState(0)

  useEffect(() => {
    cue.current = effect
  }, [effect])
  useEffect(() => {
    stage.current?.focus({ preventScroll: true })
    const query = matchMedia("(prefers-reduced-motion: reduce)")
    function preference() {
      setStaticArt(paused || query.matches)
    }
    preference()
    query.addEventListener("change", preference)
    return () => query.removeEventListener("change", preference)
  }, [paused])

  useEffect(() => {
    const layer = stage.current!,
      canvas = sky.current!,
      mark = emblem.current!
    const c = canvas.getContext("2d")
    if (!c) {
      setStaticArt(true)
      return
    }
    c.resetTransform()
    const paint = makeSky(c, gravity.current)
    let width = 0,
      height = 0,
      centerY = 0,
      size = 0
    let last = performance.now(),
      timer = 0,
      locked = false
    function draw() {
      const t = elapsed.current
      if (!locked) {
        layer.style.setProperty("--reveal", String(smooth(t, 2.16, settled)))
        layer.style.setProperty("--lock", String(smooth(t, 2.42, settled)))
        locked = t >= settled
      }
      paint(t, width, height, centerY, size)
    }
    function fit() {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const box = mark.getBoundingClientRect()
      centerY = box.top + box.height / 2 - canvas.getBoundingClientRect().top
      size = box.width
      const ratio = Math.min(
        window.devicePixelRatio,
        1.6,
        Math.sqrt(1_800_000 / Math.max(1, width * height))
      )
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      c!.setTransform(ratio, 0, 0, ratio, 0, 0)
      draw()
    }
    function tick(now: number) {
      if (layer.inert) return
      timer = requestAnimationFrame(tick)
      const g = gravity.current
      const moving = elapsed.current < 3 || g.target || g.pull > 0.005
      if (document.hidden || now - last < (moving ? 14 : 39)) return
      const dt = Math.min(0.064, (now - last) / 1000)
      last = now
      g.pull += (g.target - g.pull) * (1 - Math.exp(-dt * 10))
      if (elapsed.current < impact && elapsed.current + dt >= impact)
        cue.current("power")
      elapsed.current += dt
      draw()
    }
    if (staticArt) elapsed.current = settled
    const resize = new ResizeObserver(fit)
    resize.observe(canvas)
    fit()
    if (!staticArt && !frozen) timer = requestAnimationFrame(tick)
    return () => {
      resize.disconnect()
      cancelAnimationFrame(timer)
    }
  }, [staticArt, frozen, take])

  function restart() {
    if (staticArt) return
    gravity.current = field()
    elapsed.current = 0
    freeze(false)
    replay((n) => n + 1)
    effect("read")
  }

  return (
    <section
      className={styles.finale}
      ref={stage}
      aria-label="Supernova unlocked"
      tabIndex={-1}
      data-static={staticArt}
    >
      <canvas
        className={styles.sky}
        aria-hidden="true"
        ref={sky}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || staticArt || frozen) return
          e.currentTarget.setPointerCapture(e.pointerId)
          Object.assign(gravity.current, {
            startX: e.clientX,
            startY: e.clientY,
            x: e.clientX,
            y: e.clientY,
            target: 1,
          })
        }}
        onPointerMove={(e) => {
          if (!e.isPrimary || staticArt || frozen) return
          Object.assign(gravity.current, {
            x: e.clientX,
            y: e.clientY,
            target: e.buttons ? 1 : 0.52,
          })
        }}
        onPointerUp={(e) => {
          if (!e.isPrimary || staticArt || frozen) return
          const g = gravity.current
          g.target = 0
          if (
            e.currentTarget.hasPointerCapture(e.pointerId) &&
            elapsed.current >= settled &&
            Math.hypot(e.clientX - g.startX, e.clientY - g.startY) < 8
          )
            restart()
        }}
        onPointerLeave={() => {
          gravity.current.target = 0
        }}
        onLostPointerCapture={() => {
          gravity.current.target = 0
        }}
      />
      <div className={styles.top}>
        <span className={styles.counter}>
          <span aria-hidden="true">
            {inks.map((ink) => (
              <i key={ink} style={{ background: ink }} />
            ))}
          </span>
          4/4 disks
        </span>
        {!staticArt && (
          <>
            <button
              onClick={() => freeze(!frozen)}
              aria-label={frozen ? "Resume supernova" : "Pause supernova"}
            >
              {frozen ? <Play size={17} /> : <Pause size={17} />}
            </button>
            <button onClick={restart}>
              <RotateCcw size={16} /> Replay
            </button>
          </>
        )}
      </div>
      <svg
        ref={emblem}
        className={styles.emblem}
        viewBox="0 0 16 16"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nova-ink" x1="0" y1="0" x2="0.3" y2="1">
            <stop stopColor="#fffce5" />
            <stop offset=".55" stopColor="#ffcf69" />
            <stop offset="1" stopColor="#ff6426" />
          </linearGradient>
        </defs>
        <path d={novaPath} fill="url(#nova-ink)" fillRule="evenodd" />
      </svg>
      <div className={styles.title}>
        <h2>
          NOVAINT <span>Labs</span>
        </h2>
        <p>One meeting, four prototypes.</p>
      </div>
      <div className={styles.bottom + " tube-bottom"}>
        <button onClick={onReturn}>
          <ArrowLeft size={17} /> Back to disk
        </button>
        {!staticArt && !frozen && (
          <small className={styles.hint} aria-hidden="true">
            <MoveHorizontal size={17} /> Drag the stars
          </small>
        )}
        <button
          className="tube-go"
          onClick={() => {
            stage.current!.inert = true
            onPrint()
          }}
        >
          <Printer size={17} /> Print all four
        </button>
      </div>
    </section>
  )
}
