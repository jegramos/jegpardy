/** Our own icons for the big moments, drawn like the holiday pictures: flat colour, thick ink. */

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const INK = '#141c4d'
const GOLD = '#ffc91f'
const RED = '#f0442f'
const BLUE = '#2f6fe0'
const CYAN = '#35c3d6'
const PAPER = '#ffffff'

export type ArtProps = {
  className?: string
  /** What a screen reader says. Without it the picture is only decoration. */
  label?: string
}

function Art({ className, label, children }: ArtProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="24"
      height="24"
      className={cn('shrink-0 overflow-visible', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {/* A white sticker edge, so the dark ink still has a shape on the navy backgrounds. */}
      <g className="art-edge" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
      <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  )
}

/** A four-pointed glint. */
function Glint({ x, y, size = 4 }: { x: number; y: number; size?: number }) {
  const thin = size / 4
  return (
    <path
      d={`M${x} ${y - size} Q${x + thin} ${y - thin} ${x + size} ${y} Q${x + thin} ${y + thin} ${x} ${y + size} Q${x - thin} ${y + thin} ${x - size} ${y} Q${x - thin} ${y - thin} ${x} ${y - size} Z`}
      fill={PAPER}
      strokeWidth="1.5"
    />
  )
}

export function Crown(props: ArtProps) {
  return (
    <Art {...props}>
      <path d="M7 37 L5 14 L15 23 L24 8 L33 23 L43 14 L41 37 Z" fill={GOLD} />
      <rect x="7" y="35" width="34" height="8" rx="2" fill="#f2a200" />
      <circle cx="5" cy="12" r="3.5" fill={RED} />
      <circle cx="24" cy="6" r="4" fill={CYAN} />
      <circle cx="43" cy="12" r="3.5" fill={RED} />
      <path d="M24 22 L29 28 L24 34 L19 28 Z" fill={RED} />
      <circle cx="13" cy="30" r="2.5" fill={BLUE} />
      <circle cx="35" cy="30" r="2.5" fill={BLUE} />
      <path d="M11 39 H20" stroke={PAPER} strokeWidth="2" />
    </Art>
  )
}

export function Bolt(props: ArtProps) {
  return (
    <Art {...props}>
      <path d="M27 3 L9 27 H20 L15 45 L40 18 H27 L34 3 Z" fill={GOLD} />
      <path d="M27 8 L16 23" stroke={PAPER} strokeWidth="3" />
      <path d="M8 8 L12 13 M4 18 L10 19 M42 30 L37 29 M38 40 L34 36" />
    </Art>
  )
}

/** Double: a starburst that says so, mostly "2x" so it still reads when the icon is small. */
export function Double(props: ArtProps) {
  return (
    <Art {...props}>
      <path
        d="M24 -2 L29.4 3.7 L37 1.5 L38.8 9.2 L46.5 11 L44.3 18.6 L50 24 L44.3 29.4 L46.5 37 L38.8 38.8 L37 46.5 L29.4 44.3 L24 50 L18.6 44.3 L11 46.5 L9.2 38.8 L1.5 37 L3.7 29.4 L-2 24 L3.7 18.6 L1.5 11 L9.2 9.2 L11 1.5 L18.6 3.7 Z"
        fill={GOLD}
      />
      <circle cx="24" cy="24" r="19" fill={RED} />
      {/* A 2 and a times sign, as strokes, so they don't wait for a font. */}
      <path
        d="M12 18.500 Q12.500 14 17.500 14 Q23 14 23 19 Q23 23 12.500 33.500 H23.500 M28 23.500 L37 33 M37 23.500 L28 33"
        fill="none"
        stroke={PAPER}
        strokeWidth="5.500"
      />
    </Art>
  )
}

/** Bonus: a present. */
export function Bonus(props: ArtProps) {
  return (
    <Art {...props}>
      <rect x="9" y="22" width="30" height="22" rx="2" fill={RED} />
      <rect x="6" y="15" width="36" height="9" rx="2" fill="#ff7a68" />
      <rect x="20.500" y="15" width="7" height="29" fill={GOLD} />
      <path d="M24 15 C20 2 7 6 13 12 Q16 15 24 15 C28 2 41 6 35 12 Q32 15 24 15 Z" fill={GOLD} />
      <Glint x={43} y={7} />
      <Glint x={5} y={32} size={3} />
    </Art>
  )
}

/** Two Guesses: two whiteboards. */
export function TwoGuesses(props: ArtProps) {
  return (
    <Art {...props}>
      <rect x="4" y="7" width="23" height="28" rx="4" fill={CYAN} transform="rotate(-12 15 21)" />
      <path d="M10 17 Q11 13 15 13" fill="none" stroke={PAPER} strokeWidth="3" />
      <g transform="rotate(9 31 29)">
        <rect x="19" y="13" width="25" height="31" rx="4" fill={PAPER} />
        <path
          d="M26.500 23 Q27 18.500 31.500 18.500 Q36.500 19 36.500 23 Q36.500 26 33 28 Q31.500 29 31.500 32"
          fill="none"
          stroke={RED}
          strokeWidth="4"
        />
        <circle cx="31.500" cy="38" r="2.600" fill={RED} stroke="none" />
      </g>
    </Art>
  )
}

/** One open hand, fingers up, around (0, 0). Drawn twice so only its outside gets an edge. */
function Hand({ skin, sleeve }: { skin: string; sleeve: string }) {
  const shape = (
    <>
      <rect x="-8" y="-15" width="4.500" height="18" rx="2.200" />
      <rect x="-3.800" y="-18" width="4.500" height="21" rx="2.200" />
      <rect x="0.400" y="-17" width="4.500" height="20" rx="2.200" />
      <rect x="4.600" y="-13" width="4.500" height="16" rx="2.200" />
      <rect x="-14" y="-3" width="11" height="5" rx="2.500" transform="rotate(40 -8 0)" />
      <rect x="-8" y="-4" width="17" height="15" rx="6" />
    </>
  )
  return (
    <>
      <g fill={skin} strokeWidth="5">
        {shape}
      </g>
      <g fill={skin} stroke="none">
        {shape}
      </g>
      <rect x="-7.500" y="9" width="16" height="9" rx="2" fill={sleeve} />
    </>
  )
}

export function HighFive(props: ArtProps) {
  return (
    <Art {...props}>
      <g transform="translate(13 29) rotate(22)">
        <Hand skin="#e6ac7e" sleeve={BLUE} />
      </g>
      <g transform="translate(35 29) scale(-1 1) rotate(22)">
        <Hand skin="#c98a5e" sleeve={RED} />
      </g>
      {/* The clap, inked underneath so it shows on yellow cards too. */}
      <path d="M24 1 V7 M13 3 L17 8 M35 3 L31 8" strokeWidth="6" />
      <path d="M24 1 V7 M13 3 L17 8 M35 3 L31 8" stroke={PAPER} strokeWidth="2.500" />
    </Art>
  )
}

/** Steal: a magnet taking a coin. */
export function Steal(props: ArtProps) {
  return (
    <Art {...props}>
      <path d="M9 27 V18 A15 15 0 0 1 39 18 V27 H29 V18 A5 5 0 0 0 19 18 V27 Z" fill={RED} />
      <rect x="9" y="24" width="10" height="7" fill="#dfe6f5" />
      <rect x="29" y="24" width="10" height="7" fill="#dfe6f5" />
      <path d="M14 14 Q16 9 21 8" fill="none" stroke={PAPER} strokeWidth="3" />
      <circle cx="24" cy="39" r="7.500" fill={GOLD} />
      <circle cx="24" cy="39" r="3" fill="none" strokeWidth="1.500" />
      <path d="M8 35 L13 37 M40 35 L35 37 M11 44 L15 43 M37 44 L33 43" />
    </Art>
  )
}

/** Halve: a coin broken in two. */
export function Halve(props: ArtProps) {
  return (
    <Art {...props}>
      <g transform="rotate(-9 22 44)">
        <path d="M22 5 A19 19 0 0 0 22 43 L26 33 L19 26 L26 16 Z" fill={GOLD} />
        <path d="M17 12 Q9 16 9 25" fill="none" stroke={PAPER} strokeWidth="3" />
      </g>
      <g transform="rotate(9 26 44)">
        <path d="M27 5 A19 19 0 0 1 27 43 L31 33 L24 26 L31 16 Z" fill="#f2a200" />
      </g>
      <Glint x={5} y={8} />
      <Glint x={44} y={38} size={3} />
    </Art>
  )
}

/** Big brain: a brain that graduated. */
export function Brain(props: ArtProps) {
  return (
    <Art {...props}>
      <path
        d="M24 17 C18 11 9 15 11 22 C4 24 5 35 12 36 C12 43 21 46 24 41 C27 46 36 43 36 36 C43 35 44 24 37 22 C39 15 30 11 24 17 Z"
        fill="#ff86bd"
      />
      <path
        d="M24 19 V40 M15 24 Q20 24 20 29 M33 24 Q28 24 28 29 M13 34 Q17 31 21 35 M35 34 Q31 31 27 35"
        fill="none"
        strokeWidth="2"
      />
      <path d="M13 10 V17 Q24 22 35 17 V10" fill={BLUE} />
      <path d="M24 2 L44 10 L24 17 L4 10 Z" fill={INK} />
      <path d="M40 11 V20" fill="none" stroke={GOLD} strokeWidth="2.500" />
      <circle cx="40" cy="22" r="3" fill={GOLD} />
    </Art>
  )
}

export function Flame(props: ArtProps) {
  return (
    <Art {...props}>
      <path
        d="M25 2 C28 12 41 16 41 30 C41 40 33 46 24 46 C15 46 7 40 7 30 C7 23 11 18 15 15 C15 20 17 22 20 23 C18 13 21 7 25 2 Z"
        fill={RED}
      />
      <path
        d="M25 20 C27 27 34 29 34 36 C34 41 29 44 24 44 C19 44 14 41 14 36 C14 31 18 28 19 25 C20 29 22 30 24 30 C23 26 23 23 25 20 Z"
        fill="#ff8a1f"
      />
      <path d="M24 32 Q30 37 28 41 Q24 44 20 41 Q18 37 24 32 Z" fill="#ffe27a" />
    </Art>
  )
}

export function Rocket(props: ArtProps) {
  return (
    <Art {...props}>
      <g transform="rotate(40 24 24)">
        <path d="M18 34 Q20 45 24 49 Q28 45 30 34 Z" fill={GOLD} />
        <path d="M17 24 L8 37 L18 34 Z M31 24 L40 37 L30 34 Z" fill={RED} />
        <path d="M24 1 C34 9 35 23 31 35 H17 C13 23 14 9 24 1 Z" fill={PAPER} />
        <path d="M24 1 C28 4 30.500 7.500 32 11 H16 C17.500 7.500 20 4 24 1 Z" fill={RED} />
        <circle cx="24" cy="21" r="5.500" fill={CYAN} />
      </g>
      <Glint x={6} y={10} />
      <Glint x={40} y={42} size={3} />
    </Art>
  )
}

export function Hourglass(props: ArtProps) {
  return (
    <Art {...props}>
      <path
        d="M12 9 H36 C36 19 28 21 28 24 C28 27 36 29 36 39 H12 C12 29 20 27 20 24 C20 21 12 19 12 9 Z"
        fill="#d8f4fa"
      />
      <path
        d="M17 17 H31 Q29 20 24 23 Q19 20 17 17 Z M14 39 Q17 31 24 31 Q31 31 34 39 Z"
        fill={GOLD}
      />
      <path d="M24 24 V30" stroke={GOLD} strokeWidth="2" />
      <rect x="8" y="3" width="32" height="7" rx="3" fill="#c97a3d" />
      <rect x="8" y="38" width="32" height="7" rx="3" fill="#c97a3d" />
    </Art>
  )
}

export function Target(props: ArtProps) {
  return (
    <Art {...props}>
      <circle cx="22" cy="26" r="20" fill={RED} />
      <circle cx="22" cy="26" r="13.500" fill={PAPER} />
      <circle cx="22" cy="26" r="7" fill={RED} />
      <path d="M22 26 L39 9" strokeWidth="4" />
      <path d="M36 12 L35 3 L41 7 L45 13 Z" fill={CYAN} />
      <circle cx="22" cy="26" r="2.500" fill={GOLD} />
    </Art>
  )
}

/** A stack of betting chips. */
export function Chips(props: ArtProps) {
  return (
    <Art {...props}>
      {[
        [33, BLUE],
        [24, RED],
        [15, '#8a4fe0'],
      ].map(([y, color]) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path d="M7 0 V7 C7 16 41 16 41 7 V0" fill={color as string} />
          <path d="M14 7 V11 M24 8 V13 M34 7 V11" stroke={PAPER} strokeWidth="3" />
          <ellipse cx="24" cy="0" rx="17" ry="7" fill={color as string} />
          <ellipse cx="24" cy="0" rx="8" ry="3" fill={PAPER} />
        </g>
      ))}
      <Glint x={43} y={8} />
    </Art>
  )
}

export function Gem(props: ArtProps) {
  return (
    <Art {...props}>
      <path d="M12 8 H36 L45 19 L24 43 L3 19 Z" fill={BLUE} />
      <path d="M12 8 L17 19 H3 Z M36 8 L45 19 H31 Z" fill="#7fb0ff" />
      <path d="M17 19 L24 8 L31 19 Z" fill="#d6e6ff" />
      <path d="M17 19 H31 L24 43 Z" fill="#5a97ff" />
      <Glint x={41} y={36} size={5} />
      <Glint x={7} y={7} size={3} />
    </Art>
  )
}
