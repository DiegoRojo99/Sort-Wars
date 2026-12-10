import React, { createContext, useContext, useReducer, useRef, ReactNode } from 'react';
import type { GameState, MatchConfig } from '../types/game';
import { createMatch, defaultMatchConfig, gameReducer, initialGameState } from '../utils/gameEngine';
import type { GameAction } from '../utils/gameEngine';
import { selectQuestions } from '../utils/questionSelection';
import { questionBank } from '../utils/questions';

interface GameContextType {
  gameState: GameState;
  startGame: (team1Name: string, team2Name: string, config?: MatchConfig) => void;
  dispatch: React.Dispatch<GameAction>;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, dispatch] = useReducer(gameReducer, initialGameState);
  const previousQuestionIds = useRef<string[]>([]);
  const matchNumber = useRef(0);

  const startGame = (team1Name: string, team2Name: string, config = defaultMatchConfig) => {
    const questions = selectQuestions(questionBank, config.roundCount, previousQuestionIds.current);
    const game = createMatch(`match-${matchNumber.current + 1}`, [team1Name, team2Name], config, questions);
    matchNumber.current += 1;
    previousQuestionIds.current = questions.map(question => question.id);
    dispatch({ type: 'start', game });
  };

  const resetGame = () => dispatch({ type: 'reset' });

  return (
    <GameContext.Provider value={{ gameState, startGame, dispatch, resetGame }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
