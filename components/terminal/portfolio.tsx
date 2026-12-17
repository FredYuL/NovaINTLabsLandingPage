"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  Undo2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
  RotateCcw,
  CornerDownRight,
  MoveHorizontal,
} from "lucide-react"
import { caseStudies, solutions } from "@/lib/data"
import { Ticket } from "../approach/ticket"
import { directions, stages, buildPlan, sample } from "../approach/directions"
import { Tray } from "../approach/tray"
import { usePath } from "../approach/use-path"
import { Finale } from "./finale"
import { Program } from "./program"
import { Disk } from "../approach/disk"
import { useCartridge } from "./use-cartridge"
import type { Point } from "./travel"
import { useMachine } from "./use-machine"

const channels = [
  "Health coaching",
  "AI triage",
  "Live auctions",
  "Internal tools",
]
const ids = ["top", "inside", "intelligence", "integer", "plan"]
const initial = { direction: -1, variant: 0, completed: 0 }
export function Portfolio() {
  const [choice, update] = useState(initial)
  const [project, showProject] = useState(-1)
  const [explored, setExplored] = useState(0)
  const [finale, setFinale] = useState(false)
  const [bundle, setBundle] = useState(false)
  const [saved, setSaved] = useState(false)
  const { direction, variant, completed } = choice
  const idea = directions[Math.max(0, direction)]
  const draft = sample(idea, variant)
  const machine = useRef<HTMLDivElement>(null)
  const savedDisks = useRef(new Map<number, typeof initial>())
  const demoY = useRef(0)
  const download = useRef<HTMLAnchorElement>(null)
  const {
    controls,
    surface,
    backup,
    lite,
    playing,
    sound,
    click,
    effect,
    toggleAudio,
    togglePlay,
  } = useMachine(channels, press)
  const { root, rig, go } = usePath(controls)
  const engine = controls.current
  const { dialog, mode, launch, leave, skip, pull } = useCartridge({
    root,
    go,
    controls,
    effect,
    onEjected() {
      change(initial)
    },
    onSwap(i) {
      change(savedDisks.current.get(i) ?? { ...initial, direction: i })
    },
  })
  const active = mode !== "idle"
  const departing = mode === "ejecting" || mode === "printing"

  useEffect(() => {
    if (mode === "idle" && finale) setFinale(false)
  }, [mode, finale])

  function selectProject(n: number, write = true) {
    demoY.current = window.scrollY
    engine.preview = -1
    engine.pressed = n
    engine.pressTime = performance.now()
    engine.project = n
    click(n)
    showProject(n)
    if (write)
      history.replaceState(
        null,
        "",
        n === -1
          ? location.pathname + location.search
          : "#demo-" + caseStudies[n].slug
      )
  }

  function change(next: typeof choice) {
    if (engine.project >= 0) selectProject(-1)
    if (next.direction >= 0) savedDisks.current.set(next.direction, next)
    setBundle(false)
    setSaved(false)
    click(next.variant + next.completed)
    const item = directions[Math.max(0, next.direction)]
    const result = sample(item, next.variant)
    Object.assign(engine, {
      ...next,
      title: item.name,
      status: result.status,
      output: result.output,
    })
    update(next)
  }

  function insert(i: number, from?: Point) {
    if (engine.trip) return
    const fromPreview =
      i === 0 && direction < 0 && (variant > 0 || completed > 0)
    change(
      direction === i || fromPreview
        ? { ...choice, direction: i }
        : (savedDisks.current.get(i) ?? { ...initial, direction: i })
    )
    launch(i, from)
  }

  function nextDisk() {
    if (explored === 15) {
      setFinale(true)
      return
    }
    // Prefer an unplayed world. If only this one is left, allow another lap.
    const order = [1, 2, 3].map((n) => (direction + n) % 4)
    leave(false, order.find((i) => !(explored & (1 << i))) ?? order[0])
  }

  function press(key: number) {
    if (engine.trip) return
    if (key !== 4) {
      selectProject(key)
      return
    }
    engine.pressed = 4
    engine.pressTime = performance.now()
    if (engine.project >= 0) {
      selectProject(-1)
      return
    }
    switch (Math.round(engine.progress)) {
      case 0:
        click(key)
        go(1)
        break
      case 1:
        insert(Math.max(0, engine.preview >= 0 ? engine.preview : direction))
        break
      case 2:
        insert(Math.max(0, direction))
        break
      case 3:
        if (completed < 4) change({ ...choice, completed: completed + 1 })
        else {
          click(key)
          go(4)
        }
        break
      default:
        go(4)
        download.current?.focus({ preventScroll: true })
    }
  }
  function reset() {
    savedDisks.current.clear()
    setExplored(0)
    change(initial)
    history.replaceState(null, "", location.pathname)
    go(0)
  }
  useEffect(() => {
    function followHash() {
      const hash = location.hash.slice(1)
      const n = caseStudies.findIndex((item) => "demo-" + item.slug === hash)
      if (n >= 0) {
        selectProject(n, false)
        return
      }
      const i = hash === "directions" ? 1 : ids.indexOf(hash)
      if (engine.project >= 0) selectProject(-1, false)
      if (i >= 0) go(i)
    }
    function shortcut(e: KeyboardEvent) {
      if (engine.trip) return
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.defaultPrevented)
        return
      if (e.key === "Escape" && engine.project >= 0) selectProject(-1)
      if (
        (e.target as HTMLElement)?.closest?.(
          "input,select,textarea,[contenteditable]"
        )
      )
        return
      if (/^[1-4]$/.test(e.key)) press(Number(e.key) - 1)
    }
    function returnToLab() {
      if (
        engine.project >= 0 &&
        Math.abs(scrollY - demoY.current) > Math.max(78, innerHeight * 0.22)
      )
        selectProject(-1)
    }
    followHash()
    addEventListener("scroll", returnToLab, { passive: true })
    addEventListener("hashchange", followHash)
    addEventListener("keydown", shortcut)
    return () => {
      removeEventListener("scroll", returnToLab)
      removeEventListener("hashchange", followHash)
      removeEventListener("keydown", shortcut)
    }
  }, [])
  function showReading(i: number) {
    change({ ...choice, variant: i })
    if (Math.abs(engine.progress - 2) > 0.21) go(2)
  }
  const contact = new URLSearchParams({ service: solutions[1].title })
  if (!bundle && (direction >= 0 || variant !== 0 || completed !== 0)) {
    contact.set("prototype", String(Math.max(direction, 0)))
    contact.set("variant", String(variant))
  }
  const filename = bundle
    ? "NOVAINT-four-prototypes.txt"
    : "NOVAINT-" + idea.name.toLowerCase().replaceAll(" ", "-") + ".txt"
  const report = bundle
    ? directions
        .map((item, i) => {
          const disk = savedDisks.current.get(i)!
          return buildPlan(item, disk.variant, disk.completed)
        })
        .join("\n\n------------------------------------------------\n\n")
    : buildPlan(idea, variant, completed)
  const href = "data:text/plain;charset=utf-8," + encodeURIComponent(report)
  return (
    <div
      className="lab"
      ref={root}
      data-showcase={project >= 0}
      data-session={active ? mode : undefined}
      data-lite={lite}
    >
      <dialog
        className="cartridge"
        aria-label={
          finale ? "NOVAINT supernova" : idea.name + " interactive prototype"
        }
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault()
          if (finale && !departing) setFinale(false)
          else if (departing) skip()
          else leave()
        }}
      >
        {active && direction >= 0 && (
          <>
            {finale ? (
              <Finale
                paused={!playing}
                onReturn={() => setFinale(false)}
                onPrint={() => {
                  setBundle(true)
                  leave(true)
                }}
                effect={effect}
              />
            ) : (
              <Program
                key={direction}
                explore={(n) => {
                  change({ ...choice, variant: n })
                  if (n) setExplored((mask) => mask | (1 << direction))
                }}
                explored={explored}
                next={nextDisk}
                pull={pull}
                ready={mode === "playing"}
                choice={choice}
                change={change}
                sound={sound}
                playing={playing}
                toggleAudio={toggleAudio}
                togglePlay={togglePlay}
                effect={effect}
                eject={() => leave()}
                print={() => leave(true)}
              />
            )}
            {mode !== "playing" && (
              <button className="skip-travel" onClick={skip}>
                Skip animation <ArrowUpRight size={14} />
              </button>
            )}
          </>
        )}
      </dialog>
      <div className="instrument" ref={rig}>
        <div className="halo" aria-hidden="true" />
        <div className="drop-target" ref={machine} aria-hidden="true" />
        <canvas ref={surface} className="machine" aria-hidden="true" />
        <div className="standin">
          {lite && (
            <>
              {active && direction >= 0 && (
                <div className="backup-drive">
                  <Disk index={direction} />
                </div>
              )}
              <button
                tabIndex={-1}
                onClick={() => press(4)}
                aria-label="Run"
                className="monitor"
              >
                <canvas width={640} height={440} ref={backup} />
              </button>
              <div className="keymap">
                {[...channels, "Run"].map((name, i) => (
                  <button
                    tabIndex={-1}
                    key={i}
                    onClick={() => press(i)}
                    aria-label={name}
                  />
                ))}
              </div>
            </>
          )}
        </div>
        <div
          className="keyboard-controls"
          role="group"
          aria-label="Terminal controls"
        >
          {channels.map((title, i) => (
            <button
              key={title}
              aria-keyshortcuts={String(i + 1)}
              onClick={() => press(i)}
            >
              Play {title}
            </button>
          ))}
          <button onClick={() => press(4)}>Press the orange key</button>
        </div>
        {project >= 0 && (
          <div className="case-caption">
            <button onClick={() => press(project)} aria-label="Replay demo">
              <RotateCcw size={17} />
            </button>
            <Link href={`/work/${caseStudies[project].slug}`}>
              {channels[project]} <ArrowUpRight size={17} />
            </Link>
            <button
              onClick={() => selectProject(-1)}
              aria-label="Return to prototype"
            >
              <X size={18} />
            </button>
          </div>
        )}
        <div className="machine-tools">
          {!lite && (
            <span>
              <MoveHorizontal size={16} /> Drag to turn
            </span>
          )}
          <button
            onClick={toggleAudio}
            title={sound ? "Mute sound" : "Enable sound"}
            aria-label={sound ? "Mute sound" : "Enable sound"}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            onClick={togglePlay}
            title={playing ? "Pause motion" : "Play motion"}
            aria-label={playing ? "Pause motion" : "Play motion"}
          >
            {playing ? <Pause /> : <Play />}
          </button>
        </div>
        <Ticket
          ref={download}
          href={href}
          title={bundle ? "Lab collection" : idea.name}
          status={bundle ? "All four prototypes" : draft.status}
          bundle={bundle}
          completed={completed}
          file={filename}
          saved={saved}
          paused={!playing}
          save={() => {
            click(1)
            setSaved(true)
          }}
        />
      </div>
      <svg className="lead-wire" aria-hidden="true" preserveAspectRatio="none">
        <path pathLength="1" />
        <path pathLength="1" />
        {ids.map((id) => (
          <circle key={id} r="4" />
        ))}
      </svg>
      <div className="narrative">
        <div className="greeting" data-stop="">
          <h1>
            AI apps
            <br />
            with a pulse<span>.</span>
          </h1>
          <p>
            We’re NOVAINT Labs. We build AI apps from scratch. Load a disk and
            see what we made from one messy meeting.
          </p>
          <div className="action-line">
            <button className="orange" onClick={() => go(1)}>
              Try the lab <ArrowDown size={18} />
            </button>
            <Link href="/work">
              Selected work <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="channel-hint">
            Press 1–4 on the terminal to see our work.
          </div>
        </div>

        <div data-stop="" className="ideas">
          <div className="nova-label">
            <span className="wordmark">
              <b>NOVA</b>INT / Supernova
            </span>
            <span className="nova-progress" aria-live="polite">
              {directions.filter((_, i) => explored & (1 << i)).length} / 4
              explored
            </span>
          </div>
          <h2>“Nobody reads our meeting notes.”</h2>
          <p>
            One complaint sparked four AI prototypes. Play all four to ignite a
            supernova.
          </p>
          <div className="disk-deck">
            <Tray
              machine={machine}
              controls={controls}
              loaded={direction}
              explored={explored}
              insert={insert}
            />
          </div>
        </div>

        <div data-stop="" className="conversation">
          <span className="wordmark">
            NOVA<b>INT</b> / Intelligence
          </span>
          <h2>
            What if Mira adds<span>…</span>
          </h2>
          <p>
            Preview the {idea.name.toLowerCase()}. One extra sentence can change
            what the app should do.
          </p>
          <blockquote>“{idea.excerpt}”</blockquote>
          <div
            className="phrases"
            role="group"
            aria-label="What Mira says next"
          >
            {[idea.addition, idea.alternative].map((add, i) => (
              <button
                key={add}
                aria-pressed={variant === i + 1}
                onClick={() => showReading(variant === i + 1 ? 0 : i + 1)}
              >
                <span aria-hidden="true">{variant === i + 1 ? "−" : "+"}</span>
                {add}
              </button>
            ))}
          </div>
          <div className="observation" aria-live="polite">
            <span className="sr-only">
              {draft.status}. {draft.output}
            </span>
            <span key={draft.status}>{draft.review}</span>
          </div>
          <div className="sample-caption">
            Scripted prototype · No live model
          </div>
          <div className="lab-links">
            <button
              className="onward"
              onClick={() => insert(Math.max(direction, 0))}
            >
              Play {idea.name.toLowerCase()} <CornerDownRight size={16} />
            </button>
            <button className="onward" onClick={() => go(1)}>
              <Undo2 size={16} /> Swap disk
            </button>
          </div>
        </div>

        <div data-stop="" className="assembly">
          <span className="wordmark">
            NOVA<b>INT</b> / Integer
          </span>
          <h2>
            Build it up
            <br />
            from zero<span>.</span>
          </h2>
          <p>
            INT also stands for integer. Move the slider one step at a time to
            see how we’d build your {idea.name.toLowerCase()}.
          </p>
          <div
            className="fader"
            style={
              { "--progress": completed * 25 + "%" } as React.CSSProperties
            }
          >
            <input
              type="range"
              aria-label="Build progress"
              aria-valuetext={
                completed === 0 ? "Starting point" : stages[completed - 1]
              }
              value={completed}
              min="0"
              max="4"
              step="1"
              onChange={(e) => {
                change({ ...choice, completed: e.target.valueAsNumber })
                if (Math.abs(engine.progress - 3) > 0.27) go(3)
              }}
            />
            <div aria-hidden="true">
              {[0, 1, 2, 3, 4].map((n) => (
                <span key={n} data-lit={n <= completed}>
                  {n}
                </span>
              ))}
            </div>
          </div>
          <div className="milestone" key={completed} aria-live="polite">
            <h3>
              {completed ? stages[completed - 1] : "Start with a question"}
            </h3>
            <p>
              {completed
                ? idea.steps[completed - 1]
                : "What should someone know or do after reading this meeting? The answer determines what your app will need to get right."}
            </p>
          </div>
          <button className="onward" onClick={(e) => go(4, e.detail === 0)}>
            Print my plan <CornerDownRight size={16} />
          </button>
        </div>

        <div data-stop="" className="invitation">
          <h2>
            Your idea
            <br />
            goes here<span>.</span>
          </h2>
          <p>
            {bundle
              ? "Pull the receipt to keep all four prototypes, your choices and the steps to build each app."
              : `Pull the receipt for your ${idea.name.toLowerCase()} plan. It includes the transcript, result and all four build steps.`}{" "}
            Have a problem you’d like us to tackle?
          </p>
          <div className="action-line">
            <Link className="orange" href={`/contact?${contact}`}>
              Talk to the team <ArrowUpRight size={18} />
            </Link>
            <button onClick={reset}>
              Start over <ArrowUp size={16} />
            </button>
          </div>
          <a className="mail" href="mailto:contact@novaintlabs.com">
            contact@novaintlabs.com
          </a>
        </div>
      </div>
    </div>
  )
}
