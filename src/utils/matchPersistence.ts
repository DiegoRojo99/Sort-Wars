import { z } from 'zod';
import type { Answer, AnswerSlot, GameState } from '../types/game';
import { createMatch, gameReducer } from './gameEngine.ts';
import { validateQuestionBank } from './questionSelection.ts';

export const matchStorageKey = '@sort-wars/match';
const version = 1;
const answerSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  correctPosition: z.number().int().min(0).max(5),
});
const slotsSchema = z.array(answerSchema.nullable()).length(6);
const questionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  answers: z.array(answerSchema).length(6),
  category: z.enum(['science', 'geography', 'entertainment', 'history', 'sports']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  sources: z.array(z.string()),
  lastReviewed: z.string(),
  reviewAfter: z.string().nullable(),
});
const gameSchema = z.object({
  matchId: z.string().min(1),
  teams: z.array(z.object({ id: z.string(), name: z.string(), score: z.number().int().nonnegative() })).length(2),
  config: z.object({ roundCount: z.union([z.literal(2), z.literal(4), z.literal(6), z.literal(8), z.literal(10), z.literal(12)]), timeLimit: z.union([z.literal(30), z.literal(60), z.literal(90), z.null()]) }),
  questions: z.array(questionSchema).min(2).max(12),
  answerOrders: z.array(z.array(answerSchema).length(6)).min(2).max(12),
  currentQuestionIndex: z.number().int().nonnegative(),
  currentTeamIndex: z.number().int().min(0).max(1),
  rounds: z.array(z.object({
    id: z.string(), questionId: z.string(), teamId: z.string(),
    attempts: z.array(slotsSchema).length(1),
    correctPositions: z.array(z.number().int().min(0).max(5)),
    pointsEarned: z.number().int().min(0).max(6),
    isRebound: z.boolean(),
  })).max(36),
  gamePhase: z.literal('playing'),
  currentRound: z.number().int().positive(),
  turn: z.object({
    id: z.string(),
    phase: z.enum(['playing', 'paused', 'results', 'handoff']),
    previousTeamIndex: z.union([z.literal(0), z.literal(1), z.null()]),
    slots: slotsSchema,
    answerOrder: z.array(answerSchema).length(6),
    remainingMs: z.number().finite().nonnegative().nullable(),
    startedAt: z.null(),
  }),
});

export type SavedMatchResult =
  | { status: 'empty' }
  | { status: 'valid'; game: GameState }
  | { status: 'invalid' | 'unsupported' };

export function createMatchWriter(storage: {
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
}) {
  let tail = Promise.resolve();
  return (value: string | null): Promise<void> => {
    const operation = tail.then(() =>
      value === null ? storage.removeItem(matchStorageKey) : storage.setItem(matchStorageKey, value)
    );
    tail = operation.then(() => undefined, () => undefined);
    return operation;
  };
}

function sameAnswer(a: Answer | null, b: Answer | null): boolean {
  return a === null || b === null
    ? a === b
    : a.id === b.id && a.text === b.text && a.correctPosition === b.correctPosition;
}

function sameSlots(a: AnswerSlot[], b: AnswerSlot[]): boolean {
  return a.length === b.length && a.every((answer, index) => sameAnswer(answer, b[index]));
}

function validSlots(slots: AnswerSlot[], answers: Answer[]): boolean {
  const placed = slots.filter((answer): answer is Answer => answer !== null);
  return new Set(placed.map(answer => answer.id)).size === placed.length &&
    placed.every(answer => answers.some(candidate => sameAnswer(answer, candidate)));
}

