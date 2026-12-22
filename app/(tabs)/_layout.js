import { Tabs } from "expo-router/js-tabs";
import { TabBar, TabTargets } from "@/components/TabBar";

export const unstable_settings = { anchor: "index" };

export default function TabsLayout() {
  return <TabTargets>
    <Tabs backBehavior="history" activityEnabled tabBar={TabBar} screenOptions={{ headerShown: false, animation: "none" }}>
      <Tabs.Screen name="championship" options={{ title: "Championship" }} />
      <Tabs.Screen name="events" options={{ title: "Events" }} />
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="map" options={{ title: "Map" }} />
      <Tabs.Screen name="schedule" options={{ title: "Schedule" }} />
    </Tabs>
  </TabTargets>;
}
