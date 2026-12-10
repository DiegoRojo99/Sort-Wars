import type { Answer, AnswerSlot, GameState, MatchConfig, Question, RoundCount, TimeLimit, TurnState } from '../types/game';
import { getTeamIndexForTurn, isRoundComplete, moveSelectedAnswer, removeAnswer, selectAnswer } from './gameRules.ts';
import { shuffled, validateQuestionBank } from './questionSelection.ts';
import { calculatePoints } from './scoring.ts';

export const defaultMatchConfig: MatchConfig = { roundCount: 6, timeLimit: null };
export const roundCounts: readonly RoundCount[] = [2, 4, 6, 8, 10, 12];
export const timeLimits: readonly TimeLimit[] = [null, 30, 60, 90];

export const initialGameState: GameState = {
  matchId: '',
  teams: [],
  config: defaultMatchConfig,
  questions: [],
  answerOrders: [],
  currentQuestionIndex: 0,
  currentTeamIndex: 0,
  rounds: [],
  gamePhase: 'setup',
  currentRound: 1,
  turn: null,
};

function createTurn(
  matchId: string,
  question: Question,
  answerOrder: Answer[],
  timeLimit: MatchConfig['timeLimit'],
  turnNumber: number,
  correctPositions: number[],
  previousTeamIndex: number | null
): TurnState {
  const slots: AnswerSlot[] = Array.from({ length: question.answers.length }, () => null);
  for (const answer of question.answers) {
    if (correctPositions.includes(answer.correctPosition)) {
      slots[answer.correctPosition] = answer;
    }
  }
  return {
    id: `${matchId}-${question.id}-${turnNumber}`,
    phase: previousTeamIndex === null ? 'playing' : 'handoff',
    previousTeamIndex,
    slots,
    answerOrder,
    remainingMs: timeLimit === null ? null : timeLimit * 1000,
    startedAt: null,
  };
}

export function createMatch(matchId: string, teamNames: [string, string], config: MatchConfig, questions: Question[]): GameState {
  if (!matchId.trim()) {
    throw new Error('Match ID is required');
  }
  const names = teamNames.map(name => name.trim());
  if (names.some(name => !name || name.length > 20)) {
    throw new Error('Team names must contain 1 to 20 characters');
  }
  if (!roundCounts.includes(config.roundCount) || !timeLimits.includes(config.timeLimit)) {
    throw new Error('Invalid match configuration');
  }
  validateQuestionBank(questions);
  if (questions.length !== config.roundCount) {
    throw new Error('The question count must match the configured round count');
  }
  const answerOrders = questions.map(question => shuffled(question.answers));
  return {
    ...initialGameState,
    matchId,
    config: { ...config },
    questions: [...questions],
    answerOrders,
    teams: names.map((name, index) => ({ id: String(index + 1), name, score: 0 })),
    gamePhase: 'playing',
    turn: createTurn(matchId, questions[0], answerOrders[0], config.timeLimit, 1, [], null),
  };
}

export type GameAction =
  | { type: 'start'; game: GameState }
  | { type: 'reset' }
  | { type: 'clockStart' | 'pause' | 'expire' | 'submit' | 'next'; turnId: string; now: number }
  | { type: 'ready' | 'resume'; turnId: string; now: number; isActive: boolean }
  | { type: 'select'; turnId: string; now: number; answerId: string }
  | { type: 'remove'; turnId: string; now: number; index: number }
  | { type: 'move'; turnId: string; now: number; index: number; direction: -1 | 1 };

export function remainingTime(turn: TurnState, now: number): number | null {
  if (turn.remainingMs === null) {
    return null;
  }
  if (turn.phase !== 'playing' || turn.startedAt === null) {
    return turn.remainingMs;
  }
  return Math.max(0, turn.remainingMs - Math.max(0, now - turn.startedAt));
}

