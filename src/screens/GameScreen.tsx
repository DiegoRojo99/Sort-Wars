import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useGame } from '../context/GameContext';
import { useFeedback } from '../context/FeedbackContext';
import { formatTimeLimit, getRoundAnswerReveal, isRoundComplete } from '../utils/gameRules';
import { remainingTime } from '../utils/gameEngine';
import type { GameAction } from '../utils/gameEngine';
import { SortBoard } from '../components/SortBoard';
import { TeamScore } from '../components/TeamScore';
import { PrimaryButton } from '../components/PrimaryButton';
import { Masthead } from '../components/Masthead';
import { SubtleEntrance } from '../components/SubtleEntrance';
import type { TurnState } from '../types/game';
import { fonts, useGameTheme } from '../theme';

type RootStackParamList = {
  Home: undefined;
  GameSetup: undefined;
  Game: undefined;
  Results: undefined;
  Settings: undefined;
};

type GameScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Game'>;
};

export function GameScreen({ navigation }: GameScreenProps) {
  const { gameState, dispatch } = useGame();
  const { colors } = useGameTheme();
  const { playFeedback } = useFeedback();
  const turn = gameState.turn;
  const previousPhase = useRef(turn?.phase);

  useEffect(() => {
    if (turn?.phase === 'results' && previousPhase.current === 'playing') {
      playFeedback('result');
    }
    previousPhase.current = turn?.phase;
  }, [playFeedback, turn?.phase]);

  useFocusEffect(useCallback(() => {
    const turnId = turn?.id;
    return () => {
      if (turnId) {
        dispatch({ type: 'pause', turnId, now: performance.now() });
      }
    };
  }, [dispatch, turn?.id]));

  useEffect(() => {
    if (gameState.gamePhase === 'finished') {
      navigation.replace('Results');
    }
  }, [gameState.gamePhase, navigation]);

  useEffect(() => {
    if (turn?.phase === 'playing' && turn.remainingMs !== null && turn.startedAt === null) {
      const type = AppState.currentState === 'active' ? 'clockStart' : 'pause';
      dispatch({ type, turnId: turn.id, now: performance.now() });
    }
  }, [dispatch, turn?.id, turn?.phase, turn?.remainingMs, turn?.startedAt]);

  useEffect(() => {
    if (!turn) {
      return;
    }
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        dispatch({ type: 'pause', turnId: turn.id, now: performance.now() });
      }
    });
    return () => subscription.remove();
  }, [dispatch, turn?.id]);

  if (gameState.gamePhase !== 'playing' || !turn) {
    return null;
  }

  const currentQuestion = gameState.questions[gameState.currentQuestionIndex];
  const currentTeam = gameState.teams[gameState.currentTeamIndex];
  const previousRounds = gameState.rounds.filter(r => r.questionId === currentQuestion.id);
  const lastRound = previousRounds[previousRounds.length - 1];
  const correctPositions = lastRound?.correctPositions ?? [];
  const showResults = turn.phase === 'results';
  const turnNumber = showResults ? previousRounds.length : previousRounds.length + 1;
  const roundFinished = isRoundComplete(previousRounds, currentQuestion.answers.length);

  if (turn.phase === 'handoff') {
    const changingTeams = turn.previousTeamIndex !== gameState.currentTeamIndex;

    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <Masthead label="HOME" colors={colors} onAction={() => navigation.popTo('Home')} />
          <ScrollView style={styles.handoffScroll} contentContainerStyle={styles.handoffContent}>
            <Text style={[styles.handoffEyebrow, { color: colors.primary }]}>
              {changingTeams ? 'CHANGE OF POSSESSION' : 'NEXT TURN'}
            </Text>
            <Text style={[styles.handoffTitle, { color: colors.text }]}>
              {changingTeams ? 'Pass the phone.' : 'Keep the phone.'}
            </Text>
            <Text style={[styles.handoffDescription, { color: colors.muted }]}>
              {changingTeams ? 'Hand the phone to the next team.' : 'Your team starts the next question.'}
            </Text>
            <View style={[styles.handoffTeam, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.handoffTeamLabel, { color: colors.muted }]}>
                UP NEXT / TEAM {String(gameState.currentTeamIndex + 1).padStart(2, '0')}
              </Text>
              <Text style={[styles.handoffTeamName, { color: colors.text }]}>{currentTeam.name}</Text>
            </View>
            <Text style={[styles.handoffHint, { color: colors.muted }]}>
              ROUND {gameState.currentQuestionIndex + 1} / {gameState.config.roundCount}  ·  {formatTimeLimit(gameState.config.timeLimit)}
              {'\n'}Continue when your team is ready.
            </Text>
          </ScrollView>
          <PrimaryButton label="Ready to play" onPress={() => dispatch({ type: 'ready', turnId: turn.id, now: performance.now(), isActive: AppState.currentState === 'active' })} colors={colors} />
        </View>
      </SafeAreaView>
    );
  }

  if (turn.phase === 'paused') {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <Masthead label="HOME" colors={colors} onAction={() => navigation.popTo('Home')} />
          <View style={styles.handoffContent}>
            <Text style={[styles.handoffEyebrow, { color: colors.primary }]}>TURN PAUSED</Text>
            <Text style={[styles.handoffTitle, { color: colors.text }]}>Take your time.</Text>
            <Text style={[styles.handoffDescription, { color: colors.muted }]}>
              {currentTeam.name} has {Math.ceil((turn.remainingMs ?? 0) / 1000)} seconds remaining.
            </Text>
          </View>
          <PrimaryButton label="Resume turn" onPress={() => dispatch({ type: 'resume', turnId: turn.id, now: performance.now(), isActive: AppState.currentState === 'active' })} colors={colors} />
        </View>
      </SafeAreaView>
    );
  }

  const boardHeader = (
    <>
      <View style={styles.scoreboard}>
        {gameState.teams.map((team, index) => (
          <TeamScore
            key={team.id}
            team={team}
            teamIndex={index}
            colors={colors}
            isActive={index === gameState.currentTeamIndex}
          />
        ))}
      </View>
      <View style={[styles.question, { borderBottomColor: colors.border }]}>
        <View style={styles.questionMeta}>
          <Text style={[styles.questionNumber, { color: colors.primary }]}>
            QUESTION {String(gameState.currentQuestionIndex + 1).padStart(2, '0')} / {String(gameState.questions.length).padStart(2, '0')}
          </Text>
          <Text style={[styles.turnNumber, { color: colors.muted }]}>TURN {turnNumber} / 3</Text>
        </View>
        <Text style={[styles.questionText, { color: colors.text }]}>{currentQuestion.text}</Text>
        <Text style={[styles.currentTeam, { color: colors.muted }]}>
          {currentTeam.name}’s turn  ·  {formatTimeLimit(gameState.config.timeLimit)}
        </Text>
      </View>
    </>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Masthead label="HOME" colors={colors} onAction={() => navigation.popTo('Home')} />

        {!showResults && turn.remainingMs !== null && (
          <View style={[styles.timerRow, { borderBottomColor: colors.border }]}>
            <TurnClock turn={turn} dispatch={dispatch} color={colors.text} />
            <Pressable
              style={styles.pauseButton}
              onPress={() => dispatch({ type: 'pause', turnId: turn.id, now: performance.now() })}
              accessibilityRole="button"
              accessibilityLabel="Pause turn"
            >
              <Text style={[styles.pauseText, { color: colors.primary }]}>Pause</Text>
            </Pressable>
          </View>
        )}

        {!showResults ? (
          <SortBoard
            header={boardHeader}
            answers={turn.answerOrder}
            slots={turn.slots}
            colors={colors}
            onSelect={answer => {
              dispatch({ type: 'select', turnId: turn.id, answerId: answer.id, now: performance.now() });
              playFeedback('select');
            }}
            onMove={(index, direction) => {
              dispatch({ type: 'move', turnId: turn.id, index, direction, now: performance.now() });
              playFeedback('select');
            }}
            onRemove={index => {
              dispatch({ type: 'remove', turnId: turn.id, index, now: performance.now() });
              playFeedback('select');
            }}
            onSubmit={() => dispatch({ type: 'submit', turnId: turn.id, now: performance.now() })}
            lockedPositions={correctPositions}
          />
        ) : (
          <SubtleEntrance style={styles.resultsContainer}>
            <SortBoard header={boardHeader} answers={turn.answerOrder} slots={turn.slots} colors={colors} showResults revealedAnswers={getRoundAnswerReveal(previousRounds, currentQuestion.answers)} />
            <View style={[styles.resultsInfo, { backgroundColor: colors.secondary }]}>
              <View style={styles.resultStat}>
                <Text style={[styles.resultLabel, { color: colors.muted }]}>POSITIONS FOUND</Text>
                <Text style={[styles.resultValue, { color: colors.text }]}>
                  {correctPositions.length}<Text style={{ color: colors.muted }}> / {currentQuestion.answers.length}</Text>
                </Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.resultStat}>
                <Text style={[styles.resultLabel, { color: colors.muted }]}>POINTS EARNED</Text>
                <Text style={[styles.resultValue, { color: colors.text }]}>+{lastRound.pointsEarned}</Text>
              </View>
            </View>
            <PrimaryButton label={roundFinished ? 'Next round' : 'Next turn'} onPress={() => dispatch({ type: 'next', turnId: turn.id, now: performance.now() })} colors={colors} />
          </SubtleEntrance>
        )}
      </View>
    </SafeAreaView>
  );
}

