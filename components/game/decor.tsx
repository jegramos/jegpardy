/** Our own holiday drawings. They are decoration only, so screen readers skip them. */

import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

const BULBS = ['#ff4b3e', '#ffcf3f', '#22b573', '#4d8dff', '#ffffff']

/** A wire of twinkling bulbs across the top. */
export function StringLights({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none flex overflow-hidden', className)}>
      {Array.from({ length: 48 }, (_, index) => (
        <svg key={index} viewBox="0 0 40 36" className="h-9 w-10 shrink-0">
          <path d="M0 4 Q20 16 40 4" fill="none" stroke="#1d7a50" strokeWidth="2.5" />
          <rect x="16" y="9" width="8" height="6" rx="1" fill="#1d7a50" />
          <ellipse
            cx="20"
            cy="23"
            rx="7"
            ry="10"
            fill={BULBS[index % BULBS.length]}
            className="motion-safe:animate-[twinkle_1.4s_ease-in-out_infinite_alternate]"
            style={{ animationDelay: `${(index % 5) * -280}ms` }}
          />
        </svg>
      ))}
    </div>
  )
}

/** Gold stars and lucky round shapes that hang and swing across the top. */
export function NewYearGarland({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none flex overflow-hidden', className)}>
      {Array.from({ length: 48 }, (_, index) => {
        const drop = [16, 30, 22, 36][index % 4]
        const color = ['#ffcf3f', '#ff5a4d', '#35c3d6', '#f06bb5'][index % 4]
        return (
          <svg key={index} viewBox="0 0 40 52" className="h-13 w-10 shrink-0 overflow-visible">
            <path d="M0 3 H40" stroke="#ffcf3f" strokeWidth="3" />
            <g
              className="origin-top motion-safe:animate-[sway_1.8s_ease-in-out_infinite_alternate]"
              style={{ animationDelay: `${(index % 6) * -300}ms`, transformBox: 'fill-box' }}
            >
              <path d={`M20 3 V${drop}`} stroke="#c9c3f2" strokeWidth="1.5" />
              {index % 2 ? (
                <circle cx="20" cy={drop + 7} r="7" fill={color} />
              ) : (
                <path
                  d={`M20 ${drop - 1} l2.6 5.800 6.400 .7 -4.800 4.300 1.400 6.300 -5.600 -3.200 -5.600 3.200 1.400 -6.300 -4.800 -4.300 6.400 -.7 z`}
                  fill="#ffcf3f"
                />
              )}
            </g>
          </svg>
        )
      })}
    </div>
  )
}

const FLAGS = [1, 3, 4, 6, 5, 7]

/** The everyday flags, smaller, for the top of the game screen. */
export function Bunting({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none flex justify-center overflow-hidden border-t-3',
        className,
      )}
    >
      {Array.from({ length: 48 }, (_, index) => (
        <span
          key={index}
          className="h-5 w-10 shrink-0 origin-top [clip-path:polygon(6%_0,94%_0,50%_100%)] motion-safe:animate-[flag-sway_2.6s_ease-in-out_infinite_alternate]"
          style={{
            background: `var(--route-${FLAGS[index % 6]})`,
            animationDelay: `${index * -370}ms`,
          }}
        />
      ))}
    </div>
  )
}

/** A winner’s cup, the everyday counterpart of the tree and the horn. */
export function Trophy({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 130 140"
      className={cn('pointer-events-none overflow-visible', className)}
    >
      <ellipse cx="65" cy="136" rx="50" ry="5" fill="#000000" opacity="0.15" />
      <g
        className="motion-safe:animate-[sway_2.4s_ease-in-out_infinite_alternate]"
        style={{ transformOrigin: '65px 132px' }}
      >
        <path
          d="M32 28 C4 26 8 72 44 72 M98 28 C126 26 122 72 86 72"
          fill="none"
          stroke="#141c4d"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M30 16 H100 C100 62 86 86 65 86 C44 86 30 62 30 16 Z"
          fill="#1f4fe0"
          stroke="#141c4d"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M42 24 C42 50 48 68 58 76"
          fill="none"
          stroke="#ffffff"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.6"
        />
        <rect x="58" y="84" width="14" height="24" fill="#141c4d" />
        <rect
          x="40"
          y="106"
          width="50"
          height="12"
          rx="3"
          fill="#1f4fe0"
          stroke="#141c4d"
          strokeWidth="4"
        />
        <rect x="32" y="116" width="66" height="18" rx="4" fill="#141c4d" />
        <path
          d="M65 30 l5 10 11 1.6 -8 7.8 2 11 -10 -5.2 -10 5.2 2 -11 -8 -7.8 11 -1.6 z"
          fill="#ffc91f"
        />
      </g>
      {[
        [12, 12, 0],
        [116, 6, -500],
        [122, 92, -900],
      ].map(([x, y, delay]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path
            d="M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10 Z"
            fill="#ffffff"
            stroke="#141c4d"
            strokeWidth="2"
            className="motion-safe:animate-[sparkle_1.4s_ease-in-out_infinite]"
            style={{ animationDelay: `${delay}ms` }}
          />
        </g>
      ))}
    </svg>
  )
}

