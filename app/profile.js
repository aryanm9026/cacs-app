import { Text, View, Image } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "@/components/Screen";
import { PassVault } from "@/components/PassVault";
import { Vibes } from "@/components/Vibes";
import { Button } from "@/components/UI";
import { useAppStore } from "@/store/useAppStore";
import { useAuth } from "@/store/useAuth";
import { styles as s, avatarStyles } from "@/theme/styles";
import { CircleCheck, User } from "lucide-react-native";

function Account() {
  const router = useRouter();
  const { user, status, busy, error, loadProfile, signOut } = useAuth();

  if (status === "initial")
    return <Text style={s.caption}>Checking your account…</Text>;
  if (status === "unavailable")
    return (
      <Text style={s.caption}>
        Guest · Update the app to enable secure sign-in.
      </Text>
    );

  return (
    <View style={s.card}>
      {user ? (
        <>
          {/* Avatar / Photo URL */}
          {user.photo_url ? (
            <Image
              source={{ uri: user.photo_url }}
              style={avatarStyles.image}
            />
          ) : (
            <View style={avatarStyles.placeholder}>
              <User size={32} color="#6B7280" />
            </View>
          )}

          {/* Blitz ID & Role */}
          <Text selectable style={[s.kicker, s.jade]}>
            Blitz ID · {user.blitz_id}{" "}
            {user.role && user.role !== "user"
              ? `· ${user.role.toUpperCase()}`
              : ""}
          </Text>

          {/* Name */}
          {!!user.name && <Text style={s.title}>{user.name}</Text>}

          {/* Email & Verification */}
          <Text selectable style={s.body}>
            {user.email}{" "}
            {user.email_verified ? (
              <CircleCheck size={16} color="#008000" />
            ) : (
              "(Unverified)"
            )}
          </Text>

          <Text selectable={!!user.phone_number} style={s.body}>
            {user.phone_number
              ? user.phone_number
              : "Phone number not provided"}
          </Text>

          {user.role == "admin" && (
            <Text style={s.caption}>
              Role: {user.role || "user"} · Signed in via:{" "}
              {user.auth_method || "unknown"}
            </Text>
          )}

          {Array.isArray(user.event_head) && user.event_head.length > 0 && (
            <Text style={s.body}>Event Head: {user.event_head.join(", ")}</Text>
          )}

          {user.role == "admin" && !!user.uid && (
            <Text selectable style={[s.caption, { opacity: 0.6 }]}>
              UID: {user.uid}
            </Text>
          )}
        </>
      ) : (
        <Text style={s.kicker}>
          {status === "retry" ? "Saved account" : "Guest   /   MNIT Jaipur"}
        </Text>
      )}

      {!!error && (
        <Text accessibilityRole="alert" style={[s.body, s.gold]}>
          {error}
        </Text>
      )}

      {status === "guest" ? (
        <View style={s.row}>
          <Button
            style={s.flex}
            label="Sign in"
            onPress={() => router.push("/auth")}
          />
          <Button
            style={s.flex}
            label="Create account"
            onPress={() =>
              router.push({ pathname: "/auth", params: { mode: "signup" } })
            }
          />
        </View>
      ) : (
        <View style={s.row}>
          <Button
            compact
            style={s.flex}
            disabled={busy}
            label={
              busy ? "Please wait…" : user ? "Refresh profile" : "Try again"
            }
            onPress={loadProfile}
          />
          <Button
            compact
            style={s.flex}
            disabled={busy}
            label="Sign out"
            onPress={signOut}
          />
        </View>
      )}
    </View>
  );
}

export default function Profile() {
  const router = useRouter();
  const openPage = (pathname) =>
    router.push({ pathname, params: { fromProfile: "yes" } });
  const count = useAppStore((state) => state.bookmarkedIds.length);
  return (
    <Screen title="Your festival">
      <Account />
      <Button
        primary
        label={"My schedule · " + count}
        onPress={() =>
          router.dismissTo({
            pathname: "/schedule",
            params: { mine: "yes", request: Date.now() },
          })
        }
      />
      <PassVault />
      <Vibes />
      <View style={s.stack}>
        <Button
          label="Connect & helpdesk"
          onPress={() => openPage("/connect")}
        />
      </View>
    </Screen>
  );
}
