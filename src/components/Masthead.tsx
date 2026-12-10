import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { fonts, GameColors } from '../theme';

interface MastheadProps {
  label: string;
  colors: GameColors;
}

export function Masthead({ label, colors }: MastheadProps) {
  return (
    <View style={[styles.container, { borderBottomColor: colors.border }]}>
      <Text style={[styles.wordmark, { color: colors.text }]}>
        SORT<Text style={{ color: colors.primary }}> / </Text>WARS
      </Text>
      <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  label: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 0.8,
  },
});
