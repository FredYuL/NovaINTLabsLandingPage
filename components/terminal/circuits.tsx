"use client"

import { useEffect, useRef, type PointerEvent } from "react"
import { Undo2 } from "lucide-react"
import { novaPath } from "@/lib/brand"
import { directions, stages } from "../approach/directions"
import css from "./circuits.module.css"

type Props = {
  direction: number
  completed: number
  onChange: (next: number) => void
  paused: boolean
}

const sockets = [
  [105, 86],
  [255, 86],
  [255, 216],
  [105, 216],
]
const traces = [
  "M4 86H60",
  "M150 86H210",
  "M255 131V171",
  "M210 216H150",
  "M105 171V163L117 151H158",
]
const numbers = [
  "M2 0H4V6H6V7H0V6H2V2H0V1H2Z",
  "M0 0H5V1H6V4H2V5H1V6H6V7H0V4H1V3H4V1H0Z",
  "M0 0H5V1H6V3H5V4H6V6H5V7H0V6H4V4H1V3H4V1H0Z",
  "M0 0H2V4H4V0H6V7H4V5H0Z",
]
// A lens, a cursor, a bug and a rocket. These are cut into the chip packages.
const symbols = [
  "M3 0H9V1H11V3H12V9H11V10H12V11H13V12H14V13H15V14H16V16H13V15H12V14H11V13H10V12H9V11H8V12H3V11H1V9H0V3H1V1H3Z M3 3V4H2V8H3V9H4V10H8V9H9V8H10V4H9V3H8V2H4V3Z M4 4H7V5H5V7H4Z",
  "M2 0H3V1H4V2H5V3H6V4H7V5H8V6H9V7H10V8H11V9H12V10H9V12H10V14H11V16H8V15H7V13H6V11H5V12H4V13H3V14H2Z M10 1H11V4H10Z M13 5H16V6H13Z M12 3H13V2H14V1H15V3H14V4H12Z",
  "M4 0H6V2H10V0H12V2H11V3H12V5H4V3H5V2H4Z M0 4H2V6H4V6H12V6H14V4H16V7H13V9H16V11H13V12H15V15H13V13H12V14H11V15H5V14H4V13H3V15H1V12H3V11H0V9H3V7H0Z M7 7V13H9V7Z",
  "M11 0H16V5H15V7H14V8H13V9H12V13H11V14H10V15H8V11H6V10H5V8H1V6H2V5H3V4H7V3H8V2H9V1H11Z M10 3V4H9V6H10V7H12V6H13V4H12V3Z M2 10H4V12H3V13H2V14H0V12H1V11H2Z M4 13H6V15H5V16H3V14H4Z",
]

const sides = [0, 90, 180, 270]
function rails(y: number, height: number) {
  return Array.from(
    { length: 8 },
    (_, i) => `M${i * 8 + 15} ${y}h5v${height}h-5z`
  ).join("")
}
const lead = rails(1, 11)
const shine = rails(2, 3)
const shadow = rails(8, 4)
const contactPad = rails(2, 7)
function Chip({ step, size = "100%" }: { step: number; size?: string }) {
  return (
    <svg viewBox="0 0 90 90" width={size} height={size} aria-hidden="true">
      {sides.map((angle) => (
        <g key={angle} transform={`rotate(${angle} 45 45)`}>
          <path d={lead} fill="#ffb553" />
          <path d={shine} fill="#ffe7ad" />
          <path d={shadow} fill="#aa4d20" />
        </g>
      ))}
      <path d="M11 10H79V80H11Z" fill="#60270e" />
      <path d="M10 14H13V10H77V14H80V75H76V78H14V75H10Z" fill="#ff731e" />
      <path d="M10 15L15 10H76V14H15V72H10Z" fill="#ffd67a" />
      <path d="M76 14H80V74H76V78H15V74H76Z" fill="#bb460c" />
      <path d="M22 18H72V68H18V22Z" fill="#ffb553" />
      <path
        d="M20 28V22H26M65 65H70V60"
        stroke="#ffe7ad"
        strokeWidth="2"
        fill="none"
      />
      <path
        d={symbols[step]}
        transform="translate(29 26) scale(2)"
        fillRule="evenodd"
        fill="#361906"
      />
      <path d="M21 62H24V65H21Z" fill="#ac410c" />
    </svg>
  )
}

