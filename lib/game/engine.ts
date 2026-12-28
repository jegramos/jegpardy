import { cardStatus } from '@/lib/boards/board'
import type { Board } from '@/lib/boards/schema'
import { newId } from '@/lib/id'
import { HALVE_LIMIT, POWER_POINTS, powerUpFor } from './power-ups'
import { rankOf } from './ranks'
import { MAX_TEAMS, type Game, type GameState, type Settings, type Team } from './schema'

export type Rng = () => number
export type NewTeam = { name: string; color: number }
export type TeamEdit = { id: string | null; name: string; color: number; score: number }
export type FinalResult = { teamId: string; wager: number; right: boolean }

export type Action =
  | { type: 'open'; column: number; row: number }
  | { type: 'putBack' }
  | { type: 'reveal' }
  | { type: 'mark'; teamId: string }
  | { type: 'score' }
  /** Only for games saved while waiting for a die roll, which older versions had. */
  | { type: 'roll' }
  | { type: 'target'; teamId: string }
  | { type: 'continue' }
  | { type: 'showStandings' }
  | { type: 'finish' }
  | { type: 'scoreFinal'; results: FinalResult[] }
  | { type: 'editTeams'; teams: TeamEdit[] }

const POWER_CARD_SHARE = 0.2
const UNDO_STEPS = 60

const key = (column: number, row: number) => `${column}-${row}`

function pick<T>(items: T[], rng: Rng): T {
  return items[Math.min(Math.floor(rng() * items.length), items.length - 1)]
}

function newTeam(name: string, color: number, score = 0): Team {
  return {
    id: newId(),
    name: name.trim(),
    color,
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
  }
}

function hidePowerUps(board: Board, playable: string[], rng: Rng) {
  const forced = playable.filter((card) => {
    const [column, row] = card.split('-').map(Number)
    return board.columns[column].cards[row].powerUp
  })
  const others = playable.filter((card) => !forced.includes(card))
  const wanted = Math.max(1, Math.round(playable.length * POWER_CARD_SHARE))
  const chosen = [...forced]
  while (chosen.length < wanted && others.length) {
    const card = pick(others, rng)
    others.splice(others.indexOf(card), 1)
    chosen.push(card)
  }
  return chosen
}

export function hasFinal(board: Pick<Board, 'final'>) {
  return !!board.final && cardStatus({ points: 0, ...board.final }) === 'ready'
}

export function startGame(board: Board, teams: NewTeam[], settings: Settings, rng: Rng): Game {
  const playable: string[] = []
  const blank: string[] = []
  board.columns.forEach((column, columnIndex) =>
    column.cards.forEach((card, row) =>
      (cardStatus(card) === 'ready' ? playable : blank).push(key(columnIndex, row)),
    ),
  )
  const players = teams.slice(0, MAX_TEAMS).map((team) => newTeam(team.name, team.color))
  return {
    board: { id: board.id, name: board.name, columns: board.columns, final: board.final },
    settings,
    powerCards: settings.powerUps ? hidePowerUps(board, playable, rng) : [],
    state: {
      phase: 'board',
      teams: players,
      current: null,
      used: blank,
      marked: [],
      cardsPlayed: 0,
      pickerId: settings.picker === 'turns' ? players[0].id : pick(players, rng).id,
      lastAttackedId: null,
      powerUp: null,
      before: {},
    },
    past: [],
  }
}

export function currentCard({ board, state }: Pick<Game, 'board' | 'state'>) {
  if (!state.current) return null
  return board.columns[state.current.column].cards[state.current.row]
}

export function cardsLeft({ board, state }: Pick<Game, 'board' | 'state'>) {
  return board.columns.length * board.columns[0].cards.length - state.used.length
}

function scoresNow(teams: Team[]) {
  return Object.fromEntries(teams.map((team) => [team.id, team.score]))
}

function withWorstRanks(teams: Team[]) {
  const scores = teams.map((team) => team.score)
  return teams.map((team) => ({
    ...team,
    worstRank: Math.max(team.worstRank, rankOf(team.score, scores)),
  }))
}

function nextPicker(game: Game, state: GameState, rng: Rng) {
  const { teams, pickerId } = state
  if (game.settings.picker === 'turns') {
    return teams[(teams.findIndex((team) => team.id === pickerId) + 1) % teams.length].id
  }
  const lowest = Math.min(...teams.map((team) => team.score))
  return pick(
    teams.filter((team) => team.score === lowest),
    rng,
  ).id
}

/** Where the game goes when no more cards will be played. */
function endPhase(game: Game) {
  return game.settings.finalQuestion && hasFinal(game.board) ? 'finalIntro' : 'podium'
}

function toBoardOrEnd(game: Game, state: GameState): GameState {
  const phase = cardsLeft({ board: game.board, state }) > 0 ? 'board' : endPhase(game)
  return { ...state, phase, current: null, powerUp: null, marked: [] }
}

