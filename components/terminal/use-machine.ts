import { useEffect, useRef, useState } from "react"
import { directions } from "../approach/directions"
import { playEffect } from "./foley"
import { renderFrame, type Controls } from "./frame"

function playClick(audio: AudioContext, key: number) {
  if (audio.state === "suspended") void audio.resume()
  for (let i = 0; i < 2; i++) {
    const osc = audio.createOscillator(),
      gain = audio.createGain()
    const start = audio.currentTime + i * 0.025,
      f = i ? 408 + 64 * key : 184
    osc.type = i ? "sine" : "triangle"
    osc.frequency.value = f
    osc.frequency.exponentialRampToValueAtTime(f * 0.66, start + 0.06)
    gain.gain.setValueAtTime(0.13, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.1)
    osc.connect(gain).connect(audio.destination)
    osc.start(start)
    osc.stop(start + 0.12)
  }
}

export function useMachine(names: string[], onPress: (index: number) => void) {
  const surface = useRef<HTMLCanvasElement>(null)
  const backup = useRef<HTMLCanvasElement>(null)
  const action = useRef(onPress)
  const controls = useRef<Controls>({
    trip: null,
    project: -1,
    preview: -1,
    progress: 0,
    started: 0,
    pressTime: 0,
    pressed: -1,
    reduced: false,
    paused: false,
    direction: -1,
    variant: 0,
    completed: 0,
    over: false,
    title: directions[0].name,
    status: directions[0].initial.status,
    output: directions[0].initial.output,
  })
  const audio = useRef<AudioContext>()
  const [sound, setSound] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [lite, setLite] = useState(false)
  useEffect(() => {
    action.current = onPress
  }, [onPress])
  function click(index: number) {
    const s = controls.current
    if (audio.current && index >= 0) playClick(audio.current, index)
    s.started = performance.now()
  }
  function effect(cue: Parameters<typeof playEffect>[1]) {
    if (audio.current) playEffect(audio.current, cue)
  }
  function toggleAudio() {
    if (audio.current) {
      void audio.current.close()
      audio.current = undefined
    } else {
      audio.current = new AudioContext()
      playClick(audio.current, 2)
    }
    setSound(!!audio.current)
  }
  function togglePlay() {
    controls.current.paused = !controls.current.paused
    setPlaying(!controls.current.paused)
  }
  useEffect(() => {
    const canvas = surface.current!,
      s = controls.current
    const pref = matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      s.reduced = s.paused = pref.matches
      setPlaying(!s.paused)
    }
    apply()
    pref.addEventListener("change", apply)
    let active = true
    let clean: (() => void) | undefined
    function fallback() {
      clean?.()
      clean = undefined
      delete canvas.dataset.ready
      if (active) setLite(true)
    }
    canvas.addEventListener("webglcontextlost", fallback)
    if (
      window.WebGL2RenderingContext &&
      canvas.getContext("webgl2", {
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      })
    ) {
      import("./scene")
        .then(({ mount }) => {
          if (active) clean = mount(canvas, s, (i) => action.current(i), names)
        })
        .catch(fallback)
    } else fallback()
    return () => {
      active = false
      clean?.()
      pref.removeEventListener("change", apply)
      canvas.removeEventListener("webglcontextlost", fallback)
      void audio.current?.close()
    }
  }, [names])
  useEffect(() => {
    if (!lite) return
    const c = backup.current!.getContext("2d")!
    const s = controls.current
    let lastFrame = ""
    const draw = () => {
      if (document.hidden || s.trip?.position === 1) return
      const frame = [
        s.progress,
        s.trip?.position,
        s.project,
        s.preview,
        s.started,
        s.over,
        s.paused,
      ].join("/")
      if (s.paused && frame === lastFrame) return
      lastFrame = frame
      const now = performance.now()
      renderFrame(c, s, s.paused ? 0 : now / 1000, now)
    }
    draw()
    const timer = setInterval(draw, 50)
    return () => clearInterval(timer)
  }, [lite])
  return {
    surface,
    backup,
    controls,
    lite,
    sound,
    playing,
    effect,
    toggleAudio,
    togglePlay,
    click,
  }
}
