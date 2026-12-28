import { describe, expect, test } from 'vitest'
import { createBoard } from '@/lib/boards/board'
import type { Board } from '@/lib/boards/schema'
import {
  cardsLeft,
  play,
  startGame,
  targetsFor,
  undo,
  usefulRolls,
  type Action,
  type Rng,
} from './engine'
import { ordinal, overtook, ranked, rankedByHistory } from './ranks'
import { gameSchema, type Game, type Settings } from './schema'

const settings: Settings = {
  seconds: 45,
  powerUps: false,
  wrongLosesPoints: false,
  picker: 'last',
  standingsEvery: 0,
  finalQuestion: false,
}

function fullBoard(columns = 3, rows = 3): Board {
  const board = createBoard('Test', columns, rows)
  return {
    ...board,
    final: { question: 'Final?', answer: 'Yes' },
    columns: board.columns.map((column) => ({
      ...column,
      cards: column.cards.map((card) => ({ ...card, question: 'Q', answer: 'A' })),
    })),
  }
}

function newGame(teams = 3, change: Partial<Settings> = {}, board = fullBoard()) {
  const names = Array.from({ length: teams }, (_, index) => ({ name: `T${index}`, color: index }))
  return startGame(board, names, { ...settings, ...change }, () => 0)
}

/** Plays a card, marking teams by their position. */
function playCard(game: Game, column: number, row: number, right: number[], rng: Rng = () => 0) {
  const actions: Action[] = [
    { type: 'open', column, row },
    { type: 'reveal' },
    ...right.map((index): Action => ({ type: 'mark', teamId: game.state.teams[index].id })),
    { type: 'score' },
  ]
  return actions.reduce((current, action) => play(current, action, rng), game)
}

const scores = (game: Game) => game.state.teams.map((team) => team.score)

function setScores(game: Game, values: number[]): Game {
  const teams = game.state.teams.map((team, index) => ({ ...team, score: values[index] }))
  return { ...game, state: { ...game.state, teams } }
}

/** Rolls a chosen side for team 0, who has just won a power-up. */
function rollFor(game: Game, side: number) {
  const withPower: Game = {
    ...game,
    state: {
      ...game.state,
      phase: 'powerUp',
      powerUp: {
        winnerId: game.state.teams[0].id,
        roll: null,
        targetId: null,
        amount: 0,
        done: false,
      },
    },
  }
  const sides = usefulRolls(withPower)
  expect(sides).toContain(side)
  return play(withPower, { type: 'roll' }, () => (sides.indexOf(side) + 0.5) / sides.length)
}

const target = (game: Game, index: number) =>
  play(game, { type: 'target', teamId: game.state.teams[index].id })

describe('scoring', () => {
  test('several teams score on the same card', () => {
    const game = playCard(newGame(), 0, 1, [0, 2])
    expect(scores(game)).toEqual([200, 0, 200])
    expect(game.state).toMatchObject({ phase: 'board', used: ['0-1'], cardsPlayed: 1 })
  })

  test('no one right uses up the card and changes nothing', () => {
    const game = playCard(newGame(), 0, 0, [])
    expect(scores(game)).toEqual([0, 0, 0])
    expect(cardsLeft(game)).toBe(8)
  })

  test('wrong answers cost points only when the host turns that on, and never go below zero', () => {
    const start = setScores(newGame(3, { wrongLosesPoints: true }), [500, 100, 0])
    expect(scores(playCard(start, 0, 1, [0]))).toEqual([700, 0, 0])
  })

  test('Double waits for a right answer, then is used up', () => {
    let game = rollFor(newGame(), 1)
    game = play(game, { type: 'continue' })
    game = playCard(game, 0, 0, [1])
    expect(game.state.teams[0].double).toBe(true)
    game = playCard(game, 0, 1, [0, 1])
    expect(scores(game)).toEqual([400, 300, 0])
    expect(game.state.teams[0].double).toBe(false)
  })

  test('Two Guesses lasts for one question', () => {
    let game = play(rollFor(newGame(), 3), { type: 'continue' })
    expect(game.state.teams[0].twoGuesses).toBe(true)
    game = playCard(game, 0, 0, [])
    expect(game.state.teams[0].twoGuesses).toBe(false)
  })
})

