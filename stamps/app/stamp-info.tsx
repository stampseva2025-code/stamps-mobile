import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import * as Speech from "expo-speech";
import React, { useRef, useState } from "react";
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

// --- MULTILINGUAL DICTIONARY ---
const TRANSLATIONS: any = {
  en: {
    country: "Country",
    year: "Year",
    denom: "Denomination",
    value: "Value",
    color: "Color",
    theme: "Theme",
    insights: "AI Insights",
    summaryBtn: "🔊 Read Summary",
    techData: "Technical Data",
    back: "Back to Info Home",
    narrative: "Narrative Script",
    history: "Historical Context",
    symbolism: "Design Symbolism",
    funfact: "Curator Fun Fact",
    remarks: "Remarks",
  },
  hi: {
    country: "देश",
    year: "वर्ष",
    denom: "मूल्यवर्ग",
    value: "अनुमानित मूल्य",
    color: "रंग",
    theme: "विषय",
    insights: "एआई अंतर्दृष्टि",
    summaryBtn: "🔊 सारांश पढ़ें",
    techData: "तकनीकी डेटा",
    back: "होम पर वापस जाएं",
    narrative: "कहानी",
    history: "ऐतिहासिक संदर्भ",
    symbolism: "डिजाइन प्रतीकवाद",
    funfact: "क्यूरेटर रोचक तथ्य",
    remarks: "टिप्पणियाँ",
  },
  pa: {
    country: "ਦੇਸ਼",
    year: "ਸਾਲ",
    denom: "ਮੁੱਲ",
    value: "ਅਨੁਮਾਨਿਤ ਕੀਮਤ",
    color: "ਰੰਗ",
    theme: "ਵਿਸ਼ਾ",
    insights: "AI ਜਾਣਕਾਰੀ",
    summaryBtn: "🔊 ਸਾਰ ਪੜ੍ਹੋ",
    techData: "ਤਕਨੀਕੀ ਡੇਟਾ",
    back: "ਵਾਪਸ ਜਾਓ",
    narrative: "ਕਹਾਣੀ ਸਕ੍ਰਿਪਟ",
    history: "ਇਤਿਹਾਸਕ ਸੰਦਰਭ",
    symbolism: "ਡਿਜ਼ਾਈਨ ਪ੍ਰਤੀਕਵਾਦ",
    funfact: "ਕਿਊਰੇਟਰ ਫਨ ਫੈਕਟ",
    remarks: "ਟਿੱਪਣੀਆਂ",
  },
  zh: {
    country: "国家",
    year: "年份",
    denom: "面值",
    value: "估值",
    color: "颜色",
    theme: "主题",
    insights: "AI 见解",
    summaryBtn: "🔊 阅读摘要",
    techData: "技术数据",
    back: "返回主页",
    narrative: "叙述脚本",
    history: "历史背景",
    symbolism: "设计象征",
    funfact: "趣味事实",
    remarks: "备注",
  },
  es: {
    country: "País",
    year: "Año",
    denom: "Denominación",
    value: "Valor",
    color: "Color",
    theme: "Tema",
    insights: "Información IA",
    summaryBtn: "🔊 Leer Resumen",
    techData: "Datos Técnicos",
    back: "Volver al Inicio",
    narrative: "Narrativa",
    history: "Contexto Histórico",
    symbolism: "Simbología",
    funfact: "Dato Curioso",
    remarks: "Observaciones",
  },
  fr: {
    country: "Pays",
    year: "Année",
    denom: "Dénomination",
    value: "Valeur",
    color: "Couleur",
    theme: "Thème",
    insights: "Aperçu IA",
    summaryBtn: "🔊 Résumé",
    techData: "Données Tech",
    back: "Retour",
    narrative: "Récit",
    history: "Contexte",
    symbolism: "Symbolisme",
    funfact: "Anecdote",
    remarks: "Remarques",
  },
  bn: {
    country: "দেশ",
    year: "বছর",
    denom: "মূল্যমান",
    value: "মূল্য",
    color: "রঙ",
    theme: "বিষয়",
    insights: "AI তথ্য",
    summaryBtn: "🔊 সারসংক্ষেপ",
    techData: "প্রযুক্তিগত তথ্য",
    back: "ফিরে যান",
    narrative: "বর্ণনা",
    history: "ইতিহাস",
    symbolism: "প্রতীকবাদ",
    funfact: "মজার তথ্য",
    remarks: "মন্তব্য",
  },
  ta: {
    country: "நாடு",
    year: "ஆண்டு",
    denom: "மதிப்பு",
    value: "விலை",
    color: "நிறம்",
    theme: "கருப்பொருள்",
    insights: "AI நுண்ணறிவு",
    summaryBtn: "🔊 சுருக்கம்",
    techData: "தொழில்நுட்ப தரவு",
    back: "திரும்பிச் செல்",
    narrative: "கதை",
    history: "வரலாறு",
    symbolism: "குறியீடு",
    funfact: "உண்மை",
    remarks: "குறிப்புகள்",
  },
  te: {
    country: "దేశం",
    year: "సంవత్సరం",
    denom: "విలువ",
    value: "ధర",
    color: "రంగు",
    theme: "అంశం",
    insights: "AI సమాచారం",
    summaryBtn: "🔊 సారాంశం",
    techData: "సాంకేతిక డేటా",
    back: "వెనుకకు",
    narrative: "కథ",
    history: "చరిత్ర",
    symbolism: "చిహ్నం",
    funfact: "నిజం",
    remarks: "వ్యాఖ్యలు",
  },
  kn: {
    country: "ದೇಶ",
    year: "ವರ್ಷ",
    denom: "ಮೌಲ್ಯ",
    value: "ಬೆಲೆ",
    color: "ಬಣ್ಣ",
    theme: "ವಿಷಯ",
    insights: "AI ಮಾಹಿತಿ",
    summaryBtn: "🔊 ಸಾರಾಂಶ",
    techData: "ತಾಂತ್ರಿಕ ಮಾಹಿತಿ",
    back: "ಹಿಂದಕ್ಕೆ",
    narrative: "ಕಥೆ",
    history: "ಇತಿಹಾಸ",
    symbolism: "ಸಂಕೇತ",
    funfact: "ಸತ್ಯ",
    remarks: "ಟಿಪ್ಪಣಿಗಳು",
  },
  ml: {
    country: "രാജ്യം",
    year: "വർഷം",
    denom: "മൂല്യം",
    value: "വില",
    color: "നിറം",
    theme: "विषय",
    insights: "AI വിവരം",
    summaryBtn: "🔊 സംഗ്രഹം",
    techData: "സാങ്കേതിക ഡാറ്റ",
    back: "തിരികെ",
    narrative: "കഥ",
    history: "ചരിത്രം",
    symbolism: "പ്രതീകം",
    funfact: "വസ്തുത",
    remarks: "അഭിപ്രായങ്ങൾ",
  },
  as: {
    country: "দেশ",
    year: "বছৰ",
    denom: "মূল্য",
    value: "দাম",
    color: "ৰং",
    theme: "বিষয়",
    insights: "AI তথ্য",
    summaryBtn: "🔊 সাৰাংশ",
    techData: "কাৰিকৰী তথ্য",
    back: "পিছਲৈ",
    narrative: "বৰ্ণনা",
    history: "ইতিহাস",
    symbolism: "প্ৰতীক",
    funfact: "তথ্য",
    remarks: "মন্তব্য",
  },
  ko: {
    country: "국가",
    year: "연도",
    denom: "액면가",
    value: "가치",
    color: "색상",
    theme: "주제",
    insights: "AI 통찰",
    summaryBtn: "🔊 요약 읽기",
    techData: "기술 데이터",
    back: "홈으로",
    narrative: "내러티브",
    history: "역사",
    symbolism: "상징",
    funfact: "사실",
    remarks: "비고",
  },
  gu: {
    country: "દેશ",
    year: "વર્ષ",
    denom: "મૂલ્ય",
    value: "કિંમત",
    color: "રંગ",
    theme: "વિષય",
    insights: "AI આંતરદૃષ્ટિ",
    summaryBtn: "🔊 સારાંશ વાંચો",
    techData: "તકનીકી ડેટા",
    back: "પાછા જાઓ",
    narrative: "વર્ણન",
    history: "ઇતિહાસ",
    symbolism: "પ્રતીકવાદ",
    funfact: "રસપ્રદ તથ્ય",
    remarks: "નોંધ",
  },
  mr: {
    country: "देश",
    year: "वर्ष",
    denom: "मूल्य",
    value: "किंमत",
    color: "रंग",
    theme: "विषय",
    insights: "AI माहिती",
    summaryBtn: "🔊 सारांश वाचा",
    techData: "तांत्रिक डेटा",
    back: "मागे जा",
    narrative: "कथा",
    history: "इतिहास",
    symbolism: "प्रतीकवाद",
    funfact: "रंजक तथ्य",
    remarks: "टिप्पणी",
  },
  or: {
    country: "ଦେଶ",
    year: "ବର୍ଷ",
    denom: "ମୂଲ୍ୟ",
    value: "ମୂଲ୍ୟ",
    color: "ରଙ୍ਗ",
    theme: "ବିଷୟ",
    insights: "AI ତଥ୍ୟ",
    summaryBtn: "🔊 ସାରାଂଶ ପଢନ୍ତু",
    techData: "ବୈଷୟିକ ତଥ୍ୟ",
    back: "ପଛକୁ ଫେରନ୍ତୁ",
    narrative: "ବର୍ଣ୍ଣନା",
    history: "ଇତିହାସ",
    symbolism: "ପ୍ରତୀକବାਦ",
    funfact: "ମଜାଦାର ତଥ୍ୟ",
    remarks: "ଟିପ୍ਪଣୀ",
  },
  ur: {
    country: "ملک",
    year: "سال",
    denom: "قیمت",
    value: "قدر",
    color: "رنگ",
    theme: "موضوع",
    insights: "AI بصیرت",
    summaryBtn: "🔊 خلاصہ سنیں",
    techData: "تکنیکی ڈیٹا",
    back: "واپس جائیں",
    narrative: "بیانیہ",
    history: "تاریخ",
    symbolism: "علامت",
    funfact: "دلچسپ حقیقت",
    remarks: "ریمارکس",
  },
  ar: {
    country: "دولة",
    year: "سنة",
    denom: "فئة",
    value: "قيمة",
    color: "لون",
    theme: "موضوع",
    insights: "رؤى AI",
    summaryBtn: "🔊 قراءة الملخص",
    techData: "بيانات تقنية",
    back: "العودة",
    narrative: "سيناريو",
    history: "تاريخ",
    symbolism: "رمزية",
    funfact: "حقيقة ممتعة",
    remarks: "ملاحظات",
  },
  de: {
    country: "Land",
    year: "Jahr",
    denom: "Nennwert",
    value: "Wert",
    color: "Farbe",
    theme: "Thema",
    insights: "AI-Einblicke",
    summaryBtn: "🔊 Zusammenfassung",
    techData: "Tech-Daten",
    back: "Zurück",
    narrative: "Skript",
    history: "Geschichte",
    symbolism: "Symbolik",
    funfact: "Fakt",
    remarks: "Bemerkung",
  },
  it: {
    country: "Paese",
    year: "Anno",
    denom: "Valore",
    value: "Prezzo",
    color: "Colore",
    theme: "Tema",
    insights: "Approfondimenti AI",
    summaryBtn: "🔊 Leggi Riassunto",
    techData: "Dati Tecnici",
    back: "Indietro",
    narrative: "Narrativa",
    history: "Storia",
    symbolism: "Simbolismo",
    funfact: "Curiosità",
    remarks: "Note",
  },
  ja: {
    country: "国",
    year: "年",
    denom: "額面",
    value: "価値",
    color: "色",
    theme: "テーマ",
    insights: "AI分析",
    summaryBtn: "🔊 要約を読む",
    techData: "技術データ",
    back: "戻る",
    narrative: "ナラティブ",
    history: "歴史",
    symbolism: "象徴",
    funfact: "豆知識",
    remarks: "備考",
  },
  pt: {
    country: "País",
    year: "Ano",
    denom: "Valor",
    value: "Estimativa",
    color: "Cor",
    theme: "Tema",
    insights: "Insights IA",
    summaryBtn: "🔊 Ler Resumo",
    techData: "Dados Técnicos",
    back: "Voltar",
    narrative: "Narrativa",
    history: "História",
    symbolism: "Simbolismo",
    funfact: "Fato",
    remarks: "Notas",
  },
  ru: {
    country: "Страна",
    year: "Год",
    denom: "Номинал",
    value: "Цена",
    color: "Цвет",
    theme: "Тема",
    insights: "AI анализ",
    summaryBtn: "🔊 Итог",
    techData: "Тех данные",
    back: "Назад",
    narrative: "Сценарий",
    history: "История",
    symbolism: "Символика",
    funfact: "Факт",
    remarks: "Заметки",
  },
  vi: {
    country: "Quốc gia",
    year: "Năm",
    denom: "Mệnh giá",
    value: "Giá trị",
    color: "Màu sắc",
    theme: "Chủ đề",
    insights: "Thông tin AI",
    summaryBtn: "🔊 Đọc tóm tắt",
    techData: "Dữ liệu kỹ thuật",
    back: "Quay lại",
    narrative: "Kịch bản",
    history: "Lịch sử",
    symbolism: "Biểu tượng",
    funfact: "Sự thật",
    remarks: "Ghi chú",
  },
  tr: {
    country: "Ülke",
    year: "Yıl",
    denom: "Değer",
    value: "Fiyat",
    color: "Renk",
    theme: "Tema",
    insights: "AI Bilgisi",
    summaryBtn: "🔊 Özeti Oku",
    techData: "Teknik Veri",
    back: "Geri",
    narrative: "Anlatım",
    history: "Tarih",
    symbolism: "Sembolizm",
    funfact: "İlginç Bilgi",
    remarks: "Notlar",
  },
};

