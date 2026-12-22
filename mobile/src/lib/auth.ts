import { expoClient } from "@better-auth/expo/client";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";
import { API_URL } from "./config";

// keeps the session in the ios keychain / android keystore
export const auth = createAuthClient({
  baseURL: API_URL,
  plugins: [expoClient({ scheme: "cafeluvrs", storagePrefix: "cafeluvrs", storage: SecureStore })],
});

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "that email and password don’t match. try again, or create an account.",
  USER_ALREADY_EXISTS: "there’s already an account with that email. sign in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "there’s already an account with that email. sign in instead.",
  PASSWORD_TOO_SHORT: "use at least 8 characters for your password.",
  INVALID_EMAIL: "that doesn’t look like an email address.",
};
export const explain = (error: { code?: string; status?: number }) =>
  MESSAGES[error.code ?? ""] ?? (error.status ? "that didn’t work. please try again." : "can’t reach cafe luvrs. check your connection and try again.");
