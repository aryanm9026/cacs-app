import { useCallback, useContext, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BlurTargetView } from "expo-blur";
import { useRoute, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, Bell, UserRound } from "lucide-react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { tick, useBack } from "@/lib/ui";
import { useAppStore } from "@/store/useAppStore";
import { useFestival } from "@/services/queries";
import { styles as s } from "@/theme/styles";
import { colors as c, sizes, radius, spacing as p, hairline } from "@/theme/tokens";
import { Pulse } from "./UI";
import { Frost, Targets } from "./TabBar";
import { NotificationSheet } from "./NotificationSheet";

export function TopBar({ back, scrollY, target }) {
  const router = useRouter();
  const goBack = useBack();
  const sheet = useRef(null);
  const { top } = useSafeAreaInsets();
  const { data } = useFestival();
  const unread = useAppStore((state) => data.announcements.some((a) =>
    !state.readAnnouncementIds.includes(a.id) &&
    (a.type !== "saved-events" || state.bookmarkedIds.includes(a.eventId) || state.registeredIds.includes(a.eventId))));
  const pass = useAppStore((state) => state.pass);
  const ring = ["vip", "volunteer"].includes(pass?.type) ? c.highlight : pass ? c.accentSecondary : c.textSecondary;
  const fade = useAnimatedStyle(() => ({ opacity: scrollY ? Math.min(1, Math.max(0, scrollY.value / 130)) : 1 }));
  const clue = useCallback(() => {
    tick();
    setTimeout(tick, 115);
    setTimeout(tick, 350);
    router.push({ pathname: "/easter-egg" });
  }, [router]);
  const profile = useCallback(() => router.push({ pathname: "/profile" }), [router]);
  const notify = useCallback(() => sheet.current?.present(), []);
  return <>
    <View style={[t.bar, { paddingTop: top + (sizes.bar - sizes.hit) / 2 }, scrollY && t.floating]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.hairline, fade]}>
        {scrollY ? <Frost target={target} /> : <View style={s.screen} />}
      </Animated.View>
      <Pressable accessibilityLabel={back ? "Back" : "Profile"} accessibilityRole="button" onPress={back ? goBack : profile} style={t.hit}>
        {back ? <ArrowLeft color={c.textPrimary} size={23} /> : <View style={[t.avatar, { borderColor: ring }]}><UserRound color={c.textPrimary} size={18} /></View>}
      </Pressable>
      <Pressable onLongPress={clue} delayLongPress={650} hitSlop={10} accessibilityRole="button" accessibilityLabel="Blitzschlag 27, hold for a clue">
        <Text style={s.title}>Blitzschlag<Text style={s.violet}> ’27</Text></Text>
      </Pressable>
      <Pressable onPress={notify} accessibilityRole="button" accessibilityLabel={unread ? "Unread notifications" : "Notifications"} style={t.hit}>
        <Bell color={c.textPrimary} size={21} />
        {unread && <View style={t.dot}><Pulse /></View>}
      </Pressable>
    </View>
    <NotificationSheet ref={sheet} />
  </>;
}

export function Page({ children, scrollY, back = false }) {
  const { name } = useRoute();
  const fallback = useRef(null);
  const target = useContext(Targets)[name] ?? fallback;
  return <View style={s.screen}>
    {!scrollY && <TopBar back={back} />}
    <BlurTargetView ref={target} style={s.flex}>{children}</BlurTargetView>
    {scrollY && <TopBar scrollY={scrollY} target={target} back={back} />}
  </View>;
}

const t = StyleSheet.create({
  bar: { ...s.between, paddingHorizontal: p.md, paddingVertical: (sizes.bar - sizes.hit) / 2 },
  floating: { position: "absolute", top: 0, left: 0, right: 0 },
  hit: { ...s.center, width: sizes.hit, height: sizes.hit },
  avatar: { ...s.center, borderRadius: radius.pill, borderWidth: hairline, height: 34, width: 34 },
  dot: { position: "absolute", right: p.sm, top: p.sm },
});
