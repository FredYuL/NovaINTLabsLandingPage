import * as T from "three"
import { transport } from "./transport"
import { cabinet, texture } from "./cabinet"
import { type Controls, renderFrame } from "./frame"

function desk() {
  const stage = new T.Group()
  const contact = texture(1024, 1024, (c) => {
    c.translate(-512, 512)
    c.shadowOffsetX = 1024
    for (const [x, y, w, h, blur, a] of [
      [55, -28, 485, 365, 60, 0.18],
      [92, -44, 410, 306, 26, 0.24],
      [0, 0, 416, 290, 21, 0.53],
      [0, 0, 402, 279, 6, 0.92],
    ]) {
      c.shadowBlur = blur * 2
      c.shadowColor = "rgba(37,30,19," + a + ")"
      c.beginPath()
      c.roundRect(x - w / 2, y - h / 2, w, h, 36)
      c.fill()
    }
  })
  contact.colorSpace = T.SRGBColorSpace
  const shadow = new T.Mesh(
    new T.PlaneGeometry(10, 10),
    new T.MeshBasicMaterial({
      map: contact,
      transparent: true,
      depthWrite: false,
    })
  )
  shadow.rotation.x = -Math.PI / 2
  stage.add(shadow)
  stage.position.y = -2.298
  // Flexible power lead emerging from the back panel.
  const path = new T.CatmullRomCurve3(
    [
      [0, 0.35, -1.18],
      [1.6, 0.16, -1.98],
      [2.8, 0.076, -2.29],
      [3.92, 0.076, -1.58],
      [4.2, 0.076, 0.47],
      [5.19, 0.076, 1.43],
      [7, 0.076, 1.22],
      [11, 0.076, -0.55],
    ].map(([x, y, z]) => new T.Vector3(x, y, z))
  )
  const wire = new T.Mesh(
    new T.TubeGeometry(path, 96, 0.073, 14, false),
    new T.MeshPhongMaterial({
      transparent: true,
      color: 0x252420,
      specular: 0x494641,
      shininess: 22,
    })
  )
  const wireShadow = new T.Mesh(
    wire.geometry,
    new T.MeshBasicMaterial({
      color: 0x312d21,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    })
  )
  wireShadow.position.set(0.027, 0, 0.012)
  wireShadow.scale.set(1, 0.06, 1)
  stage.add(wire, wireShadow)
  return { stage, shadow }
}

