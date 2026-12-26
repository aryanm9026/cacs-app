import { memo, useCallback, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowUpRight, Ticket } from "lucide-react-native";
import { useRouter } from "expo-router";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useActive } from "@/lib/ui";
import { useAppStore } from "@/store/useAppStore";
import { styles as s } from "@/theme/styles";
import { colors as c, spacing as p } from "@/theme/tokens";

export const PassVault = memo(function PassVault({ visible = true, onLayout }) {
  const active = useActive();
  const reduced = useReducedMotion();
  const router = useRouter();
  const pass = useAppStore((state) => state.pass);
  const phase = useSharedValue(0);
  useEffect(() => {
    if (reduced || !visible || !active) return;
    phase.value = 0;
    phase.value = withRepeat(withTiming(1, { duration: 4200, easing: Easing.linear }), -1);
    return () => cancelAnimation(phase);
  }, [active, visible, phase, reduced]);
  const sweep = useAnimatedStyle(() => ({ transform: [{ translateX: -200 + 900 * phase.value }, { rotate: "18deg" }] }));
  const open = useCallback(() => router.push({ pathname: "/pass" }), [router]);
  return <View onLayout={onLayout} style={s.inset}>
    <Pressable onPress={open} accessibilityRole="button" style={v.card}>
      <LinearGradient colors={[c.goldWash, c.surface, c.goldWash]} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      <Animated.View pointerEvents="none" style={[v.sweep, sweep]}>
        <LinearGradient colors={[c.transparent, c.foil, c.transparent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.flex} />
      </Animated.View>
      <View style={s.between}><Text style={[s.kicker, s.gold]}>Blitzschlag ’27   /   MNIT Jaipur</Text><Ticket size={23} color={c.highlight} /></View>
      <View style={s.between}><Text style={s.heading}>Festival pass</Text>
        <View style={s.row}><Text style={[s.label, s.gold]}>{pass ? "Open QR" : "Details"}</Text><ArrowUpRight size={16} color={c.highlight} /></View>
      </View>
    </Pressable>
  </View>;
});
const v = StyleSheet.create({
  card: { ...s.card, overflow: "hidden", borderColor: c.borderGold, gap: p.section },
  sweep: { position: "absolute", top: -50, left: 0, width: 110, bottom: -50 },
});
