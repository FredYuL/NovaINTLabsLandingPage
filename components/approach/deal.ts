// Deal the disks out of the display when they first come into view. Animate
// the actual controls so their landing spots remain correct on reflow.
export function deal(tray: HTMLElement, screen: HTMLElement) {
  const target = screen.getBoundingClientRect()
  const fromX = target.left + target.width * 0.46
  const fromY = target.top + target.height * 0.43
  const buttons = Array.from(tray.querySelectorAll("button"))
  const positions = buttons.map((btn) => btn.getBoundingClientRect())
  const compact = innerWidth <= 760
  tray.dataset.dealing = "true"
  buttons.forEach((button, i) => {
    const { left, top, width, height } = positions[i]
    const x = fromX - left - width / 2,
      y = fromY - top - height / 2
    const tilt = (i - 1.5) * 18
    const move = (x: number, y: number) => x + "px " + y + "px"
    const flight = button.animate(
      [
        {
          translate: move(x, y),
          rotate: tilt + "deg",
          scale: ".06",
          opacity: 0,
        },
        {
          translate: move(x * 0.95 + tilt * 1.8, y * 0.91),
          rotate: tilt * 1.3 + "deg",
          scale: ".48",
          opacity: 1,
          offset: 0.12,
        },
        {
          translate: move(x * 0.65 + tilt * 2, y * (compact ? 0.45 : 0.18)),
          rotate: tilt + "deg",
          scale: ".75",
          offset: 0.39,
        },
        {
          translate: move(x * 0.15, -height * 0.06),
          rotate: -tilt * 0.2 + "deg",
          scale: "1.04",
          offset: 0.76,
        },
        { translate: move(0, 0), rotate: "0deg", scale: "1" },
      ],
      {
        duration: compact ? 490 : 615,
        delay: i * 43,
        fill: "backwards",
        easing: "cubic-bezier(.23, .58, .39, 1)",
      }
    )
    if (i === buttons.length - 1) {
      flight.oncancel = flight.onfinish = () => {
        delete tray.dataset.dealing
      }
    }
  })
}
