import { Caveat_700Bold } from "@expo-google-fonts/caveat";
import { Fraunces_400Regular, Fraunces_400Regular_Italic, Fraunces_600SemiBold } from "@expo-google-fonts/fraunces";
import { Inter_400Regular, Inter_600SemiBold } from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider, focusManager } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppState } from "react-native";
import { ApiError } from "../lib/api";
import { C, F } from "../lib/theme";

void SplashScreen.preventAutoHideAsync();

const client = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // a 4xx will not get better by asking again
      retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status < 500),
    },
  },
});

export default function RootLayout() {
  const [loaded, error] = useFonts({ Caveat_700Bold, Fraunces_400Regular, Fraunces_400Regular_Italic, Fraunces_600SemiBold, Inter_400Regular, Inter_600SemiBold });
  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync();
  }, [loaded, error]);

  // refresh what is on screen when the app comes back to the front
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => focusManager.setFocused(state === "active"));
    return () => sub.remove();
  }, []);

  if (!loaded && !error) return null;
  const sheet = { presentation: "formSheet" as const, sheetGrabberVisible: true, sheetAllowedDetents: [0.6, 1] };
  return (
    <QueryClientProvider client={client}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: C.paper },
          headerStyle: { backgroundColor: C.paper },
          headerTintColor: C.ink,
          headerTitleStyle: { fontFamily: F.journal, fontSize: 18 },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="cafe/[id]" options={{ title: "" }} />
        <Stack.Screen name="list/[id]" options={{ title: "" }} />
        <Stack.Screen name="sign-in" options={{ presentation: "modal", title: "" }} />
        <Stack.Screen name="new-list" options={{ ...sheet, title: "new list" }} />
        <Stack.Screen name="save-to/[cafeId]" options={{ ...sheet, title: "add to a list" }} />
        <Stack.Screen name="review/[cafeId]" options={{ presentation: "modal", title: "your review" }} />
      </Stack>
    </QueryClientProvider>
  );
}
