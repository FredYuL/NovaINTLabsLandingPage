import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react"
import { cues, smooth, type Passage, type Point } from "./travel"
import type { Controls } from "./frame"
import type { playEffect } from "./foley"

type Mode = "idle" | "loading" | "playing" | "printing" | "ejecting"
type Props = {
  root: RefObject<HTMLDivElement>
  controls: { current: Controls }
  go: (index: number, keyboard?: boolean, instant?: boolean) => void
  onEjected: () => void
  onSwap: (index: number) => void
  effect: (name: Parameters<typeof playEffect>[1]) => void
}
export function useCartridge({
  root,
  controls,
  go,
  onEjected,
  onSwap,
  effect,
}: Props) {
  const [mode, setMode] = useState<Mode>("idle")
  const dialog = useRef<HTMLDialogElement>(null)
  const raf = useRef(0)
  const last = useRef(0)
  const keyboard = useRef(false)
  const queued = useRef(-1)
  const duration = useRef(0)
  const entered = useRef(false)
  const returning = useRef(false)
  const hand = useRef<{ id: number; y: number; at: number } | null>(null)
  const engine = controls.current
  function place(index: number): Point {
    const el =
      root.current!.querySelectorAll<HTMLButtonElement>(".disks button")[index]
    const r = el.getBoundingClientRect()
    const rotation = new DOMMatrix(getComputedStyle(el).transform)
    return {
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      width: el.clientWidth * Math.hypot(rotation.a, rotation.b),
      angle: Math.atan2(rotation.b, rotation.a),
    }
  }
  function paint(trip: Passage) {
    const layer = root.current!
    const time = trip.position
    const { lift, seat, focus, glass } = cues(time)
    const print = trip.route === "print"
    const pull = print ? smooth(time, 0.01, 0.52) : lift
    if (layer.dataset.lite === "true") {
      const desk = layer
        .querySelector<HTMLElement>(".instrument")!
        .getBoundingClientRect()
      const w = desk.width,
        h = window.innerHeight
      const compact = layer.clientWidth <= 760 && desk.height < h * 0.74
      const original = compact
        ? Math.min(w * 2.54, desk.height * 2.22)
        : Math.min(w * 1.215, desk.height * 1.755)
      const centered = Math.min(w * 2.2, h * 1.93)
      const projection = Math.max(w * 4.4, h * 6.1)
      const x =
        w * (compact ? (print ? 0.68 : 0.5) : print ? 0.777 : 0.727) +
        original * 0.01
      const y = desk.top + desk.height * (compact ? 0.44 : 0.47)
      const size =
        (original + (centered - original) * pull) *
        Math.pow(projection / centered, focus)
      layer.style.setProperty("--plate-size", size + "px")
      layer.style.setProperty("--plate-x", x + (w * 0.5 - x) * pull + "px")
      layer.style.setProperty(
        "--plate-y",
        y + (h * 0.63 - y) * pull + focus * (size * 0.038 - h * 0.13) + "px"
      )
    }
    layer.style.setProperty("--rise", String(pull))
    layer.style.setProperty("--iris", String(glass))
    layer.style.setProperty("--feed", String(seat))
    layer.style.setProperty("--receipt", String(1 - smooth(time, 0.01, 0.4)))
  }
  function finish(trip: Passage) {
    if (trip.route === "load") {
      entered.current = true
      setMode("playing")
      if (!returning.current) effect("boot")
      returning.current = false
      return
    }
    // A swap makes one short round trip through the physical slot. Keep
    // the dialog open so focus, the camera and the desk stay in sync.
    if (queued.current >= 0) {
      trip.disk = queued.current
      queued.current = -1
      trip.from = place(trip.disk)
      trip.route = "load"
      onSwap(trip.disk)
      setMode("loading")
      start(740)
      return
    }
    const printing = trip.route === "print"
    engine.trip = null
    setMode("idle")
    dialog.current?.close()
    if (!printing) onEjected()
    if (!keyboard.current) {
      ;(document.activeElement as HTMLElement)?.blur()
      return
    }
    // The loaded disk was hidden while it was inside the cabinet. Wait
    // until it has returned to the tray before restoring keyboard focus.
    raf.current = requestAnimationFrame(() => {
      const wrap = root.current!
      const end = printing
        ? wrap.querySelector<HTMLElement>(".printout")
        : wrap.querySelectorAll<HTMLButtonElement>(".disks button")[trip.disk]
      end?.focus({ preventScroll: true })
    })
  }
  function advance(now: number) {
    const trip = engine.trip
    if (!trip) return
    const dt = Math.min(65, Math.max(0, now - last.current))
    last.current = now
    const loading = trip.route === "load"
    const prev = trip.position
    const amount = engine.reduced || engine.paused ? 1 : dt / duration.current
    trip.position = Math.max(
      0,
      Math.min(1, prev + (loading ? amount : -amount))
    )
    if (loading) {
      if (prev < 0.39 && trip.position >= 0.39) effect("insert")
      if (prev < 0.565 && trip.position >= 0.565) effect("read")
    } else if (prev > 0.5 && trip.position <= 0.5) {
      effect(trip.route === "print" ? "print" : "eject")
    }
    paint(trip)
    if (trip.position === (loading ? 1 : 0)) finish(trip)
    else raf.current = requestAnimationFrame(advance)
  }
  function start(ms: number) {
    duration.current = ms
    cancelAnimationFrame(raf.current)
    last.current = performance.now()
    raf.current = requestAnimationFrame(advance)
  }
  function launch(disk: number, from?: Point) {
    if (engine.trip) return
    keyboard.current = !!document.activeElement?.matches(":focus-visible")
    const trip: Passage = {
      position: 0,
      disk,
      from: from ?? place(disk),
      route: "load",
    }
    engine.trip = trip
    engine.preview = -1
    // Cancel any prior smooth scroll before locking the desk under the glass.
    window.scrollTo({ top: window.scrollY, behavior: "instant" })
    paint(trip)
    setMode("loading")
    dialog.current?.showModal()
    start(entered.current ? 940 : 1820)
  }
  function leave(print = false, next = -1) {
    const trip = engine.trip
    if (!trip || trip.route !== "load") return
    keyboard.current =
      keyboard.current || !!document.activeElement?.matches(":focus-visible")
    hand.current = null
    returning.current = false
    delete dialog.current!.dataset.pull
    queued.current = next
    trip.route = print ? "print" : "eject"
    setMode(print ? "printing" : "ejecting")
    // The desk is still present behind the glass. On return the camera
    // finds the tray, or the printed result, already in its new position.
    go(print ? 4 : 1, false, true)
    if (!print) trip.from = place(trip.disk)
    start(print ? 1000 : next >= 0 ? 540 : 870)
  }

  // The top grip scrubs the same lens path as the eject key. Only commit
  // past the detent, otherwise let the glass spring back into place.
  function pullStart(e: PointerEvent<HTMLDivElement>) {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      engine.trip?.position !== 1 ||
      engine.paused ||
      engine.reduced
    )
      return
    e.currentTarget.setPointerCapture(e.pointerId)
    hand.current = { id: e.pointerId, y: e.clientY, at: e.timeStamp }
  }
  function pullMove(e: PointerEvent<HTMLDivElement>) {
    const grip = hand.current
    const trip = engine.trip
    if (!grip || grip.id !== e.pointerId || !trip) return
    const dy = Math.max(0, e.clientY - grip.y - 4)
    const fraction = Math.min(1, dy / Math.min(325, innerHeight * 0.43))
    trip.position = 1 - fraction * 0.435
    if (trip.position < 0.91)
      dialog.current!.dataset.pull = trip.position < 0.765 ? "release" : "pull"
    else delete dialog.current!.dataset.pull
    paint(trip)
  }
  function pullEnd(e: PointerEvent<HTMLDivElement>) {
    const grip = hand.current
    const trip = engine.trip
    if (!grip || grip.id !== e.pointerId || !trip) return
    hand.current = null
    delete dialog.current!.dataset.pull
    const dy = e.clientY - grip.y
    if (
      e.type === "pointerup" &&
      (trip.position < 0.765 ||
        (dy > 36 && dy / Math.max(1, e.timeStamp - grip.at) > 0.7))
    ) {
      leave()
    } else if (trip.position < 1) {
      returning.current = true
      start(810)
    }
  }
  const pull = {
    onPointerDown: pullStart,
    onPointerMove: pullMove,
    onPointerUp: pullEnd,
    onPointerCancel: pullEnd,
    onLostPointerCapture: pullEnd,
  }
  function skip() {
    const trip = engine.trip
    if (!trip) return
    cancelAnimationFrame(raf.current)
    if (queued.current >= 0) {
      trip.disk = queued.current
      queued.current = -1
      trip.route = "load"
      onSwap(trip.disk)
    }
    trip.position = trip.route === "load" ? 1 : 0
    paint(trip)
    finish(trip)
  }
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current)
    },
    []
  )
  return { mode, dialog, launch, leave, skip, pull }
}
