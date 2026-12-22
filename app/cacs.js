import { styles as s } from "@/theme/styles";
import { Text } from "react-native";
import { Heading, Screen } from "@/components/Screen";

export default function Cacs() {
  return (
    <Screen title="CACS">
      <Heading>Creative Arts &amp; Cultural Society</Heading>
      <Text style={s.body}>
        The Creative Arts &amp; Cultural Society looks after cultural life at MNIT Jaipur and brings Blitzschlag to
        life each year. Official committee details and members will appear here once provided.
      </Text>
      <Heading>Cultural activities</Heading>
      <Text style={s.body}>Music, dance, fashion and dramatics</Text>
    </Screen>
  );
}
