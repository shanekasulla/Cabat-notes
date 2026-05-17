import { Redirect } from "expo-router";
import { useAuth } from "../../hooks/useAuth";

export default function Index() {
  const { user, isInitialLoading } = useAuth();

  if (isInitialLoading) return null;

  return <Redirect href={user ? "/(protected)/(tabs)" : "/(auth)/login"} />;
}