/** Where the sparkles sit, as shares of the screen, kept to the sides of the winners. */
const SPARKLES = [
  [7, 30, 1.6],
  [15, 56, 0.9],
  [23, 24, 1],
  [6, 76, 1.1],
  [93, 34, 1.5],
  [84, 60, 1],
  [76, 22, 0.9],
  [95, 78, 1.2],
]

/** A few sparkles, like the ones around the trophy. */
export function Sparkles() {
  return SPARKLES.map(([x, y, size], index) => (
    <svg
      key={index}
      viewBox="-10 -10 20 20"
      className="absolute motion-safe:animate-[sparkle_3s_ease-in-out_infinite]"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${size}rem`,
        height: `${size}rem`,
        animationDelay: `${index * -370}ms`,
      }}
    >
      <path d="M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10 Z" fill="var(--sparkle)" />
    </svg>
  ))
}

export function ChristmasTree({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 176"
      className={cn('pointer-events-none overflow-visible', className)}
    >
      <rect x="70" y="140" width="20" height="34" rx="3" fill="#7a4a21" />
      <g
        className="motion-safe:animate-[sway_3s_ease-in-out_infinite_alternate]"
        style={{ transformOrigin: '80px 150px', animationDirection: 'alternate' }}
      >
        {/* Three scalloped tiers, lowest first, each with a shaded right half. */}
        <path
          d="M80 62 L138 142 Q124 154 109 145 Q95 158 80 147 Q65 158 51 145 Q36 154 22 142 Z"
          fill="#14653f"
        />
        <path
          d="M80 36 L126 104 Q113 115 99 107 Q90 117 80 109 Q70 117 61 107 Q47 115 34 104 Z"
          fill="#1a7a4c"
        />
        <path d="M80 16 L113 68 Q102 77 91 70 Q80 80 69 70 Q58 77 47 68 Z" fill="#229060" />
        <path
          d="M80 16 L113 68 Q102 77 91 70 Q85 75 80 74 Z M80 74 L80 109 Q90 117 99 107 Q113 115 126 104 L96 60 Z M80 111 L80 147 Q95 158 109 145 Q124 154 138 142 L104 96 Z"
          fill="#000000"
          opacity="0.12"
        />
        {[
          [78, 48, '#e23b2e'],
          [94, 64, '#ffcf3f'],
          [62, 66, '#fff6dc'],
          [70, 94, '#ffcf3f'],
          [102, 98, '#e23b2e'],
          [48, 101, '#3f6fe0'],
          [88, 130, '#fff6dc'],
          [56, 136, '#e23b2e'],
          [116, 137, '#ffcf3f'],
        ].map(([x, y, fill], index) => (
          <circle
            key={index}
            cx={x}
            cy={y}
            r="5.5"
            fill={fill as string}
            className="motion-safe:animate-[glint_1.3s_ease-in-out_infinite_alternate]"
            style={{ animationDelay: `${index * -310}ms` }}
          />
        ))}
        <path
          d="M80 0 l5.6 11.6 12.8 1.8 -9.3 8.9 2.3 12.7 -11.4 -6.1 -11.4 6.1 2.3 -12.7 -9.3 -8.9 12.8 -1.8 z"
          fill="#ffcf3f"
          stroke="#c98d00"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>
      <Gift x={16} y={148} width={34} color="#c4161c" />
      <Gift x={108} y={154} width={28} color="#2753c9" />
    </svg>
  )
}

/** A wrapped box with a lid and a bow, standing on the line y = 176. */
function Gift({ x, y, width, color }: { x: number; y: number; width: number; color: string }) {
  const middle = x + width / 2
  return (
    <g>
      <rect x={x} y={y} width={width} height={176 - y} rx="2" fill={color} />
      <rect
        x={x - 3}
        y={y - 3}
        width={width + 6}
        height="9"
        rx="2"
        fill={color}
        stroke="#000000"
        strokeOpacity="0.2"
      />
      <rect x={middle - 3} y={y - 3} width="6" height={179 - y} fill="#ffcf3f" />
      <path
        d={`M${middle} ${y - 3} c-14 -16 -20 4 0 0 c20 4 14 -16 0 0 z`}
        fill="#ffcf3f"
        stroke="#c98d00"
        strokeLinejoin="round"
      />
    </g>
  )
}

/** One exploding firework. It bursts, fades and bursts again. */
export function Burst({
  color,
  delay = 0,
  className,
}: {
  color: string
  delay?: number
  className?: string
}) {
  return (
    <svg
      aria-hidden
      viewBox="-50 -50 100 100"
      strokeLinecap="round"
      className={cn(
        'pointer-events-none motion-safe:animate-[burst_4s_ease-out_infinite_both]',
        className,
      )}
      style={{ animationDelay: `${delay}ms`, color } as CSSProperties}
    >
      {/* Long and short rays that thicken outwards, stars at the short tips, a second colour inside. */}
      {Array.from({ length: 10 }, (_, index) => (
        <g key={index} transform={`rotate(${index * 36})`}>
          <path d="M-0.5 -19 L-2.4 -41 Q0 -47 2.4 -41 L0.5 -19 Z" fill="currentColor" />
          <g transform="rotate(18)">
            <path d="M0 -20 V-24" stroke="currentColor" strokeWidth="2" />
            <path
              d="M0 -38 Q0.8 -32.8 6 -32 Q0.8 -31.2 0 -26 Q-0.8 -31.2 -6 -32 Q-0.8 -32.8 0 -38 Z"
              fill="#fff6dc"
            />
            <path d="M0 -8 V-13" stroke="#35c3d6" strokeWidth="3.5" />
          </g>
          <circle cy="-13" r="2" fill="currentColor" />
        </g>
      ))}
      <circle r="4" fill="#fff6dc" />
    </svg>
  )
}

type Scene = 'carol' | 'fireworks'
type Pose = 'cheer' | 'sheet' | 'parol' | 'sparkler'

/** Where each pose puts the arms, from the shoulders at (±13, -52). */
const ARMS: Record<Pose, string> = {
  cheer: 'M-13 -52 L-28 -72 M13 -52 L28 -74',
  sheet: 'M-13 -50 L-15 -34 L-7 -40 M13 -50 L15 -34 L7 -40',
  parol: 'M-13 -52 L-22 -32 M13 -52 L28 -68',
  sparkler: 'M-13 -52 L-24 -34 M13 -52 L28 -70',
}

/** A spark at the end of a stick, spitting light. */
function Sparkler({ delay }: { delay: number }) {
  return (
    <g>
      <path d="M28 -70 L40 -94" stroke="#8a8f98" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(41 -97)">
        <g
          className="motion-safe:animate-[sparkle_0.5s_linear_infinite]"
          style={{ animationDelay: `${delay}ms` }}
        >
          {Array.from({ length: 10 }, (_, index) => (
            <path
              key={index}
              d={index % 2 ? 'M0 -4 V-13' : 'M0 -5 V-20'}
              transform={`rotate(${index * 36})`}
              stroke={index % 2 ? '#ff8a1f' : '#ffcf3f'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ))}
          <circle r="4" fill="#fff6dc" />
        </g>
      </g>
    </g>
  )
}

/** A parol, the star lantern carried when carolling. */
function Parol() {
  return (
    <g>
      <path d="M28 -68 L34 -100" stroke="#8a5a2b" strokeWidth="3.5" strokeLinecap="round" />
      <g transform="translate(35 -116)">
        <g className="motion-safe:animate-[glint_1s_ease-in-out_infinite_alternate]">
          <path
            d="M0 -22 L6 -7 L21 -7 L9 3 L13 19 L0 10 L-13 19 L-9 3 L-21 -7 L-6 -7 Z"
            fill="#ffcf3f"
            stroke="#e23b2e"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle r="6" fill="#e23b2e" />
        </g>
        <path d="M-13 19 l-4 12 M13 19 l4 12" stroke="#2bb6c9" strokeWidth="3" />
      </g>
    </g>
  )
}

/** One child, drawn around x = 0 with their feet at y = 0. */
function Kid({
  shirt,
  skin,
  hair,
  scene,
  pose,
  delay,
}: Record<'shirt' | 'skin' | 'hair', string> & {
  scene: Scene | 'play'
  pose: Pose
  delay: number
}) {
  const singing = scene === 'carol'
  return (
    <g
      className={
        singing
          ? 'motion-safe:animate-[sway_1.4s_ease-in-out_infinite_alternate]'
          : 'motion-safe:animate-[hop_0.9s_ease-in-out_infinite_alternate]'
      }
      style={{ animationDelay: `${delay}ms` }}
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="9">
        <path
          d={singing ? 'M-8 -28 L-10 -5 M8 -28 L10 -5' : 'M-8 -28 L-14 -5 M8 -28 L17 -10'}
          stroke="#26345e"
        />
        <path d={ARMS[pose]} stroke={skin} />
      </g>
      <path d="M-16 -28 Q-16 -60 0 -60 Q16 -60 16 -28 Z" fill={shirt} />
      <circle cy="-74" r="16" fill={skin} />
      <path d="M-16 -76 Q-14 -94 2 -91 Q18 -89 16 -74 Q6 -84 -16 -76 Z" fill={hair} />
      <circle cx="-6" cy="-73" r="2.2" fill="#2b1a12" />
      <circle cx="6" cy="-73" r="2.2" fill="#2b1a12" />
      {singing ? (
        <ellipse cy="-65" rx="4" ry="5.5" fill="#8e2b20" />
      ) : (
        <path d="M-7 -67 Q0 -59 7 -67 Z" fill="#8e2b20" />
      )}
      {scene === 'carol' && (
        <g>
          <path d="M-15 -84 Q-2 -112 20 -98 L14 -83 Z" fill="#e23b2e" />
          <rect x="-18" y="-89" width="35" height="8" rx="4" fill="#ffffff" />
          <circle cx="21" cy="-97" r="6" fill="#ffffff" />
        </g>
      )}
      {scene === 'fireworks' && (
        <g>
          <path d="M-11 -86 L2 -114 L13 -87 Z" fill="#ffcf3f" />
          <path d="M-6 -97 L8 -99" stroke="#f06bb5" strokeWidth="4" />
          <circle cx="2" cy="-115" r="5" fill="#35c3d6" />
        </g>
      )}
      {pose === 'sheet' && (
        <g>
          <path d="M-13 -48 L0 -44 L13 -48 L13 -30 L0 -26 L-13 -30 Z" fill="#fff8e9" />
          <path
            d="M0 -44 V-26 M-9 -40 l6 2 M-9 -35 l6 2 M9 -40 l-6 2 M9 -35 l-6 2"
            stroke="#8a8f98"
            strokeWidth="1.5"
          />
        </g>
      )}
      {pose === 'parol' && <Parol />}
      {pose === 'sparkler' && <Sparkler delay={delay} />}
    </g>
  )
}

const CAST: { shirt: string; skin: string; hair: string; at: string; delay: number }[] = [
  { shirt: '#2f6fe0', skin: '#c98a5e', hair: '#2b1a12', at: 'translate(42 144)', delay: 0 },
  {
    shirt: '#f2a900',
    skin: '#e6ac7e',
    hair: '#1c120c',
    at: 'translate(110 144) scale(1.12)',
    delay: -450,
  },
  {
    shirt: '#d8437f',
    skin: '#b97a52',
    hair: '#3a2317',
    at: 'translate(182 144) scale(0.9)',
    delay: -220,
  },
]

const POSES: Record<Scene, Pose[]> = {
  carol: ['sheet', 'sheet', 'parol'],
  fireworks: ['sparkler', 'cheer', 'sparkler'],
}

/** Eyes at the height of a head centred on (0, -74). */
function Eyes() {
  return (
    <g fill="#2b1a12">
      <circle cx="-6" cy="-73" r="2.2" />
      <circle cx="6" cy="-73" r="2.2" />
    </g>
  )
}

/** A tito who doesn’t know this one. Feet at y = 0. */
function Tito() {
  const skin = '#c98a5e'
  return (
    <g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="9">
        <path d="M-9 -28 L-12 -5 M9 -28 L12 -5" stroke="#26345e" />
        <path d="M-14 -52 L-24 -30" stroke={skin} />
      </g>
      <path d="M-18 -28 Q-19 -61 0 -61 Q19 -61 18 -28 Z" fill="#14794a" />
      <path d="M-6 -60 L0 -50 L6 -60" fill="none" stroke="#ffffff" strokeWidth="3" />
      <circle cy="-74" r="16" fill={skin} />
      <path
        d="M-16 -74 Q-18 -93 0 -92 Q18 -93 16 -74 Q12 -84 0 -83 Q-12 -84 -16 -74 Z"
        fill="#1c120c"
      />
      <Eyes />
      <path
        d="M-9 -80 L-3 -78 M9 -83 L3 -80"
        stroke="#2b1a12"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M-8 -65 Q-4 -70 0 -66 Q4 -70 8 -65 Q4 -63 0 -65 Q-4 -63 -8 -65 Z" fill="#2b1a12" />
      <path d="M-3 -60 L4 -61" stroke="#8e2b20" strokeWidth="2" strokeLinecap="round" />
      {/* The hand that scratches, drawn over the head. */}
      <g
        className="motion-safe:animate-[sway_0.5s_ease-in-out_infinite_alternate]"
        style={{ transformOrigin: '32px -62px' }}
      >
        <path
          d="M14 -52 L32 -62 L15 -88"
          fill="none"
          stroke={skin}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g className="motion-safe:animate-[hop_1s_ease-in-out_infinite_alternate]">
        <text
          x="-22"
          y="-96"
          textAnchor="middle"
          className="font-sign"
          fontSize="30"
          fill="#141c4d"
          transform="rotate(-12 -22 -96)"
        >
          ?
        </text>
      </g>
    </g>
  )
}

/** A lola who got it right, holding her whiteboard up high. */
function Lola() {
  const skin = '#d9a077'
  return (
    <g className="motion-safe:animate-[sway_1.8s_ease-in-out_infinite_alternate]">
      <path d="M-7 -12 V-4 M7 -12 V-4" stroke={skin} strokeWidth="7" strokeLinecap="round" />
      <path
        d="M-13 -52 L-30 -72 L-24 -98 M13 -52 L30 -72 L24 -98"
        fill="none"
        stroke={skin}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M-22 -10 Q-18 -61 0 -61 Q18 -61 22 -10 Z" fill="#b5179e" />
      <g fill="#ffffff">
        {[
          [-9, -38],
          [8, -44],
          [2, -24],
          [-13, -18],
          [13, -20],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="2.2" />
        ))}
      </g>
      <circle cy="-91" r="8" fill="#e4e6ee" stroke="#9499ab" strokeWidth="2" />
      <circle cy="-74" r="16" fill={skin} />
      <path
        d="M-17 -71 Q-19 -92 0 -90 Q19 -92 17 -71 Q13 -82 2 -84 Q-10 -81 -17 -71 Z"
        fill="#e4e6ee"
        stroke="#9499ab"
        strokeWidth="1.5"
      />
      <Eyes />
      <g fill="none" stroke="#3a2a55" strokeWidth="1.5">
        <circle cx="-6" cy="-73" r="5" />
        <circle cx="6" cy="-73" r="5" />
        <path d="M-1 -73 H1" />
      </g>
      <path d="M-7 -65 Q0 -57 7 -65 Z" fill="#8e2b20" />
      <rect
        x="-31"
        y="-134"
        width="62"
        height="38"
        rx="5"
        fill="#ffffff"
        stroke="#141c4d"
        strokeWidth="4"
      />
      <path
        d="M-13 -116 L-4 -107 L14 -124"
        fill="none"
        stroke="#0f8a4f"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g fill={skin}>
        <circle cx="-25" cy="-96" r="5" />
        <circle cx="25" cy="-96" r="5" />
      </g>
    </g>
  )
}

/** Three generations mid-game: one stumped, one right, one cheering. */
export function Family({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 230 150"
      className={cn('pointer-events-none overflow-visible', className)}
    >
      <ellipse cx="112" cy="146" rx="106" ry="5" fill="#000000" opacity="0.15" />
      <g transform="translate(46 144) scale(1.1)">
        <Tito />
      </g>
      <g transform="translate(119 144) scale(1.02)">
        <Lola />
      </g>
      <g transform="translate(188 132) scale(0.82)">
        <Kid shirt="#2f6fe0" skin="#b97a52" hair="#3a2317" pose="cheer" delay={-300} scene="play" />
      </g>
    </svg>
  )
}

/** Three children carolling or waving sparklers. */
export function Kids({ scene, className }: { scene: Scene; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 230 150"
      className={cn('pointer-events-none overflow-visible', className)}
    >
      <ellipse cx="112" cy="146" rx="106" ry="5" fill="#000000" opacity="0.15" />
      {CAST.map(({ at, ...kid }, index) => (
        <g key={index} transform={at}>
          <Kid {...kid} scene={scene} pose={POSES[scene][index]} />
        </g>
      ))}
      {scene === 'carol' &&
        [
          [20, 30, 0],
          [78, 4, -700],
          [138, 14, -1400],
        ].map(([x, y, delay]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <g
              className="motion-safe:animate-[float_2.1s_ease-out_infinite]"
              style={{ animationDelay: `${delay}ms` }}
              fill="#ffcf3f"
            >
              <ellipse cx="0" cy="16" rx="6" ry="4.5" />
              <path d="M5 16 V-4 Q12 0 15 6" fill="none" stroke="#ffcf3f" strokeWidth="2.5" />
            </g>
          </g>
        ))}
    </svg>
  )
}

/** Points along the two edges of the horn’s cone, from the mouthpiece (0) to the bell (1). */
const edge = (to: number, x: number, y: number) => `${12 + (x - 12) * to} ${92 + (y - 92) * to}`

/** A band around the cone, curved like the bell. */
function band(from: number, to: number) {
  const curve = (at: number) => edge(at, 110, 24)
  return `M${edge(from, 76, 20)} Q${curve(from)} ${edge(from, 110, 56)} L${edge(to, 110, 56)} Q${curve(to)} ${edge(to, 76, 20)} Z`
}

/** A torotot, the paper horn blown at midnight. It leaves room around itself to shake in. */
export function Torotot({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="-8 -18 156 130"
      className={cn('pointer-events-none overflow-visible', className)}
    >
      <g
        className="motion-safe:animate-[toot_2s_ease-in-out_infinite]"
        style={{ transformOrigin: '12px 92px' }}
      >
        <path d="M12 92 L76 20 Q110 24 110 56 Z" fill="#ffcf3f" />
        <path d={band(0.3, 0.45)} fill="#f0442f" />
        <path d={band(0.6, 0.75)} fill="#2bb6c9" />
        <path d={band(0.9, 1)} fill="#f06bb5" />
        <path d="M12 92 L76 20 Q84 34 40 74 Z" fill="#ffffff" opacity="0.25" />
        <ellipse cx="93" cy="38" rx="11" ry="24.5" transform="rotate(-45 93 38)" fill="#f06bb5" />
        <ellipse cx="93" cy="38" rx="6" ry="17" transform="rotate(-45 93 38)" fill="#7a1f57" />
        <circle cx="12" cy="92" r="7" fill="#f0442f" />
      </g>
      {/* Streamers and paper bits popping out of the bell. */}
      <g
        className="motion-safe:animate-[pop_2s_ease-out_infinite]"
        style={{ transformOrigin: '93px 38px' }}
      >
        <g fill="none" strokeWidth="4" strokeLinecap="round">
          <path d="M104 22 q4 -14 14 -10 t12 -12" stroke="#ffcf3f" />
          <path d="M112 36 q10 -8 16 0 t16 -2" stroke="#2bb6c9" />
          <path d="M94 14 q-8 -8 0 -16 t-2 -12" stroke="#f06bb5" />
        </g>
        <circle cx="128" cy="20" r="4" fill="#f0442f" />
        <circle cx="112" cy="-4" r="3.5" fill="#2bb6c9" />
        <circle cx="134" cy="48" r="3" fill="#ffcf3f" />
      </g>
    </svg>
  )
}
