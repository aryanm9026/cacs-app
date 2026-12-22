import { Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { styles as s } from "@/theme/styles";

export default function Clue() {
  return <Screen title="The first turn">
    <Text style={[s.kicker, s.gold]}>Maze of Mystique   /   Clue 01</Text>
    <View style={s.card}>
      <Text style={s.heading}>I have rows but no roof. I echo a thousand voices and face a single stage.</Text>
      <Text style={[s.body, s.jade]}>Which three letters mark me on the map?</Text>
    </View>
  </Screen>;
}
