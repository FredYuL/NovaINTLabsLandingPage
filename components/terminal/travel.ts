// Shared cues, measured from the disk leaving the tray (0) to the camera
// reaching the phosphor (1). The same choreography runs backwards on eject.
export type Point = {
  x: number
  y: number
  width: number
  angle?: number
  vx?: number
  vy?: number
}
export type Passage = {
  disk: number
  from: Point
  position: number
  route: "load" | "eject" | "print"
}
export function smooth(x: number, a: number, b: number) {
  const p = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return p * p * (3 - 2 * p)
}
export function cues(position: number) {
  return {
    lift: smooth(position, 0, 0.29),
    seat: smooth(position, 0.335, 0.56),
    focus: smooth(position, 0.57, 0.99),
    glass: smooth(position, 0.86, 1),
  }
}
