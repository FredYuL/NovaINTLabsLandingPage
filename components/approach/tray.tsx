import { useEffect, useRef, useState } from "react"
import type { PointerEvent, RefObject } from "react"
import type { Point } from "../terminal/travel"
import type { Controls } from "../terminal/frame"
import { directions } from "./directions"
import { Disk } from "./disk"
import styles from "./disk.module.css"

type Props = {
  machine: RefObject<HTMLDivElement>
  controls: { current: Controls }
  loaded: number
  explored: number
  insert: (index: number, from: Point) => void
}

function center(el: HTMLElement) {
  const box = el.getBoundingClientRect()
  return {
    x: box.left + box.width * 0.5,
    y: box.top + box.height * 0.5,
    width: box.width,
    height: box.height,
  }
}

function pose(button: HTMLButtonElement) {
  const { x, y } = center(button)
  const transform = getComputedStyle(button).transform
  const matrix = new DOMMatrix(transform === "none" ? undefined : transform)
  return {
    x,
    y,
    width: button.clientWidth * Math.hypot(matrix.a, matrix.b),
    angle: Math.atan2(matrix.b, matrix.a),
  }
}

type Grip = {
  id: number
  button: HTMLButtonElement
  disk: HTMLElement
  home: ReturnType<typeof pose>
  target: ReturnType<typeof center>
  at: ReturnType<typeof pose>
  startX: number
  startY: number
  x: number
  y: number
  vx: number
  vy: number
  last: number
  moved: boolean
  touch: boolean
  over: boolean
  raf: number
  fly: FrameRequestCallback
}

function drop(g: Grip) {
  cancelAnimationFrame(g.raf)
  g.disk.remove()
  delete g.button.dataset.dragging
}

// Continue the release along the line of the throw. A deliberate flick from
// the shutter can reach the drive without a full-height thumb stretch.
function reaches(g: Grip, now: number) {
  if (g.over) return true
  const dx = g.target.x - g.startX
  const dy = g.target.y - g.startY
  const speed = Math.hypot(g.vx, g.vy)
  return (
    now - g.last < 96 &&
    speed > 0.43 &&
    Math.hypot(g.x - g.startX, g.y - g.startY) > 44 &&
    g.vx * dx + g.vy * dy > speed * Math.hypot(dx, dy) * 0.68
  )
}

function rebound(g: Grip) {
  const end = pose(g.button)
  const dx = g.at.x - end.x
  const dy = g.at.y - end.y
  const rotate = ((g.at.angle - end.angle) * 180) / Math.PI
  // Animate the actual button back. It remains grabbable during the bounce.
  g.button.animate(
    [
      {
        translate: dx + "px " + dy + "px",
        rotate: rotate + "deg",
        scale: String(g.at.width / end.width),
      },
      {
        translate: -dx * 0.035 + "px " + -dy * 0.035 + "px",
        rotate: -rotate * 0.18 + "deg",
        scale: "0.98",
        offset: 0.72,
      },
      { translate: "0 0", rotate: "0deg", scale: "1" },
    ],
    { duration: 305, easing: "cubic-bezier(.22,.72,.4,1)" }
  )
}

