import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, Switch, View } from "react-native";
import { Button, Field, T } from "../components/ui";
import { useAccountActions } from "../lib/account";
import { C } from "../lib/theme";

export default function NewList() {
  // opened from a cafe, the new list starts with it
  const { cafeId } = useLocalSearchParams<{ cafeId?: string }>();
  const { createList } = useAccountActions();
  const [name, setName] = useState("");
  const [isPublic, setPublic] = useState(true);
  const create = () => {
    if (!name.trim()) return;
    createList(name.trim(), isPublic, cafeId ? [cafeId] : []);
    router.back();
  };
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 20 }}>
      <Field label="name" value={name} onChangeText={setName} placeholder="laptop days" maxLength={80} autoFocus returnKeyType="done" onSubmitEditing={create} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T v="strong">public</T>
          <T v="small">turn this off to keep the list to yourself.</T>
        </View>
        <Switch accessibilityLabel="public list" value={isPublic} onValueChange={setPublic} trackColor={{ true: C.seal, false: C.rule2 }} />
      </View>
      <Button label="make list" disabled={!name.trim()} onPress={create} />
    </ScrollView>
  );
}
