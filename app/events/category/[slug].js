import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import { LayoutGrid, List } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Page } from "@/components/TopBar";
import { NotFoundView } from "@/components/NotFound";
import { EventCard } from "@/components/EventCard";
import { Button, Chips } from "@/components/UI";
import { useFestival } from "@/services/queries";
import { sorts, sortEvents } from "@/services/planner";
import { styles as s } from "@/theme/styles";
import { spacing as p } from "@/theme/tokens";
import { keyId } from "@/lib/ui";

const gridCard = ({ item }) => <EventCard item={item} variant="grid" />;
const listCard = ({ item }) => <EventCard item={item} variant="list" />;
const gap = () => <View style={s.spacer} />;

export default function Category() {
  const { slug } = useLocalSearchParams();
  const { data, refetch, isRefetching } = useFestival();
  const { bottom } = useSafeAreaInsets();
  const [sort, setSort] = useState("Time");
  const [grid, setGrid] = useState(true);
  const category = data.categories.find((cat) => cat.slug === slug);
  const items = useMemo(() => sortEvents(data.events.filter((row) => row.category === slug), sort), [data, slug, sort]);
  if (!category) return <NotFoundView />;
  return <Page back>
    <View style={s.content}>
      <View style={s.between}>
        <Text style={s.display}>{category.name}</Text>
        <Button icon={grid ? List : LayoutGrid} accessibilityLabel={grid ? "List view" : "Grid view"} onPress={() => setGrid(!grid)} />
      </View>
      <Chips inset={false} options={data.confirmed ? sorts : sorts.filter((key) => key !== "Prize Pool")} value={sort} onChange={setSort} />
    </View>
    <FlashList key={grid ? "grid" : "list"} numColumns={grid ? 2 : 1} data={items} keyExtractor={keyId}
      contentContainerStyle={{ paddingHorizontal: p.lg, paddingBottom: bottom + p.lg }} ItemSeparatorComponent={grid ? undefined : gap}
      refreshing={isRefetching} onRefresh={refetch} renderItem={grid ? gridCard : listCard} />
  </Page>;
}
