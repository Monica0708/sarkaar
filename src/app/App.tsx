import { useState, useRef, useEffect, useCallback } from "react";
import {
  Mic, MicOff, ChevronDown, CheckCircle, Circle,
  FileText, MapPin, Users, BarChart3, MessageSquare,
  Shield, ArrowRight, Upload, Home, Bell, Info,
  Wifi, WifiOff, Volume2, Eye, EyeOff, X, Plus,
  Leaf, Award, TrendingUp, Star, Globe
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie
} from "recharts";

type Lang = "en" | "hi" | "kn" | "ta";
type Screen = "home" | "chat" | "results" | "dashboard" | "impact";
type LoadLevel = "Easy" | "Medium" | "Hard";
type AppStatus = "eligible" | "docs-pending" | "submitted" | "approved";
type ComplexityMode = "brief" | "plain" | "full";

interface Scheme {
  id: string;
  name: string;
  category: string;
  benefit: string;
  benefitAmount: string;
  eligibility: string[];
  documents: string[];
  steps: string[];
  cognitiveLoad: LoadLevel;
  descriptions: Record<ComplexityMode, string>;
  matchReasons: string[];
  missReasons: string[];
}

interface ChatMessage { role: "ai" | "user"; text: string; }

// ─── i18n ─────────────────────
const T: Record<Lang, Record<string, string>> = {
  en: {
    appName: "Sarkaar Sahayak", tagline: "Your Government Scheme Companion",
    startChat: "Check My Eligibility", schemeCount: "schemes matched",
    matchedSchemes: "Schemes You Qualify For", whyMatched: "Why you matched",
    documents: "Documents Needed", steps: "How to Apply", applyNow: "Apply Now →",
    offline: "Low-Data Mode", privacyMode: "Privacy Mode",
    trustNote: "Sources: Official government data only. Sarkaar Sahayak does not store Aadhaar or sensitive data beyond your session.",
    citizens: "Citizens Helped", schemesMatched: "Schemes Matched",
    benefitsSurfaced: "Benefits Surfaced", impactTitle: "Impact Dashboard",
    statusEligible: "Eligible", statusDocs: "Docs Pending", statusSubmitted: "Submitted", statusApproved: "Approved!",
    nearbyCSC: "Nearby CSC Centres", docAI: "AI Extracted",
    speak: "Speak", uploadDoc: "Scan Document",
    navHome: "Home", navChat: "Chat", navSchemes: "Schemes", navTrack: "Track", navImpact: "Impact",
    greeting: "Namaste! I'll help you find government schemes you qualify for.\n\nFirst, what's your name?",
    q_occupation: "What is your main occupation?\n(e.g. Farmer, Daily-wage worker, Small shopkeeper)",
    q_income: "What is your approximate yearly household income?\n(e.g. ₹50,000 or ₹1.5 lakh)",
    q_land: "Do you own any agricultural land? If yes, how many acres?",
    q_state: "Which state do you live in?",
    analyzing: "Analyzing your profile against 25+ government schemes...",
    resultIntro: "Great news! Based on your profile, I found schemes you likely qualify for.",
    noResults: "Tell me about yourself to find matching schemes.",
    profileSummary: "Your Profile",
    familyAdd: "Add Family Member",
    familyTitle: "Family Profile",
    schemeProgress: "Application Progress",
    howItWorks: "How Sarkaar Sahayak Works",
    step1_title: "Create Profile or Sign In",
    step1_desc: "Sign in using the top-right button. Choose a demo persona (like Ramesh, a Karnataka farmer) or enter custom details to see matched schemes instantly.",
    step2_title: "Answer Brief Questions",
    step2_desc: "Start a chat in your language. Speak or type answers about your occupation, income, state, and landholding.",
    step3_title: "AI Document Scanning",
    step3_desc: "Upload a document (like a land record or BPL card) in the chat. Our built-in AI will scan and extract details automatically.",
    step4_title: "Explore Schemes Tailored to You",
    step4_desc: "Review a ranked list of matched schemes, explained in plain language, detailing the complexity score (Easy/Medium/Hard).",
    step5_title: "Track Application Status",
    step5_desc: "Prepare the required documents, follow application steps, and update status from 'Eligible' to 'Approved!' on the tracker dashboard.",
  },
  hi: {
    appName: "सरकार सहायक", tagline: "आपका सरकारी योजना साथी",
    startChat: "पात्रता जांचें", schemeCount: "योजनाएं मिलीं",
    matchedSchemes: "आपके लिए योजनाएं", whyMatched: "क्यों मिलान हुआ",
    documents: "जरूरी दस्तावेज़", steps: "आवेदन कैसे करें", applyNow: "अभी आवेदन करें →",
    offline: "कम-डेटा मोड", privacyMode: "गोपनीयता मोड",
    trustNote: "स्रोत: केवल सरकारी डेटा। आधार या संवेदनशील डेटा संग्रहीत नहीं होता।",
    citizens: "लाभार्थी नागरिक", schemesMatched: "योजनाएं मिलान", benefitsSurfaced: "लाभ उजागर",
    impactTitle: "प्रभाव डैशबोर्ड",
    statusEligible: "पात्र", statusDocs: "दस्तावेज़ बाकी", statusSubmitted: "जमा किया", statusApproved: "स्वीकृत!",
    nearbyCSC: "निकटतम CSC केंद्र", docAI: "AI ने निकाला",
    speak: "बोलें", uploadDoc: "दस्तावेज़ स्कैन",
    navHome: "होम", navChat: "चैट", navSchemes: "योजनाएं", navTrack: "ट्रैक", navImpact: "प्रभाव",
    greeting: "नमस्ते! मैं आपके लिए सरकारी योजनाएं खोजूंगा।\n\nपहले अपना नाम बताइए?",
    q_occupation: "आपका मुख्य काम क्या है?\n(जैसे: किसान, मजदूर, दुकानदार)",
    q_income: "आपकी सालाना घरेलू आमदनी कितनी है?\n(जैसे: ₹50,000 या ₹1.5 लाख)",
    q_land: "क्या आपके पास खेती की जमीन है? अगर हां, तो कितने एकड़?",
    q_state: "आप किस राज्य में रहते हैं?",
    analyzing: "25+ सरकारी योजनाओं से आपकी प्रोफ़ाइल मिला रहे हैं...",
    resultIntro: "शुभ समाचार! आपकी प्रोफ़ाइल के आधार पर ये योजनाएं मिलीं।",
    noResults: "मिलान खोजने के लिए अपने बारे में बताएं।",
    profileSummary: "आपकी प्रोफ़ाइल",
    familyAdd: "सदस्य जोड़ें", familyTitle: "परिवार प्रोफ़ाइल", schemeProgress: "आवेदन प्रगति",
    howItWorks: "सरकार सहायक कैसे काम करता है",
    step1_title: "प्रोफ़ाइल बनाएं या साइन इन करें",
    step1_desc: "ऊपर दाईं ओर दिए गए बटन का उपयोग करके साइन इन करें। तुरंत मिलान योजनाएं देखने के लिए कोई डेमो प्रोफ़ाइल (जैसे रमेश, कर्नाटक के किसान) चुनें या अपनी जानकारी भरें।",
    step2_title: "संक्षिप्त प्रश्नों के उत्तर दें",
    step2_desc: "अपनी पसंद की भाषा में चैट शुरू करें। अपने काम, आय, राज्य और जमीन के बारे में बोलकर या लिखकर उत्तर दें।",
    step3_title: "AI दस्तावेज़ स्कैनिंग",
    step3_desc: "चैट में दस्तावेज़ (जैसे भूमि रिकॉर्ड या राशन कार्ड) अपलोड करें। हमारा AI आपकी जानकारी स्वचालित रूप से निकाल लेगा।",
    step4_title: "विशेष रूप से चुनी गई योजनाएं",
    step4_desc: "पात्र योजनाओं की सूची देखें, जो सरल शब्दों में समझाई गई हैं, जिसमें जटिलता स्कोर (आसान/मध्यम/कठिन) शामिल है।",
    step5_title: "आवेदन की स्थिति ट्रैक करें",
    step5_desc: "आवश्यक दस्तावेज़ तैयार करें, आवेदन चरणों का पालन करें, और स्थिति को 'पात्र' से 'स्वीकृत!' में बदलें।",
  },
  kn: {
    appName: "ಸರ್ಕಾರ ಸಹಾಯಕ", tagline: "ನಿಮ್ಮ ಸರ್ಕಾರಿ ಯೋಜನೆ ಸಹಾಯಕ",
    startChat: "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ", schemeCount: "ಯೋಜನೆಗಳು ಸಿಕ್ಕಿವೆ",
    matchedSchemes: "ನಿಮಗೆ ಯೋಜನೆಗಳು", whyMatched: "ಏಕೆ ಹೊಂದಾಣಿಕೆ",
    documents: "ಬೇಕಾಗುವ ದಾಖಲೆಗಳು", steps: "ಅರ್ಜಿ ಹೇಗೆ ಸಲ್ಲಿಸುವುದು", applyNow: "ಈಗ ಅರ್ಜಿ →",
    offline: "ಕಡಿಮೆ-ಡೇಟಾ ಮೋಡ್", privacyMode: "ಗೌಪ್ಯತೆ ಮೋಡ್",
    trustNote: "ಮೂಲ: ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಡೇಟಾ ಮಾತ್ರ. ಆಧಾರ್ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.",
    citizens: "ಸಹಾಯ ಪಡೆದ ನಾಗರಿಕರು", schemesMatched: "ಹೊಂದಾಣಿಕೆ ಯೋಜನೆಗಳು", benefitsSurfaced: "ಲಾಭ ಪ್ರಕಟ",
    impactTitle: "ಪ್ರಭಾವ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    statusEligible: "ಅರ್ಹ", statusDocs: "ದಾಖಲೆ ಬಾಕಿ", statusSubmitted: "ಸಲ್ಲಿಸಲಾಗಿದೆ", statusApproved: "ಅನುಮೋದಿಸಲಾಗಿದೆ!",
    nearbyCSC: "ಹತ್ತಿರದ CSC ಕೇಂದ್ರಗಳು", docAI: "AI ಹೊರತೆಗೆದಿದೆ",
    speak: "ಮಾತನಾಡಿ", uploadDoc: "ದಾಖಲೆ ಸ್ಕ್ಯಾನ್",
    navHome: "ಮನೆ", navChat: "ಚಾಟ್", navSchemes: "ಯೋಜನೆಗಳು", navTrack: "ಟ್ರ್ಯಾಕ್", navImpact: "ಪ್ರಭಾವ",
    greeting: "ನಮಸ್ಕಾರ! ನಿಮಗೆ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.\n\nಮೊದಲು ನಿಮ್ಮ ಹೆಸರು ಹೇಳಿ?",
    q_occupation: "ನಿಮ್ಮ ಮುಖ್ಯ ಉದ್ಯೋಗ ಯಾವುದು?\n(ಉದಾ: ರೈತ, ಕೂಲಿ, ವ್ಯಾಪಾರಿ)",
    q_income: "ನಿಮ್ಮ ವಾರ್ಷಿಕ ಮನೆ ಆದಾಯ ಎಷ್ಟು?\n(ಉದಾ: ₹50,000 ಅಥವಾ ₹1.5 ಲಕ್ಷ)",
    q_land: "ನೀವು ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿದ್ದೀರಾ? ಹೌದಾದರೆ ಎಷ್ಟು ಎಕರೆ?",
    q_state: "ನೀವು ಯಾವ ರಾಜ್ಯದಲ್ಲಿ ವಾಸಿಸುತ್ತೀರಿ?",
    analyzing: "25+ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳೊಂದಿಗೆ ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಹೋಲಿಸಲಾಗುತ್ತಿದೆ...",
    resultIntro: "ಶುಭ ಸುದ್ದಿ! ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಆಧಾರದ ಮೇಲೆ ಈ ಯೋಜನೆಗಳು ಸಿಕ್ಕಿವೆ.",
    noResults: "ಹೊಂದಾಣಿಕೆ ಹುಡುಕಲು ನಿಮ್ಮ ಬಗ್ಗೆ ಹೇಳಿ.",
    profileSummary: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್",
    familyAdd: "ಸದಸ್ಯ ಸೇರಿಸಿ", familyTitle: "ಕುಟುಂಬ ಪ್ರೊಫೈಲ್", schemeProgress: "ಅರ್ಜಿ ಪ್ರಗತಿ",
    howItWorks: "ಸರ್ಕಾರ ಸಹಾಯಕ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    step1_title: "ಪ್ರೊಫೈಲ್ ರಚಿಸಿ ಅಥವಾ ಸೈನ್ ಇನ್ ಮಾಡಿ",
    step1_desc: "ಮೇಲಿನ ಬಲ ಮೂಲೆಯ ಬಟನ್ ಬಳಸಿ ಸೈನ್ ಇನ್ ಮಾಡಿ. ಡೆಮೊ ಪ್ರೊಫೈಲ್ (ಉದಾ. ರಮೇಶ್, ಕರ್ನಾಟಕದ ರೈತ) ಆಯ್ಕೆ ಮಾಡಿ ಅಥವಾ ಸ್ವಂತ ವಿವರ ಹಾಕಿ ಅರ್ಹ ಯೋಜನೆಗಳನ್ನು ತಕ್ಷಣ ನೋಡಿ.",
    step2_title: "ಸಣ್ಣ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ",
    step2_desc: "ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಚಾಟ್ ಆರಂಭಿಸಿ. ಉದ್ಯೋಗ, ಆದಾಯ, ರಾಜ್ಯ ಮತ್ತು ಭೂಮಿಯ ಬಗ್ಗೆ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ಉತ್ತರಿಸಿ.",
    step3_title: "AI ದಾಖಲೆ ಸ್ಕ್ಯಾನಿಂಗ್",
    step3_desc: "ಚಾಟ್‌ನಲ್ಲಿ ನಿಮ್ಮ ದಾಖಲೆಗಳನ್ನು (ಉದಾ: ಪಹಣಿ ಅಥವಾ ರೇಷನ್ ಕಾರ್ಡ್) ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ನಮ್ಮ AI ವಿವರಗಳನ್ನು ತಾನಾಗಿಯೇ ಹುಡುಕಿ ದಾಖಲಿಸುತ್ತದೆ.",
    step4_title: "ನಿಮಗಾಗಿ ಹೊಂದಿಸಲಾದ ಯೋಜನೆಗಳು",
    step4_desc: "ನೀವು ಅರ್ಹತೆ ಹೊಂದಿರುವ ಯೋಜನೆಗಳ ಪಟ್ಟಿಯನ್ನು ಸರಳ ಭಾಷೆಯಲ್ಲಿ ನೋಡಿ, ಜೊತೆಗೆ ಅವುಗಳ ಸಂಕೀರ್ಣತೆಯ ಮಟ್ಟವನ್ನು (ಸುಲಭ/ಮಧ್ಯಮ/ಕಠಿಣ) ತಿಳಿಯಿರಿ.",
    step5_title: "ಅರ್ಜಿ ಪ್ರಗತಿ ಪರಿಶೀಲಿಸಿ",
    step5_desc: "ಬೇಕಾದ ದಾಖಲೆಗಳನ್ನು ತಯಾರಿಸಿ, ಅರ್ಜಿ ಹಂತಗಳನ್ನು ಅನುಸರಿಸಿ, ಮತ್ತು ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಪ್ರಗತಿಯನ್ನು 'ಅರ್ಹ' ದಿಂದ 'ಅನುಮೋದಿಸಲಾಗಿದೆ!' ವರೆಗೆ ಬದಲಾಯಿಸಿ.",
  },
  ta: {
    appName: "சர்க்கார் சகாயக்", tagline: "உங்கள் அரசு திட்ட உதவியாளர்",
    startChat: "தகுதி சரிபார்க்கவும்", schemeCount: "திட்டங்கள் கிடைத்தன",
    matchedSchemes: "உங்களுக்கான திட்டங்கள்", whyMatched: "ஏன் பொருந்தியது",
    documents: "தேவையான ஆவணங்கள்", steps: "விண்ணப்பிக்கும் முறை", applyNow: "இப்போது விண்ணப்பி →",
    offline: "குறைந்த தரவு பயன்முறை", privacyMode: "தனியுரிமை பயன்முறை",
    trustNote: "ஆதாரம்: அதிகாரப்பூர்வ அரசு தரவு மட்டுமே. ஆதார் சேமிக்கப்படுவதில்லை.",
    citizens: "உதவிய குடிமக்கள்", schemesMatched: "பொருந்திய திட்டங்கள்", benefitsSurfaced: "வெளிப்படுத்திய நன்மைகள்",
    impactTitle: "தாக்க டாஷ்போர்டு",
    statusEligible: "தகுதியான", statusDocs: "ஆவணங்கள் நிலுவை", statusSubmitted: "சமர்ப்பிக்கப்பட்டது", statusApproved: "அங்கீகரிக்கப்பட்டது!",
    nearbyCSC: "அருகில் உள்ள CSC மையங்கள்", docAI: "AI பிரித்தெடுத்தது",
    speak: "பேசுங்கள்", uploadDoc: "ஆவணம் ஸ்கேன்",
    navHome: "முகப்பு", navChat: "அரட்டை", navSchemes: "திட்டங்கள்", navTrack: "கண்காணி", navImpact: "தாக்கம்",
    greeting: "வணக்கம்! நான் உங்களுக்கு அரசு திட்டங்கள் கண்டறிய உதவுவேன்.\n\nமுதலில் உங்கள் பெயர் சொல்லுங்கள்?",
    q_occupation: "உங்கள் முக்கிய தொழில் என்ன?\n(எ.கா: விவசாயி, தொழிலாளி, வியாபாரி)",
    q_income: "உங்கள் வருடாந்திர வருமானம் என்ன?\n(எ.கா: ₹50,000 அல்லது ₹1.5 லட்சம்)",
    q_land: "உங்களிடம் விவசாய நிலம் உள்ளதா? இருந்தால் எத்தனை ஏக்கர்?",
    q_state: "நீங்கள் எந்த மாநிலத்தில் வசிக்கிறீர்கள்?",
    analyzing: "25+ அரசு திட்டங்களுடன் உங்கள் சுயவிவரம் ஒப்பிடப்படுகிறது...",
    resultIntro: "நல்ல செய்தி! உங்கள் சுயவிவரத்தின் படி இந்த திட்டங்கள் கிடைத்தன.",
    noResults: "பொருந்திய திட்டங்கள் கண்டறிய உங்களைப் பற்றி சொல்லுங்கள்.",
    profileSummary: "உங்கள் சுயவிவரம்",
    familyAdd: "உறுப்பினர் சேர்க்கவும்", familyTitle: "குடும்ப சுயவிவரம்", schemeProgress: "விண்ணப்ப முன்னேற்றம்",
    howItWorks: "சர்க்கார் சகாயக் எவ்வாறு செயல்படுகிறது",
    step1_title: "சுயவிவரத்தை உருவாக்கவும் அல்லது உள்நுழையவும்",
    step1_desc: "மேல் வலதுபுறத்தில் உள்ள பொத்தானைப் பயன்படுத்தி உள்நுழையவும். உடனடியாக தகுதியான திட்டங்களைக் காண டெமோ சுயவிவரத்தைத் (எ.கா. ரமேஷ்) தேர்ந்தெடுக்கவும் அல்லது விவரங்களை உள்ளிடவும்.",
    step2_title: "எளிய கேள்விகளுக்குப் பதிலளிக்கவும்",
    step2_desc: "உங்கள் மொழியில் அரட்டையைத் தொடங்கவும். உங்கள் தொழில், வருமானம், மாநிலம் மற்றும் நிலம் பற்றி பேசவும் அல்லது தட்டச்சு செய்து பதிலளிக்கவும்.",
    step3_title: "AI ஆவண ஸ்கேனிங்",
    step3_desc: "அரட்டையில் நில ஆவணம் அல்லது ரேஷன் கார்டைப் பதிவேற்றவும். எங்கள் AI தானாகவே உங்களது தகவல்களைப் பிரித்தெடுக்கும்.",
    step4_title: "உங்களுக்கான தகுதியான திட்டங்கள்",
    step4_desc: "உங்களுக்குப் பொருந்தக்கூடிய திட்டங்களின் பட்டியலை எளிய மொழியில் பார்க்கவும், அதோடு அதன் சிக்கலான தன்மையையும் (எளிது/நடுத்தரம்/கடினம்) கண்டறியவும்.",
    step5_title: "விண்ணப்ப நிலையை கண்காணிக்கவும்",
    step5_desc: "தேவையான ஆவணங்களைத் தயார் செய்து, விண்ணப்ப முறையைப் பின்பற்றி, நிலையை 'தகுதியானது' என்பதிலிருந்து 'அங்கீகரிக்கப்பட்டது' என மாற்றவும்.",
  },
};