const LANGUAGES = [
  // PRIORITY ORDER
  { id: "en", label: "English", code: "en-US" },
  { id: "hi", label: "Hindi", code: "hi-IN" },
  { id: "pa", label: "Punjabi", code: "pa-IN" },
  { id: "es", label: "Spanish", code: "es-ES" },
  { id: "it", label: "Italian", code: "it-IT" },
  { id: "fr", label: "French", code: "fr-FR" },
  { id: "nl", label: "Dutch", code: "nl-NL" },

  // INDIAN LANGUAGES
  { id: "as", label: "Assamese", code: "as-IN" },
  { id: "bn", label: "Bengali", code: "bn-IN" },
  { id: "hi", label: "Bodo", code: "hi-IN" },
  { id: "hi", label: "Dogri", code: "hi-IN" },
  { id: "gu", label: "Gujarati", code: "gu-IN" },
  { id: "kn", label: "Kannada", code: "kn-IN" },
  { id: "hi", label: "Kashmiri", code: "hi-IN" },
  { id: "hi", label: "Konkani", code: "hi-IN" },
  { id: "hi", label: "Maithili", code: "hi-IN" },
  { id: "ml", label: "Malayalam", code: "ml-IN" },
  { id: "hi", label: "Manipuri", code: "hi-IN" },
  { id: "mr", label: "Marathi", code: "mr-IN" },
  { id: "ne", label: "Nepali", code: "ne-NP" },
  { id: "or", label: "Odia", code: "or-IN" },
  { id: "hi", label: "Sanskrit", code: "hi-IN" },
  { id: "hi", label: "Santali", code: "hi-IN" },
  { id: "hi", label: "Sindhi", code: "hi-IN" },
  { id: "ta", label: "Tamil", code: "ta-IN" },
  { id: "te", label: "Telugu", code: "te-IN" },
  { id: "ur", label: "Urdu", code: "ur-PK" },

  // TOP 10 MOST SPOKEN (MANDARIN, ARABIC, PORTUGUESE, RUSSIAN, JAPANESE, GERMAN, INDONESIAN, KOREAN, VIETNAMESE, TURKISH)
  { id: "zh", label: "Mandarin", code: "zh-CN" },
  { id: "ar", label: "Arabic", code: "ar-SA" },
  { id: "pt", label: "Portuguese", code: "pt-BR" },
  { id: "ru", label: "Russian", code: "ru-RU" },
  { id: "ja", label: "Japanese", code: "ja-JP" },
  { id: "de", label: "German", code: "de-DE" },
  { id: "id", label: "Indonesian", code: "id-ID" },
  { id: "ko", label: "Korean", code: "ko-KR" },
  { id: "vi", label: "Vietnamese", code: "vi-VN" },
  { id: "tr", label: "Turkish", code: "tr-TR" },

  // REST OF THE LANGUAGES
  { id: "ha", label: "Hausa", code: "ha-NG" },
  { id: "th", label: "Thai", code: "th-TH" },
  { id: "pl", label: "Polish", code: "pl-PL" },
  { id: "uk", label: "Ukrainian", code: "uk-UA" },
  { id: "el", label: "Greek", code: "el-GR" },
  { id: "hu", label: "Hungarian", code: "hu-HU" },
  { id: "cs", label: "Czech", code: "cs-CZ" },
  { id: "sv", label: "Swedish", code: "sv-SE" },
];

