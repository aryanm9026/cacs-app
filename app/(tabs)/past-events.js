import { FlatList, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FestImage, GradientText, PageHeader, Rise } from "@/components/fest";
import { events } from "@/lib/festival";
import { colors, fonts, radius } from "@/theme";

export default function PastEvents() {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <PageHeader title="Past events" subtitle="Signature experiences from previous editions" back />
      <FlatList
        data={events}
        keyExtractor={(e) => e.id}
        ItemSeparatorComponent={() => <View style={{ height: 32 }} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 150 + bottom }}
        renderItem={({ item: e, index: i }) => (
          <Rise>
            <FestImage photo={e.photo} style={{ aspectRatio: 16 / 10, borderRadius: radius.r3xl }} />
            <View style={{ flexDirection: "row", gap: 16, marginTop: 16 }}>
              <View>
                <GradientText style={styles.num}>{String(i + 1).padStart(2, "0")}</GradientText>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cat}>{e.category}</Text>
                <Text style={styles.name}>{e.name}</Text>
                <Text style={styles.desc}>{e.description}</Text>
              </View>
            </View>
          </Rise>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  num: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36 },
  cat: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: colors.primary,
  },
  name: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32, color: colors.foreground },
  desc: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, marginTop: 4, color: colors.mutedForeground },
});
