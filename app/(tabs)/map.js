import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { WebView } from "react-native-webview";
import * as Location from "expo-location";
import { useNetworkState } from "expo-network";
import { Sheet } from "@/components/Sheet";
import { FlashList } from "@shopify/flash-list";
import { Crosshair, Layers, List, Map as MapIcon } from "lucide-react-native";
import { styles as s } from "@/theme/styles";
import { colors as c, spacing as p, radius } from "@/theme/tokens";
import { useFestival } from "@/services/queries";
import { Page } from "@/components/TopBar";
import { Button, Chip } from "@/components/UI";
import { date, eventLink, keyId, time, useActive, useBottom, useNow } from "@/lib/ui";
import { allowedMapURL, focusVenue, layerNames, mapBridge, mapTheme, mapURL, readMapMessage } from "@/services/maps";

const source = { uri: mapURL };
const allowed = (req) => allowedMapURL(req.url);
const gap = () => <View style={s.spacer} />;
const Session = memo(function Session({ item, close }) {
  const router = useRouter();
  const open = useCallback(async () => {
    await close?.();
    router.push(eventLink(item.eventId));
  }, [close, router, item]);
  return <Pressable accessibilityRole="button" style={s.tight} onPress={open}>
    <Text style={s.link}>{item.title}</Text>
    <Text style={s.caption}>{item.confirmed ? date(item.startAt) + "  ·  " + time(item.startAt) : "Day " + item.day}</Text>
  </Pressable>;
});
const Place = memo(function Place({ item, slots, now, close, selected }) {
  const upcoming = slots.filter((row) => row.venueId === item.id && row.endAt > now);
  return <View style={[s.card, selected && m.selected]}>
    <Text style={s.title}>{item.name}</Text>
    <Text style={s.body}>{item.landmark}</Text>
    <Text selectable style={[s.caption, s.jade]}>{item.latitude}, {item.longitude}</Text>
    {upcoming.map((row) => <Session key={row.id} item={row} close={close} />)}
    {!upcoming.length && <Text style={s.caption}>No more scheduled events here.</Text>}
  </View>;
});

