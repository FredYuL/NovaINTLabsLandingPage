import { forwardRef, useRef, type PointerEvent } from "react"
import { Check, Download } from "lucide-react"
import { novaPath } from "@/lib/brand"
import { directions, stages } from "./directions"

type Props = {
  title: string
  status: string
  href: string
  file: string
  bundle: boolean
  completed: number
  saved: boolean
  save: () => void
  paused: boolean
}

// The paper is also a normal download link for taps and the keyboard.
// Pulling past the perforation triggers the same link on release.
export const Ticket = forwardRef<HTMLAnchorElement, Props>(function Ticket(
  { title, status, href, file, bundle, completed, saved, save, paused },
  ref
) {
  const gesture = useRef<{ id: number; start: number; offset: number } | null>(
    null
  )
  const suppressClick = useRef(false)
  function begin(event: PointerEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || !event.isPrimary) return
    suppressClick.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { id: event.pointerId, start: event.clientY, offset: 0 }
  }
  function pull(event: PointerEvent<HTMLAnchorElement>) {
    const drag = gesture.current
    if (!drag || drag.id !== event.pointerId) return
    drag.offset = event.clientY - drag.start
    if (Math.abs(drag.offset) < 5) return
    const paper = event.currentTarget
    paper.dataset.torn = String(drag.offset > 45)
    paper.style.setProperty(
      "--pull",
      Math.max(-8, Math.min(80, drag.offset * 0.78)) + "px"
    )
  }
  function end(event: PointerEvent<HTMLAnchorElement>) {
    const drag = gesture.current
    if (!drag || drag.id !== event.pointerId) return
    gesture.current = null
    const paper = event.currentTarget
    delete paper.dataset.torn
    paper.style.removeProperty("--pull")
    suppressClick.current = Math.abs(drag.offset) >= 5
    if (event.type === "pointerup" && drag.offset > 45) paper.click()
  }
  return (
    <a
      ref={ref}
      className="printout"
      href={href}
      download={file}
      draggable={false}
      onPointerDown={begin}
      onPointerMove={pull}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      aria-label={
        bundle ? "Download all four prototype plans" : "Download prototype plan"
      }
      onClick={(event) => {
        if (suppressClick.current && event.detail !== 0) {
          event.preventDefault()
          return
        }
        save()
        if (!paused)
          event.currentTarget.animate(
            [
              { translate: "0 0", opacity: 1 },
              { translate: "0 30%", opacity: 0, offset: 0.38 },
              { translate: "0 -9%", opacity: 0, offset: 0.42 },
              { translate: "0 0", opacity: 1 },
            ],
            { duration: 520, easing: "ease-out" }
          )
      }}
    >
      <span className="stub">
        <svg width="22" height="22" viewBox="0 0 16 16">
          <path d={novaPath} />
        </svg>{" "}
        NOVAINT LABS <small>{bundle ? "4/4" : completed + "/4"}</small>
      </span>
      <strong>{title}</strong>
      <span>{status}</span>
      <span className="ticks">
        {bundle
          ? directions.map((item, i) => (
              <span key={item.name}>
                0{i + 1} {item.name}
              </span>
            ))
          : stages.map((s, i) => (
              <span key={s}>
                {i < completed ? "[x]" : "[ ]"} {s}
              </span>
            ))}
      </span>
      <span className="tear">
        {saved ? <Check size={18} /> : <Download size={18} />}
        <span>{saved ? "Save again" : "Pull or tap to save"}</span>
      </span>
    </a>
  )
})