// A quarter of the etched board, reflected around the power bus.
function Copper() {
  return (
    <g stroke="#87421e" strokeWidth="1.6" fill="none">
      <path d="M10 54V27L27 10H124L137 23H161M10 61H26L45 42V32L57 20H120L135 35H156L171 50V71M10 69H35L58 46V38L68 28H117L126 37M23 106H36L53 123V132L72 151M15 114H32L48 130V138L61 151M26 143H36L44 151M131 44L139 52H148L162 66V74M152 95H166L174 103V126M151 103H162L167 108V119M148 111H156L159 114V131L151 139H139L127 151" />
      <path d="M10 77H41L54 64H66M10 96H41L54 109H66M76 45V35H99M31 42H19V49" />
      <g fill="#141711" stroke="#bc652f">
        {[
          [22, 30],
          [23, 105],
          [99, 35],
          [127, 37],
          [162, 23],
          [152, 139],
          [167, 121],
          [26, 143],
        ].map(([x, y]) => (
          <rect key={x + "," + y} x={x - 2} y={y - 2} width="4" height="4" />
        ))}
      </g>
      <g fill="#8e4321" stroke="none">
        <path d="M145 10H151V15H145ZM155 10H161V15H155ZM165 10H171V15H165ZM10 134V128H25V134Z" />
        <path fill="#be6629" d="M13 129H22V132H13Z" />
      </g>
    </g>
  )
}

type Grab = { id: number; x: number; y: number; moved: boolean }