function finishTurn(state: GameState, turn: TurnState): GameState {
  const question = state.questions[state.currentQuestionIndex];
  const previous = state.rounds.filter(round => round.questionId === question.id);
  const previousCorrect = previous.length ? previous[previous.length - 1].correctPositions : [];
  const { points, correctPositions } = calculatePoints(turn.slots, previousCorrect);
  const team = state.teams[state.currentTeamIndex];
  return {
    ...state,
    teams: state.teams.map(item => item.id === team.id ? { ...item, score: item.score + points } : item),
    rounds: [...state.rounds, {
      id: `round-${turn.id}`,
      questionId: question.id,
      teamId: team.id,
      attempts: [[...turn.slots]],
      correctPositions,
      pointsEarned: points,
      isRebound: previous.length > 0,
    }],
    turn: { ...turn, phase: 'results', startedAt: null },
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'start') {
    return action.game;
  }
  if (action.type === 'reset') {
    return initialGameState;
  }
  const turn = state.turn;
  if (state.gamePhase !== 'playing' || !turn || action.turnId !== turn.id) {
    return state;
  }

  if (action.type === 'ready' && turn.phase === 'handoff') {
    if (!action.isActive && turn.remainingMs !== null) {
      return { ...state, turn: { ...turn, phase: 'paused' } };
    }
    return { ...state, turn: { ...turn, phase: 'playing', startedAt: turn.remainingMs === null ? null : action.now } };
  }
  if (action.type === 'clockStart' && turn.phase === 'playing' && turn.remainingMs !== null && turn.startedAt === null) {
    return { ...state, turn: { ...turn, startedAt: action.now } };
  }
  if (action.type === 'resume' && turn.phase === 'paused' && action.isActive) {
    return { ...state, turn: { ...turn, phase: 'playing', startedAt: action.now } };
  }
  if (action.type === 'next' && turn.phase === 'results') {
    const question = state.questions[state.currentQuestionIndex];
    const rounds = state.rounds.filter(round => round.questionId === question.id);
    const complete = isRoundComplete(rounds, question.answers.length);
    const nextIndex = complete ? state.currentQuestionIndex + 1 : state.currentQuestionIndex;
    if (nextIndex === state.questions.length) {
      return { ...state, gamePhase: 'finished' };
    }
    const nextRound = nextIndex + 1;
    const nextTurn = complete ? 1 : rounds.length + 1;
    return {
      ...state,
      currentQuestionIndex: nextIndex,
      currentRound: nextRound,
      currentTeamIndex: getTeamIndexForTurn(nextRound, nextTurn),
      turn: createTurn(
        state.matchId,
        state.questions[nextIndex],
        state.answerOrders[nextIndex],
        state.config.timeLimit,
        nextTurn,
        complete ? [] : rounds[rounds.length - 1].correctPositions,
        state.currentTeamIndex
      ),
    };
  }
  if (turn.phase !== 'playing') {
    return state;
  }

  const remaining = remainingTime(turn, action.now);
  if (remaining === 0 && turn.startedAt !== null) {
    return finishTurn(state, { ...turn, remainingMs: 0 });
  }
  if (action.type === 'pause' && remaining !== null) {
    return { ...state, turn: { ...turn, phase: 'paused', remainingMs: remaining, startedAt: null } };
  }
  if (action.type === 'submit' && turn.slots.every(Boolean)) {
    return finishTurn(state, { ...turn, remainingMs: remaining });
  }
  const rounds = state.rounds.filter(round => round.questionId === state.questions[state.currentQuestionIndex].id);
  const locked = rounds.length ? rounds[rounds.length - 1].correctPositions : [];
  let slots = turn.slots;
  if (action.type === 'select') {
    const answer = turn.answerOrder.find(item => item.id === action.answerId);
    if (answer) {
      slots = selectAnswer(slots, answer);
    }
  } else if (action.type === 'remove') {
    slots = removeAnswer(slots, action.index, locked);
  } else if (action.type === 'move') {
    slots = moveSelectedAnswer(slots, action.index, action.direction, locked);
  }
  return slots === turn.slots ? state : { ...state, turn: { ...turn, slots } };
}
