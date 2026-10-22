import { ScrollView, View } from "react-native";
import { User } from "lucide-react-native";
import { ComingSoon, PageHeader } from "@/components/fest";
import { colors } from "@/theme";

export default function Profile() {
  return (
    <View style={{ flex: 1 }}>
      <PageHeader title="Profile" back />
      <ScrollView>
        <ComingSoon
          icon={<User size={28} color={colors.foreground} />}
          title="Your festival pass"
          text="Sign-in, saved events and your festival schedule will live here as soon as the fest starts."
        />
      </ScrollView>
    </View>
  );
}
