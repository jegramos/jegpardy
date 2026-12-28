/** Draws fireworks and confetti on one canvas. It only runs while something is moving. */

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  fade: number
  size: number
  color: string
  drag: number
  gravity: number
  /** Confetti turns as it falls. */
  spin?: number
  /** Drawn instead of a paper strip, for snowfall. */
  shape?: 'flake' | 'star'
  /** Recent positions, newest last, drawn as a glowing tail. */
  trail?: [number, number][]
  /** A flash of light this wide, where a rocket burst. */
  glow?: number
  /** Splits into tiny sparks at the end. */
  crackle?: boolean
  /** Rockets climb, then burst. */
  rocket?: { to: number; shell: Shell; big: boolean }
}

export const SHELLS = ['peony', 'ring', 'willow', 'crackle', 'star'] as const
export type Shell = (typeof SHELLS)[number]

const BRIGHT = ['#ffcf3f', '#ff5a4d', '#4d8dff', '#35c3d6', '#ff8a1f', '#f06bb5', '#9bd13c']
const MAX_PARTICLES = 2400
const FRAME = 1000 / 60

export const any = <T>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]
export const between = (low: number, high: number) => low + Math.random() * (high - low)

/** Where a spark sits in a five-pointed star, from 0 (centre) to 1 (tip). */
function starRadius(angle: number) {
  const turn = (((angle / (Math.PI * 2)) * 5) % 1) * 2
  return 1 - 0.58 * (1 - Math.abs(1 - turn))
}

function burst(x: number, y: number, shell: Shell, unit: number, big: boolean): Particle[] {
  const colors = [any(BRIGHT), any([...BRIGHT, '#ffffff'])]
  const count = { peony: 110, ring: 72, willow: 80, crackle: 70, star: 90 }[shell]
  const reach = unit * (big ? 1.3 : 1) * between(0.9, 1.15) * 9
  const tilt = between(0, Math.PI)
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2
    let pace = Math.sqrt(Math.random())
    let color = colors[pace > 0.6 ? 0 : 1]
    if (shell === 'ring') {
      // A bright ring around a smaller one.
      pace = index % 3 ? 1 : 0.45
      color = colors[index % 3 ? 0 : 1]
    }
    if (shell === 'star') pace = starRadius(angle)
    if (shell === 'willow') color = any(['#ffcf3f', '#ffe9a8', '#ffb02e'])
    const willow = shell === 'willow'
    return {
      x,
      y,
      vx: Math.cos(angle + tilt) * pace * reach,
      vy: Math.sin(angle + tilt) * pace * reach,
      life: 1,
      fade: willow ? between(0.006, 0.009) : between(0.01, 0.016),
      size: between(1.6, 2.8) * (big ? 1.2 : 1),
      color,
      drag: 0.955,
      gravity: (willow ? 0.055 : 0.04) * unit,
      crackle: shell === 'crackle',
    }
  })
}

function crackle({ x, y }: Particle): Particle[] {
  return Array.from({ length: 4 }, () => ({
    x,
    y,
    vx: between(-2, 2),
    vy: between(-2, 2),
    life: 0.6,
    fade: between(0.03, 0.05),
    size: 1.6,
    color: any(['#ffffff', '#ffe9a8']),
    drag: 0.94,
    gravity: 0.02,
  }))
}

