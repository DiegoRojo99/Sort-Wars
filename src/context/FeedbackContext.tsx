import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { fonts, useGameTheme } from '../theme';

type FeedbackSettings = { sound: boolean; haptics: boolean };
type FeedbackKind = 'select' | 'result';
type FeedbackContextValue = {
  settings: FeedbackSettings;
  saving: boolean;
  saveError: boolean;
  hapticsAvailable: boolean;
  setFeedback: (settings: FeedbackSettings) => Promise<void>;
  playFeedback: (kind: FeedbackKind) => void;
};

const storageKey = '@sort-wars/feedback';
const defaults: FeedbackSettings = { sound: false, haptics: false };
const FeedbackContext = createContext<FeedbackContextValue | null>(null);

function parseSettings(raw: string | null): FeedbackSettings | null {
  if (raw === null) return defaults;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value === 'object' && value !== null && 'sound' in value && 'haptics' in value &&
        typeof value.sound === 'boolean' && typeof value.haptics === 'boolean') {
      return { sound: value.sound, haptics: value.haptics };
    }
    return null;
  } catch {
    return null;
  }
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useGameTheme();
  const [settings, setSettings] = useState(defaults);
  const [status, setStatus] = useState<'loading' | 'ready' | 'invalid' | 'error'>('loading');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [feedbackError, setFeedbackError] = useState(false);
  const savingRef = useRef(false);
  const selectPlayer = useAudioPlayer(require('../../assets/select.wav'));
  const resultPlayer = useAudioPlayer(require('../../assets/result.wav'));
  const selectStatus = useAudioPlayerStatus(selectPlayer);
  const resultStatus = useAudioPlayerStatus(resultPlayer);
  const hapticsAvailable = Platform.OS === 'android' || Platform.OS === 'ios';

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const parsed = parseSettings(await AsyncStorage.getItem(storageKey));
      if (!parsed) {
        setStatus('invalid');
        return;
      }
      setSettings(parsed);
      setStatus('ready');
    } catch (error) {
      console.error('Could not read feedback settings:', error);
      setStatus('error');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const error = selectStatus.error || resultStatus.error;
    if (settings.sound && error) {
      console.error('Could not play game sound:', error);
      setFeedbackError(true);
    }
  }, [selectStatus.error, resultStatus.error, settings.sound]);

  const setFeedback = async (value: FeedbackSettings) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(value));
      setSettings(value);
      setSaveError(false);
    } catch (error) {
      console.error('Could not save feedback settings:', error);
      setSaveError(true);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const resetInvalid = async () => {
    try {
      await AsyncStorage.removeItem(storageKey);
      setSettings(defaults);
      setStatus('ready');
    } catch (error) {
      console.error('Could not reset feedback settings:', error);
      setStatus('error');
    }
  };

  const reportFeedbackError = (error: unknown) => {
    console.error('Could not play game feedback:', error);
    setFeedbackError(true);
  };

  const playFeedback = (kind: FeedbackKind) => {
    if (settings.sound) {
      const player = kind === 'select' ? selectPlayer : resultPlayer;
      player.seekTo(0).then(() => player.play()).catch(reportFeedbackError);
    }
    if (settings.haptics && hapticsAvailable) {
      const haptic = Platform.OS === 'android'
        ? Haptics.performAndroidHapticsAsync(kind === 'select' ? Haptics.AndroidHaptics.Keyboard_Tap : Haptics.AndroidHaptics.Confirm)
        : kind === 'select'
          ? Haptics.selectionAsync()
          : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      haptic.catch(reportFeedbackError);
    }
  };

  if (status !== 'ready') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background }}>
        {status === 'loading' ? <ActivityIndicator color={colors.primary} /> : (
          <>
            <Text style={{ color: colors.text, fontFamily: fonts.heading, fontSize: 20 }}>
              {status === 'invalid' ? 'Saved feedback settings are invalid.' : 'Could not load feedback settings.'}
            </Text>
            <Pressable onPress={() => void load()} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
              <Text style={{ color: colors.primary, fontFamily: fonts.bodyStrong }}>Retry</Text>
            </Pressable>
            {status === 'invalid' && (
              <Pressable onPress={() => void resetInvalid()} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
                <Text style={{ color: colors.primary, fontFamily: fonts.bodyStrong }}>Reset feedback settings</Text>
              </Pressable>
            )}
          </>
        )}
      </View>
    );
  }

  return (
    <FeedbackContext.Provider value={{ settings, saving, saveError, hapticsAvailable, setFeedback, playFeedback }}>
      <View style={{ flex: 1 }}>
        {feedbackError && (
          <View accessibilityRole="alert" style={{ padding: 12, backgroundColor: colors.secondary }}>
            <Text style={{ color: colors.text, fontFamily: fonts.body }}>Sound or haptic feedback could not play. Check Settings or your device.</Text>
            <Pressable onPress={() => setFeedbackError(false)} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
              <Text style={{ color: colors.primary, fontFamily: fonts.bodyStrong }}>Dismiss</Text>
            </Pressable>
          </View>
        )}
        {children}
      </View>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error('useFeedback must be used within a FeedbackProvider');
  return context;
}
