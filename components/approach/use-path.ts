import { useEffect, useRef, type RefObject } from "react"
import { deal } from "./deal"
import type { Controls } from "../terminal/frame"

// Use the actual text positions, including changes caused by font loading,
// the selected transcript or changes to the available screen height.
export function usePath(controls: RefObject<Controls>) {
  const root = useRef<HTMLDivElement>(null)
  const positions = useRef<number[]>([])
  const rig = useRef<HTMLDivElement>(null)
  const focusStop = useRef(-1)
  function go(
    i: number,
    keyboard = document.activeElement?.matches(":focus-visible"),
    instant = false
  ) {
    focusStop.current = keyboard ? i : -1
    window.scrollTo({
      top: positions.current[i] ?? 0,
      behavior:
        instant || controls.current!.reduced || controls.current!.paused
          ? "instant"
          : "smooth",
    })
  }
  useEffect(() => {
    const wrap = root.current!,
      desk = rig.current!,
      s = controls.current!
    const copy = Array.from(wrap.querySelectorAll<HTMLElement>("[data-stop]"))
    const trail = wrap.querySelector<SVGSVGElement>(".lead-wire")!
    const wire = trail.querySelectorAll("path")
    const nodes = trail.querySelectorAll("circle")
    const tray = wrap.querySelector<HTMLElement>(".disks")!
    const deck = tray.parentElement!
    const screen = desk.querySelector<HTMLElement>(".drop-target")!
    const plan = desk.querySelector<HTMLAnchorElement>(".printout")!
    let pending = 0,
      from = 0,
      to = 1,
      midpoint = 0
    let trayEnd = 0
    let launchAt = 0,
      armed = false
    function sync() {
      pending = 0
      const anchors = positions.current
      const y = window.scrollY
      if (y < launchAt * 0.38) armed = true
      if (y >= launchAt && armed) {
        armed = false
        if (
          !s.paused &&
          s.project < 0 &&
          s.direction < 0 &&
          y <= anchors[1] + 50
        )
          deal(tray, screen)
      }
      const last = anchors.length - 1
      let t = 0
      while (t < last && y >= anchors[t + 1]) t++
      if (t !== last)
        t += Math.max(
          0,
          (y - anchors[t]) / Math.max(1, anchors[t + 1] - anchors[t])
        )
      // The deck remains pinned for a short distance on phones. Extend
      // the disk scene over that interval instead of showing a readout
      // for a disk that the visitor hasn't selected.
      if (t >= 1 && t < 2) {
        const hold = Math.min(trayEnd, anchors[2] - 100)
        if (hold > anchors[1]) {
          t = 1 + Math.max(0, (y - hold) / (anchors[2] - hold))
        }
      }
      s.progress = s.reduced ? Math.round(t) : t
      wrap.style.setProperty("--travel", String(s.progress))
      const slip = Math.max(0, Math.min(1, (s.progress - 3.39) / 0.51))
      wrap.style.setProperty("--print", String(slip * slip * (3 - 2 * slip)))
      wrap.dataset.ready = String(slip > 0.92)
      wrap.dataset.printing = String(slip > 0)
      plan.inert = slip <= 0.92
      const stop = focusStop.current
      if (stop >= 0 && Math.abs(y - anchors[stop]) <= 2) {
        focusStop.current = -1
        const next =
          stop === last
            ? plan
            : copy[stop].querySelector<HTMLElement>("button,input")
        next?.focus({ preventScroll: true })
      }
      const orbit = Math.max(0, 1 - Math.abs(1 - s.progress))
      wrap.style.setProperty("--burst", String(orbit))
      const fraction = Math.min(
        1,
        Math.max(0, (y + midpoint - from) / (to - from))
      )
      trail.style.setProperty("--fraction", String(fraction))
      nodes.forEach((node) =>
        node.classList.toggle("lit", Number(node.dataset.y) <= y + midpoint)
      )
    }
    function measure() {
      const compact =
        getComputedStyle(desk).getPropertyValue("--compact").trim() === "1"
      const top =
        parseFloat(getComputedStyle(desk).top) +
        (compact ? desk.clientHeight : 0)
      const center = compact ? (innerHeight + top) * 0.5 : innerHeight * 0.52
      midpoint = center
      const box = wrap.getBoundingClientRect()
      const rects = copy.map((el) => el.getBoundingClientRect())
      const disks = tray.getBoundingClientRect()
      // Measure the tray in its unpinned position even if the page was
      // restored at an intermediate offset or rotated mid-swipe.
      const normalTop = copy[1]
        .querySelector("p")!
        .getBoundingClientRect().bottom
      const bottom = normalTop + deck.offsetHeight
      trayEnd = compact
        ? scrollY + rects[1].bottom - deck.offsetHeight - top
        : 0
      // Keep the beginning of long passages clear of the sticky player.
      positions.current = rects.map((r, i) =>
        i === 0
          ? 0
          : Math.min(
              document.documentElement.scrollHeight - innerHeight,
              scrollY + r.top - Math.max(top + 18, center - r.height / 2)
            )
      )
      const groupHeight = bottom - rects[1].top
      const targetTop = Math.min(
        Math.max(top + 12, center - groupHeight / 2),
        innerHeight - groupHeight - 12
      )
      positions.current[1] = Math.max(0, scrollY + rects[1].top - targetTop)
      launchAt = Math.min(
        positions.current[1] * 0.85,
        Math.max(
          positions.current[1] * 0.5,
          scrollY + normalTop + disks.height * 0.5 - innerHeight
        )
      )
      const w = trail.clientWidth
      trail.setAttribute("viewBox", `0 0 ${w} ${box.height}`)
      const points = rects.map(
        (r, i) =>
          r.top -
          box.top +
          (i === 0 || i === 4 ? Math.min(48, r.height * 0.085) : 10)
      )
      from = points[0] + box.top + scrollY
      to = points[points.length - 1] + box.top + scrollY
      const pin = w * 0.54
      let path = `M ${pin} ${points[0]}`
      points.forEach((y, i) => {
        const node = nodes[i]
        node.setAttribute("cx", String(pin))
        node.setAttribute("cy", String(y))
        node.dataset.y = String(y + box.top + scrollY)
        if (!i) return
        const prev = points[i - 1],
          mid = (prev + y) / 2
        path += ` C ${pin} ${prev + 120} ${w * 0.21} ${mid - 90} ${
          w * 0.36
        } ${mid} S ${pin} ${y - 110} ${pin} ${y}`
      })
      wire.forEach((el) => el.setAttribute("d", path))
      sync()
    }
    function scroll() {
      if (!pending) pending = requestAnimationFrame(sync)
    }
    function stopFollowing() {
      focusStop.current = -1
    }
    const observer = new ResizeObserver(measure)
    copy.forEach((node) => observer.observe(node))
    observer.observe(desk)
    observer.observe(wrap)
    addEventListener("wheel", stopFollowing, { passive: true })
    addEventListener("touchstart", stopFollowing, { passive: true })
    addEventListener("resize", measure)
    addEventListener("scroll", scroll, { passive: true })
    measure()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(pending)
      removeEventListener("wheel", stopFollowing)
      removeEventListener("touchstart", stopFollowing)
      removeEventListener("resize", measure)
      removeEventListener("scroll", scroll)
    }
  }, [controls])
  return { root, rig, go }
}
