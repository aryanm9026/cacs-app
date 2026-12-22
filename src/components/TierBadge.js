import { memo } from "react";
import { StyleSheet, Text } from "react-native";
import { styles as s } from "@/theme/styles";
import { colors as c, radius, spacing, tierColors } from "@/theme/tokens";

const variants = StyleSheet.create(Object.fromEntries(Object.entries(tierColors).map(([key, color]) => [
  key, { ...s.kicker, color: color === c.accentPrimary ? c.lavender : color, borderRadius: radius.sm,
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, backgroundColor: c.ink, alignSelf: "flex-start" },
])));
export const TierBadge = memo(function TierBadge({ item }) {
  return <Text style={variants[item.category]}>{item.categoryName}</Text>;
});
