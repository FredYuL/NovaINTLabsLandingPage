"use client"

import { useEffect, useRef } from "react"

type WorldProps = {
  direction: number
  variant: number
  take: number
  preview: number
  paused: boolean
}

const width = 200,
  height = 80
const palette = [
  "#101310",
  "#241b15",
  "#432318",
  "#73301a",
  "#b84318",
  "#ff631b",
  "#ff9832",
  "#ffbc59",
  "#ffe7ad",
  "#ff3624",
]
const { sin, cos, PI, round, abs } = Math
const clamp = (v: number) => Math.max(0, Math.min(1, v))
function ease(v: number) {
  const q = clamp(v)
  return q * q * (3 - 2 * q)
}

// Integer scanlines keep the stars, silhouettes and motion sharp at any CSS size.
function tools(c: CanvasRenderingContext2D, t: number) {
  function box(x: number, y: number, w: number, h: number, ink: number) {
    c.fillStyle = palette[ink]
    c.fillRect(round(x), round(y), round(w), round(h))
  }
  function dot(x: number, y: number, ink: number) {
    box(x, y, 1, 1, ink)
  }
  function line(x: number, y: number, u: number, v: number, ink: number) {
    const n = Math.max(1, Math.ceil(Math.max(abs(u - x), abs(v - y))))
    for (let i = 0; i <= n; i++)
      dot(x + ((u - x) * i) / n, y + ((v - y) * i) / n, ink)
  }
  function circle(x: number, y: number, r: number, ink: number) {
    for (let i = -r; i <= r; i++) {
      const dx = round(Math.sqrt(r * r - i * i))
      box(x - dx, y + i, 2 * dx + 1, 1, ink)
    }
  }
  function spark(x: number, y: number, n: number, ink: number) {
    box(x - n, y, n * 2 + 1, 1, ink)
    box(x, y - n, 1, n * 2 + 1, ink)
    dot(x, y, 8)
  }
  function check(x: number, y: number) {
    for (let i = -7; i <= 7; i++) box(x + i, y + 4 - abs(i + 3), 2, 4, 8)
  }
  function stars(dy = 0) {
    for (let i = 0; i < 65; i++) {
      const x = (139 * i + 23 * i * i) % width,
        y = (((11 * i * i + i * 33 + 9) % 57) + dy) % 59
      const pulse = sin(t * 2 + i * 1.3)
      if (i % 10 === 0) spark(x, y, pulse > 0.56 ? 2 : 1, 6)
      else dot(x, y, 2 + round(1.7 * (1 + pulse)))
    }
  }
  function skyline(base: number) {
    for (let i = 0; i < 35; i++) {
      const x = i * 6,
        y = base - ((i * 23 + i * i * 3) % 19)
      box(x, y, 5, 21, 1)
      box(x, y, 5, 1, 3)
      if (i % 3 === 0) box(x + 2, y - (i % 7), 1, 7, 2)
      for (let j = 0; j < 5; j++)
        if ((i + 3 * j) % 4)
          box(x + 1, y + 3 + j * 3, 2, 1, (j + i) % 7 === 0 ? 6 : 2)
    }
    box(0, base, width, 15, 0)
  }
  return { box, dot, line, circle, spark, check, stars, skyline, t }
}
type Brush = ReturnType<typeof tools>

