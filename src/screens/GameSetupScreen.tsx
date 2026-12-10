import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useGame } from '../context/GameContext';
import { Masthead } from '../components/Masthead';
import { PrimaryButton } from '../components/PrimaryButton';
import { defaultMatchConfig, roundCounts, timeLimits } from '../utils/gameEngine';
import { formatTimeLimit } from '../utils/gameRules';
import { questionBank } from '../utils/questions';
import type { RoundCount, TimeLimit } from '../types/game';
import { fonts, useGameTheme } from '../theme';

type RootStackParamList = {
  Home: undefined;
  GameSetup: undefined;
  Game: undefined;
  Results: undefined;
  Settings: undefined;
};

type GameSetupScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'GameSetup'>;
};

export function GameSetupScreen({ navigation }: GameSetupScreenProps) {
  const [team1Name, setTeam1Name] = useState('Team A');
  const [team2Name, setTeam2Name] = useState('Team B');
  const [roundCount, setRoundCount] = useState<RoundCount>(defaultMatchConfig.roundCount);
  const [timeLimit, setTimeLimit] = useState<TimeLimit>(defaultMatchConfig.timeLimit);
  const [starting, setStarting] = useState(false);
  const { gameState, startGame } = useGame();
  const { colors } = useGameTheme();
  const hasNames = Boolean(team1Name.trim() && team2Name.trim());
  const enoughQuestions = roundCount <= questionBank.length;
  const canStart = hasNames && enoughQuestions && !starting;

  useEffect(() => {
    if (starting && gameState.gamePhase === 'playing') {
      navigation.replace('Game');
    }
  }, [gameState.gamePhase, navigation, starting]);

  const handleStartGame = () => {
    if (canStart) {
      startGame(team1Name.trim(), team2Name.trim(), { roundCount, timeLimit });
      setStarting(true);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Masthead label="MATCH SETUP" colors={colors} />
        <ScrollView style={styles.content} contentContainerStyle={styles.contentInner} keyboardShouldPersistTaps="handled">
          <Text style={[styles.eyebrow, { color: colors.primary }]}>BEFORE YOU BEGIN</Text>
          <Text style={[styles.title, { color: colors.text }]}>Set up your match.</Text>
          <Text style={[styles.description, { color: colors.muted }]}>
            Two teams, one phone. Choose the rules before you play.
          </Text>

          <View style={[styles.formHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.text }]}>The lineup</Text>
            <Text style={[styles.formCaption, { color: colors.muted }]}>2 TEAMS</Text>
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.muted }]}>TEAM 01</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={team1Name}
              onChangeText={setTeam1Name}
              placeholder="Enter team 1 name"
              placeholderTextColor={colors.muted}
              selectionColor={colors.primary}
              accessibilityLabel="Team 1 name"
              maxLength={20}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.muted }]}>TEAM 02</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={team2Name}
              onChangeText={setTeam2Name}
              placeholder="Enter team 2 name"
              placeholderTextColor={colors.muted}
              selectionColor={colors.primary}
              accessibilityLabel="Team 2 name"
              maxLength={20}
            />
          </View>

          <View style={[styles.formHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.text }]}>Match rules</Text>
            <Text style={[styles.formCaption, { color: colors.muted }]}>YOUR CHOICE</Text>
          </View>
          <Text style={[styles.optionTitle, { color: colors.text }]}>Number of rounds</Text>
          <Text style={[styles.optionHint, { color: colors.muted }]}>Each team starts the same number of rounds.</Text>
          <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel="Number of rounds">
            {roundCounts.map(count => {
              const disabled = count > questionBank.length;
              const selected = count === roundCount;
              return (
                <Pressable
                  key={count}
                  style={[styles.roundOption, { backgroundColor: selected ? colors.primarySoft : colors.surface, borderColor: selected ? colors.primary : colors.border }, disabled && styles.disabledOption]}
                  onPress={() => setRoundCount(count)}
                  disabled={disabled}
                  accessibilityRole="radio"
                  accessibilityLabel={`${count} rounds`}
                  accessibilityState={{ checked: selected, disabled }}
                  aria-checked={selected}
                  aria-disabled={disabled}
                >
                  <Text style={[styles.optionText, { color: disabled ? colors.muted : selected ? colors.primary : colors.text }]}>{count}</Text>
                </Pressable>
              );
            })}
          </View>
          {questionBank.length < Math.max(...roundCounts) && (
            <Text style={[styles.optionHint, { color: colors.muted }]}>
              Only {questionBank.length} questions are available; longer matches cannot be selected.
            </Text>
          )}
          {!enoughQuestions && (
            <Text style={[styles.optionHint, { color: colors.error }]}>Choose a round count with enough questions.</Text>
          )}

          <Text style={[styles.optionTitle, styles.timerTitle, { color: colors.text }]}>Time per turn</Text>
          <Text style={[styles.optionHint, { color: colors.muted }]}>Every rebound gets the full time again.</Text>
          <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel="Time per turn">
            {timeLimits.map(limit => {
              const selected = limit === timeLimit;
              const label = limit === null ? 'Untimed' : `${limit} seconds`;
              return (
                <Pressable
                  key={label}
                  style={[styles.timeOption, { backgroundColor: selected ? colors.primarySoft : colors.surface, borderColor: selected ? colors.primary : colors.border }]}
                  onPress={() => setTimeLimit(limit)}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ checked: selected }}
                  aria-checked={selected}
                >
                  <Text style={[styles.optionText, { color: selected ? colors.primary : colors.text }]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.summary, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.label, { color: colors.muted }]}>MATCH SUMMARY</Text>
            <Text style={[styles.summaryText, { color: colors.text }]}>
              {team1Name.trim() || 'Team 1'} vs {team2Name.trim() || 'Team 2'}
            </Text>
            <Text style={[styles.summaryDetail, { color: colors.muted }]}>
              {roundCount} rounds / {formatTimeLimit(timeLimit)} / Mixed questions
            </Text>
          </View>
          {!hasNames && <Text style={[styles.optionHint, { color: colors.error }]}>Enter a name for both teams.</Text>}
          <PrimaryButton label="Start game" onPress={handleStartGame} colors={colors} disabled={!canStart} />
          <Pressable style={styles.backButton} onPress={() => navigation.goBack()} accessibilityRole="button">
            <Text style={[styles.backText, { color: colors.primary }]}>←  Back</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 20 },
  content: { flex: 1 },
  contentInner: { paddingTop: 28, paddingBottom: 20 },
  eyebrow: { fontFamily: fonts.monoBold, fontSize: 11, letterSpacing: 0.6, marginBottom: 14 },
  title: { fontFamily: fonts.heading, fontSize: 31, lineHeight: 39, letterSpacing: -1 },
  description: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, marginTop: 10 },
  formHeader: {
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between',
    borderBottomWidth: 1, marginTop: 28, paddingBottom: 12, marginBottom: 18,
  },
  formTitle: { fontFamily: fonts.heading, fontSize: 18 },
  formCaption: { fontFamily: fonts.mono, fontSize: 10 },
  inputGroup: { marginBottom: 16 },
  label: { fontFamily: fonts.monoBold, fontSize: 11, marginBottom: 8 },
  input: { minHeight: 54, borderWidth: 1, paddingHorizontal: 14, fontFamily: fonts.bodyStrong, fontSize: 16 },
  optionTitle: { fontFamily: fonts.bodyStrong, fontSize: 15 },
  timerTitle: { marginTop: 22 },
  optionHint: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, marginTop: 6 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  roundOption: { flexBasis: '30%', flexGrow: 1, minHeight: 48, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  timeOption: { flexBasis: '45%', flexGrow: 1, minHeight: 48, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  disabledOption: { opacity: 0.5 },
  optionText: { fontFamily: fonts.bodyStrong, fontSize: 14 },
  summary: { padding: 16, marginTop: 26, marginBottom: 8 },
  summaryText: { fontFamily: fonts.bodyStrong, fontSize: 15, lineHeight: 22 },
  summaryDetail: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, marginTop: 5 },
  backButton: { minHeight: 48, justifyContent: 'center', alignItems: 'flex-start' },
  backText: { fontFamily: fonts.bodyStrong, fontSize: 14 },
});
