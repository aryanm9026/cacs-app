import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from "@expo-google-fonts/plus-jakarta-sans";

import { colors, fonts } from "@/theme";

SplashScreen.preventAutoHideAsync();

export function ErrorBoundary({ error, retry }) {
  const router = useRouter();
  console.error(error);
  return (
    <View style={styles.root}>
      <Text style={styles.title}>This page didn't load</Text>
      <Text style={styles.text}>Something went wrong on our end. You can try again or head back home.</Text>
      <View style={{ flexDirection: "row", gap: 8, marginTop: 24 }}>
        <Pressable style={[styles.btn, { backgroundColor: colors.primary }]} onPress={retry}>
          <Text style={[styles.btnText, { color: colors.primaryForeground }]}>Try again</Text>
        </Pressable>
        <Pressable
          style={[styles.btn, { borderWidth: 1, borderColor: colors.input }]}
          onPress={() => router.replace("/")}
        >
          <Text style={[styles.btnText, { color: colors.foreground }]}>Go home</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    JustFontime: require("../assets/fonts/JustFontime.otf"),
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: colors.background,
  },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.foreground },
  text: { fontFamily: fonts.regular, fontSize: 14, marginTop: 8, textAlign: "center", color: colors.mutedForeground },
  btn: { borderRadius: 6, paddingHorizontal: 16, paddingVertical: 8 },
  btnText: { fontFamily: fonts.medium, fontSize: 14 },
});
