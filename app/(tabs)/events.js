import { useState } from "react";
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Search } from "lucide-react-native";

import { Chip, EventCard, PageHeader } from "@/components/fest";
import { categories, events } from "@/lib/festival";
import { colors, fonts, radius } from "@/theme";

export default function Events() {
  const { category = "" } = useLocalSearchParams();
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const [q, setQ] = useState("");
  const list = events.filter(
    (e) => (!category || e.category === category) && (e.name + e.tagline).toLowerCase().includes(q.toLowerCase()),
  );

  const header = (
    <View style={{ marginBottom: 24 }}>
      <View style={styles.search}>
        <Search size={16} color={colors.mutedForeground} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search events"
          placeholderTextColor={colors.mutedForeground}
          accessibilityLabel="Search events"
          style={styles.input}
        />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={{ marginTop: 16, marginHorizontal: -20 }}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {["", ...categories].map((c) => (
          <Chip
            key={c || "all"}
            label={c || "All"}
            active={category === c}
            onPress={() => router.setParams({ category: c })}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <PageHeader title="Events" subtitle="Highlights from past editions · previews" />
      <FlatList
        data={list}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => <EventCard event={item} wide />}
        ItemSeparatorComponent={() => <View style={{ height: 20 }} />}
        ListHeaderComponent={header}
        ListEmptyComponent={<Text style={styles.empty}>No events match your search.</Text>}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 150 + bottom }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: radius.r2xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.foreground, paddingVertical: 8 },
  empty: {
    borderRadius: radius.r2xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 32,
    textAlign: "center",
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.mutedForeground,
    overflow: "hidden",
  },
});
