import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { FlashList, useRecyclingState } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { Crown, Share2 } from "lucide-react-native";
import { captureRef, releaseCapture } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withDelay, withSpring } from "react-native-reanimated";
import { Page } from "@/components/TopBar";
import { Button, Empty } from "@/components/UI";
import { styles as s } from "@/theme/styles";
import { colors as c, spacing as p, radius as r } from "@/theme/tokens";
import { useChampionship } from "@/services/queries";
import { useActive, keyId, useBottom } from "@/lib/ui";

const steps = [null, { height: 138, delay: 180, color: c.highlight }, { height: 108, delay: 0, color: c.textPrimary }, { height: 86, delay: 90, color: c.bronze }];

const Pedestal = memo(function Pedestal({ team }) {
  const focused = useActive();
  const { height, delay, color } = steps[team.rank];
  const rise = useSharedValue(0);
  useEffect(() => {
    if (focused) rise.value = withDelay(delay, withSpring(1, { damping: 21, stiffness: 175 }));
  }, [focused, delay, rise]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - rise.value) * height }] }));
  return <Animated.View style={[b.pedestal, style]}>
    {team.rank === 1 && <Crown color={color} size={22} />}
    {team.name && <Text numberOfLines={1} adjustsFontSizeToFit style={s.label}>{team.name}</Text>}
    {team.score != null && <Text style={[s.title, { color }]}>{team.score}</Text>}
    <View style={[b.column, { height, borderTopColor: color }, team.rank === 1 && b.gold]}>
      <LinearGradient colors={[team.rank === 1 ? c.goldWash : c.surface, c.bgBase]} style={StyleSheet.absoluteFill} />
      <Text style={[s.heading, { color }]}>#{team.rank}</Text>
    </View>
  </Animated.View>;
});

const Row = memo(function Row({ item }) {
  const [open, set] = useRecyclingState(false, [item.id]);
  const toggle = useCallback(() => set((value) => !value), [set]);
  const trend = item.rankDelta > 0 ? "▲ " + item.rankDelta : item.rankDelta < 0 ? "▼ " + Math.abs(item.rankDelta) : "—";
  return <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={toggle} style={s.card}>
    <View style={s.row}>
      <Text style={[s.label, s.muted]}>#{item.rank}</Text>
      <Text numberOfLines={1} style={[s.label, s.flex]}>{item.name}</Text>
      <Text style={[s.caption, item.rankDelta > 0 ? s.jade : s.gold]}>{trend}</Text>
      <Text style={s.title}>{item.score}</Text>
    </View>
    {open && <Animated.View entering={FadeIn.duration(180)} style={s.stack}>
      <Text style={[s.caption, s.jade]}>+{item.pointsGained} pts this round</Text>
      <View style={s.between}>
        {Object.entries(item.breakdown).map(([label, value]) =>
          <View key={label}><Text style={s.caption}>{label}</Text><Text style={s.label}>{value}</Text></View>)}
      </View>
    </Animated.View>}
  </Pressable>;
});

const render = ({ item }) => <Row item={item} />;
const gap = () => <View style={s.spacer} />;
const visibility = { itemVisiblePercentThreshold: 30 };