// One decision can keep a rocket on its pad or send it into orbit.
function launch(b: Brush, state: number, q: number) {
  const { box, dot, line, circle, spark, stars, t } = b
  const burn = state === 2 ? q : 0,
    hold = state === 1 ? q : 0
  const lift = ease((burn - 0.15) / 0.85)
  stars(lift * 22 + lift * ((t * 7) % 59))
  if (lift > 0.5)
    for (let i = 0; i < 11; i++) {
      const x = (i * 67 + 13) % 200
      if (abs(x - 98) > 16)
        box(x, ((i * 23 + t * 24) % 60) - 5, 1, 3 + (i % 3), 3 + (i % 3))
    }

  // Distant striped planet and its tilted rings.
  const moon = 26 + round(lift * 16)
  for (let i = -31; i <= 31; i++) {
    dot(156 + i, moon - i * 0.31 - Math.sqrt(31 ** 2 - i * i) * 0.17, 4)
  }
  circle(156, moon, 17, 6)
  circle(153, moon + 2, 16, 3)
  for (let y = -14; y <= 14; y++) {
    const dx = round(Math.sqrt(15 ** 2 - y * y))
    box(154 - dx, moon + y, dx * 2 + 1, 1, [2, 3, 3, 4, 3, 2, 2][(y + 14) % 7])
  }
  for (let i = -31; i <= 31; i++) {
    const y = moon - i * 0.31 + Math.sqrt(31 ** 2 - i * i) * 0.17
    box(156 + i, y, 1, 2, 7)
    dot(156 + i, y + 2, 4)
  }
  spark(178, moon - 4, 2, 8)

  const floor = round(lift * 18)
  for (let x = 0; x < width; x += 2) {
    const y = round(
      floor + 56 + 6 * sin(0.091 * x) + 4 * sin(0.22 * x) + 1.5 * sin(x)
    )
    box(x, y, 2, 25, 2)
    box(x, y, 2, 1, 3)
  }
  for (let i = 0; i < 21; i++) {
    const y = 62 + floor - ((i * 11) % 9)
    box(i * 10, y, 9, 20, 1)
    box(i * 10 + 2, y + 2, 5, 1, i % 4 ? 3 : 5)
  }
  for (const x of [30, 144, 183]) {
    const y = floor + 34 + (x % 13)
    box(x, y, 1, 28, 4)
    box(x - 3, y + 6, 7, 2, 3)
    line(x, y + 8, x - 7, y + 28, 2)
    line(x, y + 8, x + 7, y + 28, 2)
    spark(x, y, sin(t * 4 + x) > 0.68 ? 2 : 0, 5)
  }
  box(0, 69 + floor, 200, 12, 0)
  box(40, 65 + floor, 102, 5, 2)
  box(47, 65 + floor, 88, 1, 5)
  for (let i = 0; i < 12; i++) box(54 + i * 7, 67 + floor, 3, 1, 7)

  // Service tower and retractable arms.
  const tower = 13 + round(ease(burn) * 31)
  box(65, tower, 13, 54, 0)
  for (let y = tower; y < tower + 50; y += 10) {
    line(66, y, 77, y + 10, 4)
    line(77, y, 66, y + 10, 3)
    box(63, y, 17, 2, 4)
    box(63, y, 17, 1, 6)
  }
  box(65, tower, 2, 52, 3)
  box(76, tower, 2, 52, 5)
  box(68, tower - 8, 1, 8, 5)
  spark(68, tower - 8, sin(t * 4) > 0.3 ? 2 : 1, 6)
  for (const y of [8, 28]) {
    box(74, tower + y, 18 * (1 - ease(burn * 4)), 4, 4)
    box(74, tower + y, 18 * (1 - ease(burn * 4)), 1, 7)
  }

  const top = 16 - round(lift * 11)
  if (burn > 0) {
    // Exhaust reaches the deck first. Dust then rolls away from the plume.
    for (let i = -15; i <= 15; i++) {
      const r = round((6 + 3 * sin(i * 7 + t * 2)) * ease(burn * 4))
      const x = 98 + i * 3
      const y = 72 + abs(i) * 0.4 - lift * 8 + 2 * sin(i * 1.5 + t * 6)
      circle(x, y, r, 5)
      circle(x, y + 2, r, i % 3 ? 3 : 4)
    }
    for (let i = -6; i <= 6; i++) {
      const len =
        (10 + lift * 19 - abs(i) * 2 + sin(t * 27 + i) * 3) * ease(burn * 5)
      box(
        98 + i,
        top + 44,
        1,
        Math.max(0, len),
        abs(i) > 4 ? 5 : abs(i) > 2 ? 7 : 8
      )
    }
  }
  // The same rocket in all three readings.
  for (let i = -14; i <= 14; i++) {
    const x = 98 + i,
      d = abs(i)
    if (d > 7) {
      box(x, top + 21 + d * 1.4, 1, 23 - d, i < 0 ? 5 : 4)
      dot(x, top + 21 + d * 1.4, 7)
    } else {
      const head = round((d / 7) ** 1.5 * 13)
      box(x, top + head, 1, 42 - head, i < -4 ? 7 : i > 4 ? 6 : 8)
      box(x, top + head, 1, 13 - head, i < -4 ? 6 : i > 4 ? 4 : 5)
    }
  }
  circle(98, top + 23, 6, 4)
  circle(98, top + 23, 5, 0)
  circle(98, top + 23, 3, 5)
  box(96, top + 21, 3, 2, 8)
  box(92, top + 18, 1, 16, 7)
  box(91, top + 36, 15, 4, 5)
  box(92, top + 36, 2, 4, 6)
  for (const x of [85, 110]) box(x, top + 40, 2, 5, 6)
  box(93, top + 42, 11, 3, 3)
  box(92, top + 45, 13, 2, 6)
  if (hold) {
    const y = round(65 - ease(hold) * 20)
    const w = round(35 * ease(hold * 2))
    box(98 - w, y - 3, w * 2, 7, 0)
    for (let i = 0; i < w * 2 - 5; i += 7)
      for (let j = -2; j <= 2; j++) box(100 - w + i - j, y + j, 4, 1, 6)
    circle(98, y, 11, 5)
    circle(98, y, 9, 0)
    for (const x of [93, 100]) box(x, y - 5, 4, 11, 8)
  }
}

