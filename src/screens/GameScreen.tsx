import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useGame } from '../context/GameContext';
import { mockQuestions } from '../utils/questions';
import { isAllCorrect } from '../utils/scoring';
import { SortBoard } from '../components/SortBoard';
import { TeamScore } from '../components/TeamScore';
import { PrimaryButton } from '../components/PrimaryButton';
import { Answer } from '../types/game';
import { fonts, useGameTheme } from '../theme';

type RootStackParamList = {
  Home: undefined;
  GameSetup: undefined;
  Game: undefined;
  Results: undefined;
};

type GameScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Game'>;
};

export function GameScreen({ navigation }: GameScreenProps) {
  const { gameState, submitAnswer, nextTurnOrRound } = useGame();
  const { colors, isDark } = useGameTheme();
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (gameState.gamePhase === 'finished') {
      navigation.replace('Results');
    }
  }, [gameState.gamePhase, navigation]);

  if (gameState.gamePhase === 'finished') {
    return null;
  }

  const currentQuestion = mockQuestions[gameState.currentQuestionIndex];
  const currentTeam = gameState.teams[gameState.currentTeamIndex];
  const previousRounds = gameState.rounds.filter(r => r.questionId === currentQuestion.id);
  const lastRound = previousRounds[previousRounds.length - 1];
  const correctPositions = lastRound?.correctPositions ?? [];
  const turn = showResults ? previousRounds.length : previousRounds.length + 1;
  const roundFinished = lastRound && (isAllCorrect(lastRound.attempts[0]) || previousRounds.length >= 3);

  const handleSubmit = (answers: Answer[]) => {
    submitAnswer(answers);
    setShowResults(true);
  };

  const handleNext = () => {
    setShowResults(false);
    nextTurnOrRound();
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.container}>
        <View style={[styles.masthead, { borderBottomColor: colors.border }]}>
          <Text style={[styles.wordmark, { color: colors.text }]}>SORT<Text style={{ color: colors.primary }}> / </Text>WARS</Text>
          <Text style={[styles.mastheadDetail, { color: colors.muted }]}>THE MATCH</Text>
        </View>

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
              QUESTION {String(gameState.currentQuestionIndex + 1).padStart(2, '0')} / {String(mockQuestions.length).padStart(2, '0')}
            </Text>
            <Text style={[styles.turnNumber, { color: colors.muted }]}>TURN {turn} / 3</Text>
          </View>
          <Text style={[styles.questionText, { color: colors.text }]}>{currentQuestion.text}</Text>
          <Text style={[styles.currentTeam, { color: colors.muted }]}>{currentTeam.name}’s turn</Text>
        </View>

        {!showResults ? (
          <SortBoard answers={currentQuestion.answers} colors={colors} onSubmit={handleSubmit} />
        ) : (
          <View style={styles.resultsContainer}>
            <SortBoard answers={lastRound.attempts[0]} colors={colors} showResults />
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
            <PrimaryButton label={roundFinished ? 'Next round' : 'Next turn'} onPress={handleNext} colors={colors} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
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
  masthead: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  wordmark: {
    fontFamily: fonts.heading,
    fontSize: 17,
    letterSpacing: -0.5,
  },
  mastheadDetail: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 0.8,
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
