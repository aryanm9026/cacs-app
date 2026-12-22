import { memo, useCallback, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useRouter } from "expo-router";
import { useFestival } from "@/services/queries";
import { useAppStore } from "@/store/useAppStore";
import { styles as s } from "@/theme/styles";
import { colors as c, radius } from "@/theme/tokens";
import { eventLink, time } from "@/lib/ui";
import { Chips, Empty, Pulse } from "./UI";

const filters = ["Urgent", "Pro-Night", "Saved Events"];
export const Notice = memo(function Notice({ item, close }) {
  const router = useRouter();
  const unread = useAppStore((state) => !state.readAnnouncementIds.includes(item.id));
  const open = useCallback(async () => {
    useAppStore.getState().markAnnouncementRead(item.id);
    if (item.eventId) {
      await close?.();
      router.push(eventLink(item.eventId));
    }
  }, [item, close, router]);
  return <Pressable onPress={open} accessibilityRole="button" style={s.card}>
    <View style={s.row}>
      {unread && <Pulse />}<Text style={[s.label, s.flex]}>{item.title}</Text><Text style={s.caption}>{time(item.publishedAt)}</Text>
    </View>
    <Text style={s.caption}>{item.body}</Text>
  </Pressable>;
});

export function Inbox({ close }) {
  const { data } = useFestival();
  const [filter, set] = useState(filters[0]);
  const bookmarks = useAppStore((state) => state.bookmarkedIds);
  const registered = useAppStore((state) => state.registeredIds);
  const items = useMemo(() => data.announcements.filter((a) => {
    if (filter === "Urgent") return a.type === "urgent";
    if (filter === "Pro-Night") return a.type === "pro-nights";
    return bookmarks.includes(a.eventId) || registered.includes(a.eventId);
  }), [filter, bookmarks, registered, data]);
  return <View style={s.stack}>
    <Chips options={filters} value={filter} onChange={set} inset={false} />
    {items.map((item) => <Notice key={item.id} item={item} close={close} />)}
    {!items.length && <Empty>No updates for your saved events.</Empty>}
  </View>;
}

export function NotificationSheet({ ref }) {
  const scroll = useRef(null);
  const close = useCallback(() => ref.current?.dismiss(), [ref]);
  return <TrueSheet ref={ref} detents={[0.62, 0.9]} cornerRadius={radius.xl} backgroundColor={c.surface} scrollableRef={scroll}>
    <ScrollView ref={scroll} contentContainerStyle={[s.content, s.feed]}>
      <Text style={s.heading}>Notifications</Text>
      <Inbox close={close} />
    </ScrollView>
  </TrueSheet>;
}