// The workcell lights up only after ownership has been established.
function factory(b: Brush, state: number, q: number) {
  const { box, dot, line, circle, spark, check, t } = b
  for (let i = 0; i < 8; i++) {
    const x = i * 26
    box(x, 12, 24, 45, 1)
    for (let j = 0; j < 6; j++) box(x + 2, 16 + j * 3, 20, 1, 2)
    box(x + 3, 40, 7, 12, 2)
    dot(x + 5, 42, i % 2 ? 4 : 7)
  }
  for (let i = 0; i < 200; i++) {
    const y = 4 + abs(sin(i * 0.049)) * 11
    dot(i, y, 3)
    dot(i, y + 3, 2)
  }
  for (const x of [7, 160]) {
    box(x + 10, 0, 1, 10, 4)
    box(x, 9, 23, 5, 3)
    box(x + 2, 13, 19, 2, 7)
    box(x + 5, 15, 13, 1, 4)
  }
  box(0, 62, 200, 15, 2)
  box(0, 62, 200, 2, 6)
  box(0, 76, 200, 2, 4)
  const arrival = state ? q : 0
  const belt = round(21 * arrival)
  for (let i = -1; i < 11; i++) {
    const x = i * 21 + belt
    circle(x, 70, 5, 0)
    circle(x, 70, 3, 3)
    dot(x + sin(q * PI * 2) * 2, 70 + cos(q * PI * 2) * 2, 6)
    box(x + 9, 62, 3, 2, 2)
  }
  for (const x of [-15, 15, 158, 188]) {
    box(x + belt, 47, 21, 15, 3)
    box(x + belt, 47, 21, 2, 5)
    box(x + belt + 9, 47, 4, 6, 6)
    box(x + belt + 2, 56, 6, 3, 2)
  }
  // A monitor-faced QA robot with a geared, articulated arm.
  const x = 46 + round(ease(arrival) * 21)
  const y = 14 + round(1.4 * sin(t * 3))
  box(x - 13, 45, 26, 17, 4)
  box(x - 9, 48, 18, 10, 0)
  for (let i = 0; i < 4; i++) box(x - 7 + i * 4, 51, 2, 4, state ? 6 : 3)
  box(x, y - 9, 2, 10, 6)
  circle(x + 1, y - 9, 3, state ? 7 : 4)
  for (const side of [-1, 1]) {
    const u = x + side * 19
    box(u - 3, y + 9, 6, 13, 4)
    box(u - 3, y + 10, 6, 4, 6)
  }
  box(x - 15, y, 31, 33, 5)
  box(x - 18, y + 3, 37, 27, 5)
  box(x - 15, y, 30, 2, 7)
  box(x - 18, y + 3, 2, 22, 6)
  box(x - 14, y + 5, 29, 20, 0)
  for (const side of [-1, 1]) {
    const u = x + side * 6 + (state ? 0 : round(sin(t * 3) * 3))
    if (state === 2) {
      box(u - 1, y + 10, 4, 2, 7)
      box(u - 2, y + 12, 2, 2, 7)
      box(u + 2, y + 12, 2, 2, 7)
    } else box(u, y + 10, 3, !state || sin(t * 2) > 0.96 ? 2 : 7, state ? 7 : 4)
  }
  box(x - 3, y + 20, 9, 2, state ? 7 : 4)
  box(x + 8, y + 27, 4, 2, 8)
  box(x - 17, 49, 5, 10, 5)
  box(x - 19, 49, 5, 8, 6)
  box(x - 20, 56, 7, 3, 4)
  box(x - 22, 59, 4, 3, 7)
  box(x - 15, 59, 4, 3, 7)
  const elbowY = 46 - round(18 * ease(arrival) + (1 - arrival) * 3 * sin(t * 2))
  for (let j = -2; j <= 2; j++)
    line(x + 10 + j, 53, x + 23 + j, elbowY, j === -2 ? 6 : 5)
  circle(x + 10, 53, 4, 3)
  circle(x + 10, 53, 2, 7)
  box(x + 23, elbowY - 2, 12, 5, 5)
  circle(x + 23, elbowY, 5, 4)
  circle(x + 23, elbowY, 2, 7)
  box(x + 29, elbowY - 2, 2, 5, 3)
  box(x + 34, elbowY - 4, 2, 9, 8)
  box(x + 36, elbowY - 4, 2, 2, 8)
  box(x + 36, elbowY + 3, 2, 2, 8)
  // A test cartridge sits at the inspection gate.
  box(102, 18, 45, 44, 3)
  box(99, 21, 51, 38, 5)
  box(102, 19, 45, 3, 7)
  box(103, 24, 43, 31, 0)
  for (let j = 0; j < 7; j++) box(105 + j * 6, 58, 3, 3, 7)
  if (!state || arrival < 0.46) {
    const float = round(sin(t * 4) * 2)
    box(119, 30 + float, 11, 3, 7)
    box(116, 33 + float, 4, 5, 7)
    box(129, 33 + float, 4, 7, 7)
    box(123, 39 + float, 8, 3, 7)
    box(123, 42 + float, 4, 3, 7)
    box(123, 48 + float, 4, 3, 7)
  } else if (state === 1) {
    for (let i = -4; i <= 4; i++) {
      const h = round(2 + abs(sin(t * 5 + i * 0.67)) * (12 - abs(i) * 2))
      box(123 + i * 4, 40 - h, 3, h * 2, i % 2 ? 7 : 5)
    }
  } else {
    check(124, 39)
    for (let i = 0; i < 8; i++) {
      const r = 28 + sin(i + t * 3) * 4
      const a = (i * PI) / 4
      spark(125 + r * cos(a), 38 + r * sin(a), 1 + (i % 2), 7)
    }
  }
}

