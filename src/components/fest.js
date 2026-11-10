import { memo, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { Bell, User, ChevronLeft } from "lucide-react-native";

import { colors, fonts, glow, gradients, radius } from "@/theme";

/** Entrance animation ("rise"): fade + 14px slide, 600ms. */
export function Rise({ children, style, delay = 0 }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: 600, easing: Easing.bezier(0.2, 0.7, 0.2, 1) }));
  }, [delay, t]);
  const a = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 14 }] }));
  return <Animated.View style={[a, style]}>{children}</Animated.View>;
}

/** Gradient fill (bg-gradient-accent). Pass `style` for size/shape. */
export function AccentGradient({ style, children }) {
  return (
    <LinearGradient colors={gradients.accent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.4 }} style={style}>
      {children}
    </LinearGradient>
  );
}

/** Scrim fade overlay (bg-scrim-fade). */
export function ScrimFade() {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={gradients.scrim}
      locations={gradients.scrimLocations}
      style={StyleSheet.absoluteFill}
    />
  );
}

/** text-gradient: masked gradient text. */
export function GradientText({ children, style }) {
  return (
    <MaskedView maskElement={<Text style={style}>{children}</Text>}>
      <AccentGradient>
        <Text style={[style, { opacity: 0 }]}>{children}</Text>
      </AccentGradient>
    </MaskedView>
  );
}

export function FestImage({ photo, style, eager, showBadge = true }) {
  return (
    <View style={[{ overflow: "hidden", backgroundColor: colors.card }, style]}>
      <Image
        source={photo.src}
        accessibilityLabel={photo.alt}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
        priority={eager ? "high" : "normal"}
        style={StyleSheet.absoluteFill}
      />
      {/* {photo.preview && showBadge && (
        <View style={s.badge}>
          <Text style={s.badgeText}>Preview image</Text>
        </View>
      )} */}
    </View>
  );
}

export function Logo() {
  const router = useRouter();
  return (
    <Pressable onPress={() => router.navigate("/")} style={s.logoRow} accessibilityRole="link">
      <Image source={require("../../assets/images/blitz-logo.png")} contentFit="contain" style={s.logoImg} />
      <View>
        <Text style={s.logoTitle}>BLITZSCHLAG</Text>
        <Text style={s.logoSub}>MNIT JAIPUR</Text>
      </View>
    </Pressable>
  );
}

function IconLink({ href, label, children }) {
  const router = useRouter();
  return (
    <Pressable accessibilityLabel={label} onPress={() => router.push(href)} style={s.iconLink}>
      {children}
    </Pressable>
  );
}

export function TopBar({ overlay }) {
  const { top } = useSafeAreaInsets();

  const enable = false; // to enable profile/notifications, set to true and add a real auth flow

  return (
    <View
      style={[
        s.topBar,
        { paddingTop: top + 16 },
        overlay ? s.topBarOverlay : { backgroundColor: "rgba(11,8,14,0.85)" },
      ]}
    >
      <Logo />
      <View style={{ flexDirection: "row", gap: 8 }}>
        {enable && <IconLink href="/notifications" label="Notifications">
          <Bell size={16} color={colors.foreground} />
        </IconLink>}
        {enable && <IconLink href="/profile" label="Profile">
          <User size={16} color={colors.foreground} />
        </IconLink>}
      </View>
    </View>
  );
}

