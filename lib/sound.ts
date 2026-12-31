import { useGameStore } from '@/lib/game/store'

/** A pitched note, or a burst of filtered noise for swishes, thumps and cymbals. */
type Part = {
  at: number
  length: number
  volume: number
  /** Hz. For noise, where the filter starts. */
  pitch: number
  /** Slides to this pitch by the end. */
  to?: number
  /** An oscillator shape, or noise through a filter. */
  wave: OscillatorType | BiquadFilterType
  /** Seconds to reach full volume. Short is a hit, long is a swell. */
  rise?: number
  /** Cuts the highs above this, so buzzy waves don't sound harsh. */
  soft?: number
}

function note(
  at: number,
  pitch: number,
  length: number,
  volume: number,
  more: Partial<Part> = {},
): Part {
  return { at, pitch, length, volume, wave: 'triangle', ...more }
}

function noise(
  at: number,
  length: number,
  volume: number,
  wave: 'lowpass' | 'bandpass' | 'highpass',
  pitch: number,
  more: Partial<Part> = {},
): Part {
  return { at, length, volume, wave, pitch, ...more }
}

/** A struck bell: the note with two quieter, shorter overtones. */
const bell = (at: number, pitch: number, length = 0.4, volume = 0.25): Part[] => [
  note(at, pitch, length, volume, { wave: 'sine' }),
  note(at, pitch * 2, length * 0.6, volume * 0.35, { wave: 'sine' }),
  note(at, pitch * 3, length * 0.3, volume * 0.15, { wave: 'sine' }),
]

/** Two slightly detuned saws with the highs cut, which reads as a small brass section. */
const brass = (at: number, pitch: number, length: number, volume = 0.13): Part[] =>
  [pitch, pitch * 1.006].map((tuned) =>
    note(at, tuned, length, volume, { wave: 'sawtooth', soft: 2600, rise: 0.02 }),
  )

/** A low drum: a falling note under a dull thud. */
const drum = (at: number, volume = 0.45): Part[] => [
  note(at, 160, 0.4, volume, { wave: 'sine', to: 55 }),
  noise(at, 0.18, volume * 0.5, 'lowpass', 500, { to: 120 }),
]

