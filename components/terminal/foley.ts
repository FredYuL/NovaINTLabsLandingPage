type Cue = "insert" | "read" | "boot" | "eject" | "connect" | "power" | "print"

const samples = new WeakMap<AudioContext, Map<Cue, AudioBuffer>>()

// Render each short cue once at the device sample rate. All the contacts,
// motor noise and pitched partials share a single playback node.
function synthesize(ctx: AudioContext, cue: Cue) {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.ceil(rate * 0.48), rate)
  const data = buffer.getChannelData(0)

  function tone(
    at: number,
    length: number,
    hz: number,
    endHz: number,
    level: number
  ) {
    const first = Math.round(at * rate)
    const count = Math.round(length * rate)
    const step = (Math.PI * 2) / rate
    let phase = 0
    for (let i = 0; i < count; i++) {
      const t = i / count
      const env = Math.min(1, t * 36) * (1 - t) ** 3
      phase += step * (endHz + (hz - endHz) * (1 - t) ** 6)
      data[first + i] += level * env * Math.sin(phase)
    }
  }

  // Band-limit the paper and plastic friction between two low-pass filters.
  function scrape(at: number, length: number, level: number, center: number) {
    const first = Math.round(at * rate)
    const count = Math.round(length * rate)
    const fast = 1 - Math.exp((-Math.PI * 4 * center) / rate)
    const slow = 1 - Math.exp((-Math.PI * center) / rate)
    let high = 0,
      low = 0
    for (let i = 0; i < count; i++) {
      const noise = Math.random() * 2 - 1
      high += (noise - high) * fast
      low += (noise - low) * slow
      data[first + i] += (high - low) * level * Math.sin((Math.PI * i) / count)
    }
  }

  function tap(at: number, pitch: number, level: number) {
    tone(at, 0.085, pitch, pitch * 0.59, level)
    tone(at, 0.035, pitch * 3, pitch * 2.1, level * 0.34)
    scrape(at, 0.013, level * 1.1, 2100)
  }

  switch (cue) {
    case "insert":
      scrape(0, 0.14, 0.058, 920)
      tap(0.105, 410, 0.065)
      tap(0.147, 212, 0.11)
      break
    case "read":
      tone(0, 0.36, 96, 185, 0.041)
      // A short seek, a longer return, then two small corrections.
      for (const at of [0.012, 0.04, 0.072, 0.135, 0.174, 0.283, 0.307])
        tap(at, 500 + at * 270, 0.043)
      break
    case "boot":
      tone(0, 0.21, 381, 392, 0.065)
      tone(0.074, 0.23, 523, 523, 0.054)
      tone(0.148, 0.286, 787, 784, 0.048)
      break
    case "eject":
      tap(0, 268, 0.09)
      tone(0.022, 0.19, 324, 680, 0.041)
      scrape(0.016, 0.145, 0.068, 1240)
      tap(0.16, 528, 0.065)
      break
    case "connect":
      tap(0, 463, 0.075)
      tap(0.024, 295, 0.059)
      tone(0.038, 0.147, 1046, 1046, 0.037)
      break
    case "power":
      tone(0, 0.37, 117, 262, 0.06)
      tone(0.047, 0.31, 523, 523, 0.043)
      tone(0.091, 0.31, 659, 659, 0.034)
      tone(0.136, 0.32, 784, 784, 0.031)
      break
    case "print":
      scrape(0, 0.387, 0.048, 1600)
      for (let i = 0; i < 12; i++) {
        const at = i * 0.029
        tone(at, 0.045, 446 + (i % 3) * 28, 312, 0.037)
        scrape(at, 0.012, 0.067, 1060)
      }
      tap(0.368, 351, 0.064)
      break
  }
  return buffer
}

export function playEffect(ctx: AudioContext, cue: Cue): void {
  if (ctx.state === "closed") return
  if (ctx.state === "suspended") void ctx.resume()
  let bank = samples.get(ctx)
  if (!bank) {
    bank = new Map<Cue, AudioBuffer>()
    samples.set(ctx, bank)
  }
  if (!bank.has(cue)) bank.set(cue, synthesize(ctx, cue))
  const source = ctx.createBufferSource()
  source.buffer = bank.get(cue)!
  source.connect(ctx.destination)
  source.onended = () => source.disconnect()
  source.start()
}