export function Tray({ machine, controls, loaded, explored, insert }: Props) {
  const [preview, updatePreview] = useState(-1)
  const [armed, setArmed] = useState(false)
  const drag = useRef<Grip | null>(null)
  const suppress = useRef(false)
  const engine = controls.current
  function setPreview(i: number) {
    engine.preview = i
    updatePreview(i)
  }

  useEffect(() => {
    function cancel() {
      if (!drag.current) return
      suppress.current = true
      drop(drag.current)
      drag.current = null
      engine.over = false
      engine.preview = -1
      updatePreview(-1)
      setArmed(false)
    }
    window.addEventListener("blur", cancel)
    window.addEventListener("resize", cancel)
    return () => {
      window.removeEventListener("blur", cancel)
      window.removeEventListener("resize", cancel)
      if (drag.current) drop(drag.current)
    }
  }, [engine])

  function down(e: PointerEvent<HTMLButtonElement>, i: number) {
    if (!e.isPrimary || e.button !== 0 || drag.current || engine.trip) return
    suppress.current = false
    // On a phone, a vertical swipe on the paper label scrolls natively.
    // Only the silver shutter captures a drag. A tap anywhere still opens.
    const touch = e.pointerType === "touch"
    if (touch && !(e.target as HTMLElement).closest("[data-grip]")) return
    const button = e.currentTarget
    button.getAnimations().forEach((a) => a.finish())
    button.setPointerCapture(e.pointerId)
    const home = pose(button)
    const disk = button.firstElementChild!.cloneNode(true) as HTMLElement
    disk.classList.add(styles.flight)
    disk.style.width = home.width + "px"
    disk.setAttribute("aria-hidden", "true")
    const g: Grip = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      vx: 0,
      vy: 0,
      last: e.timeStamp,
      home,
      disk,
      button,
      touch,
      at: { ...home },
      target: center(machine.current!),
      moved: false,
      over: false,
      raf: 0,
      fly,
    }
    drag.current = g
    setPreview(i)
    button.dataset.dragging = "true"
    document.body.appendChild(disk)

    // Follow the finger with a little lag, banking into the turn. Pull the
    // disk above the finger and straighten it as the slot comes into range.
    let then = performance.now()
    function fly(now: number) {
      const dt = Math.max(0, now - then)
      then = now
      const { at, target, over } = g
      const motion = !engine.reduced && !engine.paused
      const rate = motion ? 1 - Math.exp(-Math.min(dt, 40) / 29) : 1
      const x = home.x + g.x - g.startX
      const y = home.y + g.y - g.startY - home.width * (touch ? 0.64 : 0.13)
      const pull = over && motion ? 0.68 : 0
      const slot = target.y - target.height * 0.36
      const lean = Math.max(-0.36, Math.min(0.36, (x - at.x) * 0.009))
      const dx = x + (target.x - x) * pull - at.x
      const dy = y + (slot - y) * pull - at.y
      const spin = (over || !motion ? 0 : -0.08 + lean) - at.angle
      const grow = home.width * (!motion || over ? 1 : 1.14) - at.width
      at.x += dx * rate
      at.y += dy * rate
      at.angle += spin * (motion ? rate * 0.62 : 1)
      at.width += grow * rate
      disk.style.transform =
        `translate3d(${at.x}px,${at.y}px,0) translate(-50%,-50%) ` +
        `rotate(${at.angle}rad) scale(${at.width / home.width})`
      g.raf = motion && Math.hypot(dx, dy, spin * 60, grow) > 0.08
        ? requestAnimationFrame(fly)
        : 0
    }
    fly(then)
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    const g = drag.current
    if (!g || g.id !== e.pointerId) return
    const dt = Math.max(4, e.timeStamp - g.last)
    const k = 1 - Math.exp(-dt / 25)
    g.vx += ((e.clientX - g.x) / dt - g.vx) * k
    g.vy += ((e.clientY - g.y) / dt - g.vy) * k
    g.x = e.clientX
    g.y = e.clientY
    g.last = e.timeStamp
    if (!g.moved && Math.hypot(g.x - g.startX, g.y - g.startY) < 8) return
    g.moved = true
    if (!g.raf) g.raf = requestAnimationFrame(g.fly)
    const { x, y, width, height } = g.target
    // Include a little hysteresis to avoid flicker along the cabinet edge.
    const margin = g.over ? 0.72 : 0.61
    g.over =
      Math.abs(g.x - x) < width * margin &&
      Math.abs(g.y - y - (g.touch ? 0.32 * g.home.width : 0)) < height * margin
    if (engine.over !== g.over) {
      engine.over = g.over
      setArmed(g.over)
    }
  }

  function end(e: PointerEvent<HTMLButtonElement>, i: number) {
    const g = drag.current
    if (!g || g.id !== e.pointerId) return
    drag.current = null
    suppress.current = g.moved
    drop(g)
    engine.over = false
    setArmed(false)
    setPreview(-1)
    if (e.type !== "pointerup") return
    if (!g.moved || reaches(g, e.timeStamp)) {
      suppress.current = true
      const velocity = g.moved && e.timeStamp - g.last < 96
      insert(i, { ...g.at, vx: velocity ? g.vx : 0, vy: velocity ? g.vy : 0 })
    } else if (!engine.paused && !engine.reduced) rebound(g)
  }

  return (
    <>
      <div className={"disks " + styles.tray}>
        {directions.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-label={"Load " + item.name}
            aria-description={explored & (1 << i) ? "Explored" : undefined}
            aria-pressed={i === loaded}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch" && !drag.current) setPreview(i)
            }}
            onPointerLeave={() => !drag.current && setPreview(-1)}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) setPreview(i)
            }}
            onBlur={() => !drag.current && setPreview(-1)}
            onPointerDown={(e) => down(e, i)}
            onPointerMove={move}
            onPointerUp={(e) => end(e, i)}
            onPointerCancel={(e) => end(e, i)}
            onLostPointerCapture={(e) => end(e, i)}
            onContextMenu={(e) => {
              if (drag.current) e.preventDefault()
            }}
            onClick={(e) => {
              if (!suppress.current || e.detail === 0) {
                setPreview(-1)
                insert(i, pose(e.currentTarget))
              }
              suppress.current = false
            }}
          >
            <Disk index={i} done={!!(explored & (1 << i))} />
            <span className={styles.grip} aria-hidden="true" data-grip="" />
          </button>
        ))}
      </div>
      <p className="disk-caption" aria-live="polite">
        {armed && preview >= 0
          ? "Release to load " + directions[preview].name + "."
          : directions[preview >= 0 ? preview : loaded]?.purpose ??
            "Tap a disk or flick its silver grip toward the terminal."}
      </p>
    </>
  )
}