// ─── Schemes ──────────────────────────────────────────────────────────────────
const SCHEMES: Scheme[] = [
  {
    id: "pm-kisan",
    name: "PM-KISAN",
    category: "Agriculture",
    benefit: "₹6,000/year direct cash transfer",
    benefitAmount: "₹6,000 / year",
    eligibility: ["Small/marginal farmer", "Owns agricultural land", "Income below ₹2 lakh/year"],
    documents: ["Aadhaar card", "Land ownership record (RTC/Pahani)", "Bank passbook", "Mobile linked to Aadhaar"],
    steps: [
      "Visit pmkisan.gov.in or nearest CSC centre",
      "Register with Aadhaar and land details",
      "Ensure bank account is Aadhaar-linked",
      "State verifies land records",
      "₹2,000 credited every 4 months directly"
    ],
    cognitiveLoad: "Easy",
    descriptions: {
      brief: "₹6,000 yearly direct to your bank if you own farmland.",
      plain: "The government sends ₹2,000 directly to your bank three times a year — no middleman. Any small farmer with land records and Aadhaar can apply at the local CSC centre in under 30 minutes.",
      full: "PM-KISAN provides income support of ₹6,000 per annum to all landholding farmer families, payable in three equal installments of ₹2,000 every four months via Direct Benefit Transfer (DBT)."
    },
    matchReasons: ["You own 3 acres of farmland ✓", "Income ₹1.5L is below the ₹2L limit ✓", "Farmer by occupation ✓"],
    missReasons: []
  },
  {
    id: "pmjay",
    name: "Ayushman Bharat PMJAY",
    category: "Health",
    benefit: "₹5 lakh health cover per family",
    benefitAmount: "₹5 lakh / year",
    eligibility: ["BPL or SECC-listed household", "Income below ₹3 lakh/year", "Not covered by CGHS/ESIC"],
    documents: ["Aadhaar card", "Ration card (BPL)", "SECC confirmation", "Income certificate"],
    steps: [
      "Check eligibility at pmjay.gov.in or call 14555",
      "Get Ayushman Card from CSC or empanelled hospital",
      "Visit any of 25,000+ network hospitals",
      "Show Ayushman Card at admission",
      "Cashless treatment — hospital bills government directly"
    ],
    cognitiveLoad: "Easy",
    descriptions: {
      brief: "Free hospital treatment up to ₹5 lakh per year for your family.",
      plain: "Your family gets free treatment at over 25,000 hospitals. Just show your Ayushman Card — no cash needed. Covers surgeries, medicines, ICU, and serious illnesses.",
      full: "PMJAY provides health cover of ₹5 lakh per family per year for secondary and tertiary hospitalization to 12+ crore poor families, covering 1,949 medical procedures fully cashless."
    },
    matchReasons: ["Income ₹1.5L is below ₹3L limit ✓", "Rural household qualifies ✓"],
    missReasons: []
  },
  {
    id: "pmay-g",
    name: "PM Awas Yojana Gramin",
    category: "Housing",
    benefit: "₹1.2–1.3 lakh housing subsidy",
    benefitAmount: "₹1.2L – ₹1.3L",
    eligibility: ["No permanent house", "Rural household", "BPL/SECC listed", "Income below ₹3 lakh"],
    documents: ["Aadhaar card", "BPL ration card", "Land proof / allotment letter", "Bank passbook", "Income certificate"],
    steps: [
      "Name must appear in SECC-2011 permanent waitlist",
      "Gram Sabha verifies eligibility",
      "Gram Panchayat forwards to Block office",
      "₹40,000 first installment released",
      "Remaining funds released as construction progresses"
    ],
    cognitiveLoad: "Hard",
    descriptions: {
      brief: "Up to ₹1.3 lakh subsidy to build a permanent house.",
      plain: "If you don't have a permanent home, the government gives up to ₹1.3 lakh to build one. Money comes in stages as construction progresses. Your name must be on the SECC list — check at Gram Panchayat.",
      full: "PMAY-G provides ₹1.20 lakh (plains) / ₹1.30 lakh (hilly areas) to BPL families to construct a pucca house, including toilet, LPG connection, electricity, and drinking water."
    },
    matchReasons: ["Rural resident ✓", "Income qualifies ✓"],
    missReasons: ["SECC-2011 listing — verify at Gram Panchayat (may need follow-up)"]
  },
  {
    id: "ujjwala",
    name: "PM Ujjwala Yojana",
    category: "Energy",
    benefit: "Free LPG connection + first refill",
    benefitAmount: "Free connection",
    eligibility: ["Adult woman from BPL household", "No existing LPG connection", "BPL ration card holder"],
    documents: ["Aadhaar card", "BPL ration card", "Bank account details", "Passport photo"],
    steps: [
      "Visit nearest LPG distributor or CSC",
      "Fill Form KYC-5",
      "Submit Aadhaar, ration card, bank details",
      "Connection approved in 15 days",
      "First cylinder refill is free"
    ],
    cognitiveLoad: "Easy",
    descriptions: {
      brief: "Free LPG cooking gas connection for women in BPL families.",
      plain: "Women in poor households get a free gas connection — no deposit. Visit the LPG dealer with Aadhaar and ration card. First refill free. Clean cooking, no more firewood smoke.",
      full: "PMUY provides deposit-free LPG connections to BPL women, covering SC/ST, PMAY beneficiaries, Antyodaya families, and tea-garden workers. Over 9 crore connections given."
    },
    matchReasons: ["Female family member eligible ✓", "BPL household ✓"],
    missReasons: []
  },
  {
    id: "e-shram",
    name: "e-Shram Card",
    category: "Labour",
    benefit: "₹2 lakh accident insurance",
    benefitAmount: "₹2 lakh insurance",
    eligibility: ["Unorganized sector worker", "Age 16–59 years", "Not EPF/ESIC member"],
    documents: ["Aadhaar card", "Mobile linked to Aadhaar", "Bank account details"],
    steps: [
      "Visit eshram.gov.in or CSC centre",
      "Self-register using Aadhaar OTP",
      "Select your occupation type",
      "Download UAN (e-Shram) card",
      "₹2 lakh accident insurance activated instantly"
    ],
    cognitiveLoad: "Easy",
    descriptions: {
      brief: "Free ₹2 lakh accident insurance registered in 10 minutes.",
      plain: "Register once with just Aadhaar and get ₹2 lakh insurance if you're injured. Takes 10 minutes at any CSC. Many states give extra benefits — ration, housing priority — to e-Shram cardholders.",
      full: "e-Shram is the national database of unorganized workers providing a Universal Account Number (UAN). Registered workers receive ₹2 lakh PMSBY accident insurance and are prioritized for welfare schemes."
    },
    matchReasons: ["Unorganized sector worker ✓", "Age 42 is within 16–59 range ✓"],
    missReasons: []
  },
  {
    id: "fasal-bima",
    name: "PM Fasal Bima Yojana",
    category: "Agriculture",
    benefit: "Crop insurance against drought, flood, pest",
    benefitAmount: "As per crop value",
    eligibility: ["Farmer with landholding", "Enrolled before sowing season", "Premium payment required"],
    documents: ["Aadhaar card", "Land record (7/12 or RTC)", "Bank passbook", "Sowing declaration"],
    steps: [
      "Register before crop season cutoff",
      "Visit bank or CSC with land documents",
      "Pay 2% premium (Kharif) — ~₹300–500/acre",
      "Declare sown area to local patwari",
      "Claim filed automatically after verified crop loss"
    ],
    cognitiveLoad: "Medium",
    descriptions: {
      brief: "Insure your crops against drought or flood for just 2% premium.",
      plain: "Pay ~₹400/acre and protect your full harvest. If drought, flooding, or pest attack damages crops, the government compensates based on loss — often ₹30,000–50,000+ per acre.",
      full: "PMFBY provides comprehensive crop failure risk insurance due to natural calamities, pests and diseases. Premium rates are capped at 2% for Kharif crops, 1.5% for Rabi."
    },
    matchReasons: ["3 acres agricultural land ✓", "Active farmer ✓"],
    missReasons: []
  },
  {
    id: "soil-health",
    name: "Soil Health Card",
    category: "Agriculture",
    benefit: "Free soil testing + fertilizer advice",
    benefitAmount: "Free service",
    eligibility: ["Any farmer with agricultural land"],
    documents: ["Aadhaar card", "Land holding proof"],
    steps: [
      "Contact Krishi Vigyan Kendra or Agriculture dept",
      "Government team collects soil sample from your field",
      "Lab report in 15 days with fertilizer recommendations",
      "Follow recommendations to cut input costs"
    ],
    cognitiveLoad: "Easy",
    descriptions: {
      brief: "Free lab report on your soil + exactly what fertilizer to use.",
      plain: "The government tests your soil free and tells you precisely which fertilizers and how much. Farmers using this cut fertilizer costs 20–30% while improving yield.",
      full: "Soil Health Card provides soil health status to every farmer, enabling improved productivity through judicious use of inputs with crop-wise nutrient and fertilizer recommendations."
    },
    matchReasons: ["3-acre farmer ✓", "Free universal service for all farmers ✓"],
    missReasons: []
  },
  {
    id: "pmkvy",
    name: "PM Kaushal Vikas Yojana",
    category: "Skills",
    benefit: "Free skill training + ₹8,000 reward",
    benefitAmount: "Free + ₹8,000",
    eligibility: ["Indian citizen", "Age 15+", "No formal skill certificate prior"],
    documents: ["Aadhaar card", "Educational certificates", "Passport photo"],
    steps: [
      "Find nearest centre at skillindia.gov.in",
      "Choose a sector (IT, construction, agriculture, etc.)",
      "Complete training (40–300 hrs by course)",
      "Pass assessment for government certificate",
      "₹8,000 reward and job placement support"
    ],
    cognitiveLoad: "Easy",
    descriptions: {
      brief: "Free job-skill training, government certificate, ₹8,000 reward.",
      plain: "Pick any trade — mobile repair, construction, farming tech, computer basics — get trained free at a government centre near you. Certificate is nationally recognized + you get ₹8,000 after passing.",
      full: "PMKVY enables Indian youth to take up industry-relevant skill training. Short-duration courses with ₹8,000 monetary reward post-certification and priority job placement support."
    },
    matchReasons: ["Children or family members 15+ eligible ✓", "Universal access ✓"],
    missReasons: []
  },
];

