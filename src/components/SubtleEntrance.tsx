import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, StyleProp, ViewStyle } from 'react-native';

export function SubtleEntrance({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let active = true;
    const show = (reduced: boolean) => {
      if (!active) return;
      opacity.stopAnimation();
      if (reduced) {
        opacity.setValue(1);
      } else {
        opacity.setValue(0.7);
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }).start();
      }
    };
    AccessibilityInfo.isReduceMotionEnabled().then(show).catch(error => {
      console.warn('Could not read the reduced-motion setting:', error);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', show);
    return () => {
      active = false;
      subscription?.remove();
      opacity.stopAnimation();
    };
  }, [opacity]);

  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}
