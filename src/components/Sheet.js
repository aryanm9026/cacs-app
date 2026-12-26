import { useImperativeHandle, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useReducedMotion } from "react-native-reanimated";
import { getNativeSheet } from "@/lib/runtime.cjs";
import { styles as s } from "@/theme/styles";
import { colors, sizes, spacing } from "@/theme/tokens";

function ModalSheet({ ref, children, backgroundColor, cornerRadius, detents }) {
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const { bottom } = useSafeAreaInsets();
  const dismiss = () => setVisible(false);
  useImperativeHandle(ref, () => ({ present: () => setVisible(true), dismiss }), []);
  return <Modal visible={visible} transparent animationType={reduced ? "none" : "slide"} onRequestClose={dismiss}>
    <View style={m.container}>
      <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} accessible={false} />
      <View style={{
        backgroundColor, borderTopLeftRadius: cornerRadius, borderTopRightRadius: cornerRadius,
        maxHeight: Math.max(...detents) * 100 + "%", paddingBottom: bottom,
      }}>
        <Pressable accessibilityRole="button" onPress={dismiss} style={m.close}>
          <Text style={s.link}>Close</Text>
        </Pressable>
        {children}
      </View>
    </View>
  </Modal>;
}

export const Sheet = getNativeSheet() ?? ModalSheet;

const m = StyleSheet.create({
  container: { flex: 1, justifyContent: "flex-end", backgroundColor: colors.ink },
  close: { alignSelf: "flex-end", justifyContent: "center", minHeight: sizes.hit, paddingHorizontal: spacing.xl },
});
