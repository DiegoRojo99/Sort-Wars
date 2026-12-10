import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Round, Team } from '../types/game';
import { fonts, GameColors } from '../theme';

interface RoundSummaryProps {
  round: Round;
  team: Team;
  questionNumber: number;
  turnNumber: number;
  colors: GameColors;
}

export function RoundSummary({ round, team, questionNumber, turnNumber, colors }: RoundSummaryProps) {
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={styles.details}>
        <Text style={[styles.meta, { color: colors.muted }]}>
          Q{String(questionNumber).padStart(2, '0')} / TURN {turnNumber}{round.isRebound ? ' / REBOUND' : ''}
        </Text>
        <Text style={[styles.teamName, { color: colors.text }]}>{team.name}</Text>
      </View>
      <View style={styles.stat}>
        <Text style={[styles.statLabel, { color: colors.muted }]}>FOUND</Text>
        <Text style={[styles.statValue, { color: colors.text }]}>{round.correctPositions.length}</Text>
      </View>
      <View style={styles.stat}>
        <Text style={[styles.statLabel, { color: colors.muted }]}>PTS</Text>
        <Text style={[styles.statValue, { color: colors.primary }]}>+{round.pointsEarned}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    minHeight: 65,
    paddingVertical: 10,
  },
  details: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: 10,
  },
  teamName: {
    fontFamily: fonts.bodyStrong,
    fontSize: 14,
    marginTop: 4,
  },
  stat: {
    width: 54,
    alignItems: 'flex-end',
  },
  statLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
  },
  statValue: {
    fontFamily: fonts.monoBold,
    fontSize: 17,
    marginTop: 4,
  },
});
