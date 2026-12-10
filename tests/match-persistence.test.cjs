const test = require('node:test');
const assert = require('node:assert/strict');
const { createMatch, gameReducer } = require('../src/utils/gameEngine.ts');
const { createMatchWriter, parseSavedMatch, serializeMatch } = require('../src/utils/matchPersistence.ts');
const { questionBank } = require('../src/utils/questions.ts');

function act(game, type, now = 0, extra = {}) {
  return gameReducer(game, { type, turnId: game.turn.id, now, isActive: true, ...extra });
}

function saved(game, now = 0) {
  const result = parseSavedMatch(serializeMatch(game, now));
  assert.equal(result.status, 'valid');
  return result.game;
}

test('a running timed match restores paused with its remaining time and selections', () => {
  let game = createMatch('timed', ['Alpha', 'Bravo'], { roundCount: 2, timeLimit: 30 }, questionBank.slice(0, 2));
  game = act(game, 'clockStart', 1000);
  game = act(game, 'select', 3000, { answerId: game.questions[0].answers[0].id });
  const restored = saved(game, 7000);
  assert.equal(restored.turn.phase, 'paused');
  assert.equal(restored.turn.remainingMs, 24000);
  assert.equal(restored.turn.startedAt, null);
  assert.deepEqual(restored.turn.slots, game.turn.slots);
  assert.equal(game.turn.phase, 'playing');
});

test('expired checkpoints restore the scored result instead of a zero-time paused turn', () => {
  let game = createMatch('timeout', ['Alpha', 'Bravo'], { roundCount: 2, timeLimit: 30 }, questionBank.slice(0, 2));
  game = act(game, 'clockStart', 1000);
  game = act(game, 'select', 2000, { answerId: game.questions[0].answers[0].id });
  const restored = saved(game, 31000);
  assert.equal(restored.turn.phase, 'results');
  assert.equal(restored.teams[0].score, 1);
  assert.equal(restored.rounds.length, 1);
});

test('rebound handoffs, locked positions, scores, and partial selections survive restoration', () => {
  let game = createMatch('rebound', ['Alpha', 'Bravo'], { roundCount: 2, timeLimit: null }, questionBank.slice(0, 2));
  const answers = game.questions[0].answers;
  for (const index of [0, 2, 1, 4, 5, 3]) game = act(game, 'select', 0, { answerId: answers[index].id });
  game = act(game, 'submit');
  assert.equal(saved(game).turn.phase, 'results');
  game = act(game, 'next');
  assert.equal(saved(game).turn.phase, 'handoff');
  game = act(game, 'ready');
  game = act(game, 'select', 0, { answerId: answers[2].id });
  const restored = saved(game);
  assert.deepEqual(restored.turn.slots, game.turn.slots);
  assert.deepEqual(restored.rounds, game.rounds);
  assert.deepEqual(restored.teams, game.teams);
});

test('a later round restores the correct starter and earlier scores', () => {
  let game = createMatch('later', ['Alpha', 'Bravo'], { roundCount: 2, timeLimit: null }, questionBank.slice(0, 2));
  for (const answer of game.questions[0].answers) game = act(game, 'select', 0, { answerId: answer.id });
  game = act(game, 'submit');
  game = act(game, 'next');
  const restored = saved(game);
  assert.equal(restored.currentQuestionIndex, 1);
  assert.equal(restored.currentTeamIndex, 1);
  assert.equal(restored.turn.phase, 'handoff');
  assert.deepEqual(restored.teams.map(team => team.score), [6, 0]);
});

test('missing, corrupt, unsupported, and internally inconsistent saves are handled explicitly', () => {
  const game = createMatch('invalid', ['Alpha', 'Bravo'], { roundCount: 2, timeLimit: null }, questionBank.slice(0, 2));
  assert.equal(parseSavedMatch(null).status, 'empty');
  assert.equal(parseSavedMatch('{').status, 'invalid');
  assert.equal(parseSavedMatch(JSON.stringify({ version: 99, game })).status, 'unsupported');
  const data = JSON.parse(serializeMatch(game, 0));
  data.game.currentQuestionIndex = 99;
  assert.equal(parseSavedMatch(JSON.stringify(data)).status, 'invalid');
  data.game.currentQuestionIndex = 0;
  data.game.teams[0].score = 100;
  assert.equal(parseSavedMatch(JSON.stringify(data)).status, 'invalid');
  data.game.teams[0].score = 0;
  data.game.turn.slots[0] = { ...data.game.questions[0].answers[0], text: 'Corrupted answer' };
  assert.equal(parseSavedMatch(JSON.stringify(data)).status, 'invalid');
});

test('writes remain ordered across slow operations and failures', async () => {
  const calls = [];
  let release;
  const storage = {
    async setItem(key, value) {
      calls.push(`start:${value}`);
      if (value === 'first') await new Promise(resolve => { release = resolve; });
      if (value === 'broken') throw new Error('disk error');
      calls.push(`end:${value}`);
    },
    async removeItem() { calls.push('remove'); },
  };
  const write = createMatchWriter(storage);
  const first = write('first');
  const failed = write('broken');
  const removed = write(null);
  await Promise.resolve();
  assert.deepEqual(calls, ['start:first']);
  release();
  await first;
  await assert.rejects(failed, /disk error/);
  await removed;
  assert.deepEqual(calls, ['start:first', 'end:first', 'start:broken', 'remove']);
});
