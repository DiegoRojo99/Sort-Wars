import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Team } from '../types/game';
import { fonts, GameColors } from '../theme';

interface TeamScoreProps {
  team: Team;
  teamIndex: number;
  colors: GameColors;
  isActive?: boolean;
}

export function TeamScore({ team, teamIndex, colors, isActive }: TeamScoreProps) {
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isActive ? colors.primarySoft : colors.surface, borderColor: colors.border },
        isActive && { borderBottomColor: colors.primary },
      ]}
      accessible
      accessibilityLabel={`${team.name}, ${team.score} points${isActive ? ', current team' : ''}`}
    >
      <View style={styles.details}>
        <Text style={[styles.teamLabel, { color: colors.muted }]}>TEAM {teamIndex === 0 ? '01' : '02'}</Text>
        <Text style={[styles.teamName, { color: colors.text }]} numberOfLines={1}>{team.name}</Text>
        <Text style={[styles.status, { color: isActive ? colors.primary : colors.muted }]}>
          {isActive ? 'UP NOW' : 'WAITING'}
        </Text>
      </View>
      <Text style={[styles.score, { color: colors.text }]}>{String(team.score).padStart(2, '0')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderBottomWidth: 3,
  },
  details: {
    flex: 1,
    minWidth: 0,
  },
  teamLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  teamName: {
    fontFamily: fonts.heading,
    fontSize: 14,
    marginTop: 3,
  },
  status: {
    fontFamily: fonts.bodyStrong,
    fontSize: 10,
    letterSpacing: 0.5,
    marginTop: 3,
  },
  score: {
    fontFamily: fonts.monoBold,
    fontSize: 24,
    marginLeft: 6,
  },
});
