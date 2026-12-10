import type { Round } from '../types/game';

export function getTeamIndexForTurn(roundNumber: number, turnNumber: number): number {
  return (roundNumber + turnNumber) % 2;
}

export function isRoundComplete(rounds: Round[], answerCount: number): boolean {
  const lastRound = rounds[rounds.length - 1];
  return !!lastRound && (lastRound.correctPositions.length === answerCount || rounds.length >= 3);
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