// ─── Chat flow questions ───────────────────────────────────────────────────────
const CHAT_QS = ["q_occupation", "q_income", "q_land", "q_state"];

// ─── CSC Centres ─────────────────────────────────────────────────────────────
const CSC_CENTRES = [
  {
    name: "Dharwad Road CSC", operator: "Suresh B.", distance: "1.2 km",
    services: ["PM-KISAN", "Aadhaar Update", "Ayushman Card"],
    timing: "9 AM – 5 PM, Mon–Sat", phone: "9845xxxxxx"
  },
  {
    name: "Gadag Town CSC", operator: "Lakshmi Devi", distance: "3.4 km",
    services: ["Scholarships", "e-Shram", "Birth Certificate"],
    timing: "10 AM – 4 PM, Mon–Fri", phone: "9731xxxxxx"
  },
  {
    name: "Hubli Main CSC", operator: "Rajesh K.", distance: "5.8 km",
    services: ["All Services", "Printing", "Banking"],
    timing: "8 AM – 6 PM, Mon–Sat", phone: "9900xxxxxx"
  },
];

// ─── Impact Stats ─────────────────────────────────────────────────────────────
const IMPACT = {
  citizens: 12840,
  matched: 47200,
  benefitsCrore: 23.4,
  monthly: [
    { m: "Jan", v: 820 }, { m: "Feb", v: 940 }, { m: "Mar", v: 1100 },
    { m: "Apr", v: 1350 }, { m: "May", v: 1580 }, { m: "Jun", v: 1820 },
  ],
  top: [
    { name: "PM-KISAN", count: 4200 }, { name: "Ayushman", count: 3800 },
    { name: "e-Shram", count: 3200 }, { name: "Ujjwala", count: 2900 },
    { name: "Soil Card", count: 2100 },
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function CognitiveLoadBadge({ level }: { level: LoadLevel }) {
  const cfg = {
    Easy: { bg: "bg-[#f5f0e0]", text: "text-[#0a0a0a]", dots: 1 },
    Medium: { bg: "bg-[#faf6ee]", text: "text-amber-700", dots: 2 },
    Hard: { bg: "bg-red-50", text: "text-[#c82014]", dots: 3 },
  }[level];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
      {[1, 2, 3].map(i => (
        <span key={i} className={`w-1.5 h-1.5 rounded-full bg-current ${i <= cfg.dots ? "opacity-100" : "opacity-20"}`} />
      ))}
      {level}
    </span>
  );
}

function SchemeCard({ scheme, lang, offline }: { scheme: Scheme; lang: Lang; offline: boolean }) {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<"docs" | "steps" | "why" | null>(null);
  const [mode, setMode] = useState<ComplexityMode>("plain");
  const [status, setStatus] = useState<AppStatus>("eligible");
  const t = T[lang];

  const handleApplyClick = () => {
    let url = "https://www.india.gov.in/";
    if (scheme.id === "pm-kisan") url = "https://pmkisan.gov.in/";
    else if (scheme.id === "pmjay") url = "https://pmjay.gov.in/";
    else if (scheme.id === "pmay-g") url = "https://pmayg.nic.in/";
    else if (scheme.id === "ujjwala") url = "https://www.pmuy.gov.in/";
    else if (scheme.id === "e-shram") url = "https://eshram.gov.in/";
    else if (scheme.id === "fasal-bima") url = "https://pmfby.gov.in/";
    else if (scheme.id === "soil-health") url = "https://soilhealth.dac.gov.in/";
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const statusCfg: Record<AppStatus, string> = {
    eligible: "bg-[#f5f0e0] text-[#0a0a0a]",
    "docs-pending": "bg-yellow-50 text-yellow-700",
    submitted: "bg-blue-50 text-blue-700",
    approved: "bg-[#faf6ee] text-[#cba258] font-bold",
  };
  const statusLabel: Record<AppStatus, string> = {
    eligible: t.statusEligible, "docs-pending": t.statusDocs,
    submitted: t.statusSubmitted, approved: t.statusApproved,
  };

  const isApproved = status === "approved";

  return (
    <div className={`rounded-xl overflow-hidden border-l-4 transition-shadow duration-200 ${
      isApproved
        ? "border-[#cba258] bg-[#faf6ee] shadow-[0_0_0.5px_rgba(203,162,88,0.4),0_2px_8px_rgba(203,162,88,0.15)]"
        : scheme.missReasons.length > 0
          ? "border-gray-200 bg-white shadow-[0_0_0.5px_rgba(0,0,0,0.1),0_1px_2px_rgba(0,0,0,0.18)]"
          : "border-[#f5f0e0] bg-white shadow-[0_0_0.5px_rgba(0,0,0,0.14),0_1px_1px_rgba(0,0,0,0.24)]"
    }`}>
      <button className="w-full p-4 text-left" onClick={() => setOpen(!open)}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="text-xs px-2 py-0.5 rounded-md bg-surface-card text-[rgba(0,0,0,0.5)] font-medium">
                {scheme.category}
              </span>
              <CognitiveLoadBadge level={scheme.cognitiveLoad} />
              {isApproved && <Award className="w-4 h-4 text-[#cba258]" />}
            </div>
            <h3 className="font-semibold text-[#0a0a0a] text-base tracking-[-0.01em]">{scheme.name}</h3>
            {!offline && <p className="text-[rgba(0,0,0,0.58)] text-sm mt-0.5">{scheme.benefitAmount}</p>}
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className={`text-xs px-2.5 py-0.5 rounded-full ${statusCfg[status]}`}>
              {statusLabel[status]}
            </span>
            <ChevronDown className={`w-4 h-4 text-[rgba(0,0,0,0.35)] transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
          </div>
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-[rgba(0,0,0,0.06)]">
          {!offline && (
            <div className="flex items-center gap-1 bg-[#f2f0eb] p-1 rounded-full w-fit mt-3">
              {(["brief", "plain", "full"] as ComplexityMode[]).map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 active:scale-95 ${
                    mode === m ? "bg-[#0a0a0a] text-white" : "text-[rgba(0,0,0,0.55)]"
                  }`}
                >
                  {m === "brief" ? "Brief" : m === "plain" ? "Simple" : "Official"}
                </button>
              ))}
            </div>
          )}

          <p className="text-[rgba(0,0,0,0.87)] text-sm leading-relaxed pt-1">
            {scheme.descriptions[offline ? "brief" : mode]}
          </p>

          <div className="space-y-2">
            {([
              { key: "docs" as const, label: t.documents, items: scheme.documents },
              { key: "steps" as const, label: t.steps, items: scheme.steps },
              { key: "why" as const, label: t.whyMatched, items: null },
            ]).map(({ key, label, items }) => (
              <div key={key} className="border border-[rgba(0,0,0,0.07)] rounded-xl overflow-hidden">
                <button
                  onClick={() => setSection(section === key ? null : key)}
                  className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-[#f2f0eb] transition-colors text-left"
                >
                  <span className="text-sm font-medium text-[rgba(0,0,0,0.78)]">{label}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-[rgba(0,0,0,0.35)] transition-transform duration-300 ${section === key ? "rotate-180" : ""}`} />
                </button>
                {section === key && (
                  <div className="px-3 pb-3 space-y-2">
                    {key === "why" ? (
                      <>
                        {scheme.matchReasons.map((r, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="w-4 h-4 text-[#0a0a0a] shrink-0 mt-0.5" />
                            <span className="text-[rgba(0,0,0,0.8)]">{r}</span>
                          </div>
                        ))}
                        {scheme.missReasons.map((r, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm">
                            <Circle className="w-4 h-4 text-[rgba(0,0,0,0.3)] shrink-0 mt-0.5" />
                            <span className="text-[rgba(0,0,0,0.5)]">{r}</span>
                          </div>
                        ))}
                      </>
                    ) : (
                      items?.map((item, i) => (
                        <div key={i} className="flex items-start gap-2.5 text-sm">
                          <span className="w-5 h-5 rounded-full bg-[#f5f0e0] text-[#0a0a0a] text-xs flex items-center justify-center shrink-0 mt-0.5 font-semibold">{i + 1}</span>
                          <span className="text-[rgba(0,0,0,0.8)]">{item}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div>
            <p className="text-[10px] font-semibold tracking-widest text-[rgba(0,0,0,0.4)] uppercase mb-1.5">
              {t.schemeProgress}
            </p>
            <div className="grid grid-cols-4 gap-1">
              {(["eligible", "docs-pending", "submitted", "approved"] as AppStatus[]).map(s => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`py-1.5 rounded-full text-[10px] font-semibold transition-all duration-200 active:scale-95 ${
                    status === s
                      ? s === "approved" ? "bg-[#cba258] text-white" : "bg-[#0a0a0a] text-white"
                      : "bg-[#f2f0eb] text-[rgba(0,0,0,0.45)]"
                  }`}
                >
                  {statusLabel[s].replace("!", "")}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={handleApplyClick}
            className="w-full py-3.5 bg-[#0a0a0a] hover:bg-black text-white rounded-md font-semibold text-sm tracking-[-0.01em] active:scale-95 transition-all duration-200 mt-1 cursor-pointer"
          >
            {t.applyNow}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Screens ──────────────────────────────────────────────────────────────────
function HomeScreen({
  lang, setLang, setScreen, offline, setOffline, privacy, setPrivacy
}: {
  lang: Lang; setLang: (l: Lang) => void; setScreen: (s: Screen) => void;
  offline: boolean; setOffline: (v: boolean) => void; privacy: boolean; setPrivacy: (v: boolean) => void;
}) {
  const t = T[lang];
  const langs: { code: Lang; label: string; native: string }[] = [
    { code: "en", label: "English", native: "English" },
    { code: "hi", label: "Hindi", native: "हिन्दी" },
    { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
    { code: "ta", label: "Tamil", native: "தமிழ்" },
  ];

  const cardStyles = [
    { bg: "bg-brand-pink text-white", badge: "bg-white/20 text-white", iconBg: "bg-white/10 text-white font-semibold text-xs" },
    { bg: "bg-brand-teal text-white", badge: "bg-white/20 text-white", iconBg: "bg-white/10 text-white font-semibold text-xs" },
    { bg: "bg-brand-lavender text-ink border border-ink/5", badge: "bg-[#0a0a0a]/10 text-[#0a0a0a]", iconBg: "bg-[#0a0a0a]/5 text-[#0a0a0a] font-semibold text-xs" },
    { bg: "bg-brand-peach text-ink border border-ink/5", badge: "bg-[#0a0a0a]/10 text-[#0a0a0a]", iconBg: "bg-[#0a0a0a]/5 text-[#0a0a0a] font-semibold text-xs" },
    { bg: "bg-brand-ochre text-ink border border-ink/5", badge: "bg-[#0a0a0a]/10 text-[#0a0a0a]", iconBg: "bg-[#0a0a0a]/5 text-[#0a0a0a] font-semibold text-xs" },
  ];

  return (
    <div className="space-y-0 bg-[#fffaf0]">
      {/* Premium Clay Hero Split Band */}
      <section className="px-6 py-16 md:py-24 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
        <div className="md:col-span-7 text-left space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-ochre/20 text-brand-ochre font-semibold text-xs uppercase tracking-wider">
            <Leaf className="w-3.5 h-3.5" />
            <span>{t.appName}</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-medium text-[#0a0a0a] tracking-tighter leading-none">
            {t.tagline}
          </h1>
          <p className="text-base text-body max-w-lg leading-relaxed">
            {lang === "en" ? "Navigate government benefits effortlessly. Our AI assistant helps you check eligibility and apply for PM-KISAN, Ayushman Bharat, and 25+ schemes in your local language." : 
             lang === "hi" ? "सरकारी योजनाओं का लाभ आसानी से उठाएं। हमारा एआई सहायक आपको आपकी स्थानीय भाषा में पीएम-किसान, आयुष्मान भारत और 25+ योजनाओं के लिए पात्रता जांचने और आवेदन करने में मदद करता है।" : 
             lang === "kn" ? "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಲಾಭವನ್ನು ಸುಲಭವಾಗಿ ಪಡೆಯಿರಿ. ನಿಮ್ಮ ಸ್ಥಳೀಯ ಭಾಷೆಯಲ್ಲಿ ಪಿಎಂ-ಕಿಸಾನ್, ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಮತ್ತು 25+ ಯೋಜನೆಗಳಿಗೆ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಲು ನಮ್ಮ ಎಐ ಸಹಾಯಕ ನೆರವಾಗುತ್ತದೆ." : 
             "அரசு திட்டங்களை எளிதாக அணுகுங்கள். உங்கள் உள்ளூர் மொழியில் பிஎம்-கிசான், ஆயுஷ்மான் பாரத் மற்றும் 25+ திட்டங்களுக்கு தகுதி சரிபார்க்க எங்கள் ஏஐ உதவியாளர் உதவுகிறது."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button 
              onClick={() => setScreen("chat")} 
              className="px-6 py-3 bg-[#0a0a0a] hover:bg-black text-white rounded-md font-semibold text-sm transition-all duration-200 shadow-sm active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t.startChat}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button 
              onClick={() => {
                const target = document.getElementById("how-it-works-section");
                if (target) target.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3 bg-[#fffaf0] hover:bg-surface-soft text-[#0a0a0a] border border-hairline rounded-md font-semibold text-sm transition-all duration-200 flex items-center justify-center cursor-pointer"
            >
              {lang === "en" ? "Learn how it works" : lang === "hi" ? "जानें कैसे काम करता है" : lang === "kn" ? "ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ಎಂದು ತಿಳಿಯಿರಿ" : "இது எவ்வாறு செயல்படுகிறது என்பதை அறிக"}
            </button>
          </div>
        </div>
        <div className="md:col-span-5">
          <div className="bg-[#faf5e8] rounded-xl p-4 border border-hairline shadow-sm overflow-hidden relative group">
            <img 
              src="/clay_hero_mascot.png" 
              alt="Sarkaar Sahayak Mascot" 
              className="w-full h-auto object-cover rounded-lg group-hover:scale-[1.02] transition-transform duration-300"
            />
          </div>
        </div>
      </section>

      {/* Saturated Feature Cards section */}
      <section id="how-it-works-section" className="px-6 py-20 bg-[#fffaf0] border-t border-hairline">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <h2 className="text-3xl font-medium text-[#0a0a0a] tracking-tight leading-tight">{t.howItWorks}</h2>
          <p className="text-sm text-muted mt-2">
            {lang === "en" ? "Five simple steps to check and apply for government schemes" : 
             lang === "hi" ? "सरकारी योजनाओं के लिए जांच और आवेदन करने के पांच सरल चरण" : 
             lang === "kn" ? "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳಿಗೆ ಪರಿಶೀಲಿಸಲು ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಐದು ಸರಳ ಹಂತಗಳು" : 
             "அரசு திட்டங்களை சரிபார்க்க மற்றும் விண்ணப்பிக்க ஐந்து எளிய படிகள்"}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 max-w-5xl mx-auto">
          {[
            { step: "1", title: t.step1_title, desc: t.step1_desc, icon: Users },
            { step: "2", title: t.step2_title, desc: t.step2_desc, icon: MessageSquare },
            { step: "3", title: t.step3_title, desc: t.step3_desc, icon: Upload },
            { step: "4", title: t.step4_title, desc: t.step4_desc, icon: Star },
            { step: "5", title: t.step5_title, desc: t.step5_desc, icon: BarChart3 }
          ].map(({ step, title, desc, icon: Icon }, index) => {
            const style = cardStyles[index % cardStyles.length];
            const spanClass = ["1", "2", "3"].includes(step) ? "md:col-span-2" : "md:col-span-3";
            return (
              <div 
                key={step} 
                className={"flex flex-col justify-between gap-6 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 " + style.bg + " " + spanClass}
              >
                <div className="flex items-center justify-between">
                  <div className={"w-10 h-10 rounded-lg " + style.iconBg + " flex items-center justify-center shrink-0"}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={"text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider " + style.badge}>
                    {(lang === "en" ? "Step" : lang === "hi" ? "चरण" : lang === "kn" ? "ಹಂತ" : "படி") + " " + step}
                  </span>
                </div>
                <div className="space-y-2 mt-4">
                  <h3 className="text-lg font-semibold leading-snug tracking-tight">{title}</h3>
                  <p className={"text-xs " + (style.bg.includes('text-white') ? 'text-white/80' : 'text-body') + " leading-relaxed"}>{desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// Smart dynamic chatbot response generator
function getBotResponse(userText: string, chatStep: number, lang: Lang): { text: string; isCustom: boolean } {
  const text = userText.toLowerCase().trim();
  
  // Basic question keywords or query targets
  const isQuestion = text.includes('?') || 
                     /\b(what|how|why|who|where|when|can|is|tell|explain|help|details|info|document|scheme|apply|eligib)\b/.test(text) ||
                     /\b(kisan|ayushman|pmjay|ujjwala|awas|eshram|shram|fasal|bima|soil|health)\b/.test(text);

  if (!isQuestion) {
    return { text: "", isCustom: false };
  }

  // Identify matching schemes
  let schemeId = "";
  if (text.includes("kisan")) schemeId = "pm-kisan";
  else if (text.includes("ayushman") || text.includes("pmjay") || text.includes("health")) schemeId = "pmjay";
  else if (text.includes("awas") || text.includes("housing") || text.includes("pmay")) schemeId = "pmay-g";
  else if (text.includes("ujjwala") || text.includes("gas") || text.includes("lpg")) schemeId = "ujjwala";
  else if (text.includes("eshram") || text.includes("shram") || text.includes("labour") || text.includes("unorganized")) schemeId = "e-shram";
  else if (text.includes("fasal") || text.includes("bima") || text.includes("crop") || text.includes("insurance")) schemeId = "fasal-bima";
  else if (text.includes("soil") || text.includes("test")) schemeId = "soil-health";

  const wantsDocs = /\b(doc|paper|require|need|file|list)\b/.test(text);
  const wantsApply = /\b(apply|how to|step|process|register|enroll)\b/.test(text);
  const wantsEligible = /\b(eligib|qualif|limit|can i|who)\b/.test(text);

  if (schemeId) {
    const scheme = SCHEMES.find(s => s.id === schemeId);
    if (scheme) {
      if (wantsDocs) {
        return {
          text: lang === "en" ? `To apply for **${scheme.name}**, you need the following documents:\n` + scheme.documents.map(d => `• ${d}`).join('\n') :
                lang === "hi" ? `**${scheme.name}** के लिए आवेदन करने के लिए, आपको निम्नलिखित दस्तावेजों की आवश्यकता होगी:\n` + scheme.documents.map(d => `• ${d}`).join('\n') :
                lang === "kn" ? `**${scheme.name}** ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಈ ದಾಖಲೆಗಳು ಬೇಕಾಗುತ್ತವೆ:\n` + scheme.documents.map(d => `• ${d}`).join('\n') :
                `**${scheme.name}** விண்ணப்பிக்க தேவையான ஆவணங்கள்:\n` + scheme.documents.map(d => `• ${d}`).join('\n'),
          isCustom: true
        };
      }
      if (wantsApply) {
        return {
          text: lang === "en" ? `Here are the steps to apply for **${scheme.name}**:\n` + scheme.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n') :
                lang === "hi" ? `**${scheme.name}** के लिए आवेदन करने के चरण यहाँ दिए गए हैं:\n` + scheme.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n') :
                lang === "kn" ? `**${scheme.name}** ಯೋಜನೆಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ ಇಲ್ಲಿದೆ:\n` + scheme.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n') :
                `**${scheme.name}** விண்ணப்பிக்கும் முறை:\n` + scheme.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n'),
          isCustom: true
        };
      }
      if (wantsEligible) {
        return {
          text: lang === "en" ? `Eligibility requirements for **${scheme.name}**:\n` + scheme.eligibility.map(e => `• ${e}`).join('\n') :
                lang === "hi" ? `**${scheme.name}** के लिए पात्रता मानदंड:\n` + scheme.eligibility.map(e => `• ${e}`).join('\n') :
                lang === "kn" ? `**${scheme.name}** ಯೋಜನೆಗೆ ಅರ್ಹತೆಯ ಮಾನದंडಗಳು:\n` + scheme.eligibility.map(e => `• ${e}`).join('\n') :
                `**${scheme.name}** தகுதி அளவுகோல்கள்:\n` + scheme.eligibility.map(e => `• ${e}`).join('\n'),
          isCustom: true
        };
      }
      return {
        text: `**${scheme.name}** (${scheme.category})\n` +
              `**Benefit**: ${scheme.benefit}\n\n` +
              `${scheme.descriptions.plain}`,
        isCustom: true
      };
    }
  }

  // General assistant introduction response
  return {
    text: lang === "en" ? `I am **Sarkaar Sahayak**, your government scheme companion. You can tell me about your job, income, and state, and I will check your eligibility instantly!\n\nOr ask me details about schemes like **PM-KISAN**, **Ayushman Bharat**, **PM Awas Yojana**, **e-Shram**, **PM Fasal Bima**, etc.` :
          lang === "hi" ? `मैं **सरकार सहायक** हूँ, आपका सरकारी योजना साथी। आप मुझे अपने काम, आय और राज्य के बारे में बता सकते हैं, और मैं तुरंत आपकी पात्रता की जांच करूंगा!\n\nया आप मुझसे **पीएम-किसान**, **आयुष्मान भारत**, **पीएम आवास योजना** जैसी विशिष्ट योजनाओं के बारे में पूछ सकते हैं।` :
          lang === "kn" ? `ನಾನು **ಸರ್ಕಾರ ಸಹಾಯಕ**, ನಿಮ್ಮ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಮಾರ್ಗದರ್ಶಿ. ನಿಮ್ಮ ಉದ್ಯೋಗ, ಆದಾಯ ಮತ್ತು ರಾಜ್ಯದ ಬಗ್ಗೆ ನನಗೆ ತಿಳಿಸಿ, ನಿಮಗಾಗಿ ಸೂಕ್ತ ಯೋಜನೆಗಳನ್ನು ನಾನು ಹುಡುಕುತ್ತೇನೆ!\n\nಅಥವಾ **ಪಿಎಂ-ಕಿಸಾನ್**, **ಆಯುಷ್ಮಾನ್ ಭಾರತ್**, **ಪಿಎಂ ಆವಾಸ್ ಯೋಜನೆ** ಬಗ್ಗೆ ಪ್ರಶ್ನೆ ಕೇಳಿ.` :
          `நான் **சர்க்கார் சகாயக்**, உங்கள் அரசு திட்ட உதவியாளர். உங்கள் தொழில், வருமானம், மாநிலம் மற்றும் நிலம் பற்றி என்னிடம் கூறுங்கள், நான் தகுதி சரிபார்ப்பேன்!\n\nஅல்லது **பிஎம்-கிசான்**, **ஆயுஷ்மான் பாரத்** போன்ற திட்டங்கள் பற்றி கேளுங்கள்.`,
    isCustom: true
  };
}

function ChatScreen({
  lang, messages, setMessages, chatStep, setChatStep, setScreen, userProfile, setUserProfile, setIsSignedIn
}: {
  lang: Lang; messages: ChatMessage[]; setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  chatStep: number; setChatStep: (n: number) => void; setScreen: (s: Screen) => void;
  userProfile: Record<string, string>; setUserProfile: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setIsSignedIn: (v: boolean) => void;
}) {
  const t = T[lang];
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [docUploaded, setDocUploaded] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleClearChat = () => {
    setMessages([{ role: "ai", text: t.greeting }]);
    setChatStep(0);
    setDocUploaded(false);
  };

  const handleNewConversation = () => {
    setMessages([{ role: "ai", text: t.greeting }]);
    setChatStep(0);
    setUserProfile({});
    setIsSignedIn(false);
    setDocUploaded(false);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, analyzing]);

    const sendMessage = useCallback((text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { role: "user", text: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    // Dynamic response check: reply to questions instead of sequential prompts
    const customResp = getBotResponse(text, chatStep, lang);
    if (customResp.isCustom) {
      let promptSuffix = "";
      if (chatStep === 0) {
        promptSuffix = lang === "en" ? "\n\n*(To check eligibility, what is your name?)*" :
                       lang === "hi" ? "\n\n*(पात्रता जांचने के लिए, आपका नाम क्या है?)*" :
                       lang === "kn" ? "\n\n*(ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಲು, ನಿಮ್ಮ ಹೆಸರೇನು?)*" :
                       "\n\n*(தகுதி சரிபார்க்க, உங்கள் பெயர் என்ன?)*";
      } else if (chatStep <= CHAT_QS.length) {
        const nextQKey = CHAT_QS[chatStep - 1];
        const nextQLabel = t[nextQKey as keyof typeof t] || nextQKey;
        promptSuffix = `\n\n*(${nextQLabel})*`;
      }
      
      setTimeout(() => {
        setMessages(prev => [...prev, { role: "ai", text: customResp.text + promptSuffix }]);
      }, 600);
      return;
    }

    // standard flow logic
    const field = chatStep === 0 ? "name" : CHAT_QS[chatStep - 1];
    setUserProfile(prev => ({ ...prev, [field]: text.trim() }));

    const nextStep = chatStep + 1;

    if (nextStep <= CHAT_QS.length) {
      const qKey = CHAT_QS[nextStep - 1] as keyof typeof t;
      setTimeout(() => {
        setMessages(prev => [...prev, { role: "ai", text: t[qKey] || CHAT_QS[nextStep - 1] }]);
        setChatStep(nextStep);
      }, 600);
    } else {
      setAnalyzing(true);
      setTimeout(() => {
        setAnalyzing(false);
        setMessages(prev => [...prev, { role: "ai", text: t.resultIntro }]);
        setChatStep(nextStep);
        setIsSignedIn(true);
        setTimeout(() => setScreen("results"), 1000);
      }, 2200);
    }
  }, [chatStep, t, lang, setMessages, setUserProfile, setChatStep, setScreen, setIsSignedIn]);

  const startVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported in this browser. Please type your answer."); return; }
    const recognition = new SR();
    const langMap: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN", ta: "ta-IN" };
    recognition.lang = langMap[lang];
    recognition.onresult = (e: any) => setInput(e.results[0][0].transcript);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.start();
    setListening(true);
  };

    return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-10 h-full flex flex-col min-h-0">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1 min-h-0 items-stretch">
        
        {/* Left Side: Mascot standing card & actions */}
        <div className="md:col-span-4 flex flex-col justify-between gap-4 bg-surface-card rounded-xl p-5 border border-hairline relative">
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <div className="w-full max-w-[200px] aspect-[4/5] overflow-hidden rounded-lg border border-hairline bg-white shadow-sm mb-4">
              <img 
                src="/clay_standing_helper.png" 
                alt="Mascot Helper" 
                className="w-full h-full object-cover"
              />
            </div>
            <h3 className="text-base font-bold text-ink mb-1">{t.appName}</h3>
            <p className="text-xs text-muted leading-normal max-w-[220px]">
              {lang === "en" ? "Hi! I am standing here ready to help you with government schemes. Ask me anything or answer my questions!" :
               lang === "hi" ? "नमस्ते! मैं सरकारी योजनाओं में आपकी सहायता करने के लिए तैयार खड़ा हूँ। मुझसे कुछ भी पूछें!" :
               lang === "kn" ? "ನಮಸ್ಕಾರ! ನಿಮಗೆ ಯೋಜನೆಗಳ ಮಾಹಿತಿ ನೀಡಲು ನಾನು ಸದಾ ಸಿದ್ಧ. ಯಾವುದಾದರೂ ಪ್ರಶ್ನೆ ಕೇಳಿ!" :
               "வணக்கம்! அரசு திட்டங்கள் குறித்து உங்களுக்கு உதவ நான் தயாராக உள்ளேன். எதையும் கேளுங்கள்!"}
            </p>
          </div>
          
          {/* Quick Actions Buttons */}
          <div className="space-y-2.5">
            <button
              onClick={handleClearChat}
              className="w-full py-2.5 bg-white hover:bg-surface-soft text-ink border border-hairline text-xs font-semibold rounded-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              {lang === "en" ? "Clear Chat" : lang === "hi" ? "चैट साफ़ करें" : lang === "kn" ? "ಚಾಟ್ ಅಳಿಸಿ" : "அரட்டை அழி"}
            </button>
            <button
              onClick={handleNewConversation}
              className="w-full py-2.5 bg-[#0a0a0a] hover:bg-black text-white text-xs font-semibold rounded-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              {lang === "en" ? "New Conversation" : lang === "hi" ? "नई बातचीत" : lang === "kn" ? "ಹೊಸ ಸಂಭಾಷಣೆ" : "புதிய உரையாடல்"}
            </button>
          </div>
        </div>

        {/* Right Side: Message stream and Input block */}
        <div className="md:col-span-8 flex flex-col bg-white rounded-xl border border-hairline shadow-sm overflow-hidden h-full min-h-0">
          {/* Message Area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#fffaf0]/30">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "ai" && (
                  <div className="w-7 h-7 rounded-full bg-[#0a0a0a] flex items-center justify-center shrink-0 mr-2 mt-0.5">
                    <Leaf className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
                <div className={`max-w-[78%] px-4 py-3 rounded-2xl text-base leading-relaxed whitespace-pre-line ${
                  m.role === "user"
                    ? "bg-[#0a0a0a] text-white rounded-br-sm"
                    : "bg-white text-ink border border-hairline shadow-sm rounded-bl-sm"
                }`}>
                  {m.text}
                </div>
              </div>
            ))}

            {analyzing && (
               <div className="flex justify-start">
                 <div className="w-7 h-7 rounded-full bg-[#0a0a0a] flex items-center justify-center shrink-0 mr-2 mt-0.5">
                   <Leaf className="w-3.5 h-3.5 text-white" />
                 </div>
                 <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 border border-hairline shadow-sm">
                   <p className="text-sm text-muted mb-2">{t.analyzing}</p>
                   <div className="flex gap-1.5">
                     {[0, 1, 2].map(i => (
                       <span key={i} className="w-2 h-2 bg-[#0a0a0a] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                     ))}
                   </div>
                 </div>
               </div>
            )}

            {/* Mock OCR card */}
            {docUploaded && (
              <div className="mx-auto max-w-[78%]">
                <div className="bg-surface-card rounded-2xl p-3 border border-hairline">
                  <p className="text-xs font-bold text-ink mb-2">🔍 {t.docAI}</p>
                  <div className="space-y-1">
                    {[["Name", "Ramesh Kumar"], ["DOB", "15 Aug 1982"], ["District", "Gadag, Karnataka"], ["Land Area", "3.0 Acres"]].map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between text-sm">
                        <span className="text-muted">{k}</span>
                        <span className="font-semibold text-ink">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input bar */}
          <div className="px-4 pb-4 pt-2 bg-surface-soft border-t border-hairline">
            <input type="file" ref={fileRef} className="hidden" accept="image/*,.pdf"
              onChange={() => { setDocUploaded(true); fileRef.current!.value = ""; }} />
            <div className="flex items-center gap-2">
              <button
                onClick={() => fileRef.current?.click()}
                className="w-11 h-11 rounded-md bg-white border border-hairline flex items-center justify-center shrink-0 active:scale-95 transition-transform cursor-pointer"
              >
                <Upload className="w-4 h-4 text-muted" />
              </button>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendMessage(input)}
                placeholder={chatStep <= CHAT_QS.length ? "Type your answer..." : "Ask anything..."}
                className="flex-1 h-11 px-4 bg-white rounded-md border border-hairline text-sm text-ink placeholder-muted-soft outline-none focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a]/20"
              />
              <button
                onClick={startVoice}
                className={`w-11 h-11 rounded-md flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer ${listening ? "bg-[#c82014] text-white" : "bg-white border border-hairline text-muted"}`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
               </button>
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim()}
                className="w-11 h-11 rounded-md bg-[#0a0a0a] text-white flex items-center justify-center shrink-0 active:scale-95 transition-transform disabled:opacity-40 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

function getDynamicSchemeStatus(scheme: Scheme, profile: Record<string, string>) {
  if (!profile.name) {
    return { matchReasons: [], missReasons: [] };
  }

  const name = profile.name;
  const age = parseInt(profile.age || "43") || 43;
  const occupation = (profile.q_occupation || "").toLowerCase();
  const state = profile.q_state || "Karnataka";
  
  // Parse income
  let incomeNum = 150000; // default 1.5L
  const incStr = (profile.q_income || "").toLowerCase();
  if (incStr.includes("50")) incomeNum = 50000;
  else if (incStr.includes("90")) incomeNum = 90000;
  else if (incStr.includes("60")) incomeNum = 60000;
  else if (incStr.includes("1.5") || incStr.includes("150")) incomeNum = 150000;
  else if (incStr.includes("2")) incomeNum = 200000;
  else if (incStr.includes("3")) incomeNum = 300000;
  else {
    const digits = incStr.replace(/[^0-9]/g, "");
    if (digits) {
      const val = parseInt(digits);
      if (val < 100) incomeNum = val * 100000;
      else incomeNum = val;
    }
  }

  // Parse land
  let landAcres = 3; // default
  const landStr = (profile.q_land || "").toLowerCase();
  if (landStr.includes("no") || landStr.includes("0") || landStr.includes("none")) landAcres = 0;
  else {
    const digits = landStr.replace(/[^0-9.]/g, "");
    if (digits) landAcres = parseFloat(digits) || 0;
  }

  const matchReasons: string[] = [];
  const missReasons: string[] = [];

  if (scheme.id === "pm-kisan") {
    const isFarmer = occupation.includes("farm") || occupation.includes("kisan") || occupation.includes("cultivator") || occupation.includes("agricultur");
    const hasLand = landAcres > 0;
    const lowIncome = incomeNum <= 200000;

    if (isFarmer) matchReasons.push("Farmer by occupation ✓");
    else missReasons.push("Occupation is not farming");

    if (hasLand) matchReasons.push(`You own ${landAcres} acres of farmland ✓`);
    else missReasons.push("Does not own agricultural land");

    if (lowIncome) matchReasons.push(`Income ₹${(incomeNum/100000).toFixed(1)}L is below the ₹2L limit ✓`);
    else missReasons.push(`Income ₹${(incomeNum/100000).toFixed(1)}L exceeds the ₹2L limit`);
  } 
  else if (scheme.id === "pmjay") {
    const lowIncome = incomeNum <= 300000;
    if (lowIncome) matchReasons.push(`Income ₹${(incomeNum/100000).toFixed(1)}L is below the ₹3L limit ✓`);
    else missReasons.push(`Income ₹${(incomeNum/100000).toFixed(1)}L exceeds the ₹3L limit`);

    matchReasons.push("Rural residency matches SECC criteria ✓");
  } 
  else if (scheme.id === "pmay-g") {
    const lowIncome = incomeNum <= 300000;
    if (lowIncome) matchReasons.push("Income qualifies ✓");
    else missReasons.push(`Income ₹${(incomeNum/100000).toFixed(1)}L is too high for Gramin subsidy`);

    matchReasons.push(`Resident of ${state} rural block ✓`);
    missReasons.push("SECC-2011 listing — verify at Gram Panchayat");
  } 
  else if (scheme.id === "ujjwala") {
    const isFemale = name.toLowerCase().includes("sunita") || name.toLowerCase().includes("devi") || name.toLowerCase().includes("she") || name.toLowerCase().includes("mrs") || name.toLowerCase().includes("miss");
    const lowIncome = incomeNum <= 150000;

    if (isFemale) matchReasons.push("Female beneficiary identified ✓");
    else missReasons.push("Requires an adult female household member");

    if (lowIncome) matchReasons.push("BPL / low-income threshold met ✓");
    else missReasons.push("Income exceeds BPL limit for free connection");
  } 
  else if (scheme.id === "e-shram") {
    const ageOk = age >= 16 && age <= 59;
    const isUnorganized = !occupation.includes("govt") && !occupation.includes("officer") && !occupation.includes("corporate");

    if (ageOk) matchReasons.push(`Age ${age} is within the 16–59 range ✓`);
    else missReasons.push(`Age ${age} is outside the eligible 16–59 range`);

    if (isUnorganized) matchReasons.push("Unorganized sector worker ✓");
    else missReasons.push("Must be an unorganized worker (not EPF/ESIC)");
  }
  else if (scheme.id === "pmkvy") {
    const ageOk = age >= 15;
    if (ageOk) matchReasons.push(`Age ${age} qualifies (15+ years) ✓`);
    else missReasons.push("Age is below 15 years");

    matchReasons.push("Eligible for job training assistance ✓");
  }
  else {
    return {
      matchReasons: scheme.matchReasons,
      missReasons: scheme.missReasons
    };
  }

  return { matchReasons, missReasons };
}

function ResultsScreen({ lang, userProfile, offline }: { lang: Lang; userProfile: Record<string, string>; offline: boolean }) {
  const t = T[lang];
  const matched = SCHEMES.filter(s => {
    const dynamicStatus = getDynamicSchemeStatus(s, userProfile);
    const finalMatchReasons = userProfile.name ? dynamicStatus.matchReasons : s.matchReasons;
    const finalMissReasons = userProfile.name ? dynamicStatus.missReasons : s.missReasons;
    return finalMatchReasons.length > 0 && finalMissReasons.length === 0;
  });

  return (
    <div className="space-y-0">
      {/* Profile band */}
      {userProfile.name && (
        <section className="px-4 py-4 bg-[#1a3a3a]">
          <p className="text-white/60 text-xs mb-1">{t.profileSummary}</p>
          <div className="flex items-center gap-4 flex-wrap">
            {[
              ["Name", userProfile.name],
              ["Age", userProfile.age || "43"],
              ["Occupation", userProfile.q_occupation || "Farmer"],
              ["Income", userProfile.q_income || "₹1.5L/yr"],
              ["Land", userProfile.q_land || "3 acres"],
              ["State", userProfile.q_state || "Karnataka"],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-white/50 text-[10px] uppercase tracking-wider">{k}</p>
                <p className="text-white text-sm font-semibold">{v}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Result count band */}
      <section className="px-4 py-4 bg-[#f5f0e0]">
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-[#0a0a0a]" />
          <span className="text-[#0a0a0a] font-bold text-base">
            {matched.length} {t.schemeCount}
          </span>
        </div>
        <p className="text-[#0a0a0a]/70 text-sm mt-0.5">{t.matchedSchemes}</p>
      </section>

      {/* Scheme cards */}
      <section className="px-4 py-4 bg-[#f2f0eb] space-y-3">
        {SCHEMES.map(s => {
          const dynamicStatus = getDynamicSchemeStatus(s, userProfile);
          const finalScheme = userProfile.name ? {
            ...s,
            matchReasons: dynamicStatus.matchReasons,
            missReasons: dynamicStatus.missReasons
          } : s;
          return <SchemeCard key={s.id} scheme={finalScheme} lang={lang} offline={offline} />;
        })}
      </section>
    </div>
  );
}

function DashboardScreen({ lang }: { lang: Lang }) {
  const t = T[lang];
  const columns: { key: AppStatus; label: string; schemes: Scheme[] }[] = [
    { key: "eligible", label: t.statusEligible, schemes: [SCHEMES[0], SCHEMES[4]] },
    { key: "docs-pending", label: t.statusDocs, schemes: [SCHEMES[1], SCHEMES[5]] },
    { key: "submitted", label: t.statusSubmitted, schemes: [SCHEMES[2]] },
    { key: "approved", label: t.statusApproved, schemes: [SCHEMES[3]] },
  ];

  const colStyle: Record<AppStatus, string> = {
    eligible: "bg-[#f5f0e0] text-[#0a0a0a]",
    "docs-pending": "bg-yellow-50 text-yellow-700",
    submitted: "bg-blue-50 text-blue-700",
    approved: "bg-[#faf6ee] text-[#cba258]",
  };

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold text-[#0a0a0a] tracking-[-0.01em] mb-1">{t.navTrack}</h2>
      <p className="text-sm text-[rgba(0,0,0,0.5)] mb-4">{t.schemeProgress}</p>

      {/* Reminder banner */}
      <div className="bg-[#1a3a3a] rounded-xl p-3.5 mb-5 flex items-start gap-3">
        <Bell className="w-4 h-4 text-[#cba258] shrink-0 mt-0.5" />
        <div>
          <p className="text-white text-sm font-semibold">PM-KISAN: Aadhaar-bank linking pending</p>
          <p className="text-white/60 text-xs mt-0.5">Your ₹2,000 instalment is ready — link bank account to receive it.</p>
        </div>
      </div>

      <div className="space-y-4">
        {columns.map(col => (
          <div key={col.key}>
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-2 ${colStyle[col.key]}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              {col.label} ({col.schemes.length})
            </div>
            <div className="space-y-2">
              {col.schemes.map(s => (
                <div key={s.id} className={`rounded-xl p-3.5 border-l-4 ${col.key === "approved" ? "bg-[#faf6ee] border-[#cba258]" : "bg-white border-[#f5f0e0]"} shadow-[0_0_0.5px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.12)]`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#0a0a0a]">{s.name}</p>
                      <p className="text-xs text-[rgba(0,0,0,0.5)] mt-0.5">{s.benefitAmount} · {s.category}</p>
                    </div>
                    {col.key === "approved" && <Award className="w-5 h-5 text-[#cba258]" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Family section */}
      <div className="mt-6">
        <h3 className="text-sm font-bold text-[#0a0a0a] uppercase tracking-wider mb-3">{t.familyTitle}</h3>
        <div className="space-y-2">
          {[
            { name: "Ramesh Kumar", relation: "Self", age: 42, occupation: "Farmer" },
            { name: "Sunita Devi", relation: "Wife", age: 38, occupation: "Homemaker" },
            { name: "Arjun Kumar", relation: "Son", age: 16, occupation: "Student" },
          ].map(m => (
            <div key={m.name} className="bg-white rounded-xl p-3.5 shadow-[0_0_0.5px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.12)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#f5f0e0] flex items-center justify-center">
                  <span className="text-[#0a0a0a] font-bold text-sm">{m.name[0]}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[rgba(0,0,0,0.87)]">{m.name}</p>
                  <p className="text-xs text-[rgba(0,0,0,0.5)]">{m.relation} · Age {m.age} · {m.occupation}</p>
                </div>
                <span className="text-xs bg-[#f5f0e0] text-[#0a0a0a] px-2 py-0.5 rounded-full font-medium">
                  {m.occupation === "Student" ? "3 schemes" : m.occupation === "Homemaker" ? "2 schemes" : "8 schemes"}
                </span>
              </div>
            </div>
          ))}
          <button className="w-full py-3 rounded-full border-2 border-dashed border-[rgba(0,98,65,0.25)] text-[#0a0a0a] text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 transition-transform">
            <Plus className="w-4 h-4" />
            {t.familyAdd}
          </button>
        </div>
      </div>
    </div>
  );
}

function ImpactScreen({ lang }: { lang: Lang }) {
  const t = T[lang];
  const GREEN = "#0a0a0a";
  const GOLD = "#cba258";

  return (
    <div className="space-y-0">
      {/* Dark hero band */}
      <section className="px-4 py-8 bg-[#1a3a3a]">
        <p className="text-white/60 text-xs font-semibold uppercase tracking-widest mb-4">{t.impactTitle}</p>

        {/* Hero stat in gold */}
        <div className="mb-6">
          <p className="text-[#cba258] text-5xl font-bold tracking-[-0.02em]">₹23.4 Cr</p>
          <p className="text-white/60 text-sm mt-1">{t.benefitsSurfaced} — FY 2025-26</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { val: "12,840", label: t.citizens, color: "text-white" },
            { val: "47,200", label: t.schemesMatched, color: "text-white" },
            { val: "8", label: "States covered", color: "text-white" },
            { val: "25+", label: "Schemes indexed", color: "text-white" },
          ].map(({ val, label, color }) => (
            <div key={label}>
              <p className={`text-3xl font-bold tracking-[-0.02em] ${color}`}>{val}</p>
              <p className="text-white/50 text-xs mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Chart band */}
      <section className="px-4 py-6 bg-white">
        <p className="text-sm font-bold text-[#0a0a0a] uppercase tracking-wider mb-4">Citizens Helped Monthly</p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={IMPACT.monthly} barSize={28}>
            <XAxis dataKey="m" tick={{ fontSize: 11, fill: "rgba(0,0,0,0.45)" }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip
              contentStyle={{ background: "#1a3a3a", border: "none", borderRadius: 8, color: "#fff", fontSize: 12 }}
              cursor={{ fill: "rgba(0,98,65,0.06)" }}
            />
            <Bar dataKey="v" radius={[6, 6, 0, 0]}>
              {IMPACT.monthly.map((_, i) => (
                <Cell key={i} fill={i === IMPACT.monthly.length - 1 ? GOLD : GREEN} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </section>

      {/* Top schemes */}
      <section className="px-4 py-6 bg-[#f2f0eb]">
        <p className="text-sm font-bold text-[#0a0a0a] uppercase tracking-wider mb-4">Top 5 Most-Matched Schemes</p>
        <div className="space-y-3">
          {IMPACT.top.map((s, i) => (
            <div key={s.name} className="flex items-center gap-3">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${i === 0 ? "bg-[#cba258] text-white" : "bg-[#f5f0e0] text-[#0a0a0a]"}`}>{i + 1}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-[rgba(0,0,0,0.87)]">{s.name}</span>
                  <span className="text-xs text-[rgba(0,0,0,0.5)]">{s.count.toLocaleString()}</span>
                </div>
                <div className="h-1.5 bg-[#edebe9] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(s.count / IMPACT.top[0].count) * 100}%`,
                      background: i === 0 ? GOLD : GREEN,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Cognitive load summary */}
      <section className="px-4 py-6 bg-white">
        <p className="text-sm font-bold text-[#0a0a0a] uppercase tracking-wider mb-4">Complexity Breakdown</p>
        <div className="grid grid-cols-3 gap-3">
          {([
            { level: "Easy" as LoadLevel, count: 5, desc: "≤ 4 docs, quick" },
            { level: "Medium" as LoadLevel, count: 2, desc: "4–6 docs, steps" },
            { level: "Hard" as LoadLevel, count: 1, desc: "7+ docs, multi-step" },
          ]).map(({ level, count, desc }) => (
            <div key={level} className="bg-[#f2f0eb] rounded-xl p-3 text-center">
              <CognitiveLoadBadge level={level} />
              <p className="text-2xl font-bold text-[rgba(0,0,0,0.87)] mt-2">{count}</p>
              <p className="text-[10px] text-[rgba(0,0,0,0.5)] mt-0.5">{desc}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-[rgba(0,0,0,0.45)] mt-3 text-center">Lower complexity = faster application for citizens</p>
      </section>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [screen, setScreen] = useState<Screen>("home");
  const [offline, setOffline] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [listening, setListening] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatStep, setChatStep] = useState(0);
  const [userProfile, setUserProfile] = useState<Record<string, string>>({});

  const [isSignedIn, setIsSignedIn] = useState(false);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);

  const t = T[lang];

  // Initialize chat when entering chat screen
  useEffect(() => {
    if (screen === "chat" && messages.length === 0) {
      setMessages([{ role: "ai", text: t.greeting }]);
      setChatStep(0);
    }
  }, [screen]);

  const navItems: { key: Screen; icon: React.FC<any>; label: string }[] = [
    { key: "home", icon: Home, label: t.navHome },
    { key: "chat", icon: MessageSquare, label: t.navChat },
    { key: "results", icon: Star, label: t.navSchemes },
    { key: "dashboard", icon: Users, label: t.navTrack },
    { key: "impact", icon: BarChart3, label: t.navImpact },
  ];

  const voicePulse = listening;

  const renderProfileWidget = (isMobile: boolean) => {
    return (
      <div className="relative">
        {isSignedIn ? (
          <div className="relative">
            <button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center gap-2 h-9 px-2 rounded-md border border-hairline bg-white hover:bg-[#f2f0eb] transition-colors"
            >
              <div className="w-6 h-6 rounded-md bg-[#0a0a0a] text-white flex items-center justify-center text-xs font-bold font-mono">
                {userProfile.name ? userProfile.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : "U"}
              </div>
              <span className="text-xs font-semibold text-[rgba(0,0,0,0.7)] hidden sm:inline">
                {userProfile.name || "User"}
              </span>
              <ChevronDown className="w-3 h-3 text-[rgba(0,0,0,0.4)]" />
            </button>

            {showProfileDropdown && (
              <div className={`absolute right-0 mt-2 z-40 w-72 bg-white rounded-2xl shadow-xl border border-[rgba(0,0,0,0.08)] p-4 animate-in fade-in duration-200 ${isMobile ? "fixed right-4 left-4 top-14 md:absolute md:right-0 md:left-auto md:w-72 md:top-auto" : ""}`}>
                <div className="flex items-center gap-3 border-b border-[rgba(0,0,0,0.06)] pb-3 mb-3">
                  <div className="w-10 h-10 rounded-md bg-[#0a0a0a] text-white flex items-center justify-center text-sm font-bold font-mono">
                    {userProfile.name ? userProfile.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : "U"}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[rgba(0,0,0,0.87)]">{userProfile.name}</h4>
                    <p className="text-xs text-[rgba(0,0,0,0.5)]">{userProfile.q_occupation || "Citizen"}</p>
                  </div>
                  <button 
                    onClick={() => setShowProfileDropdown(false)} 
                    className="ml-auto p-1 rounded-full hover:bg-[rgba(0,0,0,0.05)] text-[rgba(0,0,0,0.4)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                {/* Profile Details */}
                <div className="space-y-2 mb-4">
                  {[
                    { label: "Name", val: userProfile.name },
                    { label: "Age", val: userProfile.age || "43" },
                    { label: "Occupation", val: userProfile.q_occupation || "Farmer" },
                    { label: "State", val: userProfile.q_state || "Karnataka" },
                    { label: "Yearly Income", val: userProfile.q_income || "₹1.5L/yr" },
                    { label: "Land Owned", val: userProfile.q_land || "3 acres" },
                  ].map(({ label, val }) => (
                    <div key={label} className="flex justify-between text-xs py-1 border-b border-[rgba(0,0,0,0.03)] last:border-0">
                      <span className="text-[rgba(0,0,0,0.45)] font-medium">{label}</span>
                      <span className="font-semibold text-[rgba(0,0,0,0.75)]">{val || "N/A"}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 border-t border-[rgba(0,0,0,0.06)] pt-3">
                  <button
                    onClick={() => {
                      setShowProfileDropdown(false);
                      setShowEditProfileModal(true);
                    }}
                    className="flex-1 py-2 bg-[#f5f0e0] text-[#0a0a0a] hover:bg-[#0a0a0a]/10 rounded-xl text-xs font-bold active:scale-95 transition-all text-center"
                  >
                    Edit Details
                  </button>
                  <button
                    onClick={() => {
                      setShowProfileDropdown(false);
                      setIsSignedIn(false);
                      setUserProfile({});
                      setMessages([]);
                      setChatStep(0);
                    }}
                    className="flex-1 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl text-xs font-bold active:scale-95 transition-all text-center"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setShowSignInModal(true)}
            className="h-8 px-4 rounded-md bg-[#0a0a0a] text-white hover:bg-[#0a0a0a]/90 font-semibold text-xs active:scale-95 transition-all duration-200"
          >
            Sign In
          </button>
        )}
      </div>
    );
  };

  const languages: { code: Lang; label: string; native: string }[] = [
    { code: "en", label: "English", native: "English" },
    { code: "hi", label: "Hindi", native: "हिन्दी" },
    { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
    { code: "ta", label: "Tamil", native: "தமிழ்" },
  ];

  const renderLanguageWidget = (isMobile: boolean) => {
    const currentLang = languages.find(l => l.code === lang);
    return (
      <div className="relative">
        <button
          onClick={() => setShowLangDropdown(!showLangDropdown)}
          className="flex items-center gap-1.5 h-9 px-3 rounded-md border border-hairline bg-white hover:bg-[#f2f0eb] transition-colors text-xs font-semibold text-[rgba(0,0,0,0.7)] active:scale-95"
        >
          <Globe className="w-3.5 h-3.5 text-[#0a0a0a]" />
          <span>{currentLang ? currentLang.native : "Languages"}</span>
          <ChevronDown className="w-3 h-3 text-[rgba(0,0,0,0.4)]" />
        </button>

        {showLangDropdown && (
          <div className={`absolute right-0 mt-2 z-40 w-40 bg-white rounded-xl shadow-xl border border-[rgba(0,0,0,0.08)] py-1 animate-in fade-in duration-150 ${isMobile ? "fixed right-20 top-14 md:absolute md:right-0 md:top-auto" : ""}`}>
            {languages.map(l => (
              <button
                key={l.code}
                type="button"
                onClick={() => {
                  setLang(l.code);
                  setShowLangDropdown(false);
                }}
                className={`w-full text-left px-3.5 py-2 text-xs font-medium transition-colors hover:bg-[#f2f0eb] ${
                  lang === l.code ? "text-[#0a0a0a] bg-[#f5f0e0]/30 font-bold" : "text-[rgba(0,0,0,0.7)]"
                }`}
              >
                {l.native}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative w-full min-h-full flex flex-col bg-[#fffaf0]" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Offline banner */}
      {offline && (
        <div className="bg-[#2b5148] px-4 py-2 flex items-center gap-2 sticky top-0 z-30">
          <WifiOff className="w-3.5 h-3.5 text-[#f5f0e0] shrink-0" />
          <p className="text-[#f5f0e0] text-xs font-medium">{t.offline} — Text only, minimal data</p>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-20 bg-[#fffaf0]/95 backdrop-blur-sm border-b border-hairline px-6 py-2 md:py-0 md:h-16 flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4">
        <div className="flex items-center justify-between w-full md:w-auto">
          <button onClick={() => setScreen("home")} className="flex items-center gap-2 h-10 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-[#0a0a0a] flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold text-[#0a0a0a] tracking-tight">{t.appName}</span>
          </button>
          <div className="flex md:hidden items-center gap-2">
            {privacy && (
              <span className="text-[10px] font-semibold px-2 py-0.5 bg-brand-teal text-white rounded-full">
                <EyeOff className="w-3 h-3 inline mr-0.5" />Private
              </span>
            )}
            {renderLanguageWidget(true)}
            {renderProfileWidget(true)}
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          {navItems.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setScreen(key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md transition-all duration-200 active:scale-95 text-xs font-semibold cursor-pointer ${
                screen === key ? "bg-[#0a0a0a] text-white" : "text-muted hover:bg-surface-soft hover:text-ink"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* Mobile Navigation */}
        <nav className="flex md:hidden items-center justify-around w-full border-t border-[#e5e5e5] pt-2 mt-1">
          {navItems.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setScreen(key)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-md transition-all duration-200 active:scale-95 text-[10px] font-bold cursor-pointer ${
                screen === key ? "text-[#0a0a0a]" : "text-muted"
              }`}
            >
              <div className={`relative ${screen === key ? "after:absolute after:-bottom-0.5 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-[#0a0a0a] after:rounded-full" : ""}`}>
                <Icon className="w-4 h-4" />
              </div>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* Desktop elements */}
        <div className="hidden md:flex items-center gap-2">
          {privacy && (
            <span className="text-[10px] font-semibold px-2 py-0.5 bg-brand-teal text-white rounded-full">
              <EyeOff className="w-3 h-3 inline mr-0.5" />Private
            </span>
          )}
          {renderLanguageWidget(false)}
          {renderProfileWidget(false)}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-12">
        {screen === "home" && (
          <HomeScreen lang={lang} setLang={setLang} setScreen={setScreen}
            offline={offline} setOffline={setOffline} privacy={privacy} setPrivacy={setPrivacy} />
        )}
        {screen === "chat" && (
          <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-96px)] flex flex-col">
            <ChatScreen
              lang={lang} messages={messages} setMessages={setMessages}
              chatStep={chatStep} setChatStep={setChatStep} setScreen={setScreen}
              userProfile={userProfile} setUserProfile={setUserProfile}
              setIsSignedIn={setIsSignedIn}
            />
          </div>
        )}
        {screen === "results" && <ResultsScreen lang={lang} userProfile={userProfile} offline={offline} />}
        {screen === "dashboard" && <DashboardScreen lang={lang} />}
        {screen === "impact" && <ImpactScreen lang={lang} />}
      </main>

      {/* Floating voice button — persistent Sahayak Button */}
      <button
        onClick={() => { setScreen("chat"); setListening(!voicePulse); }}
        className={`fixed bottom-6 right-4 z-30 w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 ${
          voicePulse ? "bg-[#c82014]" : "bg-[#0a0a0a]"
        }`}
        style={{ boxShadow: "0 0 6px rgba(0,0,0,0.24), 0 8px 12px rgba(0,0,0,0.14)" }}
        title={t.speak}
      >
        {voicePulse ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
        {voicePulse && (
          <span className="absolute inset-0 rounded-full border-2 border-[#c82014] animate-ping opacity-60" />
        )}
      </button>

      {/* Cream-tinted Clay Footer */}
      <div className="bg-surface-soft border-t border-hairline px-6 py-10 md:py-16 text-center relative overflow-hidden" style={{ paddingBottom: "calc(2rem + env(safe-area-inset-bottom, 0px))" }}>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-3 max-w-lg text-left">
            <Shield className="w-5 h-5 text-[#0a0a0a] shrink-0 mt-0.5" />
            <p className="text-body text-xs leading-relaxed text-left font-medium">{t.trustNote}</p>
          </div>
          <div className="text-right">
            <p className="text-ink font-bold text-sm tracking-tight mb-1">{t.appName}</p>
            <p className="text-muted-soft text-[10px]">Sarkaar Sahayak · Open Innovation Track · Hackathon 2025</p>
          </div>
        </div>

      </div>

      {/* Sign In Modal */}
      {showSignInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowSignInModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-full hover:bg-[rgba(0,0,0,0.05)] text-[rgba(0,0,0,0.4)]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-[#0a0a0a] mb-2 flex items-center gap-2">
              <Leaf className="w-5 h-5" /> Sign In to Sarkaar Sahayak
            </h3>
            <p className="text-xs text-[rgba(0,0,0,0.5)] mb-5">
              Choose a demo profile or sign in with your own details to find government schemes instantly.
            </p>

            {/* Persona Profiles */}
            <p className="text-xs font-bold uppercase tracking-wider text-[rgba(0,0,0,0.4)] mb-2.5">
              Quick Sign-in with Demo Personas
            </p>
            <div className="space-y-2 mb-5">
              {[
                {
                  name: "Ramesh Kumar", age: "43", q_occupation: "Farmer",
                  q_income: "₹1.5L/yr", q_land: "3 acres", q_state: "Karnataka",
                  sub: "Eligible for PM-KISAN, Soil Health Card, PM Fasal Bima"
                },
                {
                  name: "Sunita Devi", age: "36", q_occupation: "Homemaker",
                  q_income: "₹90,000/yr", q_land: "0 acres", q_state: "Bihar",
                  sub: "Eligible for Ayushman Bharat, PM Ujjwala Yojana"
                },
                {
                  name: "Amit Singh", age: "19", q_occupation: "Student",
                  q_income: "₹60,000/yr", q_land: "0 acres", q_state: "Uttar Pradesh",
                  sub: "Eligible for PM Kaushal Vikas Yojana"
                }
              ].map(p => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setUserProfile({
                      name: p.name,
                      age: p.age,
                      q_occupation: p.q_occupation,
                      q_income: p.q_income,
                      q_land: p.q_land,
                      q_state: p.q_state
                    });
                    setIsSignedIn(true);
                    setShowSignInModal(false);
                    setScreen("results");
                  }}
                  className="w-full p-3 text-left rounded-xl border border-[rgba(0,0,0,0.1)] hover:border-[#0a0a0a] hover:bg-[#f5f0e0]/20 active:scale-98 transition-all"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-sm text-[rgba(0,0,0,0.85)]">{p.name}</span>
                    <span className="text-[10px] px-2 py-0.5 bg-[#f2f0eb] rounded-full text-[rgba(0,0,0,0.5)] font-semibold">
                      {p.q_occupation} · Age {p.age}
                    </span>
                  </div>
                  <p className="text-[11px] text-[rgba(0,0,0,0.45)] mt-0.5">{p.sub}</p>
                </button>
              ))}
            </div>

            {/* Custom sign-in details */}
            <p className="text-xs font-bold uppercase tracking-wider text-[rgba(0,0,0,0.4)] mb-2.5">
              Or Sign In with custom details
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const target = e.target as any;
                const name = target.customName.value.trim();
                const age = target.customAge.value.trim();
                const occ = target.customOcc.value.trim();
                const inc = target.customInc.value.trim();
                const land = target.customLand.value.trim();
                const state = target.customState.value.trim();

                if (!name) { alert("Please enter a name"); return; }
                
                setUserProfile({
                  name,
                  age: age || "43",
                  q_occupation: occ || "Farmer",
                  q_income: inc || "₹1.5L/yr",
                  q_land: land || "0 acres",
                  q_state: state || "Karnataka"
                });
                setIsSignedIn(true);
                setShowSignInModal(false);
                setScreen("results");
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">Full Name</label>
                  <input required name="customName" placeholder="e.g. Ramesh" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">Age</label>
                  <input required type="number" name="customAge" placeholder="e.g. 43" defaultValue="43" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">Occupation</label>
                  <input name="customOcc" placeholder="e.g. Farmer" defaultValue="Farmer" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">State</label>
                  <input name="customState" placeholder="e.g. Karnataka" defaultValue="Karnataka" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">Income (₹/yr)</label>
                  <input name="customInc" placeholder="e.g. ₹1.5L/yr" defaultValue="₹1.5L/yr" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">Land Owned</label>
                  <input name="customLand" placeholder="e.g. 3 acres" defaultValue="3 acres" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#0a0a0a] hover:bg-[#0a0a0a] text-white text-xs font-bold rounded-xl active:scale-95 transition-all mt-2 text-center"
              >
                Sign In & Calculate Eligibility
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowEditProfileModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-full hover:bg-[rgba(0,0,0,0.05)] text-[rgba(0,0,0,0.4)]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-[#0a0a0a] mb-2 flex items-center gap-2">
              Edit Profile Details
            </h3>
            <p className="text-xs text-[rgba(0,0,0,0.5)] mb-5">
              Modify details below to dynamically update schemes eligibility.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const target = e.target as any;
                const name = target.editName.value.trim();
                const age = target.editAge.value.trim();
                const occ = target.editOcc.value.trim();
                const inc = target.editInc.value.trim();
                const land = target.editLand.value.trim();
                const state = target.editState.value.trim();

                if (!name) { alert("Please enter a name"); return; }

                setUserProfile({
                  name,
                  age: age || "43",
                  q_occupation: occ || "Farmer",
                  q_income: inc || "₹1.5L/yr",
                  q_land: land || "0 acres",
                  q_state: state || "Karnataka"
                });
                setShowEditProfileModal(false);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">Full Name</label>
                  <input required name="editName" defaultValue={userProfile.name || ""} placeholder="e.g. Ramesh" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">Age</label>
                  <input required type="number" name="editAge" defaultValue={userProfile.age || "43"} placeholder="e.g. 43" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">Occupation</label>
                  <input name="editOcc" defaultValue={userProfile.q_occupation || "Farmer"} placeholder="e.g. Farmer" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">State</label>
                  <input name="editState" defaultValue={userProfile.q_state || "Karnataka"} placeholder="e.g. Karnataka" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">Income (₹/yr)</label>
                  <input name="editInc" defaultValue={userProfile.q_income || "₹1.5L/yr"} placeholder="e.g. ₹1.5L/yr" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[rgba(0,0,0,0.5)] uppercase">Land Owned</label>
                  <input name="editLand" defaultValue={userProfile.q_land || "3 acres"} placeholder="e.g. 3 acres" className="w-full mt-0.5 h-9 px-3 rounded-lg border border-[rgba(0,0,0,0.12)] text-xs focus:border-[#0a0a0a] outline-none" />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#0a0a0a] hover:bg-[#0a0a0a] text-white text-xs font-bold rounded-xl active:scale-95 transition-all mt-2 text-center"
              >
                Save Details & Re-evaluate
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
