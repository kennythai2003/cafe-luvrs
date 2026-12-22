import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Empty, Failed, Loading, T, TextButton } from "../../components/ui";
import { useAccount } from "../../lib/account";
import { plural } from "../../lib/format";
import { C } from "../../lib/theme";

function ListRow({ name, note, isPrivate, onPress }: { name: string; note: string; isPrivate: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
      <View style={{ flex: 1 }}>
        <T v="heading" numberOfLines={1}>
          {name}
        </T>
        <T v="small">{[note, isPrivate && "private"].filter(Boolean).join(" · ")}</T>
      </View>
      <SymbolView name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }} size={16} tintColor={C.rule2} />
    </Pressable>
  );
}

export default function Lists() {
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const me = account.data;
  const open = (id: string) => router.push({ pathname: "/list/[id]", params: { id } });

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom + 90 }}
      refreshControl={me ? <RefreshControl refreshing={account.isRefetching} onRefresh={() => void account.refetch()} tintColor={C.muted} /> : undefined}
    >
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingBottom: 8 }}>
        <T v="title" style={{ flex: 1 }} accessibilityRole="header">
          lists
        </T>
        {me && <TextButton label="new list" onPress={() => router.push("/new-list")} />}
      </View>
      {account.isPending ? (
        <Loading />
      ) : account.isError ? (
        <Failed retry={() => void account.refetch()} />
      ) : !me ? (
        <Empty title="keep the good ones" body="sign in to save cafes and sort them into lists. they show up on the website too." action={<Button label="sign in" onPress={() => router.push("/sign-in")} />} />
      ) : (
        <>
          <ListRow name="wishlist" note={plural(Object.keys(me.saved).length, "cafe")} isPrivate onPress={() => open("wishlist")} />
          {me.collections.map((c) => (
            <ListRow key={c.id} name={c.name} note={plural(c.cafeIds.length, "cafe")} isPrivate={!c.isPublic} onPress={() => open(c.id)} />
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", marginLeft: 20, paddingRight: 20, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.rule2 },
});
