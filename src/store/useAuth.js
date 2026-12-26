import { useEffect } from "react";
import { create } from "zustand";
import { requireOptionalNativeModule } from "expo";
import { authApi, AuthError, authMessage, invalidResponse, requestNewCode } from "../services/auth.js";
import { googleLogin } from "../services/google.js";

const key = "blitz.auth.v1";
const secureStore = requireOptionalNativeModule("ExpoSecureStore") ? require("expo-secure-store") : null;

const nonempty = (value) => typeof value === "string" && value.trim().length > 0;
const validTokens = (data) => nonempty(data?.id_token) && nonempty(data?.refresh_token);

function profile({ user }) {
  if (user?.email_verified !== true || ![user.uid, user.blitz_id, user.email].every(nonempty) ||
      (user.name != null && typeof user.name !== "string")) throw invalidResponse();
  return user;
}

// The profile stays in memory. Keep the token pair together through rotation.
async function saveTokens(store, data) {
  if (!validTokens(data)) throw invalidResponse();
  const { id_token, refresh_token } = data;
  try {
    await store.setItemAsync(key, JSON.stringify({ id_token, refresh_token }), {
      keychainAccessible: store.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  } catch {
    throw new AuthError("STORAGE", "Couldn’t save the session securely. Please try again.");
  }
}

async function readProfile(store, tokens) {
  try {
    return profile(await authApi.me(tokens.id_token));
  } catch (error) {
    if (error.status !== 401) throw error;
  }
  const next = await authApi.refresh(tokens.refresh_token);
  await saveTokens(store, next);
  return profile(await authApi.me(next.id_token));
}

export function createAuthStore(store) {
  return create((set, get) => {
    async function logout(message = "") {
      set({ busy: true, user: null, error: "" });
      try {
        await store.deleteItemAsync(key);
        set({ status: "guest", error: message });
      } catch {
        set({ status: "retry", error: "Couldn’t delete the saved session. Try signing out again." });
      } finally {
        set({ busy: false });
      }
    }

    async function loadProfile() {
      if (!store || get().busy) return;
      set({ busy: true, error: "" });
      try {
        const value = await store.getItemAsync(key);
        if (value === null) {
          set({ status: "guest", user: null });
          return;
        }
        let tokens;
        try { tokens = JSON.parse(value); } catch { /* Discard damaged sessions below. */ }
        if (!validTokens(tokens)) return await logout("Please sign in again.");
        const user = await readProfile(store, tokens);
        set({ status: "signedIn", user });
      } catch (error) {
        if (error.status === 401 || error.code === "INVALID_REFRESH_TOKEN" || error.code === "EMAIL_NOT_VERIFIED") {
          return await logout("Your session expired. Please sign in again.");
        }
        // Keep the saved session on timeouts, rate limits and server errors.
        set({ status: "retry", user: null, error: authMessage(error) });
      } finally {
        set({ busy: false });
      }
    }

    async function authenticate(request, unverifiedEmail) {
      if (get().status !== "guest" || get().busy) return;
      set({ busy: true, error: "" });
      try {
        const data = await request();
        if (data === null) return; // Google account picker dismissed.
        const user = profile(data);
        await saveTokens(store, data);
        set({ status: "signedIn", user });
      } catch (error) {
        if (!unverifiedEmail || error.code !== "EMAIL_NOT_VERIFIED") throw error;
        return { verify: true, ...await requestNewCode(unverifiedEmail) };
      } finally {
        set({ busy: false });
      }
    }

    function signIn(email, password, otp) {
      if (otp !== undefined) return authenticate(() => authApi.verify(email, password, otp));
      return authenticate(() => authApi.login(email, password), email);
    }

    return {
      status: store ? "initial" : "unavailable", busy: false, user: null, error: "",
      signInWithGoogle: (client, config) => authenticate(() => googleLogin(client, config)),
      loadProfile, signIn, signOut: () => !get().busy && logout(),
    };
  });
}

const useSession = createAuthStore(secureStore);

export function useAuth() {
  const session = useSession();
  useEffect(() => {
    const { status, loadProfile } = useSession.getState();
    if (status === "initial" || status === "signedIn") loadProfile();
  }, []);
  return session;
}
