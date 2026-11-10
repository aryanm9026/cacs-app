import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { ArrowRight, Music, Footprints, Shirt, Drama, Palette, Sparkles as SparklesIcon } from "lucide-react-native";

import { AccentGradient, FestImage, GradientText, Rise, ScrimFade, SectionTitle, TopBar, s } from "@/components/fest";
import { Sparkles } from "@/components/Sparkles";
import { events, gallery } from "@/lib/festival";
import { colors, fonts, glow, radius } from "@/theme";

const cats = [
  { label: "Music", Icon: Music },
  { label: "Dance", Icon: Footprints },
  { label: "Fashion", Icon: Shirt },
  { label: "Drama", Icon: Drama },
  { label: "Art", Icon: Palette },
  { label: "Cultural", Icon: SparklesIcon },
];

const spotlight = events.slice(0, 6);
const GAP = 12;

function Slide({ event, index, x, snap, width, active, onPress }) {
  const a = useAnimatedStyle(() => {
    const d = Math.min(Math.abs(x.value / snap - index), 1);
    return { opacity: interpolate(d, [0, 1], [1, 0.55]), transform: [{ scale: interpolate(d, [0, 1], [1, 0.82]) }] };
  });
  const dim = useAnimatedStyle(() => ({
    opacity: interpolate(Math.min(Math.abs(x.value / snap - index), 1), [0, 1], [0, 0.35]),
  }));
  return (
    <Animated.View style={[{ width, height: 390, marginHorizontal: GAP / 2 }, a]}>
      {/* Non-active slides only scroll into view (replaces stopPropagation/preventDefault). */}
      <Pressable onPress={onPress} style={styles.slide}>
        <FestImage photo={event.photo} style={StyleSheet.absoluteFill} />
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.25)", "#000"]}
          locations={[0, 0.5, 1]}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, dim]} />
        <View style={styles.slideText}>
          <Text style={styles.slideCat}>{event.category}</Text>
          <Text style={styles.slideName}>{event.name}</Text>
          <Text numberOfLines={2} style={styles.slideTag}>
            {event.tagline}
          </Text>
          {active && (
            <View style={styles.slideCta}>
              <Text style={styles.slideCtaText}>Explore event</Text>
              <ArrowRight size={16} color={colors.white} />
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function Home() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const [active, setActive] = useState(0);
  const x = useSharedValue(0);
  const ref = useAnimatedRef();
  const cardW = Math.min(310, width * 0.72);
  const snap = cardW + GAP;
  const heroH = Math.max(560, height * 0.86);
  const heroTitle = Math.min(54, Math.max(36, width * 0.11));
  const half = (width - 40 - 12) / 2;
  const lastX = useRef(0);

  const goEvents = (category = "") => router.navigate({ pathname: "/events", params: { category } });
  const scrollTo = (i) => {
    setActive(i);
    ref.current?.scrollTo({ x: i * snap, animated: true });
  };

  const onScroll = useAnimatedScrollHandler((e) => {
    x.value = e.contentOffset.x;
  });

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 + bottom }}>
      {/* HERO */}
      <View style={{ height: heroH, overflow: "hidden" }}>
        <Image
          source={require("../../assets/images/blitz-hero.webp")}
          contentFit="cover"
          priority="high"
          style={StyleSheet.absoluteFill}
        />
        <ScrimFade />
        <Sparkles height={heroH} />
        <TopBar overlay />
        <Rise style={styles.heroText}>
          {/* <Text style={styles.eyebrow}>MNIT JAIPUR · ANNUAL CULTURAL FEST</Text> */}
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[styles.heroTitle, { fontSize: heroTitle, lineHeight: heroTitle }]}
          >
            BLITZSCHLAG
          </Text>
          <View style={{ marginTop: 12 }}>
            <GradientText style={styles.tagline}>Experience the Extraordinary</GradientText>
          </View>
          <Pressable onPress={() => goEvents()} style={{ marginTop: 24, alignSelf: "flex-start" }}>
            <AccentGradient style={styles.cta}>
              <Text style={styles.ctaText}>Explore Events</Text>
              <ArrowRight size={16} color={colors.foreground} />
            </AccentGradient>
          </Pressable>
          {/* <Text style={styles.preview}>PREVIEW IMAGERY</Text> */}
        </Rise>
      </View>

      {/* IN THE SPOTLIGHT */}
      <View style={{ marginTop: 24 }}>
        <View style={[s.sectionRow, { marginBottom: 20, gap: 12 }]}>
          <View>
            <Text style={styles.kicker}>THE BLITZSCHLAG EXPERIENCE</Text>
            <Text style={[styles.h2big]}>IN THE SPOTLIGHT</Text>
          </View>
          <Pressable onPress={() => goEvents()} hitSlop={8}>
            <Text style={styles.link}>View all →</Text>
          </Pressable>
        </View>

        <Animated.ScrollView
          ref={ref}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={snap}
          decelerationRate="fast"
          scrollEventThrottle={16}
          onScroll={onScroll}
          onMomentumScrollEnd={(e) => {
            lastX.current = e.nativeEvent.contentOffset.x;
            setActive(Math.round(lastX.current / snap));
          }}
          contentContainerStyle={{ paddingHorizontal: (width - cardW) / 2 - GAP / 2, paddingBottom: 30 }}
          style={{ height: 420 }}
        >
          {spotlight.map((e, i) => (
            <Slide
              key={e.id}
              event={e}
              index={i}
              x={x}
              snap={snap}
              width={cardW}
              active={active === i}
              onPress={() => (active === i ? router.push(`/events/${e.id}`) : scrollTo(i))}
            />
          ))}
        </Animated.ScrollView>

        <View style={styles.dots}>
          {spotlight.map((e, i) => (
            <Pressable
              key={e.id}
              accessibilityLabel={`Show ${e.name}`}
              onPress={() => scrollTo(i)}
              hitSlop={8}
              style={[
                styles.dot,
                active === i
                  ? { width: 24, backgroundColor: colors.primary }
                  : { width: 6, backgroundColor: "rgba(255,255,255,0.25)" },
              ]}
            />
          ))}
        </View>
        <Text style={styles.swipe}>Swipe to discover more →</Text>
      </View>

      {/* CATEGORIES */}
      <View style={{ marginTop: 24 }}>
        <SectionTitle title="Explore categories" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
        >
          {cats.map(({ label, Icon }) => (
            <Pressable key={label} onPress={() => goEvents(label)} style={styles.cat}>
              <Icon size={24} color={colors.primary} />
              <Text style={styles.catText}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* HIGHLIGHTS */}
      <View style={{ marginTop: 40 }}>
        <SectionTitle
          title="Festival highlights"
          action={
            <Pressable onPress={() => router.navigate("/past-events")} hitSlop={8}>
              <Text style={[styles.link, { fontSize: 14 }]}>Past editions</Text>
            </Pressable>
          }
        />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, paddingHorizontal: 20 }}>
          {gallery.slice(0, 4).map((g, i) => (
            <Pressable key={i} onPress={() => router.navigate("/gallery")} style={{ width: i === 0 ? "100%" : half }}>
              <FestImage photo={g.photo} style={{ borderRadius: radius.r2xl, aspectRatio: i === 0 ? 16 / 9 : 1 }} />
            </Pressable>
          ))}
        </View>
      </View>

      {/* ABOUT */}
      <View style={styles.about}>
        <Text style={styles.aboutKicker}>ABOUT</Text>
        <Text style={[s.h2, { fontSize: 24, marginTop: 8 }]}>The spirit of MNIT Jaipur</Text>
        <Text style={styles.aboutText}>
          Blitzschlag is the annual cultural festival of Malaviya National Institute of Technology, Jaipur — days of
          music, dance, fashion, theatre and art that bring the campus together.
        </Text>
        <Pressable onPress={() => router.navigate("/cacs")} style={styles.more}>
          <Text style={[styles.link, { fontSize: 14 }]}>Read more</Text>
          <ArrowRight size={16} color={colors.primary} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  heroText: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  eyebrow: { fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 3.6, color: colors.mutedForeground },
  heroTitle: { fontFamily: fonts.display, color: colors.white },
  tagline: { fontFamily: fonts.semibold, fontSize: 18, color: colors.white },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radius.full,
    paddingHorizontal: 24,
    paddingVertical: 10,
    ...glow,
  },
  ctaText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.foreground },
  preview: {
    marginTop: 16,
    fontFamily: fonts.regular,
    fontSize: 10,
    letterSpacing: 1.5,
    color: colors.mutedForeground,
  },
  kicker: { fontFamily: fonts.semibold, fontSize: 10, letterSpacing: 2.5, color: colors.primary },
  h2big: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, marginTop: 4, color: colors.white },
  link: { fontFamily: fonts.semibold, fontSize: 12, color: colors.primary },
  slide: {
    flex: 1,
    overflow: "hidden",
    borderRadius: radius.r3xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: colors.card,
    elevation: 8,
  },
  slideText: { position: "absolute", left: 0, right: 0, bottom: 0, padding: 20 },
  slideCat: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: colors.pink300,
  },
  slideName: { fontFamily: fonts.display, fontSize: 30, lineHeight: 37, marginTop: 8, color: colors.white },
  slideTag: { fontFamily: fonts.regular, fontSize: 12, marginTop: 8, color: "rgba(255,255,255,0.75)" },
  slideCta: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 16 },
  slideCtaText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.white },
  dots: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 },
  dot: { height: 6, borderRadius: 3 },
  swipe: { marginTop: 12, textAlign: "center", fontFamily: fonts.regular, fontSize: 11, color: colors.mutedForeground },
  cat: {
    alignItems: "center",
    gap: 8,
    borderRadius: radius.r2xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  catText: { fontFamily: fonts.medium, fontSize: 12, color: colors.foreground },
  about: {
    marginHorizontal: 20,
    marginTop: 40,
    borderRadius: radius.r3xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 24,
  },
  aboutKicker: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1.1, color: colors.primary },
  aboutText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, marginTop: 12, color: colors.mutedForeground },
  more: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 16 },
});
