import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Pause,
  Play,
  Printer,
  Volume2,
  VolumeX,
} from "lucide-react"
import { novaPath } from "@/lib/brand"
import { directions } from "../approach/directions"
import { Mission } from "./mission"
import { Circuits } from "./circuits"
import type { playEffect } from "./foley"
import type { useCartridge } from "./use-cartridge"

type Choice = { direction: number; variant: number; completed: number }
type Props = {
  ready: boolean
  choice: Choice
  change: (next: Choice) => void
  explore: (variant: number) => void
  explored: number
  next: () => void
  eject: () => void
  pull: ReturnType<typeof useCartridge>["pull"]
  print: () => void
  sound: boolean
  playing: boolean
  toggleAudio: () => void
  togglePlay: () => void
  effect: (name: Parameters<typeof playEffect>[1]) => void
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
    explored,
    explore,
    next,
    pull,
  } = props
  const [assembly, build] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const { direction, completed, variant } = choice
  const idea = directions[direction]
  const all = explored === 15
  const count = directions.filter((_, i) => explored & (1 << i)).length
  useEffect(() => {
    const pane = container.current
    if (!pane) return
    pane.inert = !ready
    if (ready) content.current?.focus({ preventScroll: true })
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
          <div className="program-name" {...pull}>
            <svg width={28} height={28} viewBox="0 0 16 16" aria-hidden="true">
              <path d={novaPath} fill="currentColor" />
            </svg>
            <div>
              <div
                className="disk-meter"
                aria-label={count + " of 4 prototypes explored"}
              >
                {directions.map((item, i) => (
                  <i
                    key={item.name}
                    data-lit={!!(explored & (1 << i))}
                    data-current={direction === i}
                  />
                ))}
                <span>Disk 0{direction + 1}</span>
              </div>
              {idea.name}
            </div>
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
          <button
            className="unload"
            onClick={eject}
            aria-keyshortcuts="Escape"
            title="Eject disk"
          >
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
              paused={!playing || !ready}
              onChange={(n) => {
                change({ ...choice, completed: n })
                effect(n === 4 ? "power" : "connect")
              }}
            />
          ) : (
            <Mission
              direction={direction}
              variant={variant}
              onVariant={explore}
              paused={!playing || !ready}
              effect={effect}
            />
          )}
        </div>
        <div className="tube-bottom">
          {assembly ? (
            <>
              <button onClick={() => build(false)}>
                <ArrowLeft size={17} /> Back to app
              </button>
              <button className="tube-go" onClick={print}>
                <Printer size={18} />{" "}
                {completed === 4 ? "Print plan" : "Print draft"}
              </button>
            </>
          ) : (
            <>
              <button className="build-button" onClick={() => build(true)}>
                Build circuit
              </button>
              <span>Scripted demo · No live AI</span>
              <button className="tube-go" data-nova={all} onClick={next}>
                {all ? (
                  <>
                    <svg
                      width={18}
                      height={18}
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                    >
                      <path d={novaPath} fill="currentColor" />
                    </svg>{" "}
                    Ignite nova
                  </>
                ) : (
                  <>
                    Next disk <ArrowRight size={18} />
                  </>
                )}
              </button>
            </>
          )}
        </div>
        {!assembly && (
          <div className="tube-note">Scripted demo · No live AI</div>
        )}
      </div>
      <div
        className="pull-tab"
        {...pull}
        aria-hidden="true"
        title="Pull down to eject"
      >
        <ChevronDown size={18} />
      </div>
    </div>
  )
}
