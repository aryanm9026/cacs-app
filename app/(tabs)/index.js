import { memo, useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowUpRight, Handshake, LifeBuoy, Navigation, Shirt, Siren, Utensils, Search } from "lucide-react-native";
import Animated, { useAnimatedReaction, useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Page } from "@/components/TopBar";
import { Accordion, Button, Pulse, Section } from "@/components/UI";
import { SearchBar } from "@/components/SearchBar";
import { EventRow } from "@/components/EventCard";
import { Notice } from "@/components/NotificationSheet";
import { Hero } from "@/components/Hero";
import { PassVault } from "@/components/PassVault";
import { Vibes } from "@/components/Vibes";
import { HomeResults } from "@/components/HomeResults";
import { useFestival } from "@/services/queries";
import { useFestivalSearch } from "@/services/search";
import { useAppStore } from "@/store/useAppStore";
import { liveAndUpcoming } from "@/services/festival";
import { recommend, remaining, sortEvents } from "@/services/planner";
import { mapLink, useBottom, useNow } from "@/lib/ui";
import { styles as s } from "@/theme/styles";
import { colors as c, sizes, spacing as p } from "@/theme/tokens";

const Live = memo(function Live({ item, now }) {
  const router = useRouter();
  const go = useCallback(() => router.push(mapLink(item.venueId, item.venueName)), [router, item]);
  return <View style={h.live}>
    <View style={s.row}><Pulse /><Text style={[s.kicker, s.jade]}>{item.startAt > now ? "Starts in " + remaining(item.startAt - now) : remaining(item.endAt - now) + " left"}</Text></View>
    <Text style={s.title}>{item.title}</Text>
    <View style={s.between}><Text style={s.caption}>{item.venueName}</Text><Button compact icon={Navigation} label="Navigate" onPress={go} /></View>
  </View>;
});

const Broadcast = memo(function Broadcast({ item }) {
  const { width } = useWindowDimensions();
  return <View style={{ width: width - 2 * p.xl }}><Notice item={item} /></View>;
});

const tiles = [
  ["Sponsors", Handshake], ["Merch", Shirt], ["Food stalls", Utensils], ["Lost & found", Search], ["Campus assistance", Siren],
];
const Tile = memo(function Tile({ tile }) {
  const router = useRouter();
  const [label, Icon] = tile;
  const open = useCallback(() => router.push({ pathname: "/guide", params: { topic: label } }), [router, label]);
  return <Pressable accessibilityRole="button" style={h.tile} onPress={open}>
    <View style={s.between}><Icon size={21} color={c.lavender} /><ArrowUpRight size={16} color={c.muted} /></View>
    <Text style={s.label}>{label}</Text>
  </Pressable>;
});
const Questions = memo(function Questions({ faqs }) {
  const router = useRouter();
  return <View style={[s.inset, s.stack]}>
    <Text style={s.title}>Top questions</Text>
    {faqs.map((item) => <Accordion key={item.id} title={item.question}><Text style={s.body}>{item.answer}</Text></Accordion>)}
    <Button icon={LifeBuoy} label="Helpdesk" onPress={() => router.push({ pathname: "/connect" })} />
    <View style={s.sectionGap} />
    <Text style={s.title}>Festival guide</Text>
    <View style={s.wrap}>{tiles.map((tile) => <Tile key={tile[0]} tile={tile} />)}</View>
    <Text style={s.caption}>Maze of Mystique  ·  MNIT Jaipur</Text>
  </View>;
});

export default function Home() {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const bottom = useBottom();
  const { data } = useFestival();
  const search = useFestivalSearch(data);
  const now = useNow();
  const tags = useAppStore((state) => state.vibes);
  const [query, setQuery] = useState("");
  const searching = !!query.trim();
  const scrollY = useSharedValue(0);
  const vaultTop = useSharedValue(Infinity);
  const [heroVisible, setHeroVisible] = useState(true);
  const [vaultVisible, setVaultVisible] = useState(false);
  const onScroll = useAnimatedScrollHandler((e) => { scrollY.value = e.contentOffset.y; });
  useAnimatedReaction(() => scrollY.value < sizes.hero, (value, last) => {
    if (value !== last) scheduleOnRN(setHeroVisible, value);
  });
  useAnimatedReaction(() => scrollY.value + height > vaultTop.value && scrollY.value < vaultTop.value + 150, (value, last) => {
    if (value !== last) scheduleOnRN(setVaultVisible, value);
  });
  const layout = useCallback((e) => { vaultTop.value = e.nativeEvent.layout.y; }, [vaultTop]);
  const featured = useMemo(() => data.events.filter((item) => item.featured), [data]);
  const urgent = useMemo(() => data.announcements.filter((item) => item.type === "urgent"), [data]);
  const live = useMemo(() => data.confirmed ? liveAndUpcoming(data.events, now) : [], [data, now]);
  const popular = useMemo(() => sortEvents(data.events, "Popularity").slice(0, 6), [data]);
  const picks = useMemo(() => recommend(data.events, tags), [data, tags]);
  const more = useCallback(() => router.push({ pathname: "/events" }), [router]);
  return <Page scrollY={scrollY}>
    <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
      contentContainerStyle={[h.feed, { paddingBottom: bottom }]} showsVerticalScrollIndicator={false}>
      <Hero visible={heroVisible && !searching} items={featured} />
      {!!urgent.length && <ScrollView horizontal snapToInterval={width - 2 * p.xl + p.md} decelerationRate="fast" showsHorizontalScrollIndicator={false} contentContainerStyle={h.broadcasts}>
        {urgent.map((item) =>
          <Broadcast item={item} key={item.id} />)}
      </ScrollView>}
      {!!live.length && <Section title="Live right now"><ScrollView horizontal contentContainerStyle={h.broadcasts} showsHorizontalScrollIndicator={false}>
        {live.map((item) => <Live key={item.id} item={item} now={now} />)}
      </ScrollView></Section>}
      <PassVault visible={vaultVisible && !searching} onLayout={layout} />
      <EventRow title="Top events" items={popular} onMore={more} />
      {tags.length === 3 ? <EventRow title="Recommended for you" items={picks} landscape /> : <View style={s.inset}><Vibes /></View>}
      <Questions faqs={data.faqs} />
    </Animated.ScrollView>
    <View style={[h.search, { top: top + sizes.bar }, searching && h.results]}>
      <View style={s.inset}><SearchBar placeholder="Search events, places & FAQs" value={query} onChangeText={setQuery} /></View>
      {searching && <HomeResults groups={search.home(query)} close={setQuery} bottom={bottom} />}
    </View>
  </Page>;
}

const h = StyleSheet.create({
  feed: { gap: p.xxl },
  search: { position: "absolute", left: 0, right: 0, gap: p.lg },
  results: { bottom: 0, backgroundColor: c.bgBase },
  live: { ...s.card, width: 264, borderColor: c.borderJade },
  broadcasts: { ...s.inset, flexDirection: "row", gap: p.md },
  tile: { ...s.card, flexGrow: 1, flexBasis: "45%", gap: p.xl },
});