// The chosen memo slides into the envelope, seals and flies to the demo inbox.
function post(b: Brush, state: number, q: number) {
  const { box, dot, line, circle, spark, check, stars, skyline, t } = b
  stars()
  for (let i = 0; i < 10; i++) {
    const x = ((i * 37 + 2 * t) % 220) - 20
    const y = 32 - ((i * 13) % 7) * 3
    box(x, y, 18, 2, 2)
    box(x + 5, y - 2, 11, 2, 2)
  }
  skyline(75)
  for (let i = 0; i < 24; i++) {
    const x = 9 + i * 8
    box(x, round(46 - 26 * sin((x / 200) * PI)), 4, 1, 3)
  }
  // Street postbox, opening, raised flag and a second small letter in transit.
  box(162, 47, 6, 27, 3)
  box(162, 47, 2, 27, 5)
  circle(155, 40, 10, 4)
  circle(173, 40, 10, 4)
  box(155, 30, 18, 20, 4)
  box(145, 40, 39, 10, 4)
  box(155, 30, 19, 2, 6)
  circle(155, 40, 8, 0)
  box(147, 40, 17, 9, 0)
  box(149, 39, 13, 2, 6)
  const flag = round(state ? 10 * (1 - ease((q - 0.83) * 6)) : 10)
  box(171, 19 + flag, 2, 24 - flag, 8)
  box(172, 19 + flag, 10, 6, 5)
  circle(172, 41, 2, 7)
  const fold = state ? ease((q - 0.24) / 0.32) : 0
  const fly = state ? ease((q - 0.56) / 0.37) : 0
  if (fly > 0) {
    const x = 93 + 62 * fly
    const y = 51 - 11 * fly - 28 * sin(fly * PI)
    const r = round(38 * (1 - fly) ** 2 + 5 * fly)
    const h = round(r * 0.52)
    box(x - r, y - h, 2 * r, h * 2, 5)
    for (let i = -r; i <= r; i++) {
      const flap = round(h - Math.abs(i) * 0.5)
      box(x + i, y - h, 1, flap, 6)
      dot(x + i, y - h + flap, 8)
    }
    if (fly < 1) {
      for (let j = 0; j < 3; j++)
        box(x - r - 14, y - 4 + j * 4, 10 - (j % 2) * 4, 1, j === 1 ? 7 : 5)
    } else {
      circle(91, 36, 22, 5)
      circle(91, 36, 19, 0)
      check(91, 36)
      for (let i = 0; i < 10; i++) {
        const theta = (i * PI) / 5
        const radius = 27 + 4 * sin(t * 3 + i)
        spark(
          91 + radius * cos(theta),
          36 + radius * sin(theta),
          1 + (i % 2),
          7
        )
      }
    }
    return
  }
  const y = round(2 * sin(t * 2)),
    x = 93
  const meeting = state === 2
  for (let i = -38; i <= 38; i++) {
    const top = 32 - round((38 - abs(i)) * 0.74 * (1 - fold)) + y
    box(x + i, top, 1, 60 - top, abs(i) > 35 ? 7 : 4)
    dot(x + i, top, 7)
  }
  const paper = round(y + (meeting ? 8 : 12) + fold * 39)
  if (paper < 32 + y) {
    box(x - 29, paper - 2, 58, 63 + y - paper, 2)
    box(x - 27, paper, 54, 60 + y - paper, 8)
    if (meeting) {
      box(x - 27, paper, 54, 12, 5)
      for (let j = -1; j <= 1; j++) box(x + j * 18 - 2, paper - 5, 4, 10, 3)
      for (let i = 0; i < 15; i++)
        box(x - 23 + (i % 5) * 10, paper + 15 + Math.floor(i / 5) * 7, 6, 4, 7)
      circle(x, paper + 24, 12, 0)
      check(x, paper + 23)
    } else {
      box(x - 21, paper + 6, 12, 4, 4)
      box(x + 13, paper + 5, 9, 9, 5)
      if (state === 1) {
        circle(x + 17, paper + 4, 3, 3)
        circle(x + 17, paper + 4, 1, 8)
        box(x + 13, paper + 5, 9, 8, 5)
        box(x + 17, paper + 7, 1, 4, 2)
      }
      for (let i = 0; i < 4; i++) {
        const length = [29, 42, 31, 14][i]
        box(x - 21, paper + 15 + i * 6, length, 2, 3)
        if (i === 3) box(x - 5, paper + 32, 2, 4, sin(t * 5) < 0 ? 3 : 7)
      }
    }
  }
  // Envelope corners overlap each other.
  for (let i = -38; i <= 38; i++) {
    const dy = round(abs(i) * 0.72),
      seam = 59 - dy + y
    box(x + i, seam, 1, 11 + dy, i < 0 ? 6 : 5)
    dot(x + i, seam, 7)
    const bottom = 47 + round(abs(i) * 0.53) + y
    box(x + i, bottom, 1, 71 + y - bottom, 5)
    dot(x + i, bottom, 7)
  }
  box(x - 38, 71 + y, 77, 2, 4)
  if (fold) {
    for (let i = -38; i <= 38; i++) {
      const dy = round((38 - abs(i)) * 0.71 * fold)
      box(x + i, 32 + y, 1, dy, 6)
      dot(x + i, 32 + dy + y, 7)
    }
  }
  spark(48, 25 + y, 2, 7)
  spark(138, 54 - y, 2, 6)
}

