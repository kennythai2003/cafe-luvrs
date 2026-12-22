import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";
import { useAccount, useAccountActions } from "../lib/account";
import { kindOf } from "../lib/format";
import { C } from "../lib/theme";
import type { ApiCafe, ID } from "../lib/types";
import { T } from "./ui";

const ART = { cup: require("../../assets/cup.png"), cafe: require("../../assets/cafe.png"), sprig: require("../../assets/sprig.png") };

/** an ink drawing by kind of shop; there are no photos of real shops yet */
export function CafeArt({ cafe, style, fit = "cover" }: { cafe: ApiCafe; style: { width: number | "100%"; height: number; borderRadius?: number }; fit?: "cover" | "contain" }) {
  const art = cafe.kind.includes("baker") ? ART.sprig : cafe.kind === "cafe" ? ART.cafe : ART.cup;
  return (
    <View style={[style, { backgroundColor: C.paperLo, overflow: "hidden" }]}>
      <Image source={art} style={{ flex: 1 }} contentFit={fit} accessible={false} />
    </View>
  );
}

export function SaveButton({ cafeId, name }: { cafeId: ID; name: string }) {
  const { data: me } = useAccount();
  const { toggleSave } = useAccountActions();
  const saved = Boolean(me?.saved[cafeId]);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={saved ? `remove ${name} from your wishlist` : `save ${name} to your wishlist`} accessibilityState={{ selected: saved }} onPress={() => toggleSave(cafeId)} style={({ pressed }) => [styles.save, pressed && { opacity: 0.5 }]}>
      <SymbolView name={{ ios: saved ? "bookmark.fill" : "bookmark", android: saved ? "bookmark" : "bookmark_border", web: "bookmark" }} size={21} tintColor={saved ? C.seal : C.muted} />
    </Pressable>
  );
}

export function CafeRow({ cafe, note }: { cafe: ApiCafe; note?: string }) {
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: "/cafe/[id]", params: { id: cafe.id } })} style={({ pressed }) => [styles.main, pressed && { opacity: 0.6 }]}>
        <CafeArt cafe={cafe} style={{ width: 60, height: 60, borderRadius: 12 }} />
        <View style={{ flex: 1, gap: 1 }}>
          <T v="name" numberOfLines={1}>
            {cafe.name}
          </T>
          <T v="small" numberOfLines={1}>
            {[note, cafe.address ?? cafe.city].filter(Boolean).join(" · ")}
          </T>
          <T v="italic" style={{ fontSize: 14, lineHeight: 18 }}>
            {kindOf(cafe)}
          </T>
        </View>
      </Pressable>
      <SaveButton cafeId={cafe.id} name={cafe.name} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", marginLeft: 20, paddingRight: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.rule2 },
  main: { flex: 1, flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 12 },
  save: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
