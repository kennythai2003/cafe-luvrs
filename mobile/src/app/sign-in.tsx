import { useQueryClient } from "@tanstack/react-query";
import { Stack, router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { Button, Cup, Field, T, TextButton } from "../components/ui";
import { auth, explain } from "../lib/auth";
import { CAN_USE_GOOGLE } from "../lib/config";
import { C } from "../lib/theme";

type Result = { error: { code?: string; status?: number } | null };

export default function SignIn() {
  const client = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"email" | "google">();
  const [problem, setProblem] = useState("");

  const run = async (how: "email" | "google", work: () => Promise<Result>) => {
    setBusy(how);
    setProblem("");
    try {
      const { error } = await work();
      if (error) return setProblem(explain(error));
      // closing google's page is not an error, but there is no session either
      if (how === "google" && !(await auth.getSession()).data) return;
      await client.invalidateQueries({ queryKey: ["me"] });
      router.back();
    } catch {
      setProblem(explain({}));
    } finally {
      setBusy(undefined);
    }
  };
  const submit = () => {
    if (creating && !name.trim()) return setProblem("add your name, so people know whose reviews they are.");
    if (!email.trim() || !password) return setProblem("fill in your email and password.");
    void run("email", () => (creating ? auth.signUp.email({ name: name.trim(), email: email.trim(), password }) : auth.signIn.email({ email: email.trim(), password })));
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={100}>
      <Stack.Screen options={{ headerLeft: () => <TextButton label="not now" tone={C.muted} onPress={() => router.back()} /> }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, gap: 16, paddingBottom: 60 }}>
        <View style={{ alignItems: "center", gap: 2 }}>
          <Cup width={130} />
          <T v="title" accessibilityRole="header">
            {creating ? "start a journal" : "welcome back"}
          </T>
          <T v="hand">your cafes, lists and reviews</T>
        </View>
        {CAN_USE_GOOGLE && <Button tone="line" label="continue with google" busy={busy === "google"} disabled={Boolean(busy)} onPress={() => void run("google", () => auth.signIn.social({ provider: "google", callbackURL: "/" }))} />}
        {creating && <Field label="your name" value={name} onChangeText={setName} maxLength={60} autoComplete="name" textContentType="name" />}
        <Field label="email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="username" />
        <Field
          label="password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          maxLength={128}
          autoComplete={creating ? "new-password" : "current-password"}
          textContentType={creating ? "newPassword" : "password"}
          hint={creating ? "at least 8 characters" : undefined}
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        {problem ? (
          <T style={{ color: C.seal }} accessibilityLiveRegion="polite">
            {problem}
          </T>
        ) : null}
        <Button label={creating ? "create account" : "sign in"} busy={busy === "email"} disabled={Boolean(busy)} onPress={submit} />
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 8 }}>
          <T v="small" style={{ fontSize: 15, lineHeight: 20 }}>
            {creating ? "already have an account?" : "new here?"}
          </T>
          <TextButton
            label={creating ? "sign in" : "create an account"}
            onPress={() => {
              setCreating(!creating);
              setProblem("");
            }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
