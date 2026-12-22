import { styles as s } from "@/theme/styles";
import { useState } from "react";
import { Image } from "expo-image";
import { transition } from "@/components/EventCard";
import { Modal, Pressable, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Action, Filters, Screen } from "@/components/Screen";
import { gallery, galleryFilters } from "@/lib/festival";

export default function Gallery() {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const photos = gallery.filter((item) => filter === "All" || item.tags.includes(filter));
  const close = () => setSelected(null);

  return (
    <Screen title="Gallery">
      <Filters options={galleryFilters} value={filter} onChange={setFilter} />
      {photos.length === 0 && <Text style={s.body}>No photos in this category yet.</Text>}
      {photos.map(({ photo }) => (
        <Pressable
          key={photo.src}
          accessibilityRole="button"
          accessibilityLabel={`Open ${photo.alt}`}
          onPress={() => setSelected(photo)}
        >
          <Image source={photo.src} contentFit="cover" transition={transition} cachePolicy="memory-disk" recyclingKey={photo.alt} style={{ width: "100%", aspectRatio: 1.6 }} />
          <Text style={s.body}>{photo.alt}</Text>
        </Pressable>
      ))}

      {selected && (
        <Modal animationType="none" onRequestClose={close}>
          <SafeAreaView style={[s.screen, s.content]}>
            <Action onPress={close}>Close</Action>
            <Pressable style={{ flex: 1 }} accessibilityLabel="Close photo" onPress={close}>
              <Image
                source={selected.src}
                contentFit="contain" cachePolicy="memory-disk" transition={transition} recyclingKey={selected.alt}
                style={{ flex: 1, width: "100%" }}
              />
            </Pressable>
            <Text style={s.body}>{selected.alt}</Text>
          </SafeAreaView>
        </Modal>
      )}
    </Screen>
  );
}
