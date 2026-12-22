import { SymbolView } from "expo-symbols";
import { useDeferredValue, useEffect, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CafeRow } from "../../components/cafes";
import { Chip, Empty, Failed, Loading, T } from "../../components/ui";
import { useCafeSearch } from "../../lib/api";
import { CITIES, plural } from "../../lib/format";
import { C, F } from "../../lib/theme";

const TRY = ["bakery", "roasters", "mission st", "tartine", "tea"];

/** waits until typing pauses, so each keystroke is not a request */
function useDebounced(value: string, ms = 250) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return settled;
}

export default function Search() {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");
  const [city, setCity] = useState<string>();
  const q = useDeferredValue(useDebounced(text.trim()));
  const search = useCafeSearch({ q, city });
  const cafes = search.data?.pages.flatMap((p) => p.cafes) ?? [];
  const total = search.data?.pages[0]?.total ?? 0;

  return (
    <View style={{ flex: 1, paddingTop: insets.top + 20 }}>
      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        <T v="title" accessibilityRole="header">
          search
        </T>
        <View style={styles.box}>
          <SymbolView name={{ ios: "magnifyingglass", android: "search", web: "search" }} size={18} tintColor={C.muted} />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="a cafe, a street, a bakery"
            placeholderTextColor={C.faint}
            accessibilityLabel="search cafes"
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            maxLength={100}
            style={styles.input}
          />
          {text ? (
            <Pressable accessibilityRole="button" accessibilityLabel="clear search" onPress={() => setText("")} hitSlop={12}>
              <SymbolView name={{ ios: "xmark.circle.fill", android: "cancel", web: "cancel" }} size={18} tintColor={C.faint} />
            </Pressable>
          ) : null}
        </View>
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingVertical: 12 }}>
          <Chip label="every city" on={!city} onPress={() => setCity(undefined)} />
          {CITIES.map((c) => (
            <Chip key={c} label={c} on={city === c} onPress={() => setCity(c)} />
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={cafes}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => <CafeRow cafe={item} />}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
        style={{ opacity: search.isPlaceholderData ? 0.5 : 1 }}
        onEndReached={() => search.hasNextPage && !search.isFetchingNextPage && void search.fetchNextPage()}
        ListHeaderComponent={
          cafes.length ? (
            <T v="small" style={{ paddingHorizontal: 20, paddingVertical: 6 }} accessibilityLiveRegion="polite">
              {plural(total, "cafe")} in {city ?? "every city"}
            </T>
          ) : undefined
        }
        ListEmptyComponent={
          search.isPending ? (
            <Loading />
          ) : search.isError ? (
            <Failed retry={() => void search.refetch()} />
          ) : (
            <Empty
              title="nothing brewing"
              body="no cafe matches that. try a name, a street, or one of these."
              action={
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                  {TRY.map((t) => (
                    <Chip key={t} label={t} on={false} onPress={() => setText(t)} />
                  ))}
                </View>
              }
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "center", gap: 10, height: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: C.paperLo },
  input: { flex: 1, height: 48, fontFamily: F.sans, fontSize: 16, color: C.ink },
});
