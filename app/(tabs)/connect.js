import { useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useDerivedValue, withTiming } from "react-native-reanimated";
import { ChevronRight, Globe, Instagram, Linkedin, Mail, Youtube, Lock } from "lucide-react-native";

import { PageHeader, s } from "@/components/fest";
import { colors, fonts, radius } from "@/theme";

// URLs come from .env (see .env.example). Empty = placeholder, as on web.
const socials = [
  { label: "Instagram", Icon: Instagram, url: process.env.EXPO_PUBLIC_INSTAGRAM_URL ?? "" },
  { label: "YouTube", Icon: Youtube, url: process.env.EXPO_PUBLIC_YOUTUBE_URL ?? "" },
  { label: "LinkedIn", Icon: Linkedin, url: process.env.EXPO_PUBLIC_LINKEDIN_URL ?? "" },
  { label: "Official website", Icon: Globe, url: process.env.EXPO_PUBLIC_WEBSITE_URL ?? "" },
  { label: "Privacy Policy", Icon: Lock, url: process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL ?? "" },
];

const faqs = [
  { q: "What is Blitzschlag?", a: "Blitzschlag is the annual cultural festival of MNIT Jaipur." },
  { q: "When is the next edition?", a: "Dates will be shared here once officially announced." },
  {
    q: "How do I register for events?",
    a: "Registration links will appear on each event page once verified links are available.",
  },
];

function Faq({ q, a }) {
  const [open, setOpen] = useState(false);
  const rot = useDerivedValue(() => withTiming(open ? 90 : 0, { duration: 200 }));
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value}deg` }] }));
  return (
    <Pressable onPress={() => setOpen((v) => !v)} style={styles.card}>
      <View style={styles.faqHead}>
        <Text style={styles.faqQ}>{q}</Text>
        <Animated.View style={chevron}>
          <ChevronRight size={16} color={colors.foreground} />
        </Animated.View>
      </View>
      {open && <Text style={styles.faqA}>{a}</Text>}
    </Pressable>
  );
}

export default function Connect() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <PageHeader title="Connect" subtitle="Stay in the loop" />
      <ScrollView contentContainerStyle={{ paddingBottom: 150 + bottom }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 12, paddingHorizontal: 20 }}>
          {socials.map(({ label, Icon, url }) => (
            <Pressable
              key={label}
              disabled={!url}
              onPress={() => Linking.openURL(url)}
              style={[styles.card, { flexDirection: "row", alignItems: "center", gap: 16 }]}
            >
              <View style={styles.socialIcon}>
                <Icon size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.socialLabel}>{label}</Text>
                <Text style={styles.socialUrl}>Click to visit</Text>
              </View>
            </Pressable>
          ))}
        </View>

        <Text style={[s.h2, { marginTop: 40, paddingHorizontal: 20 }]}>FAQs</Text>
        <View style={{ gap: 12, paddingHorizontal: 20, marginTop: 16 }}>
          {faqs.map((f) => (
            <Faq key={f.q} {...f} />
          ))}
        </View>

        <View
          style={[
            styles.card,
            { flexDirection: "row", alignItems: "center", gap: 16, marginHorizontal: 20, marginTop: 32 },
          ]}
        >
          <Mail size={20} color={colors.primary} />
          <Text style={[styles.socialUrl, { flex: 1, fontSize: 14 }]}>
            Contact details:
            <Text style={{ fontFamily: fonts.semibold, color: colors.foreground }}>{"\n"}aryanmishra010@gmail.com</Text>
          </Text>
        </View>
        <Pressable
          onPress={() => router.navigate("/cacs")}
          style={[styles.card, styles.faqHead, { marginHorizontal: 20, marginTop: 12 }]}
        >
          <Text style={styles.faqQ}>Creative Arts & Cultural Society</Text>
          <ChevronRight size={16} color={colors.foreground} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.r2xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 16,
  },
  socialIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.xl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
  },
  socialLabel: { fontFamily: fonts.semibold, fontSize: 16, color: colors.foreground },
  socialUrl: { fontFamily: fonts.regular, fontSize: 12, color: colors.mutedForeground },
  faqHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  faqQ: { fontFamily: fonts.medium, fontSize: 16, color: colors.foreground, flexShrink: 1 },
  faqA: { fontFamily: fonts.regular, fontSize: 14, marginTop: 8, color: colors.mutedForeground },
});
