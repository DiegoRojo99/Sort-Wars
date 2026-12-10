const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getTeamIndexForTurn, isRoundComplete, findNextMovableIndex,
  createAnswerSlots, selectAnswer, removeAnswer, getSelectedMoveTarget, moveSelectedAnswer,
} = require('../src/utils/gameRules.ts');
const { calculatePoints } = require('../src/utils/scoring.ts');
const { mockQuestions } = require('../src/utils/questions.ts');

test('six rounds alternate their starting team independently of prior turns', () => {
  const sequences = Array.from({ length: 6 }, (_, index) =>
    [1, 2, 3].map(turn => getTeamIndexForTurn(index + 1, turn))
  );
  assert.deepEqual(sequences, [
    [0, 1, 0], [1, 0, 1], [0, 1, 0],
    [1, 0, 1], [0, 1, 0], [1, 0, 1],
  ]);
});

test('a round ends when all positions are found or the third turn is played', () => {
  const turn = correctPositions => ({ correctPositions });
  assert.equal(isRoundComplete([], 6), false);
  assert.equal(isRoundComplete([turn([0, 1, 2])], 6), false);
  assert.equal(isRoundComplete([turn([0, 1, 2]), turn([0, 1, 2, 3, 4, 5])], 6), true);
  assert.equal(isRoundComplete([turn([]), turn([1]), turn([1, 4])], 6), true);
});

test('rebound moves skip locked positions and cannot move locked answers', () => {
  const locked = [0, 2, 4];
  assert.equal(findNextMovableIndex(1, 1, 6, locked), 3);
  assert.equal(findNextMovableIndex(3, -1, 6, locked), 1);
  assert.equal(findNextMovableIndex(3, 1, 6, locked), 5);
  assert.equal(findNextMovableIndex(2, 1, 6, locked), null);
  assert.equal(findNextMovableIndex(1, -1, 6, locked), null);
  assert.equal(findNextMovableIndex(5, 1, 6, locked), null);
  assert.equal(findNextMovableIndex(3, 1, 6, [0, 1, 2, 4, 5]), null);
});

test('selections fill open positions in order while preserving locked answers', () => {
  const answers = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => ({ id }));
  const locked = [1, 4];
  let slots = createAnswerSlots(answers, locked);
  for (const index of [5, 0, 3, 2]) {
    slots = selectAnswer(slots, answers[index]);
  }
  assert.deepEqual(slots.map(answer => answer?.id), ['f', 'b', 'a', 'd', 'e', 'c']);
  assert.deepEqual(selectAnswer(slots, answers[5]), slots);
});

test('removing a selection compacts open positions without moving locked answers', () => {
  const answers = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => ({ id }));
  const locked = [1, 4];
  let slots = createAnswerSlots(answers, locked);
  for (const index of [5, 0, 3, 2]) {
    slots = selectAnswer(slots, answers[index]);
  }
  slots = removeAnswer(slots, 2, locked);
  assert.deepEqual(slots.map(answer => answer?.id ?? null), ['f', 'b', 'd', 'c', 'e', null]);
  assert.deepEqual(removeAnswer(slots, 1, locked), slots);
  assert.deepEqual(selectAnswer(slots, answers[0]).map(answer => answer?.id), ['f', 'b', 'd', 'c', 'e', 'a']);
});

test('selected answers reorder across locked positions but not into empty slots', () => {
  const answers = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => ({ id }));
  const locked = [1, 4];
  let slots = createAnswerSlots(answers, locked);
  slots = selectAnswer(slots, answers[5]);
  assert.equal(getSelectedMoveTarget(slots, 0, 1, locked), null);
  slots = selectAnswer(slots, answers[0]);
  slots = moveSelectedAnswer(slots, 0, 1, locked);
  assert.deepEqual(slots.map(answer => answer?.id ?? null), ['a', 'b', 'f', null, 'e', null]);
  assert.deepEqual(moveSelectedAnswer(slots, 1, 1, locked), slots);
});

test('previously discovered positions do not score again on a rebound', () => {
  const answers = [0, 2, 1, 3, 5, 4].map(correctPosition => ({ correctPosition }));
  assert.deepEqual(calculatePoints(answers, [0]), {
    points: 1,
    correctPositions: [0, 3],
  });
  assert.deepEqual(calculatePoints(answers, [0, 3]), {
    points: 0,
    correctPositions: [0, 3],
  });
});

test('the game has six distinct questions with six ordered answers each', () => {
  assert.equal(mockQuestions.length, 6);
  assert.equal(new Set(mockQuestions.map(question => question.id)).size, 6);
  for (const question of mockQuestions) {
    assert.equal(question.answers.length, 6);
    assert.equal(new Set(question.answers.map(answer => answer.id)).size, 6);
    assert.deepEqual(question.answers.map(answer => answer.correctPosition).sort((a, b) => a - b), [0, 1, 2, 3, 4, 5]);
  }
});
