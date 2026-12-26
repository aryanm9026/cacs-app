import { memo, useCallback } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Bookmark as Mark, Drama, Gamepad2, Guitar, Headphones, MicVocal, Sparkles, Trophy, Zap } from "lucide-react-native";
import { useRouter } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useAppStore, useIsSaved } from "@/store/useAppStore";
import { styles as s } from "@/theme/styles";
import { colors as c, radius as r, sizes, spacing as p } from "@/theme/tokens";
import { eventLink, keyId, tick, time } from "@/lib/ui";
import { TierBadge } from "./TierBadge";
import { Section } from "./UI";

export const transition = { duration: 200, skipOnCacheHit: "all" };
const covers = {
  flagship: [Trophy, c.goldWash, c.highlight],
  "pro-nights": [Headphones, c.lilac, c.lavender],
  club: [Guitar, c.dusk, c.lavender],
  fun: [Gamepad2, c.jadeWash, c.accentSecondary],
  informal: [MicVocal, c.jadeWash, c.accentSecondary],
  workshops: [Sparkles, c.lilac, c.lavender],
};
const eventIcons = { rangbhoomi: Drama, "battle-of-bands": Guitar, "neon-maze": Zap };
export const Artwork = memo(function Artwork({ item, hero }) {
  const source = hero ? item.hero ?? item.poster : item.poster;
  if (source) return <Image source={source} recyclingKey={item.id} cachePolicy="memory-disk"
    contentFit="cover" transition={transition} style={StyleSheet.absoluteFill} />;
  const [CategoryIcon, tint, color] = covers[item.category] ?? [Zap, c.lilac, c.lavender];
  const Icon = eventIcons[item.id] ?? CategoryIcon;
  return <LinearGradient colors={[tint, c.dusk, c.surface]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={a.blank}>
    <Icon size={hero ? 84 : 36} color={color} strokeWidth={1.1} />
  </LinearGradient>;
});

export const Bookmark = memo(function Bookmark({ id }) {
  const selected = useIsSaved(id);
  const scale = useSharedValue(1);
  const bounce = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const press = useCallback((e) => {
    e.stopPropagation();
    scale.value = withSequence(withTiming(0.86, { duration: 85 }), withSpring(1, { damping: 16, stiffness: 260 }));
    tick();
    useAppStore.getState().toggleBookmark(id);
  }, [id, scale]);
  return <Pressable style={a.save} hitSlop={5} accessibilityRole="button" accessibilityState={{ selected }} onPress={press}
    accessibilityLabel={selected ? "Remove bookmark" : "Bookmark event"}>
    <Animated.View style={bounce}><Mark size={18} color={selected ? c.lavender : c.textPrimary}
      fill={selected ? c.accentPrimary : c.transparent} /></Animated.View>
  </Pressable>;
});

export const EventCard = memo(function EventCard({ item, variant = "portrait" }) {
  const router = useRouter();
  const open = useCallback(() => router.push(eventLink(item.id)), [router, item.id]);
  const list = variant === "list";
  return <Pressable onPress={open} accessibilityRole="button" style={[a.card, a[variant]]}>
    <View style={list ? a.thumb : variant === "landscape" ? a.wide : a.tall}>
      <Artwork item={item} />
      {!list && <View style={a.corner}><Bookmark id={item.id} /></View>}
    </View>
    <View style={[a.copy, list && s.flex]}>
      {list && <TierBadge item={item} />}
      <Text style={s.label} numberOfLines={1}>{item.title}</Text>
      <Text style={s.caption} numberOfLines={1}>{item.venueName} · {item.confirmed ? time(item.startAt) : "Day " + item.day}</Text>
    </View>
    {list && <Bookmark id={item.id} />}
  </Pressable>;
});

const horizontal = ({ item }) => <EventCard item={item} variant="landscape" />;
const portrait = ({ item }) => <EventCard item={item} />;
const gap = () => <View style={a.gap} />;

export const EventRow = memo(function EventRow({ title, items, slug, landscape, onMore }) {
  const router = useRouter();
  const more = useCallback(() => router.push({ pathname: "/events/category/[slug]", params: { slug } }), [router, slug]);
  return <Section title={title} onPress={onMore ?? (slug ? more : undefined)}>
    <FlashList horizontal data={items} renderItem={landscape ? horizontal : portrait} keyExtractor={keyId}
      ItemSeparatorComponent={gap} contentContainerStyle={s.inset} showsHorizontalScrollIndicator={false} />
  </Section>;
});

const a = StyleSheet.create({
  card: { ...s.panel, overflow: "hidden" },
  portrait: { width: sizes.poster },
  landscape: { width: sizes.landscape },
  list: { ...s.row, padding: p.sm },
  grid: { margin: p.xs },
  tall: { aspectRatio: 0.8, width: "100%" },
  wide: { aspectRatio: 1.85, width: "100%" },
  thumb: { width: 76, height: 90, borderRadius: r.md, overflow: "hidden" },
  corner: { position: "absolute", top: p.sm, right: p.sm },
  save: { ...s.center, ...s.outline, backgroundColor: c.ink, borderRadius: r.pill, width: 34, height: 34 },
  copy: { padding: p.md, gap: p.xs },
  blank: { ...StyleSheet.absoluteFill, ...s.artworkPlaceholder, gap: p.sm },
  gap: { width: p.md },
});