// Traffic slows at the broken link. The backup path leaves that fault visible.
function network(b: Brush, state: number, q: number) {
  const { box, dot, line, circle, spark, check, stars, skyline, t } = b
  stars()
  skyline(59)
  for (let i = 0; i < 56; i++) {
    const y = 60 + ((i * 11) % 20)
    box(((31 * i + t * 6) % 207) - 7, y, 2 + (i % 8), 1, 1 + (i % 3))
  }
  const alert = state === 1,
    backup = state === 2
  const lit = alert ? 9 : 6
  for (const side of [-1, 1]) {
    const x = 100 + side * 69
    // Suspended data highway.
    for (let j = -31; j <= 25; j++) {
      const y = round(10 + abs(j) - (j * j) / 60)
      const u = x - j * side
      if (j % 6 === 0) box(u, y, 1, 38 - y, 3)
      box(u, y, 1, 2, 4)
    }
    box(x - 4, 11, 9, 51, 3)
    box(x - 3, 11, 2, 51, 5)
    spark(x, 9, 1 + round(abs(sin(t * 3)) * 2), lit)
    box(x - 14, 23, 29, 32, 2)
    for (let j = 0; j < 3; j++) {
      box(x - 12, 25 + j * 10, 25, 8, 4)
      box(x - 11, 26 + j * 10, 22, 6, 0)
      box(x - 9, 28 + j * 10, 10, 2, 5)
      box(x + 6, 28 + j * 10, 3, 2, sin(t * 5 + j) > 0 ? 8 : 4)
    }
    const start = side < 0 ? 46 : 113
    box(start, 35, 42, 11, 2)
    box(start, 35, 42, 2, 5)
    box(start, 44, 42, 2, 4)
    for (let i = 0; i < 4; i++) {
      const offset = round((i * 11 + t * 12) % 39)
      box(start + offset, 39, 4, 3, side < 0 ? 7 : 3)
    }
    box(side < 0 ? 86 : 112, 34, 3, 13, lit)
    for (let j = 0; j < 4; j++) {
      const r = (t * 24 + j * 5) % 19
      dot(
        100 + side * (10 - r * 0.4),
        40 + (r * sin(j + 2)) / 2,
        j % 2 ? lit : 8
      )
    }
  }
  if (backup) {
    const route = (i: number) => [
      46 + Math.max(0, Math.min(108, i - 18)),
      47 + Math.min(18, i, 144 - i),
    ]
    for (let i = 0; i <= 144; i++) {
      const [x, y] = route(i)
      box(x - 2, y - 2, 5, 5, 2)
    }
    for (let i = 0; i <= 144 * ease(q * 1.4); i++) {
      const [x, y] = route(i)
      box(x - 1, y - 1, 3, 3, 5)
    }
    for (let i = round(t * 24) % 15; i <= 144 * ease(q * 1.4); i += 15) {
      const [x, y] = route(i)
      box(x - 2, y - 1, 5, 3, 8)
    }
    const top = round(23 + sin(t * 2))
    circle(100, top, 15, 5)
    circle(100, top, 12, 0)
    if (q > 0.62) check(100, top)
    else for (let i = 0; i < 3; i++) box(93 + 6 * i, top, 3, 3, 6)
  } else if (alert) {
    const y = round(6 + (1 - ease(q)) * 16)
    for (let i = 0; i <= 30; i++) {
      const dx = round(i * 0.61)
      box(100 - dx, y + i, dx * 2 + 1, 1, 9)
      if (i > 5 && i < 28) box(104 - dx, y + i, dx * 2 - 7, 1, 0)
    }
    box(98, y + 12, 5, 9, 8)
    box(98, y + 23, 5, 3, 8)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const n = round(t * 7 + j * 6) % 18
        line(
          100 + side * (17 + n),
          y + 7,
          100 + side * (20 + n),
          y + 11,
          n > 11 ? 3 : 9
        )
        line(
          100 + side * (20 + n),
          y + 11,
          100 + side * (17 + n),
          y + 15,
          n > 11 ? 3 : 9
        )
      }
    }
  } else {
    circle(100, 21, 13, 6)
    circle(100, 21, 11, 0)
    for (let i = 0; i < 4; i++) {
      line(94, 15 + i, 106, 27 + i, 7)
      line(94, 27 + i, 106, 15 + i, 7)
    }
  }
  for (let i = 0; i < 5; i++)
    line(
      100 + sin(t * 21 + i) * 6,
      39 + i * 2,
      100 + sin(t * 21 + i + 1) * 6,
      41 + i * 2,
      backup ? 3 : lit
    )
}

