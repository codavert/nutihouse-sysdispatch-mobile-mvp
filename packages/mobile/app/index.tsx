import { Redirect } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";
import { LoadingScreen } from "@/components/LoadingScreen";

export default function Index() {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) return <LoadingScreen />;

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}
