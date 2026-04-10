import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Stack } from "expo-router";
import * as Speech from "expo-speech";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

// ⚠️ CHANGE THIS to your Ngrok/Local URL
const NGROK_URL = "https://laure-formfitting-cecil.ngrok-free.dev";
const API_URL = "https://stampseva2025.pythonanywhere.com";
const SHARED_SECRET_KEY = "Your_Very_Secret_Stamp_Code_123";

// --- COUNTRIES LIST (Formatted for Python Backend) ---
const COUNTRIES = [
  { name: "All Countries (Master Index)", flag: "🌍", value: "all" },
  { name: "Afghanistan", flag: "🇦🇫", value: "afghanistan" },
  { name: "Albania", flag: "🇦🇱", value: "albania" },
  { name: "Algeria", flag: "🇩🇿", value: "algeria" },
  { name: "Andorra", flag: "🇦🇩", value: "andorra" },
  { name: "Angola", flag: "🇦🇴", value: "angola" },
  { name: "Argentina", flag: "🇦🇷", value: "argentina" },
  { name: "Australia", flag: "🇦🇺", value: "australia" },
  { name: "Austria", flag: "🇦🇹", value: "austria" },
  { name: "Bangladesh", flag: "🇧🇩", value: "bangladesh" },
  { name: "Belgium", flag: "🇧🇪", value: "belgium" },
  { name: "Brazil", flag: "🇧🇷", value: "brazil" },
  { name: "Canada", flag: "🇨🇦", value: "canada" },
  { name: "China", flag: "🇨🇳", value: "china" },
  { name: "Colombia", flag: "🇨🇴", value: "colombia" },
  { name: "Denmark", flag: "🇩🇰", value: "denmark" },
  { name: "Egypt", flag: "🇪🇬", value: "egypt" },
  { name: "France", flag: "🇫🇷", value: "france" },
  { name: "Germany", flag: "🇩🇪", value: "germany" },
  { name: "Greece", flag: "🇬🇷", value: "greece" },
  { name: "India", flag: "🇮🇳", value: "india" },
  { name: "Indonesia", flag: "🇮🇩", value: "indonesia" },
  { name: "Iran", flag: "🇮🇷", value: "iran" },
  { name: "Iraq", flag: "🇮🇶", value: "iraq" },
  { name: "Ireland", flag: "🇮🇪", value: "ireland" },
  { name: "Israel", flag: "🇮🇱", value: "israel" },
  { name: "Italy", flag: "🇮🇹", value: "italy" },
  { name: "Japan", flag: "🇯🇵", value: "japan" },
  { name: "Kenya", flag: "🇰🇪", value: "kenya" },
  { name: "Malaysia", flag: "🇲🇾", value: "malaysia" },
  { name: "Mexico", flag: "🇲🇽", value: "mexico" },
  { name: "Netherlands", flag: "🇳🇱", value: "netherlands" },
  { name: "New Zealand", flag: "🇳🇿", value: "new_zealand" },
  { name: "Nigeria", flag: "🇳🇬", value: "nigeria" },
  { name: "Norway", flag: "🇳🇴", value: "norway" },
  { name: "Pakistan", flag: "🇵🇰", value: "pakistan" },
  { name: "Peru", flag: "🇵🇪", value: "peru" },
  { name: "Philippines", flag: "🇵🇭", value: "philippines" },
  { name: "Poland", flag: "🇵🇱", value: "poland" },
  { name: "Portugal", flag: "🇵🇹", value: "portugal" },
  { name: "Russia", flag: "🇷🇺", value: "russia" },
  { name: "Saudi Arabia", flag: "🇸🇦", value: "saudi_arabia" },
  { name: "South Africa", flag: "🇿🇦", value: "south_africa" },
  { name: "South Korea", flag: "🇰🇷", value: "south_korea" },
  { name: "Spain", flag: "🇪🇸", value: "spain" },
  { name: "Sweden", flag: "🇸🇪", value: "sweden" },
  { name: "Switzerland", flag: "🇨🇭", value: "switzerland" },
  { name: "Thailand", flag: "🇹🇭", value: "thailand" },
  { name: "Turkey", flag: "🇹🇷", value: "turkey" },
  { name: "United Arab Emirates", flag: "🇦🇪", value: "united_arab_emirates" },
  { name: "United Kingdom", flag: "🇬🇧", value: "united_kingdom" },
  { name: "United States", flag: "🇺🇸", value: "united_states" },
  { name: "Vietnam", flag: "🇻🇳", value: "vietnam" },
];