function finishCard(game: Game, state: GameState, rng: Rng): GameState {
  const teams = withWorstRanks(state.teams)
  const next = { ...state, teams, pickerId: nextPicker(game, { ...state, teams }, rng) }
  const every = game.settings.standingsEvery
  const over = cardsLeft({ board: game.board, state: next }) === 0
  // The podium shows the final order, so standings would give it away.
  const show = every > 0 && next.cardsPlayed % every === 0 && !(over && endPhase(game) === 'podium')
  return show ? { ...next, phase: 'standings', powerUp: null } : toBoardOrEnd(game, next)
}

/** Teams the winner may pick. The last team attacked is safe while someone else can be. */
export function targetsFor(state: GameState, kind: 'friend' | 'rival'): Team[] {
  const others = state.teams.filter((team) => team.id !== state.powerUp?.winnerId)
  if (kind === 'friend') return others
  const withPoints = others.filter((team) => team.score > 0)
  const rested = withPoints.filter((team) => team.id !== state.lastAttackedId)
  return rested.length ? rested : withPoints
}

/** Numbers of the power-ups that would do something right now. */
export function usefulRolls(game: Pick<Game, 'board' | 'state'>): number[] {
  const { state } = game
  const winner = state.teams.find((team) => team.id === state.powerUp?.winnerId)
  const moreCards = cardsLeft(game) > 0
  const rivals = targetsFor(state, 'rival').length > 0
  return [
    ...(moreCards && !winner?.double ? [1] : []),
    2,
    ...(moreCards ? [3] : []),
    4,
    ...(rivals ? [5, 6] : []),
  ]
}

function patchTeam(state: GameState, id: string, change: (team: Team) => Partial<Team>): GameState {
  return {
    ...state,
    teams: state.teams.map((team) => (team.id === id ? { ...team, ...change(team) } : team)),
  }
}

function addPoints(state: GameState, id: string, points: number) {
  return patchTeam(state, id, (team) => ({ score: Math.max(0, team.score + points) }))
}

function scoreCard(game: Game, rng: Rng): GameState | null {
  const { state, settings } = game
  const card = currentCard(game)
  if (state.phase !== 'answer' || !card || !state.current) return null

  const cardKey = key(state.current.column, state.current.row)
  const highest = Math.max(
    ...game.board.columns.flatMap((column) => column.cards.map((c) => c.points)),
  )
  const teams = state.teams.map((team) => {
    const right = state.marked.includes(team.id)
    const change = right
      ? card.points * (team.double ? 2 : 1)
      : settings.wrongLosesPoints
        ? -card.points
        : 0
    return {
      ...team,
      score: Math.max(0, team.score + change),
      correct: team.correct + (right ? 1 : 0),
      streak: right ? team.streak + 1 : 0,
      bestStreak: Math.max(team.bestStreak, right ? team.streak + 1 : 0),
      topCards: team.topCards + (right && card.points === highest ? 1 : 0),
      double: team.double && !right,
      twoGuesses: false,
    }
  })
  const scored: GameState = {
    ...state,
    teams,
    used: [...state.used, cardKey],
    cardsPlayed: state.cardsPlayed + 1,
  }
  if (game.powerCards.includes(cardKey) && state.marked.length) {
    const powerUp = {
      winnerId: pick(state.marked, rng),
      roll: null,
      targetId: null,
      amount: 0,
      done: false,
    }
    const landed = patchTeam(scored, powerUp.winnerId, (team) => ({ powerUps: team.powerUps + 1 }))
    return drawPowerUp({ ...game, state: { ...landed, phase: 'powerUp', powerUp } }, rng)
  }
  return finishCard(game, scored, rng)
}

/** Picks the power-up. The screen then builds up to showing it. */
function drawPowerUp(game: Game, rng: Rng): GameState | null {
  const { state } = game
  if (state.phase !== 'powerUp' || !state.powerUp || state.powerUp.roll !== null) return null
  const roll = pick(usefulRolls(game), rng)
  const { winnerId } = state.powerUp
  const rolled = { ...state, powerUp: { ...state.powerUp, roll } }
  if (powerUpFor(roll).target) return rolled

  const done = { ...rolled, powerUp: { ...rolled.powerUp, done: true } }
  if (roll === 1) return patchTeam(done, winnerId, () => ({ double: true }))
  if (roll === 3) return patchTeam(done, winnerId, () => ({ twoGuesses: true }))
  return addPoints(
    { ...done, powerUp: { ...done.powerUp, amount: POWER_POINTS } },
    winnerId,
    POWER_POINTS,
  )
}

