import { Tabs } from "expo-router";
import { TabBar } from "@/components/TabBar";
import { colors } from "@/theme";

// "events" is a tab route (keeps its filter state) but is not shown in the bar,
// matching the web BottomNav (Gallery, Past Events, Home, CACS, Connect).
export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="events" />
      <Tabs.Screen name="gallery" />
      <Tabs.Screen name="past-events" />
      <Tabs.Screen name="cacs" />
      <Tabs.Screen name="connect" />
    </Tabs>
  );
}