export function mount(
  canvas: HTMLCanvasElement,
  state: Controls,
  press: (key: number) => void,
  channelNames: string[]
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(34, 1, 0.2, 50)
  const light = new T.DirectionalLight(0xffffff, 2.3)
  light.position.set(-4, 8, 3)
  scene.add(light, new T.HemisphereLight(0xffffff, 0xfff2da, 1.16))
  const map = texture(640, 440, () => {})
  const picture = map.image.getContext("2d")!
  const { root, screen, buttons, driveLed } = cabinet(map)
  const carriage = transport(scene, canvas, driveLed)
  const { stage, shadow } = desk()
  scene.add(root, stage)
  let width = 0,
    height = 0
  let raf = 0,
    then = 0,
    lastDraw = -1,
    elapsed = 0,
    prevIndex = -2,
    dirty = true
  let look = 0,
    tilt = 0,
    yaw = 0,
    pitch = 0,
    turn = 0,
    twist = 0,
    invite = 0
  let active = true,
    disposed = false
  const pointer = new T.Vector2()
  const ray = new T.Raycaster()
  let down: {
    x: number
    y: number
    turn: number
    id: number
    key: number
  } | null = null
  let hovered = -1
  function hit(e: PointerEvent) {
    const r = canvas.getBoundingClientRect()
    pointer.set(
      (2 * (e.clientX - r.left)) / width - 1,
      1 - (2 * (e.clientY - r.top)) / height
    )
    ray.setFromCamera(pointer, camera)
    const first = ray.intersectObject(root)[0]
    if (first?.object === screen) return 4
    if (e.pointerType === "touch") {
      // A tap just above or below a small key should still press it. Project
      // its face onto the screen to follow camera moves and device rotation.
      let best = 25
      let target = -1
      for (let i = 0; i < buttons.length; i++) {
        const center = buttons[i].group
          .localToWorld(new T.Vector3(0, 0.015, 0.21))
          .project(camera)
        const dx = ((center.x - pointer.x) * width) / 2
        const dy = ((center.y - pointer.y) * height) / 2
        const d = Math.hypot(dx, dy)
        if (d < best && Math.abs(dx) < (i === 4 ? 22 : 16)) {
          best = d
          target = i
        }
      }
      if (target >= 0) return target
    }
    if (!first) return -1
    const i = buttons.findIndex((b) => b.group === first.object.parent)
    return i === -1 ? 5 : i
  }
  function move(e: PointerEvent) {
    if (down) {
      if (down.id !== e.pointerId) return
      turn = T.MathUtils.clamp(
        down.turn + (e.clientX - down.x) * 0.008,
        -0.69,
        0.69
      )
      dirty = true
      return
    }
    if (e.pointerType !== "mouse") return
    hovered = hit(e)
    canvas.title =
      hovered === 5
        ? "Drag to turn"
        : hovered === 4
          ? "Play"
          : hovered >= 0
            ? "Play " + channelNames[hovered]
            : ""
    canvas.style.cursor = hovered === 5 ? "grab" : hovered >= 0 ? "pointer" : ""
    look = T.MathUtils.clamp((pointer.x - 0.44) * 1.6, -1, 1)
    tilt = pointer.y
    dirty = true
  }
  function start(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    const key = hit(e)
    if (key < 0) return
    down = { x: e.clientX, y: e.clientY, turn, key, id: e.pointerId }
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor = "grabbing"
  }
  function end(e: PointerEvent) {
    if (!down || down.id !== e.pointerId) return
    if (
      e.type === "pointerup" &&
      Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8
    ) {
      const key = down.key
      if (key >= 0 && key <= 4) press(key)
    }
    down = null
    turn = 0
    canvas.style.cursor = ""
    dirty = true
  }
  function leave() {
    look = tilt = 0
    hovered = -1
    dirty = true
  }

  function render(now: number) {
    if (!active || disposed) return
    raf = requestAnimationFrame(render)
    const trip = state.trip
    const travelled = (trip?.position ?? -1) !== lastTravel
    // The live program completely covers the glass. Suspend the heavier
    // scene until the user ejects the disk or asks for a printout.
    if (trip?.position === 1 && !travelled) return
    lastTravel = trip?.position ?? -1
    const dt = Math.min(0.06, (now - then) / 1000)
    // Let the camera follow native scrolling with slight inertia. Rewind uses
    // the same path as forward travel and respects the system motion setting.
    let p = state.progress
    if (lastP >= 0 && !state.paused && Math.abs(p - lastP) > 0.001) {
      p = T.MathUtils.lerp(lastP, p, 1 - Math.exp(-21 * dt))
    }
    const reduced = state.paused
    const pressAge = (now - state.pressTime) / 1000
    const idx = state.project
    const targetInvite = state.over && !reduced ? 1 : 0
    const moving =
      Math.abs(invite - targetInvite) > 0.001 ||
      Math.abs(twist - turn) > 0.001 ||
      Math.abs(yaw - look) > 0.005 ||
      Math.abs(pitch - tilt) > 0.005
    const changing = pressAge < 0.35
    const channel = hovered >= 0 && hovered < 4 ? channelNames[hovered] : ""
    const newFrame =
      (trip?.position === 1 && travelled) ||
      (reduced && (lastP !== p || travelled)) ||
      state.preview !== lastPreview ||
      state.over !== lastOver ||
      channel !== lastChannel ||
      idx !== prevIndex ||
      state.started !== lastStarted ||
      reduced !== lastReduced
    if (!dirty && !newFrame && !travelled && !moving && lastP === p) {
      if ((!changing && reduced) || dt < 0.032) return
    }
    lastOver = state.over
    lastPreview = state.preview
    lastChannel = channel
    lastStarted = state.started
    lastReduced = reduced
    then = now
    dirty = false
    const k = 1 - Math.exp(-10 * dt)
    yaw += (look - yaw) * k
    pitch += (tilt - pitch) * k
    invite += (targetInvite - invite) * k
    twist += (turn - twist) * (state.reduced ? 1 : k)
    if (!reduced) elapsed += dt
    // Move the 3D camera at display cadence, but update the CRT texture
    // independently. This avoids re-uploading its mipmaps on every scroll.
    if (
      newFrame ||
      (now - lastDraw > (trip ? 15 : 31) && (!reduced || changing))
    ) {
      renderFrame(picture, state, elapsed, now, reduced ? 0 : yaw, channel, p)
      map.needsUpdate = true
      lastDraw = now
      prevIndex = idx
    }

    // The camera follows a continuous rail through the desk, moving closer
    // for the text-heavy experiment and leaning away to make room for paper.

    const rail = (stops: number[]) => {
      const i = Math.min(3, Math.floor(p))
      return T.MathUtils.lerp(
        stops[i],
        stops[i + 1],
        T.MathUtils.smootherstep(p - i, 0, 1)
      )
    }
    const approach = reduced || p >= 1 ? 0 : Math.sin(Math.PI * p) ** 2
    const areaHeight = trip ? carriage.bounds.height : height
    const base = mobile
      ? Math.min(width * 0.153, areaHeight * 0.157)
      : Math.min(width * 0.081, areaHeight * 0.117)
    carriage.align(
      camera,
      root,
      width,
      height,
      {
        size:
          base *
          (state.reduced
            ? 1
            : rail([1, 1.02, mobile ? 1.19 : 1.26, 1.06, 0.79])) *
          (1 + invite * 0.047 + approach * 0.14),
        angle: state.reduced
          ? 0.105
          : rail([0.252, 0.145, 0.037, 0.14, 0.23]) +
            invite * 0.235 -
            approach * 0.12,
        offsetX: mobile
          ? rail([0.5, 0.5, 0.5, 0.5, 0.68])
          : rail([0.727, 0.725, 0.737, 0.72, 0.79]),
        offsetY: mobile
          ? rail([0.451, 0.458, 0.46, 0.456, 0.45])
          : state.reduced
            ? 0.46
            : rail([0.467, 0.47, 0.46, 0.46, 0.4]),
        turn:
          (state.reduced ? 0 : rail([-0.47, -0.24, 0.035, -0.17, -0.51])) +
          twist +
          (reduced ? 0 : yaw * 0.09),
        tilt: reduced ? 0 : -pitch * 0.032 + approach * 0.045,
        invite,
      },
      trip
    )
    shadow.rotation.z = root.rotation.y
    // Keep the cord plugged in as the machine turns.
    stage.rotation.y = -root.rotation.y * 0.08
    for (let i = 0; i < buttons.length; i++) {
      const { group } = buttons[i]
      const pushing = state.pressed === i && pressAge < 0.24
      const raised = hovered === i ? 0.038 : 0
      group.position.z =
        1.52 +
        raised -
        (idx === i ? 0.054 : 0) -
        (pushing ? 0.091 * Math.sin((pressAge / 0.24) * Math.PI) : 0)
    }
    lastP = p
    renderer.render(scene, camera)
    if (!canvas.dataset.ready) canvas.dataset.ready = "true"
  }
  let lastTravel = -1,
    lastP = -1,
    lastOver = false,
    lastPreview = -1,
    lastChannel = "",
    lastStarted = 0,
    lastReduced = false
  let mobile = false
  const resize = new ResizeObserver(() => {
    mobile =
      getComputedStyle(canvas).getPropertyValue("--compact").trim() === "1"
    carriage.measure()
    width = canvas.clientWidth
    height = canvas.clientHeight
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        mobile ? 1.65 : 1.8,
        2100 / Math.max(width, height)
      )
    )
    renderer.setSize(width, height, false)
    dirty = true
  })
  const visibility = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    cancelAnimationFrame(raf)
    if (active) raf = requestAnimationFrame(render)
  })
  resize.observe(canvas)
  visibility.observe(canvas)
  canvas.addEventListener("pointerdown", start)
  canvas.addEventListener("pointermove", move)
  canvas.addEventListener("pointercancel", end)
  canvas.addEventListener("pointerup", end)
  canvas.addEventListener("pointerleave", leave)
  return () => {
    disposed = true
    cancelAnimationFrame(raf)
    resize.disconnect()
    visibility.disconnect()
    canvas.removeEventListener("pointerdown", start)
    canvas.removeEventListener("pointermove", move)
    canvas.removeEventListener("pointercancel", end)
    canvas.removeEventListener("pointerup", end)
    canvas.removeEventListener("pointerleave", leave)
    scene.traverse((mesh) => {
      if (mesh instanceof T.Mesh) {
        mesh.geometry.dispose()
        const mat = mesh.material
        mat.uniforms?.printMap?.value?.dispose()
        mat.map?.dispose()
        mat.dispose()
      }
    })
    map.dispose()
    renderer.dispose()
  }
}
