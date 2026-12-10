import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { fonts, GameColors } from '../theme';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  colors: GameColors;
}

export function PrimaryButton({ label, onPress, colors }: PrimaryButtonProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed || hovered ? colors.primaryPressed : colors.primary },
      ]}
    >
      <Text style={[styles.label, { color: colors.onPrimary }]}>{label}</Text>
      <Text accessibilityElementsHidden importantForAccessibility="no" style={[styles.arrow, { color: colors.onPrimary }]}>→</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginTop: 10,
  },
  label: {
    fontFamily: fonts.bodyStrong,
    fontSize: 15,
  },
  arrow: {
    fontSize: 22,
  },
});