describe('power-ups', () => {
  test('about one in five cards hides one, plus every card the host chose', () => {
    expect(newGame(3, { powerUps: true }, fullBoard(5, 5)).powerCards).toHaveLength(5)
    const board = fullBoard()
    board.columns[2].cards[2].powerUp = true
    expect(newGame(3, { powerUps: true }, board).powerCards).toContain('2-2')
    expect(newGame(3, { powerUps: false }, board).powerCards).toEqual([])
  })

  test('goes to a team that was right, or is lost when no one was', () => {
    const game = { ...newGame(3, { powerUps: true }), powerCards: ['0-0'] }
    const won = playCard(game, 0, 0, [1, 2], () => 0.99)
    expect(won.state.phase).toBe('powerUp')
    expect(won.state.powerUp?.winnerId).toBe(game.state.teams[2].id)
    expect(playCard(game, 0, 0, []).state.phase).toBe('board')
  })

  test('Bonus, High Five, Steal and Halve move the right points', () => {
    const start = setScores(newGame(), [100, 150, 2000])
    expect(scores(rollFor(start, 2))).toEqual([300, 150, 2000])
    expect(scores(target(rollFor(start, 4), 1))).toEqual([300, 350, 2000])
    expect(scores(target(rollFor(start, 5), 2))).toEqual([300, 150, 1800])
    expect(scores(target(rollFor(start, 5), 1))).toEqual([250, 0, 2000])
    expect(scores(target(rollFor(start, 6), 1))).toEqual([100, 75, 2000])
    expect(scores(target(rollFor(start, 6), 2))).toEqual([100, 150, 1500])
  })

  test('the last team attacked is safe while another rival has points', () => {
    const start = setScores(newGame(), [0, 500, 500])
    let game = play(target(rollFor(start, 5), 1), { type: 'continue' })
    game = rollFor(game, 5)
    expect(targetsFor(game.state, 'rival').map((team) => team.name)).toEqual(['T2'])
    expect(target(game, 1)).toBe(game)

    const two = setScores(newGame(2), [0, 500])
    const again = rollFor(play(target(rollFor(two, 5), 1), { type: 'continue' }), 5)
    expect(targetsFor(again.state, 'rival')).toHaveLength(1)
  })

  test('scoring a power card draws the power-up, and one undo takes it all back', () => {
    const start = newGame()
    const game = { ...start, powerCards: ['0-0'] }
    const scored = playCard(game, 0, 0, [0])
    expect(scored.state.phase).toBe('powerUp')
    expect(scored.state.powerUp?.roll).toBeGreaterThan(0)
    expect(undo(scored).state).toMatchObject({ phase: 'answer', powerUp: null, used: [] })
    expect(scores(undo(scored))).toEqual([0, 0, 0])
  })

  test('skips power-ups that would do nothing', () => {
    const game = newGame()
    const winner = {
      winnerId: game.state.teams[0].id,
      roll: null,
      targetId: null,
      amount: 0,
      done: false,
    }
    const at = (change: object): Game => ({
      ...game,
      state: { ...game.state, phase: 'powerUp', powerUp: winner, ...change },
    })
    expect(usefulRolls(at({}))).toEqual([1, 2, 3, 4])
    const everyCard = game.board.columns.flatMap((column, c) =>
      column.cards.map((_, r) => `${c}-${r}`),
    )
    expect(usefulRolls(at({ used: everyCard }))).toEqual([2, 4])
  })
})

