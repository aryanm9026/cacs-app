import { ScrollView, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Page } from "./TopBar";
import { Button, Chips } from "./UI";
import { styles as s } from "@/theme/styles";
import { spacing } from "@/theme/tokens";
import { keyboard } from "@/lib/ui";

export function Screen({ title, children }) {
  const { bottom } = useSafeAreaInsets();
  return <Page back>
    <ScrollView automaticallyAdjustKeyboardInsets contentContainerStyle={[s.content, { paddingBottom: bottom + spacing.section }]} {...keyboard}>
      <Text accessibilityRole="header" style={s.display}>{title}</Text>
      {children}
    </ScrollView>
  </Page>;
}
export function Heading({ children }) {
  return <Text accessibilityRole="header" style={s.title}>{children}</Text>;
}
export function Action({ children, onPress }) {
  return <Button label={children} onPress={onPress} />;
}
export function Filters(props) {
  return <Chips {...props} inset={false} />;
}