// --- EXPANDABLE SECTIONS COMPONENT WITH TEXT-TO-SPEECH ---
const ExpandableSection = ({
  title,
  content,
  icon,
  langCode,
}: {
  title: string;
  content: string;
  icon: string;
  langCode: string;
}) => {
  const [expanded, setExpanded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!content || content.length < 2) return null;

  const toggleSpeech = () => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      Speech.speak(content, {
        language: langCode,
        onDone: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
        rate: 0.9,
      });
    }
  };

  return (
    <View style={styles.expandableContainer}>
      <View style={styles.expandableHeaderRow}>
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

        <TouchableOpacity
          style={[
            styles.speakerBtn,
            isSpeaking && { backgroundColor: "#4A90E2" },
          ]}
          onPress={toggleSpeech}
        >
          <ThemedText style={{ fontSize: 16 }}>
            {isSpeaking ? "🛑" : "🔊"}
          </ThemedText>
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={styles.expandableContent}>
          <ThemedText style={styles.contentText}>{content}</ThemedText>
        </View>
      )}
    </View>
  );
};

export default function StampInfoScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [selectedLang, setSelectedLang] = useState(
    LANGUAGES.find((l) => l.id === "en") || LANGUAGES[0],
  );
  const [isScanning, setIsScanning] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [mode, setMode] = useState<"menu" | "camera" | "preview">("menu");
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [originalPhoto, setOriginalPhoto] = useState<any>(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [matchId, setMatchId] = useState("");
  const [stampInfo, setStampInfo] = useState<any>(null);
  const [translatedInfo, setTranslatedInfo] = useState<any>(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  const [cropConfig, setCropConfig] = useState({
    zoom: 0.6,
    widthFactor: 1.0,
    heightFactor: 1.0,
    offsetX: 0,
    offsetY: 0,
  });

  const cameraRef = useRef<CameraView>(null);

  const t = TRANSLATIONS[selectedLang.id] || TRANSLATIONS["en"];

  React.useEffect(() => {
    // STOP SPEECH IMMEDIATELY WHEN LANGUAGE CHANGES
    Speech.stop();

    if (selectedLang.id === "en") {
      setTranslatedInfo(stampInfo);
      return;
    }
    if (stampInfo) {
      translateAllContent(selectedLang.id);
    }
  }, [selectedLang, stampInfo]);

  const translateAllContent = async (langId: string) => {
    try {
      setIsTranslating(true);
      const keysToTranslate = [
        "narrative_script",
        "historical_context",
        "design_symbolism",
        "curator_fun_fact",
        "Remarks",
      ];
      let updatedInfo = { ...stampInfo };

      const translationPromises = keysToTranslate.map(async (key) => {
        if (!stampInfo[key]) return;
        const resp = await fetch(`${API_URL}/translate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({ text: stampInfo[key], language: langId }),
        });
        const data = await resp.json();
        updatedInfo[key] = data.translated_text || stampInfo[key];
      });

      await Promise.all(translationPromises);
      setTranslatedInfo(updatedInfo);
    } catch (err) {
      console.error("Bulk Translation Error:", err);
    } finally {
      setIsTranslating(false);
    }
  };

  const readTopStats = () => {
    if (!stampInfo) return;
    const summary = `${t.country}: ${stampInfo.Country || "Unknown"}. ${t.year}: ${stampInfo.Year || "Unknown"}. ${t.denom}: ${stampInfo.Denomination || "Not specified"}. ${t.value}: ${stampInfo.estimated_value || "Unknown"}.`;
    Speech.speak(summary, { language: selectedLang.code, rate: 0.9 });
  };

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
        body: JSON.stringify({ image: base64data }),
      });
      const result = await response.json();
      if (result.is_duplicate) {
        setMatchId(result.match_id);
        setStampInfo(result.stamp_info);
        setTranslatedInfo(result.stamp_info);
        setModalVisible(true);
      } else {
        Alert.alert(
          "Analysis Result",
          "No specific stamp found in our database.",
        );
        setMode("menu");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("API Error", "Unable to reach the AI analysis server.");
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
          Stamp AI Info
        </ThemedText>
        <ThemedText
          style={{ textAlign: "center", marginBottom: 20, color: "#888" }}
        >
          Upload or take a photo to get AI insights.
        </ThemedText>
        <TouchableOpacity
          style={[styles.card, { backgroundColor: "#4A90E2" }]}
          onPress={() => setMode("camera")}
        >
          <ThemedText style={styles.cardText}>📸 Take Photo</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.card, { backgroundColor: "#50C878" }]}
          onPress={handleGalleryUpload}
        >
          <ThemedText style={styles.cardText}>🖼️ Gallery Upload</ThemedText>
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
                Stamp Identified!
              </ThemedText>
              <ThemedText style={styles.modalText}>
                Catalog ID: {matchId}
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
                  <ThemedText style={{ color: "#fff" }}>
                    Show Insights
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          animationType="slide"
          visible={detailsModalVisible}
          onRequestClose={() => setDetailsModalVisible(false)}
        >
          <ThemedView style={styles.detailsFullContainer}>
            <View style={styles.detailsHeader}>
              <ThemedText style={styles.detailsMainTitle}>
                {t.insights}
              </ThemedText>
              <TouchableOpacity
                onPress={() => {
                  Speech.stop();
                  setDetailsModalVisible(false);
                }}
                style={styles.closeRoundBtn}
              >
                <ThemedText style={{ color: "#fff", fontSize: 20 }}>
                  ✕
                </ThemedText>
              </TouchableOpacity>
            </View>

            <View style={{ backgroundColor: "#1c1c1c" }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.langBar}
              >
                {LANGUAGES.map((l, index) => (
                  <TouchableOpacity
                    key={`${l.id}-${index}`}
                    onPress={() => setSelectedLang(l)}
                    style={[
                      styles.langBtn,
                      selectedLang.label === l.label && styles.langBtnActive,
                    ]}
                  >
                    <ThemedText
                      style={[
                        styles.langBtnText,
                        selectedLang.label === l.label && { color: "#fff" },
                      ]}
                    >
                      {l.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {isTranslating ? (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <ActivityIndicator size="large" color="#4A90E2" />
                <ThemedText style={{ marginTop: 10 }}>
                  Translating content...
                </ThemedText>
              </View>
            ) : (
              <ScrollView contentContainerStyle={styles.scrollContent}>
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
                <TouchableOpacity
                  style={styles.readStatsBtn}
                  onPress={readTopStats}
                >
                  <ThemedText style={styles.readStatsText}>
                    {t.summaryBtn}
                  </ThemedText>
                </TouchableOpacity>

                <View style={styles.statsTable}>
                  <View style={styles.statsRow}>
                    <View style={styles.statsCol}>
                      <ThemedText style={styles.label}>{t.country}</ThemedText>
                      <ThemedText style={styles.value}>
                        {stampInfo?.Country}
                      </ThemedText>
                    </View>
                    <View style={styles.statsCol}>
                      <ThemedText style={styles.label}>{t.year}</ThemedText>
                      <ThemedText style={styles.value}>
                        {stampInfo?.Year}
                      </ThemedText>
                    </View>
                  </View>
                  <View style={styles.statsRow}>
                    <View style={styles.statsCol}>
                      <ThemedText style={styles.label}>{t.denom}</ThemedText>
                      <ThemedText style={styles.value}>
                        {stampInfo?.Denomination}
                      </ThemedText>
                    </View>
                    <View style={styles.statsCol}>
                      <ThemedText style={styles.label}>{t.value}</ThemedText>
                      <ThemedText style={styles.value}>
                        {stampInfo?.estimated_value || "N/A"}
                      </ThemedText>
                    </View>
                  </View>
                  <View style={styles.statsRow}>
                    <View style={styles.statsCol}>
                      <ThemedText style={styles.label}>{t.color}</ThemedText>
                      <ThemedText style={styles.value}>
                        {stampInfo?.Color}
                      </ThemedText>
                    </View>
                    <View style={styles.statsCol}>
                      <ThemedText style={styles.label}>{t.theme}</ThemedText>
                      <ThemedText style={styles.value}>
                        {stampInfo?.THEME}
                      </ThemedText>
                    </View>
                  </View>
                </View>

                <ExpandableSection
                  title={t.narrative}
                  icon="🎙️"
                  content={translatedInfo?.narrative_script}
                  langCode={selectedLang.code}
                />
                <ExpandableSection
                  title={t.history}
                  icon="🏛️"
                  content={translatedInfo?.historical_context}
                  langCode={selectedLang.code}
                />
                <ExpandableSection
                  title={t.symbolism}
                  icon="🎨"
                  content={translatedInfo?.design_symbolism}
                  langCode={selectedLang.code}
                />
                <ExpandableSection
                  title={t.funfact}
                  icon="💡"
                  content={translatedInfo?.curator_fun_fact}
                  langCode={selectedLang.code}
                />
                <ExpandableSection
                  title={t.remarks}
                  icon="📝"
                  content={translatedInfo?.Remarks}
                  langCode={selectedLang.code}
                />

                <View style={styles.miscInfoContainer}>
                  <ThemedText style={styles.miscHeader}>
                    {t.techData}
                  </ThemedText>
                  <ThemedText style={styles.miscRow}>
                    Database ID: {stampInfo?.id}
                  </ThemedText>
                  <ThemedText style={styles.miscRow}>
                    Folder: {stampInfo?.folder}
                  </ThemedText>
                  <ThemedText style={styles.miscRow}>
                    Operator: {stampInfo?.Operator}
                  </ThemedText>
                  <ThemedText style={styles.miscRow}>
                    Created: {stampInfo?.created_at}
                  </ThemedText>
                </View>
                <View style={{ height: 120 }} />
              </ScrollView>
            )}

            <TouchableOpacity
              style={styles.bottomCloseBtn}
              onPress={() => {
                Speech.stop();
                setDetailsModalVisible(false);
                setMode("menu");
              }}
            >
              <ThemedText style={styles.cardText}>{t.back}</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </Modal>

        <ThemedText style={{ marginBottom: 10 }}>Align Stamp for AI</ThemedText>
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
              <ThemedText style={styles.cardText}>🔍 Analyze Stamp</ThemedText>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "#FF4444" }]}
            onPress={() => setMode("camera")}
          >
            <ThemedText style={styles.cardText}>📸 New Photo</ThemedText>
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
  container: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  menuContainer: { flex: 1, padding: 30, justifyContent: "center", gap: 15 },
  title: {
    textAlign: "center",
    marginBottom: 10,
    fontSize: 24,
    fontWeight: "bold",
  },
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
    color: "#50C878",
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
  langBar: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 15,
    backgroundColor: "#1c1c1c",
    paddingBottom: 15,
  },
  langBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#222",
    borderWidth: 1,
    borderColor: "#333",
  },
  langBtnActive: { backgroundColor: "#4A90E2", borderColor: "#4A90E2" },
  langBtnText: { fontSize: 13, color: "#aaa", fontWeight: "bold" },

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
  readStatsBtn: {
    backgroundColor: "#222",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#4A90E2",
  },
  readStatsText: { color: "#efefef", fontSize: 14, fontWeight: "bold" },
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
  expandableHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1c1c1c",
  },
  expandableHeader: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    alignItems: "center",
  },
  speakerBtn: {
    padding: 12,
    marginRight: 8,
    borderRadius: 10,
    backgroundColor: "#333",
    justifyContent: "center",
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