// --- MULTILINGUAL DICTIONARY (Imported from stamp-info.tsx) ---
const TRANSLATIONS: any = {
  en: {
    country: "Country",
    year: "Year",
    denom: "Denomination",
    value: "Value",
    color: "Color",
    theme: "Theme",
    insights: "Insights",
    summaryBtn: "🔊 Read Summary",
    techData: "Technical Data",
    back: "Back to Search",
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
    back: "वापस जाएं",
    narrative: "कहानी",
    history: "ऐतिहासिक संदर्भ",
    symbolism: "डिजाइन प्रतीकवाद",
    funfact: "रोचक तथ्य",
    remarks: "टिप्पणियाँ",
  },
  pa: {
    country: "ਦੇਸ਼",
    year: "ਸਾਲ",
    denom: "ਮੁੱਲ",
    value: "ਅਨੁਮਾਨਿਤ ਕੀਮਤ",
    color: "ਰੰਗ",
    theme: "ਵਿਸ਼ਾ",
    insights: "ਜਾਣਕਾਰੀ",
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
    insights: "见解",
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
    insights: "তথ্য",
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
    insights: "நுண்ணறிவு",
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
    insights: "సమాచారం",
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
    insights: "ಮಾಹಿತಿ",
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
    insights: "വിവരം",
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
    insights: "তথ্য",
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
    insights: "통찰",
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
    insights: "આંતરદૃષ્ટિ",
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
    denom: "मूल मूल्य",
    value: "किंमत",
    color: "रंग",
    theme: "विषय",
    insights: "माहिती",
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
    insights: "ତଥ୍ୟ",
    summaryBtn: "🔊 ସାରାଂଶ ପଢନ୍ତু",
    techData: "ବୈଷୟିକ ତଥ୍ୟ",
    back: "ପଛକୁ ଫେରନ୍ତୁ",
    narrative: "ବର୍ଣ୍ଣନା",
    history: "ଇତିହାସ",
    symbolism: "ପ୍ରତୀକବାਦ",
    funfact: "ମଜାଦାର ତଥ୍ୟ",
    remarks: "ଟିପ୍ପଣୀ",
  },
  ur: {
    country: "ملک",
    year: "سال",
    denom: "قیمت",
    value: "قدر",
    color: "رنگ",
    theme: "موضوع",
    insights: "بصیرت",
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
    insights: "анализ",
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
    insights: "Bilgisi",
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
  { id: "zh", label: "Mandarin", code: "zh-CN" },
  { id: "th", label: "Thai", code: "th-TH" },
  { id: "vi", label: "Vietnamese", code: "vi-VN" },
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
  { id: "ar", label: "Arabic", code: "ar-SA" },
  { id: "pt", label: "Portuguese", code: "pt-BR" },
  { id: "ru", label: "Russian", code: "ru-RU" },
  { id: "ja", label: "Japanese", code: "ja-JP" },
  { id: "de", label: "German", code: "de-DE" },
  { id: "id", label: "Indonesian", code: "id-ID" },
  { id: "ko", label: "Korean", code: "ko-KR" },
  { id: "tr", label: "Turkish", code: "tr-TR" },

  // REST OF THE LANGUAGES
  { id: "ha", label: "Hausa", code: "ha-NG" },
  { id: "pl", label: "Polish", code: "pl-PL" },
  { id: "uk", label: "Ukrainian", code: "uk-UA" },
  { id: "el", label: "Greek", code: "el-GR" },
  { id: "hu", label: "Hungarian", code: "hu-HU" },
  { id: "cs", label: "Czech", code: "cs-CZ" },
  { id: "sv", label: "Swedish", code: "sv-SE" },
];

// --- EXPANDABLE SECTION COMPONENT ---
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

export default function AdvancedSearchScreen() {
  // --- CORE SEARCH STATES ---
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);

  // --- NEW ADVANCED OPTIONS STATES ---
  const [searchCountry, setSearchCountry] = useState("all");
  const [searchMethod, setSearchMethod] = useState("combined");
  const [searchMode, setSearchMode] = useState("noneall");
  const [showCountryModal, setShowCountryModal] = useState(false);

  // --- DETAILS MODAL STATES ---
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [stampInfo, setStampInfo] = useState<any>(null);
  const [translatedInfo, setTranslatedInfo] = useState<any>(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);

  const t = TRANSLATIONS[selectedLang.id] || TRANSLATIONS["en"];

  // --- TRANSLATION EFFECT ---
  useEffect(() => {
    Speech.stop();
    if (selectedLang.id === "en") {
      setTranslatedInfo(stampInfo);
      return;
    }
    if (stampInfo) translateAllContent(selectedLang.id);
  }, [selectedLang, stampInfo]);

  const translateAllContent = async (langId: string) => {
    try {
      setIsTranslating(true);
      const keys = [
        "narrative_script",
        "historical_context",
        "design_symbolism",
        "curator_fun_fact",
        "Remarks",
      ];
      let updatedInfo = JSON.parse(JSON.stringify(stampInfo));
      if (!updatedInfo.stamp_info) updatedInfo.stamp_info = {};

      const promises = keys.map(async (key) => {
        const textToTranslate =
          stampInfo?.stamp_info?.[key] || stampInfo?.[key];
        if (!textToTranslate) return;

        const resp = await fetch(`${NGROK_URL}/translate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({ text: textToTranslate, language: langId }),
        });
        const data = await resp.json();

        // Save translated text back (handles both nested and flat structures)
        if (stampInfo?.stamp_info) {
          updatedInfo.stamp_info[key] = data.translated_text || textToTranslate;
        } else {
          updatedInfo[key] = data.translated_text || textToTranslate;
        }
      });

      await Promise.all(promises);
      setTranslatedInfo(updatedInfo);
    } catch (err) {
      console.error("Translation Error:", err);
    } finally {
      setIsTranslating(false);
    }
  };

  const readTopStats = () => {
    if (!stampInfo) return;
    const info = stampInfo.stamp_info || stampInfo;
    const summary = `${t.country}: ${info.Country || "Unknown"}. ${t.year}: ${info.Year || "Unknown"}. ${t.denom}: ${info.Denomination || "Not specified"}.`;
    Speech.speak(summary, { language: selectedLang.code, rate: 0.9 });
  };

  // const openStampDetails = (cand: any) => {
  //   console.log("Selected Candidate for Details:", cand);
  //   setStampInfo(cand);
  //   setTranslatedInfo(cand);
  //   setSelectedLang(LANGUAGES[0]);
  //   setDetailsModalVisible(true);
  // };

  const openStampDetails = async (cand: any) => {
    console.log("Selected Candidate for Details:", cand);

    // 1. Check if the full details are missing
    if (!cand.stamp_info) {
      try {
        setIsFetchingDetails(true); // Turn on the loader

        // Grab the ID (falling back to match_id just in case)
        const stampId = cand.id || cand.match_id;
        console.log(`Fetching missing details for Stamp ID: ${stampId}...`);
        console.log(
          "API Endpoint:",
          `${API_URL}/api/get-stamp-full-detail/${stampId}`,
        );

        // Hit your GET endpoint
        const response = await fetch(
          `${API_URL}/api/get-stamp-full-detail/${stampId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "X-API-KEY": SHARED_SECRET_KEY, // If your GET API is secured
            },
          },
        );

        const result = await response.json();

        // 2. Attach the response to the candidate object
        // (Assuming your Python API returns { success: true, data: {...} } or just the object directly)
        cand.stamp_info = result.data || result;
      } catch (error) {
        console.error("Failed to fetch full stamp details:", error);
        Alert.alert(
          "Error",
          "Could not load the full stamp details from the server.",
        );
        setIsFetchingDetails(false);
        return; // Stop here if the fetch failed so the modal doesn't open empty
      } finally {
        setIsFetchingDetails(false); // Turn off the loader
      }
    }

    // 3. Proceed with opening the modal (now guaranteed to have stamp_info!)
    setStampInfo(cand);
    setTranslatedInfo(cand);
    setSelectedLang(LANGUAGES[0]);
    setDetailsModalVisible(true);
  };

  // --- IMAGE PICKERS ---
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
      base64: true,
    });
    if (!result.canceled && result.assets) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 || null);
      setResults([]);
      setSearched(false);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Required", "Camera access needed.");
      return;
    }
    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
      base64: true,
    });
    if (!result.canceled && result.assets) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 || null);
      setResults([]);
      setSearched(false);
    }
  };

  // --- ADVANCED EXECUTE SEARCH ---
  const executeSearch = async () => {
    if (!imageBase64) return;
    setLoading(true);
    setSearched(true);

    try {
      const response = await fetch(`${NGROK_URL}/check-duplicate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          image: imageBase64,
          fileName: searchMode, // 'none' or 'noneall'
          country: searchCountry, // 'all', 'india', etc.
          searchMethod: searchMethod, // 'combined', 'faiss_only', etc.
        }),
      });

      const result = await response.json();
      let dataToRender =
        result.candidates || (result.stamp_info ? [result] : []);

      if (result.success && dataToRender.length > 0) {
        setResults(dataToRender);
      } else {
        Alert.alert("No Matches", "No duplicates found. Safe to add!");
        setResults([]);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Connection Error", "Could not reach the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Advanced Search" }} />

      <ScrollView contentContainerStyle={styles.contentContainer}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">🔍 Advanced Search</ThemedText>
          <ThemedText style={styles.subtitle}>
            Precision matching using AI Vectors & Hashes.
          </ThemedText>
        </ThemedView>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#3498db" }]}
            onPress={pickImage}
          >
            <ThemedText style={styles.buttonText}>🖼️ Gallery</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#2ecc71" }]}
            onPress={takePhoto}
          >
            <ThemedText style={styles.buttonText}>📸 Camera</ThemedText>
          </TouchableOpacity>
        </View>

        {imageUri && (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: imageUri }}
              style={styles.previewImage}
              contentFit="contain"
            />

            {/* --- ADVANCED SEARCH CONTROLS --- */}
            <View style={styles.controlsContainer}>
              <ThemedText style={styles.controlHeader}>
                Search Method
              </ThemedText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.scrollRow}
              >
                {[
                  { id: "combined", icon: "🔗", label: "Combined" },
                  { id: "faiss_only", icon: "🧠", label: "AI Only" },
                  { id: "hashes_only", icon: "🧩", label: "Hashes Only" },
                  { id: "refined", icon: "✨", label: "Refined" },
                ].map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    onPress={() => setSearchMethod(opt.id)}
                    style={[
                      styles.chipBtn,
                      searchMethod === opt.id && styles.chipBtnActive,
                    ]}
                  >
                    <ThemedText
                      style={[
                        styles.chipText,
                        searchMethod === opt.id && { color: "white" },
                      ]}
                    >
                      {opt.icon} {opt.label}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <ThemedText style={styles.controlHeader}>
                Precision Mode
              </ThemedText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.scrollRow}
              >
                <TouchableOpacity
                  onPress={() => setSearchMode("noneall")}
                  style={[
                    styles.chipBtn,
                    searchMode === "noneall" && styles.chipBtnActive,
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.chipText,
                      searchMode === "noneall" && { color: "white" },
                    ]}
                  >
                    🌐 Broad Scan
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setSearchMode("none")}
                  style={[
                    styles.chipBtn,
                    searchMode === "none" && styles.chipBtnActive,
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.chipText,
                      searchMode === "none" && { color: "white" },
                    ]}
                  >
                    🎯 Strict Match
                  </ThemedText>
                </TouchableOpacity>
              </ScrollView>

              <ThemedText style={styles.controlHeader}>
                Target Country Index
              </ThemedText>
              <TouchableOpacity
                style={styles.countrySelectBtn}
                onPress={() => setShowCountryModal(true)}
              >
                <ThemedText style={{ color: "white", fontWeight: "bold" }}>
                  {searchCountry === "all"
                    ? "🌍 All Countries (Master)"
                    : `📍 ${COUNTRIES.find((c) => c.value === searchCountry)?.flag} ${COUNTRIES.find((c) => c.value === searchCountry)?.name}`}
                </ThemedText>
                <ThemedText style={{ color: "white" }}>▼</ThemedText>
              </TouchableOpacity>
            </View>
            {/* ------------------------------- */}

            <TouchableOpacity
              style={[
                styles.searchButton,
                loading && styles.searchButtonDisabled,
              ]}
              onPress={executeSearch}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.searchButtonText}>
                  🛑 Check Database
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* --- RESULTS GRID --- */}
        {searched && !loading && (
          <View style={styles.resultsContainer}>
            <ThemedText type="subtitle" style={styles.resultsHeader}>
              {results.length > 0
                ? "Results (Tap for Info)"
                : "No matches found."}
            </ThemedText>
            <View style={styles.grid}>
              {results.map((cand, index) => {
                const info = cand.stamp_info || {};
                const imageUrl =
                  info.drive_url ||
                  cand.drive_url ||
                  "https://via.placeholder.com/200?text=No+Image";
                const dbId = info.id || cand.id || "N/A";
                const title =
                  cand.match_id ||
                  info.fileName ||
                  cand.fileName ||
                  `Stamp #${dbId}`;
                const score = cand.score || 0;
                const isHighMatch = score >= 80;

                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.card}
                    onPress={() => openStampDetails(cand)}
                  >
                    <Image
                      source={{ uri: imageUrl }}
                      style={styles.cardImage}
                      contentFit="contain"
                    />
                    <View style={styles.cardInfo}>
                      <ThemedText style={styles.cardTitle} numberOfLines={1}>
                        {title}
                      </ThemedText>
                      <ThemedText
                        style={{
                          fontSize: 11,
                          color: "#7f8c8d",
                          marginBottom: 5,
                        }}
                      >
                        {info.Country || "Unknown"}
                      </ThemedText>
                      <View
                        style={[
                          styles.badge,
                          {
                            backgroundColor: isHighMatch
                              ? "#2ecc71"
                              : "#f39c12",
                          },
                        ]}
                      >
                        <ThemedText style={styles.badgeText}>
                          {score}% Match
                        </ThemedText>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      {/* 🟢 PASTE THE LOADER RIGHT HERE 🟢 */}
      {isFetchingDetails && (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: "rgba(0,0,0,0.6)",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 999,
            },
          ]}
        >
          <ActivityIndicator size="large" color="#4A90E2" />
          <ThemedText
            style={{ color: "white", marginTop: 10, fontWeight: "bold" }}
          >
            Fetching Stamp Details...
          </ThemedText>
        </View>
      )}

      {/* --- COUNTRY SELECTION MODAL --- */}
      <Modal
        visible={showCountryModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.countryModalContent}>
            <ThemedText
              style={{ fontSize: 18, fontWeight: "bold", marginBottom: 15 }}
            >
              Select Target Index
            </ThemedText>
            <FlatList
              data={COUNTRIES}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.countryListItem}
                  onPress={() => {
                    setSearchCountry(item.value);
                    setShowCountryModal(false);
                  }}
                >
                  <ThemedText style={{ fontSize: 16 }}>
                    {item.flag} {item.name}
                  </ThemedText>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={styles.closeModalBtn}
              onPress={() => setShowCountryModal(false)}
            >
              <ThemedText style={{ color: "white", fontWeight: "bold" }}>
                Cancel
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- STAMP DETAILS TRANSLATION MODAL --- */}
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
              <ThemedText style={{ color: "#fff", fontSize: 20 }}>✕</ThemedText>
            </TouchableOpacity>
          </View>

          <View style={{ backgroundColor: "#1c1c1c" }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.langBar}
            >
              {LANGUAGES.map((l) => (
                <TouchableOpacity
                  key={l.id}
                  onPress={() => setSelectedLang(l)}
                  style={[
                    styles.langBtnModal,
                    selectedLang.id === l.id && styles.langBtnActive,
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.langBtnText,
                      selectedLang.id === l.id && { color: "#fff" },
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
              <ThemedText style={{ marginTop: 10, color: "white" }}>
                Translating...
              </ThemedText>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.scrollContent}>
              {(stampInfo?.stamp_info?.drive_url || stampInfo?.drive_url) && (
                <View style={styles.imageContainer}>
                  <Image
                    source={{
                      uri:
                        stampInfo?.stamp_info?.drive_url ||
                        stampInfo?.drive_url,
                    }}
                    style={styles.driveImage}
                  />
                </View>
              )}

              <TouchableOpacity
                style={styles.readStatsBtn}
                onPress={readTopStats}
              >
                <ThemedText style={styles.readStatsText}>
                  {t.summaryBtn}
                </ThemedText>
              </TouchableOpacity>

              <View style={styles.statsTable}>
                {/* --- ROW 1: Country & Year --- */}
                <View style={styles.statsRow}>
                  <View style={styles.statsCol}>
                    <ThemedText style={styles.label}>{t.country}</ThemedText>
                    <ThemedText style={styles.value}>
                      {stampInfo?.stamp_info?.Country ||
                        stampInfo?.Country ||
                        "Unknown"}
                    </ThemedText>
                  </View>
                  <View style={styles.statsCol}>
                    <ThemedText style={styles.label}>{t.year}</ThemedText>
                    <ThemedText style={styles.value}>
                      {stampInfo?.stamp_info?.Year ||
                        stampInfo?.Year ||
                        "Unknown"}
                    </ThemedText>
                  </View>
                </View>

                {/* --- ROW 2: Denomination & Value (RESTORED) --- */}
                <View style={styles.statsRow}>
                  <View style={styles.statsCol}>
                    <ThemedText style={styles.label}>{t.denom}</ThemedText>
                    <ThemedText style={styles.value}>
                      {stampInfo?.stamp_info?.Denomination ||
                        stampInfo?.Denomination ||
                        "Unknown"}
                    </ThemedText>
                  </View>
                  <View style={styles.statsCol}>
                    <ThemedText style={styles.label}>{t.value}</ThemedText>
                    <ThemedText style={styles.value}>
                      {stampInfo?.stamp_info?.estimated_value ||
                        stampInfo?.estimated_value ||
                        "N/A"}
                    </ThemedText>
                  </View>
                </View>
              </View>

              <ExpandableSection
                title={t.narrative}
                icon="🎙️"
                content={
                  translatedInfo?.stamp_info?.narrative_script ||
                  translatedInfo?.narrative_script
                }
                langCode={selectedLang.code}
              />
              <ExpandableSection
                title={t.history}
                icon="🏛️"
                content={
                  translatedInfo?.stamp_info?.historical_context ||
                  translatedInfo?.historical_context
                }
                langCode={selectedLang.code}
              />
              <ExpandableSection
                title={t.symbolism}
                icon="🎨"
                content={
                  translatedInfo?.stamp_info?.design_symbolism ||
                  translatedInfo?.design_symbolism
                }
                langCode={selectedLang.code}
              />
              <ExpandableSection
                title={t.funfact}
                icon="💡"
                content={
                  translatedInfo?.stamp_info?.curator_fun_fact ||
                  translatedInfo?.curator_fun_fact
                }
                langCode={selectedLang.code}
              />
              <ExpandableSection
                title={t.remarks}
                icon="📝"
                content={
                  translatedInfo?.stamp_info?.Remarks || translatedInfo?.Remarks
                }
                langCode={selectedLang.code}
              />
              <View style={{ height: 120 }} />
            </ScrollView>
          )}

          <TouchableOpacity
            style={styles.bottomCloseBtn}
            onPress={() => {
              Speech.stop();
              setDetailsModalVisible(false);
            }}
          >
            <ThemedText style={styles.cardText}>{t.back}</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </Modal>
    </View>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7f6" },
  contentContainer: { padding: 20, paddingBottom: 40 },
  header: {
    alignItems: "center",
    marginBottom: 25,
    backgroundColor: "transparent",
  },
  subtitle: {
    fontSize: 14,
    color: "#7f8c8d",
    textAlign: "center",
    marginTop: 5,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    elevation: 2,
  },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 },

  previewContainer: {
    backgroundColor: "white",
    borderRadius: 15,
    padding: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 20,
  },
  previewImage: {
    width: "100%",
    height: 250,
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#ecf0f1",
  },

  // Advanced Controls Styles
  controlsContainer: { width: "100%", marginBottom: 15 },
  controlHeader: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#34495e",
    marginBottom: 8,
    marginTop: 5,
    textTransform: "uppercase",
  },
  scrollRow: { marginBottom: 15, flexDirection: "row" },
  chipBtn: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: "#ecf0f1",
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#bdc3c7",
  },
  chipBtnActive: { backgroundColor: "#e74c3c", borderColor: "#c0392b" },
  chipText: { fontSize: 13, color: "#2c3e50", fontWeight: "600" },
  countrySelectBtn: {
    backgroundColor: "#34495e",
    padding: 12,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  // Country Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  countryModalContent: {
    width: "85%",
    height: "70%",
    backgroundColor: "white",
    borderRadius: 15,
    padding: 20,
  },
  countryListItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  closeModalBtn: {
    marginTop: 15,
    backgroundColor: "#e74c3c",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  searchButton: {
    backgroundColor: "#9b59b6",
    width: "100%",
    padding: 15,
    borderRadius: 25,
    alignItems: "center",
  },
  searchButtonDisabled: { backgroundColor: "#bdc3c7" },
  searchButtonText: { color: "white", fontWeight: "bold", fontSize: 16 },

  resultsContainer: { marginTop: 10 },
  resultsHeader: { marginBottom: 15, textAlign: "center" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: "white",
    borderRadius: 12,
    marginBottom: 15,
    overflow: "hidden",
    elevation: 2,
  },
  cardImage: { width: "100%", height: 150, backgroundColor: "#f8f9fa" },
  cardInfo: { padding: 12, alignItems: "center" },
  cardTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 2,
  },
  badge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12 },
  badgeText: { color: "white", fontSize: 10, fontWeight: "bold" },

  // Details Modal Styles
  cardText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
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
  langBtnModal: {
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
  bottomCloseBtn: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: "#9b59b6",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
    elevation: 8,
  },
});
