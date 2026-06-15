import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface AnimatedHeartProps {
  bpm: number;
  size?: number;
  color?: string;
}

export const AnimatedHeart: React.FC<AnimatedHeartProps> = ({
  bpm,
  size = 60,
  color = '#FF3366',
}) => {
  const scale = useSharedValue(1);
  const glowScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.2);

  useEffect(() => {
    const beatInterval = Math.max(60000 / Math.max(bpm, 30), 300);
    const pumpDuration = beatInterval * 0.15;

    /* ── heart beat ── */
    scale.value = withRepeat(
      withSequence(
        withTiming(1.28, { duration: pumpDuration, easing: Easing.out(Easing.cubic) }),
        withTiming(0.92, { duration: pumpDuration, easing: Easing.in(Easing.cubic) }),
        withTiming(1.14, { duration: pumpDuration * 0.7, easing: Easing.out(Easing.cubic) }),
        withTiming(1, {
          duration: beatInterval - pumpDuration * 2.7,
          easing: Easing.inOut(Easing.cubic),
        }),
      ),
      -1,
      false,
    );

    /* ── glow pulse ── */
    glowScale.value = withRepeat(
      withSequence(
        withTiming(1.8, { duration: pumpDuration * 1.5, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: beatInterval - pumpDuration * 1.5, easing: Easing.in(Easing.ease) }),
      ),
      -1,
      false,
    );

    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.35, { duration: pumpDuration }),
        withTiming(0.08, { duration: beatInterval - pumpDuration }),
      ),
      -1,
      false,
    );
  }, [bpm]);

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: glowOpacity.value,
  }));

  const containerSize = size * 2.4;

  return (
    <View style={[styles.container, { width: containerSize, height: containerSize }]}>
      {/* outer pulsing glow */}
      <Animated.View
        style={[
          styles.glowOuter,
          glowStyle,
          {
            width: size * 1.6,
            height: size * 1.6,
            borderRadius: size * 0.8,
            backgroundColor: color,
          },
        ]}
      />
      {/* inner static glow */}
      <View
        style={[
          styles.glowInner,
          {
            width: size * 1.1,
            height: size * 1.1,
            borderRadius: size * 0.55,
            backgroundColor: color,
          },
        ]}
      />
      {/* heart emoji */}
      <Animated.Text style={[heartStyle, { fontSize: size, textAlign: 'center', lineHeight: size * 1.1 }]}>
        ❤️
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowOuter: {
    position: 'absolute',
  },
  glowInner: {
    position: 'absolute',
    opacity: 0.18,
  },
});
