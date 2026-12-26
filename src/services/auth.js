const baseURL = "https://asia-south2-psychic-fin-500717-n8.cloudfunctions.net/api/auth";

export class AuthError extends Error {
  constructor(code, message, status) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function authMessage(error) {
  return error instanceof AuthError ? error.message : "Something went wrong. Please try again.";
}

export function invalidResponse() {
  return new AuthError("BAD_RESPONSE", "Blitz sent an incomplete response. Please try again.");
}

async function request(path, options) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(baseURL + path, { ...options, signal: controller.signal });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const { code, message } = data?.error ?? {};
      throw new AuthError(code || "HTTP_ERROR",
        typeof message === "string" && message && code !== "INTERNAL"
          ? message : "Blitz couldn’t complete the request. Please try again.", response.status);
    }
    if (!data || typeof data !== "object") throw invalidResponse();
    return data;
  } catch (error) {
    if (error instanceof AuthError) throw error;
    throw new AuthError("NETWORK", "Can’t reach Blitz. Check your connection and try again.");
  } finally {
    clearTimeout(timeout);
  }
}

function post(path, body) {
  return request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function messageRequest(path, body) {
  const data = await post(path, body);
  if (typeof data.message !== "string" || !data.message) throw invalidResponse();
  return data;
}

export const authApi = {
  signup: (name, email, password) => messageRequest("/signup", { name, email, password }),
  login: (email, password) => post("/login", { email, password }),
  google: (credential) => post("/google", { credential }),
  verify: (email, password, otp) => post("/verify-otp", { email, password, otp }),
  resend: (email) => messageRequest("/resend-otp", { email }),
  forgotPassword: (email) => messageRequest("/forgot-password", { email }),
  refresh: (refresh_token) => post("/refresh", { refresh_token }),
  me: (idToken) => request("/me", {
    method: "GET",
    headers: { Authorization: "Bearer " + idToken },
  }),
};

// Leave verification open if the previous code may still be valid.
export async function requestNewCode(email) {
  try {
    const { message } = await authApi.resend(email);
    return { message, cooldown: true };
  } catch (error) {
    return { error: authMessage(error), cooldown: error.code === "OTP_COOLDOWN" };
  }
}
