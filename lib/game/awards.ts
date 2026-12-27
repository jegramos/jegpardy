import { ordinal, ranked } from './ranks'
import type { Team } from './schema'

export type AwardId = 'correct' | 'comeback' | 'close' | 'attacked'
export type Award = { id: AwardId; title: string; detail: string; winners: Team[] }

type Ranked = Team & { rank: number }

/** Teams with the highest value, or none when nobody stands out. */
function best(teams: Ranked[], value: (team: Ranked) => number) {
  const top = Math.max(...teams.map(value))
  const winners = teams.filter((team) => value(team) === top)
  return top > 0 && winners.length <= 2 ? { winners, top } : null
}

const times = (count: number) => (count === 1 ? 'once' : count === 2 ? 'twice' : `${count} times`)

/** What to celebrate besides the score. Awards that nobody clearly won are left out. */
export function awardsFor(all: Team[]): Award[] {
  const teams = ranked(all)
  const awards: Award[] = []

  const attacked = best(teams, (team) => team.attacked)
  if (attacked) {
    const detail = `Hit by a power-up ${times(attacked.top)}`
    awards.push({ id: 'attacked', title: 'Most picked on', detail, winners: attacked.winners })
  }

  const runnersUp = teams.filter((team) => team.rank === 2)
  const gap = runnersUp.length ? teams[0].score - runnersUp[0].score : 0
  if (runnersUp.length && runnersUp.length <= 2 && gap <= teams[0].score * 0.2) {
    const detail = `Only ${gap} points from winning`
    awards.push({ id: 'close', title: 'So close', detail, winners: runnersUp })
  }

  const comeback = best(teams, (team) => team.worstRank - team.rank)
  if (comeback) {
    const climbs = new Set(
      comeback.winners.map((team) => `${ordinal(team.worstRank)} to ${ordinal(team.rank)}`),
    )
    const detail = climbs.size === 1 ? `From ${[...climbs][0]}` : `Climbed ${comeback.top} places`
    awards.push({ id: 'comeback', title: 'Biggest comeback', detail, winners: comeback.winners })
  }

  const correct = best(teams, (team) => team.correct)
  if (correct) {
    const detail = `${correct.top} correct ${correct.top === 1 ? 'answer' : 'answers'}`
    awards.push({ id: 'correct', title: 'Big brain', detail, winners: correct.winners })
  }
  return awards
}
