import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Answer } from '../types/game';
import { fonts, GameColors } from '../theme';
import { AnswerCard } from './AnswerCard';
import { PrimaryButton } from './PrimaryButton';
import { createAnswerSlots, getSelectedMoveTarget, moveSelectedAnswer, removeAnswer, selectAnswer } from '../utils/gameRules';

interface SortBoardProps {
  answers: Answer[];
  colors: GameColors;
  onSubmit?: (sortedAnswers: Answer[]) => void;
  showResults?: boolean;
  isRebound?: boolean;
  lockedPositions?: number[];
}

export function SortBoard({ answers, colors, onSubmit, showResults, isRebound, lockedPositions = [] }: SortBoardProps) {
  const [slots, setSlots] = useState(() =>
    showResults ? [...answers] : createAnswerSlots(answers, lockedPositions)
  );
  const [answerOrder] = useState(() =>
    showResults || isRebound ? [...answers] : [...answers].sort(() => Math.random() - 0.5)
  );
  const selectedAnswers = slots.filter((answer): answer is Answer => answer !== null);
  const availableAnswers = answerOrder.filter(answer => !selectedAnswers.some(selected => selected.id === answer.id));
  const allSelected = selectedAnswers.length === answers.length;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.answersContainer}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator
      >
        {!showResults && (
          <>
            <View style={styles.heading}>
              <Text style={[styles.headingLabel, { color: colors.text }]}>Available answers</Text>
              <Text style={[styles.instruction, { color: colors.muted }]}>
                {availableAnswers.length ? 'Tap to add in order' : 'All answers selected'}
              </Text>
            </View>
            <View style={styles.answerChoices}>
              {availableAnswers.map(answer => (
                <Pressable
                  key={answer.id}
                  style={({ pressed }) => [
                    styles.choice,
                    { backgroundColor: pressed ? colors.primarySoft : colors.surface, borderColor: colors.border },
                  ]}
                  onPress={() => setSlots(current => selectAnswer(current, answer))}
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${answer.text}`}
                >
                  <Text style={[styles.choiceText, { color: colors.text }]}>{answer.text}</Text>
                  <Text style={[styles.choicePlus, { color: colors.primary }]}>+</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
        <View style={styles.heading}>
          <Text style={[styles.headingLabel, { color: colors.text }]}>{showResults ? 'Your results' : 'Your order'}</Text>
          <Text style={[styles.instruction, { color: colors.muted }]}>
            {showResults ? 'This turn' : `${selectedAnswers.length} / ${answers.length} placed`}
          </Text>
        </View>
        <View style={[styles.list, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {slots.map((answer, index) => {
            const isCorrect = showResults && answer ? answer.correctPosition === index : undefined;
            const isLocked = !showResults && lockedPositions.includes(index);
            const upIndex = getSelectedMoveTarget(slots, index, -1, lockedPositions);
            const downIndex = getSelectedMoveTarget(slots, index, 1, lockedPositions);
            return (
              <View
                key={index}
                style={[styles.answerRow, { borderBottomColor: colors.border }, index === slots.length - 1 && styles.lastRow]}
              >
                <AnswerCard answer={answer} position={index} isCorrect={isCorrect} isLocked={isLocked} colors={colors} />
                {!showResults && !isLocked && answer && (
                  <View style={[styles.controls, { borderColor: colors.border }]}>
                    <Pressable
                      style={({ pressed }) => [styles.arrowButton, pressed && { backgroundColor: colors.primarySoft }]}
                      onPress={() => setSlots(current => moveSelectedAnswer(current, index, -1, lockedPositions))}
                      disabled={upIndex === null}
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${answer.text} up`}
                      accessibilityState={{ disabled: upIndex === null }}
                    >
                      <Text style={[styles.arrow, { color: colors.primary }, upIndex === null && { color: colors.muted, opacity: 0.45 }]}>↑</Text>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [styles.arrowButton, pressed && { backgroundColor: colors.primarySoft }]}
                      onPress={() => setSlots(current => moveSelectedAnswer(current, index, 1, lockedPositions))}
                      disabled={downIndex === null}
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${answer.text} down`}
                      accessibilityState={{ disabled: downIndex === null }}
                    >
                      <Text style={[styles.arrow, { color: colors.primary }, downIndex === null && { color: colors.muted, opacity: 0.45 }]}>↓</Text>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [styles.arrowButton, pressed && { backgroundColor: colors.primarySoft }]}
                      onPress={() => setSlots(current => removeAnswer(current, index, lockedPositions))}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${answer.text} from your order`}
                    >
                      <Text style={[styles.arrow, { color: colors.muted }]}>×</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
      {onSubmit && (
        <PrimaryButton
          label="Lock in answers"
          onPress={() => onSubmit(selectedAnswers)}
          disabled={!allSelected}
          colors={colors}
        />
      )}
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
    paddingTop: 16,
    paddingBottom: 8,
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
  scrollContent: {
    paddingBottom: 8,
  },
  list: {
    borderWidth: 1,
  },
  answerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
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
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    fontSize: 22,
  },
  answerChoices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choice: {
    flexBasis: '48%',
    flexGrow: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  choiceText: {
    flex: 1,
    fontFamily: fonts.bodyStrong,
    fontSize: 14,
    paddingRight: 8,
  },
  choicePlus: {
    fontSize: 20,
  },
});
