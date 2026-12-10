export interface Answer {
  id: string;
  text: string;
  correctPosition: number;
}

export type QuestionCategory = 'science' | 'geography' | 'entertainment' | 'history' | 'sports';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  text: string;
  answers: Answer[];
  category: QuestionCategory;
  difficulty: QuestionDifficulty;
  sources: string[];
  lastReviewed: string;
  reviewAfter: string | null;
}

export interface Team {
  id: string;
  name: string;
  score: number;
}

export type AnswerSlot = Answer | null;
export type RoundCount = 2 | 4 | 6 | 8 | 10 | 12;
export type TimeLimit = 30 | 60 | 90 | null;

export interface MatchConfig {
  roundCount: RoundCount;
  timeLimit: TimeLimit;
}

export interface Round {
  id: string;
  questionId: string;
  teamId: string;
  attempts: AnswerSlot[][];
  correctPositions: number[];
  pointsEarned: number;
  isRebound: boolean;
}

export interface TurnState {
  id: string;
  phase: 'playing' | 'paused' | 'results' | 'handoff';
  previousTeamIndex: number | null;
  slots: AnswerSlot[];
  answerOrder: Answer[];
  remainingMs: number | null;
  startedAt: number | null;
}

export interface GameState {
  matchId: string;
  teams: Team[];
  config: MatchConfig;
  questions: Question[];
  answerOrders: Answer[][];
  currentQuestionIndex: number;
  currentTeamIndex: number;
  rounds: Round[];
  gamePhase: 'setup' | 'playing' | 'finished';
  currentRound: number;
  turn: TurnState | null;
}
