import { memo, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const COUNT = 40; // web used 70; reduced for Android perf
const sparkles = Array.from({ length: COUNT }, (_, i) => {
  const duration = (5 + (i % 6)) * 1000;
  return { left: `${(i * 37.7) % 100}%`, size: 2 + (i % 3), duration, phase: ((i * 1.7) % 12) / 12 };
});

const Sparkle = memo(function Sparkle({ left, size, duration, phase, height }) {
  const p = useSharedValue(phase);
  useEffect(() => {
    p.value = withSequence(
      withTiming(1, { duration: (1 - phase) * duration, easing: Easing.linear }),
      withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration, easing: Easing.linear })), -1),
    );
  }, [p, phase, duration]);
  const a = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.1, 0.85, 1], [0, 0.9, 0.7, 0]),
    transform: [{ translateY: interpolate(p.value, [0, 1], [-10, height]) }],
  }));
  return <Animated.View style={[styles.dot, { left, width: size, height: size, borderRadius: size / 2 }, a]} />;
});

export function Sparkles({ height }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 10, overflow: "hidden" }]}>
      {sparkles.map((sp, i) => (
        <Sparkle key={i} {...sp} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { position: "absolute", top: 0, backgroundColor: "#f5d0fe" },
});
