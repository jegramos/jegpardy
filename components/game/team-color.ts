import type { CSSProperties } from 'react'

const TEAM_COLORS: [color: string, ink: string][] = [
  ['#d62a1c', '#ffffff'],
  ['#1f4fe0', '#ffffff'],
  ['#ffc91f', '#141c4d'],
  ['#08794a', '#ffffff'],
  ['#ff8a1f', '#141c4d'],
  ['#bb1873', '#ffffff'],
  ['#35c3d6', '#141c4d'],
  ['#6b3fd4', '#ffffff'],
  ['#8a4b1f', '#ffffff'],
  ['#9bd13c', '#141c4d'],
  ['#f49cbf', '#141c4d'],
  ['#5b6577', '#ffffff'],
]

export function teamColor(color: number) {
  const [team, ink] = TEAM_COLORS[color % TEAM_COLORS.length]
  return { '--team': team, '--team-ink': ink } as CSSProperties
}

/** The next colour no other team has, so two teams never look alike. */
export function nextFreeColor(taken: number[], after = -1) {
  for (let step = 1; step <= TEAM_COLORS.length; step++) {
    const color = (after + step + TEAM_COLORS.length) % TEAM_COLORS.length
    if (!taken.includes(color)) return color
  }
  return Math.max(after, 0)
}
