import { styles as s } from "@/theme/styles";
import { Text, View } from "react-native";
import { Heading, Screen } from "@/components/Screen";
import { events } from "@/lib/festival";

export default function PastEvents() {
  return (
    <Screen title="Past events">
      {events.map((event) => (
        <View key={event.id}>
          <Heading>{event.name} ({event.category})</Heading>
          <Text style={s.body}>{event.description}</Text>
        </View>
      ))}
    </Screen>
  );
}
