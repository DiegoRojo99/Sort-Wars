import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useGame } from '../context/GameContext';
import { Masthead } from '../components/Masthead';
import { PrimaryButton } from '../components/PrimaryButton';
import { fonts, useGameTheme } from '../theme';

type RootStackParamList = {
  Home: undefined;
  GameSetup: undefined;
  Game: undefined;
  Results: undefined;
};

type GameSetupScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'GameSetup'>;
};

export function GameSetupScreen({ navigation }: GameSetupScreenProps) {
  const [team1Name, setTeam1Name] = useState('Team A');
  const [team2Name, setTeam2Name] = useState('Team B');
  const { startGame } = useGame();
  const { colors } = useGameTheme();
  const canStart = Boolean(team1Name.trim() && team2Name.trim());

  const handleStartGame = () => {
    if (canStart) {
      startGame(team1Name.trim(), team2Name.trim());
      navigation.navigate('Game');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Masthead label="MATCH SETUP" colors={colors} />
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentInner}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.eyebrow, { color: colors.primary }]}>BEFORE YOU BEGIN</Text>
          <Text style={[styles.title, { color: colors.text }]}>Name your teams.</Text>
          <Text style={[styles.description, { color: colors.muted }]}>
            Pick a name for each side. You can use up to 20 characters.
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
          <PrimaryButton label="Start game" onPress={handleStartGame} colors={colors} disabled={!canStart} />
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
          >
            <Text style={[styles.backText, { color: colors.primary }]}>←  Back</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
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
  },
  content: {
    flex: 1,
  },
  contentInner: {
    paddingTop: 38,
    paddingBottom: 20,
  },
  eyebrow: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    letterSpacing: 0.6,
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 31,
    lineHeight: 39,
    letterSpacing: -1,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    marginTop: 36,
    paddingBottom: 12,
    marginBottom: 20,
  },
  formTitle: {
    fontFamily: fonts.heading,
    fontSize: 18,
  },
  formCaption: {
    fontFamily: fonts.mono,
    fontSize: 10,
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontFamily: fonts.monoBold,
    fontSize: 11,
    marginBottom: 8,
  },
  input: {
    minHeight: 54,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: fonts.bodyStrong,
    fontSize: 16,
  },
  backButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  backText: {
    fontFamily: fonts.bodyStrong,
    fontSize: 14,
  },
});
