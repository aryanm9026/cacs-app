import { useCallback, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { Page } from "@/components/TopBar";
import { Chips, Empty } from "@/components/UI";
import { SearchBar } from "@/components/SearchBar";
import { EventRow } from "@/components/EventCard";
import { useFestival } from "@/services/queries";
import { useFestivalSearch } from "@/services/search";
import { filters, filterEvents } from "@/services/planner";
import { spacing } from "@/theme/tokens";
import { styles as s } from "@/theme/styles";
import { keyboard, useBottom, useNow } from "@/lib/ui";

const render = ({ item }) => <EventRow slug={item.slug} title={item.name} items={item.items}
  landscape={item.slug !== "flagship" && item.slug !== "pro-nights"} />;
const key = (item) => item.slug;
const gap = () => <View style={s.sectionGap} />;
const empty = <Empty>No events match. Try a different day or filter.</Empty>;

export default function Events() {
  const { data } = useFestival();
  const search = useFestivalSearch(data);
  const [query, setQuery] = useState("");
  const [selected, set] = useState([]);
  const now = useNow(30_000, selected.includes("Live Now"));
  const bottom = useBottom();
  const toggle = useCallback((key) => set((prev) => prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]), []);
  const sections = useMemo(() => {
    const rows = filterEvents(search.events(query), selected, now);
    return data.categories.map((cat) => ({ ...cat, items: rows.filter((item) => item.category === cat.slug) }))
      .filter((cat) => cat.items.length);
  }, [data, search, query, selected, now]);
  return <Page>
    <View style={s.stack}>
      <View style={[s.stack, s.inset]}>
        <Text style={s.display}>Events</Text>
        <SearchBar placeholder="Search events, clubs, venues" value={query} onChangeText={setQuery} />
      </View>
      <Chips options={data.confirmed ? filters : filters.filter((key) => key !== "Live Now" && key !== "Free")} value={selected} onChange={toggle} />
      <View style={s.hairline} />
    </View>
    <FlashList data={sections} renderItem={render} keyExtractor={key} ItemSeparatorComponent={gap}
      ListEmptyComponent={empty} contentContainerStyle={{ paddingBottom: bottom, paddingTop: spacing.lg }} {...keyboard} />
  </Page>;
}
