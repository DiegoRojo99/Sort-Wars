const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getTeamIndexForTurn, isRoundComplete, getRoundAnswerReveal, findNextMovableIndex,
  createAnswerSlots, selectAnswer, removeAnswer, getSelectedMoveTarget, moveSelectedAnswer,
} = require('../src/utils/gameRules.ts');
const { calculatePoints } = require('../src/utils/scoring.ts');
const { questionBank } = require('../src/utils/questions.ts');
const { validateQuestionBank, selectQuestions } = require('../src/utils/questionSelection.ts');
const { createMatch, gameReducer, remainingTime } = require('../src/utils/gameEngine.ts');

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

test('the correct order is revealed only after the round ends', () => {
  const answers = questionBank[0].answers.slice().reverse();
  const turn = correctPositions => ({ correctPositions });
  assert.equal(getRoundAnswerReveal([], answers), null);
  assert.equal(getRoundAnswerReveal([turn([0, 1])], answers), null);
  assert.equal(getRoundAnswerReveal([turn([0]), turn([0, 1])], answers), null);
  const afterThree = getRoundAnswerReveal([turn([0]), turn([0, 1]), turn([0, 1])], answers);
  assert.deepEqual(afterThree.map(answer => answer.correctPosition), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(getRoundAnswerReveal([turn([0, 1, 2, 3, 4, 5])], answers), afterThree);
  assert.equal(answers[0].correctPosition, 5);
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

test('the question bank is valid and supports the largest configured match', () => {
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

function act(game, type, now = 0, fields = {}) {
  return gameReducer(game, { type, turnId: game.turn.id, now, isActive: true, ...fields });
}

test('all supported match lengths finish with alternating starters and unique questions', () => {
  for (const roundCount of [2, 4, 6, 8, 10, 12]) {
    let game = createMatch(`match-${roundCount}`, ['Alpha', 'Beta'], { roundCount, timeLimit: null }, questionBank.slice(0, roundCount));
    for (let index = 0; index < roundCount; index++) {
      assert.equal(game.currentTeamIndex, index % 2);
      assert.equal(game.currentQuestionIndex, index);
      if (index > 0) {
        assert.equal(game.turn.phase, 'handoff');
        game = act(game, 'ready');
      }
      const question = game.questions[index];
      for (const answer of question.answers) {
        game = act(game, 'select', 0, { answerId: answer.id });
      }
      game = act(game, 'submit');
      assert.equal(game.turn.phase, 'results');
      assert.equal(game.rounds.at(-1).pointsEarned, 6);
      game = act(game, 'next');
    }
    assert.equal(game.gamePhase, 'finished');
    assert.equal(game.rounds.length, roundCount);
    assert.deepEqual(game.teams.map(team => team.score), [roundCount * 3, roundCount * 3]);
  }
});

test('a timed partial turn scores placed answers, pauses, and gives a rebound its full time', () => {
  let game = createMatch('timed', ['Alpha', 'Beta'], { roundCount: 2, timeLimit: 30 }, questionBank.slice(0, 2));
  const firstTurn = game.turn.id;
  game = act(game, 'clockStart', 1000);
  const answers = game.questions[0].answers;
  game = act(game, 'select', 2000, { answerId: answers[0].id });
  game = act(game, 'select', 3000, { answerId: answers[3].id });
  game = act(game, 'pause', 13000);
  assert.equal(game.turn.phase, 'paused');
  assert.equal(game.turn.remainingMs, 18000);
  assert.deepEqual(game.turn.slots.slice(0, 2), [answers[0], answers[3]]);
  assert.equal(remainingTime(game.turn, 99000), 18000);
  assert.strictEqual(act(game, 'pause', 50000), game);
  assert.strictEqual(act(game, 'submit', 50000), game);
  game = act(game, 'resume', 100000);
  assert.equal(remainingTime(game.turn, 117999), 1);
  assert.strictEqual(act(game, 'expire', 117999), game);
  game = act(game, 'expire', 118000);
  assert.equal(game.turn.phase, 'results');
  assert.equal(game.teams[0].score, 1);
  assert.deepEqual(game.rounds[0].correctPositions, [0]);
  assert.deepEqual(game.rounds[0].attempts[0].slice(0, 3), [answers[0], answers[3], null]);
  assert.strictEqual(gameReducer(game, { type: 'submit', turnId: firstTurn, now: 118000 }), game);
  game = act(game, 'next', 120000);
  assert.equal(game.turn.phase, 'handoff');
  assert.equal(game.turn.remainingMs, 30000);
  assert.equal(game.turn.startedAt, null);
  assert.equal(game.turn.slots[0], answers[0]);
  assert.strictEqual(gameReducer(game, { type: 'expire', turnId: firstTurn, now: 200000 }), game);
  game = act(game, 'ready', 199000, { isActive: false });
  assert.equal(game.turn.phase, 'paused');
  assert.equal(game.turn.remainingMs, 30000);
  assert.strictEqual(act(game, 'resume', 199500, { isActive: false }), game);
  game = act(game, 'resume', 200000);
  assert.equal(remainingTime(game.turn, 201000), 29000);
  for (const answer of answers.slice(1)) {
    game = act(game, 'select', 201000, { answerId: answer.id });
  }
  game = act(game, 'submit', 201000);
  assert.equal(game.teams[1].score, 5);
  game = act(game, 'next', 201000);
  assert.equal(game.currentQuestionIndex, 1);
  assert.equal(game.currentTeamIndex, 1);
  assert.equal(game.turn.previousTeamIndex, 1);
});

test('three unsuccessful turns end the round without scoring locked answers twice', () => {
  let game = createMatch('three', ['Alpha', 'Beta'], { roundCount: 2, timeLimit: null }, questionBank.slice(0, 2));
  const answers = game.questions[0].answers;
  for (const index of [0, 2, 1, 4, 5, 3]) {
    game = act(game, 'select', 0, { answerId: answers[index].id });
  }
  game = act(game, 'submit');
  assert.equal(game.teams[0].score, 1);
  for (let turn = 2; turn <= 3; turn++) {
    game = act(game, 'next');
    game = act(game, 'ready');
    for (const index of [2, 1, 4, 5, 3]) {
      game = act(game, 'select', 0, { answerId: answers[index].id });
    }
    game = act(game, 'submit');
    assert.equal(game.rounds.at(-1).pointsEarned, 0);
  }
  game = act(game, 'next');
  assert.equal(game.currentQuestionIndex, 1);
  assert.equal(game.currentTeamIndex, 1);
  assert.equal(game.turn.phase, 'handoff');
  assert.deepEqual(game.teams.map(team => team.score), [1, 0]);
});

test('a late selection or submission times out once and never changes the expired answer', () => {
  let game = createMatch('late', ['Alpha', 'Beta'], { roundCount: 2, timeLimit: 30 }, questionBank.slice(0, 2));
  game = act(game, 'clockStart', 1000);
  const id = game.questions[0].answers[0].id;
  game = act(game, 'select', 31000, { answerId: id });
  assert.equal(game.turn.phase, 'results');
  assert.equal(game.teams[0].score, 0);
  assert.ok(game.turn.slots.every(answer => answer === null));
  assert.strictEqual(act(game, 'expire', 31000), game);
  assert.equal(game.rounds.length, 1);

  let submitted = createMatch('submit', ['Alpha', 'Beta'], { roundCount: 2, timeLimit: 30 }, questionBank.slice(0, 2));
  submitted = act(submitted, 'clockStart', 1000);
  for (const answer of submitted.questions[0].answers) {
    submitted = act(submitted, 'select', 2000, { answerId: answer.id });
  }
  submitted = act(submitted, 'submit', 30999);
  assert.equal(submitted.teams[0].score, 6);
  assert.strictEqual(act(submitted, 'expire', 31000), submitted);
  assert.equal(submitted.rounds.length, 1);
});

test('match creation rejects invalid settings, names and question counts', () => {
  assert.throws(() => createMatch('bad', [' ', 'Beta'], { roundCount: 2, timeLimit: null }, questionBank.slice(0, 2)), /Team names/);
  assert.throws(() => createMatch('bad', ['Alpha', 'Beta'], { roundCount: 3, timeLimit: null }, questionBank.slice(0, 3)), /configuration/);
  assert.throws(() => createMatch('bad', ['Alpha', 'Beta'], { roundCount: 2, timeLimit: 15 }, questionBank.slice(0, 2)), /configuration/);
  assert.throws(() => createMatch('bad', ['Alpha', 'Beta'], { roundCount: 4, timeLimit: null }, questionBank.slice(0, 2)), /question count/);
});
