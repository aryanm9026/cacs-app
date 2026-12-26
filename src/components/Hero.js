import { memo, useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Gyroscope } from "expo-sensors";
import { useRouter } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import { ArrowUpRight } from "lucide-react-native";
import Animated, { useSharedValue, useAnimatedStyle, useReducedMotion, withTiming } from "react-native-reanimated";
import { styles as s } from "@/theme/styles";
import { colors as c, sizes, spacing as p, radius } from "@/theme/tokens";
import { date, eventLink, keyId, time, useActive, useNow } from "@/lib/ui";
import { Artwork } from "./EventCard";

function Countdown({ item, visible }) {
  const now = useNow(1000, visible);
  const seconds = Math.ceil((item.startAt - now) / 1000);
  const pad = (n) => String(Math.floor(n)).padStart(2, "0");
  const label = seconds > 0 ? pad(seconds / 86400) + "d  " + pad(seconds / 3600 % 24) + " : " + pad(seconds / 60 % 60) + " : " + pad(seconds % 60)
    : now < item.endAt ? "LIVE NOW" : "Ended";
  return <Text style={s.countdown}>{label}</Text>;
}

const Slide = memo(function Slide({ item, width, tilt, visible }) {
  const router = useRouter();
  const open = useCallback(() => router.push(eventLink(item.id)), [router, item.id]);
  const shift = useAnimatedStyle(() => ({ transform: [{ translateX: tilt.value }] }));
  return <Pressable accessibilityRole="button" onPress={open} style={[h.slide, { width }]}>
    <Animated.View style={[h.art, shift]}><Artwork item={item} hero /></Animated.View>
    <LinearGradient colors={[c.ink, c.transparent, c.bgBase]} locations={[0, 0.42, 1]} style={StyleSheet.absoluteFill} />
    <View style={s.tight}>
      <Text style={[s.kicker, s.gold]}>Pro-night   /   {item.confirmed ? date(item.startAt) + "   ·   " + time(item.startAt) : "Day " + item.day}</Text>
      <View style={s.between}><Text numberOfLines={1} adjustsFontSizeToFit style={[s.hero, s.flex]}>{item.title}</Text><ArrowUpRight size={28} color={c.textPrimary} /></View>
      {item.confirmed ? <Countdown item={item} visible={visible} /> : <Text style={[s.label, s.jade]}>{item.venueName}</Text>}
    </View>
  </Pressable>;
});

const Indicator = memo(function Indicator({ selected }) {
  const style = useAnimatedStyle(() => ({
    width: withTiming(selected ? p.xl : p.sm, { duration: 190 }),
    backgroundColor: withTiming(selected ? c.accentPrimary : c.textSecondary, { duration: 190 }),
  }));
  return <Animated.View style={[h.dot, style]} />;
});

export const Hero = memo(function Hero({ items, visible }) {
  const { width } = useWindowDimensions();
  const active = useActive();
  const reduced = useReducedMotion();
  const [index, set] = useState(0);
  const tilt = useSharedValue(0);
  useEffect(() => {
    if (reduced || !active || !visible || !(items[index]?.hero || items[index]?.poster)) return;
    let subscription;
    let disposed = false;
    async function start() {
      if (!await Gyroscope.isAvailableAsync()) return;
      const permission = await Gyroscope.getPermissionsAsync();
      if (disposed || !permission.granted) return;
      Gyroscope.setUpdateInterval(65);
      subscription = Gyroscope.addListener(({ y }) => {
        tilt.value = withTiming(Math.max(-10, Math.min(10, -y * 12)), { duration: 160 });
      });
    }
    start().catch(() => {});
    return () => { disposed = true; subscription?.remove(); tilt.value = 0; };
  }, [active, visible, tilt, items, index, reduced]);
  const change = useCallback(({ viewableItems }) => {
    const first = viewableItems[0]?.index;
    if (first != null) set(first);
  }, []);
  const render = useCallback(({ item, index: i }) =>
    <Slide item={item} width={width} tilt={tilt} visible={visible && i === index} />, [width, tilt, index, visible]);
  return <View>
    <FlashList key={width} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
      viewabilityConfig={viewability} onViewableItemsChanged={change} renderItem={render} data={items} keyExtractor={keyId} />
    <View style={h.progress} pointerEvents="none">
      {items.map((item, i) => <Indicator key={item.id} selected={index === i} />)}
    </View>
  </View>;
});
const viewability = { itemVisiblePercentThreshold: 55 };
const h = StyleSheet.create({
  slide: { height: sizes.hero, overflow: "hidden", justifyContent: "flex-end", padding: p.xl, paddingBottom: p.xs },
  art: { ...StyleSheet.absoluteFill, left: -p.md, right: -p.md },
  progress: { ...s.row, position: "absolute", bottom: p.lg, right: p.xl, gap: p.xs },
  dot: { height: p.xs, borderRadius: radius.pill },
});
