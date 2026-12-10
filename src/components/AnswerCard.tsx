import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Answer } from '../types/game';
import { fonts, GameColors } from '../theme';

interface AnswerCardProps {
  answer: Answer | null;
  position: number;
  colors: GameColors;
  isCorrect?: boolean;
  isLocked?: boolean;
  showResults?: boolean;
}

export function AnswerCard({ answer, position, colors, isCorrect, isLocked, showResults }: AnswerCardProps) {
  const status = isLocked ? 'locked' : isCorrect === true ? 'correct' : isCorrect === false ? 'not correct yet' : '';
  return (
    <View
      style={styles.content}
      accessible
      accessibilityLabel={`Position ${position + 1}, ${answer?.text ?? (showResults ? 'not placed' : 'empty')}${status ? `, ${status}` : ''}`}
    >
      <Text style={[styles.position, { color: colors.muted }]}>{String(position + 1).padStart(2, '0')}</Text>
      <Text style={[styles.answerText, { color: answer ? colors.text : colors.muted }]}>
        {answer ? answer.text : showResults ? 'Not placed' : 'Choose an answer'}
      </Text>
      {(isCorrect !== undefined || isLocked) && (
        <Text style={[styles.result, { color: isCorrect || isLocked ? colors.success : colors.error }]}>
          {isLocked ? 'LOCKED' : isCorrect ? 'CORRECT' : 'NOT YET'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingLeft: 14,
  },
  position: {
    width: 31,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  answerText: {
    fontFamily: fonts.bodyStrong,
    fontSize: 15,
    flex: 1,
  },
  result: {
    fontFamily: fonts.monoBold,
    fontSize: 10,
    marginHorizontal: 12,
  },
});
