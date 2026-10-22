import { useMemo, useState } from "react";
import {
  FlatList,
  Image as RNImage,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X } from "lucide-react-native";

import { Chip, FestImage, PageHeader, Rise } from "@/components/fest";
import { gallery, galleryFilters } from "@/lib/festival";
import { colors, fonts, radius } from "@/theme";

// Mirrors the web CSS grid: featured items span both columns, others pair up.
function toRows(list) {
  const rows = [];
  let pend = [];
  list.forEach((item, idx) => {
    if (item.featured) {
      if (pend.length) {
        rows.push(pend);
        pend = [];
      }
      rows.push([{ item, idx }]);
    } else {
      pend.push({ item, idx });
      if (pend.length === 2) {
        rows.push(pend);
        pend = [];
      }
    }
  });
  if (pend.length) rows.push(pend);
  return rows;
}

export default function Gallery() {
  const { width } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(null);
  const list = useMemo(() => gallery.filter((g) => filter === "All" || g.tags.includes(filter)), [filter]);
  const rows = useMemo(() => toRows(list), [list]);
  const full = width - 40;
  const half = (full - 12) / 2;
  const current = open !== null ? list[open] : undefined;
  const lbW = Math.min(448, width - 32);
  const asset = current ? RNImage.resolveAssetSource(current.photo.src) : undefined;

  return (
    <View style={{ flex: 1 }}>
      <PageHeader title="Gallery" subtitle="Preview images — real festival photos coming soon" />
      <FlatList
        data={rows}
        keyExtractor={(r) => String(r[0].idx)}
        ListHeaderComponent={
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 20 }}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          >
            {galleryFilters.map((f) => (
              <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />
            ))}
          </ScrollView>
        }
        ListEmptyComponent={<Text style={styles.empty}>No photos in this category yet.</Text>}
        renderItem={({ item: row }) => (
          <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: 20, marginBottom: 12 }}>
            {row.map(({ item, idx }) => (
              <Rise key={idx} style={{ width: item.featured ? full : half }}>
                <Pressable accessibilityLabel={`Open ${item.photo.alt}`} onPress={() => setOpen(idx)}>
                  <FestImage
                    photo={item.photo}
                    style={{ borderRadius: radius.r2xl, aspectRatio: item.featured ? 16 / 10 : 3 / 4 }}
                  />
                </Pressable>
              </Rise>
            ))}
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 150 + bottom }}
      />

      {/* Lightbox: backdrop tap or Android back button closes it. */}
      <Modal
        visible={!!current}
        transparent
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setOpen(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(null)}>
          <Pressable accessibilityLabel="Close" onPress={() => setOpen(null)} style={styles.close}>
            <X size={20} color={colors.foreground} />
          </Pressable>
          {current && asset && (
            <Pressable onPress={() => {}} style={{ width: lbW }}>
              <Image
                source={current.photo.src}
                contentFit="cover"
                style={{ width: lbW, aspectRatio: (asset.width ?? 1) / (asset.height ?? 1), borderRadius: radius.r2xl }}
              />
              <Text style={styles.caption}>
                {current.photo.alt}
                {current.photo.preview ? " · Preview image" : ""}
              </Text>
            </Pressable>
          )}
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    marginHorizontal: 20,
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
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(9,6,12,0.95)",
  },
  close: {
    position: "absolute",
    right: 16,
    top: 48,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    zIndex: 2,
  },
  caption: {
    marginTop: 12,
    textAlign: "center",
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.mutedForeground,
  },
});
