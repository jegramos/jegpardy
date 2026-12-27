'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

gsap.registerPlugin(useGSAP)
// Some parts, like score changes, are only there some of the time.
gsap.config({ nullTargetWarn: false })

export { gsap, useGSAP }

export function reducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches
}
