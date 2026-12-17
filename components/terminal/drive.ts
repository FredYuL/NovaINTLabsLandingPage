import * as T from "three"
import { novaPath } from "@/lib/brand"
import { directions } from "../approach/directions"
import { texture } from "./cabinet"

const inks = [
  ["#373835", "#282926"],
  ["#ff571b", "#ef4912"],
  ["#377779", "#276365"],
  ["#e7ac2d", "#db9810"],
]

// Mount the light on the same moving drive as its status LED. A thin hot
// core sits just inside the throat, with a soft spill over the moulding.
export function slotLight() {
  const map = texture(128, 64, (ctx) => {
    ctx.shadowColor = "#ff4c09"
    ctx.shadowBlur = 11
    ctx.fillStyle = "#ffd78c"
    for (let n = 0; n < 3; n++) ctx.fillRect(14, 26, 100, 12)
  })
  map.colorSpace = T.SRGBColorSpace
  const light = new T.Mesh(
    new T.PlaneGeometry(2.69, 0.9),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  light.position.z = 0.025
  light.raycast = () => {}
  return light
}

// Match disk.module.css in a 100 × 100 coordinate system. The two halves
// of the artwork wrap the front label and the spindle on the reverse.
function artwork(index: number) {
  const [resin, stripe] = inks[index]
  const [first, second] = directions[index].name.split(" ")
  return texture(1024, 500, (c) => {
    c.scale(5.12, 5)
    function rect(
      x: number,
      y: number,
      w: number,
      h: number,
      r: number,
      ink: string | CanvasGradient
    ) {
      c.fillStyle = ink
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      c.fill()
    }
    for (const x of [0, 100]) {
      c.save()
      c.translate(x, 0)
      rect(0, 0, 100, 100, 0, resin)
      const shade = c.createLinearGradient(0, 0, 92, 76)
      shade.addColorStop(0, "#ffffff24")
      shade.addColorStop(0.32, "#ffffff00")
      shade.addColorStop(1, "#0002")
      rect(0, 0, 100, 100, 0, shade)
      rect(18, -3, 64, 42.5, 2.6, "#fff4")
      rect(18, -3, 64, 42, 2.6, "#0004")
      rect(19, 0, 62, 38, 2, "#0002")
      // Dark magnetic film visible through the cutout in the metal.
      const tape = c.createLinearGradient(60, 5, 76, 29)
      tape.addColorStop(0.15, "#181916")
      tape.addColorStop(0.53, "#48473f")
      tape.addColorStop(0.9, "#1d1e1c")
      rect(58, 2, 18, 32, 1, tape)
      for (const lx of [3.3, 91.2]) {
        rect(lx, 85.2, 5.5, 7.6, 1, "#fff6")
        rect(lx, 84.5, 5.5, 7.5, 1, "#0d0e0c")
      }
      rect(3.7, 86.1, 4.7, 5.6, 0.5, "#292924")
      c.restore()
    }
    c.fillStyle = "#0007"
    c.fill(new Path2D("M4 10L9 6L14 10V12L9 8L4 12ZM4 16L9 12L14 16V18L9 14L4 18Z"))
    rect(11.3, 43.6, 77.4, 52.5, 2.6, "#0006")
    const paper = c.createLinearGradient(22, 44, 62, 98)
    paper.addColorStop(0, "#fffef5")
    paper.addColorStop(1, "#ebe8da")
    rect(12, 45, 76, 50.5, 2, paper)
    rect(17, 57, 66, 0.65, 0, "#28292662")
    c.fillStyle = stripe
    c.fill(
      new Path2D(
        "M58 49H72L69.5 54.4H58ZM73.8 49H77.3L74.8 54.4H71.3ZM79.2 49H83V54.4H76.7Z"
      )
    )
    c.fillStyle = "#21221e"
    c.font = '500 7.4px "IBM Plex Mono",monospace'
    c.fillText("0" + (index + 1), 17, 54.6)
    c.font = '670 12.6px "Inter Tight Variable",Helvetica,Arial'
    c.letterSpacing = "-0.5px"
    c.fillText(first, 17, 71.8, 66)
    c.fillText(second, 17, 84, 66)
    for (const [r, color] of [
      [14, "#121313"],
      [12.5, "#ccccbf"],
      [11.7, "#aeaca5"],
    ] as const) {
      c.fillStyle = color
      c.beginPath()
      c.arc(150, 57, r, 0, Math.PI * 2)
      c.fill()
    }
    rect(148, 55, 4, 4, 0.4, "#131312")
    rect(149, 64, 6, 2, 0.4, "#131312")
  })
}

function steel() {
  return texture(256, 192, (c) => {
    c.scale(2.56, 1.92)
    const brushed = c.createLinearGradient(0, 0, 98, 21)
    for (const [position, tone] of [
      [0, "#999b98"],
      [0.26, "#e1dfd9"],
      [0.37, "#f4f3eb"],
      [0.63, "#b8b8b3"],
      [1, "#d3d4cc"],
    ] as const)
      brushed.addColorStop(position, tone)
    c.fillStyle = brushed
    c.fillRect(0, 0, 100, 100)
    c.fillStyle = "#0001"
    for (let y = 0; y < 100; y += 2.5) c.fillRect(0, y, 100, 1)
    c.translate(12, 57)
    c.scale(1.375, 1.8)
    c.fillStyle = "#363833a3"
    c.fill(new Path2D(novaPath))
  })
}

// Extrude both layers so the highlights on the shutter and shell move
// independently when the disk turns. The drive opening clears both bevels.
function plate(
  shape: T.Shape,
  map: T.CanvasTexture,
  depth: number,
  bevel: number,
  metal: boolean
) {
  const geometry = new T.ExtrudeGeometry(shape, {
    depth,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 4,
  })
  const { position, normal, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i)
    // Choose one atlas half per facet so the side walls never sample
    // across the label while the disk turns edge-on.
    const back = normal.getZ(i) > 0.01
    if (metal) uv.setXY(i, (x - 31.44) / 49.6, 1 - y / 37.82)
    else uv.setXY(i, (x + (back ? 100 : 0)) / 200, 1 - y / 100)
  }
  geometry.translate(-50, -50, -depth / 2)
  map.colorSpace = T.SRGBColorSpace
  const material = new T.MeshPhongMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: metal ? 0.22 : 0.41,
    specular: metal ? 0x979894 : 0x2c2b26,
    shininess: metal ? 22 : 42,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.scale.set(0.0192, 0.0187, 0.0192)
  mesh.rotation.x = Math.PI
  return mesh
}

