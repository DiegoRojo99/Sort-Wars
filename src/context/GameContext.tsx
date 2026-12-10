import React, { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, ReactNode } from 'react';
import { ActivityIndicator, AppState, Pressable, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { GameState, MatchConfig } from '../types/game';
import { createMatch, defaultMatchConfig, gameReducer, initialGameState } from '../utils/gameEngine';
import type { GameAction } from '../utils/gameEngine';
import { createMatchWriter, matchStorageKey, parseSavedMatch, serializeMatch } from '../utils/matchPersistence';
import { selectQuestions } from '../utils/questionSelection';
import { questionBank } from '../utils/questions';
import { fonts, useGameTheme } from '../theme';

interface GameContextType {
  gameState: GameState;
  startGame: (team1Name: string, team2Name: string, config?: MatchConfig) => void;
  dispatch: React.Dispatch<GameAction>;
  resetGame: () => Promise<boolean>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, dispatch] = useReducer(gameReducer, initialGameState);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'invalid' | 'unsupported' | 'error'>('loading');
  const [saveError, setSaveError] = useState(false);
  const { colors } = useGameTheme();
  const previousQuestionIds = useRef<string[]>([]);
  const matchNumber = useRef(0);
  const latestGame = useRef(gameState);
  const discarding = useRef(false);
  const write = useRef(createMatchWriter(AsyncStorage)).current;
  latestGame.current = gameState;

  const persist = useCallback((game: GameState) => {
    if (discarding.current) return;
    const value = game.gamePhase === 'playing' ? serializeMatch(game, performance.now()) : null;
    write(value).then(
      () => setSaveError(false),
      error => {
        console.error('Could not save the match:', error);
        setSaveError(true);
      }
    );
  }, [write]);

  const load = useCallback(async () => {
    setLoadState('loading');
    try {
      const result = parseSavedMatch(await AsyncStorage.getItem(matchStorageKey));
      if (result.status === 'valid') {
        previousQuestionIds.current = result.game.questions.map(question => question.id);
        dispatch({ type: 'start', game: result.game });
      }
      setLoadState(result.status === 'empty' || result.status === 'valid' ? 'ready' : result.status);
    } catch (error) {
      console.error('Could not read the saved match:', error);
      setLoadState('error');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (loadState !== 'ready') return;
    if (gameState.gamePhase === 'setup') {
      discarding.current = false;
      return;
    }
    persist(gameState);
  }, [gameState, loadState, persist]);

  useEffect(() => {
    if (loadState !== 'ready') return;
    const checkpoint = () => {
      const game = latestGame.current;
      if (game.gamePhase === 'playing' && game.turn?.phase === 'playing' && game.turn.startedAt !== null) {
        persist(game);
      }
    };
    const interval = setInterval(checkpoint, 1000);
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') checkpoint();
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [loadState, persist]);

  const startGame = (team1Name: string, team2Name: string, config = defaultMatchConfig) => {
    const questions = selectQuestions(questionBank, config.roundCount, previousQuestionIds.current);
    const game = createMatch(`match-${Date.now()}-${matchNumber.current + 1}`, [team1Name, team2Name], config, questions);
    matchNumber.current += 1;
    previousQuestionIds.current = questions.map(question => question.id);
    dispatch({ type: 'start', game });
  };

  const resetGame = async () => {
    if (discarding.current) return false;
    discarding.current = true;
    try {
      await write(null);
      setSaveError(false);
      dispatch({ type: 'reset' });
      return true;
    } catch (error) {
      console.error('Could not discard the saved match:', error);
      setSaveError(true);
      discarding.current = false;
      return false;
    }
  };

  const discardInvalidSave = async () => {
    try {
      await write(null);
      setLoadState('ready');
    } catch (error) {
      console.error('Could not discard the saved match:', error);
      setLoadState('error');
    }
  };

  if (loadState !== 'ready') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background }}>
        {loadState === 'loading' ? <ActivityIndicator color={colors.primary} /> : (
          <>
            <Text style={{ color: colors.text, fontFamily: fonts.heading, fontSize: 22 }}>Saved match unavailable.</Text>
            <Text style={{ color: colors.muted, fontFamily: fonts.body, marginTop: 12, lineHeight: 22 }}>
              {loadState === 'error'
                ? 'Could not access local storage. Please try again.'
                : loadState === 'unsupported'
                  ? 'This match was saved by an unsupported version. You can retry or discard it.'
                  : 'The saved match is damaged. You can retry or discard it.'}
            </Text>
            <Pressable onPress={() => void load()} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
              <Text style={{ color: colors.primary, fontFamily: fonts.bodyStrong }}>Retry</Text>
            </Pressable>
            {loadState !== 'error' && (
              <Pressable onPress={() => void discardInvalidSave()} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
                <Text style={{ color: colors.error, fontFamily: fonts.bodyStrong }}>Discard saved match</Text>
              </Pressable>
            )}
          </>
        )}
      </View>
    );
  }

  return (
    <GameContext.Provider value={{ gameState, startGame, dispatch, resetGame }}>
      <View style={{ flex: 1 }}>
        {saveError && (
          <View accessibilityRole="alert" style={{ padding: 12, backgroundColor: colors.secondary }}>
            <Text style={{ color: colors.text, fontFamily: fonts.body }}>Could not save your match. Progress may be lost.</Text>
            <Pressable onPress={() => persist(latestGame.current)} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
              <Text style={{ color: colors.primary, fontFamily: fonts.bodyStrong }}>Retry saving</Text>
            </Pressable>
          </View>
        )}
        {children}
      </View>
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
