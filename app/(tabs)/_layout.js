import { Tabs } from "expo-router/js-tabs";
import { Easing } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { TabBar, TabTargets } from "@/components/TabBar";

export const unstable_settings = { anchor: "index" };

const transitionSpec = {
  animation: "timing",
  config: { duration: 230, easing: Easing.out(Easing.cubic) },
};

export default function TabsLayout() {
  const reduced = useReducedMotion();
  return <TabTargets>
    <Tabs backBehavior="initialRoute" activityEnabled tabBar={TabBar} screenOptions={{
      headerShown: false,
      animation: reduced ? "none" : "shift",
      transitionSpec: reduced ? undefined : transitionSpec,
    }}>
      <Tabs.Screen name="championship" options={{ title: "Champions" }} />
      <Tabs.Screen name="events" options={{ title: "Events" }} />
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="map" options={{ title: "Map" }} />
      <Tabs.Screen name="schedule" options={{ title: "Schedule" }} />
    </Tabs>
  </TabTargets>;
}
