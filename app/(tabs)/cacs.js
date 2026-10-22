import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FestImage, PageHeader, ScrimFade, s } from "@/components/fest";
import { photos } from "@/lib/festival";
import { colors, fonts, radius } from "@/theme";

const areas = [
  { title: "Music", photo: photos.band },
  { title: "Dance", photo: photos.dance },
  { title: "Fashion", photo: photos.fashion },
  { title: "Dramatics", photo: photos.drama },
];

export default function Cacs() {
  const { width } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const half = (width - 40 - 12) / 2;
  return (
    <View style={{ flex: 1 }}>
      <PageHeader title="CACS" subtitle="Creative Arts & Cultural Society" back />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 150 + bottom }}
        showsVerticalScrollIndicator={false}
      >
        <FestImage photo={photos.day} style={{ aspectRatio: 16 / 9, borderRadius: radius.r3xl }} />
        <Text style={[s.h2, { marginTop: 24 }]}>About the committee</Text>
        <Text style={styles.p}>
          The Creative Arts & Cultural Society looks after cultural life at MNIT Jaipur and brings Blitzschlag to life each
          year. Official committee details and members will appear here once provided.
        </Text>
        <Text style={[s.h2, { marginTop: 32 }]}>Cultural activities</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 16 }}>
          {areas.map((a) => (
            <View key={a.title} style={{ width: half, borderRadius: radius.r2xl, overflow: "hidden" }}>
              <FestImage photo={a.photo} showBadge={false} style={{ aspectRatio: 1 }} />
              <ScrimFade />
              <Text style={styles.areaTitle}>{a.title}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  p: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, marginTop: 8, color: colors.mutedForeground },
  areaTitle: {
    position: "absolute",
    left: 12,
    bottom: 12,
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.foreground,
  },
});
