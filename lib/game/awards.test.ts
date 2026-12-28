import { expect, test } from 'vitest'
import { awardsFor } from './awards'
import type { Team } from './schema'

const team = (name: string, score: number, more: Partial<Team> = {}): Team => ({
  id: name,
  name,
  color: 0,
  score,
  double: false,
  twoGuesses: false,
  correct: 0,
  attacked: 0,
  worstRank: 1,
  streak: 0,
  bestStreak: 0,
  topCards: 0,
  powerUps: 0,
  bestBet: 0,
  ...more,
})

const summary = (teams: Team[]) =>
  awardsFor(teams).map((award) => [
    award.id,
    award.winners.map((winner) => winner.name).join('+'),
    award.detail,
  ])

test('gives each award to the team that stands out', () => {
  expect(
    summary([
      team('A', 1000, { correct: 9, worstRank: 3 }),
      team('B', 900, { correct: 9, attacked: 2, worstRank: 2 }),
      team('C', 100, { correct: 1, attacked: 1, worstRank: 3 }),
    ]),
  ).toEqual([
    ['attacked', 'B', 'Hit by a power-up twice'],
    ['close', 'B', 'Only 100 points from winning'],
    ['comeback', 'A', 'From 3rd to 1st'],
    ['correct', 'A+B', '9 correct answers'],
  ])
})

test('leaves out awards that nobody clearly won', () => {
  // Nothing happened, a tie for first, a runner-up far behind, and too many equals.
  expect(summary([team('A', 0), team('B', 0)])).toEqual([])
  expect(summary([team('A', 500), team('B', 500), team('C', 450)])).toEqual([])
  expect(summary([team('A', 1000), team('B', 500)])).toEqual([])
  const same = ['A', 'B', 'C'].map((name) => team(name, 0, { correct: 2 }))
  expect(summary(same)).toEqual([])
})

test('streaks, bets, big cards and power-ups earn awards', () => {
  expect(
    summary([
      team('A', 2000, { bestStreak: 4 }),
      team('B', 900, { bestBet: 300 }),
      team('C', 800, { topCards: 2 }),
      team('D', 700, { powerUps: 3 }),
    ]),
  ).toEqual([
    ['powerUps', 'D', 'Landed 3 power-ups'],
    ['bet', 'B', 'Bet 300 on the final and got it'],
    ['topCards', 'C', 'Got 2 of the biggest cards'],
    ['streak', 'A', '4 right answers in a row'],
  ])
})

test('shows four at most, and spreads them across teams', () => {
  const shown = summary([
    team('A', 1000, { correct: 9, bestStreak: 5, topCards: 3, powerUps: 3 }),
    team('B', 900, { attacked: 1, worstRank: 3 }),
    team('C', 100),
  ])
  expect(shown).toHaveLength(4)
  expect(shown.map(([id]) => id)).toEqual(['close', 'comeback', 'streak', 'correct'])
})
