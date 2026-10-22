import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Images, CalendarDays, Palette, MessageCircle } from "lucide-react-native";

import { colors, fonts, glow, radius } from "@/theme";

// Visual order from the web BottomNav: 2 left, raised Home in the centre column, 2 right.
const items = [
  { name: "gallery", label: "Gallery", Icon: Images },
  { name: "past-events", label: "Past Events", Icon: CalendarDays },
  null,
  { name: "cacs", label: "CACS", Icon: Palette },
  { name: "connect", label: "Connect", Icon: MessageCircle },
];

export function TabBar({ state }) {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;

  return (
    <View style={[styles.wrap, { paddingBottom: 16 + bottom }]} pointerEvents="box-none">
      <View style={styles.bar}>
        <Pressable accessibilityLabel="Blitzschlag Home" onPress={() => router.navigate("/")} style={styles.center}>
          <LinearGradient colors={["#7c3aed", "#1e1b4b"]} style={styles.centerFill}>
            <Image
              source={require("../../assets/images/blitz-logo.png")}
              contentFit="contain"
              style={{ width: 56, height: 56 }}
            />
          </LinearGradient>
        </Pressable>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {items.map((it, i) => {
            if (!it) return <View key={i} style={{ flex: 1 }} />;
            const active = current === it.name;
            const color = active ? colors.primary : colors.mutedForeground;
            return (
              <Pressable key={it.name} onPress={() => router.navigate(`/${it.name}`)} style={styles.item}>
                <it.Icon size={20} color={color} />
                <Text numberOfLines={1} style={[styles.label, { color }]}>
                  {it.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 16, alignItems: "center" },
  bar: {
    width: "100%",
    maxWidth: 448,
    borderRadius: radius.r3xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardGlass,
    paddingHorizontal: 8,
    paddingVertical: 12,
    ...glow,
  },
  center: {
    position: "absolute",
    top: -40,
    left: "50%",
    marginLeft: -48,
    zIndex: 20,
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 7,
    borderColor: "#000",
    overflow: "hidden",
    elevation: 16,
  },
  centerFill: { flex: 1, alignItems: "center", justifyContent: "center" },
  item: { flex: 1, alignItems: "center", gap: 4, paddingVertical: 8 },
  label: { fontFamily: fonts.medium, fontSize: 10 },
});
