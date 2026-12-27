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
