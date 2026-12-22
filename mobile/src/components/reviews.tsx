import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { timeAgo } from "../lib/format";
import { C } from "../lib/theme";
import type { ApiUser, Review } from "../lib/types";
import { Avatar, T, TextButton } from "./ui";

/** vibe words pressed into the page like a rubber stamp */
export const Stamps = ({ words }: { words: string[] }) => (
  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
    {words.map((w, i) => (
      <View key={w} style={[styles.stamp, { transform: [{ rotate: i % 2 ? "1deg" : "-1deg" }] }]}>
        <T v="italic" style={{ fontSize: 13, lineHeight: 17, color: C.seal }}>
          {w}
        </T>
      </View>
    ))}
  </View>
);

export function ReviewCard({ review, title, author, onPress, mine }: { review: Review; title: string; author?: ApiUser; onPress?: () => void; mine?: boolean }) {
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        {author && <Avatar user={author} size={34} />}
        <Pressable accessibilityRole={onPress ? "link" : undefined} disabled={!onPress} onPress={onPress} style={{ flex: 1 }}>
          <T v="strong" numberOfLines={1}>
            {title}
          </T>
          <T v="small">
            {timeAgo(review.createdAt)}
            {review.rating ? ` · ${review.rating}/5` : ""}
          </T>
        </Pressable>
        {mine && <TextButton label="edit" onPress={() => router.push({ pathname: "/review/[cafeId]", params: { cafeId: review.cafeId } })} />}
      </View>
      <T v="italic" style={{ fontSize: 20, lineHeight: 26, color: C.ink }}>
        {review.favoriteDrink}
      </T>
      <T>{review.text}</T>
      {review.recommendation ? (
        <T>
          <T v="hand">tip </T>
          {review.recommendation}
        </T>
      ) : null}
      {review.vibes.length > 0 && <Stamps words={review.vibes} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 20, paddingVertical: 18, gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.rule2 },
  stamp: { borderWidth: 1.5, borderColor: C.seal, borderRadius: 3, paddingHorizontal: 8, paddingVertical: 1 },
});
