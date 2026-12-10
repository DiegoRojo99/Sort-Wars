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

export interface Round {
  id: string;
  questionId: string;
  teamId: string;
  attempts: Answer[][];
  correctPositions: number[];
  pointsEarned: number;
  isRebound: boolean;
}

export interface GameState {
  teams: Team[];
  currentQuestionIndex: number;
  currentTeamIndex: number;
  rounds: Round[];
  gamePhase: 'setup' | 'playing' | 'finished';
  currentRound: number;
}
