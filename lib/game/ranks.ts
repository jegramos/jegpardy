import type { Team } from './schema'

/** Tied teams share a rank, so two leaders are both 1st and the next team is 3rd. */
export function rankOf(score: number, scores: number[]) {
  return scores.filter((other) => other > score).length + 1
}

export function ranked<T extends Pick<Team, 'score'>>(teams: T[]): (T & { rank: number })[] {
  const scores = teams.map((team) => team.score)
  return teams
    .map((team) => ({ ...team, rank: rankOf(team.score, scores) }))
    .sort((a, b) => a.rank - b.rank)
}

export function ordinal(rank: number) {
  const teen = rank % 100 >= 11 && rank % 100 <= 13
  return `${rank}${teen ? 'th' : (['th', 'st', 'nd', 'rd'][rank % 10] ?? 'th')}`
}
