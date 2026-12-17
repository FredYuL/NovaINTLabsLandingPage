"use client"

import { useRef, useState, type PointerEvent } from "react"
import {
  Check,
  ChevronDown,
  GripVertical,
  LockKeyhole,
  MoveHorizontal,
  RotateCcw,
  Send,
  Undo2,
  Video,
  Zap,
} from "lucide-react"
import { directions, sample } from "../approach/directions"
import type { playEffect } from "./foley"
import { World } from "./world"
import s from "./mission.module.css"

type Props = {
  direction: number
  variant: number
  onVariant: (v: number) => void
  paused: boolean
  effect: (name: Parameters<typeof playEffect>[1]) => void
}

const instructions = [
  "Tap a quote or drag it to the rocket.",
  "Slide the QA chip to a teammate or tap their name.",
  "Tap a note or drag it to the envelope.",
  "Wire Friday’s launch to an export or tap a port.",
]

type Grab = { id: number; x: number; y: number; value: number }
type Drag = { x: number; y: number; over: number; value: number }
type Press = PointerEvent<HTMLButtonElement>

const clamp = (n: number) => Math.min(1, Math.max(0, n))

export function Mission({
  direction,
  variant,
  onVariant,
  paused,
  effect,
}: Props) {
  const idea = directions[direction]
  const result = sample(idea, variant)
  const [note, setNote] = useState(variant)
  const [take, replay] = useState(0)
  const [drag, setDrag] = useState<Drag | null>(null)
  const grab = useRef<Grab | null>(null)
  const moved = useRef(false)
  const scene = useRef<HTMLDivElement>(null)
  const pad = useRef<HTMLDivElement>(null)
  const next = variant === 1 ? 2 : 1
  const preview = direction === 2 && note !== variant ? note : 0
  const paper = direction === 0 || direction === 2

  function choose(n: number) {
    onVariant(n)
    if (n) effect(direction === 2 ? "print" : n === 2 ? "power" : "connect")
    replay((t) => t + 1)
  }

  function pick(n: number) {
    // A memo is only committed to the plan when the user posts it.
    if (direction === 2) {
      setNote(n)
      effect("connect")
    } else choose(n)
  }

  // Only the movable part captures the pointer. All drop targets are also
  // real buttons, so the demo never depends on dragging or touch precision.
  function point(e: Press, start: Grab): Drag {
    const rect = (paper ? scene : pad).current!.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    let over = 0
    if (x > -0.1 && x < 1.1 && y > -0.2 && y < 1.2) {
      if (paper) over = start.value
      if (direction === 1) over = x < 0.41 ? 1 : x > 0.59 ? 2 : 0
      if (direction === 3 && x > 0.38) over = y < 0.5 ? 1 : 2
    }
    return {
      x: paper ? e.clientX - start.x : clamp(x),
      y: paper ? e.clientY - start.y : clamp(y),
      over,
      value: start.value,
    }
  }
  function release(e: Press) {
    const start = grab.current
    if (start?.id !== e.pointerId) return
    grab.current = null
    setDrag(null)
    if (e.type !== "pointerup" || !moved.current) return
    const { over } = point(e, start)
    if (over) pick(over)
  }
  function handle(value: number) {
    return {
      onPointerDown(e: Press) {
        if (!e.isPrimary || e.button || grab.current) return
        moved.current = false
        e.currentTarget.setPointerCapture(e.pointerId)
        grab.current = { id: e.pointerId, x: e.clientX, y: e.clientY, value }
      },
      onPointerMove(e: Press) {
        const start = grab.current
        if (start?.id !== e.pointerId) return
        if (
          !moved.current &&
          Math.hypot(e.clientX - start.x, e.clientY - start.y) <
            (e.pointerType === "touch" ? 9 : 5)
        )
          return
        moved.current = true
        setDrag(point(e, start))
      },
      onPointerCancel: release,
      onLostPointerCapture: release,
      onPointerUp: release,
      onClick(e: React.MouseEvent<HTMLButtonElement>) {
        if (!moved.current || e.detail === 0) pick(value)
        moved.current = false
      },
    }
  }
  function floating(value: number, text: string) {
    if (drag?.value !== value) return null
    return (
      <span
        aria-hidden="true"
        className={s.ghost}
        style={{
          transform: `translate(${drag.x}px,${drag.y - 22}px) rotate(${drag.over ? 0 : -5}deg)`,
        }}
      >
        {text}
      </span>
    )
  }

  const active = drag ? drag.over : variant
  const endpoint = active
    ? [132, active === 1 ? 24 : 76]
    : [300 * (drag?.x ?? 0), 100 * (drag?.y ?? 0)]
  return (
    <section className={s.mission} data-paused={paused}>
      <div className={s.source}>
        <div className={s.caption}>
          Mira / Transcript
          <button
            disabled={!variant && !note}
            onClick={() => {
              setNote(0)
              choose(0)
            }}
          >
            <Undo2 size={15} /> Reset
          </button>
        </div>
        <h2>“{idea.excerpt}”</h2>
      </div>
      <div className={s.controls}>
        <p>
          {preview
            ? `“${sample(idea, note).addition}”`
            : instructions[direction]}
        </p>
        <div ref={pad}>
          {direction === 0 && (
            <div className={s.tickets}>
              {[idea.addition, idea.alternative].map((line, i) => {
                const lifted = drag?.value === i + 1
                return (
                  <button
                    key={line}
                    aria-pressed={variant === i + 1}
                    data-lifted={lifted}
                    {...handle(i + 1)}
                  >
                    <GripVertical size={17} />
                    {line}
                    {floating(i + 1, `“${line}”`)}
                  </button>
                )
              })}
            </div>
          )}
          {direction === 1 && (
            <div className={s.assignment}>
              {["Mira", "Sam"].map((name, i) => (
                <button
                  key={name}
                  data-active={active === i + 1}
                  aria-pressed={variant === i + 1}
                  onClick={() => choose(i + 1)}
                >
                  <b>{name}</b>
                  {i ? "Done today" : "I’ll do it"}
                </button>
              ))}
              <button
                className={s.chip}
                aria-label="Move QA chip"
                data-moving={!!drag}
                {...handle(next)}
                style={{
                  left:
                    (drag
                      ? 9 + drag.x * 82
                      : variant === 1
                        ? 16
                        : variant === 2
                          ? 84
                          : 50) + "%",
                }}
              >
                QA <MoveHorizontal size={17} />
              </button>
            </div>
          )}
          {direction === 2 && (
            <div className={s.mail}>
              {["Design hold", "Live demo"].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={note === i + 1}
                  data-lifted={drag?.value === i + 1}
                  {...handle(i + 1)}
                >
                  {i ? <Video size={18} /> : <LockKeyhole size={17} />}
                  {label}
                  {floating(i + 1, label)}
                </button>
              ))}
              <button disabled={!note} onClick={() => choose(note)}>
                {variant && variant === note ? (
                  <>
                    <Check size={17} /> In demo inbox · Replay
                  </>
                ) : (
                  <>
                    <Send size={16} /> Fold &amp; post
                  </>
                )}
              </button>
            </div>
          )}
          {direction === 3 && (
            <div className={s.board}>
              <svg
                aria-hidden="true"
                viewBox="0 0 300 100"
                preserveAspectRatio="none"
              >
                {[24, 76].map((y) => (
                  <path key={y} d={`M48 50H84V${y}H132`} />
                ))}
                {(drag || active > 0) && (
                  <path
                    className={s.live}
                    d={`M48 50C100 50,85 ${endpoint[1]},${endpoint[0]} ${endpoint[1]}`}
                  />
                )}
              </svg>
              <button
                className={s.plug}
                {...handle(next)}
                aria-label="Switch export route"
              >
                <Zap size={20} fill="currentColor" /> Friday
              </button>
              {["Main failed", "Backup passed"].map((line, i) => (
                <button
                  className={s.port}
                  key={line}
                  data-active={active === i + 1}
                  aria-pressed={variant === i + 1}
                  onClick={() => choose(i + 1)}
                >
                  <span /> {line}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className={s.scene} data-target={!!drag?.over && paper} ref={scene}>
        <World
          preview={preview}
          direction={direction}
          variant={variant}
          paused={paused}
          take={take}
        />
        {direction !== 2 && variant > 0 && !paused && (
          <button
            aria-label="Replay animation"
            title="Replay animation or drag across the scene to scrub"
            onClick={() => replay((t) => t + 1)}
          >
            <RotateCcw size={17} />
          </button>
        )}
      </div>
      <div className={s.result}>
        <div role="status" aria-atomic="true">
          <h3 key={result.status}>{result.status}</h3>
          <p>{result.output}</p>
        </div>
        <details
          key={variant}
          onToggle={(e) => {
            if (e.currentTarget.open)
              e.currentTarget.scrollIntoView({
                block: "nearest",
                behavior: paused ? "instant" : "smooth",
              })
          }}
        >
          <summary>
            Why this result? <ChevronDown size={15} />
          </summary>
          {result.addition && direction !== 0 && (
            <blockquote>“{result.addition}”</blockquote>
          )}
          <p>{result.review}</p>
        </details>
      </div>
    </section>
  )
}
