import { router } from "expo-router";
import { Alert, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ReviewCard } from "../../components/reviews";
import { Avatar, Button, Empty, Failed, Loading, T, TextButton } from "../../components/ui";
import { useAccount, useDeleteAccount, useSignOut } from "../../lib/account";
import { useCafesByIds } from "../../lib/api";
import { plural } from "../../lib/format";
import { C } from "../../lib/theme";

export default function Profile() {
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const signOut = useSignOut();
  const deleteAccount = useDeleteAccount();
  const me = account.data;
  const reviews = [...(me?.reviews ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const { data: cafes } = useCafesByIds([...new Set(reviews.map((r) => r.cafeId))]);

  const confirmSignOut = () =>
    Alert.alert("sign out?", "your cafes, lists and reviews stay in your account.", [
      { text: "cancel", style: "cancel" },
      { text: "sign out", style: "destructive", onPress: () => void signOut() },
    ]);

  const confirmDelete = () =>
    Alert.alert("delete your account?", "your saves, lists and reviews are deleted for good.", [
      { text: "cancel", style: "cancel" },
      { text: "delete account", style: "destructive", onPress: () => void deleteAccount() },
    ]);

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom + 90 }}
      refreshControl={me ? <RefreshControl refreshing={account.isRefetching} onRefresh={() => void account.refetch()} tintColor={C.muted} /> : undefined}
    >
      {account.isPending ? (
        <Loading />
      ) : account.isError ? (
        <Failed retry={() => void account.refetch()} />
      ) : !me ? (
        <Empty title="start your journal" body="sign in to write reviews and keep your cafes in one place." action={<Button label="sign in" onPress={() => router.push("/sign-in")} />} />
      ) : (
        <>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 20 }}>
            <Avatar user={me.user} size={72} />
            <View style={{ flex: 1 }}>
              <T v="title" style={{ fontSize: 28, lineHeight: 34 }} accessibilityRole="header">
                {me.user.name}
              </T>
              <T v="small">@{me.user.handle}</T>
              <T v="small">
                {plural(reviews.length, "review")} · {plural(Object.keys(me.saved).length, "cafe")} saved
              </T>
            </View>
          </View>
          <T v="heading" style={{ paddingHorizontal: 20, paddingTop: 28 }} accessibilityRole="header">
            your reviews
          </T>
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} title={cafes?.find((c) => c.id === r.cafeId)?.name ?? "…"} onPress={() => router.push({ pathname: "/cafe/[id]", params: { id: r.cafeId } })} mine />
          ))}
          {!reviews.length && (
            <T style={{ paddingHorizontal: 20, paddingTop: 8 }}>nothing written yet. open a cafe you know and tell people what to order.</T>
          )}
          <View style={{ alignItems: "center", paddingTop: 36, gap: 20 }}>
            <TextButton label="sign out" tone={C.muted} onPress={confirmSignOut} />
            <TextButton label="delete account" onPress={confirmDelete} />
          </View>
        </>
      )}
    </ScrollView>
  );
}
