import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { useGameStore } from '@/lib/game/store'
import { LESS_SOUNDS, playSound, SOUNDS, type Sound } from './sound'

/** Refuses what a real browser refuses: times before zero, and ramps towards zero or below. */
function param() {
  const check = (value: number, time: number, above: number) => {
    if (!Number.isFinite(value) || !Number.isFinite(time) || time < 0 || value <= above) {
      throw new RangeError(`bad value ${value} at ${time}`)
    }
  }
  return {
    value: 0,
    setValueAtTime: (value: number, time: number) => check(value, time, -Infinity),
    linearRampToValueAtTime: (value: number, time: number) => check(value, time, -Infinity),
    exponentialRampToValueAtTime: (value: number, time: number) => check(value, time, 0),
  }
}

let started = 0
let broken = false

const node = () => ({
  connect: (next: unknown) => next,
  start: () => started++,
  stop: () => {},
  gain: param(),
  frequency: param(),
  threshold: param(),
  knee: param(),
  ratio: param(),
  attack: param(),
  release: param(),
})

class FakeAudio {
  currentTime = 0
  sampleRate = 100
  state = 'running'
  destination = {}
  resume = () => Promise.resolve()
  createGain = node
  createBiquadFilter = node
  createBufferSource = node
  createDynamicsCompressor = node
  createBuffer = () => ({ getChannelData: () => new Float32Array(200) })
  createOscillator = () => {
    if (broken) throw new Error('no sound on this device')
    return node()
  }
}

beforeEach(() => {
  started = 0
  broken = false
  vi.stubGlobal('AudioContext', FakeAudio)
  vi.stubGlobal('navigator', { userActivation: { hasBeenActive: true } })
})

afterEach(() => {
  vi.unstubAllGlobals()
  useGameStore.setState({ muted: false, lessSound: false })
})

test.each(Object.keys(SOUNDS) as Sound[])('plays every part of “%s”', (sound) => {
  playSound(sound)
  expect(started).toBe(SOUNDS[sound].length)
})

test.each(Object.keys(LESS_SOUNDS) as Sound[])('plays the plainer “%s” on Less', (sound) => {
  useGameStore.getState().setSound('less')
  playSound(sound)
  expect(started).toBe(LESS_SOUNDS[sound].length)
})

test('stays quiet when muted', () => {
  useGameStore.getState().setSound('muted')
  playSound('win')
  expect(started).toBe(0)
})

test('never throws into the game when the browser’s sound fails', () => {
  broken = true
  expect(() => playSound('open')).not.toThrow()
})
