import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, useColorScheme, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const lightColors = {
  background: '#F0F1ED',
  surface: '#FFFFFF',
  secondary: '#E6E9E5',
  text: '#202832',
  muted: '#69747E',
  border: '#D9DEDA',
  primary: '#4169A1',
  primaryPressed: '#345782',
  primarySoft: '#E5ECF5',
  onPrimary: '#FFFFFF',
  success: '#477C60',
  error: '#B9534D',
  warning: '#B68A36',
};

const darkColors: typeof lightColors = {
  background: '#171D24',
  surface: '#222B35',
  secondary: '#2B3642',
  text: '#F1F1EB',
  muted: '#A7B0B8',
  border: '#394550',
  primary: '#83A9D8',
  primaryPressed: '#A0BDE3',
  primarySoft: '#293B52',
  onPrimary: '#171D24',
  success: '#83B394',
  error: '#E58B82',
  warning: '#E0BD70',
};

export type GameColors = typeof lightColors;

export const fonts = {
  heading: 'Manrope_700Bold',
  body: 'Inter_400Regular',
  bodyStrong: 'Inter_600SemiBold',
  mono: 'IBMPlexMono_500Medium',
  monoBold: 'IBMPlexMono_700Bold',
};

export type ThemePreference = 'system' | 'light' | 'dark';
const themeStorageKey = '@sort-wars/theme';
const ThemeContext = createContext<{
  preference: ThemePreference;
  saving: boolean;
  saveError: boolean;
  setPreference: (preference: ThemePreference) => Promise<void>;
} | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemDark = useColorScheme() === 'dark';
  const colors = systemDark ? darkColors : lightColors;
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [status, setStatus] = useState<'loading' | 'ready' | 'invalid' | 'error'>('loading');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const savingRef = useRef(false);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const value = await AsyncStorage.getItem(themeStorageKey);
      if (value !== null && value !== 'system' && value !== 'light' && value !== 'dark') {
        setStatus('invalid');
        return;
      }
      setPreferenceState(value ?? 'system');
      setStatus('ready');
    } catch (error) {
      console.error('Could not read the theme preference:', error);
      setStatus('error');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const setPreference = async (value: ThemePreference) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      await AsyncStorage.setItem(themeStorageKey, value);
      setPreferenceState(value);
      setSaveError(false);
    } catch (error) {
      console.error('Could not save the theme preference:', error);
      setSaveError(true);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const resetInvalid = async () => {
    try {
      await AsyncStorage.removeItem(themeStorageKey);
      setPreferenceState('system');
      setStatus('ready');
    } catch (error) {
      console.error('Could not reset the theme preference:', error);
      setStatus('error');
    }
  };

  if (status !== 'ready') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background }}>
        {status === 'loading' ? <ActivityIndicator color={colors.primary} /> : (
          <>
            <Text style={{ color: colors.text, fontFamily: fonts.heading, fontSize: 20 }}>
              {status === 'invalid' ? 'Saved theme is invalid.' : 'Could not load app settings.'}
            </Text>
            <Pressable onPress={() => void load()} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
              <Text style={{ color: colors.primary, fontFamily: fonts.bodyStrong }}>Retry</Text>
            </Pressable>
            {status === 'invalid' && (
              <Pressable onPress={() => void resetInvalid()} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
                <Text style={{ color: colors.primary, fontFamily: fonts.bodyStrong }}>Reset theme to system</Text>
              </Pressable>
            )}
          </>
        )}
      </View>
    );
  }
  return <ThemeContext.Provider value={{ preference, saving, saveError, setPreference }}>{children}</ThemeContext.Provider>;
}

export function useThemePreference() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useThemePreference must be used within a ThemeProvider');
  return context;
}

export function useGameTheme() {
  const systemDark = useColorScheme() === 'dark';
  const { preference } = useThemePreference();
  const isDark = preference === 'system' ? systemDark : preference === 'dark';
  return { colors: isDark ? darkColors : lightColors, isDark };
}
