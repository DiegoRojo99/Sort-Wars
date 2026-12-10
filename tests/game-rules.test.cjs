const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getTeamIndexForTurn, isRoundComplete, findNextMovableIndex,
  createAnswerSlots, selectAnswer, removeAnswer, getSelectedMoveTarget, moveSelectedAnswer,
} = require('../src/utils/gameRules.ts');
const { calculatePoints } = require('../src/utils/scoring.ts');
const { mockQuestions, questionBank } = require('../src/utils/questions.ts');
const { validateQuestionBank, selectQuestions } = require('../src/utils/questionSelection.ts');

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

test('the question bank is valid and keeps the existing six-round game', () => {
  assert.equal(mockQuestions.length, 6);
  assert.ok(questionBank.length >= 12);
  assert.doesNotThrow(() => validateQuestionBank(questionBank));
});

test('question validation rejects duplicate IDs, answers, positions and invalid metadata', () => {
  const question = questionBank[0];
  assert.throws(() => validateQuestionBank([question, question]), /duplicate question ID/);
  assert.throws(() => validateQuestionBank([{ ...question, sources: [] }]), /HTTPS source/);
  assert.throws(() => validateQuestionBank([{ ...question, lastReviewed: '2026-02-30' }]), /review date/);
  const duplicateAnswer = { ...question.answers[1], text: question.answers[0].text.toUpperCase() };
  assert.throws(() => validateQuestionBank([{ ...question, answers: [question.answers[0], duplicateAnswer, ...question.answers.slice(2)] }]), /duplicate answers/);
  const duplicatePosition = { ...question.answers[1], correctPosition: 0 };
  assert.throws(() => validateQuestionBank([{ ...question, answers: [question.answers[0], duplicatePosition, ...question.answers.slice(2)] }]), /answer positions/);
});

test('question selection avoids repeats in a match and prefers questions not used in the previous match', () => {
  const previous = questionBank.slice(0, 12).map(question => question.id);
  const freshMatch = selectQuestions(questionBank, 6, previous);
  assert.equal(new Set(freshMatch.map(question => question.id)).size, 6);
  assert.ok(freshMatch.every(question => !previous.includes(question.id)));

  const longerMatch = selectQuestions(questionBank, 12, previous);
  assert.equal(new Set(longerMatch.map(question => question.id)).size, 12);
  assert.equal(longerMatch.filter(question => !previous.includes(question.id)).length, questionBank.length - previous.length);
});

test('question selection rejects insufficient content and invalid counts', () => {
  assert.throws(() => selectQuestions(questionBank, questionBank.length + 1), /Cannot select/);
  for (const count of [0, -1, 1.5, NaN]) {
    assert.throws(() => selectQuestions(questionBank, count), /Cannot select/);
  }
});

test('question selection shuffles without changing the source bank', () => {
  const original = Math.random;
  const ids = questionBank.map(question => question.id);
  try {
    Math.random = () => 0;
    const first = selectQuestions(questionBank, 6).map(question => question.id);
    Math.random = () => 0.999999;
    const second = selectQuestions(questionBank, 6).map(question => question.id);
    assert.notDeepEqual(first, second);
    assert.deepEqual(questionBank.map(question => question.id), ids);
  } finally {
    Math.random = original;
  }
});
