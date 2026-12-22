import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { PassVault } from "@/components/PassVault";
import { Vibes } from "@/components/Vibes";
import { Button } from "@/components/UI";
import { useAppStore } from "@/store/useAppStore";
import { styles as s } from "@/theme/styles";

export default function Profile() {
  const router = useRouter();
  const demo = useAppStore((state) => state.pass?.type === "demo");
  const count = useAppStore((state) => new Set([...state.bookmarkedIds, ...state.registeredIds]).size);
  return <Screen title="Your festival">
    <Text style={s.kicker}>Guest   /   MNIT Jaipur</Text>
    <Button primary label={"My schedule · " + count} onPress={() => router.push({ pathname: "/schedule", params: { mine: "yes", request: Date.now() } })} />
    <PassVault />
    {demo && <Button label="Remove demo pass" onPress={() => useAppStore.getState().removeDemoPass()} />}
    <Vibes />
    <View style={s.stack}>
      <Button label="Gallery" onPress={() => router.push({ pathname: "/gallery" })} />
      <Button label="Past events" onPress={() => router.push({ pathname: "/past-events" })} />
      <Button label="CACS" onPress={() => router.push({ pathname: "/cacs" })} />
      <Button label="Connect & helpdesk" onPress={() => router.push({ pathname: "/connect" })} />
    </View>
  </Screen>;
}
