// building blocks: text in the app's voice, buttons, chips, fields, and what to show while loading,
// when empty and when something failed.
import { Image } from "expo-image";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type PressableProps, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle } from "react-native";
import { C, F } from "../lib/theme";
import type { ApiUser } from "../lib/types";

const VARIANTS = {
  title: { fontFamily: F.journal, fontSize: 34, lineHeight: 40, letterSpacing: -0.6, color: C.ink },
  heading: { fontFamily: F.journal, fontSize: 22, lineHeight: 28, color: C.ink },
  name: { fontFamily: F.journal, fontSize: 18, lineHeight: 23, color: C.ink },
  italic: { fontFamily: F.journalItalic, fontSize: 16, lineHeight: 22, color: C.muted },
  hand: { fontFamily: F.hand, fontSize: 21, lineHeight: 25, color: C.seal },
  body: { fontFamily: F.sans, fontSize: 15, lineHeight: 22, color: C.ink2 },
  small: { fontFamily: F.sans, fontSize: 13, lineHeight: 18, color: C.muted },
  strong: { fontFamily: F.sansBold, fontSize: 15, lineHeight: 20, color: C.ink },
} satisfies Record<string, TextStyle>;

/** all copy is lowercase, like the web app; pass `exact` for things that must not change */
export function T({ v = "body", exact, style, ...rest }: TextProps & { v?: keyof typeof VARIANTS; exact?: boolean }) {
  return <Text style={[VARIANTS[v], !exact && styles.lower, style]} {...rest} />;
}

export function Button({ label, tone = "ink", busy, disabled, style, icon, ...rest }: PressableProps & { label: string; tone?: "ink" | "line"; busy?: boolean; icon?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const ink = tone === "ink";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled || busy), busy }}
      disabled={disabled || busy}
      style={({ pressed }) => [styles.button, ink ? styles.buttonInk : styles.buttonLine, (pressed || disabled) && styles.dim, style]}
      {...rest}
    >
      {busy ? <ActivityIndicator color={ink ? C.paperHi : C.ink} /> : icon}
      <T v="strong" style={{ color: ink ? C.paperHi : C.ink }}>
        {label}
      </T>
    </Pressable>
  );
}

export function TextButton({ label, onPress, tone = C.seal }: { label: string; onPress: () => void; tone?: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={10} style={({ pressed }) => pressed && styles.dim}>
      <T v="strong" style={{ color: tone }}>
        {label}
      </T>
    </Pressable>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.dim]}>
      <T style={{ fontSize: 14, color: on ? C.paperHi : C.ink }}>{label}</T>
    </Pressable>
  );
}

export function Field({ label, hint, style, ...rest }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <T v="hand">{label}</T>
      <TextInput accessibilityLabel={label} placeholderTextColor={C.faint} style={[styles.field, rest.multiline && styles.fieldTall, style]} {...rest} />
      {hint ? <T v="small">{hint}</T> : null}
    </View>
  );
}

export function Avatar({ user, size = 40 }: { user: ApiUser; size?: number }) {
  const round = { width: size, height: size, borderRadius: size / 2 };
  if (user.image) return <Image source={{ uri: user.image }} style={round} accessible={false} />;
  return (
    <View style={[round, styles.center, { backgroundColor: C.rule }]}>
      <T v="name" style={{ fontSize: size * 0.42, lineHeight: size * 0.56 }}>
        {[...user.name][0]}
      </T>
    </View>
  );
}

export const Cup = ({ width = 150 }: { width?: number }) => <Image source={require("../../assets/cup.png")} style={{ width, height: width * 0.87 }} contentFit="contain" accessible={false} />;

export function Empty({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Cup />
      <T v="heading" style={styles.middle}>
        {title}
      </T>
      {body ? (
        <T v="small" style={[styles.middle, { fontSize: 15, lineHeight: 21, maxWidth: 300 }]}>
          {body}
        </T>
      ) : null}
      {action ? <View style={{ marginTop: 12 }}>{action}</View> : null}
    </View>
  );
}

export const Loading = () => (
  <View style={[styles.empty, { paddingVertical: 80 }]}>
    <ActivityIndicator color={C.muted} accessibilityLabel="loading" />
  </View>
);

export const Failed = ({ retry }: { retry: () => void }) => (
  <Empty title="can’t reach the kitchen" body="check your connection and try again." action={<Button tone="line" label="try again" onPress={retry} />} />
);

const styles = StyleSheet.create({
  lower: { textTransform: "lowercase" },
  center: { alignItems: "center", justifyContent: "center" },
  middle: { textAlign: "center" },
  dim: { opacity: 0.55 },
  button: { minHeight: 48, borderRadius: 24, paddingHorizontal: 20, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" },
  buttonInk: { backgroundColor: C.ink2 },
  buttonLine: { backgroundColor: C.paperHi, borderWidth: 1, borderColor: C.rule },
  chip: { minHeight: 36, borderRadius: 18, paddingHorizontal: 14, justifyContent: "center", borderWidth: 1, borderColor: C.rule, backgroundColor: C.paperHi },
  chipOn: { backgroundColor: C.ink2, borderColor: C.ink2 },
  field: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: C.rule, backgroundColor: C.paperHi, paddingHorizontal: 14, fontFamily: F.sans, fontSize: 16, color: C.ink },
  fieldTall: { minHeight: 130, paddingTop: 12, paddingBottom: 12, textAlignVertical: "top" },
  empty: { alignItems: "center", paddingHorizontal: 32, paddingVertical: 40, gap: 8 },
});
