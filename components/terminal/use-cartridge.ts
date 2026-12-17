import { useEffect, useRef, useState, type RefObject } from "react"
import { cues, smooth, type Passage, type Point } from "./travel"
import type { Controls } from "./frame"
import type { playEffect } from "./foley"

type Mode = "idle" | "loading" | "playing" | "printing" | "ejecting"
type Props = {
  root: RefObject<HTMLDivElement>
  controls: { current: Controls }
  go: (index: number, keyboard?: boolean, instant?: boolean) => void
  onEjected: () => void
  effect: (name: Parameters<typeof playEffect>[1]) => void
}
export function useCartridge({ root, controls, go, onEjected, effect }: Props) {
  const [mode, setMode] = useState<Mode>("idle")
  const dialog = useRef<HTMLDialogElement>(null)
  const raf = useRef(0)
  const last = useRef(0)
  const keyboard = useRef(false)
  const engine = controls.current
  function place(index: number): Point {
    const el =
      root.current!.querySelectorAll<HTMLButtonElement>(".disks button")[index]
    const r = el.getBoundingClientRect()
    return {
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      width: el.clientWidth,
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
      setMode("playing")
      effect("boot")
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
    const duration = loading ? 2070 : trip.route === "eject" ? 1510 : 1280
    const prev = trip.position
    const amount = engine.reduced || engine.paused ? 1 : dt / duration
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
  function start() {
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
    start()
  }
  function leave(print = false) {
    const trip = engine.trip
    if (!trip || trip.route !== "load") return
    keyboard.current =
      keyboard.current || !!document.activeElement?.matches(":focus-visible")
    trip.route = print ? "print" : "eject"
    setMode(print ? "printing" : "ejecting")
    // The desk is still present behind the glass. On return the camera
    // finds the tray, or the printed result, already in its new position.
    if (trip.position >= 0.86) {
      go(print ? 4 : 1, false, true)
      if (!print) trip.from = place(trip.disk)
    }
    start()
  }
  function skip() {
    const trip = engine.trip
    if (!trip) return
    cancelAnimationFrame(raf.current)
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
  return { mode, dialog, launch, leave, skip }
}