export function createShow(canvas: HTMLCanvasElement, onBurst?: (big: boolean) => void) {
  const pen = canvas.getContext('2d')!
  let width = 0
  let height = 0
  let particles: Particle[] = []
  let frame = 0
  let last = 0
  /** Tails gain a point once per 60 Hz frame, so they're as long on faster screens. */
  let sinceTrail = 0

  function resize() {
    const ratio = Math.min(devicePixelRatio, 2)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = width * ratio
    canvas.height = height * ratio
    pen.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  const unit = () => Math.min(1.25, Math.max(0.5, height / 900))

  function drawGlow(p: Particle, radius: number) {
    const light = pen.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius)
    light.addColorStop(0, `${p.color}88`)
    light.addColorStop(1, `${p.color}00`)
    pen.fillStyle = light
    pen.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2)
  }

  function drawSpark(p: Particle, trail: [number, number][]) {
    const bright = pen.globalAlpha
    pen.strokeStyle = p.color
    pen.lineWidth = p.size
    // A long faint tail, then a short bright one over it.
    for (const [alpha, from] of [
      [0.35, 0],
      [1, Math.floor(trail.length * 0.6)],
    ]) {
      pen.globalAlpha = bright * alpha
      pen.beginPath()
      pen.moveTo(...(trail[from] ?? [p.x, p.y]))
      for (let index = from + 1; index < trail.length; index++) pen.lineTo(...trail[index])
      pen.lineTo(p.x, p.y)
      pen.stroke()
    }
  }

  function drawConfetti(p: Particle, spin: number) {
    const tall = p.size * Math.cos(spin * 2)
    pen.save()
    pen.translate(p.x, p.y)
    pen.rotate(spin)
    pen.fillStyle = p.color
    pen.fillRect(-p.size / 2, -tall / 2, p.size, tall)
    pen.restore()
  }

  function drawShape(p: Particle, spin: number) {
    pen.save()
    pen.translate(p.x, p.y)
    pen.rotate(spin * 0.4)
    pen.beginPath()
    if (p.shape === 'flake') {
      pen.strokeStyle = p.color
      pen.lineWidth = Math.max(1.5, p.size / 7)
      for (let arm = 0; arm < 6; arm++) {
        pen.rotate(Math.PI / 3)
        pen.moveTo(0, 0)
        pen.lineTo(0, -p.size)
        pen.moveTo(-p.size * 0.3, -p.size * 0.85)
        pen.lineTo(0, -p.size * 0.55)
        pen.lineTo(p.size * 0.3, -p.size * 0.85)
      }
      pen.stroke()
    } else {
      for (let point = 0; point < 10; point++) {
        const reach = point % 2 ? p.size * 0.45 : p.size
        const angle = (point * Math.PI) / 5
        pen.lineTo(Math.sin(angle) * reach, -Math.cos(angle) * reach)
      }
      pen.fillStyle = p.color
      pen.fill()
    }
    pen.restore()
  }

  function draw(time: number) {
    // Same speed on 60 Hz and 120 Hz screens.
    const step = Math.min((time - last) / FRAME, 3)
    last = time
    const next: Particle[] = []
    sinceTrail += step
    const extend = sinceTrail >= 1
    if (extend) sinceTrail %= 1
    pen.clearRect(0, 0, width, height)
    pen.lineCap = 'round'
    for (const p of particles) {
      const trail = (p.trail ??= [])
      if (extend && trail.push([p.x, p.y]) > 12) trail.shift()
      p.x += p.vx * step
      p.y += p.vy * step
      p.vx *= p.drag ** step
      p.vy = p.vy * p.drag ** step + p.gravity * step
      p.life -= p.fade * step
      if (p.rocket && p.y <= p.rocket.to) {
        const sparks = burst(p.x, p.y, p.rocket.shell, unit(), p.rocket.big)
        next.push(...sparks, {
          ...p,
          rocket: undefined,
          vx: 0,
          vy: 0,
          fade: 0.05,
          color: sparks[0].color,
          glow: (p.rocket.big ? 190 : 120) * unit(),
        })
        onBurst?.(p.rocket.big)
        continue
      }
      if (p.crackle && p.life < 0.3) {
        next.push(...crackle(p))
        continue
      }
      if (p.life <= 0 || p.y > height + 40) continue
      pen.globalAlpha = Math.min(1, p.life * 1.8)
      if (p.spin !== undefined) {
        p.spin += (p.shape ? 0.05 : 0.12) * step
        if (p.shape) drawShape(p, p.spin)
        else drawConfetti(p, p.spin)
      } else if (p.glow) {
        drawGlow(p, p.glow)
      } else {
        drawSpark(p, trail)
      }
      next.push(p)
    }
    particles = next.slice(-MAX_PARTICLES)
    frame = particles.length ? requestAnimationFrame(draw) : 0
    if (!frame) pen.clearRect(0, 0, width, height)
  }

  function add(more: Particle[]) {
    particles.push(...more)
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(draw)
  }

  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)

  return {
    rocket(
      { shell = any(SHELLS), big = false, across = between(0.1, 0.9) } = {} as {
        shell?: Shell
        big?: boolean
        across?: number
      },
    ) {
      const to = height * between(0.14, big ? 0.34 : 0.45)
      add([
        {
          x: width * across,
          y: height,
          vx: between(-0.8, 0.8) * unit(),
          vy: -(height - to) / between(38, 55),
          life: 1,
          fade: 0,
          size: big ? 3.5 : 2.5,
          color: '#ffe9a8',
          drag: 1,
          gravity: 0,
          rocket: { to, shell, big },
        },
      ])
    },

    /** Snowflakes and stars drifting down, for Christmas. */
    snow(count: number) {
      add(
        Array.from({ length: count }, (_, index) => {
          const star = index % 5 === 0
          return {
            ...paper(),
            x: between(0, width),
            y: between(-height * 0.6, -10),
            vx: between(-0.8, 0.8),
            vy: between(1.5, 4),
            drag: 0.98,
            gravity: 0.06,
            fade: 0.0028,
            size: star ? between(9, 15) : between(6, 13),
            color: star ? any(['#ffcf3f', '#ff4b3e']) : '#ffffff',
            shape: star ? ('star' as const) : ('flake' as const),
          }
        }),
      )
    },

    /** Paper falling from the top. */
    confetti(count: number) {
      add(
        Array.from({ length: count }, () => ({
          ...paper(),
          x: between(0, width),
          y: between(-160, -10),
          vx: between(-1.2, 1.2),
          vy: between(2, 5),
        })),
      )
    },

    /** Paper shot up from both bottom corners. */
    cannons(count: number) {
      add(
        Array.from({ length: count }, (_, index) => {
          const side = index % 2 ? 1 : -1
          return {
            ...paper(),
            x: side < 0 ? 0 : width,
            y: height,
            vx: -side * between(2, 17) * Math.max(0.45, width / 1440),
            vy: -between(12, 29) * unit(),
          }
        }),
      )
    },

    stop() {
      observer.disconnect()
      cancelAnimationFrame(frame)
    },
  }
}

const paper = () => ({
  life: 1,
  fade: 0.0045,
  size: between(7, 13),
  color: any(BRIGHT),
  drag: 0.985,
  gravity: 0.13,
  spin: between(0, Math.PI),
})
