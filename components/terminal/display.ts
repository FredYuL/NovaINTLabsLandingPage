import { drawProgram } from "./programs"

// The boot character is a pixel-scale version of the terminal itself.
export function display(
  c: CanvasRenderingContext2D,
  index: number,
  t: number,
  age: number,
  look: number,
  channel = "",
  scatter = 0
) {
  if (index >= 0) {
    drawProgram(c, index, t, age)
    return
  }
  c.fillStyle = "#101310"
  c.fillRect(0, 0, 640, 440)
  c.save()
  const amber = "#ff6015"
  const lit = "#ffae48"
  const dark = "#14130f"
  c.translate(320, 198)
  c.scale(10, 10)
  function dot(x: number, y: number, w = 1, h = 1, color = amber) {
    c.fillStyle = color
    if (!scatter) {
      c.fillRect(x, y, w, h)
      return
    }
    // Break up the actual sprite grid as the visitor approaches the tray.
    // Its coordinates seed the velocities so reverse scrolling reassembles
    // exactly the same pixels, without running a particle simulation.
    if (color === dark && scatter > 0.12) return
    c.globalAlpha = 1 - scatter * scatter
    for (let v = y; v < y + h; v++) {
      for (let u = x; u < x + w; u++) {
        const seed = u * 79 + v * 17
        const a = Math.atan2(v, u) + 0.32 * Math.sin(seed)
        const radius = scatter * (12 + 8 * Math.cos(2.1 * seed))
        const size = 1 - scatter * 0.55
        c.fillRect(
          u + radius * Math.cos(a) * 1.52,
          v + radius * Math.sin(a),
          size,
          size
        )
      }
    }
  }
  // Bob, wave, glance at the cursor and blink.
  const step = Math.sin(t * 3.5)
  const blink = (t + 1.6) % 4.9 > 4.72
  const lift = +(step > 0.2)
  const gaze = Math.round(look * 1.4)
  for (const sign of [-1, 1]) {
    const ankle = step * sign > 0.62 ? 1 : 0
    dot(sign * 5 - 1, 7, 2, 5 - ankle)
    dot(sign * 6 - 2, 11 - ankle, 4, 2)
    dot(sign * 6 - 3, 12 - ankle, 6)
  }
  c.translate(0, -lift)
  dot(-10, -9, 20, 18)
  dot(-11, -8, 22, 16)
  dot(-12, -7, 24, 14)
  dot(-9, -7, 18, 11, dark)
  dot(-10, -6, 20, 9, dark)
  dot(-8, -9, 16, 1, lit)
  dot(-12, -6, 1, 9, lit)
  dot(-7, 6, 2, 1, dark)
  dot(-4, 6, 2, 1, dark)
  dot(-1, 6, 2, 1, dark)
  dot(5, 6, 3, 1, dark)
  dot(-1, -14, 2, 5)
  dot(-2, -15, 4, 3)
  dot(-1, -15, 2, 1, lit)
  for (const sign of [-1, 1])
    dot(sign * 5 + gaze - 1, blink ? -2 : -5, 2, blink ? 1 : 4, lit)
  dot(-2 + gaze, 1, 4, 1, lit)
  dot(-3 + gaze, 0, 1, 1, lit)
  dot(2 + gaze, 0, 1, 1, lit)
  dot(-14, 2, 2, 2)
  dot(-15, 3, 2, 3)
  dot(-16, 5, 4, 3)
  dot(12, 1, 3, 2)
  dot(14, 0, 2, 2)
  const wave = Math.round(Math.sin(t * 6))
  dot(15, -3, 2, 4)
  dot(14 + wave, -6, 4, 4)
  dot(15 + wave, -7, 2, 1)
  dot(14 + wave, -6, 1, 2, lit)
  for (const [x, y] of [
    [-20, -9],
    [24, 7],
    [13, -13],
    [-24, 6],
  ]) {
    const r = Math.round(0.88 + 0.72 * Math.sin(t * 3 + x))
    dot(x - r, y, r * 2 + 1, 1, lit)
    dot(x, y - r, 1, r * 2 + 1, lit)
  }
  c.restore()
  if (scatter > 0.15) return
  c.fillStyle = lit
  c.font = 'bold 32px "IBM Plex Mono",monospace'
  c.textAlign = "center"
  c.fillText(channel ? channel.toUpperCase() : "PRESS PLAY", 320, 385)
  if (!channel && t % 1.2 < 0.85) c.fillRect(438, 381, 16, 4)
}
