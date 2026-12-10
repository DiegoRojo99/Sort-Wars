import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { fonts, GameColors } from '../theme';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  colors: GameColors;
  disabled?: boolean;
}

export function PrimaryButton({ label, onPress, colors, disabled = false }: PrimaryButtonProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: disabled ? colors.secondary : pressed || hovered ? colors.primaryPressed : colors.primary },
      ]}
    >
      <Text style={[styles.label, { color: disabled ? colors.muted : colors.onPrimary }]}>{label}</Text>
      <Text accessibilityElementsHidden importantForAccessibility="no" style={[styles.arrow, { color: disabled ? colors.muted : colors.onPrimary }]}>→</Text>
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