function TurnClock({ turn, dispatch, color }: { turn: TurnState; dispatch: React.Dispatch<GameAction>; color: string }) {
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => {
    if (turn.startedAt === null || turn.remainingMs === null) {
      return;
    }
    const update = () => {
      const current = performance.now();
      setNow(current);
      if (remainingTime(turn, current) === 0) {
        dispatch({ type: 'expire', turnId: turn.id, now: current });
      }
    };
    update();
    const interval = setInterval(update, 250);
    const timeout = setTimeout(
      update,
      Math.max(0, turn.remainingMs - (performance.now() - turn.startedAt))
    );
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [dispatch, turn.id, turn.remainingMs, turn.startedAt]);

  const seconds = Math.ceil((remainingTime(turn, now) ?? 0) / 1000);
  return <Text style={[styles.timerText, { color }]} accessibilityLabel={`${seconds} seconds remaining`}>{seconds}s</Text>;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  handoffScroll: {
    flex: 1,
  },
  handoffContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  handoffEyebrow: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    letterSpacing: 0.6,
    marginBottom: 14,
  },
  handoffTitle: {
    fontFamily: fonts.heading,
    fontSize: 31,
    lineHeight: 39,
    letterSpacing: -1,
  },
  handoffDescription: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
  },
  handoffTeam: {
    borderWidth: 1,
    marginTop: 28,
    padding: 18,
  },
  handoffTeamLabel: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  handoffTeamName: {
    fontFamily: fonts.heading,
    fontSize: 24,
    lineHeight: 32,
    marginTop: 8,
  },
  handoffHint: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 18,
  },
  scoreboard: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 16,
  },
  question: {
    borderBottomWidth: 1,
    paddingBottom: 16,
  },
  questionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  questionNumber: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    letterSpacing: 0.3,
  },
  turnNumber: {
    fontFamily: fonts.mono,
    fontSize: 11,
  },
  questionText: {
    fontFamily: fonts.heading,
    fontSize: 22,
    lineHeight: 29,
    letterSpacing: -0.5,
  },
  currentTeam: {
    fontFamily: fonts.body,
    fontSize: 13,
    marginTop: 10,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  timerText: {
    fontFamily: fonts.monoBold,
    fontSize: 16,
  },
  pauseButton: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pauseText: {
    fontFamily: fonts.bodyStrong,
    fontSize: 14,
  },
  resultsContainer: {
    flex: 1,
    minHeight: 0,
  },
  resultsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 8,
  },
  resultStat: {
    flex: 1,
  },
  resultValue: {
    fontFamily: fonts.monoBold,
    fontSize: 20,
    marginTop: 3,
  },
  resultLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
  },
  statDivider: {
    width: 1,
    height: 34,
    marginHorizontal: 14,
  },
});
