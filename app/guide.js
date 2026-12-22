import { Linking, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/UI";
import { styles as s } from "@/theme/styles";
import { useFestival } from "@/services/queries";

const guide = {
  Sponsors: "The 2027 partner list has yet to be announced. Check the festival website for updates.",
  Merch: "Merchandise and pickup details have yet to be announced.",
  "Food stalls": "See the Food Stalls layer on the campus map for published locations.",
  "Emergency contacts": "Festival emergency numbers have not been confirmed. For on-campus assistance, contact the nearest campus security officer or festival volunteer.",
};

export default function Guide() {
  const { topic } = useLocalSearchParams();
  const { data } = useFestival();
  const router = useRouter();
  return <Screen title={topic ?? "Festival guide"}>
    <Text style={s.body}>{guide[topic] ?? data.faqs.find((item) => item.id === "help").answer}</Text>
    {topic === "Food stalls" ? <Button label="Show food stalls" onPress={() => router.push({ pathname: "/map", params: { layer: "Food Stalls" } })} />
      : topic === "Merch" || topic === "Sponsors" ? <Button label="Festival website" onPress={() => Linking.openURL("https://blitzschlag.co.in/")} />
      : <Button label="Connect" onPress={() => router.push({ pathname: "/connect" })} />}
  </Screen>;
}
