import { Image } from "expo-image";
import { useRouter } from "expo-router"; // Use this for navigation
import { StyleSheet, TouchableOpacity, View } from "react-native";

import { HelloWave } from "@/components/hello-wave";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#D1E8FF", dark: "#1D3D47" }}
      headerImage={
        <Image
          source={require("@/assets/images/partial-react-logo.png")}
          style={styles.headerIcon}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Stamp Seva</ThemedText>
        <HelloWave />
      </ThemedView>

      <ThemedText style={styles.introText}>
        Digitalizing Philately with AI-powered duplicate detection and
        information retrieval.
      </ThemedText>

      <View style={styles.buttonGrid}>
        {/* Button 4: Advanced Search (NEW) */}
        <TouchableOpacity
          style={[styles.mainButton, { backgroundColor: "#f39c12" }]}
          onPress={() => router.push("/advanced-search")}
        >
          <ThemedText style={styles.buttonEmoji}>🔬</ThemedText>
          <ThemedText style={styles.buttonTitle}>Advanced Search</ThemedText>
          <ThemedText style={styles.buttonDesc}>
            Precision matching using AI Vectors, Hashes & Country filters.
          </ThemedText>
        </TouchableOpacity>

        {/* Button 3: Scan Similar Stamps (NEW) */}
        <TouchableOpacity
          style={[styles.mainButton, { backgroundColor: "#9b59b6" }]}
          onPress={() => router.push("/scan-similar")}
        >
          <ThemedText style={styles.buttonEmoji}>🧠</ThemedText>
          <ThemedText style={styles.buttonTitle}>Similar Stamps</ThemedText>
          <ThemedText style={styles.buttonDesc}>
            Find visually similar stamps.
          </ThemedText>
        </TouchableOpacity>

        {/* Button 1: Scan for Duplicates */}
        <TouchableOpacity
          style={[styles.mainButton, { backgroundColor: "#4A90E2" }]}
          onPress={() => router.push("/scan-duplicates")}
        >
          <ThemedText style={styles.buttonEmoji}>🔍</ThemedText>
          <ThemedText style={styles.buttonTitle}>
            Scan for Duplicates
          </ThemedText>
          <ThemedText style={styles.buttonDesc}>
            Check if a stamp already exists in the cloud.
          </ThemedText>
        </TouchableOpacity>

        {/* Button 2: Get Information */}
        <TouchableOpacity
          style={[styles.mainButton, { backgroundColor: "#50C878" }]}
          onPress={() => router.push("/stamp-info")}
        >
          <ThemedText style={styles.buttonEmoji}>📖</ThemedText>
          <ThemedText style={styles.buttonTitle}>Stamp Information</ThemedText>
          <ThemedText style={styles.buttonDesc}>
            Get AI-generated history and details of a stamp.
          </ThemedText>
        </TouchableOpacity>
      </View>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  introText: {
    fontSize: 16,
    opacity: 0.7,
    marginVertical: 10,
  },
  buttonGrid: {
    gap: 16,
    marginTop: 20,
  },
  mainButton: {
    padding: 24,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  buttonTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  buttonDesc: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    marginTop: 4,
  },
  headerIcon: {
    height: 150,
    width: 150,
    alignSelf: "center",
    top: 50,
  },
});
