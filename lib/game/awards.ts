import { ordinal, ranked } from './ranks'
import type { Team } from './schema'

export type AwardId =
  'correct' | 'comeback' | 'close' | 'attacked' | 'streak' | 'bet' | 'topCards' | 'powerUps'
export type Award = { id: AwardId; title: string; detail: string; winners: Team[] }

type Ranked = Team & { rank: number }

/** More than this and the screen gets too small to read. */
const MOST_SHOWN = 4

/** Which awards make the cut when there are too many, best story first. */
const PRIORITY: AwardId[] = [
  'close',
  'comeback',
  'bet',
  'streak',
  'correct',
  'powerUps',
  'topCards',
  'attacked',
]

/** Teams with the highest value, or none when nobody stands out. */
function best(teams: Ranked[], value: (team: Ranked) => number, least = 1) {
  const top = Math.max(...teams.map(value))
  const winners = teams.filter((team) => value(team) === top)
  return top >= least && winners.length <= 2 ? { winners, top } : null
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

  const powerUps = best(teams, (team) => team.powerUps, 2)
  if (powerUps) {
    const detail = `Landed ${powerUps.top} power-ups`
    awards.push({ id: 'powerUps', title: 'Power magnet', detail, winners: powerUps.winners })
  }

  const comeback = best(teams, (team) => team.worstRank - team.rank)
  if (comeback) {
    const climbs = new Set(
      comeback.winners.map((team) => `${ordinal(team.worstRank)} to ${ordinal(team.rank)}`),
    )
    const detail = climbs.size === 1 ? `From ${[...climbs][0]}` : `Climbed ${comeback.top} places`
    awards.push({ id: 'comeback', title: 'Biggest comeback', detail, winners: comeback.winners })
  }

  const bet = best(teams, (team) => team.bestBet)
  if (bet) {
    const detail = `Bet ${bet.top} on the final and got it`
    awards.push({ id: 'bet', title: 'High roller', detail, winners: bet.winners })
  }

  const topCards = best(teams, (team) => team.topCards, 2)
  if (topCards) {
    const detail = `Got ${topCards.top} of the biggest cards`
    awards.push({
      id: 'topCards',
      title: 'Big-ticket hunter',
      detail,
      winners: topCards.winners,
    })
  }

  const streak = best(teams, (team) => team.bestStreak, 3)
  if (streak) {
    const detail = `${streak.top} right answers in a row`
    awards.push({ id: 'streak', title: 'On fire', detail, winners: streak.winners })
  }

  const correct = best(teams, (team) => team.correct)
  if (correct) {
    const detail = `${correct.top} correct ${correct.top === 1 ? 'answer' : 'answers'}`
    awards.push({ id: 'correct', title: 'Big brain', detail, winners: correct.winners })
  }
  return pickShown(awards)
}

/** Keeps the best few, giving a team without an award the first chance at one. */
function pickShown(awards: Award[]) {
  const byPriority = PRIORITY.flatMap((id) => awards.filter((award) => award.id === id))
  const honored = new Set<string>()
  const shown = new Set<Award>()
  for (const award of byPriority) {
    if (shown.size === MOST_SHOWN || award.winners.every((team) => honored.has(team.id))) continue
    award.winners.forEach((team) => honored.add(team.id))
    shown.add(award)
  }
  for (const award of byPriority) {
    if (shown.size === MOST_SHOWN) break
    shown.add(award)
  }
  return awards.filter((award) => shown.has(award))
}
