import { useColorScheme } from 'react-native';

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

export function useGameTheme() {
  const isDark = useColorScheme() === 'dark';
  return { colors: isDark ? darkColors : lightColors, isDark };
}