const scenes = [launch, factory, post, network]

// The animation clock is local to this canvas. Scrubbing never mutates the
// selected transcript or causes the rest of the terminal to render each frame.
export function World({
  direction,
  variant,
  paused,
  take,
  preview,
}: WorldProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const clock = useRef({ progress: 1, time: 0, take })
  const drag = useRef<number | null>(null)
  useEffect(() => {
    const ctx = ref.current?.getContext("2d")
    if (!ctx) return
    const c = clock.current
    if (take !== c.take) {
      c.progress = paused ? 1 : 0
      c.take = take
    }
    function paint() {
      ctx!.clearRect(0, 0, width, height)
      scenes[direction](
        tools(ctx!, c.time),
        preview || variant,
        preview ? 0 : c.progress
      )
    }
    paint()
    if (paused) return
    let id = 0,
      last = performance.now()
    const animate = (now: number) => {
      id = requestAnimationFrame(animate)
      if (now - last < (c.progress < 1 || drag.current !== null ? 26 : 55))
        return
      const delta = Math.min(now - last, 100)
      last = now
      if (drag.current === null) {
        c.time += delta / 1000
        c.progress = clamp(c.progress + delta / (direction === 2 ? 1600 : 1300))
      }
      paint()
    }
    id = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(id)
  }, [direction, variant, paused, take, preview])

  const movable = variant > 0 && !paused && !preview
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      width={width}
      height={height}
      onPointerDown={(e) => {
        if (!movable || !e.isPrimary || e.button) return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = e.pointerId
      }}
      onPointerMove={(e) => {
        if (drag.current !== e.pointerId || !movable) return
        const r = e.currentTarget.getBoundingClientRect()
        clock.current.progress = clamp((e.clientX - r.left) / r.width)
      }}
      onLostPointerCapture={() => {
        drag.current = null
      }}
      style={{
        width: "100%",
        height: "100%",
        imageRendering: "pixelated",
        display: "block",
        cursor: movable ? "ew-resize" : undefined,
        touchAction: movable ? "pan-y" : undefined,
      }}
    />
  )
}
