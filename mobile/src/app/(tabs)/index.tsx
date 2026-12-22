// home: the cafes closest to you, or a city to browse until you share where you are.
import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";
import { FlatList, Linking, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CafeRow } from "../../components/cafes";
import { Button, Chip, Cup, Empty, Failed, Loading, T } from "../../components/ui";
import { useAccount } from "../../lib/account";
import { useCafeSearch, type Place } from "../../lib/api";
import { CITIES, milesBetween, milesLabel } from "../../lib/format";
import { C } from "../../lib/theme";

const FAR = 30; // miles: beyond this, "near you" would be a lie

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? "up late" : h < 12 ? "good morning" : h < 17 ? "good afternoon" : "good evening";
};

function useNearMe() {
  const [place, setPlace] = useState<Place>();
  const [state, setState] = useState<"off" | "finding" | "blocked" | "failed">("off");

  const find = useCallback(async () => {
    setState("finding");
    try {
      const here = (await Location.getLastKnownPositionAsync({ maxAge: 5 * 60_000 })) ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
      // about 100 metres is plenty, and keeps an exact position out of the server's logs
      setPlace({ lat: Number(here.coords.latitude.toFixed(3)), lng: Number(here.coords.longitude.toFixed(3)) });
      setState("off");
    } catch {
      setState("failed");
    }
  }, []);

  useEffect(() => {
    // only if they said yes before: never open the permission question on launch
    void Location.getForegroundPermissionsAsync().then((p) => {
      if (p.granted) void find();
    });
  }, [find]);

  const ask = async () => {
    const p = await Location.requestForegroundPermissionsAsync();
    if (p.granted) await find();
    else setState("blocked");
  };
  return { place, state, ask };
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const { data: me } = useAccount();
  const { place, state, ask } = useNearMe();
  const [picked, setPicked] = useState<string>();
  const near = picked ? undefined : place;
  const city = near ? undefined : (picked ?? CITIES[0]);
  const search = useCafeSearch({ q: "", city, near });
  const cafes = search.data?.pages.flatMap((p) => p.cafes) ?? [];
  const nothingNear = Boolean(near && cafes[0] && milesBetween(near, cafes[0]) > FAR);

  const header = (
    <View style={{ paddingTop: insets.top + 20, gap: 18, paddingBottom: 6 }}>
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 20 }}>
        <View style={{ flex: 1 }}>
          <T v="title" accessibilityRole="header">
            {greeting()}
            {me ? `, ${me.user.name.split(" ")[0]}` : ""}
          </T>
          <T v="hand" style={{ fontSize: 24, lineHeight: 30 }}>
            where to for coffee?
          </T>
        </View>
        <Cup width={92} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {place && <Chip label="near me" on={!picked} onPress={() => setPicked(undefined)} />}
        {CITIES.map((c) => (
          <Chip key={c} label={c} on={city === c} onPress={() => setPicked(c)} />
        ))}
      </ScrollView>
      {!place && (
        <View style={{ marginHorizontal: 20, padding: 16, gap: 10, borderRadius: 16, backgroundColor: C.paperHi, borderWidth: 1, borderColor: C.rule }}>
          <T>{state === "blocked" ? "location is off for cafe luvrs. you can turn it on in settings." : state === "failed" ? "we couldn’t find you just now." : "see the cafes and bakeries closest to you."}</T>
          <Button
            tone="line"
            busy={state === "finding"}
            label={state === "blocked" ? "open settings" : state === "finding" ? "finding you" : state === "failed" ? "try again" : "find cafes near me"}
            onPress={() => (state === "blocked" ? void Linking.openSettings() : void ask())}
          />
        </View>
      )}
      <T v="heading" style={{ paddingHorizontal: 20 }} accessibilityRole="header">
        {near ? "closest to you" : `places to try in ${city}`}
      </T>
    </View>
  );

  return (
    <FlatList
      data={nothingNear ? [] : cafes}
      keyExtractor={(c) => c.id}
      renderItem={({ item }) => <CafeRow cafe={item} note={near && milesLabel(milesBetween(near, item))} />}
      ListHeaderComponent={header}
      ListEmptyComponent={
        search.isPending ? (
          <Loading />
        ) : search.isError ? (
          <Failed retry={() => void search.refetch()} />
        ) : nothingNear ? (
          <Empty title="nothing near you yet" body="so far we know san francisco, los angeles and new york. pick a city above to look around." />
        ) : undefined
      }
      contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
      scrollIndicatorInsets={{ bottom: 60 }}
      onEndReached={() => search.hasNextPage && !search.isFetchingNextPage && void search.fetchNextPage()}
      refreshControl={<RefreshControl refreshing={search.isRefetching && !search.isFetchingNextPage} onRefresh={() => void search.refetch()} tintColor={C.muted} />}
    />
  );
}
