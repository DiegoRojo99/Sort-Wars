import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useGame } from '../context/GameContext';
import { useFeedback } from '../context/FeedbackContext';
import { Masthead } from '../components/Masthead';
import { PrimaryButton } from '../components/PrimaryButton';
import { RoundSummary } from '../components/RoundSummary';
import { SubtleEntrance } from '../components/SubtleEntrance';
import { formatTimeLimit } from '../utils/gameRules';
import { fonts, useGameTheme } from '../theme';

type RootStackParamList = {
  Home: undefined;
  GameSetup: undefined;
  Game: undefined;
  Results: undefined;
  Settings: undefined;
};

type ResultsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Results'>;
};

export function ResultsScreen({ navigation }: ResultsScreenProps) {
  const { gameState, startGame, resetGame } = useGame();
  const { colors } = useGameTheme();
  const { playFeedback } = useFeedback();
  const [startingRematch, setStartingRematch] = useState(false);
  const announced = useRef(false);

  useEffect(() => {
    if (!announced.current && gameState.gamePhase === 'finished') {
      announced.current = true;
      playFeedback('result');
    }
  }, [gameState.gamePhase, playFeedback]);

  useEffect(() => {
    if (startingRematch && gameState.gamePhase === 'playing') {
      navigation.replace('Game');
    }
  }, [gameState.gamePhase, navigation, startingRematch]);

  if (gameState.teams.length === 0) {
    return null;
  }

  const winner = gameState.teams.reduce((prev, current) =>
    current.score > prev.score ? current : prev
  );
  const isTie = gameState.teams.every(team => team.score === winner.score);
  const questionIds = [...new Set(gameState.rounds.map(round => round.questionId))];

  const handleHome = async () => {
    if (await resetGame()) navigation.popTo('Home');
  };

  const handleRematch = () => {
    startGame(gameState.teams[0].name, gameState.teams[1].name, gameState.config);
    setStartingRematch(true);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Masthead label="FINAL RESULTS" colors={colors} />
        <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>MATCH COMPLETE</Text>
          <Text style={[styles.title, { color: colors.text }]}>
            {isTie ? 'It’s a tie.' : `${winner.name} wins.`}
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {isTie ? 'Evenly matched to the end.' : 'The final scores are in.'}
          </Text>
          <Text style={[styles.matchRules, { color: colors.muted }]}>
            {gameState.config.roundCount} rounds / {formatTimeLimit(gameState.config.timeLimit)} / Mixed questions
          </Text>

          <SubtleEntrance style={styles.scoreboard}>
            {gameState.teams.map((team, index) => (
              <View
                key={team.id}
                style={[
                  styles.teamScore,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  !isTie && team.id === winner.id && { backgroundColor: colors.primarySoft, borderBottomColor: colors.primary },
                ]}
              >
                <Text style={[styles.teamLabel, { color: colors.muted }]}>TEAM {String(index + 1).padStart(2, '0')}</Text>
                <Text style={[styles.teamName, { color: colors.text }]} numberOfLines={1}>{team.name}</Text>
                <View style={styles.scoreLine}>
                  <Text style={[styles.score, { color: colors.text }]}>{team.score}</Text>
                  <Text style={[styles.pointsLabel, { color: colors.muted }]}>PTS</Text>
                </View>
                {!isTie && team.id === winner.id && (
                  <Text style={[styles.winnerLabel, { color: colors.primary }]}>WINNER</Text>
                )}
              </View>
            ))}
          </SubtleEntrance>

          <View style={[styles.summaryHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.summaryTitle, { color: colors.text }]}>Turn breakdown</Text>
            <Text style={[styles.summaryCaption, { color: colors.muted }]}>{gameState.rounds.length} TURNS</Text>
          </View>
          {gameState.rounds.map((round, index) => {
            const team = gameState.teams.find(t => t.id === round.teamId);
            const questionIndex = questionIds.indexOf(round.questionId);
            const turnNumber = gameState.rounds.slice(0, index + 1).filter(r => r.questionId === round.questionId).length;
            return team ? (
              <RoundSummary
                key={round.id}
                round={round}
                team={team}
                questionNumber={questionIndex + 1}
                turnNumber={turnNumber}
                colors={colors}
              />
            ) : null;
          })}
        </ScrollView>

        <PrimaryButton label="Play again" onPress={handleRematch} colors={colors} disabled={startingRematch} />
        <Pressable style={styles.homeButton} onPress={handleHome} accessibilityRole="button">
          <Text style={[styles.homeText, { color: colors.primary }]}>Back to home</Text>
        </Pressable>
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
    paddingBottom: 8,
  },
  content: {
    flex: 1,
  },
  contentInner: {
    paddingTop: 25,
    paddingBottom: 12,
    paddingRight: 8,
  },
  eyebrow: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    letterSpacing: 0.6,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -1,
    marginTop: 8,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: 5,
  },
  matchRules: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  scoreboard: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
    marginBottom: 24,
  },
  teamScore: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 12,
  },
  teamLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
  },
  teamName: {
    fontFamily: fonts.heading,
    fontSize: 14,
    marginTop: 4,
  },
  scoreLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 8,
  },
  score: {
    fontFamily: fonts.monoBold,
    fontSize: 28,
  },
  pointsLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    marginLeft: 6,
  },
  winnerLabel: {
    fontFamily: fonts.bodyStrong,
    fontSize: 10,
    letterSpacing: 0.5,
    marginTop: 4,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    paddingBottom: 10,
  },
  summaryTitle: {
    fontFamily: fonts.heading,
    fontSize: 18,
  },
  summaryCaption: {
    fontFamily: fonts.mono,
    fontSize: 10,
  },
  homeButton: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  homeText: {
    fontFamily: fonts.bodyStrong,
    fontSize: 14,
  },
});