export function createDisk(index: number): T.Group {
  const disk = new T.Group()
  const body = new T.Shape()
  body.moveTo(3.5, 0.5)
  body.lineTo(90.8, 0.5)
  body.lineTo(99.5, 9.2)
  body.lineTo(99.5, 22.5)
  body.lineTo(97.5, 22.5)
  body.lineTo(97.5, 30.5)
  body.lineTo(99.5, 30.5)
  body.lineTo(99.5, 96.5)
  body.quadraticCurveTo(99.5, 99.5, 96.5, 99.5)
  body.lineTo(3.5, 99.5)
  body.quadraticCurveTo(0.5, 99.5, 0.5, 96.5)
  body.lineTo(0.5, 30.5)
  body.lineTo(2.5, 30.5)
  body.lineTo(2.5, 22.5)
  body.lineTo(0.5, 22.5)
  body.lineTo(0.5, 3.5)
  body.quadraticCurveTo(0.5, 0.5, 3.5, 0.5)
  disk.add(plate(body, artwork(index), 2.5, 0.5, false))

  const shutter = new T.Shape()
  shutter.moveTo(31.6, 0.16)
  shutter.lineTo(80.88, 0.16)
  shutter.lineTo(80.88, 35.66)
  shutter.quadraticCurveTo(80.88, 37.66, 78.88, 37.66)
  shutter.lineTo(33.6, 37.66)
  shutter.quadraticCurveTo(31.6, 37.66, 31.6, 35.66)
  shutter.closePath()
  const slit = new T.Path()
  slit.moveTo(61.5, 3.2)
  slit.lineTo(61.5, 33.5)
  slit.lineTo(73.3, 33.5)
  slit.lineTo(73.3, 3.2)
  slit.closePath()
  shutter.holes.push(slit)
  disk.add(plate(shutter, steel(), 4.36, 0.16, true))
  return disk
}
