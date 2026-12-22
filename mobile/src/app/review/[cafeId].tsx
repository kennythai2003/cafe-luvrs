import { Stack, router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { Button, Chip, Field, T, TextButton } from "../../components/ui";
import { useAccount, useAccountActions } from "../../lib/account";
import { useCafe } from "../../lib/api";
import { C } from "../../lib/theme";
import type { Review } from "../../lib/types";

const MIN = 20;
const VIBES = ["cozy", "sunny", "quiet", "lively", "hidden gem", "date spot", "laptop-friendly", "dog friendly", "pastry first", "worth the line"];

export default function ReviewScreen() {
  const { cafeId } = useLocalSearchParams<{ cafeId: string }>();
  const { data: cafe } = useCafe(cafeId);
  const { data: me } = useAccount();
  const { saveReview, deleteReview } = useAccountActions();
  // what was there when the screen opened: a background refresh must not change it mid-edit
  const [existing] = useState(() => me?.reviews.find((r) => r.cafeId === cafeId));
  const [drink, setDrink] = useState(existing?.favoriteDrink ?? "");
  const [text, setText] = useState(existing?.text ?? "");
  const [tip, setTip] = useState(existing?.recommendation ?? "");
  const [rating, setRating] = useState<Review["rating"]>(existing?.rating);
  const [vibes, setVibes] = useState(existing?.vibes ?? []);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  useEffect(() => () => void (alive.current = false), []);

  const length = text.trim().length;
  const problem = !drink.trim() ? "say what you drank." : length < MIN ? `tell us a little more: at least ${MIN} characters (${length} so far).` : "";

  const post = async () => {
    setTried(true);
    if (problem) return;
    setBusy(true);
    try {
      await saveReview({ cafeId, text: text.trim(), favoriteDrink: drink.trim(), recommendation: tip.trim() || undefined, rating, vibes }, existing);
      router.back();
    } catch {
      // the alert has already said so; keep what they wrote
      if (alive.current) setBusy(false);
    }
  };
  const remove = () =>
    Alert.alert("delete your review?", undefined, [
      { text: "cancel", style: "cancel" },
      {
        text: "delete",
        style: "destructive",
        onPress: () => {
          deleteReview(existing!.id);
          router.back();
        },
      },
    ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={100}>
      <Stack.Screen options={{ headerLeft: () => <TextButton label="cancel" tone={C.muted} onPress={() => router.back()} /> }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 22, paddingBottom: 60 }}>
        <T v="title" accessibilityRole="header">
          {cafe?.name ?? " "}
        </T>
        <Field label="what did you drink?" value={drink} onChangeText={setDrink} placeholder="oat cortado" maxLength={120} />
        <Field label="how was it?" value={text} onChangeText={setText} placeholder="the coffee, the room, who should go" multiline maxLength={1200} />
        <Field label="a tip for the next person (optional)" value={tip} onChangeText={setTip} placeholder="sit by the window" maxLength={300} />
        <View style={{ gap: 8 }}>
          <T v="hand">rating (optional)</T>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <Chip key={n} label={String(n)} on={rating === n} onPress={() => setRating(rating === n ? undefined : n)} />
            ))}
          </View>
        </View>
        <View style={{ gap: 8 }}>
          <T v="hand">the feeling (up to 5)</T>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {[...new Set([...VIBES, ...vibes])].map((v) => (
              <Chip key={v} label={v} on={vibes.includes(v)} onPress={() => setVibes(vibes.includes(v) ? vibes.filter((x) => x !== v) : [...vibes, v].slice(0, 5))} />
            ))}
          </View>
        </View>
        {tried && problem ? (
          <T style={{ color: C.seal }} accessibilityLiveRegion="polite">
            {problem}
          </T>
        ) : null}
        <Button label={existing ? "save changes" : "post review"} busy={busy} onPress={() => void post()} />
        <T v="small" style={{ textAlign: "center" }}>
          reviews are public, with your name on them.
        </T>
        {existing && (
          <View style={{ alignItems: "center" }}>
            <TextButton label="delete review" onPress={remove} />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
