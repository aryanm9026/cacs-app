import { styles as s } from "@/theme/styles";
import { Accordion } from "@/components/UI";
import { useFestival } from "@/services/queries";
import { Linking, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Action, Heading, Screen } from "@/components/Screen";

const links = [
  { label: "Instagram", url: "https://www.instagram.com/blitz.mnit/" },
  { label: "YouTube", url: "https://www.youtube.com/@blitzschlagmnit3592" },
  { label: "Official website", url: "https://blitzschlag.co.in/" },
  { label: "Privacy Policy", url: "https://aryanm9026.github.io/blitz-app-privacy/" },
];

export default function Connect() {
  const router = useRouter();
  const { data } = useFestival();
  const { fromProfile } = useLocalSearchParams();
  return (
    <Screen title="Connect">
      {links.map(({ label, url }) => (
        <Action key={label} onPress={() => Linking.openURL(url)}>{label}</Action>
      ))}
      <Heading>FAQs</Heading>
      {data.faqs.map((item) => <Accordion key={item.id} title={item.question}><Text style={s.body}>{item.answer}</Text></Accordion>)}
      <Heading>Contact</Heading>
      <Text selectable style={s.body}>aryanmishra010@gmail.com</Text>
      <Action onPress={() => router.push({ pathname: "/cacs", params: { fromProfile } })}>Creative Arts &amp; Cultural Society</Action>
    </Screen>
  );
}
