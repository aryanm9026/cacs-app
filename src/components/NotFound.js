import { styles as s } from "@/theme/styles";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import { Action, Screen } from "@/components/Screen";

export function NotFoundView() {
  const router = useRouter();
  return (
    <Screen title="Page not found">
      <Text style={s.body}>The page you're looking for doesn't exist or has been moved.</Text>
      <Action onPress={() => router.replace("/")}>Go home</Action>
    </Screen>
  );
}
