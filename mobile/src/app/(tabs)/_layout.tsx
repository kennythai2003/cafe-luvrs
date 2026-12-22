import { NativeTabs } from "expo-router/native-tabs";
import { C, F } from "../../lib/theme";

// every tab pads itself with the safe area insets, so the system must not add them again
const page = { contentStyle: { backgroundColor: C.paper }, disableAutomaticContentInsets: true, disableTransparentOnScrollEdge: true };

export default function TabsLayout() {
  return (
    <NativeTabs tintColor={C.seal} iconColor={{ default: C.muted, selected: C.seal }} labelStyle={{ default: { fontFamily: F.sansBold, color: C.muted }, selected: { fontFamily: F.sansBold, color: C.seal } }} backgroundColor={C.paperHi}>
      <NativeTabs.Trigger name="index" {...page}>
        <NativeTabs.Trigger.Label>home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "house", selected: "house.fill" }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="search" {...page}>
        <NativeTabs.Trigger.Label>search</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="lists" {...page}>
        <NativeTabs.Trigger.Label>lists</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "bookmark", selected: "bookmark.fill" }} md="bookmark" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile" {...page}>
        <NativeTabs.Trigger.Label>profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "person", selected: "person.fill" }} md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
