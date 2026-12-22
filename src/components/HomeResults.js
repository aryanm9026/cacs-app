import { memo, useCallback } from "react";
import { Pressable, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { Accordion, Empty } from "./UI";
import { Notice } from "./NotificationSheet";
import { EventCard } from "./EventCard";
import { keyboard, mapLink } from "@/lib/ui";
import { styles as s } from "@/theme/styles";

const Venue = memo(function Venue({ item, close }) {
  const router = useRouter();
  const open = useCallback(() => {
    close("");
    router.push(mapLink(item.id, item.name));
  }, [close, router, item]);
  return <Pressable style={s.card} onPress={open}><Text style={s.label}>{item.name}</Text><Text style={s.caption}>{item.landmark}</Text></Pressable>;
});
const Row = memo(function Row({ row, close }) {
  const { group, item } = row;
  if (!item) return <Text style={s.kicker}>{group}</Text>;
  if (group === "events") return <EventCard item={item} variant="list" />;
  if (group === "announcements") return <Notice item={item} />;
  if (group === "faqs") return <Accordion key={item.id} title={item.question}><Text style={s.body}>{item.answer}</Text></Accordion>;
  return <Venue item={item} close={close} />;
});
const key = (row) => row.group + "-" + (row.item?.id ?? "header");
const gap = () => <View style={s.spacer} />;
const type = (row) => row.item ? row.group : "header";
export function HomeResults({ groups, close, bottom }) {
  const render = useCallback(({ item }) => <Row row={item} close={close} />, [close]);
  const rows = groups.flatMap(({ group, items }) => [{ group }, ...items.map((item) => ({ group, item }))]);
  return <FlashList data={rows} keyExtractor={key} renderItem={render} getItemType={type} ItemSeparatorComponent={gap}
    contentContainerStyle={[s.inset, { paddingBottom: bottom }]} ListEmptyComponent={<Empty>No matches found.</Empty>} {...keyboard} />;
}
