import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

const API_URL = "https://laure-formfitting-cecil.ngrok-free.dev";

// --- NEW COMPONENT FOR EXPANDABLE SECTIONS ---
const ExpandableSection = ({
  title,
  content,
  icon,
}: {
  title: string;
  content: string;
  icon: string;
}) => {
  const [expanded, setExpanded] = useState(false);
  if (!content || content.length < 2) return null;

  return (
    <View style={styles.expandableContainer}>
      <TouchableOpacity
        style={styles.expandableHeader}
        onPress={() => setExpanded(!expanded)}
      >
        <ThemedText style={styles.expandableTitle}>
          {icon} {title}
        </ThemedText>
        <ThemedText style={styles.expandableIcon}>
          {expanded ? "▲" : "▼"}
        </ThemedText>
      </TouchableOpacity>
      {expanded && (
        <View style={styles.expandableContent}>
          <ThemedText style={styles.contentText}>{content}</ThemedText>
        </View>
      )}
    </View>
  );
};

export default function ScanDuplicatesScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [mode, setMode] = useState<"menu" | "camera" | "preview">("menu");
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [originalPhoto, setOriginalPhoto] = useState<any>(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [matchId, setMatchId] = useState("");

  const [stampInfo, setStampInfo] = useState<any>(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  const [cropConfig, setCropConfig] = useState({
    zoom: 0.6,
    widthFactor: 1.0,
    heightFactor: 1.0,
    offsetX: 0,
    offsetY: 0,
  });

  const cameraRef = useRef<CameraView>(null);

  const handleFinalSubmit = async () => {
    if (!previewUri) return;
    try {
      setIsUploading(true);

      const base64data = await FileSystem.readAsStringAsync(previewUri, {
        encoding: "base64",
      });

      const response = await fetch(`${API_URL}/check-duplicate-app`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          image: base64data,
        }),
      });

      const result = await response.json();

      if (result.is_duplicate) {
        setMatchId(result.match_id);
        setStampInfo(result.stamp_info);
        setModalVisible(true);
      } else {
        Alert.alert("Check Results", "No Duplicate Found");
        setMode("menu");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("API Error", "Check your ngrok connection and local server.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSeeDetails = async () => {
    setModalVisible(false);
    setDetailsModalVisible(true);
  };

  const handleGalleryUpload = async () => {
    StatusBar.setBarStyle("dark-content");
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.8,
      userInterfaceStyle: "light",
    });
    StatusBar.setBarStyle("light-content");

    if (!result.canceled) {
      setPreviewUri(result.assets[0].uri);
      Image.getSize(result.assets[0].uri, (w, h) => {
        setOriginalPhoto({ uri: result.assets[0].uri, width: w, height: h });
      });
      setMode("preview");
    }
  };

  const applyCrop = async (
    photo: any,
    zoom: number,
    wFact: number,
    hFact: number,
    offX: number,
    offY: number,
  ) => {
    const width = photo.width * zoom * wFact;
    const height = photo.width * zoom * hFact;
    const originX = Math.max(
      0,
      Math.min(photo.width - width, (photo.width - width) / 2 + offX),
    );
    const originY = Math.max(
      0,
      Math.min(photo.height - height, (photo.height - height) / 2 + offY),
    );

    const manipulated = await ImageManipulator.manipulateAsync(
      photo.uri,
      [{ crop: { originX, originY, width, height } }],
      { base64: true, format: ImageManipulator.SaveFormat.JPEG },
    );
    setPreviewUri(manipulated.uri);
    setMode("preview");
  };

  const handleCapture = async () => {
    if (!cameraRef.current || isScanning) return;
    try {
      setIsScanning(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 1 });
      if (photo) {
        setOriginalPhoto(photo);
        const initial = {
          zoom: 0.6,
          widthFactor: 1.0,
          heightFactor: 1.0,
          offsetX: 0,
          offsetY: 0,
        };
        setCropConfig(initial);
        applyCrop(
          photo,
          initial.zoom,
          initial.widthFactor,
          initial.heightFactor,
          initial.offsetX,
          initial.offsetY,
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsScanning(false);
    }
  };

  const refine = (
    action:
      | "IN"
      | "OUT"
      | "UP"
      | "DOWN"
      | "LEFT"
      | "RIGHT"
      | "WIDER"
      | "TALLER",
  ) => {
    if (!originalPhoto) return;
    let { zoom, widthFactor, heightFactor, offsetX, offsetY } = cropConfig;
    const step = 0.05;
    const moveStep = originalPhoto.width * 0.03;

    if (action === "IN") zoom = Math.max(0.2, zoom - step);
    if (action === "OUT") zoom = Math.min(1, zoom + step);
    if (action === "UP") offsetY -= moveStep;
    if (action === "DOWN") offsetY += moveStep;
    if (action === "LEFT") offsetX -= moveStep;
    if (action === "RIGHT") offsetX += moveStep;
    if (action === "WIDER") widthFactor = Math.min(1.5, widthFactor + 0.1);
    if (action === "TALLER") heightFactor = Math.min(1.5, heightFactor + 0.1);

    setCropConfig({ zoom, widthFactor, heightFactor, offsetX, offsetY });
    applyCrop(originalPhoto, zoom, widthFactor, heightFactor, offsetX, offsetY);
  };

  if (!permission?.granted) {
    return (
      <ThemedView style={styles.center}>
        <TouchableOpacity onPress={requestPermission}>
          <ThemedText>Grant Permission</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  if (mode === "menu") {
    return (
      <ThemedView style={styles.menuContainer}>
        <ThemedText type="title" style={styles.title}>
          Stamp Verification
        </ThemedText>
        <TouchableOpacity
          style={[styles.card, { backgroundColor: "#4A90E2" }]}
          onPress={() => setMode("camera")}
        >
          <ThemedText style={styles.cardText}>📸 Open Camera</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.card, { backgroundColor: "#50C878" }]}
          onPress={handleGalleryUpload}
        >
          <ThemedText style={styles.cardText}>
            🖼️ Upload from Gallery
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  if (mode === "preview" && previewUri) {
    return (
      <ThemedView style={styles.center}>
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ThemedText style={styles.modalTitle}>
                Duplicate Found!
              </ThemedText>
              <ThemedText style={styles.modalText}>
                Match ID: {matchId}
              </ThemedText>
              <View style={styles.modalButtonRow}>
                <TouchableOpacity
                  style={[styles.modalBtn, { backgroundColor: "#777" }]}
                  onPress={() => {
                    setModalVisible(false);
                    setMode("menu");
                  }}
                >
                  <ThemedText style={{ color: "#fff" }}>OK</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, { backgroundColor: "#4A90E2" }]}
                  onPress={handleSeeDetails}
                >
                  <ThemedText style={{ color: "#fff" }}>See Details</ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* --- FULL DETAILS MODAL --- */}
        <Modal
          animationType="slide"
          visible={detailsModalVisible}
          onRequestClose={() => setDetailsModalVisible(false)}
        >
          <ThemedView style={styles.detailsFullContainer}>
            <View style={styles.detailsHeader}>
              <ThemedText style={styles.detailsMainTitle}>
                Stamp Profile
              </ThemedText>
              <TouchableOpacity
                onPress={() => setDetailsModalVisible(false)}
                style={styles.closeRoundBtn}
              >
                <ThemedText style={{ color: "#fff", fontSize: 20 }}>
                  ✕
                </ThemedText>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
              {/* STAMP IMAGE FROM DRIVE URL */}
              {stampInfo?.drive_url && (
                <View style={styles.imageContainer}>
                  <Image
                    source={{ uri: stampInfo.drive_url }}
                    style={styles.driveImage}
                  />
                </View>
              )}

              <View style={styles.idBadge}>
                <ThemedText style={styles.idBadgeText}>
                  {stampInfo?.fileName}
                </ThemedText>
              </View>

              {/* PRIORITY STATS GRID */}
              <View style={styles.statsTable}>
                <View style={styles.statsRow}>
                  <View style={styles.statsCol}>
                    <ThemedText style={styles.label}>Country</ThemedText>
                    <ThemedText style={styles.value}>
                      {stampInfo?.Country}
                    </ThemedText>
                  </View>
                  <View style={styles.statsCol}>
                    <ThemedText style={styles.label}>Year</ThemedText>
                    <ThemedText style={styles.value}>
                      {stampInfo?.Year}
                    </ThemedText>
                  </View>
                </View>
                <View style={styles.statsRow}>
                  <View style={styles.statsCol}>
                    <ThemedText style={styles.label}>Denomination</ThemedText>
                    <ThemedText style={styles.value}>
                      {stampInfo?.Denomination}
                    </ThemedText>
                  </View>
                  <View style={styles.statsCol}>
                    <ThemedText style={styles.label}>
                      Estimated Value
                    </ThemedText>
                    <ThemedText style={styles.value}>
                      {stampInfo?.estimated_value || "N/A"}
                    </ThemedText>
                  </View>
                </View>
                <View style={styles.statsRow}>
                  <View style={styles.statsCol}>
                    <ThemedText style={styles.label}>Color</ThemedText>
                    <ThemedText style={styles.value}>
                      {stampInfo?.Color}
                    </ThemedText>
                  </View>
                  <View style={styles.statsCol}>
                    <ThemedText style={styles.label}>Theme</ThemedText>
                    <ThemedText style={styles.value}>
                      {stampInfo?.THEME}
                    </ThemedText>
                  </View>
                </View>
              </View>

              {/* NARRATIVE & LONG FORM SECTIONS */}
              <ExpandableSection
                title="Narrative Script"
                icon="🎙️"
                content={stampInfo?.narrative_script}
              />
              <ExpandableSection
                title="Historical Context"
                icon="🏛️"
                content={stampInfo?.historical_context}
              />
              <ExpandableSection
                title="Design Symbolism"
                icon="🎨"
                content={stampInfo?.design_symbolism}
              />
              <ExpandableSection
                title="Curator Fun Fact"
                icon="💡"
                content={stampInfo?.curator_fun_fact}
              />
              <ExpandableSection
                title="Remarks"
                icon="📝"
                content={stampInfo?.Remarks}
              />

              {/* REMAINING DATA (MISSING NO INFORMATION) */}
              <View style={styles.miscInfoContainer}>
                <ThemedText style={styles.miscHeader}>
                  Technical & Log Data
                </ThemedText>
                <ThemedText style={styles.miscRow}>
                  ID: {stampInfo?.id}
                </ThemedText>
                <ThemedText style={styles.miscRow}>
                  Folder: {stampInfo?.folder}
                </ThemedText>
                <ThemedText style={styles.miscRow}>
                  Sheet ID: {stampInfo?.sheet_id}
                </ThemedText>
                <ThemedText style={styles.miscRow}>
                  Operator: {stampInfo?.Operator}
                </ThemedText>
                <ThemedText style={styles.miscRow}>
                  Initials: {stampInfo?.initials}
                </ThemedText>
                <ThemedText style={styles.miscRow}>
                  Created: {stampInfo?.created_at}
                </ThemedText>
                <ThemedText style={styles.miscRow}>
                  Extra Copies: {stampInfo?.extra_copies}
                </ThemedText>
                <ThemedText
                  style={[styles.miscRow, { fontSize: 10, color: "#555" }]}
                >
                  pHash: {stampInfo?.fingerprint_phash}
                </ThemedText>
              </View>

              <View style={{ height: 120 }} />
            </ScrollView>

            <TouchableOpacity
              style={styles.bottomCloseBtn}
              onPress={() => {
                setDetailsModalVisible(false);
                setMode("menu");
              }}
            >
              <ThemedText style={styles.cardText}>Return to Menu</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </Modal>

        <ThemedText style={{ marginBottom: 10 }}>Refine Stamp Shape</ThemedText>
        <Image source={{ uri: previewUri }} style={styles.previewImage} />

        <View style={styles.nudgeContainer}>
          <View style={styles.row}>
            <TouchableOpacity
              onPress={() => refine("UP")}
              style={styles.nudgeBtn}
            >
              <ThemedText>🔼</ThemedText>
            </TouchableOpacity>
          </View>
          <View style={styles.row}>
            <TouchableOpacity
              onPress={() => refine("LEFT")}
              style={styles.nudgeBtn}
            >
              <ThemedText>◀️</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => refine("IN")}
              style={[styles.nudgeBtn, { backgroundColor: "#FFA500" }]}
            >
              <ThemedText>➕</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => refine("OUT")}
              style={[styles.nudgeBtn, { backgroundColor: "#FFA500" }]}
            >
              <ThemedText>➖</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => refine("RIGHT")}
              style={styles.nudgeBtn}
            >
              <ThemedText>▶️</ThemedText>
            </TouchableOpacity>
          </View>
          <View style={styles.row}>
            <TouchableOpacity
              onPress={() => refine("DOWN")}
              style={styles.nudgeBtn}
            >
              <ThemedText>🔽</ThemedText>
            </TouchableOpacity>
          </View>
          <View style={[styles.row, { marginTop: 10 }]}>
            <TouchableOpacity
              onPress={() => refine("WIDER")}
              style={[styles.shapeBtn]}
            >
              <ThemedText style={{ fontSize: 12, color: "#fff" }}>
                ↔️ WIDER
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => refine("TALLER")}
              style={[styles.shapeBtn]}
            >
              <ThemedText style={{ fontSize: 12, color: "#fff" }}>
                ↕️ TALLER
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.buttonStack}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "#50C878" }]}
            onPress={handleFinalSubmit}
            disabled={isUploading}
          >
            {isUploading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.cardText}>✅ Done</ThemedText>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "#FF4444" }]}
            onPress={() => setMode("camera")}
          >
            <ThemedText style={styles.cardText}>📸 Retake</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef} />
      <View style={styles.overlay} pointerEvents="none">
        <View style={styles.cropBox} />
      </View>
      <View style={styles.controls}>
        <TouchableOpacity onPress={() => setMode("menu")}>
          <ThemedText style={styles.navText}>Cancel</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.shutter}
          onPress={handleCapture}
          disabled={isScanning}
        >
          {isScanning ? (
            <ActivityIndicator color="#000" />
          ) : (
            <View style={styles.shutterInner} />
          )}
        </TouchableOpacity>
        <View style={{ width: 60 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Existing Styles (Unchanged Dots)
  container: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  menuContainer: { flex: 1, padding: 30, justifyContent: "center", gap: 15 },
  title: { textAlign: "center", marginBottom: 30 },
  card: { padding: 20, borderRadius: 15, alignItems: "center" },
  cardText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  previewImage: {
    width: 300,
    height: 300,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#fff",
    marginBottom: 15,
    resizeMode: "contain",
  },
  nudgeContainer: { marginBottom: 20, alignItems: "center" },
  row: { flexDirection: "row", gap: 10, marginBottom: 5 },
  nudgeBtn: {
    width: 45,
    height: 40,
    backgroundColor: "#333",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  shapeBtn: {
    paddingHorizontal: 15,
    height: 40,
    backgroundColor: "#4A90E2",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonStack: { width: "100%", gap: 10 },
  actionBtn: {
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    width: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  cropBox: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: "#fff",
    borderStyle: "dashed",
  },
  controls: {
    position: "absolute",
    bottom: 50,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  shutter: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  shutterInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: "#ccc",
  },
  navText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.85)",
  },
  modalContent: {
    width: 320,
    backgroundColor: "#1c1c1c",
    padding: 25,
    borderRadius: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FF4444",
    marginBottom: 10,
  },
  modalText: { color: "#aaa", marginBottom: 25, fontSize: 14 },
  modalButtonRow: { flexDirection: "row", gap: 12 },
  modalBtn: {
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 10,
    minWidth: 110,
    alignItems: "center",
  },

  // --- UPDATED DETAILS MODAL STYLES ---
  detailsFullContainer: { flex: 1, backgroundColor: "#0f0f0f" },
  detailsHeader: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1c1c1c",
  },
  detailsMainTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#4A90E2",
    letterSpacing: 1,
  },
  closeRoundBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: { padding: 20 },
  imageContainer: {
    width: "100%",
    height: 250,
    borderRadius: 15,
    overflow: "hidden",
    backgroundColor: "#1c1c1c",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#333",
  },
  driveImage: { width: "100%", height: "100%", resizeMode: "contain" },
  idBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#4A90E2",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 15,
  },
  idBadgeText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  statsTable: {
    backgroundColor: "#1c1c1c",
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  statsRow: { flexDirection: "row", marginBottom: 15 },
  statsCol: { flex: 1 },
  label: {
    fontSize: 11,
    color: "#666",
    textTransform: "uppercase",
    letterSpacing: 1,
    fontWeight: "700",
  },
  value: { fontSize: 15, color: "#fff", fontWeight: "600", marginTop: 2 },
  expandableContainer: {
    backgroundColor: "#1c1c1c",
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
  },
  expandableHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    alignItems: "center",
  },
  expandableTitle: { fontSize: 15, fontWeight: "600", color: "#efefef" },
  expandableIcon: { color: "#4A90E2", fontSize: 10 },
  expandableContent: {
    padding: 16,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: "#2a2a2a",
  },
  contentText: { fontSize: 14, lineHeight: 22, color: "#bbb" },
  miscInfoContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#161616",
    borderRadius: 12,
  },
  miscHeader: {
    fontSize: 14,
    color: "#444",
    fontWeight: "bold",
    marginBottom: 10,
    textTransform: "uppercase",
  },
  miscRow: { fontSize: 12, color: "#888", marginBottom: 4 },
  bottomCloseBtn: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: "#50C878",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
    elevation: 8,
  },
});
