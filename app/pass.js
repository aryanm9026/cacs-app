import { useEffect } from "react";
import { Linking, Platform, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import * as Brightness from "expo-brightness";
import QRCode from "react-native-qrcode-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/UI";
import { styles as s } from "@/theme/styles";
import { colors as c, spacing as p, radius } from "@/theme/tokens";
import { useAppStore } from "@/store/useAppStore";
import { useActive, useBack } from "@/lib/ui";

export default function Pass() {
  const pass = useAppStore((state) => state.pass);
  const active = useActive();
  const back = useBack();
  const { width, height } = useWindowDimensions();
  useEffect(() => {
    if (!active || !pass?.qr) return;
    let cancelled = false;
    let restore;
    async function brighten() {
      const previous = await Brightness.getBrightnessAsync();
      const system = Platform.OS === "android" && await Brightness.isUsingSystemBrightnessAsync();
      if (cancelled) return;
      restore = () => system ? Brightness.restoreSystemBrightnessAsync() : Brightness.setBrightnessAsync(previous);
      await Brightness.setBrightnessAsync(1);
    }
    const ready = brighten().catch(() => {});
    return () => { cancelled = true; ready.then(() => restore?.()).catch(() => {}); };
  }, [pass, active]);
  return <SafeAreaView style={[s.screen, s.center, s.content]}>
    <Text style={[s.kicker, s.jade]}>Blitzschlag ’27   /   MNIT Jaipur</Text>
    <Text style={s.heading}>{pass ? "Your pass" : "Festival passes"}</Text>
    {!pass && <>
      <Text style={s.body}>Visit the festival website for pass availability, prices and entry requirements.</Text>
      <Button primary label="Festival website" onPress={() => Linking.openURL("https://blitzschlag.co.in/")} />
    </>}
    {!!pass?.qr && <View style={v.qr}>
      <QRCode value={pass.qr} size={Math.min(width - 100, height * 0.46, 360)} quietZone={p.lg}
        backgroundColor={c.paper} color={c.bgBase} />
    </View>}
    <Button label="Close pass" onPress={back} />
  </SafeAreaView>;
}
const v = StyleSheet.create({
  qr: { backgroundColor: c.paper, padding: p.lg, borderRadius: radius.lg, borderWidth: p.xs, borderColor: c.accentSecondary },
});