function applyPowerUp(state: GameState, targetId: string): GameState | null {
  const { powerUp } = state
  if (state.phase !== 'powerUp' || !powerUp?.roll || powerUp.done) return null
  const kind = powerUpFor(powerUp.roll).target
  if (!kind) return null
  const target = targetsFor(state, kind).find((team) => team.id === targetId)
  if (!target) return null

  const amount =
    powerUp.roll === 4
      ? POWER_POINTS
      : powerUp.roll === 5
        ? Math.min(POWER_POINTS, target.score)
        : Math.min(HALVE_LIMIT, Math.floor(target.score / 2))
  const next = { ...state, powerUp: { ...powerUp, targetId, amount, done: true } }
  if (kind === 'friend') {
    return addPoints(addPoints(next, targetId, amount), powerUp.winnerId, amount)
  }
  const hit = patchTeam({ ...next, lastAttackedId: targetId }, targetId, (team) => ({
    score: team.score - amount,
    attacked: team.attacked + 1,
  }))
  return powerUp.roll === 5 ? addPoints(hit, powerUp.winnerId, amount) : hit
}

function editTeams(state: GameState, edits: TeamEdit[]): GameState | null {
  if (edits.length < 1 || edits.length > Math.max(MAX_TEAMS, state.teams.length)) return null
  const teams = edits.map(({ id, name, color, score }) => {
    const existing = state.teams.find((team) => team.id === id)
    return existing ? { ...existing, name: name.trim(), color, score } : newTeam(name, color, score)
  })
  const stillIn = (id: string | null) => teams.some((team) => team.id === id)
  return {
    ...state,
    teams,
    before: scoresNow(teams),
    pickerId: stillIn(state.pickerId) ? state.pickerId : teams[0].id,
    lastAttackedId: stillIn(state.lastAttackedId) ? state.lastAttackedId : null,
  }
}

function step(game: Game, action: Action, rng: Rng): GameState | null {
  const { state, board } = game
  switch (action.type) {
    case 'open': {
      const { column, row } = action
      if (state.phase !== 'board' || !board.columns[column]?.cards[row]) return null
      if (state.used.includes(key(column, row))) return null
      return {
        ...state,
        phase: 'question',
        current: { column, row },
        marked: [],
        before: scoresNow(state.teams),
      }
    }
    case 'putBack':
      if (state.phase !== 'question' && state.phase !== 'answer') return null
      return { ...state, phase: 'board', current: null, marked: [] }
    case 'reveal':
      if (state.phase === 'question') return { ...state, phase: 'answer' }
      if (state.phase === 'finalQuestion') return { ...state, phase: 'finalAnswer' }
      return null
    case 'score':
      return scoreCard(game, rng)
    case 'roll':
      return drawPowerUp(game, rng)
    case 'target':
      return applyPowerUp(state, action.teamId)
    case 'continue':
      if (state.phase === 'powerUp') return finishCard(game, state, rng)
      if (state.phase === 'standings') return toBoardOrEnd(game, state)
      if (state.phase === 'finalIntro') {
        return { ...state, phase: 'finalQuestion', before: scoresNow(state.teams) }
      }
      return null
    case 'showStandings':
      if (state.phase !== 'board') return null
      return { ...state, phase: 'standings', before: scoresNow(state.teams) }
    case 'finish':
      if (state.phase === 'board') return { ...state, phase: endPhase(game) }
      if (state.phase === 'finalIntro') return { ...state, phase: 'podium' }
      return null
    case 'scoreFinal': {
      if (state.phase !== 'finalAnswer') return null
      const teams = state.teams.map((team) => {
        const result = action.results.find((item) => item.teamId === team.id)
        if (!result) return team
        const wager = Math.min(Math.max(0, Math.floor(result.wager) || 0), team.score)
        return {
          ...team,
          score: team.score + (result.right ? wager : -wager),
          correct: team.correct + (result.right ? 1 : 0),
          bestBet: result.right ? wager : 0,
        }
      })
      return { ...state, teams, phase: 'podium' }
    }
    case 'editTeams':
      if (state.phase !== 'board' && state.phase !== 'podium') return null
      return editTeams(state, action.teams)
    default:
      return null
  }
}

/** Applies an action. Actions that don't fit the moment, like a double click, change nothing. */
export function play(game: Game, action: Action, rng: Rng = Math.random): Game {
  if (action.type === 'mark') {
    const { state } = game
    if (state.phase !== 'answer' || !state.teams.some((team) => team.id === action.teamId)) {
      return game
    }
    const marked = state.marked.includes(action.teamId)
      ? state.marked.filter((id) => id !== action.teamId)
      : [...state.marked, action.teamId]
    return { ...game, state: { ...state, marked } }
  }
  const next = step(game, action, rng)
  if (!next) return game
  return { ...game, state: next, past: [...game.past, game.state].slice(-UNDO_STEPS) }
}

export function undo(game: Game): Game {
  const previous = game.past.at(-1)
  return previous ? { ...game, state: previous, past: game.past.slice(0, -1) } : game
}
