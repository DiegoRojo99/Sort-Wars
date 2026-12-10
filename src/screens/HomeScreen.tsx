import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Masthead } from '../components/Masthead';
import { PrimaryButton } from '../components/PrimaryButton';
import { useGame } from '../context/GameContext';
import { fonts, useGameTheme } from '../theme';

type RootStackParamList = {
  Home: undefined;
  GameSetup: undefined;
  Game: undefined;
  Results: undefined;
  Settings: undefined;
};

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

const rules = [
  'Choose your teams, match length and an optional timer.',
  'Tap answers to fill the order, then move or remove them before locking in.',
  'Each new correct position earns a point and stays locked.',
  'On a rebound, select the remaining answers. A round ends when all are found or after three turns.',
  'Pass the phone when the next team is shown. Starting teams alternate each round.',
];

export function HomeScreen({ navigation }: HomeScreenProps) {
  const { colors } = useGameTheme();
  const { gameState, resetGame } = useGame();
  const [confirmingNewGame, setConfirmingNewGame] = useState(false);
  const hasMatch = gameState.gamePhase === 'playing';

  const startNewGame = async () => {
    if (hasMatch && !confirmingNewGame) {
      setConfirmingNewGame(true);
      return;
    }
    if (hasMatch) {
      if (!await resetGame()) return;
    }
    setConfirmingNewGame(false);
    navigation.navigate('GameSetup');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Masthead label="THE GAME" colors={colors} />
        <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
          <View style={styles.intro}>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>TWO TEAMS. ONE ORDER.</Text>
            <Text style={[styles.title, { color: colors.text }]}>Think fast.{'\n'}Sort smarter.</Text>
            <Text style={[styles.description, { color: colors.muted }]}>
              Put your knowledge in order and outscore the other team.
            </Text>
          </View>

          <View style={[styles.rulesHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.rulesTitle, { color: colors.text }]}>How to play</Text>
            <Text style={[styles.rulesCaption, { color: colors.muted }]}>THE BASICS / 05</Text>
          </View>
          {rules.map((rule, index) => (
            <View key={rule} style={[styles.ruleRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.ruleNumber, { color: colors.primary }]}>
                {String(index + 1).padStart(2, '0')}
              </Text>
              <Text style={[styles.ruleText, { color: colors.text }]}>{rule}</Text>
            </View>
          ))}
          <Text style={[styles.footerNote, { color: colors.muted }]}>Most points wins. Equal scores are a tie.</Text>
          <Pressable style={styles.settingsButton} onPress={() => navigation.navigate('Settings')} accessibilityRole="button">
            <Text style={[styles.secondaryText, { color: colors.primary }]}>Settings  →</Text>
          </Pressable>
        </ScrollView>
        {hasMatch && !confirmingNewGame && (
          <>
            <Text style={[styles.resumeNote, { color: colors.muted }]}>
              Match in progress. Resume when your teams are ready.
            </Text>
            <PrimaryButton label="Resume match" onPress={() => navigation.navigate('Game')} colors={colors} />
          </>
        )}
        {confirmingNewGame && (
          <Text style={[styles.resumeNote, { color: colors.text }]}>
            Starting a new game will discard your current match.
          </Text>
        )}
        {hasMatch && !confirmingNewGame ? (
          <Pressable style={styles.secondaryButton} onPress={startNewGame} accessibilityRole="button">
            <Text style={[styles.secondaryText, { color: colors.primary }]}>Start new game</Text>
          </Pressable>
        ) : (
          <PrimaryButton label={confirmingNewGame ? 'Discard and start new game' : 'Start new game'} onPress={startNewGame} colors={colors} />
        )}
        {confirmingNewGame && (
          <Pressable style={styles.secondaryButton} onPress={() => setConfirmingNewGame(false)} accessibilityRole="button">
            <Text style={[styles.secondaryText, { color: colors.primary }]}>Cancel</Text>
          </Pressable>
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
  content: {
    flex: 1,
  },
  contentInner: {
    paddingBottom: 12,
  },
  intro: {
    paddingTop: 38,
    paddingBottom: 34,
  },
  eyebrow: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    letterSpacing: 0.6,
    marginBottom: 15,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 37,
    lineHeight: 44,
    letterSpacing: -1.5,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    marginTop: 16,
    maxWidth: 340,
  },
  rulesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    borderBottomWidth: 1,
    paddingBottom: 12,
  },
  rulesTitle: {
    fontFamily: fonts.heading,
    fontSize: 18,
  },
  rulesCaption: {
    fontFamily: fonts.mono,
    fontSize: 10,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    paddingVertical: 15,
  },
  ruleNumber: {
    fontFamily: fonts.monoBold,
    fontSize: 12,
    width: 40,
    paddingTop: 2,
  },
  ruleText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  footerNote: {
    fontFamily: fonts.bodyStrong,
    fontSize: 12,
    marginTop: 16,
  },
  resumeNote: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  secondaryButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    fontFamily: fonts.bodyStrong,
    fontSize: 14,
  },
  settingsButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'flex-start',
    marginTop: 8,
  },
});
