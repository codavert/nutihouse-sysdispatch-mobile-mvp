import { Stack } from "expo-router";
import { colors, fontSize } from "@/lib/theme";

export default function ServicesLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "600", fontSize: fontSize.lg },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Services" }} />
      <Stack.Screen name="contact" options={{ title: "Contact" }} />
      <Stack.Screen name="maintenance/index" options={{ title: "Maintenance" }} />
      <Stack.Screen name="maintenance/new" options={{ title: "New Request" }} />
      <Stack.Screen name="maintenance/[id]" options={{ title: "Request Detail" }} />
      <Stack.Screen name="announcements/index" options={{ title: "Announcements" }} />
      <Stack.Screen name="announcements/[id]" options={{ title: "Announcement" }} />
    </Stack>
  );
}
