// AgroShield Voice Recognition and Speech Synthesis Assistant
// Links Web Speech API to local router commands in regional Indian languages

const VOICE_STATE = {
  isListening: false,
  isSpeaking: false,
  supported: ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window),
  recognition: null,
  activeLanguage: 'en-IN' // Default regional Indian English
};

// Map languages to Speech Recognition locales
const LANG_LOCALES = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
  gu: "gu-IN",
  te: "te-IN",
  ta: "ta-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  bn: "bn-IN",
  ur: "ur-PK",
  pa: "pa-IN"
};

function initSpeechRecognition() {
  if (!VOICE_STATE.supported) {
    console.warn("Speech recognition is not supported in this browser. Falling back to simulator.");
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  VOICE_STATE.recognition = new SpeechRecognition();
  VOICE_STATE.recognition.continuous = false;
  VOICE_STATE.recognition.interimResults = false;

  VOICE_STATE.recognition.onstart = () => {
    VOICE_STATE.isListening = true;
    updateVoiceUI("listening");
  };

  VOICE_STATE.recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    console.log("Voice Input Received:", transcript);
    updateVoiceUI("processing", transcript);
    setTimeout(() => {
      handleVoiceCommand(transcript);
    }, 800);
  };

  VOICE_STATE.recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);
    updateVoiceUI("error", event.error);
    stopListening();
  };

  VOICE_STATE.recognition.onend = () => {
    VOICE_STATE.isListening = false;
    updateVoiceUI("idle");
  };
}

function startListening() {
  const currentLang = localStorage.getItem("agroshield_lang") || "en";
  VOICE_STATE.activeLanguage = LANG_LOCALES[currentLang] || "en-IN";

  if (!VOICE_STATE.recognition) {
    initSpeechRecognition();
  }

  if (VOICE_STATE.recognition) {
    VOICE_STATE.recognition.lang = VOICE_STATE.activeLanguage;
    try {
      VOICE_STATE.recognition.start();
    } catch (e) {
      console.warn("Speech recognition already running or failed to start: ", e);
    }
  } else {
    // Simulator flow for unsupported devices / local tests
    updateVoiceUI("listening");
    simulateVoiceInput(currentLang);
  }
}

function stopListening() {
  if (VOICE_STATE.recognition) {
    VOICE_STATE.recognition.stop();
  }
  VOICE_STATE.isListening = false;
  updateVoiceUI("idle");
}

function speakText(text, callback) {
  if (!('speechSynthesis' in window)) {
    console.warn("Speech Synthesis not supported.");
    if (callback) callback();
    return;
  }

  // Cancel any active speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const currentLang = localStorage.getItem("agroshield_lang") || "en";
  
  // Set rate and pitch suitable for elderly/first-time users
  utterance.rate = 0.85; // Slightly slower, clear speech
  utterance.pitch = 1.0;

  // Try to find a regional voice
  const voices = window.speechSynthesis.getVoices();
  const targetLocale = LANG_LOCALES[currentLang] || "en-IN";
  const matchingVoice = voices.find(voice => voice.lang.startsWith(targetLocale.split("-")[0]));
  
  if (matchingVoice) {
    utterance.voice = matchingVoice;
  }

  utterance.onstart = () => {
    VOICE_STATE.isSpeaking = true;
    updateVoiceUI("speaking", text);
  };

  utterance.onend = () => {
    VOICE_STATE.isSpeaking = false;
    updateVoiceUI("idle");
    if (callback) callback();
  };

  utterance.onerror = (e) => {
    console.error("Speech synthesis error:", e);
    VOICE_STATE.isSpeaking = false;
    updateVoiceUI("idle");
    if (callback) callback();
  };

  window.speechSynthesis.speak(utterance);
}

