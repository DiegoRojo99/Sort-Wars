import React, { createContext, useContext, useState, ReactNode } from 'react';
import { GameState, Team, Round, Answer } from '../types/game';
import { mockQuestions } from '../utils/questions';
import { calculatePoints } from '../utils/scoring';
import { getTeamIndexForTurn, isRoundComplete } from '../utils/gameRules';

interface GameContextType {
  gameState: GameState;
  startGame: (team1Name: string, team2Name: string) => void;
  submitAnswer: (answers: Answer[]) => void;
  nextTurnOrRound: () => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const initialGameState: GameState = {
  teams: [],
  currentQuestionIndex: 0,
  currentTeamIndex: 0,
  rounds: [],
  gamePhase: 'setup',
  currentRound: 1,
};

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(initialGameState);

  const startGame = (team1Name: string, team2Name: string) => {
    const teams: Team[] = [
      { id: '1', name: team1Name, score: 0 },
      { id: '2', name: team2Name, score: 0 },
    ];

    setGameState({
      ...initialGameState,
      teams,
      gamePhase: 'playing',
    });
  };

  // Store the answers for the current turn, update scores, and check for round end
  const submitAnswer = (answers: Answer[]) => {
    const currentQuestion = mockQuestions[gameState.currentQuestionIndex];
    const currentTeam = gameState.teams[gameState.currentTeamIndex];
    // Find previous correct positions for this question
    const previousRounds = gameState.rounds.filter(
      r => r.questionId === currentQuestion.id
    );
    const previousCorrectPositions = previousRounds.length > 0
      ? previousRounds[previousRounds.length - 1].correctPositions
      : [];

    // Calculate points
    const { points, correctPositions } = calculatePoints(
      answers,
      previousCorrectPositions
    );

    // Create new round (turn)
    const newRound: Round = {
      id: `round-${currentQuestion.id}-${previousRounds.length + 1}`,
      questionId: currentQuestion.id,
      teamId: currentTeam.id,
      attempts: [answers],
      correctPositions,
      pointsEarned: points,
      isRebound: previousRounds.length > 0,
    };

    // Update team score
    const updatedTeams = gameState.teams.map(team =>
      team.id === currentTeam.id
        ? { ...team, score: team.score + points }
        : team
    );

    setGameState(prev => ({
      ...prev,
      teams: updatedTeams,
      rounds: [...prev.rounds, newRound],
    }));
  };

  // Advance to the next turn or round, following the correct team order and round ending rules
  const nextTurnOrRound = () => {
    const currentQuestionIndex = gameState.currentQuestionIndex;
    const currentQuestion = mockQuestions[currentQuestionIndex];
    const roundsForCurrentQuestion = gameState.rounds.filter(
      r => r.questionId === currentQuestion.id
    );
    const turnsTaken = roundsForCurrentQuestion.length;
    // Determine if round should end (all correct or 3 turns)
    if (isRoundComplete(roundsForCurrentQuestion, currentQuestion.answers.length)) {
      // Move to next question
      const nextQuestionIndex = currentQuestionIndex + 1;
      if (nextQuestionIndex >= mockQuestions.length) {
        // Game finished
        setGameState(prev => ({
          ...prev,
          gamePhase: 'finished',
        }));
      } else {
        // Next question, reset to correct team and round
        setGameState(prev => ({
          ...prev,
          currentQuestionIndex: nextQuestionIndex,
          currentTeamIndex: getTeamIndexForTurn(prev.currentRound + 1, 1),
          currentRound: prev.currentRound + 1,
        }));
      }
    } else {
      // Next turn in the same round
      const nextTurn = turnsTaken + 1;
      setGameState(prev => ({
        ...prev,
        currentTeamIndex: getTeamIndexForTurn(prev.currentRound, nextTurn),
        currentRound: prev.currentRound, // round number stays the same for the question
      }));
    }
  };

  const resetGame = () => {
    setGameState(initialGameState);
  };

  return (
    <GameContext.Provider
      value={{
        gameState,
        startGame,
        submitAnswer,
        nextTurnOrRound,
        resetGame,
      }}
    >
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