export function PageHeader({ title, subtitle, back }) {
  const { top } = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View style={[s.pageHeader, { paddingTop: top + 20 }]}>
      {back && (
        <Pressable onPress={() => router.navigate("/")} style={s.backRow} hitSlop={8}>
          <ChevronLeft size={16} color={colors.mutedForeground} />
          <Text style={s.backText}>Home</Text>
        </Pressable>
      )}
      <Text style={s.h1}>{title}</Text>
      {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function SectionTitle({ title, action }) {
  return (
    <View style={s.sectionRow}>
      <Text style={s.h2}>{title}</Text>
      {action}
    </View>
  );
}

export function Chip({ label, active, onPress }) {
  const inner = <Text style={[s.chipText, !active && { color: colors.mutedForeground }]}>{label}</Text>;
  return (
    <Pressable onPress={onPress}>
      {active ? (
        <AccentGradient style={s.chip}>{inner}</AccentGradient>
      ) : (
        <View style={[s.chip, { borderColor: colors.border, backgroundColor: colors.card }]}>{inner}</View>
      )}
    </Pressable>
  );
}

export const EventCard = memo(function EventCard({ event, wide }) {
  const router = useRouter();
  return (
    <Rise style={wide ? { width: "100%" } : { width: 256 }}>
      <Pressable onPress={() => router.push(`/events/${event.id}`)}>
        <View style={{ borderRadius: radius.r3xl, overflow: "hidden" }}>
          <FestImage photo={event.photo} style={{ aspectRatio: wide ? 16 / 10 : 4 / 5 }} />
          <ScrimFade />
          <View style={s.cardText}>
            <Text style={s.cardCat}>{event.category}</Text>
            <Text style={s.h3}>{event.name}</Text>
            <Text style={s.cardTag}>{event.tagline}</Text>
          </View>
        </View>
      </Pressable>
    </Rise>
  );
});

export function ComingSoon({ icon, title, text }) {
  return (
    <View style={s.soon}>
      <AccentGradient style={s.soonIcon}>{icon}</AccentGradient>
      <View style={s.soonPill}>
        <Text style={s.soonPillText}>COMING SOON</Text>
      </View>
      <Text style={[s.h2, { fontSize: 24, marginTop: 12 }]}>{title}</Text>
      <Text style={s.soonText}>{text}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  badge: {
    position: "absolute",
    right: 8,
    top: 8,
    borderRadius: radius.full,
    backgroundColor: "rgba(9,6,12,0.7)",
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.mutedForeground,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  logoImg: { width: 44, height: 44, borderRadius: 22 },
  logoTitle: { fontFamily: fonts.display, fontSize: 30, lineHeight: 30, letterSpacing: 0.75, color: colors.foreground },
  logoSub: { fontFamily: fonts.regular, fontSize: 13, letterSpacing: 0.65, color: colors.mutedForeground },
  topBar: {
    zIndex: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  topBarOverlay: { position: "absolute", left: 0, right: 0, top: 0 },
  iconLink: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(9,6,12,0.4)",
  },
  pageHeader: { zIndex: 30, backgroundColor: "rgba(11,8,14,0.85)", paddingHorizontal: 20, paddingBottom: 16 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 12, alignSelf: "flex-start" },
  backText: { fontFamily: fonts.regular, fontSize: 14, color: colors.mutedForeground },
  h1: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, color: colors.foreground },
  h2: { fontFamily: fonts.display, fontSize: 20, lineHeight: 28, color: colors.foreground },
  h3: { fontFamily: fonts.display, fontSize: 20, lineHeight: 28, color: colors.foreground, marginTop: 4 },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, color: colors.mutedForeground, marginTop: 4 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  chip: {
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "transparent",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  chipText: { fontFamily: fonts.medium, fontSize: 12, color: colors.foreground },
  cardText: { position: "absolute", left: 0, right: 0, bottom: 0, padding: 16 },
  cardCat: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: colors.primary,
  },
  cardTag: { fontFamily: fonts.regular, fontSize: 12, color: colors.mutedForeground },
  soon: {
    marginHorizontal: 20,
    marginTop: 24,
    alignItems: "center",
    borderRadius: radius.r3xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 24,
    paddingVertical: 56,
  },
  soonIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.r2xl,
    alignItems: "center",
    justifyContent: "center",
    ...glow,
  },
  soonPill: {
    marginTop: 20,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  soonPillText: { fontFamily: fonts.regular, fontSize: 11, letterSpacing: 1.1, color: colors.mutedForeground },
  soonText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: 8,
    maxWidth: 320,
    textAlign: "center",
  },
});
