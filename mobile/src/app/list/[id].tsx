// one list, or the wishlist (id "wishlist").
import { Stack, router, useLocalSearchParams } from "expo-router";
import { Alert, FlatList, View } from "react-native";
import { CafeRow } from "../../components/cafes";
import { Button, Empty, Failed, Loading, T, TextButton } from "../../components/ui";
import { useAccount, useAccountActions } from "../../lib/account";
import { useCafesByIds } from "../../lib/api";
import { plural } from "../../lib/format";

export default function List() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const account = useAccount();
  const { deleteList } = useAccountActions();
  const me = account.data;
  const list = me?.collections.find((c) => c.id === id);
  const wishlist = id === "wishlist";
  const ids = wishlist
    ? Object.entries(me?.saved ?? {})
        .sort((a, b) => b[1].localeCompare(a[1]))
        .map(([cafeId]) => cafeId)
    : (list?.cafeIds ?? []);
  const cafes = useCafesByIds(ids);

  if (account.isPending) return <Loading />;
  if (account.isError) return <Failed retry={() => void account.refetch()} />;
  if (!wishlist && !list) return <Empty title="no list here" body="it may have been deleted." />;

  const remove = () =>
    Alert.alert(`delete “${list!.name}”?`, "the cafes in it stay on cafe luvrs.", [
      { text: "cancel", style: "cancel" },
      {
        text: "delete",
        style: "destructive",
        onPress: () => {
          deleteList(id);
          router.back();
        },
      },
    ]);

  return (
    <>
      <Stack.Screen options={{ headerRight: list ? () => <TextButton label="delete" onPress={remove} /> : undefined }} />
      <FlatList
        data={ids.length ? (cafes.data ?? []).filter((c) => ids.includes(c.id)) : []}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => <CafeRow cafe={item} />}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 20, paddingBottom: 10 }}>
            <T v="title" accessibilityRole="header">
              {wishlist ? "wishlist" : list!.name}
            </T>
            <T v="small">
              {plural(ids.length, "cafe")} · {wishlist || !list!.isPublic ? "private" : "public"}
            </T>
          </View>
        }
        ListEmptyComponent={
          !ids.length ? (
            <Empty title="an empty page" body={wishlist ? "tap the bookmark on any cafe to keep it here." : "open a cafe and choose “add to list”."} action={<Button tone="line" label="find a cafe" onPress={() => router.navigate("/search")} />} />
          ) : cafes.isError ? (
            <Failed retry={() => void cafes.refetch()} />
          ) : (
            <Loading />
          )
        }
      />
    </>
  );
}
