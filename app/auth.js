import { useEffect, useRef, useState } from "react";
import { Keyboard, StyleSheet, Text, TextInput, View } from "react-native";
import Constants from "expo-constants";
import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/UI";
import { useNow } from "@/lib/ui";
import { getGoogleSignIn } from "@/lib/runtime.cjs";
import { authApi, authMessage, requestNewCode } from "@/services/auth";
import { useAuth } from "@/store/useAuth";
import { styles as s } from "@/theme/styles";
import { colors as c, spacing } from "@/theme/tokens";

const titles = { login: "Sign in", signup: "Create account", verify: "Check your email", reset: "Reset password" };
const actions = { login: "Sign in", signup: "Send code", verify: "Verify code", reset: "Send reset link" };

function Field({ label, children, ...props }) {
  return <View style={s.tight}>
    <Text style={s.label}>{label}</Text>
    <View style={[s.panel, s.row, styles.field]}>
      <TextInput style={[s.flex, s.body, styles.input]} accessibilityLabel={label}
        selectionColor={c.lavender} autoCorrect={false} autoCapitalize="none" {...props} />
      {children}
    </View>
  </View>;
}

function Resend({ availableAt, disabled, onPress }) {
  const now = useNow(1000);
  const seconds = Math.max(0, Math.ceil((availableAt - now) / 1000));
  return <Button disabled={disabled || seconds > 0} onPress={onPress}
    label={seconds ? "Resend code in " + seconds + "s" : "Resend code"} />;
}

function AuthForm({ initialStep, signIn, signInWithGoogle, busy }) {
  const [google] = useState(getGoogleSignIn);
  const GoogleButton = google?.GoogleSignInButton;
  const [step, setStep] = useState(initialStep);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [otp, setOtp] = useState("");
  const [availableAt, setAvailableAt] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const disabled = pending || busy;
  const address = email.trim().toLowerCase();
  const verify = step === "verify";
  const signup = step === "signup";
  const reset = step === "reset";

  function changeStep(next, message = "") {
    setError("");
    setNotice(message);
    setOtp("");
    setVisible(false);
    if (next !== "verify") setPassword("");
    setStep(next);
  }

  function showVerification({ message, error, cooldown }) {
    changeStep("verify", message);
    if (error) setError(error);
    setAvailableAt(cooldown ? Date.now() + 60000 : 0);
  }

  async function submit(action = "email") {
    if (submitting.current || disabled) return;
    Keyboard.dismiss();
    setError("");
    setNotice("");
    if (action === "email") {
      if (signup && !name.trim()) return setError("Enter your name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setError("Enter a valid email address.");
      if (!reset && !password) return setError("Enter your password.");
      if (signup && password.length < 8) return setError("Use at least 8 characters for your password.");
      if (verify && !/^\d{6}$/.test(otp)) return setError("Enter the six-digit code.");
    }
    submitting.current = true;
    setPending(true);
    try {
      if (action === "google") {
        await signInWithGoogle(google.GoogleOneTapSignIn, Constants.expoConfig.extra.googleSignIn);
      } else if (action === "resend") {
        showVerification(await requestNewCode(address));
      } else if (reset) {
        await authApi.forgotPassword(address);
        changeStep("login", "If there’s an account for this email, you’ll receive a password reset link.");
      } else if (signup) {
        const result = await authApi.signup(name.trim(), address, password);
        showVerification({ message: result.message, cooldown: true });
      } else {
        const result = await signIn(address, password, verify ? otp : undefined);
        if (result?.verify) showVerification(result);
      }
    } catch (failure) {
      if (signup && failure.code === "EMAIL_EXISTS") changeStep("login");
      if (verify && ["OTP_INVALID", "OTP_EXPIRED", "OTP_LOCKED"].includes(failure.code)) setOtp("");
      setError(authMessage(failure));
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return <Screen title={titles[step]}>
    {GoogleButton && !verify && !reset && <View style={[s.center, s.stack]}>
      <GoogleButton size="wide" colorScheme="light" signInBehavior="none"
        style={styles.google} accessibilityLabel="Sign in with Google" accessibilityRole="button"
        disabled={disabled} onPress={() => submit("google")} />
      <Text style={s.caption}>or continue with email</Text>
    </View>}
    {verify ? <>
      <Text style={s.body}>Enter the code sent to {address}. It expires in 10 minutes and allows five attempts.</Text>
      <Field label="Verification code" value={otp} editable={!disabled} keyboardType="number-pad"
        autoComplete="one-time-code" maxLength={6} onChangeText={(value) => setOtp(value.replace(/\D/g, ""))}
        onSubmitEditing={() => submit()} />
    </> : <>
      {signup && <Field label="Full name" autoComplete="name" autoCapitalize="words"
        value={name} onChangeText={setName} editable={!disabled} />}
      {reset && <Text style={s.body}>Enter your email to request a password reset link.</Text>}
      <Field label="Email" autoComplete="email" keyboardType="email-address"
        value={email} onChangeText={setEmail} editable={!disabled} onSubmitEditing={reset ? () => submit() : undefined} />
      {!reset && <Field label={signup ? "Password · at least 8 characters" : "Password"}
        autoComplete={signup ? "new-password" : "current-password"} secureTextEntry={!visible}
        value={password} onChangeText={setPassword} editable={!disabled} onSubmitEditing={() => submit()}>
        <Button icon={visible ? EyeOff : Eye} accessibilityLabel={visible ? "Hide password" : "Show password"}
          onPress={() => setVisible(!visible)} />
      </Field>}
    </>}
    {!!notice && <Text accessibilityLiveRegion="polite" style={[s.body, s.jade]}>{notice}</Text>}
    {!!error && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[s.body, s.gold]}>{error}</Text>}
    <View style={s.stack}>
      <Button primary disabled={disabled} label={disabled ? "Please wait…" : actions[step]} onPress={() => submit()} />
      {verify && <Resend availableAt={availableAt} disabled={disabled} onPress={() => submit("resend")} />}
      {step === "login" && <Button disabled={disabled} label="Forgot password?" onPress={() => changeStep("reset")} />}
      <Button disabled={disabled} label={step === "login" ? "Create account" : "Back to sign in"}
        onPress={() => changeStep(step === "login" ? "signup" : "login")} />
    </View>
  </Screen>;
}

export default function Auth() {
  const { mode } = useLocalSearchParams();
  const initialStep = mode === "signup" ? "signup" : "login";
  const router = useRouter();
  const focused = useIsFocused();
  const { status, signIn, signInWithGoogle, busy } = useAuth();
  useEffect(() => {
    if (focused && !["initial", "guest"].includes(status)) router.dismissTo("/profile");
  }, [focused, status, router]);
  return status === "guest"
    ? <AuthForm key={initialStep} initialStep={initialStep} signIn={signIn} signInWithGoogle={signInWithGoogle} busy={busy} />
    : <Screen title="Your account"><Text style={s.caption}>Opening profile…</Text></Screen>;
}

const styles = StyleSheet.create({
  google: { width: "100%", maxWidth: 360 },
  field: { paddingHorizontal: spacing.md, borderColor: c.borderViolet },
  input: { minHeight: 54 },
});
