import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import { Clock3 } from "lucide-react-native";
import Animated, { Easing, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { Page } from "@/components/TopBar";
import { Button, Chips, Empty } from "@/components/UI";
import { SearchBar } from "@/components/SearchBar";
import { Bookmark } from "@/components/EventCard";
import { useFestival } from "@/services/queries";
import { useFestivalSearch } from "@/services/search";
import { timelinePosition } from "@/services/planner";
import { useAppStore } from "@/store/useAppStore";
import { styles as s } from "@/theme/styles";
import { colors as c, spacing as p, tierColors, radius as r, hairline } from "@/theme/tokens";
import { eventLink, keyId, keyboard, time, useBottom, useNow } from "@/lib/ui";

const days = [1, 2, 3];
const Day = memo(function Day({ number, selected, choose }) {
  const press = useCallback(() => choose(number), [choose, number]);
  return <Pressable onPress={press} style={a.day} accessibilityRole="tab" accessibilityState={{ selected }}>
    <Text style={[s.label, selected ? s.violet : s.muted]}>Day {number}</Text>
  </Pressable>;
});
const Slot = memo(function Slot({ item, matches, fraction, overlaps }) {
  const router = useRouter();
  const open = useCallback(() => router.push(eventLink(item.eventId)), [router, item]);
  const clash = useAppStore((state) => {
    const saved = (row) => state.bookmarkedIds.includes(row.eventId);
    return saved(item) ? overlaps.find(saved)?.title : null;
  });
  const rail = useMemo(() => ({ borderLeftColor: tierColors[item.category] }), [item.category]);
  return <View style={a.slot}>
    <Text style={[s.caption, a.time]}>{time(item.startAt)}</Text>
    <Pressable onPress={open} style={[a.card, matches && a.match, rail]}>
      <View style={s.between}>
        <View style={[s.tight, s.flex]}>
          <Text style={s.kicker}>{item.categoryName}</Text>
          <Text style={s.label}>{item.title}</Text>
          <Text style={s.caption}>{item.venueName}  ·  until {time(item.endAt)}</Text>
        </View>
        <Bookmark id={item.eventId} />
      </View>
      {!!clash && <Text style={[s.caption, s.gold]}>Overlaps with {clash}</Text>}
    </Pressable>
    {fraction != null && <View pointerEvents="none" style={[a.now, { top: fraction * 100 + "%" }]}>
      <Text style={a.nowLabel}>NOW</Text><View style={a.line} />
    </View>}
  </View>;
});

function currentDay(slots, now) {
  return slots.find((item) => item.endAt > now)?.day ?? 3;
}

export default function Schedule() {
  const { data } = useFestival();
  const params = useLocalSearchParams();
  const now = useNow(15_000);
  const [day, setDay] = useState(() => currentDay(data.schedule, Date.now()));
  const [mine, setMine] = useState(params.mine === "yes");
  const [venue, setVenue] = useState("All");
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState(null);
  const list = useRef(null);
  const bottom = useBottom();
  const search = useFestivalSearch(data);
  const bookmarked = useAppStore((state) => mine ? state.bookmarkedIds : null);
  const [dayWidth, setDayWidth] = useState(0);
  const options = useMemo(() => ["All", ...data.venues.map((item) => item.name)], [data]);
  const eligible = useMemo(() => data.schedule.filter((slot) => (!mine || bookmarked.includes(slot.eventId)) &&
    (venue === "All" || slot.venueName === venue)), [data, bookmarked, mine, venue]);
  const rows = useMemo(() => eligible.filter((item) => item.day === day), [eligible, day]);
  const matches = useMemo(() => {
    if (!query.trim()) return [];
    return search.schedule(query).filter((slot) => eligible.includes(slot));
  }, [search, query, eligible]);
  const overlaps = useMemo(() => new Map(data.schedule.map((item) => [item.id, data.schedule.filter((other) =>
    item.id !== other.id && other.startAt < item.endAt && item.startAt < other.endAt)])), [data]);
  const marker = data.confirmed && timelinePosition(rows, now);
  const today = currentDay(data.schedule, now);
  const todayRows = eligible.filter((row) => row.day === today);
  const livePosition = data.confirmed && timelinePosition(todayRows, now);
  const underline = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming((day - 1) * dayWidth, { duration: 220, easing: Easing.out(Easing.cubic) }) }],
  }));
  useEffect(() => {
    if (params.mine === "yes") setMine(true);
  }, [params.mine, params.request]);
  useEffect(() => {
    if (!target) return;
    const index = rows.findIndex((row) => row.id === target.id);
    if (index >= 0) list.current?.scrollToIndex({ index, animated: true, viewPosition: 0.25 });
    setTarget(null);
  }, [rows, target]);
  const jump = useCallback((slot) => {
    if (!slot) return;
    setDay(slot.day);
    setTarget(slot);
  }, []);
  const jumpNow = () => jump(todayRows[livePosition?.index]);
  const jumpFirst = useCallback(() => jump(matches[0]), [matches, jump]);
  const render = useCallback(({ item, index }) => <Slot item={item} matches={matches.includes(item)}
    fraction={marker?.index === index ? marker.fraction : null} overlaps={overlaps.get(item.id)} />,
    [matches, marker?.index, marker?.fraction, overlaps]);
  return <Page>
    <View style={s.stack}>
      <View style={[s.inset, s.stack]}>
        <View style={s.between}>
          <View style={s.flex}>
            <Text style={s.heading}>Schedule</Text>
            {!data.confirmed && <Text style={s.caption}>Times are tentative</Text>}
          </View>
          <Button compact label="My Schedule" selected={mine} onPress={() => setMine(!mine)} />
        </View>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Event, venue or category" onSubmitEditing={jumpFirst} />
        {!!query.trim() && (matches.length ? <Pressable onPress={jumpFirst}><Text style={s.link}>{matches.length} matches · Jump to {matches[0].title} on Day {matches[0].day} →</Text></Pressable>
          : <Text style={s.caption}>No matching slots</Text>)}
        <View style={a.days} onLayout={(e) => setDayWidth(e.nativeEvent.layout.width / days.length)}>
          {days.map((n) => <Day key={n} number={n} selected={day === n} choose={setDay} />)}
          <Animated.View style={[a.underline, underline]} />
        </View>
      </View>
      <Chips options={options} value={venue} onChange={setVenue} />
      <View style={s.hairline} />
    </View>
    <FlashList ref={list} data={rows} keyExtractor={keyId} renderItem={render} {...keyboard}
      ListEmptyComponent={<Empty>{mine ? "Bookmark events to add them to My Schedule." : "No events here on this day."}</Empty>}
      contentContainerStyle={{ paddingHorizontal: p.lg, paddingTop: p.xl, paddingBottom: bottom + p.hero }} />
    {livePosition && <Button style={[a.jump, { bottom }]} icon={Clock3} compact
      label="Jump to Now" selected onPress={jumpNow} />}
  </Page>;
}

const a = StyleSheet.create({
  days: { ...s.hairline, flexDirection: "row" },
  day: { ...s.center, paddingVertical: p.md, flex: 1 },
  underline: { position: "absolute", left: 0, bottom: 0, width: "33.333%", height: 2, backgroundColor: c.accentPrimary },
  slot: { flexDirection: "row", paddingBottom: p.md },
  time: { width: 72, paddingTop: p.md },
  card: { ...s.card, flex: 1, borderLeftWidth: 3, padding: p.md, borderRadius: r.md },
  match: { borderColor: c.accentPrimary, backgroundColor: c.lilac },
  now: { ...s.row, gap: 0, position: "absolute", left: 0, right: 0, marginTop: -8, zIndex: 2 },
  line: { height: hairline, flex: 1, backgroundColor: c.accentSecondary },
  nowLabel: { ...s.kicker, backgroundColor: c.accentSecondary, color: c.bgBase, padding: p.xxs },
  jump: { position: "absolute", alignSelf: "center", borderRadius: r.pill },
});
