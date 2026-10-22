import { ScrollView, View } from "react-native";
import { Bell } from "lucide-react-native";
import { ComingSoon, PageHeader } from "@/components/fest";
import { colors } from "@/theme";

export default function Notifications() {
  return (
    <View style={{ flex: 1 }}>
      <PageHeader title="Notifications" back />
      <ScrollView>
        <ComingSoon
          icon={<Bell size={28} color={colors.foreground} />}
          title="Stay tuned"
          text="Announcements and event reminders will appear here as soon as the event starts."
        />
      </ScrollView>
    </View>
  );
}