describe('turns and screens', () => {
  test('the lowest team picks next, or teams take turns', () => {
    const last = playCard(newGame(), 0, 0, [0, 2])
    expect(last.state.pickerId).toBe(last.state.teams[1].id)

    let turns = newGame(2, { picker: 'turns' })
    const order = [turns.state.pickerId]
    turns = playCard(turns, 0, 0, [0])
    order.push(turns.state.pickerId)
    turns = playCard(turns, 0, 1, [0])
    order.push(turns.state.pickerId)
    const [a, b] = turns.state.teams.map((team) => team.id)
    expect(order).toEqual([a, b, a])
  })

  test('standings show every few cards', () => {
    let game = playCard(newGame(3, { standingsEvery: 2 }), 0, 0, [0])
    expect(game.state.phase).toBe('board')
    game = playCard(game, 0, 1, [0])
    expect(game.state.phase).toBe('standings')
    expect(play(game, { type: 'continue' }).state.phase).toBe('board')
  })

  test('blank cards are out of play from the start', () => {
    const board = fullBoard(2, 2)
    board.columns[0].cards[0] = { points: 100, question: 'Only half', answer: '' }
    const game = newGame(2, {}, board)
    expect(cardsLeft(game)).toBe(3)
    expect(play(game, { type: 'open', column: 0, row: 0 })).toBe(game)
  })

  test('actions that do not fit the moment change nothing', () => {
    const game = newGame()
    for (const action of [
      { type: 'score' },
      { type: 'reveal' },
      { type: 'roll' },
      { type: 'continue' },
      { type: 'putBack' },
      { type: 'open', column: 9, row: 9 },
    ] as Action[]) {
      expect(play(game, action)).toBe(game)
    }
    const played = playCard(game, 0, 0, [0])
    expect(play(played, { type: 'score' })).toBe(played)
    expect(play(played, { type: 'open', column: 0, row: 0 })).toBe(played)
  })
})

describe('the end', () => {
  test('the last card leads to the podium, or the final question', () => {
    const board = fullBoard(1, 1)
    expect(playCard(newGame(2, { standingsEvery: 1 }, board), 0, 0, [0]).state.phase).toBe('podium')
    const final = playCard(newGame(2, { finalQuestion: true }, board), 0, 0, [0])
    expect(final.state.phase).toBe('finalIntro')
  })

  test('wagers win or lose points and cannot exceed the score', () => {
    let game = setScores(newGame(4, { finalQuestion: true }), [500, 500, 300, 100])
    game = play(play(play(game, { type: 'finish' }), { type: 'continue' }), { type: 'reveal' })
    const [a, b, c, d] = game.state.teams.map((team) => team.id)
    game = play(game, {
      type: 'scoreFinal',
      results: [
        { teamId: a, wager: 200, right: true },
        { teamId: b, wager: 9999, right: false },
        { teamId: c, wager: NaN, right: true },
        { teamId: d, wager: -50, right: false },
      ],
    })
    expect(scores(game)).toEqual([700, 0, 300, 100])
    expect(game.state.phase).toBe('podium')
  })
})

describe('undo', () => {
  test('goes back through scoring with the marks still in place', () => {
    const game = playCard(newGame(), 0, 0, [0, 1])
    const back = undo(game)
    expect(back.state).toMatchObject({ phase: 'answer', used: [] })
    expect(back.state.marked).toHaveLength(2)
    expect(scores(back)).toEqual([0, 0, 0])
  })

  test('undoes an attack', () => {
    const rolled = rollFor(setScores(newGame(), [0, 900, 0]), 6)
    expect(undo(target(rolled, 1)).state).toEqual(rolled.state)
  })

  test('does nothing at the start', () => {
    const game = newGame()
    expect(undo(game)).toBe(game)
  })
})

test('teams can be renamed, corrected, added and removed during a game', () => {
  const game = newGame(3)
  const [a, b] = game.state.teams
  const next = play(game, {
    type: 'editTeams',
    teams: [
      { id: b.id, name: ' Bagong pangalan ', color: 1, score: 450 },
      { id: a.id, name: 'T0', color: 0, score: 0 },
      { id: null, name: 'Late', color: 5, score: 100 },
    ],
  })
  expect(next.state.teams.map((team) => [team.name, team.score])).toEqual([
    ['Bagong pangalan', 450],
    ['T0', 0],
    ['Late', 100],
  ])
  expect(next.state.teams[0].id).toBe(b.id)
})

