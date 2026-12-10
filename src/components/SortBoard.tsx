import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Answer } from '../types/game';
import { fonts, GameColors } from '../theme';
import { AnswerCard } from './AnswerCard';
import { PrimaryButton } from './PrimaryButton';

interface SortBoardProps {
  answers: Answer[];
  colors: GameColors;
  onSubmit?: (sortedAnswers: Answer[]) => void;
  showResults?: boolean;
}

export function SortBoard({ answers, colors, onSubmit, showResults }: SortBoardProps) {
  const [sortedAnswers, setSortedAnswers] = useState<Answer[]>(() =>
    showResults ? [...answers] : [...answers].sort(() => Math.random() - 0.5)
  );

  const moveAnswer = (fromIndex: number, toIndex: number) => {
    const newAnswers = [...sortedAnswers];
    const [removed] = newAnswers.splice(fromIndex, 1);
    newAnswers.splice(toIndex, 0, removed);
    setSortedAnswers(newAnswers);
  };

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={[styles.headingLabel, { color: colors.text }]}>{showResults ? 'Your results' : 'Set your order'}</Text>
        <Text style={[styles.instruction, { color: colors.muted }]}>
          {showResults ? 'This turn' : 'Use the arrows to sort'}
        </Text>
      </View>
      <ScrollView style={styles.answersContainer} showsVerticalScrollIndicator>
        <View style={[styles.list, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {sortedAnswers.map((answer, index) => {
            const isCorrect = showResults ? answer.correctPosition === index : undefined;
            return (
              <View
                key={answer.id}
                style={[styles.answerRow, { borderBottomColor: colors.border }, index === sortedAnswers.length - 1 && styles.lastRow]}
              >
                <AnswerCard answer={answer} position={index} isCorrect={isCorrect} colors={colors} />
                {!showResults && (
                  <View style={[styles.controls, { borderColor: colors.border }]}>
                    <Pressable
                      style={({ pressed }) => [styles.arrowButton, pressed && { backgroundColor: colors.primarySoft }]}
                      onPress={() => moveAnswer(index, index - 1)}
                      disabled={index === 0}
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${answer.text} up`}
                      accessibilityState={{ disabled: index === 0 }}
                    >
                      <Text style={[styles.arrow, { color: colors.primary }, index === 0 && { color: colors.muted, opacity: 0.45 }]}>↑</Text>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [styles.arrowButton, pressed && { backgroundColor: colors.primarySoft }]}
                      onPress={() => moveAnswer(index, index + 1)}
                      disabled={index === sortedAnswers.length - 1}
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${answer.text} down`}
                      accessibilityState={{ disabled: index === sortedAnswers.length - 1 }}
                    >
                      <Text style={[styles.arrow, { color: colors.primary }, index === sortedAnswers.length - 1 && { color: colors.muted, opacity: 0.45 }]}>↓</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
      {onSubmit && <PrimaryButton label="Lock in answers" onPress={() => onSubmit(sortedAnswers)} colors={colors} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 0,
  },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: 18,
    paddingBottom: 10,
  },
  headingLabel: {
    fontFamily: fonts.heading,
    fontSize: 16,
  },
  instruction: {
    fontFamily: fonts.body,
    fontSize: 12,
  },
  answersContainer: {
    flex: 1,
  },
  list: {
    borderWidth: 1,
  },
  answerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 53,
    borderBottomWidth: 1,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  controls: {
    flexDirection: 'row',
    borderLeftWidth: 1,
  },
  arrowButton: {
    width: 44,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    fontSize: 22,
  },
});
