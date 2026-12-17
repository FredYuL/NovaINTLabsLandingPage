import { useRef, useState } from "react"
import type { PointerEvent, RefObject } from "react"
import type { Point } from "../terminal/travel"
import type { Controls } from "../terminal/frame"
import { directions } from "./directions"
import { Disk } from "./disk"

type Props = {
  machine: RefObject<HTMLDivElement>
  controls: { current: Controls }
  loaded: number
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

export function Tray({ machine, controls, loaded, insert }: Props) {
  const [preview, updatePreview] = useState(-1)
  function setPreview(i: number) {
    controls.current.preview = i
    updatePreview(i)
  }
  const drag = useRef<{
    id: number
    x: number
    y: number
    moved: boolean
    ghost: HTMLElement
  } | null>(null)
  const suppress = useRef(false)
  function copy(button: HTMLButtonElement) {
    const source = button.firstElementChild as HTMLElement
    const { x, y } = center(source)
    const node = source.cloneNode(true) as HTMLElement
    Object.assign(node.style, {
      position: "fixed",
      width: button.clientWidth + "px",
      zIndex: "52",
      left: x + "px",
      top: y + "px",
      transform: "translate(-50%,-50%)",
      pointerEvents: "none",
      visibility: "hidden",
    })
    node.setAttribute("aria-hidden", "true")
    document.body.appendChild(node)
    return node
  }
  function load(i: number, ghost: HTMLElement) {
    const from = center(ghost)
    ghost.remove()
    setPreview(-1)
    insert(i, from)
  }
  function down(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0) return
    suppress.current = false
    const btn = e.currentTarget
    btn.getAnimations().forEach((anim) => anim.finish())
    btn.setPointerCapture(e.pointerId)
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      ghost: copy(btn),
      moved: false,
    }
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return
    d.moved = true
    const { x, y, width, height } = center(machine.current!)
    const inside =
      Math.abs(e.clientX - x) < width * 0.57 &&
      Math.abs(e.clientY - y) < height * 0.57
    controls.current.over = inside
    Object.assign(d.ghost.style, {
      visibility: "visible",
      left: e.clientX + "px",
      top: e.clientY + "px",
      transform:
        "translate(-50%,-50%) rotate(" + (inside ? 0 : -9) + "deg) scale(1.12)",
    })
    e.currentTarget.dataset.dragging = "true"
  }
  function end(e: PointerEvent<HTMLButtonElement>, i: number) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    suppress.current = d.moved
    if (d.moved && controls.current.over && e.type === "pointerup")
      load(i, d.ghost)
    else d.ghost.remove()
    controls.current.over = false
    delete e.currentTarget.dataset.dragging
    setPreview(-1)
  }
  return (
    <>
      <div className="disks">
        {directions.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-label={"Load " + item.name}
            aria-pressed={i === loaded}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") setPreview(i)
            }}
            onPointerLeave={() => setPreview(-1)}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) setPreview(i)
            }}
            onBlur={() => setPreview(-1)}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={(e) => end(e, i)}
            onPointerCancel={(e) => end(e, i)}
            onLostPointerCapture={(e) => end(e, i)}
            onClick={(e) => {
              if (!suppress.current || e.detail === 0)
                load(i, copy(e.currentTarget))
              suppress.current = false
            }}
          >
            <Disk index={i} />
          </button>
        ))}
      </div>
      <p className="disk-caption" aria-live="polite">
        {directions[preview >= 0 ? preview : loaded]?.purpose ??
          "Tap a disk or drag it to the terminal to step inside."}
      </p>
    </>
  )
}
