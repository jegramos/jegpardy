export const POWER_POINTS = 200
export const HALVE_LIMIT = 500

export type PowerUp = {
  /** Its number, from 1 to 6. Saved games use it. */
  roll: number
  name: string
  rule: string
  /** Who the winner has to pick, if anyone. */
  target?: 'friend' | 'rival'
}

export const POWER_UPS: PowerUp[] = [
  { roll: 1, name: 'Double', rule: 'Your next correct answer is worth 2x.' },
  { roll: 2, name: 'Bonus', rule: 'You get 200 right away.' },
  {
    roll: 3,
    name: 'Two Guesses',
    rule: 'Write two answers on the next question. Either can be right.',
  },
  { roll: 4, name: 'High Five', rule: 'You and a team you pick each get 200.', target: 'friend' },
  { roll: 5, name: 'Steal', rule: 'Take 200 from a rival.', target: 'rival' },
  {
    roll: 6,
    name: 'Halve',
    rule: 'Cut a rival’s score in half. They lose 500 at most.',
    target: 'rival',
  },
]

export function powerUpFor(roll: number) {
  return POWER_UPS[roll - 1]
}
