import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/use-color-scheme";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        {/* The main tab interface */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* New Pages */}
        <Stack.Screen
          name="scan-duplicates"
          options={{ title: "Scan for Duplicates", headerBackTitle: "Back" }}
        />
        <Stack.Screen
          name="stamp-info"
          options={{ title: "Stamp Information", headerBackTitle: "Back" }}
        />

        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
