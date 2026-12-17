import * as T from "three"
import { novaPath } from "@/lib/brand"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

// Every profile traces the cabinet counterclockwise. Lofting through the profiles
// gives us a continuous moulding with an actual recess for the curved glass.
type Profile = [
  width: number,
  height: number,
  radius: number,
  z: number,
  y?: number,
  shade?: number
]
function mould(profiles: Profile[]) {
  const xyz: number[] = [],
    indices: number[] = [],
    shade: number[] = []
  const sides = 13
  const count = 4 * sides
  profiles.forEach(([w, h, r, z, y = 0, ao = 1], row) => {
    for (let i = 0; i < count; i++) {
      const corner = Math.floor(i / sides)
      const a = ((corner + (i % sides) / (sides - 1)) * Math.PI) / 2
      xyz.push(
        (w / 2 - r) * (corner === 0 || corner === 3 ? 1 : -1) + r * Math.cos(a),
        y + (h / 2 - r) * (corner < 2 ? 1 : -1) + r * Math.sin(a),
        z
      )
      shade.push(ao)
      if (row) {
        const a = (row - 1) * count + i,
          b = (row - 1) * count + ((i + 1) % count)
        indices.push(a, b, b + count, a, b + count, a + count)
      }
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute("occlusion", new T.Float32BufferAttribute(shade, 1))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function texture(
  w: number,
  h: number,
  paint: (c: CanvasRenderingContext2D) => void
) {
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext("2d")!)
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  return map
}

// Art-directed studio lighting in display space. Grain follows the moulded
// plastic in object coordinates, so the finish stays put during a turn.
function plastic(hex: number, map?: T.Texture) {
  const m = new T.ShaderMaterial({
    uniforms: {
      pigment: { value: new T.Color(hex).convertLinearToSRGB() },
      printMap: { value: map ?? null },
    },
    defines: map ? { PRINT: 1 } : {},
    transparent: !!map,
    depthWrite: !map,
    vertexShader: `
      attribute float occlusion;
      varying float shade;
      varying vec3 n,p,v;
      varying vec2 coords;
      void main(){
        shade=occlusion;
        n=normalMatrix*normal;
        p=position;
        coords=uv;
        vec4 pos=modelViewMatrix*vec4(position,1.);
        v=-pos.xyz;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader: `
      uniform vec3 pigment;
      uniform sampler2D printMap;
      varying float shade;
      varying vec3 n,p,v;
      varying vec2 coords;
      void main(){
        vec3 N=normalize(n);
        vec3 eye=normalize(v);
        vec3 R=reflect(-eye,N);
        float light=dot(N,normalize(vec3(-.65,.85,.52)));
        float falloff=.975+.033*clamp(p.y,-2.,2.);
        float spec=pow(max(0.,dot(R,normalize(vec3(-.34,.68,.77)))),9.);
        float edge=pow(1.-clamp(dot(N,eye),0.,1.),3.);
        float diffuse=.65+.25*light+.16*smoothstep(-.26,.55,light)+.04*N.y;
        vec4 base=vec4(pigment,1.);
        #ifdef PRINT
          base=texture2D(printMap,coords);
        #endif
        vec3 color=base.rgb*diffuse*falloff;
        color-=max(color-.92,0.)*.65;
        color+=.043*spec+.065*edge+.14*pow(max(0.,dot(R,normalize(vec3(.96,.28,-.92)))),12.);
        float grain=fract(52.982*fract(dot(floor(p*370.),vec3(.06711,.00584,.0328))))-.5;
        gl_FragColor=vec4((color+grain*.028)*shade,base.a);
      }`,
  })
  Object.assign(m.defaultAttributeValues, { occlusion: [1] })
  return m
}

function glass(map: T.Texture) {
  const w = 3.64,
    h = 2.54
  const pane = new T.PlaneGeometry(w, h, 48, 32)
  const pos = pane.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = (pos.getX(i) * 2) / w,
      y = (pos.getY(i) * 2) / h
    pos.setZ(i, 0.096 * (1 - x * x) * (1 - y * y))
  }
  const material = new T.ShaderMaterial({
    uniforms: { picture: { value: map } },
    vertexShader: `
      varying vec2 st;
      varying vec3 gaze;
      void main(){
        st=uv;
        vec4 pt=modelViewMatrix*vec4(position,1.);
        gaze=vec3(-pt.xyz)*mat3(modelViewMatrix);
        gl_Position=projectionMatrix*pt;
      }`,
    fragmentShader: `
      uniform sampler2D picture;
      varying vec2 st;
      varying vec3 gaze;
      void main(){
        vec2 q=st*2.-1.;
        vec2 d=abs(q)*vec2(1.43,1.)-vec2(1.43,1.)+.24;
        float edge= .24-length(max(d,vec2(0.)))-min(max(d.x,d.y),0.);
        if(edge<0.) discard;
        vec2 uv=q*(.48+.024*dot(q,q))+.5;
        vec3 phosphor=texture2D(picture,uv).rgb;
        vec3 light=texture2D(picture,uv,2.6).rgb;
        float scan=sin(uv.y*1068.)*.046;
        vec3 col=phosphor*(.97+scan)+light*.24;
        vec2 r=q-normalize(gaze).xy*.42;
        float beam=smoothstep(.35,1.6,r.y-r.x*.54);
        col+=vec3(.87,.93,1.)*(.014+.14*beam+.08*smoothstep(1.05,1.11,r.y-r.x*.54));
        col+=.06*pow(abs(q.y),6.);
        col*=.5+.5*smoothstep(0.,.13,edge);
        gl_FragColor=vec4(col,1.);
      }`,
  })
  const mesh = new T.Mesh(pane, material)
  mesh.position.set(0, 0.405, 1.327)
  return mesh
}

export function cabinet(picture: T.Texture) {
  const root = new T.Group()
  const soot = plastic(0x282824)
  const chalk = plastic(0xe8e5d9)
  const shell = plastic(0xe2dfd3)
  const foot = plastic(0x837f75)
  const vermilion = plastic(0xff551b)
  function part(
    geometry: T.BufferGeometry,
    material: T.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: T.Object3D = root
  ) {
    const mesh = new T.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  function box(
    w: number,
    h: number,
    d: number,
    r: number,
    material: T.Material,
    x: number,
    y: number,
    z: number,
    parent?: T.Object3D
  ) {
    return part(
      new RoundedBoxGeometry(w, h, d, 3, r),
      material,
      x,
      y,
      z,
      parent
    )
  }
  function decal(
    w: number,
    h: number,
    map: T.Texture,
    x: number,
    y: number,
    z: number,
    parent?: T.Object3D
  ) {
    return part(
      new T.PlaneGeometry(w, h),
      plastic(0xffffff, map),
      x,
      y,
      z,
      parent
    )
  }
  // Rear enclosure, perimeter joint, front shell and inset bezel.
  box(4.32, 4.08, 2.37, 0.24, shell, 0, 0, -0.37)
  box(4.28, 4.03, 0.22, 0.095, soot, 0, 0, 0.75)
  box(4.31, 4.07, 0.16, 0.066, foot, 0, 0, 0.738)
  part(
    mould([
      [4.24, 4, 0.23, 0.82, 0, 0.55],
      [4.36, 4.12, 0.27, 0.848, 0, 0.97],
      [4.4, 4.16, 0.29, 0.892],
      [4.4, 4.16, 0.29, 1.32],
      [4.39, 4.15, 0.285, 1.394],
      [4.35, 4.11, 0.265, 1.446],
      [4.29, 4.05, 0.24, 1.48],
      [4.21, 3.97, 0.2, 1.496],
      [4.14, 3.9, 0.165, 1.5],
      [4.07, 3.84, 0.17, 1.5],
      [3.958, 2.887, 0.403, 1.5, 0.405],
      [3.916, 2.842, 0.39, 1.493, 0.405, 0.98],
      [3.87, 2.796, 0.364, 1.466, 0.405, 0.94],
      [3.72, 2.63, 0.278, 1.308, 0.405, 0.61],
      [3.7, 2.61, 0.266, 1.294, 0.405, 0.4],
    ]),
    chalk
  )
  part(
    mould([
      [3.735, 2.64, 0.298, 1.3, 0.405],
      [3.716, 2.618, 0.286, 1.335, 0.405],
      [3.69, 2.588, 0.27, 1.348, 0.405],
      [3.615, 2.518, 0.239, 1.348, 0.405],
      [3.57, 2.476, 0.224, 1.3, 0.405],
    ]),
    soot
  )
  const screen = glass(picture)
  root.add(screen)
  box(3.68, 2.6, 0.04, 0.019, soot, 0, 0.405, 1.28)
  box(3.99, 0.16, 2.76, 0.076, soot, 0, -2.086, -0.015)
  box(4.04, 0.175, 2.81, 0.085, foot, 0, -2.164, -0.014)
  box(3.82, 0.12, 2.65, 0.055, soot, 0, -2.235, -0.01)

  // Silkscreen, recessed louvers, screws, barcode and ventilation.
  const face = texture(1536, 360, (c) => {
    c.scale(2, 2)
    c.fillStyle = "#302f2b"
    c.font = "bold 25px Helvetica,Arial"
    c.fillText("NOVAINT", 61, 33)
    c.font = "500 26px Helvetica,Arial"
    c.fillText("Labs", 181, 33)
    c.save()
    c.translate(14, 8)
    c.scale(2, 2)
    c.fillStyle = "#000"
    c.fill(new Path2D(novaPath))
    c.restore()
    c.font = "bold 20px monospace"
    c.fillText("NL–01", 673, 32)
    for (let i = 0; i < 10; i++) {
      const x = 570 + i * 19.3
      c.fillStyle = "white"
      c.beginPath()
      c.roundRect(x, 68, 10, 98, 5)
      c.fill()
      c.fillStyle = "#282821"
      c.beginPath()
      c.roundRect(x, 65, 10, 98, 5)
      c.fill()
      c.fillStyle = "#151512"
      c.beginPath()
      c.roundRect(x, 66, 8, 94, 4)
      c.fill()
    }
  })
  decal(3.94, 0.924, face, 0, -1.51, 1.504)
  const led = box(
    0.118,
    0.046,
    0.032,
    0.013,
    new T.MeshBasicMaterial({ color: 0xff5110 }),
    1.33,
    -1.17,
    1.51
  )
  box(0.17, 0.081, 0.015, 0.007, soot, 1.33, -1.17, 1.504)
  const side = texture(768, 1472, (c) => {
    for (let i = 0; i < 13; i++) {
      c.fillStyle = "#fffeef"
      c.beginPath()
      c.roundRect(92 + i * 48, 52, 24, 306, 11)
      c.fill()
      c.fillStyle = "#35342f"
      c.beginPath()
      c.roundRect(92 + i * 48, 48, 24, 306, 11)
      c.fill()
      c.fillStyle = "#141311"
      c.beginPath()
      c.roundRect(99 + i * 48, 49, 17, 304, 8)
      c.fill()
    }
    for (const x of [52, 716])
      for (const y of [435, 1400]) {
        c.fillStyle = "#fcf8ee"
        c.beginPath()
        c.arc(x, y + 3, 18, 0, 7)
        c.fill()
        c.fillStyle = "#5c5a52"
        c.beginPath()
        c.arc(x, y, 18, 0, 7)
        c.fill()
        c.fillStyle = "#393832"
        c.fillRect(x - 9, y - 2, 18, 4)
        c.fillRect(x - 2, y - 9, 4, 18)
      }
    c.fillStyle = "#aaa79e"
    c.fillRect(165, 1110, 460, 179)
    c.fillStyle = "#e6e4db"
    c.fillRect(167, 1112, 456, 175)
    c.fillStyle = "#373633"
    c.font = "bold 32px monospace"
    c.fillText("NOVAINT LABS", 190, 1159)
    c.font = "19px monospace"
    c.fillText("NL-01       REV. A", 190, 1195)
    for (let i = 0; i < 99; i++)
      c.fillRect(190 + i * 4, 1215, Math.sin(i * 92) * 1.2 + 2, 43)
  })
  decal(1.964, 3.765, side, 2.163, 0, -0.39).rotation.y = Math.PI / 2
  const top = texture(1280, 512, (c) => {
    for (let i = 0; i < 37; i++) {
      c.fillStyle = "#fffcf2"
      c.beginPath()
      c.roundRect(76 + 31 * i, 8, 15, 247, 7)
      c.fill()
      c.fillStyle = "#43413d"
      c.beginPath()
      c.roundRect(76 + 31 * i, 6, 15, 243, 7)
      c.fill()
      c.fillStyle = "#151512"
      c.beginPath()
      c.roundRect(77 + 31 * i, 20, 13, 226, 6)
      c.fill()
    }
    // Printed on the flat surface between the vents and the drive.
    c.fillStyle = "#534f43"
    c.font = 'bold 48px "IBM Plex Mono", monospace'
    c.textAlign = "center"
    c.fillText("DISK", 640, 413)
    for (const x of [535, 745]) {
      c.beginPath()
      c.moveTo(x - 17, 388)
      c.lineTo(x + 17, 388)
      c.lineTo(x, 410)
      c.fill()
    }
  })
  decal(3.86, 1.54, top, 0, 2.043, -0.51).rotation.x = -Math.PI / 2

  // A shallow moulded throat on the roof. The inner wall and the dark
  // floor occlude the disk as it passes through the top of the enclosure.
  const drive = new T.Group()
  drive.rotation.x = -Math.PI / 2
  drive.position.set(0, 2.04, 0.39)
  root.add(drive)
  part(
    mould([
      [2.37, 0.41, 0.105, -0.01, 0, 0.5],
      [2.37, 0.41, 0.105, 0.008, 0, 0.58],
      [2.34, 0.38, 0.095, 0.016, 0, 0.92],
      [2.3, 0.34, 0.084, 0.054],
      [2.26, 0.3, 0.072, 0.07],
      [2.15, 0.26, 0.061, 0.07],
      [2.13, 0.24, 0.055, 0.066, 0, 0.72],
      [2.05, 0.18, 0.036, 0.04, 0, 0.36],
      [2.05, 0.18, 0.036, 0, 0, 0.06],
    ]),
    shell,
    0,
    0,
    0,
    drive
  )
  box(2.09, 0.207, 0.012, 0.005, plastic(0x100f0c), 0, 0, 0, drive)
  box(0.215, 0.143, 0.041, 0.02, soot, 1.36, 0, 0.013, drive)
  const driveLed = new T.Mesh(
    new RoundedBoxGeometry(0.16, 0.085, 0.034, 2, 0.016),
    new T.MeshBasicMaterial({ color: 0x62260a })
  )
  driveLed.position.set(1.36, 0, 0.029)
  drive.add(driveLed)

  // Four program keys and a dedicated orange RUN key.
  box(2.74, 0.596, 0.126, 0.062, foot, -0.587, -1.647, 1.476)
  box(2.68, 0.56, 0.086, 0.042, soot, -0.587, -1.656, 1.509)
  const buttons = Array.from({ length: 5 }, (_, i) => {
    const run = i === 4
    const group = new T.Group()
    group.position.set(-1.662 + i * 0.47 + (run ? 0.162 : 0), -1.641, 1.52)
    root.add(group)
    const w = run ? 0.728 : 0.436
    const cap = part(
      mould([
        [w, 0.494, 0.054, 0, 0, 0.46],
        [w, 0.494, 0.054, 0.056, 0, 0.84],
        [w - 0.054, 0.428, 0.052, 0.172, 0.015, 0.93],
        [w - 0.065, 0.416, 0.046, 0.193, 0.015],
        [w - 0.084, 0.397, 0.04, 0.204, 0.015],
        [w - 0.116, 0.365, 0.03, 0.21, 0.015],
        [0.001, 0.001, 0.0003, 0.21, 0.015],
      ]),
      run ? vermilion : plastic(0xc1bdb1),
      0,
      0,
      0,
      group
    )
    const label = texture(256, 180, (c) => {
      c.fillStyle = "#201f1c"
      if (run) {
        c.fill(new Path2D("M93 47L93 133L173 90Z"))
      } else {
        c.font = "bold 120px monospace"
        c.textAlign = "center"
        c.fillText(String(i + 1), 128, 126)
      }
    })
    decal(0.35, 0.248, label, 0, 0.015, 0.213, group)
    return { group, cap }
  })
  return { root, screen, buttons, led, driveLed }
}
