import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { authApi } from "../src/services/auth.js";

mock.module("expo", { namedExports: { requireOptionalNativeModule: () => null } });
const { createAuthStore } = await import("../src/store/useAuth.js");

const email = "test@example.com";
const password = "example password";
const user = { uid: "u1", name: "Test", email, email_verified: true, blitz_id: "BLZ1234567" };
const tokens = { id_token: "first", refresh_token: "renew" };
const signedIn = { ...tokens, user, expires_in: 3600 };
const expired = [401, { error: { code: "INVALID_TOKEN", message: "Expired" } }];

function replies(t, ...responses) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const { signal, body, ...request } = options;
    calls.push({ path: new URL(url).pathname, ...request, body: body && JSON.parse(body) });
    const response = responses.shift();
    if (response instanceof Error) throw response;
    const [status, data] = response;
    return Response.json(data, { status });
  });
  return calls;
}

function vault(value = null) {
  return {
    value,
    async getItemAsync() { return this.value; },
    async setItemAsync(key, data) { this.value = data; },
    async deleteItemAsync() { this.value = null; },
  };
}

function googleClient(result) {
  return {
    configure: mock.fn(), checkPlayServices: mock.fn(), signOut: mock.fn(),
    presentExplicitSignIn: mock.fn(async () => result),
  };
}

test("Google uses only the ID token, then saves and restores the Blitz session", async (t) => {
  const account = { ...user, auth_method: "gauth" };
  const calls = replies(t, [200, { ...signedIn, user: account }], [200, { user: account }]);
  const client = googleClient({ type: "success", data: { idToken: "google", accessToken: "unused" } });
  const disk = vault();
  const session = createAuthStore(disk).getState;
  await session().loadProfile();
  const config = { webClientId: "web", iosClientId: "ios" };
  await Promise.all([session().signInWithGoogle(client, config), session().signInWithGoogle(client, config)]);
  assert.deepEqual(client.configure.mock.calls[0].arguments, [config]);
  assert.equal(client.presentExplicitSignIn.mock.callCount(), 1);
  assert.equal(client.signOut.mock.callCount(), 1);
  assert.deepEqual(calls, [{
    path: "/api/auth/google", method: "POST", headers: { "Content-Type": "application/json" },
    body: { credential: "google" },
  }]);
  assert.deepEqual(JSON.parse(disk.value), tokens);
  assert.deepEqual(session().user, account);
  const restored = createAuthStore(disk).getState;
  await restored().loadProfile();
  assert.equal(calls[1].headers.Authorization, "Bearer first");
  assert.equal(restored().user.auth_method, "gauth");
  await restored().signOut();
  assert.equal(disk.value, null);
});

test("Google dismissal, unavailable Play services and missing credentials never call Blitz", async (t) => {
  const calls = replies(t);
  const session = createAuthStore(vault()).getState;
  await session().loadProfile();
  await session().signInWithGoogle(googleClient({ type: "cancelled" }));
  const client = googleClient({ type: "success", data: { accessToken: "not an ID token" } });
  await assert.rejects(session().signInWithGoogle(client), { code: "GOOGLE_TOKEN_MISSING" });
  client.checkPlayServices = async () => { throw { code: "PLAY_SERVICES_NOT_AVAILABLE" }; };
  await assert.rejects(session().signInWithGoogle(client), { code: "PLAY_SERVICES_NOT_AVAILABLE" });
  assert.equal(calls.length, 0);
  assert.equal(session().status, "guest");
  assert.equal(session().busy, false);
});

test("rejected Google credentials never trigger refresh or email verification", async (t) => {
  const calls = replies(t, [401, { error: { code: "INVALID_GOOGLE_TOKEN", message: "Try again" } }]);
  const client = googleClient({ type: "success", data: { idToken: "rejected" } });
  const disk = vault();
  const session = createAuthStore(disk).getState;
  await session().loadProfile();
  await assert.rejects(session().signInWithGoogle(client), { code: "INVALID_GOOGLE_TOKEN", message: "Try again" });
  assert.equal(calls.length, 1);
  assert.equal(client.signOut.mock.callCount(), 1);
  assert.equal(session().status, "guest");
  assert.equal(disk.value, null);
});

test("signup, code verification, local logout and reset use only the documented fields", async (t) => {
  const calls = replies(t, [201, { message: "Sent", email }], [200, signedIn], [200, { message: "Check email" }]);
  const disk = vault();
  const session = createAuthStore(disk).getState;
  await session().loadProfile();
  await authApi.signup(user.name, email, password);
  assert.equal(disk.value, null);
  await session().signIn(email, password, "048213");
  assert.deepEqual(session().user, user);
  assert.deepEqual(JSON.parse(disk.value), tokens);
  await session().signOut();
  assert.equal(disk.value, null);
  assert.equal(session().user, null);
  await authApi.forgotPassword(email);
  const post = (path, body) => ({
    path: "/api/auth/" + path, method: "POST", headers: { "Content-Type": "application/json" }, body,
  });
  assert.deepEqual(calls, [
    post("signup", { name: user.name, email, password }),
    post("verify-otp", { email, password, otp: "048213" }),
    post("forgot-password", { email }),
  ]);
});

