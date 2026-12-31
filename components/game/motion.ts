'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

gsap.registerPlugin(useGSAP)
// Some parts, like score changes, are only there some of the time.
gsap.config({ nullTargetWarn: false })

export { gsap, useGSAP }

/** Overshoots a little before it settles. */
export const POP = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

/**
 * Brings an element in from `from`. The browser runs it itself, so moving and fading stay smooth
 * while the page is busy. Times are in milliseconds.
 */
export function enter(
  element: Element,
  from: Keyframe,
  { duration = 450, delay = 0, easing = POP } = {},
) {
  return element.animate([from, {}], { duration, delay, easing, fill: 'backwards' })
}

export function reducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches
}
