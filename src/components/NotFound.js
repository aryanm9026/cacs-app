import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { colors, fonts } from "@/theme";

export function NotFoundView() {
  const router = useRouter();
  return (
    <View style={styles.root}>
      <Text style={styles.big}>404</Text>
      <Text style={styles.title}>Page not found</Text>
      <Text style={styles.text}>The page you're looking for doesn't exist or has been moved.</Text>
      <Pressable style={styles.btn} onPress={() => router.replace("/")}>
        <Text style={styles.btnText}>Go home</Text>
      </Pressable>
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
  big: { fontFamily: fonts.display, fontSize: 72, color: colors.foreground },
  title: { fontFamily: fonts.display, fontSize: 20, marginTop: 16, color: colors.foreground },
  text: {
    fontFamily: fonts.regular,
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
    maxWidth: 448,
    color: colors.mutedForeground,
  },
  btn: { marginTop: 24, borderRadius: 6, backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 8 },
  btnText: { fontFamily: fonts.medium, fontSize: 14, color: colors.primaryForeground },
});
