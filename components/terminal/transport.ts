import * as T from "three"
import { createDisk, slotLight } from "./drive"
import { cues, smooth, type Passage } from "./travel"

const mix = T.MathUtils.lerp
const vec = new T.Vector3()
const origin = new T.Vector3()
const rotation = new T.Quaternion()
const orientation = new T.Euler()
type Pose = {
  size: number
  angle: number
  offsetX: number
  offsetY: number
  turn: number
  tilt: number
  invite: number
}
// The layout surface stays put while the WebGL viewport expands around it.
// Relate the first and last frame to its actual bounds, including mobile.
export function transport(
  scene: T.Scene,
  canvas: HTMLCanvasElement,
  led: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
) {
  const media = new Map<number, T.Group>()
  const glow = slotLight()
  led.parent!.add(glow)
  let disk: T.Group | undefined
  let box = canvas.parentElement!.getBoundingClientRect()
  function measure() {
    box = canvas.parentElement!.getBoundingClientRect()
  }
  function align(
    camera: T.PerspectiveCamera,
    root: T.Group,
    width: number,
    height: number,
    pose: Pose,
    trip: Passage | null
  ) {
    const time = trip?.position ?? 0
    const { lift, seat, focus } = cues(time)
    const printing = trip?.route === "print"
    const pull = printing ? smooth(time, 0.01, 0.52) : lift
    const scale = Math.min(width * 0.166, height * 0.116)
    const baseTop = trip ? box.top : 0
    const baseHeight = trip ? box.height : height
    const cameraX = mix(mix(pose.offsetX, 0.5, pull), 0.5, focus) * width
    const cameraY = mix(
      mix(
        baseTop + baseHeight * pose.offsetY,
        height * (printing ? 0.5 : 0.624),
        pull
      ),
      height * 0.5,
      focus
    )
    const dist = mix(12.8, 3.85, focus)
    const angle = mix(mix(pose.angle, printing ? 0.15 : 0.39, pull), 0, focus)
    const targetY = mix(-0.05, 0.405, focus)
    const initial = mix(pose.size, scale, pull)
    // At the end the curved glass covers every pixel, even in portrait.
    const end = Math.max(width / 3.12, height / 2.05)
    const size =
      (initial * Math.pow(end / initial, focus) * (dist - 1.325 * focus)) / dist
    camera.position.set(0, Math.sin(angle) * dist, Math.cos(angle) * dist)
    camera.lookAt(0, targetY, 0)
    camera.aspect = width / height
    camera.fov = (2 * Math.atan((height * 0.5) / (dist * size)) * 180) / Math.PI
    camera.setViewOffset(
      width,
      height,
      width / 2 - cameraX,
      height / 2 - cameraY,
      width,
      height
    )
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    root.rotation.y = mix(mix(pose.turn, -0.17, pull), 0, focus)
    root.rotation.x = pose.tilt * (1 - pull)
    root.updateMatrixWorld()
    const reading = time > 0.47 && time < 0.85
    glow.material.opacity = printing
      ? 0
      : Math.max(lift, pose.invite) * (1 - seat)
    glow.visible = glow.material.opacity > 0.01
    led.material.color.setHex(
      reading && Math.floor(time * 46) % 2
        ? 0xffe998
        : time > 0.15 || pose.invite > 0.12
        ? 0xff530a
        : 0x792e12
    )
    if (disk) disk.visible = false
    if (!trip || printing || time >= 0.56) return
    if (!media.has(trip.disk)) {
      const model = createDisk(trip.disk)
      scene.add(model)
      media.set(trip.disk, model)
    }
    disk = media.get(trip.disk)!
    disk.visible = true
    const { from } = trip
    const depth = dist - 4.1
    const unit = depth / (size * dist)
    // Start on the exact CSS pixel under the pointer. Clear the front of
    // the case before moving in depth, then lower the disk along the slot.
    origin
      .set((from.x - cameraX) * unit, (cameraY - from.y) * unit, -depth)
      .applyMatrix4(camera.matrixWorld)
    const loft = smooth(time, 0, 0.214)
    const line = smooth(time, 0.158, 0.308)
    const swing = Math.sin(lift * Math.PI)
    // Preserve the release vector for the first few frames, then converge
    // on the rails. Stop applying spin before the leading edge enters.
    const impulse =
      unit *
      Math.min(width, height) *
      0.18 *
      Math.sin(Math.PI * Math.min(1, time / 0.19))
    // The ejection spring unloads while the disk is still aligned with the
    // drive. Only add wobble once the lower edge has cleared the slot.
    const returning = trip.route === "eject"
    const pop = returning ? Math.sin(Math.PI * smooth(time, 0.23, 0.47)) : 0
    const wobble = returning ? 0.16 * Math.sin(lift * 4 * Math.PI) * swing : 0
    const y = mix(3.29, 1.07, seat) + 0.36 * pop
    vec.set(0, y, 0.39).applyMatrix4(root.matrixWorld)
    disk.position.set(
      mix(origin.x, vec.x, lift) - 0.36 * swing + impulse * Math.tanh(from.vx ?? 0),
      mix(origin.y, vec.y, loft) - 0.04 * swing - impulse * Math.tanh(from.vy ?? 0),
      mix(origin.z, vec.z, line)
    )
    orientation.set(
      -0.14 * swing,
      -0.55 * swing + wobble,
      mix(-(from.angle ?? 0), -Math.PI, lift) + wobble,
      "YXZ"
    )
    rotation.setFromEuler(orientation)
    disk.quaternion
      .copy(camera.quaternion)
      .slerp(root.quaternion, lift)
      .multiply(rotation)
    disk.scale.setScalar(
      mix((from.width * unit) / 1.92, 1, lift) + 0.11 * swing
    )
  }
  return {
    align,
    measure,
    get bounds() {
      return box
    },
  }
}