test("unverified login requests a new code once and supports an existing code during cooldown", async (t) => {
  const calls = replies(t,
    [403, { error: { code: "EMAIL_NOT_VERIFIED", message: "Verify" } }],
    [429, { error: { code: "OTP_COOLDOWN", message: "Wait" } }],
    [400, { error: { code: "OTP_INVALID", message: "Incorrect code" } }],
    [200, signedIn]);
  const session = createAuthStore(vault()).getState;
  await session().loadProfile();
  assert.deepEqual(await session().signIn(email, password), { verify: true, error: "Wait", cooldown: true });
  assert.equal(calls[1].path, "/api/auth/resend-otp");
  assert.deepEqual(calls[1].body, { email });
  await assert.rejects(session().signIn(email, password, "010101"), { code: "OTP_INVALID", message: "Incorrect code" });
  assert.equal(session().status, "guest");
  await session().signIn(email, password, "000012");
  assert.equal(session().status, "signedIn");
  assert.equal(calls.length, 4);
});

test("login errors never trigger renewal, and malformed sign-ins never save a session", async (t) => {
  const calls = replies(t,
    [401, { error: { code: "INVALID_CREDENTIALS", message: "Wrong password" } }],
    [200, { user }], [200, { ...signedIn, user: { ...user, email_verified: false } }], [200, signedIn]);
  const disk = vault();
  const session = createAuthStore(disk).getState;
  await session().loadProfile();
  const login = () => session().signIn(email, password);
  await assert.rejects(login(), { code: "INVALID_CREDENTIALS" });
  await assert.rejects(login(), { code: "BAD_RESPONSE" });
  await assert.rejects(login(), { code: "BAD_RESPONSE" });
  assert.equal(disk.value, null);
  await login();
  assert.equal(session().user.blitz_id, user.blitz_id);
  assert.equal(calls.length, 4);
  assert.ok(calls.every((call) => call.path === "/api/auth/login"));
});

test("concurrent restores renew only once, rotate both tokens and retry with the new bearer", async (t) => {
  const rotated = { id_token: "second", refresh_token: "next" };
  const calls = replies(t, expired, [200, rotated], [200, { user }]);
  const disk = vault(JSON.stringify(tokens));
  const session = createAuthStore(disk).getState;
  await Promise.all([session().loadProfile(), session().loadProfile()]);
  assert.deepEqual(session().user, user);
  assert.deepEqual(JSON.parse(disk.value), rotated);
  assert.deepEqual(calls.map((c) => c.path), ["/api/auth/me", "/api/auth/refresh", "/api/auth/me"]);
  assert.deepEqual(calls[0], {
    path: "/api/auth/me", method: "GET", headers: { Authorization: "Bearer first" }, body: undefined,
  });
  assert.deepEqual(calls[1].body, { refresh_token: "renew" });
  assert.equal(calls[2].headers.Authorization, "Bearer second");
});

test("invalid refresh tokens and a second 401 end the session without looping", async (t) => {
  const calls = replies(t, expired, [401, { error: { code: "INVALID_REFRESH_TOKEN" } }], expired, [200, tokens], expired);
  for (let i = 0; i < 2; i++) {
    const disk = vault(JSON.stringify(tokens));
    const session = createAuthStore(disk).getState;
    await session().loadProfile();
    assert.equal(session().status, "guest");
    assert.equal(disk.value, null);
  }
  assert.equal(calls.length, 5);
});

test("network and rate-limit errors preserve tokens and allow a later retry", async (t) => {
  replies(t, new Error("Offline"), expired, [429, { error: { code: "RATE_LIMITED", message: "Wait" } }], [200, { user }]);
  const disk = vault(JSON.stringify(tokens));
  const session = createAuthStore(disk).getState;
  await session().loadProfile();
  assert.equal(session().status, "retry");
  await session().loadProfile();
  assert.equal(session().error, "Wait");
  assert.deepEqual(JSON.parse(disk.value), tokens);
  await session().loadProfile();
  assert.equal(session().status, "signedIn");
});

test("missing SecureStore and corrupted credentials do not send requests", async (t) => {
  const calls = replies(t);
  assert.equal(createAuthStore(null).getState().status, "unavailable");
  const disk = vault("{");
  const session = createAuthStore(disk).getState;
  await session().loadProfile();
  assert.equal(disk.value, null);
  assert.equal(session().status, "guest");
  assert.equal(calls.length, 0);
});

test("a secure storage failure cannot silently report sign-in or sign-out success", async (t) => {
  replies(t, [200, signedIn], [200, signedIn]);
  const disk = vault();
  const session = createAuthStore(disk).getState;
  await session().loadProfile();
  const fail = async () => { throw new Error("Locked"); };
  const save = t.mock.method(disk, "setItemAsync", fail);
  await assert.rejects(session().signIn(email, password), { code: "STORAGE" });
  assert.equal(session().user, null);
  assert.equal(session().status, "guest");
  save.mock.restore();
  await session().signIn(email, password);
  const remove = t.mock.method(disk, "deleteItemAsync", fail);
  await session().signOut();
  assert.equal(session().user, null);
  assert.equal(session().status, "retry");
  assert.match(session().error, /signing out again/);
  remove.mock.restore();
  await session().signOut();
  assert.equal(session().status, "guest");
  assert.equal(disk.value, null);
});
