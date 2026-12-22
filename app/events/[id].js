import { memo, useCallback, useState } from "react";
import { Alert, Linking, Share, StyleSheet, Text, View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CalendarCheck, CalendarPlus, Clock, MapPin, Navigation, Share2, Trophy, Users, CalendarDays } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { Page } from "@/components/TopBar";
import { NotFoundView } from "@/components/NotFound";
import { Artwork, Bookmark } from "@/components/EventCard";
import { TierBadge } from "@/components/TierBadge";
import { Button, Accordion } from "@/components/UI";
import { useAppStore } from "@/store/useAppStore";
import { useFestival } from "@/services/queries";
import { remaining } from "@/services/planner";
import { addToCalendar } from "@/services/calendar";
import { styles as s } from "@/theme/styles";
import { colors as c, sizes, spacing as p, radius } from "@/theme/tokens";
import { date, time, mapLink, money, useNow } from "@/lib/ui";

function Fact({ icon: Icon, text }) {
  return <View style={d.fact}><Icon color={c.muted} size={15} /><Text style={s.caption}>{text}</Text></View>;
}

const Contact = memo(function Contact({ item }) {
  const call = useCallback(() => Linking.openURL("tel:" + item.phone), [item]);
  const chat = useCallback(() => Linking.openURL("https://wa.me/" + item.whatsapp.replace(/\D/g, "")), [item]);
  return <View style={s.stack}>
    <Text style={s.body}>{item.name}</Text>
    <View style={s.row}>
      {!!item.phone && <Button onPress={call} label="Call" />}
      {!!item.whatsapp && <Button onPress={chat} label="WhatsApp" />}
      {!item.phone && !item.whatsapp && <Text style={s.caption}>Contact numbers have yet to be confirmed.</Text>}
    </View>
  </View>;
});

function Actions({ item, closed }) {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const registered = useAppStore((state) => state.registeredIds.includes(item.id));
  const saved = useAppStore((state) => state.calendar[item.id]);
  const [pending, set] = useState(false);
  const [registering, setRegistering] = useState(false);
  const saveDemo = async () => {
    setRegistering(true);
    try {
      await useAppStore.getState().registerForEvent(item.id);
    } catch (error) {
      Alert.alert("Could not save event", error.message);
    } finally {
      setRegistering(false);
    }
  };
  const register = () => {
    Alert.alert("Preview registration", "Save " + item.title + " to your schedule? This demo does not reserve a place or take payment.", [
      { text: "Cancel", style: "cancel" },
      { text: "Save", onPress: saveDemo },
    ]);
  };
  const calendar = async () => {
    set(true);
    try {
      const { reminder } = await addToCalendar(item);
      const message = {
        scheduled: "Reminder set for 30 minutes before the event.",
        denied: "Notifications are disabled. Enable them in Settings and tap Saved to retry.",
        failed: "The reminder failed. Tap Saved to retry.",
        "too-late": "The 30-minute reminder window has passed.",
      };
      Alert.alert("Saved to calendar", message[reminder]);
    } catch (e) {
      Alert.alert("Calendar unavailable", e.message);
    } finally {
      set(false);
    }
  };
  return <View style={[s.dock, s.row, { paddingBottom: bottom + p.md }]}>
    <Button style={s.flex} compact icon={Navigation} label="Direction" onPress={() => router.push(mapLink(item.venueId, item.venueName))} />
    <Button style={s.flex} primary label={registered ? "Demo saved" : registering ? "Saving…" : closed ? "Closed" : "Try registration"}
      disabled={closed || registered || registering} onPress={register} />
    <Button style={s.flex} compact icon={saved ? CalendarCheck : CalendarPlus} label={saved ? "Saved" : "Calendar"}
      accessibilityLabel={saved ? "Saved to calendar" : "Add to Calendar"} selected={!!saved} disabled={pending || closed && !saved} onPress={calendar} />
  </View>;
}

function Detail({ item }) {
  const now = useNow();
  const { bottom } = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { scrollY.value = e.contentOffset.y; });
  const art = useAnimatedStyle(() => ({
    transform: [{ translateY: scrollY.value * 0.4 }, { scale: 1 + Math.max(0, -scrollY.value) / sizes.hero }],
  }));
  const closed = now >= item.endAt;
  const share = () => Share.share({ message: item.title + " · Blitzschlag ’27\nblitzschlag://events/" + item.id });
  return <Page scrollY={scrollY} back>
    <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: bottom + sizes.dock + p.xl }}>
      <View style={d.hero}>
        <Animated.View style={[StyleSheet.absoluteFill, art]}><Artwork item={item} /></Animated.View>
        <LinearGradient colors={[c.ink, c.transparent, c.bgBase]} locations={[0, 0.47, 1]} style={StyleSheet.absoluteFill} />
        <View style={s.between}>
          <TierBadge item={item} />
          <View style={s.row}><Bookmark id={item.id} /><Button icon={Share2} accessibilityLabel="Share event" onPress={share} /></View>
        </View>
        <Text style={s.display}>{item.title}</Text>
      </View>
      <View style={[s.inset, s.stack]}>
        <Text style={[s.label, !closed && s.jade]}>{closed ? "Registration Closed" : now >= item.startAt ? "LIVE NOW" : "Starts in " + remaining(item.startAt - now)}</Text>
        <View style={s.wrap}>
          <Fact icon={MapPin} text={item.venueName} />
          <Fact icon={CalendarDays} text={date(item.startAt)} />
          <Fact icon={Clock} text={time(item.startAt) + " – " + time(item.endAt)} />
          <Fact icon={Users} text={item.teamSize.max === 1 ? "Solo" : item.teamSize.min + "–" + item.teamSize.max + " people"} />
          <Fact icon={Trophy} text={item.prizePool ? money(item.prizePool) + " in prizes" : "Non-competitive"} />
        </View>
        <Text style={s.title}>{item.club}</Text>
        <Text style={[s.body, s.muted]}>{item.description}</Text>
        <Text style={s.label}>{item.fee === null ? "Fest pass required" : item.fee ? "Entry fee " + money(item.fee) : "Free entry"}</Text>
        <Accordion title="Rules & judging criteria"><Text style={s.body}>{item.rules}</Text></Accordion>
        <Accordion title="Coordinators">{item.coordinators.map((person) => <Contact key={person.name} item={person} />)}</Accordion>
        <Text style={s.caption}>Preview schedule · Dates and fees are illustrative.</Text>
      </View>
    </Animated.ScrollView>
    <Actions item={item} closed={closed} />
  </Page>;
}

export default function EventDetail() {
  const { id } = useLocalSearchParams();
  const { data } = useFestival();
  const item = data.events.find((event) => event.id === id);
  return item ? <Detail key={id} item={item} /> : <NotFoundView />;
}
const d = StyleSheet.create({
  hero: { height: sizes.hero, justifyContent: "flex-end", overflow: "hidden", padding: p.xl, gap: p.sm },
  fact: { ...s.row, ...s.panel, paddingVertical: p.sm, paddingHorizontal: p.md, borderRadius: radius.pill },
});
