import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Answer, AnswerSlot } from '../types/game';
import { fonts, GameColors } from '../theme';
import { AnswerCard } from './AnswerCard';
import { PrimaryButton } from './PrimaryButton';
import { getSelectedMoveTarget } from '../utils/gameRules';

interface SortBoardProps {
  answers: Answer[];
  slots: AnswerSlot[];
  colors: GameColors;
  onSelect?: (answer: Answer) => void;
  onMove?: (index: number, direction: -1 | 1) => void;
  onRemove?: (index: number) => void;
  onSubmit?: () => void;
  showResults?: boolean;
  lockedPositions?: number[];
  revealedAnswers?: Answer[] | null;
  header?: React.ReactNode;
}

export function SortBoard({ answers, slots, colors, onSelect, onMove, onRemove, onSubmit, showResults, lockedPositions = [], revealedAnswers, header }: SortBoardProps) {
  const selectedAnswers = slots.filter((answer): answer is Answer => answer !== null);
  const availableAnswers = answers.filter(answer => !selectedAnswers.some(selected => selected.id === answer.id));
  const allSelected = selectedAnswers.length === answers.length;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.answersContainer}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator
      >
        {header}
        {showResults && (
          <Text style={[styles.resultHint, { color: colors.muted }]}>
            {revealedAnswers ? 'Round complete. Scroll for the correct order.' : 'Rebound available. Correct positions stay locked.'}
          </Text>
        )}
        {!showResults && (
          <>
            <View style={styles.heading}>
              <Text style={[styles.headingLabel, { color: colors.text }]}>Available answers</Text>
              <Text accessibilityLiveRegion="polite" style={[styles.instruction, { color: colors.muted }]}>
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
                  onPress={() => onSelect?.(answer)}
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
          <Text accessibilityLiveRegion="polite" style={[styles.instruction, { color: colors.muted }]}>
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
                style={[
                  styles.answerRow,
                  { borderBottomColor: colors.border },
                  (isCorrect !== undefined || isLocked) && { borderLeftWidth: 3, borderLeftColor: isCorrect || isLocked ? colors.success : colors.error },
                  index === slots.length - 1 && styles.lastRow,
                ]}
              >
                <AnswerCard answer={answer} position={index} isCorrect={isCorrect} isLocked={isLocked} showResults={showResults} colors={colors} />
                {!showResults && !isLocked && answer && (
                  <View style={[styles.controls, { borderColor: colors.border }]}>
                    <Pressable
                      style={({ pressed }) => [styles.arrowButton, pressed && { backgroundColor: colors.primarySoft }]}
                      onPress={() => onMove?.(index, -1)}
                      disabled={upIndex === null}
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${answer.text} up`}
                      accessibilityState={{ disabled: upIndex === null }}
                    >
                      <Text style={[styles.arrow, { color: colors.primary }, upIndex === null && { color: colors.muted, opacity: 0.45 }]}>↑</Text>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [styles.arrowButton, pressed && { backgroundColor: colors.primarySoft }]}
                      onPress={() => onMove?.(index, 1)}
                      disabled={downIndex === null}
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${answer.text} down`}
                      accessibilityState={{ disabled: downIndex === null }}
                    >
                      <Text style={[styles.arrow, { color: colors.primary }, downIndex === null && { color: colors.muted, opacity: 0.45 }]}>↓</Text>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [styles.arrowButton, pressed && { backgroundColor: colors.primarySoft }]}
                      onPress={() => onRemove?.(index)}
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
        {showResults && revealedAnswers && (
          <>
            <View style={styles.heading}>
              <Text style={[styles.headingLabel, { color: colors.text }]}>Correct order</Text>
              <Text style={[styles.instruction, { color: colors.muted }]}>ROUND COMPLETE</Text>
            </View>
            <View style={[styles.list, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {revealedAnswers.map((answer, index) => (
                <View key={answer.id} style={[styles.answerRow, { borderBottomColor: colors.border }, index === revealedAnswers.length - 1 && styles.lastRow]}>
                  <AnswerCard answer={answer} position={index} colors={colors} />
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
      {onSubmit && (
        <PrimaryButton
          label="Lock in answers"
          onPress={onSubmit}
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
  resultHint: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    paddingTop: 12,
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
