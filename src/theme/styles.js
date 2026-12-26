import { StyleSheet } from "react-native";
import { colors as c, fonts, fontSize as f, hairline, radius as r, spacing as p } from "./tokens.js";

const numeric = { fontVariant: ["tabular-nums"] };
const text = { fontFamily: fonts.body, color: c.textPrimary, ...numeric };
const title = { ...text, fontFamily: fonts.display, letterSpacing: -0.6 };
const outline = { borderColor: c.borderSubtle, borderWidth: hairline };
const card = { ...outline, backgroundColor: c.surface, borderRadius: r.lg };
export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.bgBase },
  flex: { flex: 1 },
  spacer: { height: p.md },
  sectionGap: { height: p.xxl },
  row: { flexDirection: "row", alignItems: "center", gap: p.sm },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: p.sm },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: p.sm },
  center: { alignItems: "center", justifyContent: "center" },
  stack: { gap: p.md },
  tight: { gap: p.xs },
  inset: { paddingHorizontal: p.xl },
  content: { paddingHorizontal: p.xl, gap: p.lg, paddingBottom: p.section },
  feed: { gap: p.xxl, paddingTop: p.md },
  outline,
  panel: card,
  card: { ...card, padding: p.lg, gap: p.sm },
  hairline: { borderBottomWidth: hairline, borderColor: c.borderSubtle },
  dock: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: c.bgBase, padding: p.md, borderTopWidth: hairline, borderColor: c.borderSubtle },
  artworkPlaceholder: { backgroundColor: c.dusk, alignItems: "center", justifyContent: "center" },
  display: { ...title, fontSize: f.display, letterSpacing: -1.4 },
  hero: { ...title, fontSize: f.hero, letterSpacing: -2 },
  heading: { ...title, fontSize: f.heading },
  title: { ...title, fontSize: f.title },
  body: { ...text, fontSize: f.body, lineHeight: p.xxl },
  label: { ...text, fontFamily: fonts.bold, fontSize: f.label },
  caption: { ...text, color: c.muted, fontSize: f.caption, lineHeight: 18 },
  kicker: { ...text, fontSize: f.micro, fontFamily: fonts.bold, textTransform: "uppercase", letterSpacing: 1.6, color: c.muted },
  link: { ...text, fontSize: f.label, fontFamily: fonts.bold, color: c.lavender },
  muted: { color: c.muted },
  jade: { color: c.accentSecondary },
  gold: { color: c.highlight },
  violet: { color: c.lavender },
  numeric,
  countdown: { ...title, color: c.accentSecondary, fontSize: f.heading },
});

export const avatarStyles = StyleSheet.create({
  image: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 8,
  },
  placeholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 8,
    backgroundColor: "#E5E7EB", // Light gray (adjust to match your theme)
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: 24,
    fontWeight: "600",
    color: "#374151",
  },
});