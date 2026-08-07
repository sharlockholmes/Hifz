import { Redirect } from "expo-router";

/**
 * The root route intentionally contains no visual UI. The native Hıfz splash
 * stays visible until the app is ready, then Expo Router enters the main tabs
 * directly without showing a secondary startup panel.
 */
export default function Index() {
  return <Redirect href="/(tabs)" />;
}
