import type { Question } from '../types/game';

const categories = ['science', 'geography', 'entertainment', 'history', 'sports'];
const difficulties = ['easy', 'medium', 'hard'];

function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateQuestionBank(questions: Question[]): void {
  const questionIds = new Set<string>();

  for (const question of questions) {
    if (!question.id.trim() || questionIds.has(question.id)) {
      throw new Error(`Missing or duplicate question ID: "${question.id}"`);
    }
    questionIds.add(question.id);

    if (!question.text.trim() || !categories.includes(question.category) || !difficulties.includes(question.difficulty)) {
      throw new Error(`Question ${question.id} has invalid text, category, or difficulty`);
    }
    if (question.sources.length === 0 || question.sources.some(source => !/^https:\/\/\S+$/i.test(source))) {
      throw new Error(`Question ${question.id} needs at least one HTTPS source`);
    }
    if (!isDate(question.lastReviewed) || (question.reviewAfter !== null && !isDate(question.reviewAfter))) {
      throw new Error(`Question ${question.id} has an invalid review date`);
    }
    if (question.answers.length !== 6) {
      throw new Error(`Question ${question.id} must have six answers`);
    }

    const answerIds = new Set<string>();
    const answerTexts = new Set<string>();
    const positions = new Set<number>();
    for (const answer of question.answers) {
      const text = answer.text.trim().toLowerCase();
      if (!answer.id.trim() || answerIds.has(answer.id) || !text || answerTexts.has(text)) {
        throw new Error(`Question ${question.id} has missing or duplicate answers`);
      }
      if (!Number.isInteger(answer.correctPosition) || answer.correctPosition < 0 || answer.correctPosition >= 6 || positions.has(answer.correctPosition)) {
        throw new Error(`Question ${question.id} has invalid or duplicate answer positions`);
      }
      answerIds.add(answer.id);
      answerTexts.add(text);
      positions.add(answer.correctPosition);
    }
  }
}

export function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function selectQuestions(questions: Question[], count: number, previousQuestionIds: string[] = []): Question[] {
  validateQuestionBank(questions);
  if (!Number.isInteger(count) || count < 1 || count > questions.length) {
    throw new Error(`Cannot select ${count} questions from a bank of ${questions.length}`);
  }

  const previous = new Set(previousQuestionIds);
  const fresh = shuffled(questions.filter(question => !previous.has(question.id)));
  const used = shuffled(questions.filter(question => previous.has(question.id)));
  return shuffled([...fresh, ...used].slice(0, count));
}
