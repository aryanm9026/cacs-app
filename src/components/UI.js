import { memo, useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ChevronDown } from "lucide-react-native";
import Animated, { cancelAnimation, Easing, FadeIn, FadeOut, LinearTransition, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useActive } from "@/lib/ui";
import { styles as s } from "@/theme/styles";
import { colors as c, spacing as p, sizes, radius as r, hairline } from "@/theme/tokens";

export const Button = memo(function Button({ label, icon: Icon, onPress, primary, selected, disabled, style, compact, accessibilityLabel }) {
  const color = selected ? c.accentSecondary : c.textPrimary;
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
    disabled={disabled} accessibilityState={{ disabled, selected }} onPress={onPress}
    style={[u.button, primary && u.primary, selected && u.saved, compact && u.compact, disabled && u.disabled, style]}>
    {Icon && <Icon color={color} size={compact ? 16 : 19} strokeWidth={2} />}
    {label && <Text numberOfLines={1} adjustsFontSizeToFit style={[compact ? s.caption : s.label, u.buttonText, selected && s.jade]}>{label}</Text>}
  </Pressable>;
});

export const Chip = memo(function Chip({ label, value = label, onChange, active }) {
  const press = useCallback(() => onChange(value), [value, onChange]);
  const color = useAnimatedStyle(() => ({
    backgroundColor: withTiming(active ? c.accentPrimary : c.surface, { duration: 160 }),
    borderColor: withTiming(active ? c.accentPrimary : c.borderSubtle, { duration: 160 }),
  }));
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} hitSlop={4} onPress={press}>
    <Animated.View style={[u.chip, color]}><Text style={[s.label, !active && s.muted]}>{label}</Text></Animated.View>
  </Pressable>;
});

export function Chips({ options, value, onChange, inset = true }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
    style={u.strip} contentContainerStyle={[s.row, inset && s.inset]}>
    {options.map((name) => <Chip key={name} label={name} active={Array.isArray(value) ? value.includes(name) : value === name} onChange={onChange} />)}
  </ScrollView>;
}

export const Section = memo(function Section({ title, action, onPress, children, inset = true }) {
  return <View style={s.stack}>
    <View style={[s.between, inset && s.inset]}>
      <Text accessibilityRole="header" style={[s.title, s.flex]}>{title}</Text>
      {onPress && <Pressable accessibilityRole="button" hitSlop={10} onPress={onPress}><Text style={s.link}>{action ?? "View more"}</Text></Pressable>}
    </View>
    {children}
  </View>;
});

const expand = LinearTransition.duration(220).easing(Easing.out(Easing.cubic));
const reveal = FadeIn.duration(170);
const hide = FadeOut.duration(100);

export const Accordion = memo(function Accordion({ title, children, initialOpen = false }) {
  const [open, setOpen] = useState(initialOpen);
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: withTiming(open ? "180deg" : "0deg", { duration: 220, easing: Easing.out(Easing.cubic) }) }] }));
  return <Animated.View layout={expand} style={[s.card, u.accordion]}>
    <Pressable onPress={toggle} accessibilityRole="button" accessibilityState={{ expanded: open }} hitSlop={10} style={s.between}>
      <Text style={[s.label, s.flex]}>{title}</Text>
      <Animated.View style={arrow}><ChevronDown size={18} color={c.muted} /></Animated.View>
    </Pressable>
    {open && <Animated.View entering={reveal} exiting={hide}>{children}</Animated.View>}
  </Animated.View>;
});

export const Pulse = memo(function Pulse() {
  const active = useActive();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (active) opacity.value = withRepeat(withTiming(0.35, { duration: 900 }), -1, true);
    return () => cancelAnimation(opacity);
  }, [opacity, active]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[u.dot, style]} />;
});

export function Empty({ children }) {
  return <View style={[s.center, u.empty]}><Text style={[s.body, s.muted]}>{children}</Text></View>;
}

const u = StyleSheet.create({
  accordion: { overflow: "hidden" },
  button: { ...s.row, ...s.center, ...s.outline, minHeight: sizes.hit, minWidth: sizes.hit, paddingHorizontal: p.md, borderRadius: r.md, backgroundColor: c.surface },
  primary: { backgroundColor: c.accentPrimary },
  buttonText: { flexShrink: 1, color: c.textPrimary },
  saved: { borderColor: c.borderJade, backgroundColor: c.jadeWash },
  disabled: { opacity: 0.55 },
  compact: { minHeight: 36, paddingHorizontal: p.sm, gap: p.xs },
  strip: { flexGrow: 0 },
  chip: { minHeight: 36, justifyContent: "center", paddingHorizontal: p.lg, borderRadius: r.pill, borderWidth: hairline },
  dot: { height: p.sm, width: p.sm, borderRadius: r.pill, backgroundColor: c.accentSecondary },
  empty: { padding: p.xxl },
});
