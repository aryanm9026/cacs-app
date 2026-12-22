import { memo, useCallback, useState } from "react";
import { Text, View } from "react-native";
import { vibes } from "@/data/settings";
import { useAppStore } from "@/store/useAppStore";
import { styles as s } from "@/theme/styles";
import { tick } from "@/lib/ui";
import { Chip } from "./UI";

export const Vibes = memo(function Vibes() {
  const current = useAppStore((state) => state.vibes);
  const [picks, set] = useState(current);
  const toggle = useCallback((name) => {
    const next = picks.includes(name) ? picks.filter((v) => v !== name) : [...picks.slice(-2), name];
    tick();
    set(next);
    if (next.length === 3) useAppStore.getState().setVibes(next);
  }, [picks]);
  return <View style={s.card}>
    <View style={s.between}><Text style={s.title}>Pick your vibe</Text><Text style={s.link}>{picks.length} / 3</Text></View>
    <Text style={s.caption}>{picks.length === 3 ? "Saved on this phone" : "Choose three interests for your recommendations."}</Text>
    <View style={s.wrap}>{vibes.map((name) => <Chip key={name} label={name} active={picks.includes(name)} onChange={toggle} />)}</View>
  </View>;
});