export default function MapScreen() {
  const web = useRef(null);
  const sheet = useRef(null);
  const scroll = useRef(null);
  const params = useLocalSearchParams();
  const { data } = useFestival();
  const network = useNetworkState();
  const active = useActive();
  const now = useNow(60_000);
  const bottom = useBottom();
  const [mode, setMode] = useState("map");
  const [ready, setReady] = useState(false);
  const [gps, setGPS] = useState(false);
  const [layers, setLayers] = useState(layerNames);
  const [pin, setPin] = useState(null);
  const offline = network.isConnected === false || network.isInternetReachable === false;
  const showMap = !offline && mode === "map";
  const requested = data.venues.find((item) => item.id === params.venueId);
  const directory = useMemo(() => requested ? [requested, ...data.venues.filter((v) => v !== requested)] : data.venues, [data, requested]);
  const send = useCallback((message) => web.current?.postMessage(JSON.stringify(message)), []);
  const close = useCallback(() => sheet.current?.dismiss(), []);
  const openLayers = useCallback(() => { setPin(null); sheet.current?.present(); }, []);
  const toggle = useCallback((name) => {
    setLayers((old) => old.includes(name) ? old.filter((item) => item !== name) : [...old, name]);
  }, []);
  const fail = useCallback(() => { setReady(false); setMode("error"); }, []);
  const retry = useCallback(() => { setReady(false); setMode("map"); }, []);
  const locate = useCallback(async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.granted) {
        setGPS(true);
        if (gps) send({ action: "LOCATE_USER" });
      } else Alert.alert("Location unavailable", "Select a starting place on the map instead.");
    } catch {
      Alert.alert("Location unavailable", "Select a starting place on the map instead.");
    }
  }, [gps, send]);
  useEffect(() => {
    if (params.requestId || params.layer) setMode("map");
    if (layerNames.includes(params.layer)) setLayers((old) => Array.from(new Set([...old, params.layer])));
  }, [params.requestId, params.layer]);
  useEffect(() => {
    if (!showMap) { setReady(false); return; }
    if (ready || !active) return;
    const timer = setTimeout(fail, 12_000);
    return () => clearTimeout(timer);
  }, [showMap, ready, active, fail]);
  useEffect(() => {
    if (ready && gps && active) send({ action: "LOCATE_USER" });
  }, [ready, gps, send, active]);
  useEffect(() => {
    if (ready) send({ action: "SET_LAYERS", layers });
  }, [layers, ready, send]);
  useEffect(() => {
    if (ready && requested) send(focusVenue(requested));
  }, [ready, requested, params.requestId, send]);
  const receive = useCallback((event) => {
    const msg = readMapMessage(event.nativeEvent);
    if (!msg) return;
    if (msg.action === "MAP_READY") setReady(true);
    if (msg.action === "MAP_ERROR") fail();
    if (msg.action === "PIN_SELECTED" && active) {
      const item = data.venues.find((v) => v.id === msg.venueId || [v.name, v.fullName].includes(msg.venueName));
      if (item) { setPin(item); sheet.current?.present(); }
    }
  }, [data, active, fail]);
  const render = useCallback(({ item }) => <Place item={item} slots={data.schedule} now={now} selected={requested === item} />, [data, now, requested]);

  return <Page>
    <View style={m.header}>
      <Text style={[s.title, s.flex]}>{showMap ? "Campus map" : "MNIT venues"}</Text>
      {showMap && <>
        <Button icon={Crosshair} compact selected={gps} accessibilityLabel="Use my location" disabled={!ready} onPress={locate} />
        <Button icon={Layers} compact accessibilityLabel="Map layers" onPress={openLayers} />
      </>}
      <Button icon={showMap ? List : MapIcon} compact label={showMap ? "Directory" : "Retry map"}
        onPress={showMap ? () => setMode("directory") : retry} disabled={offline} />
    </View>
    {showMap ? <View style={[s.screen, { marginBottom: bottom }]}>
      <WebView ref={web} source={source} style={s.screen} containerStyle={s.screen}
        onShouldStartLoadWithRequest={allowed} originWhitelist={["*"]} geolocationEnabled={gps && active}
        onMessage={receive} onError={fail} onHttpError={fail} onRenderProcessGone={fail} onContentProcessDidTerminate={fail}
        injectedJavaScriptBeforeContentLoaded={mapTheme} injectedJavaScript={mapBridge} />
      {!ready && <View style={m.loading}><Text style={s.body}>Opening MapsNIT…</Text><Button label="Use offline directory" onPress={() => setMode("directory")} /></View>}
    </View> : <FlashList data={directory} renderItem={render} keyExtractor={keyId} ItemSeparatorComponent={gap}
      contentContainerStyle={{ paddingBottom: bottom, paddingHorizontal: p.lg }}
      ListHeaderComponent={<Text style={m.status}>{offline ? "Offline · Saved on this phone" : mode === "error" ? "Map unavailable · Showing saved venues" : "Landmarks and upcoming events"}</Text>} />}
    <Sheet ref={sheet} detents={[0.55, 0.9]} scrollableRef={scroll} backgroundColor={c.surface} cornerRadius={radius.xl}>
      <ScrollView ref={scroll} contentContainerStyle={[s.content, s.feed]}>
        {pin ? <Place item={pin} slots={data.schedule} now={now} close={close} /> : <>
          <Text style={s.heading}>Map layers</Text>
          <View style={s.wrap}>{layerNames.map((label) => <Chip key={label} label={label} active={layers.includes(label)} onChange={toggle} />)}</View>
          <Text style={s.caption}>Filters apply to available MapsNIT markers. Some facilities may have no published pins.</Text>
        </>}
      </ScrollView>
    </Sheet>
  </Page>;
}
const m = StyleSheet.create({
  selected: { borderColor: c.borderViolet },
  loading: { ...StyleSheet.absoluteFill, ...s.center, backgroundColor: c.bgBase, gap: p.lg },
  header: { ...s.row, padding: p.md },
  status: { ...s.caption, paddingVertical: p.md },
});
