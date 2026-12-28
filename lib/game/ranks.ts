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

/**
 * Ranked teams where tied ones keep the order they already had. `history` holds earlier
 * scores, oldest first.
 */
export function rankedByHistory<T extends Pick<Team, 'id' | 'score'>>(
  teams: T[],
  history: Record<string, number>[],
) {
  const order = [...teams]
  for (const scores of history) {
    order.sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0))
  }
  return ranked(order)
}

/** Whether a team went ahead of one with points that it was behind or level with. */
export function overtook(
  before: Pick<Team, 'id' | 'score'>[],
  after: Pick<Team, 'id' | 'score'>[],
) {
  const was = new Map(before.map((team) => [team.id, team.score]))
  return after.some((team) =>
    after.some(
      (other) =>
        was.get(other.id)! > 0 &&
        was.get(team.id)! <= was.get(other.id)! &&
        team.score > other.score,
    ),
  )
}

export function ordinal(rank: number) {
  const teen = rank % 100 >= 11 && rank % 100 <= 13
  return `${rank}${teen ? 'th' : (['th', 'st', 'nd', 'rd'][rank % 10] ?? 'th')}`
}
