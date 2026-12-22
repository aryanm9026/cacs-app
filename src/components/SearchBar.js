import { memo, useCallback } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Search, X } from "lucide-react-native";
import { styles as s } from "@/theme/styles";
import { colors as c, radius, spacing as p } from "@/theme/tokens";

export const SearchBar = memo(function SearchBar({ value, onChangeText, placeholder, onSubmitEditing }) {
  const clear = useCallback(() => onChangeText(""), [onChangeText]);
  return <View style={styles.bar}>
    <Search color={c.muted} size={19} />
    <TextInput accessibilityLabel={placeholder} style={[s.flex, s.body]} placeholder={placeholder} placeholderTextColor={c.muted}
      value={value} onChangeText={onChangeText} autoCorrect={false} autoCapitalize="none"
      returnKeyType="search" onSubmitEditing={onSubmitEditing} selectionColor={c.accentPrimary} />
    {!!value && <Pressable onPress={clear} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search"><X size={18} color={c.muted} /></Pressable>}
  </View>;
});
const styles = StyleSheet.create({
  bar: { ...s.panel, ...s.row, paddingHorizontal: p.lg, minHeight: p.hero, borderRadius: radius.lg },
});