export const SOUNDS = {
  /** The board is dealt. */
  start: [523, 587, 659, 784, 880, 1047].flatMap((pitch, index) => [
    note(index * 0.11, pitch * 0.75, 0.12, 0.2, { wave: 'sine', to: pitch }),
    noise(index * 0.11, 0.05, 0.08, 'highpass', 3000),
  ]),
  /** A card swoops up to fill the screen. */
  open: [
    noise(0, 0.42, 0.22, 'bandpass', 350, { to: 2800, rise: 0.3 }),
    note(0.04, 262, 0.22, 0.22, { to: 784 }),
    ...bell(0.3, 1047, 0.3, 0.12),
  ],
  /** The last seconds, like a wood block: high, then low. */
  tick: [note(0, 1500, 0.09, 0.3, { wave: 'sine', to: 1000 })],
  tock: [note(0, 1100, 0.09, 0.3, { wave: 'sine', to: 740 })],
  /** A reel or a light moving on one place. */
  spin: [note(0, 1900, 0.035, 0.16, { to: 1200 })],
  timeUp: [
    note(0, 147, 0.6, 0.2, { wave: 'square', soft: 1400 }),
    note(0, 152, 0.6, 0.2, { wave: 'square', soft: 1400 }),
    ...drum(0, 0.3),
  ],
  reveal: [
    noise(0, 0.2, 0.12, 'bandpass', 900, { to: 3000, rise: 0.12 }),
    ...bell(0.08, 523),
    ...bell(0.15, 659),
    ...bell(0.22, 988, 0.6),
  ],
  mark: [note(0, 480, 0.1, 0.3, { wave: 'sine', to: 960 })],
  unmark: [note(0, 660, 0.1, 0.22, { wave: 'sine', to: 330 })],
  /** Chips pushed in. */
  allIn: [
    ...[0, 0.05, 0.11].map((at) => noise(at, 0.045, 0.2, 'highpass', 4200)),
    note(0.1, 300, 0.3, 0.25, { to: 1200 }),
    ...bell(0.34, 1319, 0.35, 0.15),
  ],
  score: [
    ...drum(0, 0.22),
    ...[784, 988, 1175].flatMap((pitch, index) => bell(index * 0.07, pitch, 0.22, 0.22)),
    ...bell(0.21, 1568, 0.55),
  ],
  miss: [
    note(0, 330, 0.24, 0.28, { to: 294 }),
    note(0.22, 247, 0.5, 0.3, { to: 165 }),
    note(0.22, 250, 0.5, 0.1, { wave: 'sawtooth', soft: 700, to: 167 }),
  ],
  power: [
    ...[440, 554, 659, 880].flatMap((pitch, index) => brass(index * 0.06, pitch, 0.22)),
    ...brass(0.24, 1109, 0.55),
    noise(0.24, 0.6, 0.12, 'highpass', 5000),
    ...bell(0.3, 1760, 0.5, 0.12),
  ],
  /** Builds under the “Power-up!” title. */
  charge: [
    noise(0, 1.3, 0.2, 'bandpass', 250, { to: 3500, rise: 1.1 }),
    note(0, 110, 1.3, 0.18, { wave: 'sawtooth', soft: 1800, to: 660, rise: 1 }),
    ...drum(1.28, 0.4),
  ],
  attack: [
    noise(0, 0.32, 0.4, 'lowpass', 2800, { to: 180 }),
    note(0, 520, 0.38, 0.22, { wave: 'sawtooth', soft: 2200, to: 70 }),
    ...drum(0.06, 0.4),
  ],
  step: [...drum(0, 0.4), ...bell(0, 392, 0.35, 0.18), ...bell(0.09, 523, 0.35, 0.18)],
  win: [
    ...drum(0),
    ...brass(0, 392, 0.14),
    ...brass(0.14, 523, 0.14),
    ...brass(0.28, 659, 0.14),
    ...brass(0.42, 784, 0.28),
    ...brass(0.74, 659, 0.14),
    ...drum(0.9),
    ...[523, 659, 784, 1047].flatMap((pitch) => brass(0.9, pitch, 1.3, 0.09)),
    noise(0.9, 1.1, 0.14, 'highpass', 5500),
    ...bell(1.02, 2093, 0.7, 0.08),
  ],
  /** The final question is here: two heartbeats, a hit, and a chord that hangs. */
  final: [
    ...drum(0, 0.5),
    ...drum(0.24, 0.3),
    ...drum(0.62, 0.55),
    ...[294, 392, 440].flatMap((pitch) => brass(0.62, pitch, 1.4, 0.07)),
    noise(0.62, 1.2, 0.08, 'highpass', 6000),
  ],
  /** An award card turns over. */
  flip: [
    noise(0, 0.3, 0.18, 'bandpass', 600, { to: 3200, rise: 0.2 }),
    ...bell(0.34, 784),
    ...bell(0.42, 1175, 0.5),
  ],
  /** Teams trading places. */
  swap: [noise(0, 0.5, 0.18, 'bandpass', 2400, { to: 500, rise: 0.25 })],
  /** A new team in front. */
  leader: [...bell(0, 784, 0.25), ...bell(0.1, 1047, 0.25), ...bell(0.2, 1319, 0.6)],
} satisfies Record<string, Part[]>

export type Sound = keyof typeof SOUNDS

type Beep = { at: number; pitch: number; length: number; wave?: OscillatorType; volume?: number }

const beeps = (pitches: number[], gap: number, length: number, wave?: OscillatorType): Beep[] =>
  pitches.map((pitch, index) => ({ at: index * gap, pitch, length, wave }))

const TICK: Beep[] = [{ at: 0, pitch: 880, length: 0.06, wave: 'square', volume: 0.4 }]
const MARK: Beep[] = [{ at: 0, pitch: 740, length: 0.08, wave: 'triangle' }]
const REVEAL = beeps([392, 523, 659], 0.08, 0.2, 'triangle')

/** “Less”: the plainer sounds the game had first. Moments that were silent then stay silent. */
export const LESS_SOUNDS: Record<Sound, Beep[]> = {
  start: [],
  open: beeps([330, 494], 0.07, 0.12, 'triangle'),
  tick: TICK,
  tock: TICK,
  spin: TICK,
  timeUp: beeps([392, 294, 196], 0.16, 0.22, 'square'),
  reveal: REVEAL,
  mark: MARK,
  unmark: MARK,
  allIn: MARK,
  score: beeps([523, 659, 784, 1047], 0.07, 0.2, 'triangle'),
  miss: beeps([262, 220], 0.16, 0.24, 'triangle'),
  power: beeps([440, 554, 659, 880, 1109], 0.06, 0.25, 'sawtooth'),
  charge: beeps([131, 156, 185, 220, 262, 311, 370, 440], 0.07, 0.16, 'sawtooth'),
  attack: beeps([330, 247, 165], 0.1, 0.25, 'sawtooth'),
  step: beeps([392, 494], 0.1, 0.25, 'triangle'),
  win: beeps([523, 523, 523, 698, 880, 1047], 0.13, 0.45, 'triangle'),
  final: [],
  flip: REVEAL,
  swap: [],
  leader: [],
}

