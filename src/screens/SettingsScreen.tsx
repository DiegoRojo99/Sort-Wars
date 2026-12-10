import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Masthead } from '../components/Masthead';
import { useFeedback } from '../context/FeedbackContext';
import { fonts, ThemePreference, useGameTheme, useThemePreference } from '../theme';

type RootStackParamList = {
  Home: undefined;
  GameSetup: undefined;
  Game: undefined;
  Results: undefined;
  Settings: undefined;
};

const choices: { value: ThemePreference; label: string; description: string }[] = [
  { value: 'system', label: 'System', description: 'Follow your device settings.' },
  { value: 'light', label: 'Light', description: 'Always use the light appearance.' },
  { value: 'dark', label: 'Dark', description: 'Always use the dark appearance.' },
];

export function SettingsScreen({ navigation }: { navigation: NativeStackNavigationProp<RootStackParamList, 'Settings'> }) {
  const { colors } = useGameTheme();
  const { preference, setPreference, saving, saveError } = useThemePreference();
  const { settings, saving: savingFeedback, saveError: feedbackSaveError, hapticsAvailable, setFeedback } = useFeedback();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Masthead label="SETTINGS" colors={colors} />
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>MAKE IT YOURS</Text>
          <Text style={[styles.title, { color: colors.text }]}>Settings.</Text>
          <Text style={[styles.description, { color: colors.muted }]}>Set up Sort Wars for this device.</Text>
          <Text style={[styles.section, { color: colors.text, borderBottomColor: colors.border }]}>Appearance</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="Appearance">
            {choices.map(choice => {
              const selected = choice.value === preference;
              return (
                <Pressable
                  key={choice.value}
                  onPress={() => void setPreference(choice.value)}
                  disabled={saving}
                  accessibilityRole="radio"
                  accessibilityLabel={choice.label}
                  accessibilityState={{ checked: selected, disabled: saving }}
                  aria-checked={selected}
                  style={[styles.choice, { borderBottomColor: colors.border }]}
                >
                  <View style={styles.choiceText}>
                    <Text style={[styles.choiceTitle, { color: colors.text }]}>{choice.label}</Text>
                    <Text style={[styles.choiceDescription, { color: colors.muted }]}>{choice.description}</Text>
                  </View>
                  <View style={[styles.indicator, { borderColor: selected ? colors.primary : colors.muted }]}>
                    {selected && <View style={[styles.indicatorInner, { backgroundColor: colors.primary }]} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
          {saveError && (
            <Text accessibilityRole="alert" style={[styles.error, { color: colors.error }]}>
              Could not save your preference. Please try selecting it again.
            </Text>
          )}
          <Text style={[styles.section, { color: colors.text, borderBottomColor: colors.border }]}>Game feedback</Text>
          {([
            { key: 'sound' as const, label: 'Sound effects', description: 'Short cues for selections and results.', available: true },
            { key: 'haptics' as const, label: 'Haptic feedback', description: hapticsAvailable ? 'A light touch for selections and results.' : 'Available on supported mobile devices.', available: hapticsAvailable },
          ]).map(choice => {
            const disabled = savingFeedback || !choice.available;
            return (
              <Pressable
                key={choice.key}
                onPress={() => void setFeedback({ ...settings, [choice.key]: !settings[choice.key] })}
                disabled={disabled}
                accessibilityRole="switch"
                accessibilityLabel={choice.label}
                accessibilityState={{ checked: settings[choice.key], disabled }}
                aria-checked={settings[choice.key]}
                style={[styles.choice, { borderBottomColor: colors.border }, !choice.available && { opacity: 0.6 }]}
              >
                <View style={styles.choiceText}>
                  <Text style={[styles.choiceTitle, { color: colors.text }]}>{choice.label}</Text>
                  <Text style={[styles.choiceDescription, { color: colors.muted }]}>{choice.description}</Text>
                </View>
                <Text style={[styles.toggle, { color: settings[choice.key] ? colors.primary : colors.muted }]}>
                  {settings[choice.key] ? 'ON' : 'OFF'}
                </Text>
              </Pressable>
            );
          })}
          {feedbackSaveError && (
            <Text accessibilityRole="alert" style={[styles.error, { color: colors.error }]}>
              Could not save your preference. Please try selecting it again.
            </Text>
          )}
          <Pressable style={styles.back} onPress={() => navigation.goBack()} accessibilityRole="button">
            <Text style={[styles.backText, { color: colors.primary }]}>←  Back</Text>
          </Pressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 20 },
  content: { paddingTop: 28, paddingBottom: 20 },
  eyebrow: { fontFamily: fonts.monoBold, fontSize: 11, letterSpacing: 0.6, marginBottom: 14 },
  title: { fontFamily: fonts.heading, fontSize: 31, lineHeight: 39, letterSpacing: -1 },
  description: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, marginTop: 10 },
  section: { fontFamily: fonts.heading, fontSize: 18, borderBottomWidth: 1, marginTop: 28, paddingBottom: 12 },
  choice: { minHeight: 70, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingVertical: 12 },
  choiceText: { flex: 1 },
  choiceTitle: { fontFamily: fonts.bodyStrong, fontSize: 15 },
  choiceDescription: { fontFamily: fonts.body, fontSize: 12, marginTop: 4 },
  indicator: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  indicatorInner: { width: 10, height: 10, borderRadius: 5 },
  toggle: { fontFamily: fonts.monoBold, fontSize: 12, marginLeft: 12 },
  error: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, marginTop: 14 },
  back: { minHeight: 48, justifyContent: 'center', marginTop: 16 },
  backText: { fontFamily: fonts.bodyStrong, fontSize: 14 },
});
