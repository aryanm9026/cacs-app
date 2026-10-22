// Converted from oklch() tokens in the web styles.css (sRGB hex).
export const colors = {
  background: "#0b080e",
  foreground: "#faf4ec",
  card: "#1c1522",
  cardGlass: "rgba(28,21,34,0.95)",
  primary: "#bc6cc1",
  primaryForeground: "#fefbf8",
  magenta: "#d771a4",
  secondary: "#2a1f30",
  muted: "#251e2b",
  mutedForeground: "#b6adbd",
  accent: "#412942",
  scrim: "#09060c",
  destructive: "#e85854",
  border: "rgba(255,255,255,0.10)",
  input: "rgba(255,255,255,0.12)",
  white: "#ffffff",
  pink300: "#f9a8d4",
};

// Tailwind radius scale with the web's --radius: 1rem override.
export const radius = { lg: 16, xl: 20, r2xl: 24, r3xl: 28, full: 9999 };

export const gradients = {
  accent: [colors.primary, colors.magenta],
  // transparent 30% -> scrim/70% 65% -> scrim 100%
  scrim: ["rgba(9,6,12,0)", "rgba(9,6,12,0.7)", colors.scrim],
  scrimLocations: [0.3, 0.65, 1],
};

export const fonts = {
  display: "JustFontime",
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  extrabold: "PlusJakartaSans_800ExtraBold",
};

// Android shows elevation only (no coloured/blurred box-shadow like web).
export const glow = {
  shadowColor: colors.primary,
  shadowOpacity: 0.35,
  shadowRadius: 20,
  shadowOffset: { width: 0, height: 12 },
  elevation: 12,
};
