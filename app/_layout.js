import { useEffect } from "react";
import { StatusBar, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useReducedMotion } from "react-native-reanimated";
import { QueryClientProvider } from "@tanstack/react-query";
import { DarkTheme, Stack, ThemeProvider, useRouter } from "expo-router";
import { getNotifications } from "@/lib/runtime.cjs";
import { storage } from "@/lib/storage";
import { eventLink } from "@/lib/ui";
import { useFonts } from "expo-font";
import { queryClient } from "@/services/queries";
import { colors as c } from "@/theme/tokens";
import { styles as s } from "@/theme/styles";
import { Button } from "@/components/UI";

export const unstable_settings = { anchor: "(tabs)" };
const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: c.bgBase, card: c.surface, primary: c.accentPrimary } };

export function ErrorBoundary({ retry }) {
  return <View style={[s.screen, s.center, s.content]}><Text style={s.body}>This page didn’t load.</Text><Button onPress={retry} label="Try again" /></View>;
}

export default function RootLayout() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const modal = { presentation: "modal", animation: reduced ? "none" : "slide_from_bottom" };
  const profilePageOptions = ({ route }) => route.params?.fromProfile === "yes" ? modal : { presentation: "card" };
  const [loaded, error] = useFonts({
    SpaceBold: require("@expo-google-fonts/space-grotesk/700Bold/SpaceGrotesk_700Bold.ttf"),
    DMMedium: require("@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf"),
    DMBold: require("@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf"),
  });
  useEffect(() => {
    if (!storage || (!loaded && !error)) return;
    const Notifications = getNotifications();
    if (!Notifications) return;
    function openReminder(response) {
      const eventId = response?.notification?.request?.content?.data?.eventId;
      if (typeof eventId !== "string" || !/^[a-z0-9-]+$/.test(eventId)) return;
      Notifications.clearLastNotificationResponse();
      router.push(eventLink(eventId));
    }
    const subscription = Notifications.addNotificationResponseReceivedListener(openReminder);
    openReminder(Notifications.getLastNotificationResponse());
    return () => subscription.remove();
  }, [loaded, error, router]);
  if (!storage) {
    return <View style={[s.screen, s.center, s.content]}>
      <Text style={s.heading}>Can’t open saved events</Text>
      <Text style={s.body}>Restart Blitzschlag or check for an update. Keep the app installed to protect your saved events.</Text>
    </View>;
  }
  return <GestureHandlerRootView style={s.screen}>
    <StatusBar barStyle="light-content" />
    <ThemeProvider value={theme}>
      <QueryClientProvider client={queryClient}>
        {(loaded || error) && <Stack screenOptions={{ headerShown: false, contentStyle: s.screen, animation: reduced ? "none" : "slide_from_right" }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="pass" options={{ ...modal, presentation: "fullScreenModal" }} />
          <Stack.Screen name="profile" options={modal} />
          <Stack.Screen name="auth" options={modal} />
          <Stack.Screen name="connect" options={profilePageOptions} />
        </Stack>}
      </QueryClientProvider>
    </ThemeProvider>
  </GestureHandlerRootView>;
}
