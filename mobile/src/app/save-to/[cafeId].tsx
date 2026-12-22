import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Button, T } from "../../components/ui";
import { useAccount, useAccountActions } from "../../lib/account";
import { plural } from "../../lib/format";
import { C } from "../../lib/theme";

function Row({ name, note, on, onPress }: { name: string; note: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={name} onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
      <View style={{ flex: 1 }}>
        <T v="name">{name}</T>
        <T v="small">{note}</T>
      </View>
      <SymbolView name={{ ios: on ? "checkmark.circle.fill" : "circle", android: on ? "check_circle" : "radio_button_unchecked", web: "check_circle" }} size={26} tintColor={on ? C.seal : C.rule2} />
    </Pressable>
  );
}

export default function SaveTo() {
  const { cafeId } = useLocalSearchParams<{ cafeId: string }>();
  const { data: me } = useAccount();
  const { toggleSave, toggleInList } = useAccountActions();
  if (!me) return null;
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Row name="wishlist" note="cafes you want to try · private" on={Boolean(me.saved[cafeId])} onPress={() => toggleSave(cafeId)} />
      {me.collections.map((c) => (
        <Row key={c.id} name={c.name} note={`${plural(c.cafeIds.length, "cafe")} · ${c.isPublic ? "public" : "private"}`} on={c.cafeIds.includes(cafeId)} onPress={() => toggleInList(c, cafeId)} />
      ))}
      <View style={{ gap: 10, paddingTop: 20 }}>
        <Button tone="line" label="new list" onPress={() => router.push({ pathname: "/new-list", params: { cafeId } })} />
        <Button label="done" onPress={() => router.back()} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.rule2 },
});
