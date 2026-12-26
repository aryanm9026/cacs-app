import { authApi, AuthError } from "./auth.js";

async function chooseAccount(client, config) {
  try {
    client.configure(config);
    await client.checkPlayServices();
    return await client.presentExplicitSignIn();
  } catch (error) {
    if (error.code === "SIGN_IN_CANCELLED") return null;
    const message = {
      PLAY_SERVICES_NOT_AVAILABLE: "Update Google Play services to sign in with Google.",
      DEVELOPER_ERROR: "Google sign-in isn’t configured for this build. You can sign in with email.",
    }[error.code];
    throw new AuthError(error.code || "GOOGLE_SIGN_IN", message || "Google sign-in failed. Please try again.");
  }
}

export async function googleLogin(client, config) {
  const result = await chooseAccount(client, config);
  if (!result || result.type === "cancelled") return null;
  try {
    const credential = result.data?.idToken;
    if (result.type !== "success" || typeof credential !== "string" || !credential.trim()) {
      throw new AuthError("GOOGLE_TOKEN_MISSING", "Google didn’t return an ID token. Please try again.");
    }
    return await authApi.google(credential);
  } finally {
    // Blitz owns the session. Clear the SDK's cached account after the exchange
    // without revoking consent or masking the server response if cleanup fails.
    try { await client.signOut(); } catch { /* The next sign-in always opens the picker. */ }
  }
}