export function Circuits({ direction, completed, onChange, paused }: Props) {
  const done = completed === stages.length
  const idea = directions[Math.max(0, direction)]
  const carrier = useRef<HTMLSpanElement>(null)
  const socket = useRef<SVGGElement>(null)
  const undo = useRef<HTMLButtonElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const hand = useRef<Grab | null>(null)
  const flight = useRef<Animation | null>(null)
  const returning = useRef(false)
  const suppress = useRef(false)
  const rewind = useRef(false)

  // Compute the contact point from the SVG instead of assuming a desktop scale.
  function contact() {
    const seat = socket.current!.getBoundingClientRect()
    const chip = carrier.current!
    const home = chip.parentElement!.getBoundingClientRect()
    const dx = seat.left + seat.width / 2 - (home.left + chip.offsetWidth / 2)
    const dy = seat.top + seat.height / 2 - (home.top + home.height / 2)
    return `translate3d(${dx}px,${dy}px,0) scale(${
      seat.width / chip.offsetWidth
    })`
  }
  function moveChip(from: string, to: string, finish: () => void) {
    const chip = carrier.current!
    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion:reduce)").matches
    ) {
      chip.style.transform = ""
      finish()
      return
    }
    const animation = chip.animate([{ transform: from }, { transform: to }], {
      duration: from === "none" ? 370 : 230,
      easing: "cubic-bezier(.2,.73,.3,1.08)",
    })
    returning.current = to === "none"
    flight.current = animation
    animation.onfinish = () => {
      chip.style.transform = ""
      flight.current = null
      finish()
    }
  }
  useEffect(() => {
    if (rewind.current && !done) {
      rewind.current = false
      if (!completed)
        carrier.current?.parentElement?.focus({ preventScroll: true })
      moveChip(contact(), "none", () => {})
    }
    return () => {
      flight.current?.cancel()
      flight.current = null
    }
  }, [completed, done])

  // A failed drop may be picked up again while the chip is springing home.
  // Leave a successful install alone until the board has registered it.
  function interruptReturn() {
    if (!returning.current || !flight.current) return
    flight.current.cancel()
    flight.current = null
    carrier.current!.style.transform = ""
  }

  function place() {
    interruptReturn()
    if (done || flight.current || hand.current) return
    moveChip(carrier.current!.style.transform || "none", contact(), () => {
      if (
        completed === stages.length - 1 &&
        document.activeElement === carrier.current?.parentElement
      ) {
        undo.current?.focus({ preventScroll: true })
      }
      onChange(completed + 1)
    })
  }

  function start(e: PointerEvent<HTMLSpanElement>) {
    if (!e.isPrimary || e.button !== 0) return
    interruptReturn()
    if (flight.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    hand.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
  }
  function inSocket(e: PointerEvent<HTMLSpanElement>) {
    const r = socket.current!.getBoundingClientRect()
    const pad = Math.max(14, r.width * 0.15)
    return (
      e.clientX >= r.left - pad &&
      e.clientX <= r.right + pad &&
      e.clientY >= r.top - pad &&
      e.clientY <= r.bottom + pad
    )
  }
  function drag(e: PointerEvent<HTMLSpanElement>) {
    const h = hand.current
    if (!h || h.id !== e.pointerId) return
    const dx = e.clientX - h.x,
      dy = e.clientY - h.y
    if (!h.moved && Math.hypot(dx, dy) < 5) return
    h.moved = true
    const over = inSocket(e)
    board.current!.dataset.aligned = String(over)
    e.currentTarget.style.transform = over
      ? contact()
      : `translate3d(${dx}px,${dy}px,0) rotate(5deg)`
  }
  function release(e: PointerEvent<HTMLSpanElement>) {
    const h = hand.current
    if (!h || h.id !== e.pointerId) return
    hand.current = null
    if (!h.moved) return
    suppress.current = true
    delete board.current!.dataset.aligned
    if (e.type === "pointerup" && inSocket(e)) place()
    else moveChip(e.currentTarget.style.transform, "none", () => {})
  }

  return (
    <div className={css.assembly} data-paused={paused}>
      <div className={css.copy}>
        <div className={css.caption}>
          <span>INT / Integer</span>
          <span>{completed} / 4</span>
          <button
            type="button"
            ref={undo}
            disabled={!completed}
            onClick={() => {
              if (flight.current || hand.current) return
              rewind.current = true
              onChange(completed - 1)
            }}
            aria-label="Remove last chip"
          >
            <Undo2 size={16} /> Undo
          </button>
        </div>
        <div className={css.description} aria-live="polite" aria-atomic="true">
          <h2>{done ? "Circuit complete." : stages[completed]}</h2>
          <p>
            {done
              ? `All four chips are in. Print your ${idea.name.toLowerCase()} plan to take the transcript, sample result and build steps with you.`
              : idea.steps[completed]}
          </p>
        </div>
        {done ? (
          <div className={css.ready}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d={novaPath} fill="currentColor" />
            </svg>
            <span>Ready to print</span>
          </div>
        ) : (
          <button
            type="button"
            className={css.install}
            aria-label={`Install chip ${completed + 1} of 4, ${
              stages[completed]
            }`}
            onPointerDown={() => {
              suppress.current = false
            }}
            onClick={(e) => {
              if (!suppress.current || e.detail === 0) place()
            }}
          >
            <span
              className={css.carrier}
              ref={carrier}
              onPointerDown={start}
              onPointerMove={drag}
              onPointerUp={release}
              onPointerCancel={release}
              onLostPointerCapture={release}
            >
              <Chip step={completed} />
            </span>
            <span className={css.instruction}>
              <b>Drag to slot {completed + 1}</b>
              <span>or tap to install</span>
            </span>
          </button>
        )}
      </div>
      <div className={css.board} ref={board}>
        <svg viewBox="0 0 360 308" aria-hidden="true" width="100%">
          <path
            d="M1 25L25 1H335L359 25V276L334 301H267V307H93V301H25L1 277Z"
            stroke="#bd642d"
            strokeWidth="2"
            fill="#1c1a10"
          />
          {[0, 1, 2, 3].map((i) => (
            <g
              key={i}
              transform={`translate(${i % 2 ? 360 : 0} ${
                i > 1 ? 302 : 0
              }) scale(${i % 2 ? -1 : 1} ${i > 1 ? -1 : 1})`}
            >
              <Copper />
            </g>
          ))}
          <g fill="none" strokeWidth="2">
            {traces.map((path, i) => (
              <g key={path} data-powered={i <= completed} className={css.bus}>
                <path d={path} />
                {i <= completed && (
                  <path d={path} className={css.current} pathLength="100" />
                )}
              </g>
            ))}
          </g>
          {sockets.map(([x, y], i) => {
            const active = i === completed
            return (
              <g key={i} transform={`translate(${x - 45} ${y - 45})`}>
                <rect width="90" height="90" fill="#101310" />
                {i < completed ? (
                  <g className={css.seated}>
                    <Chip step={i} size="90" />
                  </g>
                ) : (
                  <g
                    ref={active ? socket : null}
                    data-active={active}
                    className={css.socket}
                    onClick={active ? place : undefined}
                  >
                    <rect
                      x="0"
                      y="0"
                      width="90"
                      height="90"
                      fill="transparent"
                    />
                    <path
                      d="M13 13H77V77H13Z"
                      fill="#191910"
                      stroke="currentColor"
                      strokeWidth="1"
                    />
                    {sides.map((a) => (
                      <g key={a} transform={`rotate(${a} 45 45)`}>
                        <path
                          d="M1 10V1H10"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={active ? 3 : 1}
                        />
                        <path d={contactPad} fill="currentColor" />
                      </g>
                    ))}
                    <path
                      fill="currentColor"
                      d={numbers[i]}
                      transform="translate(33 31) scale(4)"
                    />
                  </g>
                )}
              </g>
            )
          })}
          <g
            transform="translate(164 135) scale(2)"
            className={css.star}
            data-lit={done}
          >
            <path fill="currentColor" d={novaPath} />
          </g>
          <g fill={done ? "#ffb553" : "#98501f"}>
            {Array.from({ length: 17 }, (_, i) => (
              <rect x={98 + i * 10} y={294} width={5} height={13} key={i} />
            ))}
          </g>
        </svg>
      </div>
    </div>
  )
}
