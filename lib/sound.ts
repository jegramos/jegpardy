import { useGameStore } from '@/lib/game/store'

type Note = { at: number; pitch: number; length: number; wave?: OscillatorType; volume?: number }

const notes = (pitches: number[], gap: number, length: number, wave?: OscillatorType): Note[] =>
  pitches.map((pitch, index) => ({ at: index * gap, pitch, length, wave }))

const SOUNDS = {
  open: notes([330, 494], 0.07, 0.12, 'triangle'),
  tick: [{ at: 0, pitch: 880, length: 0.06, wave: 'square', volume: 0.4 }],
  timeUp: notes([392, 294, 196], 0.16, 0.22, 'square'),
  reveal: notes([392, 523, 659], 0.08, 0.2, 'triangle'),
  mark: [{ at: 0, pitch: 740, length: 0.08, wave: 'triangle' }],
  score: notes([523, 659, 784, 1047], 0.07, 0.2, 'triangle'),
  miss: notes([262, 220], 0.16, 0.24, 'triangle'),
  power: notes([440, 554, 659, 880, 1109], 0.06, 0.25, 'sawtooth'),
  charge: notes([131, 156, 185, 220, 262, 311, 370, 440], 0.07, 0.16, 'sawtooth'),
  attack: notes([330, 247, 165], 0.1, 0.25, 'sawtooth'),
  step: notes([392, 494], 0.1, 0.25, 'triangle'),
  win: notes([523, 523, 523, 698, 880, 1047], 0.13, 0.45, 'triangle'),
} satisfies Record<string, Note[]>

export type Sound = keyof typeof SOUNDS

let context: AudioContext | undefined

/** Starting the sound system can stall a frame or two, so do it before the first card is opened. */
export function prepareSound() {
  if (typeof AudioContext !== 'undefined' && navigator.userActivation?.hasBeenActive) {
    context ??= new AudioContext()
  }
}

/** Sounds are made in the browser, so there are no files to load or license. */
export function playSound(sound: Sound) {
  if (useGameStore.getState().muted || typeof AudioContext === 'undefined') return
  // Browsers block sound until the first click or key press.
  if (!navigator.userActivation?.hasBeenActive) return
  context ??= new AudioContext()
  if (context.state !== 'running') void context.resume()
  const list: Note[] = SOUNDS[sound]
  for (const { at, pitch, length, wave = 'sine', volume = 0.35 } of list) {
    const start = context.currentTime + at
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = wave
    oscillator.frequency.value = pitch
    gain.gain.setValueAtTime(wave === 'sawtooth' || wave === 'square' ? volume / 2 : volume, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + length)
  }
}

let noise: AudioBuffer | undefined

/** A soft, low thump for a firework. */
export function playBoom(big: boolean) {
  if (useGameStore.getState().muted || context?.state !== 'running') return
  if (!noise) {
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate)
    const samples = noise.getChannelData(0)
    for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1
  }
  const start = context.currentTime
  const length = big ? 0.9 : 0.5
  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const gain = context.createGain()
  source.buffer = noise
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(big ? 700 : 900, start)
  filter.frequency.exponentialRampToValueAtTime(70, start + length)
  gain.gain.setValueAtTime(big ? 0.4 : 0.2, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  source.connect(filter).connect(gain).connect(context.destination)
  source.start(start)
  source.stop(start + length)
}
