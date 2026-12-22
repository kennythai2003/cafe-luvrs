import { Stack, router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Linking, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CafeArt, SaveButton } from "../../components/cafes";
import { ReviewCard, Stamps } from "../../components/reviews";
import { Button, Empty, Failed, Loading, T } from "../../components/ui";
import { useAccount, useAccountActions } from "../../lib/account";
import { ApiError, useCafe, useCafeReviews } from "../../lib/api";
import { addressOf, kindOf, plural } from "../../lib/format";
import { C } from "../../lib/theme";
import type { ApiCafe } from "../../lib/types";

const directions = (c: ApiCafe) => {
  const q = encodeURIComponent(`${c.name}, ${addressOf(c)}`);
  return Platform.OS === "ios" ? `https://maps.apple.com/?q=${q}&ll=${c.lat},${c.lng}` : `https://www.google.com/maps/search/?api=1&query=${q}`;
};

/** the most mentioned first */
const tally = (words: string[]) => {
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).map(([w]) => w);
};

function InfoRow({ ios, android, children, url }: { ios: "map" | "globe" | "phone"; android: "map" | "language" | "call"; children: ReactNode; url: string }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(url)} style={({ pressed }) => [styles.info, pressed && { opacity: 0.6 }]}>
      <SymbolView name={{ ios, android, web: android }} size={18} tintColor={C.seal} />
      <View style={{ flex: 1 }}>{children}</View>
    </Pressable>
  );
}

export default function Cafe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { data: cafe, isPending, error, refetch } = useCafe(id);
  const { data: reviews = [] } = useCafeReviews(id);
  const { data: me } = useAccount();
  const { signedIn } = useAccountActions();

  if (isPending) return <Loading />;
  if (error instanceof ApiError && error.status < 500) return <Empty title="no cafe here" body="it may have closed, or the link is wrong." />;
  if (!cafe) return <Failed retry={() => void refetch()} />;

  const mine = reviews.find((r) => r.userId === me?.user.id);
  const drinks = tally(reviews.map((r) => r.favoriteDrink)).slice(0, 3);
  const vibes = tally(reviews.flatMap((r) => r.vibes)).slice(0, 6);
  const website = cafe.website && /^https?:/i.test(cafe.website) ? cafe.website : undefined;

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ headerRight: () => <SaveButton cafeId={cafe.id} name={cafe.name} /> }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <CafeArt cafe={cafe} fit="contain" style={{ width: "100%", height: 210 }} />
        <View style={{ padding: 20, gap: 4 }}>
          <T v="title" accessibilityRole="header">
            {cafe.name}
          </T>
          <T v="italic" style={{ fontSize: 18, lineHeight: 24 }}>
            {kindOf(cafe)}
          </T>
        </View>

        <View style={styles.card}>
          <InfoRow ios="map" android="map" url={directions(cafe)}>
            <T>{addressOf(cafe)}</T>
            <T v="small">get directions</T>
          </InfoRow>
          {website && (
            <InfoRow ios="globe" android="language" url={website}>
              <T numberOfLines={1}>{website.replace(/^https?:\/\/(www\.)?/i, "").replace(/[/?].*$/, "")}</T>
            </InfoRow>
          )}
          {cafe.phone && (
            <InfoRow ios="phone" android="call" url={`tel:${cafe.phone}`}>
              <T>{cafe.phone}</T>
            </InfoRow>
          )}
        </View>

        {reviews.length > 0 && (
          <View style={{ padding: 20, paddingBottom: 0, gap: 18 }}>
            <View>
              <T v="hand">people drink</T>
              {drinks.map((d) => (
                <T key={d} v="italic" style={{ fontSize: 18, lineHeight: 26, color: C.ink }}>
                  {d}
                </T>
              ))}
            </View>
            {vibes.length > 0 && (
              <View style={{ gap: 8 }}>
                <T v="hand">the feeling</T>
                <Stamps words={vibes} />
              </View>
            )}
          </View>
        )}

        <T v="heading" style={{ paddingHorizontal: 20, paddingTop: 28 }} accessibilityRole="header">
          {reviews.length ? plural(reviews.length, "review") : "no reviews yet"}
        </T>
        {!reviews.length && <T style={{ paddingHorizontal: 20, paddingTop: 4 }}>been here? be the first to say what to order.</T>}
        {reviews.map((r) => (
          <ReviewCard key={r.id} review={r} author={r.author} title={r === mine ? "you" : r.author.name} mine={r === mine} />
        ))}
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button tone="line" label="add to list" style={{ flex: 1 }} onPress={() => signedIn(() => router.push({ pathname: "/save-to/[cafeId]", params: { cafeId: cafe.id } }))} />
        <Button label={mine ? "edit review" : "review"} style={{ flex: 1 }} onPress={() => signedIn(() => router.push({ pathname: "/review/[cafeId]", params: { cafeId: cafe.id } }))} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 20, borderRadius: 16, backgroundColor: C.paperHi, borderWidth: 1, borderColor: C.rule, paddingHorizontal: 16, paddingVertical: 4 },
  info: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 50, paddingVertical: 8 },
  bar: { flexDirection: "row", gap: 10, paddingHorizontal: 20, paddingTop: 12, backgroundColor: C.paperHi, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.rule2 },
});
