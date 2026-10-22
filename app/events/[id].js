import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, ExternalLink, Info } from "lucide-react-native";

import { AccentGradient, FestImage, ScrimFade } from "@/components/fest";
import { NotFoundView } from "@/components/NotFound";
import { events } from "@/lib/festival";
import { colors, fonts, glow, radius } from "@/theme";

export default function EventDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const event = events.find((e) => e.id === id);
  if (!event) return <NotFoundView />;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 + bottom }} showsVerticalScrollIndicator={false}>
      <View>
        <FestImage photo={event.photo} eager style={{ aspectRatio: 4 / 5 }} />
        <ScrimFade />
        <Pressable
          accessibilityLabel="Back to events"
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace({ pathname: "/events", params: { category: "" } })
          }
          style={[styles.back, { top: top + 16 }]}
        >
          <ChevronLeft size={20} color={colors.foreground} />
        </Pressable>
        <View style={styles.heroText}>
          <Text style={styles.cat}>{event.category}</Text>
          <Text style={styles.title}>{event.name}</Text>
          <Text style={styles.tag}>{event.tagline}</Text>
        </View>
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 24, gap: 20 }}>
        <Text style={styles.desc}>{event.description}</Text>
        <View style={styles.info}>
          <Info size={20} color={colors.primary} />
          <Text style={styles.infoText}>
            Past festival highlight. Dates and registration for the upcoming edition haven't been announced here yet.
          </Text>
        </View>
        {event.registrationUrl ? (
          <Pressable onPress={() => Linking.openURL(event.registrationUrl)}>
            <AccentGradient style={styles.register}>
              <Text style={styles.registerText}>Register</Text>
              <ExternalLink size={16} color={colors.foreground} />
            </AccentGradient>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  back: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(9,6,12,0.6)",
  },
  heroText: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingBottom: 24 },
  cat: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    color: colors.primary,
  },
  title: { fontFamily: fonts.display, fontSize: 36, lineHeight: 40, marginTop: 4, color: colors.foreground },
  tag: { fontFamily: fonts.regular, fontSize: 16, color: colors.mutedForeground },
  desc: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, color: colors.mutedForeground },
  info: {
    flexDirection: "row",
    gap: 12,
    borderRadius: radius.r2xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 16,
  },
  infoText: { flex: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.mutedForeground },
  register: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: radius.full,
    paddingVertical: 12,
    ...glow,
  },
  registerText: { fontFamily: fonts.semibold, fontSize: 16, color: colors.foreground },
});
