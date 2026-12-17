import { smooth, type Passage } from "./travel"
import { directions } from "../approach/directions"
import { display } from "./display"
import { drawLab, type LabFrame } from "./lab-screen"

export type Controls = LabFrame & {
  trip: Passage | null
  project: number
  preview: number
  started: number
  pressed: number
  pressTime: number
  reduced: boolean
  paused: boolean
}

export function renderFrame(
  c: CanvasRenderingContext2D,
  s: Controls,
  t: number,
  now: number,
  look = 0,
  channel = "",
  progress = s.progress
) {
  const age = s.started ? (s.paused ? 4 : (now - s.started) / 1000) : Infinity
  if (s.trip) {
    const { route, position } = s.trip
    const fold = smooth(position, 0.68, 0.804)
    // Collapse the startup readout into a single phosphor line before the
    // lens crosses the glass. Reverse the scan when leaving a program.
    c.fillStyle = "#101310"
    c.fillRect(0, 0, 640, 440)
    if (fold < 1) {
      c.save()
      c.translate(320, 220)
      c.scale(1 - fold * 0.24, 1 - fold)
      c.translate(-320, -220)
      if (route === "print") drawLab(c, { ...s, progress: 4 }, t, age, 0)
      else
        drawLab(
          c,
          {
            ...s,
            direction: position < 0.48 ? -1 : s.trip.disk,
            over: false,
            progress: 1,
            loading: position,
            ejecting: route === "eject",
          },
          t,
          age,
          0
        )
      c.restore()
    }
    if (position > 0.759) {
      const beam =
        smooth(position, 0.759, 0.81) * (1 - smooth(position, 0.81, 0.925))
      c.fillStyle = "#ffc674"
      c.fillRect(320 - 210 * beam, 218, 420 * beam, 4)
      c.fillStyle = "#ff732631"
      c.fillRect(320 - 210 * beam, 213, 420 * beam, 14)
    }
    return
  }
  const previewing = s.preview >= 0 && s.preview !== s.direction
  if (
    s.over ||
    (s.project < 0 && previewing && Math.abs(s.progress - 1) < 0.65)
  ) {
    drawLab(
      c,
      {
        ...s,
        progress: 1,
        previewing,
        direction: s.preview,
        title: directions[s.preview]?.name ?? s.title,
      },
      t,
      age,
      look
    )
  } else if (s.project >= 0 || (channel && progress < 0.22)) {
    display(c, s.project, t, age, look, channel)
  } else {
    drawLab(c, { ...s, progress }, t, age, look)
  }
}