test('tied teams share a rank', () => {
  const teams = [300, 500, 500, 100].map((score) => ({ score }))
  expect(ranked(teams).map((team) => team.rank)).toEqual([1, 1, 3, 4])
  expect([1, 2, 3, 4, 11, 12].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th'])
})

test('300 random games all finish with a valid, saveable state', () => {
  let seed = 7
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const any = <T>(items: T[]) => items[Math.floor(rng() * items.length)]
  for (let round = 0; round < 300; round++) {
    let game = newGame(
      2 + Math.floor(rng() * 11),
      {
        powerUps: rng() > 0.2,
        wrongLosesPoints: rng() > 0.5,
        picker: any(['last', 'turns'] as const),
        standingsEvery: any([0, 1, 3]),
        finalQuestion: rng() > 0.5,
      },
      fullBoard(1 + Math.floor(rng() * 8), 1 + Math.floor(rng() * 8)),
    )
    let steps = 0
    while (game.state.phase !== 'podium') {
      expect(++steps).toBeLessThan(1000)
      const { state } = game
      const before = game
      if (rng() < 0.05 && game.past.length) {
        game = undo(game)
        continue
      }
      switch (state.phase) {
        case 'board': {
          const open = game.board.columns
            .flatMap((column, c) => column.cards.map((_, r) => [c, r]))
            .filter(([c, r]) => !state.used.includes(`${c}-${r}`))
          const [column, row] = any(open)
          game = play(game, { type: 'open', column, row }, rng)
          break
        }
        case 'question':
        case 'finalQuestion':
          game = play(game, { type: 'reveal' }, rng)
          break
        case 'answer':
          for (const team of state.teams) {
            if (rng() > 0.5) game = play(game, { type: 'mark', teamId: team.id }, rng)
          }
          game = play(game, { type: 'score' }, rng)
          break
        case 'powerUp': {
          const power = state.powerUp!
          if (power.roll === null) game = play(game, { type: 'roll' }, rng)
          else if (power.done) game = play(game, { type: 'continue' }, rng)
          else {
            const options = targetsFor(state, power.roll === 4 ? 'friend' : 'rival')
            expect(options.length).toBeGreaterThan(0)
            game = play(game, { type: 'target', teamId: any(options).id }, rng)
          }
          break
        }
        case 'finalAnswer':
          game = play(game, {
            type: 'scoreFinal',
            results: state.teams.map((team) => ({
              teamId: team.id,
              wager: Math.floor(rng() * 3000),
              right: rng() > 0.5,
            })),
          })
          break
        default:
          game = play(game, { type: 'continue' }, rng)
      }
      expect(game).not.toBe(before)
      expect(scores(game).every((score) => Number.isInteger(score) && score >= 0)).toBe(true)
    }
    expect(gameSchema.safeParse(JSON.parse(JSON.stringify(game))).success).toBe(true)
  }
})

test('tied teams keep the order they already had', () => {
  const teams = [
    { id: 'a', score: 100 },
    { id: 'b', score: 100 },
  ]
  const order = rankedByHistory(teams, [
    { a: 0, b: 100 },
    { a: 100, b: 100 },
  ])
  expect(order.map((team) => team.id)).toEqual(['b', 'a'])
})

test('only going ahead of a team with points counts as overtaking', () => {
  const teams = (a: number, b: number) => [
    { id: 'a', score: a },
    { id: 'b', score: b },
  ]
  expect(overtook(teams(0, 0), teams(100, 0))).toBe(false)
  expect(overtook(teams(0, 100), teams(100, 100))).toBe(false)
  expect(overtook(teams(100, 100), teams(200, 100))).toBe(true)
  expect(overtook(teams(0, 100), teams(200, 100))).toBe(true)
  expect(overtook(teams(200, 100), teams(300, 100))).toBe(false)
})