function handleVoiceCommand(transcript) {
  const normalized = transcript.toLowerCase().trim();
  const currentLang = localStorage.getItem("agroshield_lang") || "en";
  
  // Custom alert notifications to speak back
  let speechResponse = "";

  // English & Hindi voice commands matching
  const commands = {
    dashboard: ["dashboard", "home", "डैशबोर्ड", "होम", "मुख्य पृष्ठ"],
    weather: ["weather", "rain", "forecast", "मौसम", "बारिश", "हवामान"],
    scan: ["scan", "disease", "camera", "बीमारी", "स्कैन", "रोग स्कॅन"],
    water: ["water", "irrigation", "drip", "पानी", "सिंचाई", "पाणी"],
    advisor: ["advisor", "chat", "ai", "सलाहकार", "चैट", "मदत"],
    alert: ["alert", "warning", "danger", "चेतावनी", "खतरा", "इशारे"],
    settings: ["settings", "accessibility", "भाषा", "सेटिंग्स", "पर्याय"]
  };

  let matchedCommand = null;
  for (let key in commands) {
    if (commands[key].some(phrase => normalized.includes(phrase))) {
      matchedCommand = key;
      break;
    }
  }

  if (matchedCommand === "dashboard") {
    navigateToScreen("dashboard");
    speechResponse = currentLang === "hi" ? "डैशबोर्ड खोल दिया गया है।" : "Opening your dashboard.";
  } else if (matchedCommand === "weather") {
    navigateToScreen("dashboard");
    setTimeout(() => {
      const weatherSection = document.getElementById("weather-detail-section");
      if (weatherSection) weatherSection.scrollIntoView({ behavior: 'smooth' });
    }, 300);
    speechResponse = currentLang === "hi" ? "आज मौसम साफ रहेगा, 32 डिग्री सेल्सियस तापमान है।" : "Weather is sunny with 32 degrees Celsius today.";
  } else if (matchedCommand === "scan") {
    navigateToScreen("scanner-page");
    speechResponse = currentLang === "hi" ? "रोग स्कैनिंग कैमरा खोल दिया गया है। फसल की फोटो खींचे।" : "Opening disease scanner. Please point the camera at the crop.";
  } else if (matchedCommand === "water") {
    navigateToScreen("ai-page");
    setTimeout(() => {
      triggerQuickPrompt("Watering Advice");
    }, 400);
    speechResponse = currentLang === "hi" ? "पानी की योजना खोल दी गई है।" : "Opening your irrigation planner.";
  } else if (matchedCommand === "advisor") {
    navigateToScreen("ai-page");
    speechResponse = currentLang === "hi" ? "एआई सलाहकार शुरू हो गया है। आप कोई भी सवाल पूछ सकते हैं।" : "Welcome to AgroShield AI. How can I help you today?";
  } else if (matchedCommand === "alert") {
    navigateToScreen("dashboard");
    setTimeout(() => {
      const alertsSection = document.getElementById("dashboard-alerts");
      if (alertsSection) alertsSection.scrollIntoView({ behavior: 'smooth' });
    }, 300);
    speechResponse = currentLang === "hi" ? "आपके क्षेत्र में लू की चेतावनी है। कृपया दोपहर में पानी का छिड़काव न करें।" : "There is an active heat wave warning. Irrigate only in early mornings.";
  } else if (matchedCommand === "settings") {
    navigateToScreen("settings-page");
    speechResponse = currentLang === "hi" ? "सेटिंग्स खोल दी गई है।" : "Opening application settings.";
  } else {
    // Default reply for unrecognized commands -> send to AI advisor
    navigateToScreen("ai-page");
    const chatInput = document.getElementById("chat-input");
    if (chatInput) {
      chatInput.value = transcript;
      sendMessage();
    }
    return;
  }

  speakText(speechResponse);
}

function simulateVoiceInput(lang) {
  const mocks = {
    en: [
      "Show me the weather",
      "Check crop disease",
      "How much water does rice need?",
      "Open AI advisor",
      "Show alerts"
    ],
    hi: [
      "मौसम कैसा है",
      "बीमारी स्कैन करो",
      "चावल को कितना पानी चाहिए",
      "एआई सलाहकार खोलो",
      "चेतावनी दिखाओ"
    ]
  };

  const currentMocks = mocks[lang] || mocks.en;
  const randomMock = currentMocks[Math.floor(Math.random() * currentMocks.length)];
  
  // Typewriter effect in speech panel
  let timer = 0;
  setTimeout(() => {
    updateVoiceUI("processing", `"${randomMock}"`);
    setTimeout(() => {
      handleVoiceCommand(randomMock);
    }, 1500);
  }, 1000);
}

function updateVoiceUI(status, detail = "") {
  const micIndicator = document.getElementById("voice-mic-indicator");
  const voiceSpeechText = document.getElementById("voice-speech-text");
  const voiceStateIndicator = document.getElementById("voice-state-indicator");

  if (!micIndicator || !voiceSpeechText || !voiceStateIndicator) return;

  micIndicator.className = "mic-btn"; // Reset
  
  if (status === "listening") {
    micIndicator.classList.add("listening-ripple");
    voiceStateIndicator.textContent = "Listening...";
    voiceSpeechText.textContent = "Say 'Weather', 'Scan Crop', or 'Dashboard'...";
  } else if (status === "processing") {
    micIndicator.classList.add("processing");
    voiceStateIndicator.textContent = "Processing...";
    voiceSpeechText.textContent = detail || "Analyzing command...";
  } else if (status === "speaking") {
    micIndicator.classList.add("speaking-ripple");
    voiceStateIndicator.textContent = "Speaking Assistant...";
    voiceSpeechText.textContent = detail;
  } else if (status === "idle") {
    voiceStateIndicator.textContent = "Voice Assistant Ready";
    voiceSpeechText.textContent = "Tap the microphone to speak to AgroShield.";
  } else if (status === "error") {
    voiceStateIndicator.textContent = "Unable to process";
    voiceSpeechText.textContent = "Sorry, couldn't hear clearly. Try again.";
  }
}

// Global hook for the voice button in header and settings
function toggleVoiceAssistantOverlay(show) {
  const overlay = document.getElementById("voice-assistant-overlay");
  if (!overlay) return;
  
  if (show) {
    overlay.classList.add("active");
    startListening();
  } else {
    overlay.classList.remove("active");
    stopListening();
    if (VOICE_STATE.isSpeaking) {
      window.speechSynthesis.cancel();
    }
  }
}

// Expose modules
window.VOICE_STATE = VOICE_STATE;
window.startListening = startListening;
window.stopListening = stopListening;
window.speakText = speakText;
window.toggleVoiceAssistantOverlay = toggleVoiceAssistantOverlay;
console.log("Voice Module Loaded.");