let context: AudioContext | undefined
let output: AudioNode | undefined
let hiss: AudioBuffer | undefined

/** Everything goes through one limiter, so sounds that overlap don't crackle. */
function limiter(audio: AudioContext) {
  const node = audio.createDynamicsCompressor()
  node.threshold.value = -12
  node.knee.value = 6
  node.ratio.value = 12
  node.attack.value = 0.003
  node.release.value = 0.2
  // Browsers turn a limited signal back up, so this brings the level down to match.
  const level = audio.createGain()
  level.gain.value = 0.55
  node.connect(level).connect(audio.destination)
  return node
}

/** Two seconds of hiss, made once and shared by every noise. */
function whiteNoise(audio: AudioContext) {
  const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1
  return buffer
}

function schedule(audio: AudioContext, part: Part) {
  const { at, pitch, to, length, volume, wave, rise = 0.006, soft } = part
  const start = audio.currentTime + at
  const end = start + length
  const gain = audio.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.linearRampToValueAtTime(volume, start + Math.min(rise, length * 0.85))
  gain.gain.exponentialRampToValueAtTime(0.0001, end)
  gain.connect((output ??= limiter(audio)))

  let source: AudioScheduledSourceNode
  if (wave === 'lowpass' || wave === 'bandpass' || wave === 'highpass') {
    const buffer = audio.createBufferSource()
    const filter = audio.createBiquadFilter()
    buffer.buffer = hiss ??= whiteNoise(audio)
    filter.type = wave
    filter.frequency.setValueAtTime(pitch, start)
    if (to) filter.frequency.exponentialRampToValueAtTime(to, end)
    buffer.connect(filter).connect(gain)
    source = buffer
  } else {
    const oscillator = audio.createOscillator()
    oscillator.type = wave as OscillatorType
    oscillator.frequency.setValueAtTime(pitch, start)
    if (to) oscillator.frequency.exponentialRampToValueAtTime(to, end)
    if (soft) {
      const filter = audio.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = soft
      oscillator.connect(filter).connect(gain)
    } else {
      oscillator.connect(gain)
    }
    source = oscillator
  }
  source.start(start)
  source.stop(end)
}

function beep(audio: AudioContext, { at, pitch, length, wave = 'sine', volume = 0.35 }: Beep) {
  const start = audio.currentTime + at
  const oscillator = audio.createOscillator()
  const gain = audio.createGain()
  oscillator.type = wave
  oscillator.frequency.value = pitch
  gain.gain.setValueAtTime(wave === 'sawtooth' || wave === 'square' ? volume / 2 : volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  oscillator.connect(gain).connect(audio.destination)
  oscillator.start(start)
  oscillator.stop(start + length)
}

/** Starting the sound system can stall a frame or two, so do it before the first card is opened. */
export function prepareSound() {
  try {
    if (typeof AudioContext !== 'undefined' && navigator.userActivation?.hasBeenActive) {
      context ??= new AudioContext()
      output ??= limiter(context)
      hiss ??= whiteNoise(context)
    }
  } catch {
    // The game is fine without sound.
  }
}

/** Sounds are made in the browser, so there are no files to load or license. */
export function playSound(sound: Sound) {
  const { muted, lessSound } = useGameStore.getState()
  if (muted || typeof AudioContext === 'undefined') return
  // Browsers block sound until the first click or key press.
  if (!navigator.userActivation?.hasBeenActive) return
  // Sounds are played in the middle of game actions, so a failure here must never stop one.
  try {
    context ??= new AudioContext()
    if (context.state !== 'running') void context.resume().catch(() => {})
    if (lessSound) for (const part of LESS_SOUNDS[sound]) beep(context, part)
    else for (const part of SOUNDS[sound]) schedule(context, part)
  } catch {
    // The game is fine without sound.
  }
}

/** A soft, low thump for a firework. */
export function playBoom(big: boolean) {
  if (useGameStore.getState().muted || context?.state !== 'running') return
  try {
    const length = big ? 0.9 : 0.5
    schedule(context, noise(0, length, big ? 0.4 : 0.2, 'lowpass', big ? 700 : 900, { to: 70 }))
  } catch {
    // The game is fine without sound.
  }
}