function Standings({ data }) {
  const { topTen, myTeam } = data;
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [podiumVisible, setPodium] = useState(true);
  const [busy, setBusy] = useState(false);
  const story = useRef(null);
  const bottom = useBottom();
  const change = useCallback(({ viewableItems }) => {
    setVisible(viewableItems.some(({ item }) => item.id === myTeam?.id));
  }, [myTeam?.id]);
  const share = useCallback(async () => {
    if (busy || !myTeam) return;
    setBusy(true);
    let uri;
    try {
      if (!await Sharing.isAvailableAsync()) throw new Error("Sharing is unavailable on this phone.");
      uri = await captureRef(story, { width: 1080, height: 1920, format: "png", result: "tmpfile" });
      await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: "Flex your rank" });
    } catch (e) {
      Alert.alert("Could not share rank", e.message);
    } finally {
      if (uri) releaseCapture(uri);
      setBusy(false);
    }
  }, [busy, myTeam]);
  const showDock = myTeam && (myTeam.rank > 10 || (myTeam.rank < 4 ? !podiumVisible : !visible));
  return <>
    <FlashList data={topTen.slice(3)} renderItem={render} keyExtractor={keyId} ItemSeparatorComponent={gap}
      contentContainerStyle={{ paddingHorizontal: p.lg, paddingBottom: bottom + (myTeam ? 102 : p.xl) }}
      viewabilityConfig={visibility} onViewableItemsChanged={change}
      onScroll={myTeam?.rank < 4 ? (e) => setPodium(e.nativeEvent.contentOffset.y < 270) : undefined}
      ListHeaderComponent={<View style={s.stack}>
        <View style={s.between}>
          <Text style={s.heading}>Championship</Text>
          {myTeam && <Button icon={Share2} disabled={busy} accessibilityLabel="Share your rank" onPress={share} />}
        </View>
        <Text style={s.kicker}>Inter-college rankings</Text>
        <View style={b.podium}>
          {[1, 0, 2].map((i) => <Pedestal key={i} team={topTen[i] ?? { rank: i + 1 }} />)}
        </View>
        {!topTen.length && <View style={[s.card, s.stack]}>
          <Text style={s.title}>The race for the trophy</Text>
          <Text style={s.body}>College rankings will appear here after the first results are published.</Text>
          <Button primary label="Explore events" onPress={() => router.navigate({ pathname: "/events" })} />
        </View>}
        {topTen.length > 3 && <View style={s.between}><Text style={s.title}>Standings</Text><Text style={s.kicker}>Points</Text></View>}
        <View />
      </View>} />
    {showDock && <View style={[b.dock, { bottom }]}>
      <View style={s.flex}>
        <Text style={[s.kicker, s.violet]}>Your rank  ·  #{myTeam.rank}</Text>
        <Text style={s.label}>{myTeam.name}</Text>
        <Text style={s.caption}>{myTeam.rank > 1 ? myTeam.gapToNext + " pts behind #" + (myTeam.rank - 1) : "Leading the championship"}</Text>
      </View>
      <Text style={s.title}>{myTeam.score}</Text>
      <Button icon={Share2} accessibilityLabel="Share your rank" onPress={share} disabled={busy} compact />
    </View>}
    {myTeam && <View ref={story} collapsable={false} style={b.story} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={s.title}>Blitzschlag ’27</Text>
      <View style={s.center}>
        <Crown color={c.highlight} size={50} />
        <Text style={[s.hero, s.violet]}>Rank #{myTeam.rank}</Text>
        <Text style={s.heading}>{myTeam.name}</Text>
        <Text style={s.countdown}>{myTeam.score} pts</Text>
      </View>
      <Text style={s.kicker}>MNIT Jaipur   /   Maze of Mystique</Text>
    </View>}
  </>;
}

export default function Championship() {
  const { data, isError, refetch } = useChampionship();
  return <Page>{data ? <Standings data={data} /> : isError ? <Button label="Retry standings" onPress={refetch} /> : <Empty>Loading standings…</Empty>}</Page>;
}

const b = StyleSheet.create({
  podium: { flexDirection: "row", alignItems: "flex-end", gap: p.xs, overflow: "hidden", paddingTop: p.sm },
  pedestal: { flex: 1, alignItems: "center", gap: p.xs },
  column: { ...s.outline, width: "100%", paddingTop: p.md, alignItems: "center", borderTopLeftRadius: r.md, borderTopRightRadius: r.md, overflow: "hidden" },
  gold: { borderColor: c.borderGold },
  dock: { ...s.card, ...s.row, borderColor: c.borderViolet, position: "absolute", left: p.md, right: p.md, backgroundColor: c.dusk, padding: p.md },
  story: { position: "absolute", left: -400, top: 0, width: 360, height: 640, alignItems: "center", justifyContent: "space-between", paddingVertical: p.hero, backgroundColor: c.bgBase },
});
