import { createContext, createRef, memo, useCallback, useContext, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import { CalendarDays, Map, Ticket, Trophy, Zap } from "lucide-react-native";
import { styles as s } from "@/theme/styles";
import { colors as c, spacing as p, radius as r, sizes, fontSize, fonts } from "@/theme/tokens";
import { tick } from "@/lib/ui";

const icons = { championship: Trophy, events: Ticket, index: Zap, map: Map, schedule: CalendarDays };
export const Targets = createContext({});

export function TabTargets({ children }) {
  const targets = useMemo(() => Object.fromEntries(Object.keys(icons).map((name) => [name, createRef()])), []);
  return <Targets.Provider value={targets}>{children}</Targets.Provider>;
}

export function Frost({ target }) {
  return <BlurView tint="dark" intensity={38} blurTarget={target} blurMethod="dimezisBlurViewSdk31Plus" style={t.frost} />;
}

const Tab = memo(function Tab({ name, routeKey, label, selected, emitter, navigateToTab }) {
  const Icon = icons[name];
  const press = useCallback(() => {
    tick();
    const event = emitter.emit({ type: "tabPress", target: routeKey, canPreventDefault: true });
    if (!selected && !event.defaultPrevented) navigateToTab(routeKey);
  }, [emitter, navigateToTab, routeKey, selected]);
  const home = name === "index";
  const focus = useAnimatedStyle(() => ({
    transform: [
      { translateY: withTiming(selected ? -2 : 0, { duration: 180 }) },
      { scale: withTiming(selected ? 1.08 : 1, { duration: 180 }) },
    ],
  }));
  return <Pressable accessibilityLabel={label} accessibilityRole="tab" accessibilityState={{ selected }} onPress={press} style={[t.tab, name === "championship" && t.wide]}>
    <Animated.View style={[t.icon, home && t.home, home && selected && t.focus, focus]}>
      <Icon size={home ? 24 : 21} color={home ? c.textPrimary : selected ? c.lavender : c.textSecondary}
        fill={home ? c.textPrimary : c.transparent} strokeWidth={1.8} />
    </Animated.View>
    <Text numberOfLines={1} adjustsFontSizeToFit style={[t.name, selected && s.violet]}>{label}</Text>
  </Pressable>;
});

function NavigationBar({ state, descriptors, emitter, navigateToTab }) {
  const targets = useContext(Targets);
  const { bottom } = useSafeAreaInsets();
  return <View style={[t.overlay, { bottom: Math.max(bottom, p.md) }]} pointerEvents="box-none">
    <View style={t.bar}>
      <View style={t.glass} pointerEvents="none"><Frost target={targets[state.routes[state.index].name]} /></View>
      {state.routes.map((route, i) => <Tab key={route.key} routeKey={route.key} name={route.name}
        emitter={emitter} navigateToTab={navigateToTab} selected={state.index === i} label={descriptors[route.key].options.title} />)}
    </View>
  </View>;
}

export function TabBar(props) {
  return <NavigationBar {...props} />;
}

const t = StyleSheet.create({
  overlay: { position: "absolute", left: p.md, right: p.md, alignItems: "center" },
  bar: { width: "100%", maxWidth: 520, height: sizes.tabs, flexDirection: "row", paddingHorizontal: p.sm },
  glass: { ...StyleSheet.absoluteFill, ...s.outline, borderRadius: r.pill, overflow: "hidden" },
  frost: { ...StyleSheet.absoluteFill, backgroundColor: c.frosted },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", gap: p.xs },
  wide: { flex: 1.25 },
  icon: { ...s.center, height: p.xxl },
  home: { width: 50, height: 50, marginTop: -26, backgroundColor: c.lilac, borderRadius: r.pill, borderColor: c.borderViolet, borderWidth: p.xs },
  focus: { backgroundColor: c.accentPrimary, borderColor: c.lilac },
  name: { fontSize: fontSize.micro, fontFamily: fonts.bold, color: c.muted },
});
