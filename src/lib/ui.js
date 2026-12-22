import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { useIsFocused, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { sizes, spacing } from "../theme/tokens.js";
import { timeZone } from "../data/schedule.js";

export const keyId = (item) => item.id;
export const tabPath = (name) => name === "index" ? "/" : "/" + name;
export const tick = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
export const eventLink = (id) => ({ pathname: "/events/[id]", params: { id } });
export const mapLink = (venueId, venueName) => ({
  pathname: "/map", params: { venueId, venueName, autoRoute: true, requestId: String(Date.now()) },
});
export const keyboard = { keyboardShouldPersistTaps: "handled", keyboardDismissMode: "on-drag" };
const timeFormat = new Intl.DateTimeFormat("en-IN", { timeZone, hour: "numeric", minute: "2-digit", hour12: true });
const dateFormat = new Intl.DateTimeFormat("en-IN", { timeZone, weekday: "short", day: "numeric", month: "short" });
export const time = (ms) => timeFormat.format(ms).toUpperCase();
export const date = (ms) => dateFormat.format(ms);
export const money = (n) => "₹" + n.toLocaleString("en-IN");

export function useBack() {
  const router = useRouter();
  return useCallback(() => router.canGoBack() ? router.back() : router.replace({ pathname: "/" }), [router]);
}

export function useBottom() {
  const { bottom } = useSafeAreaInsets();
  return Math.max(bottom, spacing.md) + sizes.tabs + spacing.xl;
}

export function useActive() {
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState === "active");
  useEffect(() => {
    setActive(AppState.currentState === "active");
    const sub = AppState.addEventListener("change", (value) => setActive(value === "active"));
    return () => sub.remove();
  }, []);
  return focused && active;
}

export function useNow(period = 30_000, enabled = true) {
  const active = useActive();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active || !enabled) return;
    const update = () => setNow(Date.now());
    update();
    const timer = setInterval(update, period);
    return () => clearInterval(timer);
  }, [active, enabled, period]);
  return now;
}
