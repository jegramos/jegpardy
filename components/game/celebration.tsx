'use client'

import { useEffect, useRef } from 'react'
import { useGameStore, type Theme } from '@/lib/game/store'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  fade: number
  size: number
  color: string
  spin: number
  /** Rockets climb, then burst. */
  rocketTo?: number
}

const COLORS = [
  '#ffcf3f',
  '#ff5a4d',
  '#4d8dff',
  '#35c3d6',
  '#ff8a1f',
  '#f06bb5',
  '#9bd13c',
  '#ffffff',
]
const MAX_PARTICLES = 900

type Request = { amount: 'small' | 'big' }
const listeners = new Set<(request: Request) => void>()

/** Sets off confetti, or fireworks in the New Year theme. */
export function celebrate(amount: Request['amount']) {
  listeners.forEach((listener) => listener({ amount }))
}

const any = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]
const between = (low: number, high: number) => low + Math.random() * (high - low)

function burst(x: number, y: number): Particle[] {
  const colors = [any(COLORS), any(COLORS)]
  const speed = between(3.5, 6)
  return Array.from({ length: 64 }, (_, index) => {
    const angle = (index / 64) * Math.PI * 2
    const pace = speed * (index % 2 ? 1 : 0.6) * between(0.9, 1.1)
    return {
      x,
      y,
      vx: Math.cos(angle) * pace,
      vy: Math.sin(angle) * pace,
      life: 1,
      fade: between(0.011, 0.018),
      size: between(2, 3.5),
      color: colors[index % 2],
      spin: 0,
    }
  })
}

function rocket(width: number, height: number): Particle {
  return {
    x: between(width * 0.12, width * 0.88),
    y: height,
    vx: between(-0.6, 0.6),
    vy: -between(9, 13),
    life: 1,
    fade: 0,
    size: 3,
    color: '#ffe9a8',
    spin: 0,
    rocketTo: between(height * 0.12, height * 0.45),
  }
}

function confetti(width: number, count: number): Particle[] {
  return Array.from({ length: count }, () => ({
    x: between(0, width),
    y: between(-160, -10),
    vx: between(-1.2, 1.2),
    vy: between(2, 5),
    life: 1,
    fade: 0.0045,
    size: between(6, 12),
    color: any(COLORS),
    spin: between(0, Math.PI),
  }))
}

export function Celebration() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const theme = useGameStore((state) => state.theme)

  useEffect(() => {
    const canvas = canvasRef.current
    const pen = canvas?.getContext('2d')
    if (!canvas || !pen) return
    const drawing = pen
    const surface = canvas
    let particles: Particle[] = []
    let frame = 0
    let last = 0
    const timers = new Set<ReturnType<typeof setTimeout>>()

    function draw(time: number) {
      // Same speed on 60 Hz and 120 Hz screens.
      const step = Math.min((time - last) / (1000 / 60), 3)
      last = time
      drawing.clearRect(0, 0, innerWidth, innerHeight)
      const next: Particle[] = []
      for (const p of particles) {
        p.x += p.vx * step
        p.y += p.vy * step
        p.life -= p.fade * step
        if (p.rocketTo !== undefined) {
          if (p.y <= p.rocketTo) {
            next.push(...burst(p.x, p.y))
            continue
          }
        } else if (p.spin) {
          p.spin += 0.12 * step
        } else {
          p.vx *= 0.985 ** step
          p.vy = p.vy * 0.985 ** step + 0.045 * step
        }
        if (p.life <= 0 || p.y > innerHeight + 40) continue
        drawing.globalAlpha = Math.min(1, p.life * 1.6)
        drawing.fillStyle = p.color
        if (p.spin) {
          drawing.save()
          drawing.translate(p.x, p.y)
          drawing.rotate(p.spin)
          drawing.fillRect(
            -p.size / 2,
            (-p.size / 2) * Math.cos(p.spin * 2),
            p.size,
            p.size * Math.cos(p.spin * 2),
          )
          drawing.restore()
        } else {
          // A streak behind each spark, so bursts look like fireworks and not dots.
          const tail = p.rocketTo === undefined ? 5 : 3
          drawing.strokeStyle = p.color
          drawing.lineCap = 'round'
          drawing.lineWidth = p.size
          drawing.beginPath()
          drawing.moveTo(p.x, p.y)
          drawing.lineTo(p.x - p.vx * tail, p.y - p.vy * tail)
          drawing.stroke()
        }
        next.push(p)
      }
      particles = next.slice(-MAX_PARTICLES)
      frame = particles.length ? requestAnimationFrame(draw) : 0
      if (!frame) drawing.clearRect(0, 0, innerWidth, innerHeight)
    }

    function add(more: Particle[]) {
      particles.push(...more)
      if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(draw)
      }
    }

    function resize() {
      const ratio = Math.min(devicePixelRatio, 2)
      surface.width = innerWidth * ratio
      surface.height = innerHeight * ratio
      drawing.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    function start({ amount }: Request) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      if (theme !== 'newYear') return add(confetti(innerWidth, amount === 'big' ? 220 : 70))
      const rockets = amount === 'big' ? 14 : 3
      for (let index = 0; index < rockets; index++) {
        const timer = setTimeout(
          () => {
            timers.delete(timer)
            add([rocket(innerWidth, innerHeight)])
          },
          index * (amount === 'big' ? 330 : 180),
        )
        timers.add(timer)
      }
    }

    resize()
    addEventListener('resize', resize)
    listeners.add(start)
    return () => {
      removeEventListener('resize', resize)
      listeners.delete(start)
      timers.forEach(clearTimeout)
      cancelAnimationFrame(frame)
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      data-theme-effect={theme satisfies Theme}
      className="pointer-events-none fixed inset-0 z-40 size-full"
    />
  )
}
