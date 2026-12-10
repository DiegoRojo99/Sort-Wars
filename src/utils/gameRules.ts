import type { Answer, AnswerSlot, Round, TimeLimit } from '../types/game';

export function formatTimeLimit(timeLimit: TimeLimit): string {
  return timeLimit === null ? 'Untimed' : `${timeLimit}s per turn`;
}

export function getTeamIndexForTurn(roundNumber: number, turnNumber: number): number {
  return (roundNumber + turnNumber) % 2;
}

export function isRoundComplete(rounds: Round[], answerCount: number): boolean {
  const lastRound = rounds[rounds.length - 1];
  return !!lastRound && (lastRound.correctPositions.length === answerCount || rounds.length >= 3);
}

export function getRoundAnswerReveal(rounds: Round[], answers: Answer[]): Answer[] | null {
  return isRoundComplete(rounds, answers.length)
    ? [...answers].sort((a, b) => a.correctPosition - b.correctPosition)
    : null;
}

export function findNextMovableIndex(
  index: number,
  direction: -1 | 1,
  answerCount: number,
  lockedPositions: number[]
): number | null {
  if (lockedPositions.includes(index)) {
    return null;
  }
  for (let next = index + direction; next >= 0 && next < answerCount; next += direction) {
    if (!lockedPositions.includes(next)) {
      return next;
    }
  }
  return null;
}

export function createAnswerSlots(answers: Answer[], lockedPositions: number[]): AnswerSlot[] {
  return answers.map((answer, index) => lockedPositions.includes(index) ? answer : null);
}

export function selectAnswer(slots: AnswerSlot[], answer: Answer): AnswerSlot[] {
  const emptyIndex = slots.indexOf(null);
  if (emptyIndex === -1 || slots.some(selected => selected?.id === answer.id)) {
    return slots;
  }
  const next = [...slots];
  next[emptyIndex] = answer;
  return next;
}

export function removeAnswer(slots: AnswerSlot[], index: number, lockedPositions: number[]): AnswerSlot[] {
  if (lockedPositions.includes(index) || slots[index] == null) {
    return slots;
  }
  const remaining = slots.filter((answer, position): answer is Answer =>
    answer !== null && position !== index && !lockedPositions.includes(position)
  );
  let nextIndex = 0;
  return slots.map((answer, position) =>
    lockedPositions.includes(position) ? answer : remaining[nextIndex++] ?? null
  );
}

export function getSelectedMoveTarget(
  slots: AnswerSlot[],
  index: number,
  direction: -1 | 1,
  lockedPositions: number[]
): number | null {
  if (slots[index] == null) {
    return null;
  }
  const target = findNextMovableIndex(index, direction, slots.length, lockedPositions);
  return target !== null && slots[target] !== null ? target : null;
}

export function moveSelectedAnswer(
  slots: AnswerSlot[],
  index: number,
  direction: -1 | 1,
  lockedPositions: number[]
): AnswerSlot[] {
  const target = getSelectedMoveTarget(slots, index, direction, lockedPositions);
  if (target === null) {
    return slots;
  }
  const next = [...slots];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