function consistentGame(game: z.infer<typeof gameSchema>): boolean {
  try {
    validateQuestionBank(game.questions);
    if (game.questions.length !== game.config.roundCount || game.answerOrders.length !== game.questions.length ||
        game.teams.some((team, index) => team.id !== String(index + 1)) ||
        game.currentQuestionIndex >= game.questions.length) {
      return false;
    }
    if (game.answerOrders.some((order, index) => !validSlots(order, game.questions[index].answers))) {
      return false;
    }
    let replay = createMatch(game.matchId, [game.teams[0].name, game.teams[1].name], game.config, game.questions);
    replay = { ...replay, answerOrders: game.answerOrders, turn: { ...replay.turn!, answerOrder: game.answerOrders[0] } };
    for (let index = 0; index < game.rounds.length; index++) {
      const saved = game.rounds[index];
      let turn = replay.turn;
      if (!turn || replay.gamePhase !== 'playing') return false;
      if (turn.phase === 'handoff') {
        replay = gameReducer(replay, { type: 'ready', turnId: turn.id, now: 0, isActive: true });
        turn = replay.turn!;
      }
      const slots = saved.attempts[0];
      if (!validSlots(slots, replay.questions[replay.currentQuestionIndex].answers) ||
          turn.slots.some((locked, i) => locked !== null && !sameAnswer(locked, slots[i]))) return false;
      replay = { ...replay, turn: { ...turn, slots } };
      if (game.config.timeLimit === null) {
        replay = gameReducer(replay, { type: 'submit', turnId: turn.id, now: 0 });
      } else {
        replay = gameReducer(replay, { type: 'clockStart', turnId: turn.id, now: 0 });
        replay = gameReducer(replay, { type: 'expire', turnId: turn.id, now: game.config.timeLimit * 1000 });
      }
      const actual = replay.rounds[index];
      if (!actual || actual.id !== saved.id || actual.questionId !== saved.questionId ||
          actual.teamId !== saved.teamId || actual.pointsEarned !== saved.pointsEarned ||
          actual.isRebound !== saved.isRebound ||
          actual.correctPositions.length !== saved.correctPositions.length ||
          actual.correctPositions.some((position, i) => position !== saved.correctPositions[i])) return false;
      if (index < game.rounds.length - 1 || game.turn.phase !== 'results') {
        replay = gameReducer(replay, { type: 'next', turnId: turn.id, now: 0 });
      }
    }
    const expected = replay.turn;
    const turn = game.turn;
    if (!expected || replay.gamePhase !== 'playing' ||
        replay.currentQuestionIndex !== game.currentQuestionIndex ||
        replay.currentTeamIndex !== game.currentTeamIndex || replay.currentRound !== game.currentRound ||
        replay.teams.some((team, index) => team.name !== game.teams[index].name || team.score !== game.teams[index].score) ||
        expected.id !== turn.id || expected.previousTeamIndex !== turn.previousTeamIndex ||
        !sameSlots(expected.answerOrder, turn.answerOrder) ||
        !validSlots(turn.slots, game.questions[game.currentQuestionIndex].answers)) return false;
    if (turn.phase === 'results') {
      if (expected.phase !== 'results' || !sameSlots(expected.slots, turn.slots)) return false;
    } else {
      if (expected.phase === 'results' ||
          expected.slots.some((locked, i) => locked !== null && !sameAnswer(locked, turn.slots[i])) ||
          (turn.phase === 'handoff' && (expected.phase !== 'handoff' || !sameSlots(expected.slots, turn.slots))) ||
          (turn.phase !== 'handoff' && expected.phase !== 'playing' && expected.phase !== 'handoff')) return false;
    }
    if (game.config.timeLimit === null) {
      return turn.remainingMs === null && turn.phase !== 'paused';
    }
    return turn.remainingMs !== null && turn.remainingMs <= game.config.timeLimit * 1000 &&
      turn.phase !== 'playing' && (turn.phase !== 'paused' || turn.remainingMs > 0) &&
      (turn.phase !== 'handoff' || turn.remainingMs === game.config.timeLimit * 1000);
  } catch {
    return false;
  }
}

export function serializeMatch(game: GameState, now: number): string {
  if (game.gamePhase !== 'playing' || !game.turn) throw new Error('Only in-progress matches can be saved');
  const snapshot = gameReducer(game, { type: 'pause', turnId: game.turn.id, now });
  return JSON.stringify({ version, game: snapshot });
}

export function parseSavedMatch(raw: string | null): SavedMatchResult {
  if (raw === null) return { status: 'empty' };
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { status: 'invalid' };
  }
  const envelope = z.object({ version: z.number().int(), game: z.unknown() }).safeParse(value);
  if (!envelope.success) return { status: 'invalid' };
  if (envelope.data.version !== version) return { status: 'unsupported' };
  const parsed = gameSchema.safeParse(envelope.data.game);
  if (!parsed.success || !consistentGame(parsed.data)) return { status: 'invalid' };
  return { status: 'valid', game: parsed.data };
}
