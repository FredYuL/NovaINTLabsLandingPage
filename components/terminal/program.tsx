import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react"
import { novaPath } from "@/lib/brand"
import { directions, sample } from "../approach/directions"
import { World } from "./world"
import { Circuits } from "./circuits"
import type { playEffect } from "./foley"

type Choice = { direction: number; variant: number; completed: number }
type Props = {
  ready: boolean
  choice: Choice
  change: (next: Choice) => void
  eject: () => void
  print: () => void
  sound: boolean
  playing: boolean
  toggleAudio: () => void
  togglePlay: () => void
  effect: (name: Parameters<typeof playEffect>[1]) => void
}

function Transcript({
  choice,
  change,
  playing,
}: Pick<Props, "choice" | "change" | "playing">) {
  const { direction, variant } = choice
  const idea = directions[direction]
  const [progress, seek] = useState(1)
  const [running, run] = useState(false)
  const playhead = useRef(1)
  const visible = progress > 0.2 ? variant : 0
  const result = sample(idea, visible)
  function position(n: number) {
    playhead.current = n
    seek(n)
  }
  function start() {
    position(playing ? 0 : 1)
    run(playing)
  }
  useEffect(() => {
    if (!running || !playing) return
    let raf = 0,
      last = performance.now()
    function tick(now: number) {
      const next = Math.min(
        1,
        playhead.current + Math.min(now - last, 90) / 1900
      )
      last = now
      position(next)
      if (next < 1) raf = requestAnimationFrame(tick)
      else run(false)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, running])
  function choose(i: number) {
    change({ ...choice, variant: i === variant ? 0 : i })
    start()
  }
  return (
    <div className="experiment">
      <div className="dialogue">
        <div className="phosphor-label">INT / Intelligence</div>
        <h2>“{idea.excerpt}”</h2>
        <p>What does Mira say next?</p>
        <div role="group" aria-label="Change the transcript">
          {[idea.addition, idea.alternative].map((line, i) => (
            <button
              key={line}
              aria-pressed={variant === i + 1}
              onClick={() => choose(i + 1)}
            >
              <span aria-hidden="true">{variant === i + 1 ? "−" : "+"}</span>
              {line}
            </button>
          ))}
        </div>
      </div>
      <div className="outcome">
        <div className="panorama">
          <World
            direction={direction}
            variant={variant}
            progress={progress}
            paused={!playing}
          />
        </div>
        <div className="playhead">
          <button
            aria-label={running && playing ? "Pause replay" : "Replay scene"}
            title={running && playing ? "Pause replay" : "Replay scene"}
            disabled={!playing}
            onClick={() => {
              if (progress >= 1) start()
              else run(!running)
            }}
          >
            {running && playing ? (
              <Pause size={17} />
            ) : progress >= 1 ? (
              <RotateCcw size={17} />
            ) : (
              <Play size={17} />
            )}
          </button>
          <input
            type="range"
            aria-label="Scrub scene"
            aria-valuetext={Math.round(progress * 100) + "%, " + result.status}
            min="0"
            max="100"
            step="1"
            value={Math.round(progress * 100)}
            style={{ "--head": progress * 100 + "%" } as React.CSSProperties}
            onPointerDown={() => run(false)}
            onChange={(event) => {
              run(false)
              position(event.target.valueAsNumber / 100)
            }}
          />
          <span aria-hidden="true">
            {progress === 1
              ? "↤ Drag"
              : String(Math.round(progress * 100)).padStart(2, "0") + "%"}
          </span>
        </div>
        <div className="interpretation" aria-live="polite" aria-atomic="true">
          <h3 key={result.status}>{result.status}</h3>
          <p>{result.output}</p>
        </div>
        <details>
          <summary>
            Why this result? <ChevronDown size={15} />
          </summary>
          <p>{result.review}</p>
        </details>
      </div>
    </div>
  )
}
export function Program(props: Props) {
  const {
    choice,
    change,
    print,
    eject,
    sound,
    playing,
    toggleAudio,
    togglePlay,
    effect,
    ready,
  } = props
  const [assembly, build] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const { direction, completed } = choice
  const idea = directions[direction]
  useEffect(() => {
    const pane = container.current
    if (!pane) return
    pane.inert = !ready
    if (ready) {
      pane.scrollTop = 0
      content.current?.focus({ preventScroll: true })
    }
  }, [assembly, ready])
  return (
    <div
      ref={container}
      className="phosphor"
      data-paused={!playing}
      data-building={assembly}
    >
      <div className="tube-layout">
        <div className="tube-top">
          <div className="program-name">
            <svg width={28} height={28} viewBox="0 0 16 16" aria-hidden="true">
              <path d={novaPath} fill="currentColor" />
            </svg>
            <span>DISK 0{direction + 1} / </span>
            {idea.name}
          </div>
          <button
            onClick={toggleAudio}
            aria-label={sound ? "Mute sound" : "Enable sound"}
          >
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button
            onClick={togglePlay}
            aria-label={playing ? "Pause motion" : "Play motion"}
          >
            {playing ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <button className="unload" onClick={eject} aria-keyshortcuts="Escape">
            <svg
              width="13"
              height="13"
              viewBox="0 0 12 12"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M0 8h12L6 1ZM0 10h12v2H0Z" />
            </svg>
            Eject
          </button>
        </div>
        <div
          className="tube-content"
          key={String(assembly)}
          tabIndex={-1}
          ref={content}
        >
          {assembly ? (
            <Circuits
              direction={direction}
              completed={completed}
              paused={!playing}
              onChange={(n) => {
                change({ ...choice, completed: n })
                effect(n === 4 ? "power" : "connect")
              }}
            />
          ) : (
            <Transcript {...props} playing={playing && ready} />
          )}
        </div>
        <div className="tube-bottom">
          {assembly ? (
            <button onClick={() => build(false)}>
              <ArrowLeft size={17} /> Transcript
            </button>
          ) : (
            <span>Scripted demo · No live AI</span>
          )}
          {assembly ? (
            <button className="tube-go" onClick={print}>
              <Printer size={18} />{" "}
              {completed === 4 ? "Print plan" : "Print draft"}
            </button>
          ) : (
            <button className="tube-go" onClick={() => build(true)}>
              Build the circuit <ArrowRight size={19} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
