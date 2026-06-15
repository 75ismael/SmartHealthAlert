/**
 * PulsingDot – animated live indicator (like a recording LED)
 *
 * Usage:
 *   <PulsingDot color="#00E676" size={10} />
 *   <PulsingDot color="#FF3366" label="Alerte active" />
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface PulsingDotProps {
  color?: string;
  size?: number;
  label?: string;
}

export const PulsingDot: React.FC<PulsingDotProps> = ({
  color = '#00E676',
  size = 8,
  label,
}) => {
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.25, { duration: 800 }),
        withTiming(1, { duration: 800 }),
      ),
      -1,
      false,
    );
    scale.value = withRepeat(
      withSequence(
        withTiming(1.5, { duration: 800 }),
        withTiming(1, { duration: 800 }),
      ),
      -1,
      false,
    );
  }, []);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.wrapper}>
      {/* outer ring */}
      <Animated.View
        style={[
          styles.ring,
          dotStyle,
          {
            width: size * 2.2,
            height: size * 2.2,
            borderRadius: size * 1.1,
            borderColor: color,
          },
        ]}
      />
      {/* inner dot */}
      <View
        style={[
          styles.dot,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        ]}
      />
      {label && <Text style={[styles.label, { color }]}>{label}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ring: {
    position: 'absolute',
    borderWidth: 1.5,
  },
  dot: {},
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 14,
  },
});
