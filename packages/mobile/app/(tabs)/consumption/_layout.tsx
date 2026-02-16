import { Stack } from "expo-router";
import { colors, fontSize } from "@/lib/theme";

export default function ConsumptionLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "600", fontSize: fontSize.lg },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Consumption" }} />
      <Stack.Screen name="[type]" options={{ title: "Detail" }} />
    </Stack>
  );
}
