import { styles as s } from "@/theme/styles";
import { useState } from "react";
import { Linking, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Action, Heading, Screen } from "@/components/Screen";

const links = [
  { label: "Instagram", url: "https://www.instagram.com/blitz.mnit/" },
  { label: "YouTube", url: "https://www.youtube.com/@blitzschlagmnit3592" },
  { label: "Official website", url: "https://blitzschlag.co.in/" },
  { label: "Privacy Policy", url: "https://aryanm9026.github.io/blitz-app-privacy/" },
];

const faqs = [
  { q: "What is Blitzschlag?", a: "Blitzschlag is the annual cultural festival of MNIT Jaipur." },
  { q: "When is the next edition?", a: "Dates will be shared here once officially announced." },
  {
    q: "How do I register for events?",
    a: "Registration links will appear on each event page once verified links are available.",
  },
];

function Faq({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Action accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)}>{q}</Action>
      {open && <Text style={s.body}>{a}</Text>}
    </View>
  );
}

export default function Connect() {
  const router = useRouter();
  return (
    <Screen title="Connect">
      {links.map(({ label, url }) => (
        <Action key={label} onPress={() => Linking.openURL(url)}>{label}</Action>
      ))}
      <Heading>FAQs</Heading>
      {faqs.map((faq) => <Faq key={faq.q} {...faq} />)}
      <Heading>Contact</Heading>
      <Text selectable style={s.body}>aryanmishra010@gmail.com</Text>
      <Action onPress={() => router.push({ pathname: "/cacs" })}>Creative Arts &amp; Cultural Society</Action>
    </Screen>
  );
}
